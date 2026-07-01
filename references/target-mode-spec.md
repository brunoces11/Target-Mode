# Target Mode v1

## Objetivo

Criar um modo global de inspecao visual embutido no app para que o desenvolvedor possa apontar para qualquer elemento da interface e copiar uma referencia estrutural e semantica util para prompts futuros.

## Principios

- Funcionar em qualquer pagina do app.
- Nao alterar a UX normal quando estiver desligado.
- Priorizar o alvo visual percebido pelo usuario, nao apenas o no interno do DOM.
- Gerar saidas semanticamente uteis, claras e estaveis.
- Permitir apontamento fino para icones, labels, celulas, badges, SVGs e subareas internas.

## Ativacao

- Atalho global: `Ctrl + Shift + H`
- Estado em memoria e suficiente.
- Persistencia local e opcional.

## Comportamento desligado

- A app funciona normalmente.
- Nenhum overlay aparece.
- Nenhuma interacao e bloqueada.

## Comportamento ligado

- O cursor entra em modo de inspecao.
- O alvo sob hover recebe highlight em tempo real.
- O alvo sob hover recebe uma label azul com nome semantico curto, por exemplo `send-message | button`.
- O overlay respeita o bounding box do alvo real.
- O overlay nao desloca layout e usa `pointer-events: none`.

## Clique em modo de inspecao

- O clique nao deve disparar a acao original do elemento.
- O clique deve servir apenas para inspecionar e copiar a identificacao do alvo.
- O sistema deve suportar elementos interativos complexos, inclusive SVG dentro de botoes e celulas clicaveis.
- A selecao deve ocorrer cedo, preferencialmente em `pointerdown`, e o `click` posterior deve ser suprimido para evitar dupla copia.
- Enquanto ativo, bloquear `pointerdown`, `mousedown`, `mouseup`, `click`, `dblclick`, `auxclick` e `contextmenu` na fase de captura.

## Visualizacao de selecao

- Toda selecao persistente usa overlay amarelo.
- Toda selecao persistente tambem mostra uma label amarela junto ao overlay.
- A label deve ser curta, estavel e baseada no mesmo resolvedor semantico usado pelo clipboard.
- Formato recomendado da label: `<semantic-element-id> | <tag>`, por exemplo `open-chat-button | button`.
- A label do hover deve desaparecer quando o alvo atual ja estiver selecionado, para nao empilhar label azul sobre label amarela.
- Labels e overlays devem usar `pointer-events: none`.
- Se o alvo DOM for muito pequeno ou tiver area zero, usar o ancestral visual util mais proximo para o bounding box, preservando o alvo semantico original.

## Selecao multipla

- `Ctrl + click` preserva os itens ja selecionados.
- Cada novo item entra no clipboard de forma incremental.
- Cada item usa o mesmo contrato textual, apenas mudando o numero do item.

## Contrato de saida

Cada item deve gerar uma linha declarativa seguindo este padrao base:

`O Item N apontado pelo usuario usa exatamente o targetPath hierarquico: "..."; o elemento tecnico real clicado e "..."; o texto visivel associado ao alvo e "...".`

Regras:

- Incluir apenas campos que realmente existirem.
- O ultimo segmento do `targetPath` representa o `alvo-final`.
- O texto associado entra apenas quando houver associacao real e util.

## Camada semantica

O sistema deve combinar:

- contexto de pagina
- contexto de secao
- contexto de componente
- alvo DOM real clicado
- metadados estaveis da UI

Evitar nomes genericos como `wrapper`, `container`, `box` e `item` quando houver alternativa melhor.

## Atributos portateis opcionais

A instalacao padrao deve funcionar sem editar componentes existentes. Ainda assim, o resolvedor semantico deve reconhecer metadados opcionais quando eles ja existirem ou quando forem adicionados de forma pontual:

- `data-target-mode-scope`: limite estavel para o caminho hierarquico generico.
- `data-target-mode-page`, `data-target-mode-section`, `data-target-mode-component`: contexto estruturado para gerar `page > section > component > alvo-final`.
- `data-target-mode-id`: id estavel do alvo final.
- `data-inspect-element`: id estavel alternativo do alvo final.
- `data-inspect-label`: nome humano para labels visuais e fallback semantico.
- `data-inspect-path`: override completo de `targetPath`.
- `data-inspect-associated-text`: texto visivel associado ao alvo.
- `data-inspect-description`: descricao semantica opcional.

Tambem usar como fallback, sem exigir alteracoes no app:

- `data-dev-page`, `data-dev-section`, `data-dev-component`, `data-dev-element`, `data-dev-element-id`
- `data-testid`, `data-test-id`, `data-cy`
- `aria-label`, `data-tooltip`, `title`, `alt`, `placeholder`, `name`
- texto curto e legivel do proprio elemento

## SVG e elementos em camadas

- Nos internos de SVG como `path`, `circle`, `rect`, `g`, `use` e similares nao devem virar alvos semanticos independentes.
- O sistema deve tratar o SVG como uma unica unidade visual, ou subir para o pai interativo quando fizer mais sentido.
- Se um SVG ou no interno de SVG estiver dentro de `button`, `a[href]`, input clicavel, item de menu, option ou elemento com role interativa, preferir o ancestral interativo.
- O modo deve funcionar com modais, popovers, drawers, dropdowns e outros elementos em portal.
- A deteccao deve sempre respeitar o elemento visual efetivamente no topo da pilha.

## Qualidade esperada

- Toggle global funcionando.
- Hover preciso.
- Clique interceptado.
- Clipboard claro e util.
- Selecoes amarelas persistentes com labels amarelas persistentes.
- Hover azul com label azul transiente.
- Solucao escalavel para novos componentes.
- Implementacao idiomatica para React, Next.js, Vite, CRA, TypeScript, JavaScript ou browser UI simples.
