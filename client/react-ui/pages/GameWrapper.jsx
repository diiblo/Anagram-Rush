import { useEffect, useRef } from 'react';
import socket from '../socket';
import { createGame, destroyGame } from '../../phaser/game';

/**
 * Composant React qui monte le canvas Phaser dans le DOM.
 * Partage le socket et les données de partie via window pour Phaser.
 */
export default function GameWrapper({ playerName, roomCode }) {
  const containerRef = useRef(null);

  useEffect(() => {
    // Partager le socket et les infos joueur avec la scène Phaser
    window.gameSocket = socket;
    window.gamePlayerName = playerName;
    window.gameRoomCode = roomCode;

    // Callback appelé par Phaser quand la partie se termine
    // → App.jsx l'intercepte pour naviguer vers la page stats
    // (window.onGameEnd est défini dans App.jsx)

    // Monter le jeu Phaser dans le conteneur
    if (containerRef.current) {
      createGame(containerRef.current);
    }

    // Nettoyage : détruire Phaser quand le composant est démonté
    return () => {
      destroyGame();
      delete window.gameSocket;
      delete window.gamePlayerName;
      delete window.gameRoomCode;
    };
  }, [playerName, roomCode]);

  return (
    <div
      ref={containerRef}
      id="phaser-container"
      style={{ width: '100%', maxWidth: '900px', margin: '0 auto' }}
    />
  );
}
