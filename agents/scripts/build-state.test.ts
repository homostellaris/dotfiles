import { describe, expect, it } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildCommandsForState,
  formatBuildStageLabel,
  readActiveBuildStates,
} from "./build-state.mjs";
import { renderProjectPageHtml, renderTasksPageHtml } from "./starportal-pages.mjs";

describe("build-state shared reader", () => {
  it("reads active builds, skips ports.json and completed builds, and resolves dashboard href", () => {
    const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "build-state-test-"));
    const stateDirectory = path.join(tempRoot, "agent-builds");
    const reportsDirectory = path.join(tempRoot, "public");
    fs.mkdirSync(stateDirectory, { recursive: true });
    fs.mkdirSync(path.join(reportsDirectory, "active-feature_abc12345"), { recursive: true });
    fs.writeFileSync(path.join(reportsDirectory, "active-feature_abc12345", "index.html"), "<html></html>");

    fs.writeFileSync(
      path.join(stateDirectory, "ports.json"),
      JSON.stringify({ assignments: { "starfocus:foo": { port: 6601 } } })
    );

    fs.writeFileSync(
      path.join(stateDirectory, "completed-feature_xyz99999.json"),
      JSON.stringify({
        spec_id: "completed-feature_xyz99999",
        spec_title: "Completed Feature",
        project: "starfocus",
        stage: "COMPLETED",
        deployed: true,
      })
    );

    fs.writeFileSync(
      path.join(stateDirectory, "active-feature_abc12345.json"),
      JSON.stringify({
        spec_id: "active-feature_abc12345",
        spec_title: "Active Feature",
        project: "starfocus",
        effort: 2,
        stage: "AWAIT_HUMAN_REVIEW",
        deployed: false,
        port: 6602,
        dev_url: "https://omarchy.tail29c7da.ts.net:6602",
        human_review_requested_at: "2026-11-28T10:10:00.000Z",
      })
    );

    fs.writeFileSync(
      path.join(stateDirectory, "pending-banerry_def67890.json"),
      JSON.stringify({
        spec_id: "pending-banerry_def67890",
        spec_title: "Pending Banerry Task",
        project: "banerry",
        effort: 1,
        stage: "DISCOVER_SPEC",
        deployed: false,
      })
    );

    try {
      const activeBuilds = readActiveBuildStates({ stateDirectory, reportsDirectory });
      expect(activeBuilds.length).toBe(2);

      const slugs = activeBuilds.map((entry) => entry.slug);
      expect(slugs).toContain("active-feature_abc12345");
      expect(slugs).toContain("pending-banerry_def67890");

      const starfocusBuild = activeBuilds.find((entry) => entry.slug === "active-feature_abc12345");
      expect(starfocusBuild?.href).toBe("/active-feature_abc12345/");
      expect(starfocusBuild?.status).toBe("HUMAN REVIEW");
      expect(starfocusBuild?.commands[0]?.command).toBe("build --id active-feature_abc12345 --approve-review");

      const banerryBuild = activeBuilds.find((entry) => entry.slug === "pending-banerry_def67890");
      expect(banerryBuild?.href).toBeNull();
      expect(banerryBuild?.status).toBe("PENDING");
      expect(banerryBuild?.commands[0]?.command).toBe("build --id pending-banerry_def67890");
    } finally {
      fs.rmSync(tempRoot, { recursive: true, force: true });
    }
  });

  it("generates stage-appropriate CLI commands for plan review, running, and idle builds", () => {
    const planCommands = buildCommandsForState({
      spec_id: "plan-task_11111111",
      stage: "AWAIT_PLAN_APPROVAL",
    });
    expect(planCommands.map((entry) => entry.command)).toEqual([
      "build --id plan-task_11111111 --approve-plan",
      'build --id plan-task_11111111 --feedback ""',
      "build status --id plan-task_11111111",
    ]);

    const runningCommands = buildCommandsForState(
      { spec_id: "impl-task_22222222", stage: "IMPLEMENT_AND_FIX_LOCAL" },
      12345
    );
    expect(runningCommands.map((entry) => entry.command)).toEqual([
      "build status --id impl-task_22222222",
      "build agents --id impl-task_22222222",
    ]);

    const idleCommands = buildCommandsForState(
      { spec_id: "idle-task_33333333", stage: "IMPLEMENT_AND_FIX_LOCAL" },
      null
    );
    expect(idleCommands.map((entry) => entry.command)).toEqual([
      "build --id idle-task_33333333",
      "build status --id idle-task_33333333",
      "build rm idle-task_33333333",
    ]);
  });

  it("formats internal build stages into readable labels", () => {
    expect(formatBuildStageLabel("AWAIT_PLAN_APPROVAL")).toBe("PLAN REVIEW");
    expect(formatBuildStageLabel("AWAIT_HUMAN_REVIEW")).toBe("HUMAN REVIEW");
    expect(formatBuildStageLabel("IMPLEMENT_AND_FIX_LOCAL")).toBe("IMPLEMENTING");
    expect(formatBuildStageLabel("DISCOVER_SPEC")).toBe("PENDING");
  });

  it("renders SSR tasks and project pages with copyable build CLI snippets", () => {
    const sampleBuilds = [
      {
        slug: "swipe-roles_oiuu5com",
        specId: "swipe-roles_oiuu5com",
        href: "/swipe-roles_oiuu5com/",
        title: "Swipe Roles",
        project: "starfocus",
        effort: 2,
        stage: "AWAIT_HUMAN_REVIEW",
        status: "HUMAN REVIEW",
        runningPid: null,
        port: 6602,
        devUrl: "https://omarchy.tail29c7da.ts.net:6602",
        commands: [
          { label: "Approve & deploy", command: "build --id swipe-roles_oiuu5com --approve-review", tone: "primary" },
        ],
        mtime: Date.now(),
        timeAgo: "just now",
        fullDate: "Nov 29, 2026, 8:00 AM",
      },
    ];

    const tasksHtml = renderTasksPageHtml(sampleBuilds);
    expect(tasksHtml).toContain("Swipe Roles");
    expect(tasksHtml).toContain("build --id swipe-roles_oiuu5com --approve-review");
    expect(tasksHtml).toContain("data-copy-command");

    const starfocusHtml = renderProjectPageHtml("starfocus", sampleBuilds);
    expect(starfocusHtml).toContain("Active Builds (1)");
    expect(starfocusHtml).toContain("build --id swipe-roles_oiuu5com --approve-review");

    const emptyBanerryHtml = renderProjectPageHtml("banerry", []);
    expect(emptyBanerryHtml).toContain("No active builds");
  });
});
