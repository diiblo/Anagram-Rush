# Anagram Rush

Jeu multijoueur d'anagrammes en temps réel. Deux joueurs rejoignent une room privée, reçoivent le même tirage de lettres et s'affrontent pendant 90 secondes.

Stack principale: `Node.js` + `Express` + `Socket.IO` + `React 18` + `Phaser 3` + `Webpack`.

## Fonctionnalités

- Création de room privée avec code à 4 lettres.
- Rejoindre une room existante.
- Démarrage automatique quand 2 joueurs sont présents.
- Chrono autoritaire côté serveur (anti-triche simple).
- Validation des mots: longueur minimale, dictionnaire, formabilité, anti-doublon.
- Score en temps réel et écran de fin de partie.
- Panneau admin local pour voir les rooms en attente.

## Démarrage rapide

### Prérequis

- `Node.js >= 16`
- `npm`

### Installation

```bash
git clone <repo-url>
cd anagram-rush
npm install
```

### Développement (recommandé)

```bash
npm run dev
```

- Frontend: `http://localhost:8080`
- Backend: `http://localhost:3001`

## Scripts npm

| Commande | Description |
|---|---|
| `npm run dev` | Lance backend + frontend en parallèle |
| `npm run server` | Lance uniquement le serveur (`nodemon server/index.js`) |
| `npm run client` | Lance uniquement Webpack Dev Server |
| `npm run build` | Build frontend de production dans `dist/` |
| `npm start` | Lance le serveur Node en mode production |

## Configuration

Le projet lit sa configuration dans le dossier `data/`:

- `data/gameConfig.json`: durée de partie, taille du tirage, bonus.
- `data/dictionary.json`: dictionnaire embarqué (830 entrées actuellement).
- `data/letterWeights.json`: distribution pondérée des lettres.

Variable d'environnement:

- `PORT` (optionnel): port du serveur backend (défaut `3001`).

## Règles de jeu

1. Joueur A crée une room.
2. Joueur B rejoint avec le code.
3. Les deux reçoivent 10 lettres identiques.
4. Pendant 90 secondes, chacun soumet ses mots.
5. Score: `1 point / lettre`, bonus `+2` si mot de 7 lettres ou plus.
6. Le meilleur score gagne (égalité possible).

Contraintes de validation:

- Longueur minimale: 3 lettres.
- Le mot doit exister dans le dictionnaire.
- Le mot doit être formable avec le tirage.
- Un même joueur ne peut pas soumettre 2 fois le même mot.

## Protocole Socket.IO

### Client -> Serveur

| Event | Payload |
|---|---|
| `create-room` | `{ playerName }` |
| `join-room` | `{ roomCode, playerName }` |
| `submit-word` | `{ word }` |
| `request-rooms` | aucun |

### Serveur -> Client

| Event | Payload |
|---|---|
| `room-created` | `{ roomCode, playerName }` |
| `room-joined` | `{ roomCode, playerName, players }` |
| `player-joined` | `{ playerName }` |
| `game-start` | `{ letters, duration }` |
| `word-accepted` | `{ word, points, totalScore }` |
| `word-rejected` | `{ word, reason }` |
| `score-update` | `{ players: [{ name, score }] }` |
| `tick` | `{ timeLeft }` |
| `game-end` | `{ winner, players }` |
| `rooms-list` | `{ rooms }` |
| `player-left` | `{ playerName }` |
| `error` | `{ message }` |

## Architecture du projet

```text
.
├── client/                  # Frontend React + Phaser
│   ├── react-ui/            # Pages React + navigation
│   ├── phaser/              # Scène de jeu Phaser
│   └── shared/              # Utils partagés côté client
├── server/                  # Backend Express + Socket.IO
│   ├── game/                # Logique de partie et validation
│   ├── rooms/               # Gestion des rooms en mémoire
│   └── utils/               # Génération des lettres
├── data/                    # Dictionnaire + config gameplay
├── dist/                    # Build frontend (généré)
└── webpack.config.js        # Tooling frontend
```

Note: le dossier `src/` et `vite.config.js` sont présents mais non utilisés par les scripts actuels (build basé sur Webpack).

## Limites actuelles

- Les rooms sont stockées en mémoire (pas de persistance).
- Pas d'authentification ni de protection anti-abus avancée.
- Rooms limitées à 2 joueurs.
- Dictionnaire embarqué réduit (orienté démonstration).
- Aucun script de test automatisé n'est encore défini dans `package.json`.

## Pistes d'amélioration

- Intégrer un dictionnaire FR complet (ODS/Lexique).
- Ajouter persistance (Redis, PostgreSQL, SQLite).
- Ajouter mode spectateur et matchmaking.
- Ajouter replay/statistiques historiques.
- Déployer sur Render, Railway ou Fly.io.

## Contribution

1. Fork du dépôt.
2. Création d'une branche feature.
3. Commit + Pull Request avec description claire.

## Licence

Aucune licence n'est définie pour le moment.
