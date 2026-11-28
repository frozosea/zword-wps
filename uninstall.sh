#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OLD_WORD_MANIFEST="$HOME/Library/Containers/com.microsoft.Word/Data/Documents/wef/ZWord.xml"

node "$ROOT/scripts/register-wps.js" uninstall
rm -f "$OLD_WORD_MANIFEST"
printf 'Restart WPS Writer to unload ZWord.\n'
