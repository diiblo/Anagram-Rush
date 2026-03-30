/**
 * Logique de partie : démarrage, timer autoritaire, soumission de mots, fin de partie.
 */
const { generateLetters } = require('../utils/letterGenerator');
const { validateWord } = require('./wordValidator');
const gameConfig = require('../../data/gameConfig.json');

/**
 * Démarre une partie dans une room.
 * Génère le tirage, lance le timer et notifie les joueurs.
 * @param {object} room
 * @param {import('socket.io').Server} io
 */
function startGame(room, io) {
  room.letters = generateLetters(gameConfig.letterCount);
  room.status = 'playing';
  room.timeLeft = gameConfig.duration;

  // Initialiser les scores à 0
  room.players.forEach(p => {
    p.score = 0;
    p.words = [];
  });

  // Notifier les deux joueurs du début de partie
  io.to(room.code).emit('game-start', {
    letters: room.letters,
    duration: gameConfig.duration
  });

  // Timer autoritaire côté serveur : tick chaque seconde
  room.timer = setInterval(() => {
    room.timeLeft -= 1;

    io.to(room.code).emit('tick', { timeLeft: room.timeLeft });

    if (room.timeLeft <= 0) {
      clearInterval(room.timer);
      room.timer = null;
      endGame(room, io);
    }
  }, 1000);
}

/**
 * Termine la partie et envoie les statistiques finales.
 * @param {object} room
 * @param {import('socket.io').Server} io
 */
function endGame(room, io) {
  room.status = 'ended';

  const [p1, p2] = room.players;

  // Déterminer le gagnant
  let winner = null;
  if (p1 && p2) {
    if (p1.score > p2.score) winner = p1.name;
    else if (p2.score > p1.score) winner = p2.name;
    // sinon égalité → winner reste null
  } else if (p1) {
    winner = p1.name; // seul joueur restant
  }

  const stats = {
    winner,
    players: room.players.map(p => ({
      name: p.name,
      score: p.score,
      words: p.words
    }))
  };

  io.to(room.code).emit('game-end', stats);
}

/**
 * Traite la soumission d'un mot par un joueur.
 * @param {import('socket.io').Socket} socket
 * @param {import('socket.io').Server} io
 * @param {string} word
 * @param {object} room
 */
function handleWordSubmit(socket, io, word, room) {
  if (room.status !== 'playing') return;

  const player = room.players.find(p => p.socketId === socket.id);
  if (!player) return;

  const result = validateWord(word, room.letters, player.words);

  if (result.valid) {
    // Mettre à jour le score et la liste de mots du joueur
    const normalizedWord = word.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    player.words.push(normalizedWord);
    player.score += result.points;

    // Confirmer au joueur
    socket.emit('word-accepted', {
      word: normalizedWord,
      points: result.points,
      totalScore: player.score
    });

    // Diffuser les scores mis à jour aux deux joueurs
    io.to(room.code).emit('score-update', {
      players: room.players.map(p => ({ name: p.name, score: p.score }))
    });
  } else {
    // Informer uniquement le joueur du rejet
    socket.emit('word-rejected', {
      word,
      reason: result.reason
    });
  }
}

module.exports = { startGame, endGame, handleWordSubmit };
