# Design

## Source of truth

- Status: Active
- Date: 2026-11-28
- Product surface: ZWord task pane inside WPS Writer on macOS; local Node.js service supplies CZT checks.
- Evidence reviewed: `src/taskpane.html`, `src/style.css`, `src/app.js`, `README.md`, the existing 320–420 px side-pane constraint, and the request for a polished trilingual UI with English as the default.
- There are no existing design mocks or product brand guidelines. Decisions below are implementation assumptions for a focused editor utility.

## Brand

- Personality: precise, calm, modern, and approachable to people writing formal specifications.
- Trust signals: show WPS and CZT connection states clearly, keep Z notation previews legible, and explain when a control is unavailable.
- Avoid: generic office clip art, excessive gradients, playful decoration, tiny controls, and visual noise around mathematical content.

## Product goals

- Make common Z editing actions easy to find in a narrow WPS side pane.
- Keep the type-building and schema-insertion workflows visually primary.
- Provide complete English, Russian, and Simplified Chinese UI text, with English selected on first use and the chosen language remembered locally.
- Preserve local-only document processing and honest success, error, loading, and unavailable states.
- Non-goals: redesign the WPS ribbon, change the Z/CZT model, or introduce external fonts, images, libraries, or remote localization services.
- Success signals: a first-time user can find type creation immediately, switch languages without losing work, distinguish primary actions, and read previews and diagnostics comfortably.

## Personas and jobs

- Z author: creates given, free, and named types, writes schemas, inserts symbols, and checks a specification without leaving WPS.
- Reviewer or learner: navigates definitions, inspects previews and diagnostics, and may prefer Russian or Chinese labels.
- Context: a narrow, vertically scrolling task pane beside a document; users need the document cursor and the pane to remain easy to reach.

## Information architecture

1. Header with ZWord identity, concise purpose, and persistent language selector.
2. Types card: given types, named type, free type, type-expression builder, and document type catalog.
3. Schema card: schema fields, preview, primary insertion action.
4. Definitions card: axdef, gendef, and horizontal schema forms.
5. Palette and document index cards.
6. Validation card: CZT check, bracket check, connection status, diagnostics, and generated LaTeX disclosure.

## Design principles

- Put the next useful action in clear reach; keep advanced structures grouped and collapsible.
- Use a single-column layout sized for a narrow pane. Pair fields only when the available width permits.
- Reserve the accent color for primary actions, focus, and selected states. Keep notation previews in a stable monospace treatment.
- Language changes update labels and statuses immediately, preserve field values, and persist only the language preference in local storage.
- Error messages should state what needs correction and preserve technical names such as CZT and WPS.

## Visual language

- Color: cool ink/navy text on a soft neutral background, white or near-white cards, and a confident blue-violet accent. Green, amber, and red mark success, activity, and error.
- Typography: system UI stack with CJK fallbacks; 13–14 px body copy, compact but clear headings, and a system monospace stack for Z notation and LaTeX.
- Spacing: 4 px base rhythm, 12–16 px card padding, 20–24 px between major groups.
- Shape/elevation: rounded 10–12 px cards, restrained border and shadow, 7–8 px controls; one stronger primary button per workflow.
- Motion: short hover/focus transitions only; honor reduced-motion preferences.
- Imagery/iconography: no decorative imagery. Use a small typographic Z mark and simple CSS/Unicode status indicators.

## Components

- App header: compact brand mark, subtitle, language select.
- Section cards: consistent title, hint, fields, and progressive disclosure.
- Inputs: high-contrast borders, visible focus ring, locale-neutral examples.
- Primary/secondary buttons: distinct color and weight, disabled state remains readable.
- Preview panels: monospace, wrapping, and subtle tinted surface.
- Status and diagnostic panels: text plus color/state attribute; errors expose a clear next action.
- Catalog links: visibly interactive, keyboard-focusable, and named by the item they navigate to.
- Token ownership: CSS custom properties in `src/style.css`; translations in `src/i18n.js`.

## Accessibility

- Target WCAG 2.2 AA for contrast and focus visibility where the host WebView permits.
- Keep native labels, buttons, selects, details/summary, and live regions; update `lang` when the locale changes.
- Maintain keyboard access and visible focus for every interactive control.
- Do not communicate state by color alone; retain explicit success/error text.
- Support reduced motion and system dark appearance without reducing contrast.

## Responsive behavior

- Design for 320 px minimum pane width; use `min-width: 0`, wrapping text, and no horizontal page overflow.
- At narrow widths, stack paired inputs and buttons vertically. At wider panes, use two-column field pairs selectively.
- Keep touch targets comfortable and avoid hover-only information.

## Interaction states

- Loading: concise connection or checking message; disable only actions that require the unavailable service.
- Empty: explain how to populate the type catalog or index.
- Error: use localized text, preserve entered values, and provide a direct navigation action when a source block is known.
- Success: short confirmation and refreshed catalog/index.
- Disabled: explain dependency state, especially WPS connection versus CZT availability.
- Offline/slow: keep local editing controls usable when CZT is unavailable and expose the local service status.

## Content voice

- Use short action-led labels and plain language.
- Prefer “type”, “schema”, “definition”, “insert”, and “check” consistently across all three languages.
- Keep Z syntax, identifiers, and code examples unchanged when switching the surrounding UI language.
- English is the initial locale. Russian and Simplified Chinese are explicit alternatives.

## Implementation constraints

- Vanilla HTML, CSS, and JavaScript; no added runtime dependencies or remote assets.
- Compatible with the WPS Writer WebView and its JavaScript APIs.
- The task pane has a strict local Content Security Policy; avoid inline scripts/styles and dynamic HTML injection.
- Locale preference may be stored in local storage; document contents and Z source remain in WPS.
- Verify with unit tests, CZT integration checks, and a browser smoke check; real WPS API behavior remains a separate host-runtime check.

## Open questions

- [ ] Confirm whether Simplified Chinese labels are preferred over Traditional Chinese for the user's workflow; owner: product; impact: localization variant only. Assumption: use Simplified Chinese (`zh-CN`).
- [ ] Confirm whether a future dark appearance should follow system settings or remain light in WPS; owner: product; impact: theme preference. Assumption: support system dark appearance.
