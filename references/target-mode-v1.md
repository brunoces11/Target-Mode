# Target Mode v1 Reference

Este arquivo preserva a intencao do brief original em forma normalizada.
Use-o quando a tarefa pedir aderencia ao prompt original ou comparacao entre a implementacao atual e a definicao inicial.

## Nucleo funcional

- Modo global de inspecao visual
- Toggle por `Ctrl + Shift + H`
- Hover com overlay estilo inspector
- Clique interceptado para copiar identificacao semantica
- Multi-selecao por `Ctrl + click`
- Clipboard incremental para multiplos itens
- Item clicado fica visualmente selecionado com overlay amarelo persistente
- `Ctrl + click` adiciona itens na selecao e mantem todos os itens ativos em amarelo
- Instalacao padrao usa camada isolada em `components/target-mode/` com hook minimo no shell global do app

## Contrato esperado

Cada item selecionado precisa gerar uma linha textual declarativa com:

- `targetPath` hierarquico
- `alvo-final`
- elemento tecnico real clicado
- texto visivel associado ao alvo, quando existir

## Regras de robustez

- Incluir apenas campos realmente existentes
- Tratar SVG complexo como uma unidade logica
- Funcionar com modais, overlays e conteudo em portal
- Nao interferir na UX normal quando o modo estiver desligado
- Remocao/desinstalacao deve exigir apenas apagar a pasta isolada e remover o hook minimo
