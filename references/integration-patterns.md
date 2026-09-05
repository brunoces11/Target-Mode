# Target Mode Integration Patterns

Use this file when installing, removing, or porting Target Mode across app structures.

## Complete Install Contract

An install is complete only when Target Mode is integrated into the target app, not merely present as a Codex skill. Before finishing, confirm all of these are true or report the specific blocker:

- The target app framework and global shell were identified.
- Existing Target Mode files/hooks were searched for and reused or repaired when present.
- The Target Mode implementation file and matching CSS exist inside the app.
- The app mounts Target Mode exactly once from a global entry point.
- `Ctrl + Shift + H` has a listener in the running app bundle.
- Hover, click selection, yellow persistent labels, and event suppression are expected to work from the installed implementation.
- A validation command or browser/manual check was performed, or the remaining validation step is explicit.

If the user wording includes both "skill" and "app", prefer app integration. Use a skill-package installer only when the user clearly wants to install this skill into Codex itself.

## Install Decision

- React or TypeScript React: use `references/react-next-target-mode/TargetMode.tsx` and `target-mode.css`.
- React JavaScript only: copy the TSX reference as `TargetMode.jsx`, remove TypeScript annotations, keep the same behavior.
- Next.js App Router: mount `<TargetMode />` in `app/layout.tsx`, inside `<body>`, after app content.
- Next.js Pages Router: mount `<TargetMode />` in `pages/_app.tsx` or `pages/_app.jsx`, after `<Component {...pageProps} />`.
- Vite, CRA, Remix, or custom React shell: mount `<TargetMode />` once in the root app shell, usually `App.tsx`, `App.jsx`, `main.tsx`, or `main.jsx`.
- Plain JavaScript or non-React browser UI: use `references/standalone-target-mode/target-mode.js` and `target-mode.css`, loaded once globally.

Always copy the implementation file and its matching CSS together. The CSS is not decorative: it defines hover boxes, selected yellow boxes, persistent selected labels, hover labels, the badge, and pointer-safe overlay behavior.

## Required Behavior

- Toggle globally with `Ctrl + Shift + H`.
- Keep normal app UX unchanged while disabled.
- Use a hover overlay for the current target.
- Use a hover label for the current target.
- On normal click, intercept the app action, copy one semantic target, and show that target with persistent yellow selection.
- On normal click, keep a persistent yellow label next to the selected yellow box.
- On `Ctrl + click`, preserve existing selected targets, add the clicked target, copy the full multi-target clipboard text, and keep all selected targets yellow.
- On `Ctrl + click`, keep one yellow label for every selected target.
- Keep overlay elements `pointer-events: none` so targeting still uses the real app elements.
- Treat clicks inside SVGs as a click on the logical parent `svg`.
- Prefer an interactive parent such as a button or link when an SVG is inside that parent.
- Use the nearest useful visual bounding box when the raw DOM node is too small or has no useful area.
- Ignore Target Mode's own UI via an attribute such as `data-target-mode-ignore`.
- Block the original app action with capture-phase handlers for `pointerdown`, `mousedown`, `mouseup`, `click`, `dblclick`, `auxclick`, and `contextmenu`.
- Keep visual selection working even when clipboard writes fail because of browser permission, insecure context, or automation harness limits.

## Optional Semantic Attributes

Do not require app-wide component edits. When available, consume these attributes to make targeting more stable:

- `data-target-mode-scope` to stop generic hierarchy traversal at a stable boundary.
- `data-target-mode-page`, `data-target-mode-section`, `data-target-mode-component` for structured paths.
- `data-target-mode-id`, `data-inspect-element`, `data-dev-element`, or `data-dev-element-id` for the final target id.
- `data-inspect-label` for the visual label and semantic fallback.
- `data-inspect-path` when the app needs to override the complete copied path.
- `data-inspect-associated-text` and `data-inspect-description` for richer clipboard context.
- `data-design-system`, `data-web-container`, `data-ui-container`, or `data-ds` for OVERRIDE/OVERHIDE precision instructions when a selected target explicitly belongs to a design system or web container.

Also use existing accessibility and test metadata before falling back to raw classes: `aria-label`, `title`, `alt`, `placeholder`, `name`, `data-testid`, `data-test-id`, and `data-cy`.

## Hook Rules

- Add only one global hook where possible.
- Do not edit individual feature components just to make Target Mode work.
- Prefer relative imports when the app does not already use aliases.
- Keep all Target Mode logic in the isolated folder.
- If the user requests dev-only install, gate the hook or component using the app's normal environment variable convention.
- Do not remove label rendering, event suppression, SVG normalization, or clipboard fallback while converting TSX to JSX.

## Validation Notes

- Test the visual selection behavior separately from clipboard permission: yellow selection boxes should appear even when the badge reports `Copy failed`.
- Test that the yellow label remains visible after click and after scroll/resize.
- Test that the blue hover label does not cover the yellow selected label for the same target.
- Clipboard writes may require a secure context, localhost, or a real user gesture depending on the browser and harness.
- If automated `Ctrl + click` does not preserve modifiers, validate multi-selection manually or with the browser automation API that supports modifier clicks.

## Uninstall

Remove the isolated Target Mode folder and the one global hook. Then search for `target-mode`, `TargetMode`, `data-target-mode-root`, and `data-target-mode-ignore` to confirm no integration remains.
