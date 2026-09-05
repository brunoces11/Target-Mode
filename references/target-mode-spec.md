# Target Mode v1

## Objective

Create a global visual inspect mode embedded in the app so a developer can point to any interface element and copy a structural and semantic reference useful for future prompts.

## Principles

- Work on any page in the app.
- Do not change the normal UX when turned off.
- Prioritize the visual target perceived by the user, not only the internal DOM node.
- Produce outputs that are semantically useful, clear, and stable.
- Allow precise targeting of icons, labels, cells, badges, SVGs, and internal sub-areas.

## Activation

- Global shortcut: `Ctrl + Shift + H`
- Memory state is enough.
- Local persistence is optional.

## Disabled Behavior

- The app works normally.
- No overlay appears.
- No interaction is blocked.

## Enabled Behavior

- The cursor enters inspect mode.
- The hovered target gets a real-time highlight.
- The hovered target gets a blue label with a short semantic name, for example `send-message | button`.
- The overlay respects the real target's bounding box.
- The overlay does not move layout and uses `pointer-events: none`.

## Click in Inspect Mode

- The click must not trigger the element's original action.
- The click should exist only to inspect and copy the target identification.
- The system must support complex interactive elements, including SVGs inside buttons and clickable cells.
- Selection should happen early, preferably on `pointerdown`, and the later `click` should be suppressed to avoid double copying.
- While active, block `pointerdown`, `mousedown`, `mouseup`, `click`, `dblclick`, `auxclick`, and `contextmenu` during the capture phase.

## Selection Visualization

- Every persistent selection uses a yellow overlay.
- Every persistent selection also shows a yellow label next to the overlay.
- The label must be short, stable, and based on the same semantic resolver used by the clipboard.
- Recommended label format: `<semantic-element-id> | <tag>`, for example `open-chat-button | button`.
- The hover label should disappear when the current target is already selected, so a blue label does not stack on top of a yellow label.
- Labels and overlays must use `pointer-events: none`.
- If the DOM target is very small or has zero area, use the nearest useful visual ancestor for the bounding box while preserving the original semantic target.

## Multi-Selection

- `Ctrl + click` preserves already selected items.
- Each new item enters the clipboard incrementally.
- Each item uses the same text contract, only changing the item number.

## Output Contract

Each item must generate a declarative line following this base pattern:

`The Item N pointed to by the user uses exactly the hierarchical targetPath: "..."; the exact final target to modify UNICA E EXCLUSIVAMENTE is "..."; the actual technical element clicked is "..."; the visible text associated with the exact target is "...".`

Rules:

- Include only fields that actually exist.
- The only language source is `document.documentElement.lang`, read at selection time and normalized with the existing text normalizer.
- When non-empty, preserve the exact effective value, prefix the path with one `language:'<value>'` segment, and append `the selected element belongs to the CSS for the active language "<value>"` as the final optional field.
- When absent or empty, omit the language segment and sentence and preserve the previous contract.
- The last segment of `targetPath` represents `final-target` and the clipboard must instruct edits for that exact target only.
- Keep the exact final target as a separate clipboard field; do not append hint segments after `final-target` inside `targetPath`.
- Keep `language:'<value>'` before all existing path segments; never duplicate it or place it after `final-target`.
- Associated text is included only when it is explicit or belongs to the exact selected element itself.
- Do not use broad ancestor text as `visibleText`; ancestor text can make a narrow selection look like a larger selected object.
- When the target is explicitly inside a design system or web container, add an OVERRIDE/OVERHIDE instruction so only the UNICA E EXCLUSIVAMENTE selected exact target is modified, and nothing else.

## Semantic Layer

The system should combine:

- page context
- section context
- component context
- the actual clicked DOM target
- stable UI metadata

Avoid generic names like `wrapper`, `container`, `box`, and `item` when a better alternative exists.

## Optional Portable Attributes

The standard install should work without editing existing components. Even so, the semantic resolver should recognize optional metadata when it already exists or when it is added in a focused way:

- `data-target-mode-scope`: stable boundary for the generic hierarchical path.
- `data-target-mode-page`, `data-target-mode-section`, `data-target-mode-component`: structured context for generating `page > section > component > final-target`.
- `data-target-mode-id`: stable id for the final target.
- `data-inspect-element`: alternative stable id for the final target.
- `data-inspect-label`: human-readable name for visual labels and semantic fallback.
- `data-inspect-path`: complete override for `targetPath`.
- `data-inspect-associated-text`: visible text associated with the target.
- `data-inspect-description`: optional semantic description.
- `data-design-system`, `data-web-container`, `data-ui-container`, `data-ds`: explicit design system or web container context for OVERRIDE/OVERHIDE precision instructions.

Language is deliberately not an app metadata attribute: do not infer it from i18next, React context, URLs, storage, browser settings, cookies, CSS classes, ancestor attributes, or visible text.

Also use these as fallback, without requiring app changes:

- `data-dev-page`, `data-dev-section`, `data-dev-component`, `data-dev-element`, `data-dev-element-id`
- `data-testid`, `data-test-id`, `data-cy`
- `aria-label`, `data-tooltip`, `title`, `alt`, `placeholder`, `name`
- short, readable text from the element itself

## SVGs and Layered Elements

- Internal SVG nodes like `path`, `circle`, `rect`, `g`, `use`, and similar should not become independent semantic targets.
- The system should treat the SVG as a single visual unit, or move up to the interactive parent when that makes more sense.
- If an SVG or an internal SVG node is inside a `button`, `a[href]`, clickable input, menu item, option, or an element with an interactive role, prefer the interactive ancestor.
- The mode must work with modals, popovers, drawers, dropdowns, and other portal-based elements.
- Detection must always respect the visually topmost rendered element.

## Expected Quality

- Global toggle works.
- Hover is precise.
- Click is intercepted.
- Clipboard is clear and useful.
- Persistent yellow selections with persistent yellow labels.
- Blue hover with a transient blue label.
- Scalable solution for new components.
- Idiomatic implementation for React, Next.js, Vite, CRA, TypeScript, JavaScript, or a simple browser UI.
