/**
 * Serveur principal Anagram Rush.
 * Express sert les fichiers statiques en production.
 * Socket.IO gère les événements temps réel.
 */
const express = require('express');
const http = require('http');
const path = require('path');
const { Server } = require('socket.io');
const cors = require('cors');

const { createRoom, joinRoom, getRoom, getRoomBySocketId, removePlayer, getOpenRooms } = require('./rooms/roomManager');
const { startGame, endGame, handleWordSubmit } = require('./game/gameLogic');

const PORT = process.env.PORT || 3001;

const app = express();
app.use(cors());
app.use(express.json());

// En production : servir le bundle Webpack depuis /dist
app.use(express.static(path.join(__dirname, '../dist')));

// Fallback SPA : toutes les routes renvoient index.html
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../dist', 'index.html'));
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*', // En développement, le client tourne sur le port 8080
    methods: ['GET', 'POST']
  }
});

// ─── Gestion des connexions Socket.IO ───────────────────────────────────────

io.on('connection', (socket) => {
  console.log(`[Socket] Connecté : ${socket.id}`);

  // ── Créer une room ──────────────────────────────────────────────────────
  socket.on('create-room', ({ playerName }) => {
    if (!playerName || playerName.trim() === '') {
      socket.emit('error', { message: 'Nom de joueur requis' });
      return;
    }

    const { room, roomCode } = createRoom(playerName.trim(), socket.id);
    socket.join(roomCode);

    console.log(`[Room] ${playerName} a créé la room ${roomCode}`);
    socket.emit('room-created', {
      roomCode,
      playerName: playerName.trim()
    });
  });

  // ── Rejoindre une room ──────────────────────────────────────────────────
  socket.on('join-room', ({ roomCode, playerName }) => {
    if (!playerName || !roomCode) {
      socket.emit('error', { message: 'Nom et code de room requis' });
      return;
    }

    const result = joinRoom(roomCode.toUpperCase(), playerName.trim(), socket.id);

    if (!result.success) {
      socket.emit('error', { message: result.error });
      return;
    }

    const room = result.room;
    socket.join(roomCode.toUpperCase());

    console.log(`[Room] ${playerName} a rejoint la room ${roomCode}`);

    // Confirmer au joueur qui rejoint
    socket.emit('room-joined', {
      roomCode: room.code,
      playerName: playerName.trim(),
      players: room.players.map(p => p.name)
    });

    // Notifier le premier joueur
    socket.to(room.code).emit('player-joined', {
      playerName: playerName.trim()
    });

    // Si 2 joueurs → démarrer la partie automatiquement
    if (room.players.length === 2) {
      console.log(`[Game] Démarrage de la partie dans la room ${room.code}`);
      startGame(room, io);
    }
  });

  // ── Soumettre un mot ────────────────────────────────────────────────────
  socket.on('submit-word', ({ word }) => {
    if (!word || word.trim() === '') return;

    const room = getRoomBySocketId(socket.id);
    if (!room) return;

    handleWordSubmit(socket, io, word.trim(), room);
  });

  // ── Demande de liste des rooms (admin) ──────────────────────────────────
  socket.on('request-rooms', () => {
    socket.emit('rooms-list', { rooms: getOpenRooms() });
  });

  // ── Déconnexion ─────────────────────────────────────────────────────────
  socket.on('disconnect', () => {
    console.log(`[Socket] Déconnecté : ${socket.id}`);

    const result = removePlayer(socket.id);
    if (!result) return;

    const { room, playerName } = result;

    // Si la partie était en cours, la terminer
    if (room.status === 'playing') {
      endGame(room, io);
    }

    // Notifier les joueurs restants
    if (room.players.length > 0) {
      io.to(room.code).emit('player-left', { playerName });
    }
  });
});

// ─── Démarrage ───────────────────────────────────────────────────────────────

server.listen(PORT, () => {
  console.log(`\n🚀 Anagram Rush — Serveur démarré sur http://localhost:${PORT}\n`);
});
