#!/bin/bash
set -Eeuo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
DIST="$ROOT/dist"
VERSION="$(/usr/bin/sed -nE 's/.*"version": "([^"]+)".*/\1/p' "$ROOT/package.json" | /usr/bin/head -n 1)"
STAGE="$(/usr/bin/mktemp -d "${TMPDIR:-/tmp}/zword-dmg.XXXXXX")"
DMG="$DIST/ZWord-$VERSION-macOS.dmg"
TEMP_DMG="$DIST/.ZWord-$VERSION-$$.dmg"
MOUNT="$STAGE/mount"
MOUNTED=0

cleanup() {
  if [[ $MOUNTED -eq 1 ]]; then /usr/bin/hdiutil detach "$MOUNT" -quiet || true; fi
  if [[ -f "$TEMP_DMG" ]]; then /bin/rm -f "$TEMP_DMG"; fi
  /bin/rm -rf "$STAGE"
}
trap cleanup EXIT

[[ "$(/usr/bin/uname -s)" == Darwin ]] || { printf 'DMG packaging requires macOS.\n' >&2; exit 1; }
[[ -n "$VERSION" ]] || { printf 'Could not read the package version.\n' >&2; exit 1; }

APP="$STAGE/Install ZWord.app"
/bin/mkdir -p "$STAGE/mount" "$DIST"
/usr/bin/osacompile -o "$APP" "$ROOT/scripts/macos-install-launcher.applescript"
/bin/mkdir -p "$APP/Contents/Resources"
/bin/cp "$ROOT/scripts/macos-installer.sh" "$APP/Contents/Resources/install.sh"
/bin/chmod 755 "$APP/Contents/Resources/install.sh"
/usr/bin/rsync -a --delete \
  --exclude='.git/' \
  --exclude='.playwright-mcp/' \
  --exclude='node_modules/' \
  --exclude='dist/' \
  --exclude='.DS_Store' \
  "$ROOT/" "$APP/Contents/Resources/ZWord/"

/usr/libexec/PlistBuddy -c 'Add :CFBundleIdentifier string com.zword.wps.installer' "$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c 'Set :CFBundleName "Install ZWord"' "$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Add :CFBundleShortVersionString string $VERSION" "$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c 'Add :LSUIElement bool false' "$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c 'Set :NSAppleEventsUsageDescription "ZWord installer opens Terminal to show installation progress."' "$APP/Contents/Info.plist"
/usr/bin/codesign --force --deep --sign - "$APP"
/usr/bin/codesign --verify --deep --strict "$APP"

cat > "$STAGE/README.txt" <<'README'
Install ZWord for WPS Office

1. Open Install ZWord.app.
2. The installer detects WPS Office, checks or installs Node.js 22 and Java 17,
   installs CZT in the ZWord folder, registers the add-in, and runs its checks.
3. Wait for the success message, then restart WPS Writer.

The installer works in the current user's account and does not require sudo.
Source code and documents remain local. If needed, CZT is downloaded from the
official Community Z Tools SourceForge files and verified with SHA-256.
The add-in is installed at ~/Library/Application Support/ZWord/App.
The local server starts automatically through a LaunchAgent.

If macOS blocks the unsigned app downloaded from the internet, Control-click
Install ZWord.app and choose Open.
README

/usr/bin/hdiutil create -quiet -volname "ZWord Installer" -srcfolder "$STAGE" -format UDZO "$TEMP_DMG"
/usr/bin/hdiutil verify "$TEMP_DMG"

/usr/bin/hdiutil attach -readonly -nobrowse -quiet -mountpoint "$MOUNT" "$TEMP_DMG"
MOUNTED=1
MOUNTED_INSTALLER="$MOUNT/Install ZWord.app/Contents/Resources/install.sh"
MOUNTED_SOURCE="$MOUNT/Install ZWord.app/Contents/Resources/ZWord"
[[ -x "$MOUNTED_INSTALLER" && -f "$MOUNTED_SOURCE/src/server.js" ]] || { printf 'DMG payload is incomplete.\n' >&2; exit 1; }
ZWORD_SOURCE_DIR="$MOUNTED_SOURCE" /bin/bash "$MOUNTED_INSTALLER" --dry-run
/usr/bin/hdiutil detach "$MOUNT" -quiet
MOUNTED=0
/bin/mv -f "$TEMP_DMG" "$DMG"

printf '\nDMG created and checked: %s\n' "$DMG"
