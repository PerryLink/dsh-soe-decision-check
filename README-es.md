# dsh-soe-decision-check

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE) [![DSH plugin](https://img.shields.io/badge/dsh--plugin-✅-green)](https://github.com/topics/dsh-plugin)

[简体中文](README.md) · [English](README-en.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

<!-- automd:compat -->
DeepSeek Harness `>=0.4.0-alpha.1 <0.5.0-0` · Node `>=24.9.0 <25` · Offline read-only local plugin
<!-- automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **6,594** (2026-10-07 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-07:2026-12-21/dsh-soe-decision-check); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Resumen

`dsh-soe-decision-check` es un plugin de DeepSeek Harness para oficinas de empresas estatales (SOE), equipos de gobernanza y personal de auditoría que revisan registros de decisiones "Tres Mayores y Una Grande" (三重一大). Lee un registro JSON o YAML (encabezado de organización más un punto de agenda por fila), evalúa 8 reglas versionadas (`SD-001` a `SD-008`) y señala propuestas o bases faltantes, fechas de preconsulta ausentes o invertidas, resoluciones o registros de votación faltantes, metadatos de encabezado ausentes e IDs duplicados.

![dsh-soe-decision-check tool result card](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Naturaleza de la política y aviso de límites**: El conjunto de reglas toma como referencia el Documento de la Oficina General N.º 17 [2010] (un documento de política/gobernanza más que una ley o reglamento administrativo), por lo que las 8 reglas se clasifican como `derived-from-principle` con tope `warn` o `info` (sin reglas `error`). Los umbrales monetarios y definiciones de alcance varían según los estatutos de cada empresa; este plugin **nunca codifica umbrales ni catálogos de alcance** (`SD-006` incluye una lista vacía y reporta `skipped` hasta configurarse). Solo verifica si existen registros procedimentales en el libro, no si la preconsulta fue sustantiva, si se cumplió el quórum o si las decisiones fueron conformes.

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

   Al ejecutar el ejemplo (`samples/quickstart/input/SD-001-unsafe.json`) se obtiene `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` y `skipped: 1` (`SD-006` sin configurar).

![dsh-soe-decision-check quickstart output](docs/assets/quickstart.png)

Para desinstalar: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Capacidades principales

- **Comprobaciones de trazabilidad procedimental en tres etapas**: Cubre registros previos a la reunión (propuesta o base `SD-001`, fecha de preconsulta `SD-002`), cronología de deliberación (`consultedAt <= meetingAt` `SD-003`) y registros de resolución (decisión `SD-004`, resultado de votación cuando hay decisión `SD-005`).
- **Integridad de encabezado, categoría e IDs**: Verifica encabezados de organización y órgano decisor (`SD-007`), identificadores `matterNo` únicos (`SD-008`) y enumeraciones opcionales de categoría institucional (`SD-006`, omitida por defecto).
- **Fallo en cerrado y reporte explícito de omisiones**: Lanza error ante entrada ausente, fallo de análisis o ruta de reglas inexistente; las reglas sin configurar o no aplicables aparecen en `skipped` con motivos explícitos.
- **Conjunto de reglas basado en datos**: Las 8 reglas residen en `rules/soe-decision-check.yaml` con notas de verificación en `rules/evidence/`.

## Cómo funciona

![dsh-soe-decision-check flow diagram](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normaliza el registro JSON o YAML en memoria conservando las etiquetas originales de columna, valida las citas y techos de severidad del conjunto de reglas al cargarlo y devuelve un informe Markdown más `reportJson` estructurado sin modificar el archivo fuente.

## Comandos, herramientas e interfaz

Este plugin registra 1 herramienta de solo lectura y no añade comandos slash, subcomandos CLI ni rutas web:

| Herramienta | Parámetros | Descripción |
|---|---|---|
| `soe_decision_check` | `file` / `material` (uno obligatorio), `rulesFile` (opcional), `only` (opcional) | Audita la trazabilidad procedimental de registros de decisiones SOE y devuelve hallazgos, reglas omitidas y JSON estructurado |

## Configuración

Funciona listo para usar con 5 claves opcionales en `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Using internal governance bylaws Article 12
```

Consulta [docs/configuration.md](docs/configuration.md) para todas las claves de configuración, parámetros por regla (`conditionValues`, `values`, `fields`) y las 8 reglas.

## Límites de seguridad, permisos y limitaciones conocidas

- **Sin conexión y de solo lectura**: Declara `network: false`, `writes: []`, `external: []`; nunca realiza solicitudes de red, invoca modelos externos ni escribe en disco.
- **Sin umbrales codificados**: No codifica umbrales monetarios ni listas de alcance; configura `SD-006` `values` según los estatutos de la empresa.
- **Sin cálculo de quórum ni proporciones de voto**: `SD-005` solo verifica que se haya registrado un resultado de votación, no si cumplió las proporciones estatutarias.
- **Comparaciones de fecha de reloj local**: Compara las cadenas de fecha directamente sin conversión de zona horaria.

## Compatibilidad

| Elemento | Requisito |
|---|---|
| DeepSeek Harness | `>=0.4.0-alpha.1 <0.5.0-0` |
| Node.js | `>=24.9.0 <25` |
| Gestor de paquetes | `pnpm@11.7.0` |
| Entorno de ejecución | ESM puro multiplataforma, sin enlaces nativos; compatible con modos `native` y `ptc` |

## Extensiones y uso avanzado

- **Configurar listas de categorías empresariales**: Copia `rules/soe-decision-check.yaml`, rellena `SD-006` `values` y apunta `rulesFile` a tu archivo personalizado.
- **Personalizar indicadores de preconsulta**: Añade la terminología de tu registro a `SD-002` `conditionValues`.

## Preguntas frecuentes

**¿Por qué `SD-006` aparece en `skipped` en el ejemplo de inicio rápido?**
Las categorías de decisión varían según la empresa, por lo que `SD-006` incluye una lista `values` vacía y reporta explícitamente `skipped` hasta configurarse.

**¿Qué pasa si el mismo tema se revisa en varias reuniones?**
Incluye la sesión de la reunión en `matterNo` en lugar de reutilizar el mismo número para que `SD-008` no señale IDs duplicados.

**¿Una fecha de preconsulta el mismo día de la reunión activa `SD-003`?**
No. Las fechas del mismo día no se consideran posteriores a la fecha de la reunión.

## Ecosistema e interoperabilidad

`dsh-soe-decision-check` inyecta únicamente `tools`, registra una sola herramienta (`soe_decision_check`) y no añade claves de servicio, ranuras UI ni listeners de eventos. Consulta [docs/family.md](docs/family.md) para ver el catálogo completo de la familia de plugins PerryLink.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check   # typecheck + test + check:citations + check:readmes + verify:self-contained + check:lockfile
pnpm run build
```

Con licencia [Apache License 2.0](LICENSE).

<!-- automd:footer -->
