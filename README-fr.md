# dsh-soe-decision-check

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · Plugin local hors ligne en lecture seule

## Aperçu

`dsh-soe-decision-check` est un plugin DeepSeek Harness local, hors ligne et en lecture seule destiné aux secrétariats d'entreprises publiques (SOE), équipes de gouvernance et auditeurs pour vérifier les registres de décisions « Trois Majeurs et Un Grand » (三重一大). Il lit un registre JSON ou YAML, applique 8 règles versionnées (`SD-001`–`SD-008`) et signale les propositions/fondements manquants, les dates de pré-consultation absentes ou inversées, les résolutions ou votes absents, les métadonnées d'en-tête manquantes et les identifiants dupliqués.

![Carte de résultat dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-tool-card-2026-12-13.png)

> **Avis sur la nature du texte et le périmètre** : Les règles s'appuient sur le Document n° 17 [2010] (texte d'orientation interne, non législatif ni réglementaire) ; les 8 règles sont `derived-from-principle` et plafonnées à `warn`/`info` (aucun `error`). Le plugin ne code jamais de seuils monétaires ni de listes de périmètre (`SD-006` est vide par défaut et apparaît dans `skipped`) et vérifie uniquement la présence des traces procédurales.

## Démarrage rapide

1. Installer le plugin :

```sh
dsh plugin --profile <name> add dsh-soe-decision-check
```

2. L'activer dans votre profil (utilise `rules/soe-decision-check.yaml` par défaut) :

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
```

3. Vérifier l'installation et exécuter l'exemple fourni :

```sh
dsh --profile <name> --dump-config | grep 'dsh-soe-decision-check'
pnpm install && pnpm run build
node samples/quickstart/run.mjs
```

L'exemple (`samples/quickstart/input/SD-001-unsafe.json`) renvoie `soe_decision_check: 1 issue(s) — error 0, warn 1, info 0` et `skipped: 1` (`SD-006` non configurée).

![Sortie quickstart dsh-soe-decision-check](docs/assets/quickstart.png)

Désinstallation : `dsh plugin --profile <name> remove dsh-soe-decision-check`.

## Capacités principales

- **Contrôle procédural en trois étapes** : Couvre la phase préalable (`SD-001`, `SD-002`), la chronologie (`consultedAt <= meetingAt`, `SD-003`) et les traces de résolution/vote (`SD-004`, `SD-005`).
- **Intégrité d'en-tête, catégorie et ID** : Contrôle l'entité et l'organe décisionnel (`SD-007`), l'unicité de `matterNo` (`SD-008`) et les catégories configurables (`SD-006`, dans `skipped` par défaut).
- **Échec sûr et omissions explicites** : Échoue sur entrée manquante ou chemin invalide ; les règles non configurées figurent dans `skipped` avec leur motif.
- **Règles séparées du code** : Les 8 règles résident dans `rules/soe-decision-check.yaml` avec justifications dans `rules/evidence/`.

## Fonctionnement

![Diagramme de flux dsh-soe-decision-check](docs/assets/dsh-soe-decision-check-flow-v5-light.svg)

`soe_decision_check` normalise le registre en mémoire tout en conservant les libellés de colonnes d'origine, vérifie citations et plafonds de sévérité, et produit un rapport Markdown plus `reportJson` sans modifier le fichier source.

## Commandes, outils et interface

Enregistre 1 outil en lecture seule dans DeepSeek Harness (aucune commande slash, sous-commande CLI ni route Web) :

| Outil | Paramètres | Description |
|---|---|---|
| `soe_decision_check` | `file` / `material` (un requis), `rulesFile` (optionnel), `only` (optionnel) | Audite les traces procédurales d'un registre SOE et retourne écarts, omissions et JSON structuré |

## Configuration

Prend en charge 5 clés optionnelles dans `cordis.yml` (`rulesFile`, `disabledRules`, `onlyRules`, `skipNotes`, `timeoutMs`) :

```yaml
- insert:
    - id: dsh-soe-decision-check
      name: dsh-soe-decision-check
      config:
        onlyRules: [SD-001, SD-002, SD-003]
        skipNotes: Selon le règlement intérieur art. 12
```

Voir [docs/configuration.md](docs/configuration.md) pour toutes les clés, paramètres de règles (`conditionValues`, `values`, `fields`) et les 8 règles.

## Limites de sécurité, permissions et limitations connues

- **Hors ligne et lecture seule** : `network: false`, `writes: []`, `external: []` ; aucun accès réseau ni écriture disque.
- **Aucun seuil codé en dur** : Les seuils monétaires et périmètres relèvent des statuts propres à chaque entreprise (`SD-006` `values`).
- **Aucun calcul de quorum ou ratio de vote** : `SD-005` vérifie uniquement qu'un résultat de vote est consigné.
- **Comparaison de dates en heure locale** : Compare directement les chaînes de dates sans conversion de fuseau horaire.

## Compatibilité

| Élément | Exigence |
|---|---|
| DeepSeek Harness | `>=0.4.0-rc.1 <0.5.0-0` |
| Node.js | `^24.22.3 \|\| >=26.13.1` |
| Gestionnaire de paquets | `pnpm@11.28.5` |
| Runtime | ESM pur multiplateforme ; modes `native` et `ptc` |

## Extensions et usage avancé

- **Configurer les catégories internes** : Copiez `rules/soe-decision-check.yaml`, remplissez `values` sur `SD-006` et pointez `rulesFile`.
- **Adapter les libellés de pré-consultation** : Ajoutez vos termes dans `conditionValues` de `SD-002`.

## FAQ

**Pourquoi `SD-006` figure-t-elle dans `skipped` pour l'exemple ?**
Les catégories varient selon chaque organisation ; `values` est vide par défaut et la règle est déclarée dans `skipped` jusqu'à configuration.

**Et si un même sujet passe en plusieurs séances ?**
Incluez la séance dans `matterNo` afin d'éviter un doublon signalé par `SD-008`.

**Une pré-consultation le jour même de la réunion déclenche-t-elle `SD-003` ?**
Non. Une date identique n'est pas considérée comme postérieure à la réunion.

## Écosystème et interopérabilité

`dsh-soe-decision-check` injecte uniquement `tools` et enregistre `soe_decision_check`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
pnpm run build
```

Distribué sous [Apache License 2.0](LICENSE).
