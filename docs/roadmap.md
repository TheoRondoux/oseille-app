# Roadmap

Où en est Oseille, et où le projet va. Cette liste évolue : ouvre une [issue](https://github.com/TheoRondoux/oseille-app/issues) pour proposer, discuter ou prendre un sujet.

**Légende :** ✅ livré · 🚧 en cours · 🗓️ prévu · 💡 idée, pas encore validée

## Vision

Une app de suivi de dépenses légère, que chacun héberge lui-même et connecte à **son propre backend** : Google Sheets, base de données, service maison. Oseille ne possède pas tes données, elle les affiche et les saisit.

## ✅ Livré

- Solde du compte principal
- Liste des mouvements (débits et crédits)
- Ajout d'une dépense ou d'un revenu : bottom sheet sur mobile, modale sur desktop
- Interfaces mobile et desktop dédiées
- Catégories chargées depuis le backend (`GET /categories`)
- Automatisations lues et activables ou désactivables depuis l'app (`GET` et `PATCH /automatisations`)
- Page Comptes : recherche (libellé, montant), filtre par période, filtre pointées / à pointer, pagination
- Accueil : répartition des dépenses par catégorie sur 7 jours, 30 jours, le mois ou l'année
- Correctif iOS : plus de zoom de page à la mise au point d'un champ
- Relais `/api` côté serveur : aucun identifiant dans le navigateur
- Image Docker publiée automatiquement sur GHCR à chaque release
- Documentation du contrat d'API ([connecter-mon-api.md](connecter-mon-api.md))

## 🗓️ Prochaine étape : un backend vraiment libre

C'est l'axe principal du projet. Aujourd'hui, brancher son API demande de connaître le contrat et de configurer des variables d'environnement.

- [x] **Écran de configuration** : URL et endpoints configurables et testables depuis l'app, mode démo
- [x] **Renommer les variables** `OSEILLE_N8N_URL` / `OSEILLE_N8N_AUTH` en `OSEILLE_API_BASE_URL` / `OSEILLE_API_AUTH` ou `OSEILLE_API_KEY` (anciens noms toujours acceptés)
- [x] **Configuration enregistrée sur le serveur** (fichier JSON sur un volume Docker), partagée par tous les appareils ; identifiants uniquement dans le `.env`
- [ ] **Authentification de l'app** elle-même (aujourd'hui, il faut la protéger par un reverse proxy ou un VPN)
- [x] **Date au format ISO** (`2027-02-01`) dans `GET /spendings`, à la place du français long
- [ ] **Créer et modifier les catégories** depuis l'app (aujourd'hui elles sont lues depuis le backend, en lecture seule), avec des couleurs choisies par l'utilisateur
- [ ] **Créer une automatisation** depuis l'app (aujourd'hui, on peut seulement les lire et les activer ou désactiver)
- [ ] **Backends d'exemple** prêts à copier : workflows n8n, petit serveur Node, schéma SQL
- [ ] **Spécification OpenAPI** du contrat, pour générer ou valider son backend

## 🗓️ Données et fonctionnalités

- [x] Enregistrer la date et la catégorie à la création (`POST /spendings`)
- [x] Enregistrer le compte (et le livret pour l'épargne) à la création
- [x] Mouvements par compte côté API (`GET /spendings?account=main|savings`)
- [x] Enregistrer le pointage dans le backend (`PATCH /spendings`)
- [ ] Modifier et supprimer un mouvement
- [x] Solde du compte épargne (`GET /spendings/balance?account=savings`)

## 💡 Idées

- Filtre par catégorie dans la page Comptes
- Statistiques : évolution mensuelle, comparaison entre périodes
- Budgets mensuels par catégorie
- Application installable (PWA) avec usage hors ligne
- Export CSV
- Thème clair et sombre
- Internationalisation (français aujourd'hui)
- Authentification propre à Oseille ou connexion à un auth provider, pour partager une instance entre plusieurs personnes

## Qualité et projet

- [ ] Tests automatiques (unitaires sur les mappers, composants clés)
- [ ] CI sur les pull requests : typecheck et build
- [ ] Lint et formatage partagés
- [ ] Captures d'écran dans le README
- [ ] Guide de contribution (`CONTRIBUTING.md`)

## Comment participer

1. Choisis un sujet ci-dessus, ou propose le tien en ouvrant une issue.
2. Dis-le dans l'issue pour éviter les doublons.
3. Suis les étapes de la section [Contribuer](../README.md#contribuer) du README.

Cette roadmap est une intention, pas un engagement : les priorités peuvent changer.
