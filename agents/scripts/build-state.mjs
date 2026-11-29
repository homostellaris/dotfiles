import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';

const STAGE_LABELS = {
  DISCOVER_SPEC: 'PENDING',
  RUN_PLANNER_AGENT: 'PLANNING',
  AWAIT_PLAN_APPROVAL: 'PLAN REVIEW',
  SETUP_WORKTREE: 'SETUP',
  IMPLEMENT_AND_FIX_LOCAL: 'IMPLEMENTING',
  RUN_VERIFIER_AGENT: 'VERIFYING',
  AWAIT_HUMAN_REVIEW: 'HUMAN REVIEW',
  RESOLVE_FEEDBACK: 'FEEDBACK',
  MERGE_AND_DEPLOY: 'DEPLOYING',
  COMPLETED: 'COMPLETED',
};

export function resolveBuildStateDirectory(overrideDirectory) {
  if (overrideDirectory && overrideDirectory.trim() !== '') {
    return path.resolve(overrideDirectory);
  }
  if (process.env.BUILD_STATE_DIR && process.env.BUILD_STATE_DIR.trim() !== '') {
    return path.resolve(process.env.BUILD_STATE_DIR);
  }
  return path.join(os.homedir(), '.local', 'share', 'agent-builds');
}

export function formatBuildStageLabel(stage) {
  return STAGE_LABELS[stage] || stage || 'PENDING';
}

export function buildCommandsForState(state, runningPid = null) {
  const specId = state.spec_id;
  const stage = state.stage || 'DISCOVER_SPEC';

  if (stage === 'AWAIT_PLAN_APPROVAL') {
    return [
      { label: 'Approve plan', command: `build --id ${specId} --approve-plan`, tone: 'primary' },
      { label: 'Send feedback', command: `build --id ${specId} --feedback ""`, tone: 'secondary' },
      { label: 'Status', command: `build status --id ${specId}`, tone: 'muted' },
    ];
  }

  if (stage === 'AWAIT_HUMAN_REVIEW') {
    return [
      { label: 'Approve & deploy', command: `build --id ${specId} --approve-review`, tone: 'primary' },
      { label: 'Send feedback', command: `build --id ${specId} --feedback ""`, tone: 'secondary' },
      { label: 'Status', command: `build status --id ${specId}`, tone: 'muted' },
    ];
  }

  if (runningPid) {
    return [
      { label: 'Check status', command: `build status --id ${specId}`, tone: 'secondary' },
      { label: 'Inspect agents', command: `build agents --id ${specId}`, tone: 'muted' },
    ];
  }

  return [
    { label: 'Resume', command: `build --id ${specId}`, tone: 'primary' },
    { label: 'Status', command: `build status --id ${specId}`, tone: 'secondary' },
    { label: 'Remove', command: `build rm ${specId}`, tone: 'danger' },
  ];
}

function readActiveLockPid(stateDirectory, specId) {
  const lockPath = path.join(stateDirectory, `${specId}.lock`);
  if (!fs.existsSync(lockPath)) {
    return null;
  }

  try {
    const parsedPid = parseInt(fs.readFileSync(lockPath, 'utf-8').trim(), 10);
    if (!Number.isFinite(parsedPid) || parsedPid <= 0) {
      return null;
    }
    process.kill(parsedPid, 0);
    return parsedPid;
  } catch {
    return null;
  }
}

function resolveUpdatedTimestamp(state, fileStat) {
  const candidates = [state.human_review_requested_at];
  if (Array.isArray(state.history) && state.history.length > 0) {
    const lastEntry = state.history[state.history.length - 1];
    candidates.push(lastEntry?.finished_at, lastEntry?.started_at);
  }

  for (const candidate of candidates) {
    if (!candidate) continue;
    const timestamp = new Date(candidate).getTime();
    if (Number.isFinite(timestamp) && timestamp > 0) {
      return timestamp;
    }
  }

  return fileStat.mtime.getTime();
}

function formatRelativeTime(timestamp) {
  const diffSeconds = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
  if (diffSeconds < 60) return 'just now';
  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) return `${diffMinutes}m ago`;
  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;
  return new Date(timestamp).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function readActiveBuildStates(options = {}) {
  const stateDirectory = resolveBuildStateDirectory(options.stateDirectory);
  if (!fs.existsSync(stateDirectory)) {
    return [];
  }

  const reportsDirectory = options.reportsDirectory ? path.resolve(options.reportsDirectory) : null;
  const includeCompleted = Boolean(options.includeCompleted);
  const stateFiles = fs
    .readdirSync(stateDirectory)
    .filter((entry) => entry.endsWith('.json'))
    .sort();

  const items = [];

  for (const stateFile of stateFiles) {
    const fullPath = path.join(stateDirectory, stateFile);
    try {
      const state = JSON.parse(fs.readFileSync(fullPath, 'utf-8'));
      if (!state || !state.spec_id) {
        continue;
      }
      if (!includeCompleted && (state.deployed || state.stage === 'COMPLETED')) {
        continue;
      }

      const fileStat = fs.statSync(fullPath);
      const mtime = resolveUpdatedTimestamp(state, fileStat);
      const runningPid = readActiveLockPid(stateDirectory, state.spec_id);
      const stage = state.stage || 'DISCOVER_SPEC';
      const hasDashboard = reportsDirectory
        ? fs.existsSync(path.join(reportsDirectory, state.spec_id, 'index.html'))
        : Boolean(state.visual_plan_url);

      items.push({
        slug: state.spec_id,
        specId: state.spec_id,
        href: hasDashboard ? `/${state.spec_id}/` : null,
        title: state.spec_title || state.spec_id,
        project: state.project || 'starfocus',
        effort: state.effort || 1,
        stage,
        status: formatBuildStageLabel(stage),
        runningPid,
        port: state.port || null,
        devUrl: state.dev_url || null,
        commands: buildCommandsForState(state, runningPid),
        mtime,
        timeAgo: formatRelativeTime(mtime),
        fullDate: new Date(mtime).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' }),
      });
    } catch {}
  }

  items.sort((first, second) => second.mtime - first.mtime);
  return items;
}
