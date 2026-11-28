#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OLD_WORD_MANIFEST="$HOME/Library/Containers/com.microsoft.Word/Data/Documents/wef/ZWord.xml"
APP_SUPPORT="$HOME/Library/Application Support/ZWord"
LAUNCH_AGENT_LABEL="com.zword.wps.local-server"
LAUNCH_AGENT="$HOME/Library/LaunchAgents/$LAUNCH_AGENT_LABEL.plist"
NODE_BIN="${ZWORD_NODE_BIN:-$(command -v node 2>/dev/null || true)}"

if [[ -z "$NODE_BIN" && -x "$APP_SUPPORT/Runtime/node-v22/bin/node" ]]; then
  NODE_BIN="$APP_SUPPORT/Runtime/node-v22/bin/node"
fi
if [[ -z "$NODE_BIN" && -x "$APP_SUPPORT/Runtime/node/bin/node" ]]; then
  NODE_BIN="$APP_SUPPORT/Runtime/node/bin/node"
fi
if [[ -z "$NODE_BIN" ]]; then
  for candidate in "$APP_SUPPORT"/Runtime/node-v*/bin/node; do
    if [[ -x "$candidate" ]]; then NODE_BIN="$candidate"; break; fi
  done
fi
if [[ -z "$NODE_BIN" ]]; then
  printf 'Node.js is required to remove the WPS registration.\n' >&2
  exit 1
fi

uid="$(/usr/bin/id -u)"
/bin/launchctl bootout "gui/$uid" "$LAUNCH_AGENT" >/dev/null 2>&1 || true
/bin/rm -f "$LAUNCH_AGENT"

found_publish=0
for publish in "${WPS_PUBLISH_XML_PATH:-}" "$HOME"/Library/Containers/com.kingsoft.wpsoffice*/Data/.kingsoft/wps/jsaddons/publish.xml; do
  [[ -n "$publish" && -f "$publish" ]] || continue
  found_publish=1
  WPS_PUBLISH_XML_PATH="$publish" "$NODE_BIN" "$ROOT/scripts/register-wps.js" uninstall
done
if [[ $found_publish -eq 0 ]]; then
  "$NODE_BIN" "$ROOT/scripts/register-wps.js" uninstall
fi

for component in App CZT Runtime Logs; do
  if [[ -e "$APP_SUPPORT/$component" || -L "$APP_SUPPORT/$component" ]]; then
    /bin/rm -rf "${APP_SUPPORT:?}/$component"
  fi
done
rmdir "$APP_SUPPORT" 2>/dev/null || true

if [[ -f "$OLD_WORD_MANIFEST" ]]; then /bin/rm -f "$OLD_WORD_MANIFEST"; fi

printf 'Removed ZWord registrations, app files, CZT copy, runtimes, and LaunchAgent. Restart WPS Writer to unload the tab.\n'
