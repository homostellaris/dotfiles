#!/bin/bash
set -u
export PATH=/opt/homebrew/bin:/usr/bin:/bin

SLOTS="1 2 3 4 5 6 7 8 9"
ANCHORS="Q W E"
TEMPORARY_WORKSPACE="task-move"
LABELS_DIR="$HOME/.cache/aerospace-labels"
REFRESH_LABELS="$HOME/.config/aerospace/scripts/refresh-labels.sh"
STARTER_LAYOUT_FILE="$HOME/.config/aerospace/task-layout.sh"
WAIT_ATTEMPTS=150

main() {
	mkdir -p "$LABELS_DIR"
	case "${1:-}" in
		new) shift; new_task "$@" ;;
		move) move_task "${2:-}" "${3:-}" ;;
		close) close_task "${2:-$(focused_workspace)}" ;;
		rename) rename_task "${2:-}" "${3:-}" ;;
		focus) focus_task "${2:-}" ;;
		adopt) adopt_workspace "${2:-}" ;;
		list) list_workspaces ;;
		*) fail "usage: tasks.sh new [--at <slot>] [name] | move <from> <to> | close [slot] | rename <slot> [name] | focus <slot> | adopt <workspace> | list" ;;
	esac
}

new_task() {
	local position=""
	if [ "${1:-}" = "--at" ]; then
		position="${2:-}"
		require_slot "$position"
		shift 2
	fi
	local name="${1:-}"

	local slot
	slot=$(first_empty_slot) || fail "All task slots are full"
	set_name "$slot" "$name"
	aerospace workspace "$slot"
	open_starter_layout "$slot"

	if [ -n "$position" ] && [ "$position" -lt "$slot" ]; then
		move_task "$slot" "$position"
	fi
}

first_empty_slot() {
	local slot
	for slot in $SLOTS; do
		if [ "$(window_count "$slot")" -eq 0 ]; then
			echo "$slot"
			return 0
		fi
	done
	return 1
}

open_starter_layout() {
	local slot="$1"
	local STARTER_LAYOUT=()
	local STARTER_TILING=""
	source "$STARTER_LAYOUT_FILE"

	local first_window_id=""
	local command window_id
	for command in ${STARTER_LAYOUT[@]+"${STARTER_LAYOUT[@]}"}; do
		window_id=$(open_window_in "$slot" "$command")
		[ -z "$first_window_id" ] && first_window_id="$window_id"
	done

	if [ -n "$STARTER_TILING" ]; then
		aerospace flatten-workspace-tree --workspace "$slot"
		aerospace layout --workspace "$slot" --root "$STARTER_TILING"
	fi
	[ -n "$first_window_id" ] && aerospace focus --window-id "$first_window_id"
}

open_window_in() {
	local slot="$1"
	local command="$2"
	local existing_window_ids
	existing_window_ids=$(all_window_ids)

	eval "$command" >/dev/null 2>&1

	local window_id
	if ! window_id=$(wait_for_new_window "$existing_window_ids"); then
		echo "No window appeared for: $command" >&2
		return
	fi
	aerospace move-node-to-workspace --window-id "$window_id" "$slot"
	aerospace workspace "$slot"
	aerospace focus --window-id "$window_id"
	echo "$window_id"
}

wait_for_new_window() {
	local existing_window_ids="$1"
	local new_window_id
	for _ in $(seq 1 "$WAIT_ATTEMPTS"); do
		new_window_id=$(comm -13 <(echo "$existing_window_ids") <(all_window_ids) | head -1)
		if [ -n "$new_window_id" ]; then
			echo "$new_window_id"
			return 0
		fi
		sleep 0.1
	done
	return 1
}

menu_new_window() {
	local app="$1"
	if [ "$(osascript -e "application \"$app\" is running")" != "true" ]; then
		open -a "$app"
		return
	fi
	osascript - "$app" <<'EOF'
on run argv
	tell application "System Events" to tell process (item 1 of argv)
		repeat with menuBarItem in menu bar items of menu bar 1
			try
				click (first menu item of menu 1 of menuBarItem whose name is "New Window")
				return
			end try
		end repeat
	end tell
	error "No New Window menu item in " & (item 1 of argv)
end run
EOF
}

move_task() {
	local from="$1"
	local to="$2"
	require_slot "$from"
	require_slot "$to"
	[ "$from" = "$to" ] && return 0

	local focused
	focused=$(focused_workspace)

	move_workspace_contents "$from" "$TEMPORARY_WORKSPACE"
	local slot
	if [ "$from" -gt "$to" ]; then
		for slot in $(seq $((from - 1)) -1 "$to"); do
			move_workspace_contents "$slot" $((slot + 1))
		done
	else
		for slot in $(seq $((from + 1)) "$to"); do
			move_workspace_contents "$slot" $((slot - 1))
		done
	fi
	move_workspace_contents "$TEMPORARY_WORKSPACE" "$to"

	follow_focus "$focused" "$from" "$to"
	refresh_swiftbar
}

follow_focus() {
	local focused="$1"
	local from="$2"
	local to="$3"
	is_slot "$focused" || return 0

	local new_position="$focused"
	if [ "$focused" = "$from" ]; then
		new_position="$to"
	elif [ "$from" -gt "$to" ] && [ "$focused" -ge "$to" ] && [ "$focused" -lt "$from" ]; then
		new_position=$((focused + 1))
	elif [ "$from" -lt "$to" ] && [ "$focused" -gt "$from" ] && [ "$focused" -le "$to" ]; then
		new_position=$((focused - 1))
	fi
	aerospace workspace "$new_position"
}

move_workspace_contents() {
	local source="$1"
	local destination="$2"
	local window_id
	for window_id in $(window_ids_in "$source"); do
		aerospace move-node-to-workspace --window-id "$window_id" "$destination"
	done
	move_label_files "$source" "$destination"
}

move_label_files() {
	local source="$1"
	local destination="$2"
	local extension
	for extension in label hash name; do
		if [ -f "$LABELS_DIR/$source.$extension" ]; then
			mv "$LABELS_DIR/$source.$extension" "$LABELS_DIR/$destination.$extension"
		else
			rm -f "$LABELS_DIR/$destination.$extension"
		fi
	done
}

close_task() {
	local slot="$1"
	require_slot "$slot"

	local window_id
	for window_id in $(window_ids_in "$slot"); do
		aerospace close --window-id "$window_id"
	done
	wait_until_empty "$slot" || fail "Task $slot still has open windows"

	rm -f "$LABELS_DIR/$slot.label" "$LABELS_DIR/$slot.hash" "$LABELS_DIR/$slot.name"
	compact_slots
	refresh_swiftbar
}

wait_until_empty() {
	local slot="$1"
	for _ in $(seq 1 "$WAIT_ATTEMPTS"); do
		[ "$(window_count "$slot")" -eq 0 ] && return 0
		sleep 0.1
	done
	return 1
}

compact_slots() {
	local focused
	focused=$(focused_workspace)
	local next_position=1
	local slot
	for slot in $SLOTS; do
		[ "$(window_count "$slot")" -eq 0 ] && continue
		if [ "$slot" != "$next_position" ]; then
			move_workspace_contents "$slot" "$next_position"
			[ "$slot" = "$focused" ] && aerospace workspace "$next_position"
		fi
		next_position=$((next_position + 1))
	done
}

rename_task() {
	local slot="$1"
	local name="$2"
	require_slot "$slot"
	set_name "$slot" "$name"

	if [ -n "$name" ]; then
		printf '%s' "$name" > "$LABELS_DIR/$slot.label"
		refresh_swiftbar
	else
		"$REFRESH_LABELS" "$slot" >/dev/null 2>&1 &
	fi
}

set_name() {
	local slot="$1"
	local name="$2"
	if [ -n "$name" ]; then
		printf '%s' "$name" > "$LABELS_DIR/$slot.name"
	else
		rm -f "$LABELS_DIR/$slot.name" "$LABELS_DIR/$slot.hash"
	fi
}

focus_task() {
	[ -n "$1" ] || fail "No workspace given"
	aerospace workspace "$1"
}

adopt_workspace() {
	local workspace="$1"
	[ "$(workspace_kind "$workspace")" = "other" ] || fail "Only workspaces outside the task slots and anchors can become tasks: $workspace"

	local slot
	slot=$(first_empty_slot) || fail "All task slots are full"
	move_workspace_contents "$workspace" "$slot"
	refresh_swiftbar
}

list_workspaces() {
	local focused
	focused=$(focused_workspace)
	local workspace
	for workspace in $(aerospace list-workspaces --all); do
		[ "$workspace" = "$TEMPORARY_WORKSPACE" ] && continue
		aerospace list-windows --workspace "$workspace" --json 2>/dev/null \
			| jq -c \
				--arg workspace "$workspace" \
				--arg kind "$(workspace_kind "$workspace")" \
				--arg focused "$focused" \
				--arg label "$(cat "$LABELS_DIR/$workspace.label" 2>/dev/null)" \
				--arg name "$(cat "$LABELS_DIR/$workspace.name" 2>/dev/null)" \
				'{
					workspace: $workspace,
					kind: $kind,
					label: $label,
					named: ($name != ""),
					focused: ($workspace == $focused),
					apps: ([.[]."app-name"] | unique),
					windowCount: length
				}'
	done | jq -s .
}

workspace_kind() {
	local anchor
	if is_slot "$1"; then
		echo task
		return
	fi
	for anchor in $ANCHORS; do
		if [ "$1" = "$anchor" ]; then
			echo anchor
			return
		fi
	done
	echo other
}

window_ids_in() {
	aerospace list-windows --workspace "$1" --format '%{window-id}' 2>/dev/null
}

window_count() {
	aerospace list-windows --workspace "$1" --count 2>/dev/null || echo 0
}

all_window_ids() {
	aerospace list-windows --all --format '%{window-id}' | sort
}

focused_workspace() {
	aerospace list-workspaces --focused
}

require_slot() {
	is_slot "$1" || fail "Not a task slot: $1"
}

is_slot() {
	local slot
	for slot in $SLOTS; do
		[ "$1" = "$slot" ] && return 0
	done
	return 1
}

refresh_swiftbar() {
	open -g 'swiftbar://refreshplugin?name=workspace-labels' >/dev/null 2>&1 || true
}

fail() {
	echo "$1" >&2
	exit 1
}

main "$@"
