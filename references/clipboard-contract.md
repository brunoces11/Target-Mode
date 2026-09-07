# Clipboard Contract

## Single item

`The Item 1 pointed to by the user uses exactly the hierarchical targetPath: "language:'pt-BR' > ..."; the actual technical element clicked is "..."; the visible text associated with the target is "..."; the selected element belongs to the CSS for the active language "pt-BR".`

When `document.documentElement.lang` is non-empty, prefix the existing path with exactly one `language:'<value>'` segment and append this exact field after all other optional fields:

`the selected element belongs to the CSS for the active language "<value>"`

The value comes only from the normalized `document.documentElement.lang` and preserves region and capitalization. When the attribute is absent or empty, omit both the language segment and this sentence, preserving the previous contract.

When there is a useful semantic description different from the visible text, add:

`the semantic description of the target is "..."`

## Multiple items

Start with:

`The user pointed to multiple objects. Each item has its own hierarchical targetPath; the last segment of the targetPath is always the exact final target to be modified.`

Then repeat one item per paragraph:

`The Item N pointed to by the user uses exactly the hierarchical targetPath: "language:'en' > ..."; the actual technical element clicked is "..."; the visible text associated with the target is "..."; the selected element belongs to the CSS for the active language "en".`

Resolve and store the language independently for each item; repeat the sentence in each item paragraph rather than adding a global sentence.

If there is a semantic description, include it in the same paragraph as the item, after the visible text.

## Rules

- Omit missing fields.
- Do not invent associated text.
- Do not invent a semantic description; use only `data-inspect-description`, accessible label, tooltip, title, or an equivalent existing metadata field.
- Do not repeat the target outside `targetPath` if the active contract does not ask for it.
- Keep the last segment of the path as `final-target`.
- Keep `language:'...'` as the first segment when present, and keep `final-target` as the last segment.
