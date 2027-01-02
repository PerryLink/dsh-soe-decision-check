# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local de solo lectura sin conexión

## Descripción general

`dsh-soe-decision-check` es un plugin local de solo lectura para DeepSeek Harness orientado a oficinas de empresas estatales (SOE), equipos de gobernanza y auditoría para revisar registros de decisiones "Tres Mayores y Uno Grande" (三重一大). Lee un registro JSON o YAML, evalúa 8 reglas versionadas (`SD-001`–`SD-008`) y señala faltantes de propuesta/fundamento, fechas de consulta previa faltantes o invertidas, resoluciones o votaciones ausentes, metadatos de encabezado e identificadores duplicados.

![Tarjeta de resultado de dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Aviso de naturaleza normativa y alcance**: Las reglas se basan en el Documento n.º 17 [2010] (documento de política interna, no ley ni reglamento), por lo que las 8 reglas son `derived-from-principle` con severidad máxima `warn`/`info` (sin `error`). El plugin nunca codifica umbrales monetarios ni listas de alcance (`SD-006` viene vacío y se reporta en `skipped`) y solo verifica la existencia del registro procedimental.

## Inicio rápido

1. Instala el plugin:

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. Habilítalo en tu perfil (usa `rules/soe-decision-check.yaml` por defecto):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. Verifica la instalación y ejecuta el ejemplo incluido:

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

El ejemplo (`samples/quickstart/input/SD-001-unsafe.json`) produce `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1` (`SD-006` sin configurar).

![Resultado quickstart de dsh-soe-decision-check](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Capacidades principales

- **Revisión procedimental en tres etapas**: Cubre preparación previa (`SD-001`, `SD-002`), orden cronológico (`consultedAt <= meetingAt`, `SD-003`) y registros de resolución/votación (`SD-004`, `SD-005`).
- **Integridad de encabezado, categoría e ID**: Verifica entidad y órgano decisorio (`SD-007`), unicidad de `matterNo` (`SD-008`) y categorías institucionales configurables (`SD-006`, en `skipped` por defecto).
- **Fallo seguro y omisión explícita**: Falla ante entrada faltante o ruta inválida; las reglas no configuradas se listan explícitamente en `skipped`.
- **Reglas separadas del código**: Las 8 reglas viven en `rules/soe-decision-check.yaml` con evidencia en `rules/evidence/`.

## Cómo funciona

![Diagrama de flujo de dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normaliza el registro en memoria preservando los nombres originales de columnas, valida citas y topes de severidad, y devuelve un informe Markdown más `reportJson` sin modificar el archivo fuente.

## Comandos, herramientas e interfaz

Registra 1 herramienta de solo lectura en DeepSeek Harness (sin comandos slash, subcomandos CLI ni rutas Web):

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `soe_decision_check` | `file` / `material` (uno requerido), `rulesFile` (opcional), `only` (opcional) | Audita registros de decisiones SOE y devuelve hallazgos, reglas omitidas y JSON estructurado |

## Configuración

Admite 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Según reglamento interno art. 12
```

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves, parámetros de regla (`conditionValues`, `values`, `fields`) y las 8 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y solo lectura**: `network: false`, `writes: []`, `external: []`; sin peticiones de red ni escritura en disco.
- **Sin umbrales codificados**: Los umbrales monetarios y alcances dependen de los estatutos de cada empresa (`SD-006` `values`).
- **Sin cálculo de quórum ni porcentajes de voto**: `SD-005` solo comprueba que exista registro de votación.
- **Comparación de fechas en hora local**: Compara cadenas de fecha directamente sin conversión de zona horaria.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestor de paquetes | `pnpm@11.28.5` |
| Entorno | ESM puro multiplataforma; soporta modos `native` y `ptc` |

## Extensiones y uso avanzado

- **Configurar categorías empresariales**: Copia `rules/soe-decision-check.yaml`, completa `values` en `SD-006` y apúntalo con `rulesFile`.
- **Personalizar términos de consulta previa**: Añade etiquetas propias en `conditionValues` de `SD-002`.

## FAQ

**¿Por qué `SD-006` aparece en `skipped` en el ejemplo?**
Porque las categorías varían por empresa; `values` viene vacío y se reporta explícitamente en `skipped` hasta configurarse.

**¿Qué ocurre si el mismo tema se revisa en varias reuniones?**
Incluye la sesión en `matterNo` para evitar duplicados bajo `SD-008`.

**¿Una fecha de consulta previa del mismo día que la reunión dispara `SD-003`?**
No. Las fechas del mismo día no se consideran posteriores a la reunión.

## Ecosistema e interoperabilidad

`dsh-soe-decision-check` solo inyecta `tools` y registra `soe_decision_check`. Consulta el catálogo completo en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
pnpm run build
```

Publicado bajo [Apache License 2.0](LICENSE).
