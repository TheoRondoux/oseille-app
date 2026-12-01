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
- Proxy `/api` côté serveur : aucun identifiant dans le navigateur
- Image Docker publiée automatiquement sur GHCR à chaque release
- Documentation du contrat d'API ([connecter-mon-api.md](connecter-mon-api.md))

## 🗓️ Prochaine étape : un backend vraiment libre

C'est l'axe principal du projet. Aujourd'hui, brancher son API demande de connaître le contrat et de configurer des variables d'environnement.

- [ ] **Écran de configuration** : renseigner et tester la connexion à son API depuis l'app
- [ ] **Renommer les variables** `OSEILLE_N8N_URL` / `OSEILLE_N8N_AUTH` en `OSEILLE_API_URL` / `OSEILLE_API_AUTH` (avec compatibilité des anciens noms pendant une période de transition)
- [ ] **Date au format ISO** (`2027-02-01`) dans `GET /spendings`, à la place du français long
- [ ] **Créer et modifier les catégories** depuis l'app (aujourd'hui elles sont lues depuis le backend, en lecture seule), avec des couleurs choisies par l'utilisateur
- [ ] **Créer une automatisation** depuis l'app (aujourd'hui, on peut seulement les lire et les activer ou désactiver)
- [ ] **Backends d'exemple** prêts à copier : workflows n8n, petit serveur Node, schéma SQL
- [ ] **Spécification OpenAPI** du contrat, pour générer ou valider son backend

## 🗓️ Données et fonctionnalités

- [ ] Enregistrer compte, date, catégorie et état de rapprochement à la création (`POST /spendings` ne transmet aujourd'hui que libellé, montant et type)
- [ ] Un compte par mouvement côté API (aujourd'hui, tous les mouvements sont rattachés au compte principal)
- [ ] Enregistrer le pointage dans le backend : l'interface permet déjà de pointer un mouvement, mais le changement n'est pas encore sauvegardé côté API
- [ ] Modifier et supprimer un mouvement
- [ ] Solde du compte épargne (affiché à `0` en attendant)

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
