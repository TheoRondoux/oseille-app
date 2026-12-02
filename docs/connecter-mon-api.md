# Connecter mon API

Oseille ne stocke rien : toutes les données viennent d'une API HTTP que tu fournis. Ce document décrit le contrat que cette API doit respecter. Peu importe ce qu'il y a derrière (Google Sheets, PostgreSQL, un fichier, un service existant) et comment tu l'exposes (serveur maison, serverless, workflows n8n…).

## Sommaire

- [Principe](#principe)
- [Configuration](#configuration)
- [Format général](#format-général)
- [Comptes](#comptes)
- [`GET /spendings`](#get-spendings)
- [`POST /spendings`](#post-spendings)
- [`PATCH /spendings`](#patch-spendings)
- [`GET /spendings/balance`](#get-spendingsbalance)
- [`GET /categories`](#get-categories)
- [`GET /automatisations`](#get-automatisations)
- [`PATCH /automatisations`](#patch-automatisations)
- [Erreurs](#erreurs)
- [Tester ton API](#tester-ton-api)
- [Pas encore couvert](#pas-encore-couvert)

## Principe

Le navigateur n'appelle jamais ton API directement. Il appelle `/api/oseille/...` sur le domaine d'Oseille, et un proxy (Vite en développement, nginx en production) retire le préfixe `/api`, ajoute l'authentification, puis relaie vers ton API :

```
GET /api/oseille/spendings   ──►   proxy   ──►   GET <URL_DE_BASE>/oseille/spendings
                                    └─ ajoute  Authorization: Basic <OSEILLE_N8N_AUTH>
```

Toutes les routes de l'app vivent sous le chemin **`/oseille`**, ajouté à l'URL de base que tu configures. Les identifiants ne sont jamais envoyés au navigateur : ton API reçoit une requête authentifiée en Basic.

## Configuration

| Variable           | Rôle                                                                      | Exemple                      |
| ------------------ | ------------------------------------------------------------------------- | ---------------------------- |
| `OSEILLE_N8N_URL`  | URL de base de ton API. `/oseille` et la route y sont ajoutés.            | `https://api.exemple.fr/api` |
| `OSEILLE_N8N_AUTH` | `utilisateur:mot_de_passe` encodé en base64, envoyé en auth Basic.        | `b3NlaWxsZTpzZWNyZXQ=`       |

Avec l'exemple ci-dessus, l'app appelle `https://api.exemple.fr/api/oseille/spendings`. Avec n8n, `OSEILLE_N8N_URL` vaut typiquement `https://<ton-hote-n8n>/webhook`, et chaque route est un webhook dont le chemin est `oseille/spendings`, `oseille/categories`, etc.

> Le préfixe `N8N` est historique : ces variables fonctionnent avec n'importe quelle API.

Génère la valeur d'auth :

```powershell
[Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("utilisateur:mot_de_passe"))
```

## Format général

- Toutes les requêtes et réponses sont en **JSON** (`Content-Type: application/json`).
- Les montants sont des nombres en euros, avec le point comme séparateur décimal.
- Un statut HTTP `2xx` signale le succès, tout autre statut est traité comme une erreur (voir [Erreurs](#erreurs)).

Résumé des routes (toutes sous `/oseille`) :

| Méthode | Route                | Rôle                                         |
| ------- | -------------------- | -------------------------------------------- |
| `GET`   | `/spendings`         | Liste des mouvements d'un compte             |
| `POST`  | `/spendings`         | Ajout d'un mouvement                         |
| `PATCH` | `/spendings`         | Pointage d'un mouvement                      |
| `GET`   | `/spendings/balance` | Solde d'un compte                            |
| `GET`   | `/categories`        | Catégories disponibles                       |
| `GET`   | `/automatisations`   | Automatisations et leur dernier état         |
| `PATCH` | `/automatisations`   | Active ou désactive une automatisation       |

## Comptes

Oseille gère deux comptes : le compte principal (`main`) et l'épargne (`savings`). Les routes de lecture prennent le compte en paramètre de requête `account` :

| Valeur    | Compte           |
| --------- | ---------------- |
| `main`    | Compte principal. Valeur par défaut si `account` est absent. |
| `savings` | Épargne. |

Toute autre valeur renvoie `400` avec un `message` (voir [Erreurs](#erreurs)). Les identifiants (`id`) des mouvements ne sont uniques qu'au sein d'un compte.

`POST /spendings` prend le compte dans son corps (champ `account`). `PATCH /spendings` (le pointage) ne concerne que le compte principal.

L'épargne est répartie en livrets (Livret A, LDD…) : chaque ligne d'épargne porte son livret dans `subAccount`.

## `GET /spendings`

Renvoie les mouvements d'un compte : `GET /spendings?account=main` ou `GET /spendings?account=savings`.

### Réponse `200`

```json
{
  "lines": [
    {
      "id": 12,
      "date": "2027-02-01",
      "libelle": "Courses Carrefour",
      "category": "🍽️Alimentation",
      "debit": 54.2,
      "credit": 0,
      "checked": true
    },
    {
      "id": 13,
      "date": "2027-02-03",
      "libelle": "Salaire",
      "category": null,
      "debit": 0,
      "credit": 2100,
      "checked": false
    }
  ]
}
```

### Champs d'une ligne

| Champ      | Type             | Obligatoire | Description |
| ---------- | ---------------- | ----------- | ----------- |
| `id`       | `number`         | recommandé  | Identifiant stable du mouvement. S'il manque, l'app utilise la position dans la liste (fragile : à éviter). |
| `date`     | `string`         | oui         | Date au format ISO `AAAA-MM-JJ` : `"2027-02-01"`. Toute autre forme provoque une erreur. |
| `libelle`  | `string`         | oui         | Libellé du mouvement. |
| `category` | `string \| null` | oui         | Libellé de la catégorie, **identique à une entrée de [`GET /categories`](#get-categories)**, emoji compris. `null` ou vide : aucune catégorie (affichée « Sélection automatique »). |
| `debit`    | `number`         | oui         | Montant sorti, positif. `0` pour un revenu. |
| `credit`   | `number`         | oui         | Montant entré, positif. `0` pour une dépense. |
| `checked`  | `boolean`        | oui         | `true` si le mouvement est rapproché du relevé bancaire. |
| `subAccount` | `string \| null` | épargne   | Livret de la ligne d'épargne (`"Livret A"`). Absent sur le compte principal. L'app propose à l'ajout les livrets déjà présents dans ces lignes. |

Le montant affiché vaut `credit - debit` : une dépense s'affiche en négatif, un revenu en positif.

Une catégorie absente de la liste de `GET /categories` reste affichée, avec une couleur grise par défaut.

L'épargne n'a ni catégories ni pointage : ses lignes ont `category: null` et `checked: true`. Pour ce compte, l'app masque ces deux colonnes et affiche le livret.

## `POST /spendings`

Ajoute un mouvement.

### Requête

```json
{
  "libelle": "Café",
  "amount": "3.5",
  "type": "DEBIT",
  "date": "2027-02-01",
  "category": "🍽️Alimentation"
}
```

| Champ      | Type             | Obligatoire | Description |
| ---------- | ---------------- | ----------- | ----------- |
| `libelle`  | `string`         | oui         | Libellé saisi par l'utilisateur. |
| `amount`   | `string`         | oui         | Montant **positif**, envoyé sous forme de chaîne (`"3.5"`). Le sens est porté par `type`. |
| `type`     | `string`         | oui         | `"DEBIT"` pour une dépense, `"CREDIT"` pour un revenu. |
| `date`     | `string \| null` | non         | Date du mouvement au format ISO `AAAA-MM-JJ`. Absente, `null` ou vide : date du jour. |
| `category` | `string \| null` | non         | Compte principal seulement. Libellé de la catégorie, **identique à une entrée de [`GET /categories`](#get-categories)**. Absente, `null` ou vide : la catégorie est choisie automatiquement à partir du libellé. |
| `account`  | `string`         | non         | `"main"` (par défaut) ou `"savings"`, voir [Comptes](#comptes). |
| `subAccount` | `string`       | épargne     | Obligatoire si `account` vaut `"savings"` : le livret où enregistrer le mouvement (`"Livret A"`). Ignoré sur le compte principal. |

Exemple sur l'épargne :

```json
{
  "libelle": "Virement mensuel",
  "amount": "200",
  "type": "CREDIT",
  "account": "savings",
  "subAccount": "Livret A"
}
```

Un corps invalide (champ obligatoire manquant, `type` inconnu, `date` mal formée, `account` inconnu, `subAccount` absent sur l'épargne) renvoie `400` avec un `message` (voir [Erreurs](#erreurs)).

### Réponse `200`

```json
{ "id": 14 }
```

`id` est l'identifiant du mouvement créé. Il est facultatif : sans lui, l'app génère un identifiant temporaire côté client. Le corps de la réponse doit rester du JSON valide, et peut contenir d'autres champs.

## `PATCH /spendings`

Pointe ou dépointe un mouvement, c'est-à-dire le marque comme rapproché (ou non) du relevé bancaire.

### Requête

```json
{ "id": 12, "checked": true }
```

| Champ     | Type      | Description |
| --------- | --------- | ----------- |
| `id`      | `number`  | `id` du mouvement, tel que renvoyé par [`GET /spendings`](#get-spendings). |
| `checked` | `boolean` | Nouvel état de pointage. |

### Réponse `200`

```json
{ "id": 12, "checked": true }
```

La réponse reprend l'état enregistré. Un corps invalide (`id` qui n'est pas un entier, `checked` qui n'est pas un booléen) renvoie `400` avec un `message` (voir [Erreurs](#erreurs)).

> Avec le backend Google Sheets, `id` est le numéro de ligne de la feuille : il vaut au moins `2`, la ligne `1` contenant les en-têtes.

## `GET /spendings/balance`

Renvoie le solde d'un compte : `GET /spendings/balance?account=main` ou `GET /spendings/balance?account=savings` (voir [Comptes](#comptes)).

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

`balance` doit être un nombre. S'il est absent ou d'un autre type, l'app affiche une erreur « Solde introuvable dans la réponse ».

## `GET /categories`

Renvoie les catégories disponibles. Une catégorie est identifiée par son **libellé complet**, emoji compris : c'est aussi la valeur utilisée dans le champ `category` de `GET /spendings`.

### Réponse `200`

```json
{
  "categories": ["🏠Logement", "🍽️Alimentation", "🚗Transport", "🎬Loisirs", "🔎Divers"]
}
```

L'app sépare l'emoji du nom pour l'affichage (`"🔎Divers"` devient l'emoji `🔎` et le nom `Divers`). Un libellé sans emoji est accepté. Les couleurs ne font pas partie de la réponse : l'app les attribue selon l'ordre de la liste, dans une palette de 17 teintes.

## `GET /automatisations`

Renvoie les automatisations (workflows) du backend, par exemple l'ajout des dépenses récurrentes. L'app peut seulement les lire et les activer ou désactiver.

### Réponse `200`

```json
{
  "automatisations": [
    {
      "id": 3,
      "name": "monthly-expenses",
      "label": "Dépenses mensuelles",
      "description": "Ajoute automatiquement les dépenses récurrentes.",
      "enabled": true,
      "execution_status": "SUCCESS",
      "createdAt": "2026-10-02T08:15:00.000Z",
      "updatedAt": "2026-12-01T06:00:12.000Z"
    }
  ]
}
```

| Champ              | Type                          | Obligatoire | Description |
| ------------------ | ----------------------------- | ----------- | ----------- |
| `id`               | `number`                      | oui         | Identifiant de l'automatisation. |
| `name`             | `string`                      | oui         | Nom technique (`"monthly-expenses"`). |
| `label`            | `string`                      | oui         | Nom affiché. |
| `description`      | `string`                      | oui         | Ce que fait l'automatisation. |
| `enabled`          | `boolean`                     | oui         | `true` si elle est activée. |
| `execution_status` | `"SUCCESS" \| "ERROR" \| null` | non         | Résultat de la dernière exécution. Absent ou `null` : jamais exécutée. |
| `createdAt`        | `string`                      | oui         | Date-heure ISO 8601. |
| `updatedAt`        | `string`                      | oui         | Date-heure ISO 8601. |

L'app accepte trois formes de réponse, car n8n renvoie un objet seul quand il n'y a qu'une ligne :

- `{ "automatisations": [ ... ] }` (recommandée) ;
- un tableau `[ ... ]` ;
- un objet seul `{ ... }`, traité comme une liste d'un élément.

Un corps vide ou `null` est lu comme « aucune automatisation ».

## `PATCH /automatisations`

Active ou désactive une automatisation.

### Requête

```json
{ "automId": 3, "enabled": false }
```

| Champ     | Type      | Description |
| --------- | --------- | ----------- |
| `automId` | `number`  | `id` de l'automatisation. |
| `enabled` | `boolean` | Nouvel état souhaité. |

### Réponse

Un statut `2xx` suffit : le corps est ignoré. L'app recharge ensuite la liste avec `GET /automatisations`.

## Erreurs

Pour tout statut non `2xx`, l'app affiche le champ `message` du corps JSON s'il existe, sinon `Erreur <statut>` :

```json
{ "message": "Base de données indisponible" }
```

## Tester ton API

Vérifie ton API avec `curl`, en remplaçant l'URL et les identifiants :

```powershell
curl.exe -u "utilisateur:mot_de_passe" "https://api.exemple.fr/api/oseille/spendings?account=main"
curl.exe -u "utilisateur:mot_de_passe" "https://api.exemple.fr/api/oseille/spendings?account=savings"
curl.exe -u "utilisateur:mot_de_passe" "https://api.exemple.fr/api/oseille/spendings/balance?account=main"
curl.exe -u "utilisateur:mot_de_passe" "https://api.exemple.fr/api/oseille/spendings/balance?account=savings"
curl.exe -u "utilisateur:mot_de_passe" https://api.exemple.fr/api/oseille/categories
curl.exe -u "utilisateur:mot_de_passe" https://api.exemple.fr/api/oseille/automatisations
curl.exe -u "utilisateur:mot_de_passe" -X POST -H "Content-Type: application/json" `
  -d '{\"libelle\":\"Café\",\"amount\":\"3.5\",\"type\":\"DEBIT\"}' `
  https://api.exemple.fr/api/oseille/spendings
```

Puis lance Oseille avec `npm run dev` (voir le [README](../README.md#développement-local)) et ouvre l'onglet réseau du navigateur : les appels `/api/oseille/...` doivent répondre `200`.

## Pas encore couvert

Ces fonctions utilisent encore des données de démonstration ou des valeurs par défaut :

- le pointage d'un mouvement sur l'épargne ;
- la modification d'un mouvement autre que le pointage (libellé, montant, catégorie…) ;
- le compte à la création d'un mouvement.

Le contrat évoluera avec ces fonctions.

> Avec Google Sheets, lis la colonne de dates en `SERIAL_NUMBER` (nombre de jours depuis le 30/12/1899) et convertis-la en ISO : `FORMATTED_STRING` renvoie la date telle qu'elle est affichée, donc dépend du format d'affichage de la feuille.
