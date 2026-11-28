#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OLD_WORD_MANIFEST="$HOME/Library/Containers/com.microsoft.Word/Data/Documents/wef/ZWord.xml"
WPS_DATA="$HOME/Library/Containers/com.kingsoft.wpsoffice.mac/Data"

for program in node npm java; do
  if ! command -v "$program" >/dev/null 2>&1; then
    printf 'Missing required program: %s\n' "$program" >&2
    exit 1
  fi
done

cd "$ROOT"
npm install --no-audit --no-fund
if [[ ! -d "$WPS_DATA" ]]; then
  printf 'WPS Office for Mac was not found at the standard container path: %s\n' "$WPS_DATA" >&2
  exit 1
fi

node "$ROOT/scripts/register-wps.js" install
rm -f "$OLD_WORD_MANIFEST"
printf 'Start the local server with: %s/start.sh\n' "$ROOT"
printf 'Restart WPS Writer if it is already open.\n'
printf 'CZT is detected from standard user locations or downloaded from SourceForge on the first type check.\n'
