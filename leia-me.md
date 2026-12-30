# Target Mode

**O que é**

Inspirada na função **Inspect** do Google DevTools, a **Target Mode** é uma skill que ajuda designers e desenvolvedores a apontar diretamente para o elemento da interface que desejam modificar, sem precisar descrevê-lo manualmente em palavras.
Ela também permite editar vários itens de uma vez em lote, trazendo um ganho grande de produtividade para profissionais que trabalham com design ou desenvolvimento usando IA.

**O que resolve**

Ela elimina o esforço de explicar coisas como “mude o botão azul do canto superior direito” e substitui isso por um fluxo preciso de seleção. Em vez de descrever a interface e correr risco de erro, você aponta o alvo na tela e os dados do item são capturados instantaneamente para o clipboard. Também suporta múltiplos itens, deixando ajustes de UI mais rápidos, claros e confiáveis.

**Como usar**

Pressione **Ctrl + Shift + H** para ativar ou desativar o modo de inspeção. Com ele ativo, pressione **Esc** para desativá-lo.

- **Seleção única:** clique em um elemento para capturar um único alvo.
- **Multi-seleção:** segure **Ctrl** e clique em mais elementos para capturar vários alvos.

Uma vez selecionado o(s) item(ns), a informação precisa deles é capturada diretamente para o clipboard. Basta colar na janela de prompt e pedir a modificação.

**Como instalar**

Existem dois caminhos simples:

1. **Instalar direto do repositório no GitHub.** Aponte seu agente de IA para o repositório [brunoces11/Target-Mode](https://github.com/brunoces11/Target-Mode) e peça para ele instalar a skill no projeto.
2. **Baixar a skill para uma pasta local acessível ao agente de IA.** Depois, aponte o caminho dessa pasta e peça para o agente instalar a skill a partir dali.

**Não invasiva**

Ela foi pensada para ser leve e fácil de instalar. Toda a lógica da Target Mode fica fora do app principal, por exemplo em `components/target-mode/TargetMode.tsx`, e o app recebe apenas um hook mínimo no cabeçalho de carregamento para ativá-la. A própria skill tem um fluxo de uninstall, então para remover basta pedir para a IA desinstalar a skill e pronto.

**Exemplo prático**

Use nesta URL publicada: [target-mode.prompt-master.org](https://target-mode.prompt-master.org)

**Como testar**

1. Acesse a URL.
2. Pressione **Ctrl + Shift + H** para ativar a Target Mode. Pressione **Esc** para desativá-la.
3. Selecione um ou mais itens, usando **Ctrl** para múltiplos itens.

Feito isso, a informação precisa dos itens apontados já estará no clipboard. Basta colar na janela de input do prompt para que a IA saiba exatamente qual(is) elemento(s) editar, permitindo edição precisa e em lote.
