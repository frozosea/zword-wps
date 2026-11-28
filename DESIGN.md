# Design

## Source of truth

- Status: Active
- Date: 2026-11-28
- Product surface: ZWord task pane inside WPS Writer on macOS; local Node.js service supplies CZT checks.
- Evidence reviewed: `src/taskpane.html`, `src/style.css`, `src/app.js`, `src/addin.js`, `ribbon.xml`, `README.md`, a 360 × 900 task-pane capture, and Z Word Tools 3.3.0.1 resources extracted from `ZWord_3.3_Setup (1).rar` (`ZWUI2007.dotm/customUI/customUI.xml`, `ZWHelp.chm`, `ribbon.gif`, and `palette.gif`).
- The reference is the Z Word Tools 3.3 Word 2007 ribbon and floating Z Palette. The WPS side pane remains narrower than the source ribbon and adapts the same group structure to a compact grid.

## Brand

- Personality: precise, familiar, and practical, with the classic Office 2007 Z Tools look.
- Trust signals: keep the Z tab and palette recognizable, show WPS and CZT connection states clearly, keep notation previews legible, and explain when a control is unavailable.
- Avoid: generic office clip art, unrelated modern dashboard patterns, tiny hit targets, and visual noise around mathematical content.

## Product goals

- Recreate the original Z Word Tools ribbon groups and symbol palette inside the WPS add-in.
- Keep type-building and schema-insertion workflows available from the ribbon and easy to find in the task pane.
- Provide complete English, Russian, and Simplified Chinese UI text, with English selected on first use and the chosen language remembered locally.
- Preserve local-only document processing and honest success, error, loading, and unavailable states.
- Non-goals: change the Z/CZT model, copy the Windows add-in runtime, or introduce external fonts, images, libraries, or remote localization services.
- Success signals: the WPS Z tab uses the same named groups as the reference; ribbon symbols insert at the cursor; ribbon shortcuts open the matching task-pane section; the compact palette is useful at 320–420 px; language switching preserves user input.

## Personas and jobs

- Z author: creates given, free, and named types, writes schemas, inserts symbols, and checks a specification without leaving WPS.
- Reviewer or learner: navigates definitions, inspects previews and diagnostics, and may prefer Russian or Chinese labels.
- Context: a narrow, vertically scrolling task pane beside a document; users need the document cursor and the pane to remain easy to reach.

## Information architecture

1. Native WPS Z tab with Paragraphs, Schemas, Logic, Sets, Relations, Functions, Numbers, Sequences, Bags, and Tools groups.
2. Task-pane header with ZWord identity and persistent language selector.
3. Classic Z Palette window with the same eight symbol groups plus the existing Greek-letter extension.
4. Types card: given types, named type, free type, type-expression builder, and document type catalog.
5. Schema and Definitions cards with previews and insertion actions.
6. Document index and validation cards with CZT, bracket checks, diagnostics, and generated LaTeX.

## Design principles

- Follow the reference’s group names and ordering; use the WPS ribbon for frequent actions and the task pane for complete forms.
- Use a single-column layout sized for a narrow pane. Keep the symbol matrix compact; pair fields only when the available width permits.
- Preserve the classic light-blue ribbon chrome, thin dividers, raised symbol buttons, and blue section captions. Keep notation previews in a stable monospace treatment.
- Language changes update labels and statuses immediately, preserve field values, and persist only the language preference in local storage.
- Expression and declaration fields expose a contextual Ω picker; selected symbols replace the current selection at the caret without requiring an active WPS document. Ribbon and main-palette symbols target the active form field when one is selected.
- Error messages should state what needs correction and preserve technical names such as CZT and WPS.

## Visual language

- Color: Office-style ice blue, pale gray-blue, navy text, and white surfaces. Gold hover feedback matches legacy toolbar focus. Green, amber, and red mark success, activity, and error.
- Typography: system UI stack with CJK fallbacks; use Cambria Math/Georgia fallbacks for symbols and system monospace for Z notation and LaTeX.
- Spacing: 3–4 px base rhythm in the palette, 9–12 px card padding, and thin separators between symbol groups.
- Shape/elevation: mostly square 3–5 px corners, thin blue-gray borders, restrained inner highlights, and raised symbol buttons.
- Motion: short hover/focus transitions only; honor reduced-motion preferences.
- Imagery/iconography: no decorative imagery. Use a small typographic Z mark and simple CSS/Unicode status indicators.

## Components

- App header: compact brand mark, subtitle, language select.
- Native ribbon groups: reference names, direct symbol insertion, and section shortcuts into the task pane.
- Palette window: blue title bar, ZStd badge, separated symbol groups, and compact raised buttons.
- Section cards: consistent title, hint, fields, and progressive disclosure, styled to sit below the legacy palette.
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
- Keep the palette at seven columns when space allows and six columns at 380 px or narrower; stack paired inputs and buttons at narrow widths.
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
- Verify the XML and callback wiring, then capture the task pane at 360 × 900 and check the WPS ribbon in a supported host. Real WPS ribbon interaction cannot be proven by the browser preview alone.

## Open questions

- None currently. Simplified Chinese and system dark appearance remain the existing defaults.
