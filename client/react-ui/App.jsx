import { useState, useEffect } from 'react';
import socket from './socket';
import Home from './pages/Home';
import CreateRoom from './pages/CreateRoom';
import JoinRoom from './pages/JoinRoom';
import GameWrapper from './pages/GameWrapper';
import GameStats from './pages/GameStats';
import Admin from './pages/Admin';

/**
 * Composant racine.
 * Gère la navigation et l'état global via un simple switch de pages.
 * Écoute les événements socket globaux (erreurs, déconnexion adversaire).
 */
export default function App() {
  const [page, setPage] = useState('home');           // page courante
  const [playerName, setPlayerName] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [statsData, setStatsData] = useState(null);   // données fin de partie

  useEffect(() => {
    // Recevoir les stats de fin de partie (depuis Phaser via window.onGameEnd)
    window.onGameEnd = (stats) => {
      setStatsData(stats);
      setPage('stats');
    };

    // Gérer la déconnexion de l'adversaire pendant le jeu
    socket.on('player-left', ({ playerName: leftPlayer }) => {
      if (page === 'game') {
        alert(`${leftPlayer} a quitté la partie.`);
      }
    });

    // Erreurs serveur
    socket.on('error', ({ message }) => {
      alert(`Erreur : ${message}`);
    });

    return () => {
      socket.off('player-left');
      socket.off('error');
    };
  }, [page]);

  // Callbacks pour naviguer entre les pages
  const goTo = (target) => setPage(target);

  const handleGameReady = ({ name, code }) => {
    setPlayerName(name);
    setRoomCode(code);
    setPage('game');
  };

  return (
    <div style={styles.container}>
      {page === 'home' && (
        <Home onNavigate={goTo} />
      )}
      {page === 'create' && (
        <CreateRoom onGameReady={handleGameReady} onBack={() => goTo('home')} />
      )}
      {page === 'join' && (
        <JoinRoom onGameReady={handleGameReady} onBack={() => goTo('home')} />
      )}
      {page === 'game' && (
        <GameWrapper playerName={playerName} roomCode={roomCode} />
      )}
      {page === 'stats' && (
        <GameStats stats={statsData} onPlayAgain={() => goTo('home')} />
      )}
      {page === 'admin' && (
        <Admin onBack={() => goTo('home')} />
      )}
    </div>
  );
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px'
  }
};
