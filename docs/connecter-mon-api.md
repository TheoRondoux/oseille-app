# Connecter mon API

Oseille ne stocke rien : toutes les données viennent d'une API HTTP que tu fournis. Ce document décrit le contrat que cette API doit respecter. Peu importe ce qu'il y a derrière (Google Sheets, PostgreSQL, un fichier, un service existant) et comment tu l'exposes (serveur maison, serverless, workflows n8n…).

## Sommaire

- [Principe](#principe)
- [Configuration](#configuration)
- [Format général](#format-général)
- [`GET /spendings`](#get-spendings)
- [`POST /spendings`](#post-spendings)
- [`GET /spendings/balance`](#get-spendingsbalance)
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

Ces fonctions utilisent encore des données de démonstration. L'API n'a rien à implémenter pour elles aujourd'hui :

- le solde du compte épargne ;
- la modification d'un mouvement (par exemple le rapprochement) ;
- les automatisations (workflows) ;
- le compte, la date, la catégorie et le rapprochement à la création d'un mouvement.

Le contrat évoluera avec ces fonctions. Le format de date en français long est une contrainte actuelle liée au premier backend : il pourra être remplacé par un format ISO (`2027-02-01`).
