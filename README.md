# ZWord for WPS Office

ZWord is a local WPS Writer add-in for editing Z notation and checking specifications with Community Z Tools (CZT). The task pane is built with HTML, CSS, and vanilla JavaScript; a small Node.js service connects it to WPS and runs the type checker.

English is the default interface language. Russian and Simplified Chinese are also available from the language selector.

## Features

- A **Z** ribbon tab with tools for paragraphs, schemas, logic, sets, relations, functions, sequences, bags, and numbers.
- A Z-symbol palette that inserts special characters at the cursor or into the active form field.
- Editable WPS tables for schemas, plus forms for axiomatic, generic, horizontal, given-type, free-type, and named-type definitions.
- A document index for types, schemas, declarations, and links between ZWord blocks.
- Bracket matching and CZT type checking. Diagnostics include source lines and links back to the relevant document block.
- WPS content controls tagged `zword:<kind>` keep managed blocks identifiable when the document is reopened.
- A local-only backend that listens on `127.0.0.1` and accepts specification text, not shell commands or executable paths.

## Screenshot

ZWord running in WPS Writer, with the Z ribbon, an example schema, and a successful CZT type check:

![ZWord in WPS Writer with an example schema and a successful CZT type check](docs/screenshots/zword-wps-type-check.png)

## Install from the DMG

The installer is designed for macOS with WPS Office Writer.

1. Build the disk image from this source tree:

   ```bash
   ./scripts/build-dmg.sh
   ```

2. Open `dist/ZWord-0.2.0-macOS.dmg` and launch **Install ZWord.app**.
3. Wait for the installer to detect WPS, install missing runtimes, register the add-in, and run its checks.
4. Restart WPS Writer so it loads the Z ribbon tab.

The installer works in the current macOS user account and does not require `sudo`. It installs the add-in under `~/Library/Application Support/ZWord/App`, stores its CZT JAR in `~/Library/Application Support/ZWord/CZT`, and starts the local server with a per-user LaunchAgent. It runs the unit tests, CZT integration tests, and HTTP smoke checks for the server, WPS manifest, ribbon, task pane, and Type Check API.

If Node.js 18+ or Java 17+ is missing, the installer downloads Node.js 22 LTS and a Temurin Java 17 runtime into ZWord's own support directory. Existing compatible runtimes are reused. An internet connection is required when a runtime or CZT must be downloaded.

The official CZT project does not publish a ready-to-run JAR in [GitHub Releases](https://github.com/community-z-users/czt/releases). ZWord downloads the standalone JAR from the [official CZT SourceForge files](https://sourceforge.net/projects/czt/files/) and verifies its pinned SHA-256 before installation.

This DMG is not notarized. If macOS blocks the installer, Control-click **Install ZWord.app** and choose **Open**.

## Manual setup from source

Manual setup requires Node.js 18+, npm, Java 17+, and WPS Office for macOS.

```bash
./install.sh
./start.sh
```

`install.sh` registers ZWord in the current user's WPS `publish.xml`; `start.sh` runs the local service in the foreground. Leave it running while using the pane.

To remove a DMG installation, run:

```bash
./uninstall.sh
```

The uninstaller stops the LaunchAgent, removes only ZWord entries from WPS add-in registries, and deletes ZWord's installed app, CZT copy, and bundled runtimes. Other WPS add-ins are preserved. Restart WPS Writer to unload an already-open ribbon tab.

## Run checks and build the DMG

```bash
npm test
npm run test:czt
shellcheck scripts/macos-installer.sh scripts/build-dmg.sh uninstall.sh
./scripts/build-dmg.sh
```

`npm test` covers the UI helpers, document integration, translations, and CZT resolver. `npm run test:czt` checks valid and invalid specifications, generated Z notation, and diagnostic source mapping. The DMG builder verifies the image, checks the installer app signature, mounts the image, and runs the installer's non-mutating WPS/runtime detection mode.

## Troubleshooting

- **WPS Office was not found:** make sure the WPS app is installed in `/Applications`, `~/Applications`, `~/Desktop`, or `~/Downloads`, or that Spotlight can find it. The installer checks the WPS bundle identifier and its user container.
- **Type Check reports an undeclared name:** add the corresponding Given Types block with ZWord's **Given Types** form. Type Check reads tagged ZWord content controls; ordinary untagged text is not included in the generated specification.
- **Exit code is 0 but CZT prints `ERROR`:** CZT can report specification errors while its process exits successfully. ZWord also inspects CZT diagnostics and marks the check as failed.
- **The ribbon tab is missing after installation:** restart WPS Writer so it reloads the add-in registry.
- **Port 38454 is occupied:** the installer migrates a recognized ZWord server to the LaunchAgent. It leaves unrelated processes untouched and reports a port conflict.

ZWord stores generated temporary `.tex` files in the operating system's temporary directory and deletes them after each check. The document is not uploaded to a remote service.

## Implementation notes

WPS uses its own `Application`, `Selection`, and `Tables` APIs rather than Office.js. Schemas are inserted as editable WPS tables because WPS documents `WordOpenXML` as read-only.

The add-in targets Z Standard and CZT. It checks ZWord-managed content controls; removing the content control also removes that block from Type Check input. The dependency index is based on exact names in managed blocks and does not replace CZT parsing.

## WPS documentation

- [WPS client and macOS integration](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/wps-integration-mode/wps-client-dev-introduction)
- [Create a JS add-in](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/wps-integration-mode/wps-addin-development/generate-the-first-js-addin)
- [Customize the WPS ribbon](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/addin-api/customize-ribbon/overview)
- [WPS Selection API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Selection/obj)
- [WPS Range.Select API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Range/member/Select)
- [WPS Tables.Add API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/Tables/member/Add)
- [WPS ContentControls API](https://open.wps.cn/documents/app-integration-dev/wps365/client/wpsoffice/jsapi/wps/ContentControls/obj)
