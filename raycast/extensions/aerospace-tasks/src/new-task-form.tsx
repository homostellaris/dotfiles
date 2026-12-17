import { Action, ActionPanel, Form, showHUD } from "@raycast/api";
import {
  startTasksInBackground,
  useWorkspaces,
  workspaceTitle,
} from "./tasks-script";

const SLOT_COUNT = 9;

export function NewTaskForm() {
  const { tasks, isLoading } = useWorkspaces();
  const isFull = tasks.length >= SLOT_COUNT;

  return (
    <Form
      isLoading={isLoading}
      actions={
        isFull ? undefined : (
          <ActionPanel>
            <Action.SubmitForm title="Start Task" onSubmit={startTask} />
          </ActionPanel>
        )
      }
    >
      {isFull ? (
        <Form.Description text="All nine task slots are full. Close a task first." />
      ) : null}
      <Form.TextField
        id="name"
        title="Name"
        placeholder="Leave empty to let Claude name it"
      />
      <Form.Dropdown id="position" title="Position" defaultValue="end">
        <Form.Dropdown.Item value="end" title="After the last task" />
        {tasks.map((task) => (
          <Form.Dropdown.Item
            key={task.workspace}
            value={task.workspace}
            title={`${task.workspace}: before ${workspaceTitle(task)}`}
          />
        ))}
      </Form.Dropdown>
    </Form>
  );
}

async function startTask(values: { name: string; position: string }) {
  const positionArguments =
    values.position === "end" ? [] : ["--at", values.position];
  const nameArguments = values.name ? [values.name] : [];
  startTasksInBackground("new", ...positionArguments, ...nameArguments);
  await showHUD("Starting task…");
}
