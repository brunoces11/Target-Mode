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
- Pressing `Escape` while enabled disables Target Mode and clears its inspect overlays and selection state; while disabled, `Escape` is left to the app.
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

## Hover Box Model

The hovered target shows blue content, yellow external margin, and lilac padding. These are Target Mode's requested colors; they need not match a particular browser theme. Draw non-overlapping bands: margin outside the border box, padding inside the CSS border, content inside padding. Border width must not be counted as padding. Zero spacing has no visible band.

Use `getComputedStyle` on the same visual element that supplies the bounding box (including the useful-ancestor fallback). The readout shows margin and padding in physical top/right/bottom/left order with units. These are browser-resolved values, not authored CSS declarations: percentages, `rem`, `calc()` and automatic margins may resolve to pixels. Preserve unresolved text such as `auto` rather than inventing a pixel length. Keep negative values in the readout; do not draw them as positive outward margins. Do not sum collapsed sibling margins or claim that a margin band is an exclusive layout gap.

Compute geometry from the rendered border box and resolved CSS dimensions so both `content-box` and `border-box`, fractional spacing and positive axis-aligned scale work. For SVG, inline fragments and rotation/skew/reflection/3D transforms, keep the normal target outline and computed readout, omit spacing bands and display an explicit limitation. This in-app rectangular overlay is not full DevTools protocol geometry parity (for example clipping and scrollbar geometry).

Show bands and the readout only for the current hover target, including when it is already selected; keep persistent selections and their labels yellow without duplicating a blue label. All overlays remain non-interactive. Refresh on pointer movement, scroll and resize; on scroll/resize hit-test the stored pointer position again. Clear hover on viewport exit and remove everything on disable. Do not add spacing values to the clipboard identity contract.

When upgrading the global skill package, update both bundled implementations and their styles. Existing app integrations are copies and need an explicit app upgrade before this behavior appears there.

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

`The Item N pointed to by the user uses exactly the hierarchical targetPath: "..."; the actual technical element clicked is "..."; the visible text associated with the target is "...".`

Rules:

- Include only fields that actually exist.
- The only language source is `document.documentElement.lang`, read at selection time and normalized with the existing text normalizer.
- When non-empty, preserve the exact effective value, prefix the path with one `language:'<value>'` segment, and append `the selected element belongs to the CSS for the active language "<value>"` as the final optional field.
- When absent or empty, omit the language segment and sentence and preserve the previous contract.
- The last segment of `targetPath` represents `final-target`.
- Keep `language:'<value>'` before all existing path segments; never duplicate it or place it after `final-target`.
- Associated text is included only when there is a real and useful association.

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

## Repeated DOM Instances

Resolve identity in this order: verified unique explicit id, nearest stable owner scope, equivalence ordinal, minimal structural locator, then a deterministic short fingerprint. Prioritize `data-target-mode-id`, `data-inspect-element`, test ids, `id`, and legacy `data-dev-*`; duplicates are not IDs.

Equivalence combines scope, normalized tag, role, control kind, semantic value, stable classes, and label. Emit `instance:n/total` only for ambiguous equivalents. The locator starts at the owner scope and uses `nth-of-type` only as a sibling fallback. Never use generated classes, coordinates, DOM object references, or React keys as persistent identity.

For repeated items, recommend:

```tsx
data-target-mode-component="research-topic:ux-prompt-design"
data-target-mode-id="research-topic:ux-prompt-design:details-link"
```
