---
name: target-mode
description: Install, remove, implement, upgrade, or audit Target Mode inside the current app. When the user asks to install target-mode or the target-mode skill in this app, integrate the app-layer files and global hook; do not merely check or install the Codex skill package. Use for Ctrl+Shift+H inspect mode, hover overlays, persistent yellow selections, Ctrl+click multi-selection, semantic clipboard output, SVG normalization, portals, isolated app files, minimal global hook wiring, and uninstall guidance.
---

# Target Mode

## Overview

Implement an in-app inspect workflow that behaves like a productized DevTools picker for application UIs.
Preserve the app's normal UX when the mode is off, and favor incremental upgrades over rewrites when a working inspect mode already exists.

## Request Interpretation

If the user says "install target-mode", "install the target-mode skill in this app", "add Target Mode to this app", or similar wording while a project/workspace is active, treat the task as an app integration request. A complete install means the current app contains the Target Mode implementation files, mounts the global Target Mode layer once, and passes validation. Do not stop after confirming that this Codex skill folder exists in `$CODEX_HOME/skills`.

If the user explicitly asks to audit or modify the globally installed skill package, update its instructions and bundled references; do not install or modify an unrelated current app. Validate both adapters and report that existing app copies need a separate upgrade.

Only use a generic skill installer when the user clearly asks to install the Codex skill package itself into Codex, asks to list/install skills from a repository, or there is no target app/workspace to modify.

## Workflow

1. Read [references/target-mode-v1.md](references/target-mode-v1.md) when the request references the original Target Mode brief or asks for parity with v1.
2. Read [references/target-mode-spec.md](references/target-mode-spec.md) when you need the portable canonical spec for cross-app implementations.
3. Read [references/implementation-plan.md](references/implementation-plan.md) when you need the install-to-distribution sequencing.
4. Read [references/clipboard-contract.md](references/clipboard-contract.md) before changing copied output, multi-select behavior, or semantic target naming.
5. When the user asks to install, remove, or port Target Mode into an app, read [references/integration-patterns.md](references/integration-patterns.md).
6. For React, Next.js, Vite, CRA, or TypeScript apps, read the reference implementation:
   - [references/react-next-target-mode/TargetMode.tsx](references/react-next-target-mode/TargetMode.tsx)
   - [references/react-next-target-mode/target-mode.css](references/react-next-target-mode/target-mode.css)
7. For plain JavaScript apps or setups where React integration is not appropriate, read the standalone reference:
   - [references/standalone-target-mode/target-mode.js](references/standalone-target-mode/target-mode.js)
   - [references/standalone-target-mode/target-mode.css](references/standalone-target-mode/target-mode.css)
8. When you need format examples or adapter-specific guidance, read:
   - [references/examples/clipboard-single-item.md](references/examples/clipboard-single-item.md)
   - [references/examples/clipboard-multi-item.md](references/examples/clipboard-multi-item.md)
   - [references/adapters/codex-skill.md](references/adapters/codex-skill.md)
   - [references/adapters/openai.md](references/adapters/openai.md)
   - [references/adapters/cloud-code.md](references/adapters/cloud-code.md)
   - [references/adapters/antigravity.md](references/adapters/antigravity.md)
9. Audit the existing app before editing:
   - Find the global enable/disable state.
   - Find the hotkey listener.
   - Find how hover target detection works.
   - Find how click interception works.
   - Find how semantic metadata is attached to elements.
   - Find whether the app already has semantic attributes such as `data-dev-*`, `data-testid`, `aria-label`, `title`, or `data-inspect-*`.
   - If Target Mode is not installed yet, identify the least invasive global mount point, usually `app/layout.tsx`, root layout, app shell, or equivalent.
10. Install or repair the missing app-layer pieces: implementation file, CSS file, and exactly one global mount hook.
11. Validate behavior in the running app when possible.
12. In the final response, state whether Target Mode is installed in the app, where it was mounted, and what validation was performed.

## Install Workflow

Use an isolated app-layer install by default. Put Target Mode implementation files in a dedicated app subfolder, normally `components/target-mode/`, and keep the user's existing app logic untouched except for one minimal hook that mounts the layer globally.

Complete every install using this sequence:

1. Identify the app framework and global shell (`app/layout.tsx`, `pages/_app.tsx`, `App.tsx`, root HTML, or equivalent).
2. Search for an existing Target Mode install (`TargetMode`, `target-mode`, `data-target-mode-root`, `data-target-mode-ignore`, `Ctrl + Shift + H`).
3. If no complete install exists, copy or adapt the matching reference implementation and CSS into an isolated app folder.
4. Add one global mount hook for the Target Mode layer after the normal app content.
5. Adapt imports to the app's actual conventions and verify TypeScript/JSX compatibility.
6. Run the project's normal validation command when available, then run or inspect the app enough to verify `Ctrl + Shift + H` toggles Target Mode.
7. If validation cannot be completed, clearly report the blocker and the exact manual check remaining.

For React, Next.js, Vite, CRA, JavaScript, or TypeScript apps, create or adapt these files from the reference implementation:

- `components/target-mode/TargetMode.tsx`
- `components/target-mode/target-mode.css`

If the app is JavaScript-only, convert `TargetMode.tsx` to `TargetMode.jsx` by removing type annotations and update the import path accordingly.

Then add the smallest viable hook in the app's global entry point. In a Next.js App Router project, prefer `app/layout.tsx`:

```tsx
import TargetMode from "@/components/target-mode/TargetMode";

// inside <body>, after normal app content
<TargetMode />
```

If the project has a different structure, mount the component at the closest equivalent global shell. Do not scatter Target Mode logic through existing pages or components.

For non-React browser apps, place `target-mode.js` and `target-mode.css` in an isolated folder such as `public/target-mode/` or `src/target-mode/`, then load both once from the app's HTML or startup script.

## Implementation Rules

- Keep the inspect layer global and easy to disable.
- Keep Target Mode code isolated under `components/target-mode/` or the nearest equivalent folder.
- Modify existing app code only for the minimal global hook needed to load the isolated layer.
- Prefer copying/adapting the bundled reference files over inventing the implementation from scratch.
- Adapt imports to the app's conventions; do not assume `@/` aliases exist.
- Intercept clicks only while inspect mode is active.
- Treat SVG internal nodes as part of one logical visual target.
- Prefer the visually perceived target over raw internal render nodes.
- Keep overlays `pointer-events: none`.
- Show hover with a transient inspector overlay, including the box model described in [references/target-mode-spec.md](references/target-mode-spec.md#hover-box-model).
- Use blue for content, yellow for external margin, and lilac for padding. Read computed CSS from the actual visual box, account for borders and positive axis-aligned scaling, and display all four margin/padding values in top/right/bottom/left order.
- Show spacing only for the hovered target, including an already-selected target; preserve the existing persistent yellow selections and clipboard contract. Updating the skill package does not automatically update app copies.
- Show every selected item with a persistent yellow overlay.
- Show a visible label next to every hover and selected overlay. Selected labels must persist with the yellow box after click.
- On normal click, replace the active selection with the clicked item and leave that item highlighted yellow.
- On `Ctrl + click`, add the clicked item to the active selection and keep all selected items highlighted yellow incrementally.
- Intercept `pointerdown` plus follow-up mouse events while Target Mode is active, not only `click`, so the app action does not fire before inspection.
- Omit clipboard fields that do not exist for the selected element.
- Emit the compact structured clipboard contract. Verify explicit identifiers are unique in their applicable owner scope before emitting them as `uid`; otherwise use conditional instance, locator, and fingerprint fields.
- Never use viewport coordinates or React keys as serialized identity. Keep DOM references only in memory for the active session.
- Avoid generic names like `wrapper` or `container` when a more specific semantic label exists.
- Preserve existing working behavior unless the request explicitly replaces it.
- Leave production exposure as a conscious choice: if the user asks for dev-only behavior, guard the hook or component using the app's environment convention.

## Portable Semantics

Target Mode must work without changing feature components, but it should consume optional metadata when an app already has it or when a future installer chooses to add it sparingly.

When `document.documentElement.lang` is non-empty, read it at selection time, preserve its normalized value, prefix it as `language:'...'` before the existing `targetPath`, and add the active-language sentence to each copied item. Omit both when the DOM language is empty; do not infer language from frameworks, storage, URL, browser settings, or text.

Recognize these optional attributes:

- `data-target-mode-scope`: stops generic hierarchy traversal at a stable app boundary.
- `data-target-mode-page`, `data-target-mode-section`, `data-target-mode-component`: produce structured `page > section > component > final-target` paths.
- `data-target-mode-id` or `data-inspect-element`: stable element id for the final target.
- `data-inspect-label`: human-readable label for overlay text and semantic naming.
- `data-inspect-path`: complete manual override for `targetPath`.
- `data-inspect-associated-text`: explicit visible text for clipboard output.
- `data-inspect-description`: optional semantic description when visible text is not enough.
- Existing `data-dev-*`, `data-testid`, `data-test-id`, `data-cy`, `aria-label`, `title`, `alt`, `placeholder`, and short visible text should be used as fallbacks.

Do not require these attributes for installation. They are optional precision hooks, not a reason to scatter Target Mode logic across the app.

## Uninstall Workflow

When the user asks to remove or uninstall Target Mode from an app:

1. Delete the isolated Target Mode folder, normally `components/target-mode/`.
2. Remove the minimal global hook added during install, such as the `TargetMode` import and `<TargetMode />` render from `app/layout.tsx`.
3. Run lint/build or the app's normal validation command.
4. Confirm that no `target-mode` imports, styles, or DOM hooks remain.

## Validation Checklist

- `Ctrl + Shift + H` toggles the mode globally; `Escape` disables it only while active.
- Hover highlight tracks the real element under the pointer.
- Hover renders external margin in yellow and padding inside the border in lilac, without overlapping content or mutating layout.
- Margin and padding readouts show computed values in top/right/bottom/left order, including zeros, fractions, and signed negative margins.
- Hovering a selected item preserves its yellow selection while showing its current spacing; leaving the viewport or disabling clears hover spacing and readout.
- Scroll/resize refreshes geometry and hit-tests the stationary pointer; unsupported geometry is disclosed rather than shown as exact.
- Click blocks the original UI action while inspect mode is active.
- `pointerdown`, `mousedown`, `mouseup`, `click`, `dblclick`, `auxclick`, and `contextmenu` are blocked while inspect mode is active.
- A clicked item remains visibly selected with a yellow overlay.
- The selected item also keeps a visible yellow label, e.g. `submit-button | button`.
- Hover shows a blue label and hides it when hovering an already-selected item.
- Single selection copies one semantic item.
- `Ctrl + click` preserves prior items and updates the clipboard incrementally.
- Multiple selected items all remain visibly selected with yellow overlays.
- Multiple selected items all keep their own visible labels.
- Portal content, modal content, dropdowns, and overlays remain inspectable.
- Clicking different parts of the same SVG yields the same semantic target.
- SVGs inside buttons or links resolve to the logical interactive parent when that better matches the perceived target.
- Tiny or zero-size internal nodes use the nearest useful visual bounding box.
- Production builds do not expose the inspect mode if the implementation is meant to be dev-only.
- A non-empty `<html lang>` prefixes each path with one `language:'...'` segment and adds the exact active-language sentence to each item.
- Empty or absent `<html lang>` preserves the previous path and clipboard format.
- Explicit, structured, generic, and multi-selection paths keep `final-target` last without duplicating the language segment.
- Repeated semantic targets emit `instance:n/total` only when ambiguous; verified unique IDs omit redundant locator fields.

## References

- Original brief: [references/target-mode-v1.md](references/target-mode-v1.md)
- Clipboard contract: [references/clipboard-contract.md](references/clipboard-contract.md)
- React/Next reference implementation: [references/react-next-target-mode/TargetMode.tsx](references/react-next-target-mode/TargetMode.tsx)
- Reference CSS: [references/react-next-target-mode/target-mode.css](references/react-next-target-mode/target-mode.css)
- Integration patterns: [references/integration-patterns.md](references/integration-patterns.md)
- Portable spec: [references/target-mode-spec.md](references/target-mode-spec.md)
- Implementation plan: [references/implementation-plan.md](references/implementation-plan.md)
- Single-item example: [references/examples/clipboard-single-item.md](references/examples/clipboard-single-item.md)
- Multi-item example: [references/examples/clipboard-multi-item.md](references/examples/clipboard-multi-item.md)
- Codex adapter: [references/adapters/codex-skill.md](references/adapters/codex-skill.md)
- OpenAI adapter: [references/adapters/openai.md](references/adapters/openai.md)
- Cloud Code adapter: [references/adapters/cloud-code.md](references/adapters/cloud-code.md)
- Antigravity adapter: [references/adapters/antigravity.md](references/adapters/antigravity.md)
- Standalone JavaScript reference: [references/standalone-target-mode/target-mode.js](references/standalone-target-mode/target-mode.js)
- Standalone CSS: [references/standalone-target-mode/target-mode.css](references/standalone-target-mode/target-mode.css)
