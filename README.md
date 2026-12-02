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
| 🔒 **Zéro secret côté navigateur** | Le front n'appelle jamais ton API directement : un proxy ajoute les identifiants côté serveur. Rien de sensible dans le code envoyé au client. |
| 🐳 **Déploiement en une commande** | Une image Docker prête à l'emploi, publiée automatiquement à chaque release. |
| 🧩 **100 % à toi** | Tes données restent là où tu les mets. Tu choisis le backend : n8n, serveur maison, serverless… |

## Démarrage rapide (Docker)

```powershell
docker run -d -p 8080:80 `
  -e OSEILLE_N8N_URL=https://<ton-api>/<chemin-de-base> `
  -e OSEILLE_N8N_AUTH=<base64 de user:password> `
  ghcr.io/theorondoux/oseille-app:latest
```

Ouvre <http://localhost:8080> : c'est prêt.

> Les variables sont passées au démarrage du conteneur et ne sont jamais écrites dans l'image.
> Pour des raisons historiques, elles gardent le préfixe `N8N` : `OSEILLE_N8N_URL` est l'URL de base de ton API (n'importe laquelle) et `OSEILLE_N8N_AUTH` l'identifiant `user:password` encodé en base64, envoyé en authentification Basic.

## Comment ça marche

```
 Navigateur ──► /api/* ──► proxy (Vite en dev, nginx en prod) ──► ton API ──► tes données
                               └─ ajoute l'en-tête Authorization
```

Le navigateur parle uniquement à son propre domaine. Le proxy se charge de l'authentification vers ton API.

## Brancher ton API

Oseille attend ces routes, sous le chemin `/oseille`, relayées depuis `/api` vers l'URL de base que tu configures (par exemple `GET /api/oseille/spendings` appelle `<URL_DE_BASE>/oseille/spendings`) :

| Méthode | Route                | Rôle                                           |
| ------- | -------------------- | ---------------------------------------------- |
| `GET`   | `/spendings`         | Liste des mouvements                           |
| `POST`  | `/spendings`         | Ajout d'un mouvement (libellé, montant, type)  |
| `GET`   | `/spendings/balance` | Solde du compte principal                      |
| `GET`   | `/categories`        | Catégories disponibles                         |
| `GET`   | `/automatisations`   | Automatisations et leur dernier état           |
| `PATCH` | `/automatisations`   | Active ou désactive une automatisation         |

Implémente-les avec la technologie de ton choix. Avec n8n, un webhook par route suffit.

📘 **Tous les formats de requêtes et de réponses sont décrits dans [docs/connecter-mon-api.md](docs/connecter-mon-api.md).**

## Stack

- **UI** : React 18, TypeScript, Tailwind CSS 4
- **Routing & données** : React Router 6, TanStack Query 5
- **Build** : Vite 5
- **Production** : nginx dans une image Docker multi-étapes (Node 22 → nginx 1.27)
- **CI** : GitHub Actions, publication sur GitHub Container Registry

## Développement local

Prérequis : Node.js 22+.

```powershell
npm install
Copy-Item .env.example .env
```

Renseigne le `.env` :

```
OSEILLE_N8N_URL=https://<ton-api>/<chemin-de-base>
OSEILLE_N8N_AUTH=<base64 de "utilisateur:mot_de_passe">
```

Puis :

```powershell
npm run dev
```

Ces variables sont lues côté serveur par Vite (proxy `/api`) et ne sont jamais incluses dans le bundle.

| Commande            | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Serveur de développement                     |
| `npm run build`     | Vérification des types + build de production |
| `npm run preview`   | Prévisualisation du build                    |
| `npm run typecheck` | Vérification TypeScript seule                |

### Structure du projet

```
src/
├── api/n8n/        Appels à l'API (spendings, balance, catégories, automatisations)
├── components/     Composants UI (Button, Card, Modal, ResponsiveDialog…) et formulaire de dépense
├── hooks/          useMediaQuery, useDismiss, usePresence
├── pages/          Home, Accounts, Automations, Settings
└── config.ts       Configuration runtime (apiBaseUrl)
docker/             Écriture de config.js au démarrage du conteneur
nginx/              Template de configuration nginx
```

## Roadmap

- [x] Solde et mouvements du compte principal et de l'épargne
- [x] Ajout d'une dépense / d'un revenu (mobile + desktop)
- [x] Catégories et automatisations depuis le backend
- [x] Image Docker publiée automatiquement
- [ ] Écran de configuration pour connecter son propre backend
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
