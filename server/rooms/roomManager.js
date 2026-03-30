/**
 * Gestion des rooms multijoueur en mémoire.
 * Une room contient 2 joueurs max, un tirage de lettres et un état de partie.
 */

// Stockage en mémoire : roomCode → room object
const rooms = new Map();

/**
 * Génère un code de room unique de 4 lettres majuscules.
 * @returns {string}
 */
function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // sans I et O pour éviter la confusion
  let code;
  do {
    code = Array.from({ length: 4 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
  } while (rooms.has(code));
  return code;
}

/**
 * Crée une nouvelle room et y ajoute le créateur.
 * @param {string} playerName
 * @param {string} socketId
 * @returns {{ room: object, roomCode: string }}
 */
function createRoom(playerName, socketId) {
  const roomCode = generateRoomCode();
  const room = {
    code: roomCode,
    players: [
      { name: playerName, socketId, score: 0, words: [] }
    ],
    letters: [],
    status: 'waiting', // 'waiting' | 'playing' | 'ended'
    timer: null,
    timeLeft: 0,
    createdAt: Date.now()
  };
  rooms.set(roomCode, room);
  return { room, roomCode };
}

/**
 * Ajoute un joueur à une room existante.
 * @param {string} roomCode
 * @param {string} playerName
 * @param {string} socketId
 * @returns {{ success: boolean, room?: object, error?: string }}
 */
function joinRoom(roomCode, playerName, socketId) {
  const room = rooms.get(roomCode);

  if (!room) {
    return { success: false, error: 'Room introuvable' };
  }
  if (room.status !== 'waiting') {
    return { success: false, error: 'Partie déjà en cours ou terminée' };
  }
  if (room.players.length >= 2) {
    return { success: false, error: 'Room complète' };
  }

  room.players.push({ name: playerName, socketId, score: 0, words: [] });
  return { success: true, room };
}

/**
 * Retourne une room par son code.
 * @param {string} roomCode
 * @returns {object|undefined}
 */
function getRoom(roomCode) {
  return rooms.get(roomCode);
}

/**
 * Trouve la room d'un joueur par son socketId.
 * @param {string} socketId
 * @returns {object|undefined}
 */
function getRoomBySocketId(socketId) {
  for (const room of rooms.values()) {
    if (room.players.some(p => p.socketId === socketId)) {
      return room;
    }
  }
  return undefined;
}

/**
 * Supprime un joueur de sa room. Retourne la room modifiée ou null.
 * @param {string} socketId
 * @returns {{ room: object, playerName: string }|null}
 */
function removePlayer(socketId) {
  const room = getRoomBySocketId(socketId);
  if (!room) return null;

  const playerIndex = room.players.findIndex(p => p.socketId === socketId);
  if (playerIndex === -1) return null;

  const [player] = room.players.splice(playerIndex, 1);

  // Nettoyer le timer si actif
  if (room.timer) {
    clearInterval(room.timer);
    room.timer = null;
  }

  // Supprimer la room si elle est vide
  if (room.players.length === 0) {
    rooms.delete(room.code);
  }

  return { room, playerName: player.name };
}

/**
 * Retourne la liste des rooms en attente (pour l'admin).
 * @returns {object[]}
 */
function getOpenRooms() {
  return Array.from(rooms.values())
    .filter(r => r.status === 'waiting')
    .map(r => ({
      code: r.code,
      players: r.players.map(p => p.name),
      createdAt: r.createdAt
    }));
}

module.exports = { createRoom, joinRoom, getRoom, getRoomBySocketId, removePlayer, getOpenRooms };
