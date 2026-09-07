# Clipboard Contract

Target Mode emits a compact structured payload for AI. Each item preserves `path` (with `final-target` last), the real clicked `node`, and the mandatory exclusive-edit `rule`.

## Format

```text
{i:1; lang:"pt-BR"; path:"language:'pt-BR' > page:overview > final-target:'button:save'"; node:"button.save"; text:"Save"; uid:"settings:save"; scope:"settings"; rule:"edit only this exact target";}
```

For multiple selection, wrap independent item blocks in `Targets[ ... ]`.

## Conditional identity fields

- `uid`: first verified-unique explicit identifier: `data-target-mode-id`, `data-inspect-element`, `data-testid`, `data-test-id`, `data-cy`, `id`, then legacy `data-dev-*`.
- `scope`: nearest stable scope/component/path/section/page boundary.
- `instance:n/total`: only when equivalent elements remain ambiguous in that scope.
- `locator`: minimal deterministic scope-to-target structural locator, only without a verified `uid`.
- `fingerprint`: deterministic short hash of scope plus locator, only without a verified `uid`; complementary, never a sole locator.

Equivalence combines normalized tag, role, control kind, semantic value, stable classes, and label. IDs are checked for duplicate values within the owner scope. Omit all redundant fields when `uid` is sufficient.

## Invariants

- `lang` comes only from normalized `<html lang>` and starts `path` when present.
- Never append identity fields after `final-target` inside `path`.
- Do not serialize DOM references, coordinates, random values, or React keys.
- SVG normalization, portals, old applications without metadata, and independent multi-select items remain supported.
