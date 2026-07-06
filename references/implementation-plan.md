# Implementation Plan

## Phase 1 - Canonicalize

- Treat `references/target-mode-spec.md` as the source of truth.
- Freeze a simple clipboard contract and a multi-item contract.
- Map what already exists in the current app and what is still missing for the distributable version.

## Phase 2 - Skill

- Refine `SKILL.md` so it stays concise and actionable.
- Keep longer details in `references/`.
- Validate with `quick_validate.py`.

## Phase 3 - Adapters

- Translate the same capability to different surfaces without duplicating the core logic.
- Keep the Codex skill as the primary implementation.
- Use `adapters/` only to explain how it fits each platform.

## Phase 4 - Publishing

- Extract `target-mode/` into its own repository.
- Add branding, licensing, and adoption examples.
- If it makes sense, package it as a Codex plugin too.