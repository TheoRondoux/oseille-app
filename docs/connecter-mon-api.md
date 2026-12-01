# Connecter mon API

Oseille ne stocke rien : toutes les données viennent d'une API HTTP que tu fournis. Ce document décrit le contrat que cette API doit respecter. Peu importe ce qu'il y a derrière (Google Sheets, PostgreSQL, un fichier, un service existant) et comment tu l'exposes (serveur maison, serverless, workflows n8n…).

## Sommaire

- [Principe](#principe)
- [Configuration](#configuration)
- [Format général](#format-général)
- [`GET /spendings`](#get-spendings)
- [`POST /spendings`](#post-spendings)
- [`GET /spendings/balance`](#get-spendingsbalance)
- [`GET /categories`](#get-categories-à-venir) (à venir)
- [`GET /automatisations`](#get-automatisations-à-venir) (à venir)
- [`PATCH /automatisations/{id}`](#patch-automatisationsid-à-venir) (à venir)
- [Erreurs](#erreurs)
- [Tester ton API](#tester-ton-api)
- [Pas encore couvert](#pas-encore-couvert)

## Principe

Le navigateur n'appelle jamais ton API directement. Il appelle `/api/...` sur le domaine d'Oseille, et un proxy (Vite en développement, nginx en production) retire le préfixe `/api`, ajoute l'authentification, puis relaie vers ton API :

```
GET /api/spendings   ──►   proxy   ──►   GET <URL_DE_BASE>/spendings
                            └─ ajoute  Authorization: Basic <OSEILLE_N8N_AUTH>
```

Les identifiants ne sont donc jamais envoyés au navigateur. Ton API reçoit une requête authentifiée en Basic.

## Configuration

| Variable           | Rôle                                                                 | Exemple                         |
| ------------------ | -------------------------------------------------------------------- | ------------------------------- |
| `OSEILLE_N8N_URL`  | URL de base de ton API. Les routes ci-dessous y sont ajoutées.       | `https://api.exemple.fr/oseille` |
| `OSEILLE_N8N_AUTH` | `utilisateur:mot_de_passe` encodé en base64, envoyé en auth Basic.   | `b3NlaWxsZTpzZWNyZXQ=`          |

Avec l'exemple ci-dessus, `GET /api/spendings` appelle `https://api.exemple.fr/oseille/spendings`.

> Le préfixe `N8N` est historique : ces variables fonctionnent avec n'importe quelle API.

Génère la valeur d'auth :

```powershell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("utilisateur:mot_de_passe"))
```

## Format général

- Toutes les requêtes et réponses sont en **JSON** (`Content-Type: application/json`).
- Les montants sont des nombres en euros, avec le point comme séparateur décimal.
- Un statut HTTP `2xx` signale le succès, tout autre statut est traité comme une erreur (voir [Erreurs](#erreurs)).

## `GET /spendings`

Renvoie tous les mouvements.

### Réponse `200`

```json
{
  "lines": [
    {
      "id": 12,
      "date": "1 février 2027",
      "libelle": "Courses Carrefour",
      "category": "🍽️Alimentation",
      "debit": 54.2,
      "credit": 0,
      "checked": true
    },
    {
      "id": 13,
      "date": "3 février 2027",
      "libelle": "Salaire",
      "category": "🔎Divers",
      "debit": 0,
      "credit": 2100,
      "checked": false
    }
  ]
}
```

### Champs d'une ligne

| Champ      | Type      | Obligatoire | Description |
| ---------- | --------- | ----------- | ----------- |
| `id`       | `number`  | recommandé  | Identifiant stable du mouvement. S'il manque, l'app utilise la position dans la liste (fragile : à éviter). |
| `date`     | `string`  | oui         | Date **en français, au format long** : `"1 février 2027"` ou `"1er février 2027"`. Les accents et la casse sont ignorés. Toute autre forme provoque une erreur. |
| `libelle`  | `string`  | oui         | Libellé du mouvement. |
| `category` | `string`  | oui         | Nom de la catégorie, éventuellement précédé d'un emoji (il est ignoré). Voir ci-dessous. |
| `debit`    | `number`  | oui         | Montant sorti, positif. `0` pour un revenu. |
| `credit`   | `number`  | oui         | Montant entré, positif. `0` pour une dépense. |
| `checked`  | `boolean` | oui         | `true` si le mouvement est rapproché du relevé bancaire. |

Le montant affiché vaut `credit - debit` : une dépense s'affiche en négatif, un revenu en positif.

### Catégories reconnues

| Valeur dans `category` | Catégorie Oseille |
| ---------------------- | ----------------- |
| `Logement`             | Logement          |
| `Alimentation`         | Alimentation      |
| `Transport`            | Transport         |
| `Loisirs`              | Loisirs           |
| `Divers`               | Divers            |

La comparaison ignore la casse, les accents et les emojis. Toute valeur inconnue est classée en **Divers**, le mouvement reste donc visible.

## `POST /spendings`

Ajoute un mouvement.

### Requête

```json
{
  "libelle": "Café",
  "amount": "3.5",
  "type": "DEBIT"
}
```

| Champ     | Type     | Description |
| --------- | -------- | ----------- |
| `libelle` | `string` | Libellé saisi par l'utilisateur. |
| `amount`  | `string` | Montant **positif**, envoyé sous forme de chaîne (`"3.5"`). Le sens est porté par `type`. |
| `type`    | `string` | `"DEBIT"` pour une dépense, `"CREDIT"` pour un revenu. |

Seuls ces trois champs sont envoyés. Le compte, la date, la catégorie et l'état de rapprochement saisis dans le formulaire ne sont pas encore transmis (voir [Pas encore couvert](#pas-encore-couvert)).

### Réponse `200`

```json
{ "id": 14 }
```

`id` est l'identifiant du mouvement créé. Il est facultatif : sans lui, l'app génère un identifiant temporaire côté client. Le corps de la réponse doit rester du JSON valide.

## `GET /spendings/balance`

Renvoie le solde du compte principal.

### Réponse `200`

Les deux formes suivantes sont acceptées.

Forme simple :

```json
{ "balance": 1234.56 }
```

Forme enveloppée (pratique avec n8n) :

```json
{ "status": "ok", "body": { "balance": 1234.56 } }
```

`balance` doit être un nombre. Dans les deux formes, s'il est absent ou d'un autre type, l'app affiche une erreur « Solde introuvable dans la réponse ».

## `GET /categories` (à venir)

> ⚠️ **Contrat proposé, pas encore appelé par l'app.** Aujourd'hui les cinq catégories sont figées dans le code (voir [roadmap](roadmap.md)). Tu peux déjà implémenter cette route : elle sera utilisée dès que les catégories seront configurables.

Renvoie la liste des catégories disponibles.

### Réponse `200`

```json
{
  "categories": [
    { "id": "housing", "name": "Logement", "color": "#15803D" },
    { "id": "food", "name": "Alimentation", "color": "#65A30D" },
    { "id": "transport", "name": "Transport", "color": "#0F766E" },
    { "id": "leisure", "name": "Loisirs", "color": "#B45309" },
    { "id": "other", "name": "Autres", "color": "#64748B" }
  ]
}
```

| Champ   | Type     | Description |
| ------- | -------- | ----------- |
| `id`    | `string` | Identifiant stable, utilisé pour référencer la catégorie. |
| `name`  | `string` | Nom affiché dans l'app. |
| `color` | `string` | Couleur hexadécimale (`#RRGGBB`) utilisée dans les graphiques et les pastilles. |

## `GET /automatisations` (à venir)

> ⚠️ **Contrat proposé, pas encore appelé par l'app.** La page Automatisations utilise des données de démonstration.

Renvoie les automatisations (workflows) configurées côté backend, par exemple l'ajout des dépenses récurrentes ou une alerte de solde bas.

### Réponse `200`

```json
{
  "automatisations": [
    {
      "id": "monthly",
      "name": "Dépenses mensuelles",
      "description": "Ajoute automatiquement les dépenses récurrentes.",
      "active": true,
      "trigger": "Le 1er de chaque mois, 06:00",
      "lastRun": "1 déc. 2026 · 4 dépenses ajoutées",
      "status": "ok"
    }
  ]
}
```

| Champ         | Type      | Description |
| ------------- | --------- | ----------- |
| `id`          | `string`  | Identifiant stable. |
| `name`        | `string`  | Nom affiché. |
| `description` | `string`  | Ce que fait l'automatisation. |
| `active`      | `boolean` | `true` si elle est activée. |
| `trigger`     | `string`  | Déclencheur, en texte libre prêt à afficher (`"Chaque dimanche, 18:00"`). |
| `lastRun`     | `string`  | Dernière exécution, en texte libre prêt à afficher (`"Jamais"` si aucune). |
| `status`      | `string`  | `"ok"`, `"error"` ou `"paused"`. |

## `PATCH /automatisations/{id}` (à venir)

> ⚠️ **Contrat proposé, pas encore appelé par l'app.**

Active ou désactive une automatisation.

### Requête

```json
{ "active": false }
```

### Réponse `200`

L'automatisation mise à jour, au même format qu'un élément de `GET /automatisations` :

```json
{
  "id": "monthly",
  "name": "Dépenses mensuelles",
  "description": "Ajoute automatiquement les dépenses récurrentes.",
  "active": false,
  "trigger": "Le 1er de chaque mois, 06:00",
  "lastRun": "1 déc. 2026 · 4 dépenses ajoutées",
  "status": "paused"
}
```

Un identifiant inconnu doit renvoyer un `404` (voir [Erreurs](#erreurs)).

## Erreurs

Pour tout statut non `2xx`, l'app affiche le champ `message` du corps JSON s'il existe, sinon `Erreur <statut>` :

```json
{ "message": "Base de données indisponible" }
```

## Tester ton API

Vérifie ton API avec `curl`, en remplaçant l'URL et les identifiants :

```powershell
curl.exe -u "utilisateur:mot_de_passe" https://api.exemple.fr/oseille/spendings
curl.exe -u "utilisateur:mot_de_passe" https://api.exemple.fr/oseille/spendings/balance
curl.exe -u "utilisateur:mot_de_passe" -X POST -H "Content-Type: application/json" `
  -d '{\"libelle\":\"Café\",\"amount\":\"3.5\",\"type\":\"DEBIT\"}' `
  https://api.exemple.fr/oseille/spendings
```

Puis lance Oseille avec `npm run dev` (voir le [README](../README.md#développement-local)) et ouvre l'onglet réseau du navigateur : les appels `/api/...` doivent répondre `200`.

## Pas encore couvert

Ces fonctions utilisent encore des données de démonstration ou des valeurs figées dans l'app :

- les catégories et les automatisations : leur contrat est décrit plus haut (« à venir »), l'app ne l'appelle pas encore ;
- le solde du compte épargne ;
- la modification d'un mouvement (par exemple le rapprochement) ;
- le compte, la date, la catégorie et le rapprochement à la création d'un mouvement.

Le contrat évoluera avec ces fonctions. Le format de date en français long est une contrainte actuelle liée au premier backend : il pourra être remplacé par un format ISO (`2027-02-01`).
