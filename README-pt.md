# dsh-soe-decision-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **6,594** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soe-decision-check); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Visão geral

`dsh-soe-decision-check` é um plugin do DeepSeek Harness para escritórios de empresas estatais (SOE), equipes de governança e auditores verificarem registros de decisões "Três Grandes e Um Grande" (三重一大). Ele lê um registro JSON ou YAML (cabeçalho da organização mais um item de pauta por linha), avalia 8 regras versionadas (`SD-001` a `SD-008`) e aponta propostas ou bases ausentes, datas de pré-consulta ausentes ou invertidas, deliberações ou registros de votação faltantes, metadados de cabeçalho ausentes e IDs duplicados.

![dsh-soe-decision-check tool result card](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Natureza da política e aviso de limites**: O conjunto de regras referencia o Documento do Gabinete Geral n.º 17 [2010] (um documento de política/governança e não lei ou regulamento administrativo), portanto todas as 8 regras são classificadas como `derived-from-principle` com teto `warn` ou `info` (sem regras `error`). Limiares monetários e escopos variam conforme o estatuto de cada empresa; este plugin **nunca fixa limiares de valor nem catálogos de escopo** (`SD-006` vem com lista vazia e reporta `skipped` até ser configurada). Verifica apenas se há registros procedimentais no livro, não se a pré-consulta foi substantiva, se o quórum foi atingido ou se as decisões foram conformes.

## Início rápido

1. Instale o plugin:

   ```sh
   dsh plugin --profile <name> add dsh-soe-decision-check
   ```

2. Ative-o no seu perfil (usa `rules/soe-decision-check.yaml` por padrão):

   ```yaml
   - insert:
       - id: dsh-soe-decision-check
         name: dsh-soe-decision-check
   ```

3. Verifique a instalação e execute o exemplo incluído:

   ```sh
   dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
   pnpm install && pnpm run build
   node samples/quickstart/run.mjs
   ```

   Executar o exemplo (`samples/quickstart/input/SD-001-unsafe.json`) gera `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` e `skipped: 1` (`SD-006` não configurada).

![dsh-soe-decision-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Recursos principais

- **Verificações procedimentais em três etapas**: Cobre registros pré-reunião (proposta ou base `SD-001`, data de pré-consulta `SD-002`), cronologia da deliberação (`consultedAt <= meetingAt` `SD-003`) e registros de resolução (decisão `SD-004`, resultado de votação quando decidido `SD-005`).
- **Integridade de cabeçalho, categoria e IDs**: Verifica cabeçalhos de organização e órgão decisório (`SD-007`), identificadores `matterNo` únicos (`SD-008`) e enums opcionais de categoria institucional (`SD-006`, ignorada por padrão).
- **Falha fechada e relato explícito de omissões**: Lança erro em entrada ausente, falha de análise ou caminho de regras ausente; regras não configuradas ou não aplicáveis aparecem em `skipped` com motivos explícitos.
- **Conjunto de regras orientado a dados**: Todas as 8 regras residem em `rules/soe-decision-check.yaml` com notas de verificação em `rules/evidence/`.

## Como funciona

![dsh-soe-decision-check flow diagram](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normaliza o registro JSON ou YAML em memória preservando os rótulos originais das colunas, valida citações e tetos de severidade ao carregar e emite um relatório Markdown mais `reportJson` estruturado sem modificar o arquivo fonte.

## Comandos, ferramentas e interface

Este plugin registra 1 ferramenta somente leitura e não adiciona comandos slash, subcomandos CLI ou rotas web:

| Ferramenta | Parâmetros | Descrição |
|---|---|---|
| `soe_decision_check` | `file` / `material` (um obrigatório), `rulesFile` (opcional), `only` (opcional) | Audita trilhas procedimentais de registros de decisões SOE e retorna achados, regras omitidas e JSON estruturado |

## Configuração

Funciona pronto para uso com 5 chaves opcionais em `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Using internal governance bylaws Article 12
```

Consulte [docs/configuration.md](docs/configuration.md) para todas as chaves de configuração, parâmetros por regra (`conditionValues`, `values`, `fields`) e todas as 8 regras.

## Limites de segurança, permissões e limitações conhecidas

- **Offline e somente leitura**: Declara `network: false`, `writes: []`, `external: []`; nunca faz requisições de rede, invoca modelos externos nem grava em disco.
- **Sem limiares fixos**: Não codifica limiares monetários nem listas de escopo; configure `SD-006` `values` conforme o estatuto da empresa.
- **Sem cálculo de quórum ou proporção de votos**: `SD-005` verifica apenas se um resultado de votação foi registrado, não se atingiu as proporções estatutárias.
- **Comparação direta de datas**: Compara cadeias de data diretamente sem conversão de fuso horário.

## Compatibilidade

| Item | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gerenciador de pacotes | `pnpm@11.7.0` |
| Runtime | ESM puro multiplataforma, zero bindings nativos; suporta modos `native` e `ptc` |

## Extensões e uso avançado

- **Configurar listas de categorias empresariais**: Copie `rules/soe-decision-check.yaml`, preencha `SD-006` `values` e aponte `rulesFile` para seu arquivo personalizado.
- **Personalizar indicadores de pré-consulta**: Adicione os termos do seu registro a `SD-002` `conditionValues`.

## Perguntas frequentes

**Por que `SD-006` aparece em `skipped` no exemplo de início rápido?**
As categorias de decisão variam por organização, portanto `SD-006` traz `values` vazio e reporta explicitamente `skipped` até ser configurada.

**E se o mesmo tema for revisado em várias reuniões?**
Inclua a sessão da reunião em `matterNo` em vez de reutilizar o mesmo número para evitar alertas de ID duplicado em `SD-008`.

**Uma data de pré-consulta no mesmo dia da reunião aciona `SD-003`?**
Não. Datas do mesmo dia são tratadas como não posteriores à data da reunião.

## Ecossistema e interoperabilidade

`dsh-soe-decision-check` injeta apenas `tools`, registra uma única ferramenta (`soe_decision_check`) e não adiciona chaves de serviço, slots de UI ou listeners de eventos. Consulte [docs/family.md](docs/family.md) para o catálogo completo da família de plugins PerryLink.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Licenciado sob [Apache License 2.0](LICENSE).

<!-- automd:footer -->
