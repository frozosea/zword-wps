#!/bin/bash
set -Eeuo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SOURCE_DIR="${ZWORD_SOURCE_DIR:-$SCRIPT_DIR/ZWord}"
APP_SUPPORT="$HOME/Library/Application Support/ZWord"
APP_ROOT="$APP_SUPPORT/App"
RUNTIME_DIR="$APP_SUPPORT/Runtime"
LAUNCH_AGENT_LABEL="com.zword.wps.local-server"
LAUNCH_AGENT="$HOME/Library/LaunchAgents/$LAUNCH_AGENT_LABEL.plist"
LOG_DIR="$APP_SUPPORT/Logs"
CZT_JAR_PATH="$APP_SUPPORT/CZT/czt.jar"
PORT=38454
DRY_RUN=0
INSTALL_COMMITTED=0
APP_UPDATE_STARTED=0
BACKUP_APP=""
NODE_BIN=""
JAVA_BIN=""
WPS_APP_PATH=""
WPS_BUNDLE_ID=""
WPS_PUBLISH_XML_PATH=""
PUBLISH_BACKUP=""
PUBLISH_EXISTED=0
PUBLISH_UPDATE_STARTED=0
LAUNCH_AGENT_BACKUP=""
LAUNCH_AGENT_EXISTED=0
LAUNCH_AGENT_WAS_LOADED=0
LAUNCH_AGENT_UPDATE_STARTED=0
LAUNCH_AGENT_STARTED=0

log() { printf '\n[ZWord] %s\n' "$*"; }
fail() { log "ERROR: $*" >&2; exit 1; }

rollback_install() {
  local status=$?
  if [[ $status -ne 0 && $INSTALL_COMMITTED -eq 0 && $APP_UPDATE_STARTED -eq 1 ]]; then
    log 'Installation failed. Restoring the previous add-in version.' >&2
    local uid
    uid="$(/usr/bin/id -u)"
    if [[ $LAUNCH_AGENT_STARTED -eq 1 ]]; then /bin/launchctl bootout "gui/$uid/$LAUNCH_AGENT_LABEL" >/dev/null 2>&1 || true; fi
    if [[ -d "$APP_ROOT" ]]; then /bin/rm -rf "$APP_ROOT"; fi
    if [[ -n "$BACKUP_APP" && -d "$BACKUP_APP" ]]; then /bin/mv "$BACKUP_APP" "$APP_ROOT"; fi
    if [[ $PUBLISH_UPDATE_STARTED -eq 1 ]]; then
      if [[ $PUBLISH_EXISTED -eq 1 && -f "$PUBLISH_BACKUP" ]]; then /bin/cp -p "$PUBLISH_BACKUP" "$WPS_PUBLISH_XML_PATH"; else /bin/rm -f "$WPS_PUBLISH_XML_PATH"; fi
    fi
    if [[ $LAUNCH_AGENT_UPDATE_STARTED -eq 1 ]]; then
      if [[ $LAUNCH_AGENT_EXISTED -eq 1 && -f "$LAUNCH_AGENT_BACKUP" ]]; then
        /bin/cp -p "$LAUNCH_AGENT_BACKUP" "$LAUNCH_AGENT"
      else
        /bin/rm -f "$LAUNCH_AGENT"
      fi
      if [[ $LAUNCH_AGENT_WAS_LOADED -eq 1 && $LAUNCH_AGENT_EXISTED -eq 1 ]]; then
        /bin/launchctl bootstrap "gui/$uid" "$LAUNCH_AGENT" >/dev/null 2>&1 || true
        /bin/launchctl kickstart -k "gui/$uid/$LAUNCH_AGENT_LABEL" >/dev/null 2>&1 || true
      fi
    fi
  fi
  [[ -z "$PUBLISH_BACKUP" ]] || /bin/rm -f "$PUBLISH_BACKUP"
  [[ -z "$LAUNCH_AGENT_BACKUP" ]] || /bin/rm -f "$LAUNCH_AGENT_BACKUP"
}
trap rollback_install EXIT

is_wps_app() {
  local app_path="$1"
  local bundle_id
  [[ -d "$app_path/Contents" && -f "$app_path/Contents/Info.plist" ]] || return 1
  bundle_id="$(/usr/libexec/PlistBuddy -c 'Print :CFBundleIdentifier' "$app_path/Contents/Info.plist" 2>/dev/null || true)"
  [[ "$bundle_id" == com.kingsoft.wpsoffice* ]] || return 1
  WPS_APP_PATH="$app_path"
  WPS_BUNDLE_ID="$bundle_id"
  return 0
}

find_wps_app() {
  local app_path search_root
  local search_roots=(/Applications "$HOME/Applications" "$HOME/Desktop" "$HOME/Downloads")

  if [[ -n "${ZWORD_WPS_APP:-}" ]] && is_wps_app "$ZWORD_WPS_APP"; then return 0; fi

  if [[ -x /usr/bin/mdfind ]]; then
    while IFS= read -r app_path; do
      [[ -n "$app_path" ]] || continue
      if is_wps_app "$app_path"; then return 0; fi
    done < <(/usr/bin/mdfind 'kMDItemCFBundleIdentifier == "com.kingsoft.wpsoffice.mac"' 2>/dev/null || true)
  fi

  for search_root in "${search_roots[@]}"; do
    [[ -d "$search_root" ]] || continue
    while IFS= read -r -d '' app_path; do
      if is_wps_app "$app_path"; then return 0; fi
    done < <(/usr/bin/find "$search_root" -maxdepth 5 -type d -name '*.app' -prune -print0 2>/dev/null || true)
  done
  return 1
}

detect_wps() {
  find_wps_app || fail 'WPS Office was not found. Install WPS Office and run the installer again.'
  local container="$HOME/Library/Containers/$WPS_BUNDLE_ID/Data"
  WPS_PUBLISH_XML_PATH="$container/.kingsoft/wps/jsaddons/publish.xml"

  local existing_publish
  for existing_publish in "$HOME"/Library/Containers/com.kingsoft.wpsoffice*/Data/.kingsoft/wps/jsaddons/publish.xml; do
    if [[ -f "$existing_publish" ]]; then
      WPS_PUBLISH_XML_PATH="$existing_publish"
      break
    fi
  done
  log "Found WPS Office: $WPS_APP_PATH"
  log "WPS add-in profile: $WPS_PUBLISH_XML_PATH"
}

node_is_usable() {
  local node_path="$1" version major
  [[ -x "$node_path" ]] || return 1
  version="$("$node_path" --version 2>/dev/null || true)"
  version="${version#v}"
  major="${version%%.*}"
  [[ "$major" =~ ^[0-9]+$ ]] && (( major >= 18 ))
}

find_node() {
  local candidate
  local candidates=(
    "$(command -v node 2>/dev/null || true)"
    /opt/homebrew/bin/node
    /usr/local/bin/node
    "$HOME/.volta/bin/node"
    "$HOME/.local/bin/node"
  )
  local nvm_candidate
  for nvm_candidate in "$HOME"/.nvm/versions/node/*/bin/node; do candidates+=("$nvm_candidate"); done
  local mise_candidate
  for mise_candidate in "$HOME"/.local/share/mise/installs/node/*/bin/node; do candidates+=("$mise_candidate"); done
  for candidate in "${candidates[@]}"; do
    if [[ -n "$candidate" ]] && node_is_usable "$candidate"; then NODE_BIN="$candidate"; return 0; fi
  done
  return 1
}

install_node() {
  local architecture archive expected actual base version
  case "$(/usr/bin/uname -m)" in
    arm64) architecture=arm64 ;;
    x86_64) architecture=x64 ;;
    *) fail "Unsupported Mac architecture: $(/usr/bin/uname -m)" ;;
  esac

  local temp_dir="$APP_SUPPORT/.node-install-$$"
  /bin/mkdir -p "$temp_dir"
  base='https://nodejs.org/dist/latest-v22.x'
  log 'Node.js 18+ was not found. Downloading Node.js 22 LTS from nodejs.org.'
  /usr/bin/curl -fsSL --retry 2 "$base/SHASUMS256.txt" -o "$temp_dir/SHASUMS256.txt"
  archive="$(/usr/bin/awk -v arch="$architecture" '$2 ~ /^node-v22\./ && $2 ~ /-darwin-/ && $2 ~ /\.tar\.xz$/ && index($2, "-darwin-" arch ".") {print $2; exit}' "$temp_dir/SHASUMS256.txt")"
  [[ -n "$archive" ]] || fail 'Could not find a Node.js archive for this Mac.'
  expected="$(/usr/bin/awk -v file="$archive" '$2 == file {print $1; exit}' "$temp_dir/SHASUMS256.txt")"
  [[ "$expected" =~ ^[a-fA-F0-9]{64}$ ]] || fail 'The Node.js archive SHA-256 was not found.'
  /usr/bin/curl -fL --retry 2 "$base/$archive" -o "$temp_dir/$archive"
  actual="$(/usr/bin/shasum -a 256 "$temp_dir/$archive" | /usr/bin/awk '{print $1}')"
  [[ "$actual" == "$expected" ]] || fail 'Node.js SHA-256 verification failed.'
  version="${archive#node-v}"
  version="${version%%-darwin-*}"
  /bin/mkdir -p "$temp_dir/unpacked" "$RUNTIME_DIR"
  /usr/bin/tar -xJf "$temp_dir/$archive" --strip-components=1 -C "$temp_dir/unpacked"
  local target="$RUNTIME_DIR/node-v$version"
  /bin/rm -rf "$target"
  /bin/mv "$temp_dir/unpacked" "$target"
  /bin/rm -rf "$temp_dir"
  NODE_BIN="$target/bin/node"
  node_is_usable "$NODE_BIN" || fail 'The downloaded Node.js runtime could not be started.'
  log "Node.js installed: $NODE_BIN"
}

java_is_usable() {
  local java_path="$1" output version major
  [[ -x "$java_path" ]] || return 1
  output="$("$java_path" -version 2>&1 || true)"
  version="$(printf '%s\n' "$output" | /usr/bin/sed -nE 's/.*version "([0-9]+).*/\1/p' | /usr/bin/head -n 1)"
  [[ "$version" =~ ^[0-9]+$ ]] || return 1
  major="$version"
  (( major >= 17 ))
}

find_java() {
  local candidate
  local candidates=(
    "${JAVA_HOME:+$JAVA_HOME/bin/java}"
    "$(command -v java 2>/dev/null || true)"
    /usr/bin/java
    /opt/homebrew/bin/java
    /usr/local/bin/java
  )
  if [[ -x /usr/libexec/java_home ]]; then
    candidate="$(/usr/libexec/java_home -v 17 2>/dev/null || true)"
    [[ -n "$candidate" ]] && candidates+=("$candidate/bin/java")
  fi
  for candidate in "${candidates[@]}"; do
    if [[ -n "$candidate" ]] && java_is_usable "$candidate"; then JAVA_BIN="$candidate"; return 0; fi
  done
  return 1
}

install_java() {
  local architecture adoptium_arch api_url asset_json download_url expected archive actual
  case "$(/usr/bin/uname -m)" in
    arm64) adoptium_arch=aarch64 ;;
    x86_64) adoptium_arch=x64 ;;
    *) fail "Unsupported Mac architecture: $(/usr/bin/uname -m)" ;;
  esac
  local temp_dir="$APP_SUPPORT/.java-install-$$"
  /bin/mkdir -p "$temp_dir"
  api_url="https://api.adoptium.net/v3/assets/latest/17/hotspot?architecture=$adoptium_arch&image_type=jre&os=mac&vendor=eclipse"
  log 'Java 17+ was not found. Downloading the Temurin JRE 17.'
  /usr/bin/curl -fsSL --retry 2 "$api_url" -o "$temp_dir/assets.json"
  asset_json="$("$NODE_BIN" -e 'const fs=require("node:fs"); const data=JSON.parse(fs.readFileSync(process.argv[1],"utf8")); const item=data.find(x=>x.binary?.package?.link&&x.binary?.package?.checksum); if(!item)process.exit(2); console.log(item.binary.package.link); console.log(item.binary.package.checksum); console.log(item.binary.package.name)' "$temp_dir/assets.json")" || fail 'Could not get JRE metadata from Adoptium.'
  download_url="$(printf '%s\n' "$asset_json" | /usr/bin/sed -n '1p')"
  expected="$(printf '%s\n' "$asset_json" | /usr/bin/sed -n '2p')"
  archive="$(printf '%s\n' "$asset_json" | /usr/bin/sed -n '3p')"
  [[ "$download_url" == https://github.com/adoptium/temurin17-binaries/releases/download/* ]] || fail 'Adoptium returned an unexpected JRE download URL.'
  [[ "$expected" =~ ^[a-fA-F0-9]{64}$ ]] || fail 'The Java archive SHA-256 was not found.'
  [[ "$archive" == *.tar.gz || "$archive" == *.zip ]] || fail 'The JRE archive format is not supported.'
  /usr/bin/curl -fL --retry 2 "$download_url" -o "$temp_dir/$archive"
  actual="$(/usr/bin/shasum -a 256 "$temp_dir/$archive" | /usr/bin/awk '{print $1}')"
  [[ "$actual" == "$expected" ]] || fail 'Java SHA-256 verification failed.'
  /bin/mkdir -p "$temp_dir/unpacked" "$RUNTIME_DIR"
  if [[ "$archive" == *.tar.gz ]]; then
    /usr/bin/tar -xzf "$temp_dir/$archive" -C "$temp_dir/unpacked"
  else
    /usr/bin/ditto -x -k "$temp_dir/$archive" "$temp_dir/unpacked"
  fi
  local extracted_java
  extracted_java="$(/usr/bin/find "$temp_dir/unpacked" -type f -path '*/bin/java' -print -quit)"
  [[ -n "$extracted_java" ]] || fail 'The Temurin archive does not contain a java executable.'
  local extracted_root="${extracted_java%/Contents/Home/bin/java}"
  if [[ "$extracted_root" == "$extracted_java" ]]; then extracted_root="${extracted_java%/bin/java}"; fi
  local target="$RUNTIME_DIR/temurin-17"
  /bin/rm -rf "$target"
  /bin/mv "$extracted_root" "$target"
  /bin/rm -rf "$temp_dir"
  JAVA_BIN="$(/usr/bin/find "$target" -type f -path '*/bin/java' -print -quit)"
  java_is_usable "$JAVA_BIN" || fail 'The downloaded Java runtime could not be started.'
  log "Java installed: $JAVA_BIN"
}

write_launch_agent() {
  local temporary="$LAUNCH_AGENT.$$"
  /bin/mkdir -p "$(/usr/bin/dirname "$LAUNCH_AGENT")" "$LOG_DIR"
  "$NODE_BIN" - "$temporary" "$NODE_BIN" "$APP_ROOT/src/server.js" "$APP_ROOT" "$LOG_DIR/server.log" "$JAVA_BIN" "$CZT_JAR_PATH" <<'NODE'
const fs = require('node:fs');
const [file, node, server, workdir, log, java, czt] = process.argv.slice(2);
const escape = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const string = (key, value) => `<key>${key}</key><string>${escape(value)}</string>`;
const array = (key, values) => `<key>${key}</key><array>${values.map(value => `<string>${escape(value)}</string>`).join('')}</array>`;
const plist = `<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0"><dict>${string('Label', 'com.zword.wps.local-server')}${array('ProgramArguments', [node, server])}<key>RunAtLoad</key><true/><key>KeepAlive</key><true/>${string('WorkingDirectory', workdir)}${string('StandardOutPath', log)}${string('StandardErrorPath', log)}<key>EnvironmentVariables</key><dict>${string('JAVA_BIN', java)}${string('CZT_JAR', czt)}${string('PATH', '/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:/usr/sbin:/sbin')}<key>PORT</key><string>38454</string></dict></dict></plist>\n`;
fs.writeFileSync(file, plist, { mode: 0o600 });
NODE
  /usr/bin/plutil -lint "$temporary" >/dev/null
  /bin/mv "$temporary" "$LAUNCH_AGENT"
}

stop_existing_zword_server() {
  local pids pid owner command working_directory package_name listener
  pids="$(/usr/sbin/lsof -n -P -t -iTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
  [[ -n "$pids" ]] || return 0

  for pid in $pids; do
    owner="$(/bin/ps -p "$pid" -o uid= 2>/dev/null | /usr/bin/tr -d '[:space:]')"
    command="$(/bin/ps -p "$pid" -o command= 2>/dev/null || true)"
    working_directory="$(/usr/sbin/lsof -a -p "$pid" -d cwd -Fn 2>/dev/null | /usr/bin/sed -n 's/^n//p')"
    package_name=""
    if [[ -f "$working_directory/package.json" ]]; then
      package_name="$("$NODE_BIN" -e 'const fs=require("node:fs"); try { console.log(JSON.parse(fs.readFileSync(process.argv[1],"utf8")).name || ""); } catch {}' "$working_directory/package.json")"
    fi
    if [[ "$owner" != "$(/usr/bin/id -u)" || "$command" != *'src/server.js'* || "$package_name" != 'zword-wps' ]]; then
      fail "Port $PORT is used by another process (PID $pid, $command). The process was not stopped."
    fi

    log "Migrating the existing ZWord server from $working_directory to the LaunchAgent."
    /bin/kill -TERM "$pid"
    local listener_stopped=0
    for _ in {1..40}; do
      listener="$(/usr/sbin/lsof -n -P -t -iTCP:"$PORT" -sTCP:LISTEN 2>/dev/null || true)"
      if [[ -z "$listener" ]]; then listener_stopped=1; break; fi
      /bin/sleep 0.25
    done
    [[ $listener_stopped -eq 1 ]] || fail "The existing ZWord server did not release port $PORT."
  done
}

smoke_test_server() {
  local response=""
  log 'Checking the local server, WPS pane, and type-check endpoint.'
  for _ in {1..40}; do
    response="$(/usr/bin/curl -fsS "http://127.0.0.1:$PORT/api/health" 2>/dev/null || true)"
    if [[ "$response" == *'"cztReady":true'* ]]; then break; fi
    /bin/sleep 0.5
  done
  [[ "$response" == *'"cztReady":true'* ]] || fail 'The local server or CZT did not become available.'
  "$NODE_BIN" - "$PORT" "$APP_ROOT/test/PhoneDB.tex" <<'NODE'
const fs = require('node:fs');
const port = process.argv[2];
const latex = fs.readFileSync(process.argv[3], 'utf8');
(async () => {
  for (const route of ['/', '/manifest.xml', '/ribbon.xml', '/taskpane.html']) {
    const response = await fetch(`http://127.0.0.1:${port}${route}`);
    if (!response.ok) throw new Error(`${route} returned HTTP ${response.status}`);
  }
  const response = await fetch(`http://127.0.0.1:${port}/api/typecheck`, {
    method: 'POST',
    headers: { Origin: `http://127.0.0.1:${port}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ latex })
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(result.error || result.output || `Type Check returned HTTP ${response.status}`);
  process.stdout.write('The server, WPS manifest, ribbon, task pane, and CZT Type Check are available.\n');
})().catch(error => { console.error(error.message); process.exitCode = 1; });
NODE
}

if [[ "${1:-}" == '--dry-run' ]]; then DRY_RUN=1; fi
[[ "$(/usr/bin/uname -s)" == Darwin ]] || fail 'This installer requires macOS.'
[[ -d "$SOURCE_DIR" && -f "$SOURCE_DIR/src/server.js" ]] || fail 'ZWord files were not found in the installer image.'

detect_wps
if find_node; then
  log "Node.js is available: $NODE_BIN"
elif [[ $DRY_RUN -eq 1 ]]; then
  log 'Node.js 18+ is missing; a full installation will download Node.js 22 LTS.'
else
  /bin/mkdir -p "$APP_SUPPORT"
  install_node
fi

if find_java; then
  log "Java 17+ is available: $JAVA_BIN"
elif [[ $DRY_RUN -eq 1 ]]; then
  log 'Java 17+ is missing; a full installation will download the Temurin JRE 17.'
else
  /bin/mkdir -p "$APP_SUPPORT"
  [[ -n "$NODE_BIN" ]] || install_node
  install_java
fi

if [[ $DRY_RUN -eq 1 ]]; then
  log 'Detection-only mode: no files or settings were changed.'
  exit 0
fi

/bin/mkdir -p "$APP_SUPPORT"
local_app_stage="$APP_SUPPORT/.App-install-$$"
/bin/rm -rf "$local_app_stage"
/usr/bin/ditto --norsrc "$SOURCE_DIR" "$local_app_stage"
if [[ -d "$APP_ROOT" ]]; then
  BACKUP_APP="$APP_SUPPORT/.App-backup-$(/bin/date +%Y%m%d-%H%M%S)-$$"
  /bin/mv "$APP_ROOT" "$BACKUP_APP"
  APP_UPDATE_STARTED=1
fi
/bin/mv "$local_app_stage" "$APP_ROOT"
APP_UPDATE_STARTED=1

log 'Checking the ZWord tools.'
/bin/mkdir -p "$(/usr/bin/dirname "$CZT_JAR_PATH")"
CZT_SHA256="$(cd "$APP_ROOT" && "$NODE_BIN" -p 'require("./src/typecheck").CZT_SHA256')"
if [[ ! -f "$CZT_JAR_PATH" || "$(/usr/bin/shasum -a 256 "$CZT_JAR_PATH" | /usr/bin/awk '{print $1}')" != "$CZT_SHA256" ]]; then
  log 'Installing CZT in the ZWord folder and verifying SHA-256.'
  (cd "$APP_ROOT" && "$NODE_BIN" -e 'require("./src/typecheck").downloadCztJar({cachePath:process.argv[1]}).then(()=>console.log("CZT JAR downloaded and verified."),error=>{console.error(error.message);process.exitCode=1})' "$CZT_JAR_PATH")
fi
(
  cd "$APP_ROOT"
  "$NODE_BIN" --test test/*.test.js
  JAVA_BIN="$JAVA_BIN" CZT_JAR="$CZT_JAR_PATH" "$NODE_BIN" scripts/test-czt.js
)

log 'Registering ZWord in the detected WPS profile.'
/bin/mkdir -p "$(/usr/bin/dirname "$WPS_PUBLISH_XML_PATH")"
PUBLISH_BACKUP="$APP_SUPPORT/.publish.xml.backup-$$"
if [[ -f "$WPS_PUBLISH_XML_PATH" ]]; then
  /bin/cp -p "$WPS_PUBLISH_XML_PATH" "$PUBLISH_BACKUP"
  PUBLISH_EXISTED=1
fi
PUBLISH_UPDATE_STARTED=1
WPS_PUBLISH_XML_PATH="$WPS_PUBLISH_XML_PATH" "$NODE_BIN" "$APP_ROOT/scripts/register-wps.js" install
/usr/bin/grep -q 'name="ZWord"' "$WPS_PUBLISH_XML_PATH" || fail 'WPS did not save the ZWord add-in entry.'

log 'Configuring the local server to start automatically for this user.'
LAUNCH_AGENT_BACKUP="$APP_SUPPORT/.launch-agent.backup-$$"
if [[ -f "$LAUNCH_AGENT" ]]; then
  /bin/cp -p "$LAUNCH_AGENT" "$LAUNCH_AGENT_BACKUP"
  LAUNCH_AGENT_EXISTED=1
fi
write_launch_agent
uid="$(/usr/bin/id -u)"
if /bin/launchctl print "gui/$uid/$LAUNCH_AGENT_LABEL" >/dev/null 2>&1; then LAUNCH_AGENT_WAS_LOADED=1; fi
LAUNCH_AGENT_UPDATE_STARTED=1
/bin/launchctl bootout "gui/$uid" "$LAUNCH_AGENT" >/dev/null 2>&1 || true
stop_existing_zword_server
/bin/launchctl bootstrap "gui/$uid" "$LAUNCH_AGENT"
LAUNCH_AGENT_STARTED=1
/bin/launchctl kickstart -k "gui/$uid/$LAUNCH_AGENT_LABEL"
smoke_test_server

INSTALL_COMMITTED=1
[[ -z "$PUBLISH_BACKUP" ]] || /bin/rm -f "$PUBLISH_BACKUP"
[[ -z "$LAUNCH_AGENT_BACKUP" ]] || /bin/rm -f "$LAUNCH_AGENT_BACKUP"
if [[ -n "$BACKUP_APP" ]]; then log "The previous add-in version was backed up to: $BACKUP_APP"; fi
log 'Installation and all checks completed. Restart WPS Writer to load the Z tab.'
/usr/bin/osascript -e 'display notification "All checks passed. Restart WPS Writer to load the Z tab." with title "ZWord installed"' >/dev/null 2>&1 || true
