# Clipboard Contract

## Single item

`O Item 1 apontado pelo usuario usa exatamente o targetPath hierarquico: "..."; o elemento tecnico real clicado e "..."; o texto visivel associado ao alvo e "...".`

Quando existir uma descricao semantica util diferente do texto visivel, adicionar:

`a descricao semantica do alvo e "..."`

## Multiple items

Comece com:

`O usuario apontou multiplos objetos. Cada item tem seu proprio targetPath hierarquico; o ultimo segmento do targetPath e sempre o alvo final exato a ser modificado.`

Depois repita um item por paragrafo:

`O Item N apontado pelo usuario usa exatamente o targetPath hierarquico: "..."; o elemento tecnico real clicado e "..."; o texto visivel associado ao alvo e "...".`

Se houver descricao semantica, ela entra no mesmo paragrafo do item, depois do texto visivel.

## Rules

- Omitir campos ausentes.
- Nao inventar texto associado.
- Nao inventar descricao semantica; usar apenas `data-inspect-description`, label acessivel, tooltip, titulo ou metadado equivalente existente.
- Nao repetir o alvo fora do `targetPath` se o contrato ativo nao pedir isso.
- Manter o ultimo segmento do path como o `alvo-final`.
