# Target Mode v1 Reference

This file preserves the intent of the original brief in normalized form.
Use it when the task asks for fidelity to the original prompt or for a comparison between the current implementation and the initial definition.

## Functional Core

- Global visual inspect mode
- Toggle with `Ctrl + Shift + H`
- Hover with an inspector-style overlay
- Click interception to copy semantic identification
- Multi-selection with `Ctrl + click`
- Incremental clipboard output for multiple items
- The clicked item stays visually selected with a persistent yellow overlay
- `Ctrl + click` adds items to the selection and keeps all active items yellow
- The standard install uses an isolated layer in `components/target-mode/` with a minimal hook in the app's global shell

## Expected Contract

Each selected item must produce a declarative text line with:

- hierarchical `targetPath`
- `final-target`
- exact final target field for UNICA E EXCLUSIVAMENTE edits
- the actual technical element clicked
- the visible text associated with the target, when present

## Robustness Rules

- Include only fields that actually exist
- Treat complex SVGs as one logical unit
- Keep `targetPath` ending at `final-target`; do not append precision hints after it
- Work with modals, overlays, and portal content
- Do not interfere with the normal UX when the mode is off
- Removal/uninstall should require only deleting the isolated folder and removing the minimal hook
