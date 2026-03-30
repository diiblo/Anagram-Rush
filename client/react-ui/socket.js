/**
 * Singleton Socket.IO client.
 * Importé par tous les composants React qui ont besoin du socket.
 * En développement, Webpack proxifie /socket.io vers localhost:3001.
 */
import { io } from 'socket.io-client';

const socket = io(window.location.origin, {
  autoConnect: true,
  reconnectionAttempts: 5,
  reconnectionDelay: 1000
});

export default socket;
