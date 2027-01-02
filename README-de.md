# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Lokales Offline-Plugin (nur lesend)

## Überblick

`dsh-soe-decision-check` ist ein lokales, offline arbeitendes Nur-Lese-Plugin für DeepSeek Harness zur Prüfung von „Drei Großprojekte und ein Großbetrag“ (三重一大)-Entscheidungsregistern in Staatsunternehmen (SOE) und Behörden. Es liest ein JSON- oder YAML-Register, wendet 8 versionierte Regeln (`SD-001`–`SD-008`) an und meldet fehlende Vorlagen/Grundlagen, fehlende oder vertauschte Vorberatungsdaten, fehlende Beschlüsse oder Abstimmungsnachweise, fehlende Kopfdaten sowie doppelte Vorgangsnummern.

![dsh-soe-decision-check Ergebniskarte](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Hinweis zu Rechtsnatur und Prüfgrenzen**: Das Regelwerk stützt sich auf Dokument Nr. 17 [2010] (eine parteiinterne Richtlinie, kein Gesetz oder Verordnung). Alle 8 Regeln sind `derived-from-principle` mit Schweregrad-Obergrenze `warn`/`info` (keine `error`-Regeln). Betragsgrenzen oder Zuständigkeitslisten werden nie fest einprogrammiert (`SD-006` ist ab Werk leer und wird unter `skipped` ausgewiesen); geprüft wird ausschließlich das Vorhandensein der Verfahrensnachweise.

## Schnellstart

1. Plugin installieren:

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. Im Profil aktivieren (Standard: `rules/soe-decision-check.yaml`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. Installation prüfen und Beispiel ausführen:

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

Das Beispiel (`samples/quickstart/input/SD-001-unsafe.json`) liefert `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` und `skipped: 1` (`SD-006` unkonfiguriert).

![dsh-soe-decision-check Quickstart-Ausgabe](docs/assets/quickstart.png)

Deinstallation: `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Kernfunktionen

- **Dreistufige Verfahrensprüfung**: Deckt Vorbereitung (`SD-001`, `SD-002`), Datumsfolge (`consultedAt <= meetingAt`, `SD-003`) sowie Beschluss- und Abstimmungsnachweise (`SD-004`, `SD-005`) ab.
- **Kopfdaten-, Kategorie- & ID-Integrität**: Prüft Organisation und Gremium (`SD-007`), Eindeutigkeit von `matterNo` (`SD-008`) sowie optionale Kategorielisten (`SD-006`, standardmäßig `skipped`).
- **Fail-Closed & explizites Überspringen**: Bricht bei fehlender Eingabe oder ungültigem Regelpfad ab; nicht konfigurierte Regeln erscheinen begründet unter `skipped`.
- **Datengesteuertes Regelwerk**: Alle 8 Regeln liegen in `rules/soe-decision-check.yaml`, Nachweise in `rules/evidence/`.

## Funktionsweise

![dsh-soe-decision-check Ablaufdiagramm](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normalisiert das Register im Arbeitsspeicher unter Beibehaltung originaler Spaltennamen, prüft Zitate und Schweregradgrenzen und liefert einen Markdown-Bericht samt `reportJson`, ohne die Quelldatei zu ändern.

## Befehle, Tools & UI

Registriert genau 1 Nur-Lese-Tool in DeepSeek Harness (keine Slash-Befehle, CLI-Unterbefehle oder Web-Routen):

| Tool | Parameter | Beschreibung |
|---|---|---|
| `soe_decision_check` | `file` / `material` (eines erforderlich), `rulesFile` (optional), `only` (optional) | Prüft SOE-Entscheidungsregister und liefert Befunde, übersprungene Regeln und strukturiertes JSON |

## Konfiguration

Unterstützt 5 optionale Schlüssel in `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`):

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Gemäß interner Satzung § 12
```

Alle Optionen, Regelparameter (`conditionValues`, `values`, `fields`) und die 8 Regeln stehen in [docs/configuration.md](docs/configuration.md).

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Offline & nur lesend**: `network: false`, `writes: []`, `external: []`; kein Netzwerkzugriff und kein Schreiben auf Datenträger.
- **Keine festen Schwellenwerte**: Betragsgrenzen und Kategorien richten sich nach der jeweiligen Unternehmenssatzung (`SD-006` `values`).
- **Keine Quorum- oder Stimmenberechnung**: `SD-005` prüft nur, ob ein Abstimmungsergebnis dokumentiert ist.
- **Wall-Clock-Datumsvergleich**: Vergleicht Datumsstrings direkt ohne Zeitzonenkonvertierung.

## Kompatibilität

| Punkt | Anforderung |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Paketmanager | `pnpm@11.28.5` |
| Laufzeit | Plattformunabhängiges reines ESM; unterstützt `native` und `ptc` |

## Erweiterungen & fortgeschrittene Nutzung

- **Unternehmenskategorien aktivieren**: `rules/soe-decision-check.yaml` kopieren, `values` in `SD-006` füllen und per `rulesFile` einbinden.
- **Vorberatungs-Begriffe anpassen**: Eigene Kennzeichnungen in `conditionValues` von `SD-002` ergänzen.

## FAQ

**Warum steht `SD-006` im Beispiel unter `skipped`?**
Kategorielisten unterscheiden sich je Unternehmen; `values` ist ab Werk leer und meldet sich bis zur Konfiguration explizit als `skipped`.

**Was gilt, wenn dasselbe Thema in mehreren Sitzungen behandelt wird?**
Nehmen Sie die Sitzungsnummer in `matterNo` auf, damit `SD-008` keine Dublette meldet.

**Löst eine Vorberatung am selben Tag wie die Sitzung `SD-003` aus?**
Nein. Gleiche Daten gelten als nicht später als das Sitzungsdatum.

## Ökosystem & Interoperabilität

`dsh-soe-decision-check` injiziert nur `tools` und registriert `soe_decision_check`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```sh
pnpm install
pnpm run check
pnpm run build
```

Lizenziert unter [Apache License 2.0](LICENSE).
