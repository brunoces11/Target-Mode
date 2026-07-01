# Implementation Plan

## Fase 1 - Canonicalizar

- Tratar `references/target-mode-spec.md` como a fonte de verdade.
- Congelar um contrato de clipboard simples e um contrato multiplo.
- Mapear o que ja existe no app atual e o que ainda falta para a versao distribuivel.

## Fase 2 - Skill

- Refinar `SKILL.md` para ficar enxuta e acionavel.
- Manter detalhes longos em `references/`.
- Validar com `quick_validate.py`.

## Fase 3 - Adapters

- Traduzir a mesma capacidade para superficies diferentes sem duplicar a logica central.
- Manter a skill Codex como implementacao principal.
- Usar `adapters/` apenas para explicar o encaixe por plataforma.

## Fase 4 - Publicacao

- Extrair `target-mode/` para um repo proprio.
- Adicionar branding, licenca e exemplos de adocao.
- Se fizer sentido, empacotar tambem como plugin Codex.
