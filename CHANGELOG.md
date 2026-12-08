# Notes de version

## Prochaine version

### ✨ Nouveautés

- **Ajouter une catégorie depuis Paramètres.** Le bouton « Ajouter une catégorie » ouvre une fenêtre avec le nom de la catégorie et un emoji, facultatif.
  - Sur mobile, la fenêtre apparaît en bas de l'écran. Sur ordinateur, c'est une fenêtre centrée.
  - L'emoji se choisit avec le clavier emoji de l'appareil. Un seul emoji est conservé.
  - Après l'ajout, la liste des catégories se met à jour.
- **Tirer pour actualiser sur mobile.** Les comptes et les mouvements se rafraîchissent en tirant la page vers le bas.
- **Version de l'app** affichée en bas de la page Paramètres.

### 🔧 Améliorations

- Le filtre multi-catégories de la colonne « Catégorie » des comptes reste ouvert quand on fait défiler la liste à l'intérieur.
- Le sous-titre de la section « Catégories » de Paramètres ne parle plus de Google Sheets.

### 🔌 Pour ceux qui connectent leur API

- Nouvelle action optionnelle « Ajouter une catégorie », par défaut `POST /categories` avec le corps `{ "name": "Transport", "emoji": "🚗" }` (`emoji` est facultatif).
- Elle se règle dans la page de configuration. Sans elle, le bouton « Ajouter une catégorie » est masqué.
- L'API doit renvoyer la nouvelle catégorie dans `GET /categories`, avec son libellé complet (`"🚗Transport"`).
- Le détail est dans [docs/connecter-mon-api.md](docs/connecter-mon-api.md).
