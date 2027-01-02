# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local somente leitura e offline

## Visão geral

`dsh-soe-decision-check` é um plugin local, offline e somente leitura para DeepSeek Harness voltado a escritórios de empresas estatais (SOE), equipes de governança e auditoria para verificar registros de decisões "Três Maiores e Um Grande" (三重一大). Lê um registro JSON ou YAML, aplica 8 regras versionadas (`SD-001`–`SD-008`) e aponta propostas/bases ausentes, datas de consulta prévia ausentes ou invertidas, resoluções ou votações ausentes, metadados de cabeçalho e IDs duplicados.

![Cartão de resultado dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Aviso de natureza normativa e escopo**: O conjunto de regras baseia-se no Documento n.º 17 [2010] (documento de política interna, não lei ou regulamento), de modo que todas as 8 regras são `derived-from-principle` com teto `warn`/`info` (sem `error`). Nunca codifica limites financeiros ou listas de escopo (`SD-006` vem vazio e entra em `skipped`) e verifica apenas a existência dos registros procedimentais.

## Início rápido

1. Instale o plugin:

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. Ative no perfil (usa `rules/soe-decision-check.yaml` por padrão):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. Verifique a instalação e execute a amostra incluída:

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

A amostra (`samples/quickstart/input/SD-001-unsafe.json`) gera `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1` (`SD-006` não configurado).

![Saída quickstart dsh-soe-decision-check](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Principais recursos

- **Verificação procedimental em três estágios**: Cobre pré-reunião (`SD-001`, `SD-002`), cronologia (`consultedAt <= meetingAt`, `SD-003`) e registros de resolução/votação (`SD-004`, `SD-005`).
- **Integridade de cabeçalho, categoria e ID**: Verifica organização e órgão decisório (`SD-007`), unicidade de `matterNo` (`SD-008`) e categorias institucionais configuráveis (`SD-006`, em `skipped` por padrão).
- **Fail-closed e pulos explícitos**: Falha em entrada ausente ou caminho inválido; regras não configuradas aparecem em `skipped` com motivo.
- **Regras separadas do código**: Todas as 8 regras ficam em `rules/soe-decision-check.yaml` com notas em `rules/evidence/`.

## Como funciona

![Fluxograma dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normaliza o registro em memória preservando os nomes originais das colunas, valida citações e tetos de severidade, e devolve um relatório Markdown mais `reportJson` sem alterar o arquivo original.

## Comandos, ferramentas e interface

Registra 1 ferramenta somente leitura no DeepSeek Harness (sem comandos slash, subcomandos CLI ou rotas Web):

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `soe_decision_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita trilhas procedimentais de decisões SOE e retorna achados, pulos e JSON estruturado |

## Configuração

Suporta 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Conforme estatuto interno art. 12
```

Veja [docs/configuration.md](docs/configuration.md) para todas as chaves, parâmetros de regra (`conditionValues`, `values`, `fields`) e as 8 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: `network: false`, `writes: []`, `external: []`; sem chamadas de rede nem escrita em disco.
- **Sem limites codificados**: Valores e escopos dependem do estatuto de cada empresa (`SD-006` `values`).
- **Sem cálculo de quórum ou proporção de votos**: `SD-005` verifica apenas se o resultado da votação foi registrado.
- **Datas em relógio de parede**: Compara strings de data diretamente sem conversão de fuso horário.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gerenciador de pacotes | `pnpm@11.28.5` |
| Runtime | ESM puro multiplataforma; suporta modos `native` e `ptc` |

## Extensões e uso avançado

- **Configurar categorias da empresa**: Copie `rules/soe-decision-check.yaml`, preencha `values` em `SD-006` e aponte `rulesFile`.
- **Personalizar termos de consulta prévia**: Adicione rótulos próprios em `conditionValues` da `SD-002`.

## FAQ

**Por que `SD-006` aparece em `skipped` na amostra?**
Porque as categorias variam conforme a instituição; `values` vem vazio e é reportado em `skipped` até ser configurado.

**E se o mesmo assunto for tratado em várias reuniões?**
Inclua a sessão em `matterNo` para evitar duplicidade em `SD-008`.

**Consulta prévia no mesmo dia da reunião aciona `SD-003`?**
Não. Datas no mesmo dia não são consideradas posteriores à reunião.

## Ecossistema e interoperabilidade

`dsh-soe-decision-check` injeta apenas `tools` e registra `soe_decision_check`. Veja o catálogo completo em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).
