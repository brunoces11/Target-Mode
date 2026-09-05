# Clipboard Contract

## Single item

`The Item 1 pointed to by the user uses exactly the hierarchical targetPath: "language:'pt-BR' > ..."; the exact final target to modify UNICA E EXCLUSIVAMENTE is "..."; the actual technical element clicked is "..."; the visible text associated with the exact target is "..."; the selected element belongs to the CSS for the active language "pt-BR".`

When `document.documentElement.lang` is non-empty, prefix the existing path with exactly one `language:'<value>'` segment and append this exact field after all other optional fields:

`the selected element belongs to the CSS for the active language "<value>"`

The value comes only from the normalized `document.documentElement.lang` and preserves region and capitalization. When the attribute is absent or empty, omit both the language segment and this sentence, preserving the previous contract.

When there is a useful semantic description different from the visible text, add:

`the semantic description of the target is "..."`

When the target is explicitly inside a design system or web container, add:

`the override instruction is "When the pointed target is clearly within a design system or web container, use OVERRIDE/OVERHIDE instructions so only the UNICA E EXCLUSIVAMENTE selected exact target is modified, and nothing else. Context: ..."`

## Multiple items

Start with:

`The user pointed to multiple objects. Each item has its own hierarchical targetPath and exact final target; edit UNICA E EXCLUSIVAMENTE the exact final target of each item.`

Then repeat one item per paragraph:

`The Item N pointed to by the user uses exactly the hierarchical targetPath: "language:'en' > ..."; the exact final target to modify UNICA E EXCLUSIVAMENTE is "..."; the actual technical element clicked is "..."; the visible text associated with the exact target is "..."; the selected element belongs to the CSS for the active language "en".`

Resolve and store the language independently for each item; repeat the sentence in each item paragraph rather than adding a global sentence.

If there is a semantic description, include it in the same paragraph as the item, after the visible text.

If the target is explicitly inside a design system or web container, include the override instruction in the same paragraph as well.

## Rules

- Omit missing fields.
- Do not invent associated text.
- Do not invent a semantic description; use only `data-inspect-description`, accessible label, tooltip, title, or an equivalent existing metadata field.
- Do not repeat the target outside `targetPath` if the active contract does not ask for it.
- Keep the last segment of the path as `final-target`.
- Keep `exact final target` as a separate field from `targetPath`; do not append target hints after `final-target` inside the path.
- Keep `language:'...'` as the first segment when present, and keep `final-target` as the last segment.
