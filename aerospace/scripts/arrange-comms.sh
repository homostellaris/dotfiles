#!/bin/sh
set -u
export PATH=/opt/homebrew/bin:/usr/bin:/bin

WORKSPACE="W"
FIRST_APP="com.tinyspeck.slackmacgap"

window_count=$(aerospace list-windows --workspace "$WORKSPACE" --count)
aerospace flatten-workspace-tree --workspace "$WORKSPACE"
aerospace layout --workspace "$WORKSPACE" --root v_accordion

for window_id in $(aerospace list-windows --workspace "$WORKSPACE" --app-bundle-id "$FIRST_APP" --format '%{window-id}'); do
	moves=0
	while [ "$moves" -lt "$window_count" ] && aerospace move --window-id "$window_id" up 2>/dev/null; do
		moves=$((moves + 1))
	done
done
