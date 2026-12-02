<div align="center">

<img src="docs/banner.svg" alt="Oseille — Ton argent, enfin lisible." width="720" />

<br />

**Suis tes dépenses en 3 secondes, depuis ton téléphone. Tes données restent chez toi.**

<br />

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-ready-2496ED?logo=docker&logoColor=white)
![API](https://img.shields.io/badge/API-bring%20your%20own-A3E635)
![License: MIT](https://img.shields.io/badge/License-MIT-A3E635)
![PRs welcome](https://img.shields.io/badge/PRs-welcome-15803D)

</div>

---

## Pourquoi Oseille ?

Les apps de budget veulent ton compte bancaire, ton e-mail, ton abonnement et tes données. **Oseille fait l'inverse** : une app légère, rapide, que tu héberges toi-même, branchée sur *ton* API : celle que tu veux, là où tu stockes *tes* données (feuille de calcul, base de données, service maison…).

Oseille n'impose aucun backend. Elle parle à une API HTTP qui respecte un contrat simple (voir [Brancher ton API](#brancher-ton-api)). Derrière, tu mets ce que tu veux : Google Sheets, PostgreSQL, un fichier, un service existant. Et tu l'exposes comme tu préfères : un serveur sur mesure, une fonction serverless, ou des workflows [n8n](https://n8n.io), qui est l'usage de référence du projet.

Pas de compte à créer, pas de tiers qui revend tes habitudes de consommation.

## Ce que tu obtiens

| | |
| --- | --- |
| ⚡ **Saisie ultra-rapide** | Ajoute une dépense ou un revenu en quelques secondes. Bottom sheet naturelle sur mobile, modale propre sur desktop. |
| 💶 **Solde en un coup d'œil** | Le solde de ton compte principal, dès l'ouverture de l'app. |
| 📋 **Tous tes mouvements** | Débits et crédits listés clairement, toujours synchronisés avec ton backend. |
| 📱 **Pensée mobile d'abord** | Deux interfaces dédiées (mobile et desktop), pas un simple « responsive » étiré. Icônes et correctif iOS inclus : l'app s'installe sur l'écran d'accueil comme une vraie app. |
| 🔌 **N'importe quelle API** | Au premier lancement, un écran de configuration : URL, chemin et méthode de chaque action, test de chaque endpoint. Un mode démo permet d'essayer sans rien brancher. |
| 🔒 **Zéro secret côté navigateur** | Les identifiants (Basic ou clé d'API) restent dans le `.env` du serveur, qui les ajoute à chaque appel. La configuration est enregistrée sur le serveur, pour tous tes appareils. |
| 🐳 **Déploiement en une commande** | Une image Docker prête à l'emploi, publiée automatiquement à chaque release. |
| 🧩 **100 % à toi** | Tes données restent là où tu les mets. Tu choisis le backend : n8n, serveur maison, serverless… |

## Démarrage rapide (Docker)

```powershell
docker run -d -p 8080:80 `
  -v oseille-data:/data `
  -e OSEILLE_API_BASE_URL=https://<ton-api>/<chemin-de-base> `
  -e OSEILLE_API_AUTH=<base64 de user:password> `
  ghcr.io/theorondoux/oseille-app:latest
```

Ouvre <http://localhost:8080> : l'écran de bienvenue s'affiche, puis la configuration, pré-remplie avec `OSEILLE_API_BASE_URL`. Renseigne les chemins des endpoints, teste, enregistre : c'est prêt, pour tous tes appareils.

| Variable                 | Rôle                                                                                          |
| ------------------------ | --------------------------------------------------------------------------------------------- |
| `OSEILLE_API_BASE_URL`   | URL de base de ton API. Obligatoire avec des identifiants : ils ne sont envoyés qu'à cette origine. |
| `OSEILLE_API_AUTH`       | Auth Basic : `user:password` encodé en base64.                                                |
| `OSEILLE_API_KEY`        | Ou une clé d'API, envoyée dans l'en-tête `OSEILLE_API_KEY_HEADER` (`X-Api-Key` par défaut).   |

> Choisis `OSEILLE_API_AUTH` **ou** `OSEILLE_API_KEY` selon l'authentification de ton API (ou aucune). Les variables sont passées au démarrage du conteneur et ne sont jamais écrites dans l'image. La configuration (URL et endpoints, sans identifiants) est enregistrée dans `/data/config.json` : garde le volume `/data` pour la conserver entre deux mises à jour. Les anciens noms `OSEILLE_N8N_URL` / `OSEILLE_N8N_AUTH` restent acceptés. Détails : [docs/connecter-mon-api.md](docs/connecter-mon-api.md#configuration).

> ⚠️ Oseille n'a pas encore d'authentification propre : ne l'expose pas publiquement sans la protéger (reverse proxy avec authentification, VPN…).

## Comment ça marche

Au premier lancement (et tant que les endpoints obligatoires ne sont pas configurés), Oseille affiche un écran de bienvenue puis une page de configuration. La configuration est enregistrée **sur le serveur**, dans un fichier JSON, et reste modifiable dans **Paramètres › API**.

```
 Navigateur ──► /api/* ──► serveur Oseille ──► ton API ──► tes données
                              ├─ lit l'URL de base dans /data/config.json
                              └─ ajoute l'auth du .env (Basic ou clé d'API)
```

Le navigateur ne parle qu'à son propre domaine : pas de CORS, et aucun identifiant ne quitte le serveur.

## Brancher ton API

Pour chaque action de l'app, la page de configuration demande une méthode et un chemin, relatifs à l'URL de base. Les valeurs par défaut :

| Action                      | Par défaut                                 | Obligatoire |
| --------------------------- | ------------------------------------------ | ----------- |
| Lister les mouvements       | `GET /spendings?account={account}`         | oui         |
| Ajouter un mouvement        | `POST /spendings`                          | oui         |
| Lire les soldes             | `GET /spendings/balance?account={account}` | oui         |
| Lister les catégories       | `GET /categories`                          | oui         |
| Pointer un mouvement        | `PATCH /spendings`                         | non         |
| Lister les automatisations  | `GET /automatisations`                     | non         |
| Activer une automatisation  | `PATCH /automatisations`                   | non         |

Implémente-les avec la technologie de ton choix, aux chemins que tu veux. Avec n8n, un webhook par route suffit.

📘 **Tous les formats de requêtes et de réponses sont décrits dans [docs/connecter-mon-api.md](docs/connecter-mon-api.md).**

## Stack

- **UI** : React 18, TypeScript, Tailwind CSS 4
- **Routing & données** : React Router 6, TanStack Query 5
- **Build** : Vite 5
- **Production** : petit serveur Node 22 sans dépendance (`server/`) dans une image Docker multi-étapes
- **CI** : GitHub Actions, publication sur GitHub Container Registry

## Développement local

Prérequis : Node.js 22+.

```powershell
npm install
Copy-Item .env.example .env
```

Renseigne le `.env` :

```
OSEILLE_API_BASE_URL=https://<ton-api>/<chemin-de-base>
# Selon l'authentification de ton API, l'un ou l'autre :
OSEILLE_API_AUTH=<base64 de "utilisateur:mot_de_passe">
# OSEILLE_API_KEY=<ta clé>
```

Puis :

```powershell
npm run dev
```

Ces variables sont lues côté serveur (Vite en développement) et ne sont jamais incluses dans le bundle. La configuration enregistrée depuis l'app est écrite dans `data/config.json` (ignoré par git).

| Commande            | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Serveur de développement                     |
| `npm run build`     | Vérification des types + build de production |
| `npm run preview`   | Prévisualisation du build                    |
| `npm run typecheck` | Vérification TypeScript seule                |

### Structure du projet

```
src/
├── api/            Catalogue des endpoints, configuration enregistrée (apiConfig.ts), données de démo (mock.ts)
│   └── http/       Appels à l'API configurée (spendings, balance, catégories, automatisations)
├── components/     Composants UI (Button, Card, Modal, ResponsiveDialog…) et formulaire de dépense
├── hooks/          useMediaQuery, useDismiss, usePresence
├── pages/          Welcome, Setup, Home, Accounts, Automations, Settings
└── context/        Comptes, dépenses, état du serveur
server/             Serveur de production : fichiers statiques, configuration (/oseille-config) et relais /api
```

## Roadmap

- [x] Solde et mouvements du compte principal et de l'épargne
- [x] Ajout d'une dépense / d'un revenu (mobile + desktop)
- [x] Catégories et automatisations depuis le backend
- [x] Image Docker publiée automatiquement
- [x] Écran de configuration pour connecter son propre backend (et mode démo)
- [x] Pointage, date et catégorie enregistrés dans le backend
- [x] Ajout d'un mouvement sur le compte principal ou l'épargne
- [ ] Modification d'un mouvement

👉 Le détail, les idées et la façon de participer sont dans la [roadmap complète](docs/roadmap.md).

## Contribuer

Les contributions sont les bienvenues : bug, idée, amélioration, traduction.

1. Ouvre une [issue](https://github.com/TheoRondoux/oseille-app/issues) pour discuter de ce que tu veux changer (surtout pour une grosse fonctionnalité).
2. Fork le dépôt et crée une branche : `git checkout -b feat/ma-fonctionnalite`.
3. Lance `npm run typecheck` et `npm run build` avant de pousser : les deux doivent passer.
4. Ouvre une pull request vers `main`, avec une description claire de ce qui change et pourquoi.

Les messages de commit suivent la convention [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `ci:`…).

## Sécurité

Ne commite jamais de `.env` ni d'identifiants. Si tu découvres une faille, ne l'ouvre pas en issue publique : contacte directement le mainteneur via son profil [GitHub](https://github.com/TheoRondoux).

## Release

Publier une release GitHub construit et pousse l'image `ghcr.io/theorondoux/oseille-app` avec les tags `X.Y.Z`, `X.Y` et `latest` (voir [`docker-publish.yml`](.github/workflows/docker-publish.yml)).

Seul le mainteneur publie les releases. Une fois ta pull request fusionnée, ta modification sera disponible dans l'image Docker à la prochaine release.

## Licence

Distribué sous licence [MIT](LICENSE).

---

<div align="center">

Fait avec 🍋 par [Théo Rondoux](https://github.com/TheoRondoux)

</div>
