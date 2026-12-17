import { execFile, spawn } from "node:child_process";
import { homedir } from "node:os";
import { promisify } from "node:util";
import { useExec } from "@raycast/utils";

export const TASKS_SCRIPT = `${homedir()}/.config/aerospace/scripts/tasks.sh`;

const ANCHOR_ORDER = ["Q", "W", "E"];

export interface Workspace {
  workspace: string;
  kind: "task" | "anchor" | "other";
  label: string;
  named: boolean;
  focused: boolean;
  apps: string[];
  windowCount: number;
}

export function useWorkspaces() {
  const { data, isLoading, revalidate } = useExec(TASKS_SCRIPT, ["list"], {
    parseOutput: ({ stdout }) => parseWorkspaces(stdout),
    failureToastOptions: { title: "Could not list workspaces" },
  });
  const workspaces = data ?? [];

  const tasks = workspaces
    .filter((workspace) => workspace.kind === "task")
    .filter((workspace) => workspace.windowCount > 0)
    .sort((a, b) => Number(a.workspace) - Number(b.workspace));
  const anchors = workspaces
    .filter((workspace) => workspace.kind === "anchor")
    .sort(
      (a, b) =>
        ANCHOR_ORDER.indexOf(a.workspace) - ANCHOR_ORDER.indexOf(b.workspace),
    );
  const others = workspaces
    .filter((workspace) => workspace.kind === "other")
    .filter((workspace) => workspace.windowCount > 0);

  return { tasks, anchors, others, isLoading, revalidate };
}

export async function runTasks(...args: string[]): Promise<void> {
  await promisify(execFile)(TASKS_SCRIPT, args);
}

export function startTasksInBackground(...args: string[]): void {
  spawn(TASKS_SCRIPT, args, { detached: true, stdio: "ignore" }).unref();
}

export function workspaceTitle(workspace: Workspace): string {
  return workspace.label || workspace.apps.join(", ") || "Empty";
}

function parseWorkspaces(stdout: string): Workspace[] {
  return JSON.parse(stdout);
}
