# Clipboard Contract

## Single item

`The Item 1 pointed to by the user uses exactly the hierarchical targetPath: "..."; the actual technical element clicked is "..."; the visible text associated with the target is "...".`

When there is a useful semantic description different from the visible text, add:

`the semantic description of the target is "..."`

## Multiple items

Start with:

`The user pointed to multiple objects. Each item has its own hierarchical targetPath; the last segment of the targetPath is always the exact final target to be modified.`

Then repeat one item per paragraph:

`The Item N pointed to by the user uses exactly the hierarchical targetPath: "..."; the actual technical element clicked is "..."; the visible text associated with the target is "...".`

If there is a semantic description, include it in the same paragraph as the item, after the visible text.

## Rules

- Omit missing fields.
- Do not invent associated text.
- Do not invent a semantic description; use only `data-inspect-description`, accessible label, tooltip, title, or an equivalent existing metadata field.
- Do not repeat the target outside `targetPath` if the active contract does not ask for it.
- Keep the last segment of the path as `final-target`.