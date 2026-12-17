import {
  Action,
  ActionPanel,
  Alert,
  Form,
  Icon,
  Keyboard,
  List,
  Toast,
  closeMainWindow,
  confirmAlert,
  showToast,
  useNavigation,
} from "@raycast/api";
import { NewTaskForm } from "./new-task-form";
import {
  type Workspace,
  runTasks,
  useWorkspaces,
  workspaceTitle,
} from "./tasks-script";

export default function Command() {
  const { tasks, anchors, others, isLoading, revalidate } = useWorkspaces();
  const lastSlot = Number(tasks.at(-1)?.workspace ?? 1);

  return (
    <List isLoading={isLoading} searchBarPlaceholder="Search workspaces…">
      <List.Section title="Tasks">
        {tasks.map((task) => (
          <WorkspaceItem
            key={task.workspace}
            workspace={task}
            actions={
              <TaskActions
                task={task}
                lastSlot={lastSlot}
                onChange={revalidate}
              />
            }
          />
        ))}
      </List.Section>
      <List.Section title="Anchors">
        {anchors.map((anchor) => (
          <WorkspaceItem
            key={anchor.workspace}
            workspace={anchor}
            actions={
              <ActionPanel>
                <FocusAction workspace={anchor} />
                <NewTaskAction />
              </ActionPanel>
            }
          />
        ))}
      </List.Section>
      <List.Section title="Other">
        {others.map((other) => (
          <WorkspaceItem
            key={other.workspace}
            workspace={other}
            actions={<OtherActions other={other} onChange={revalidate} />}
          />
        ))}
      </List.Section>
    </List>
  );
}

function WorkspaceItem(props: {
  workspace: Workspace;
  actions: React.ReactNode;
}) {
  const { workspace, actions } = props;
  return (
    <List.Item
      title={`${workspace.workspace}  ${workspaceTitle(workspace)}`}
      subtitle={workspace.apps.join(", ")}
      accessories={workspace.focused ? [{ tag: "Focused" }] : []}
      actions={actions}
    />
  );
}

function TaskActions(props: {
  task: Workspace;
  lastSlot: number;
  onChange: () => void;
}) {
  const { task, lastSlot, onChange } = props;
  const slot = Number(task.workspace);

  async function move(to: number) {
    await runAndReport(
      () => runTasks("move", task.workspace, String(to)),
      "Moved task",
    );
    onChange();
  }

  return (
    <ActionPanel>
      <FocusAction workspace={task} />
      {slot > 1 ? (
        <Action
          title="Move to Top"
          icon={Icon.ArrowUpCircle}
          shortcut={{ modifiers: ["cmd"], key: "t" }}
          onAction={() => move(1)}
        />
      ) : null}
      {slot > 1 ? (
        <Action
          title="Move Up"
          icon={Icon.ArrowUp}
          shortcut={Keyboard.Shortcut.Common.MoveUp}
          onAction={() => move(slot - 1)}
        />
      ) : null}
      {slot < lastSlot ? (
        <Action
          title="Move Down"
          icon={Icon.ArrowDown}
          shortcut={Keyboard.Shortcut.Common.MoveDown}
          onAction={() => move(slot + 1)}
        />
      ) : null}
      <Action.Push
        title="Rename Task"
        icon={Icon.Pencil}
        shortcut={Keyboard.Shortcut.Common.Edit}
        target={<RenameForm task={task} onRename={onChange} />}
      />
      <NewTaskAction />
      <Action
        title="Close Task"
        icon={Icon.XMarkCircle}
        style={Action.Style.Destructive}
        shortcut={Keyboard.Shortcut.Common.Remove}
        onAction={async () => {
          const confirmed = await confirmAlert({
            title: `Close task ${task.workspace}?`,
            message: `This closes every window in “${workspaceTitle(task)}”.`,
            primaryAction: {
              title: "Close Task",
              style: Alert.ActionStyle.Destructive,
            },
          });
          if (!confirmed) return;
          await runAndReport(
            () => runTasks("close", task.workspace),
            "Closed task",
          );
          onChange();
        }}
      />
    </ActionPanel>
  );
}

function OtherActions(props: { other: Workspace; onChange: () => void }) {
  const { other, onChange } = props;
  return (
    <ActionPanel>
      <FocusAction workspace={other} />
      <Action
        title="Make Task"
        icon={Icon.ArrowRightCircle}
        shortcut={{ modifiers: ["cmd"], key: "t" }}
        onAction={async () => {
          await runAndReport(
            () => runTasks("adopt", other.workspace),
            "Made task",
          );
          onChange();
        }}
      />
      <NewTaskAction />
    </ActionPanel>
  );
}

function FocusAction(props: { workspace: Workspace }) {
  return (
    <Action
      title="Focus Workspace"
      icon={Icon.Eye}
      onAction={async () => {
        await runTasks("focus", props.workspace.workspace);
        await closeMainWindow();
      }}
    />
  );
}

function NewTaskAction() {
  return (
    <Action.Push
      title="New Task"
      icon={Icon.Plus}
      shortcut={Keyboard.Shortcut.Common.New}
      target={<NewTaskForm />}
    />
  );
}

function RenameForm(props: { task: Workspace; onRename: () => void }) {
  const { task, onRename } = props;
  const { pop } = useNavigation();

  return (
    <Form
      actions={
        <ActionPanel>
          <Action.SubmitForm
            title="Rename Task"
            onSubmit={async (values: { name: string }) => {
              await runAndReport(
                () => runTasks("rename", task.workspace, values.name),
                "Renamed task",
              );
              onRename();
              pop();
            }}
          />
        </ActionPanel>
      }
    >
      <Form.TextField
        id="name"
        title="Name"
        defaultValue={task.named ? task.label : ""}
        placeholder="Leave empty to let Claude name it"
      />
    </Form>
  );
}

async function runAndReport(run: () => Promise<void>, successTitle: string) {
  try {
    await run();
    await showToast({ style: Toast.Style.Success, title: successTitle });
  } catch (error) {
    await showToast({
      style: Toast.Style.Failure,
      title: "Task command failed",
      message: error instanceof Error ? error.message : String(error),
    });
  }
}
