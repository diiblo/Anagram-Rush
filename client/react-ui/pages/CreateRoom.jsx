import { useState, useEffect } from 'react';
import socket from '../socket';

/**
 * Page de création de room.
 * Étapes : saisir son nom → recevoir le code → attendre le 2e joueur.
 */
export default function CreateRoom({ onGameReady, onBack }) {
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState(null);
  const [waiting, setWaiting] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    // Confirmation que la room est créée
    socket.on('room-created', ({ roomCode: code }) => {
      setRoomCode(code);
      setWaiting(true);
      setStatus('En attente d\'un adversaire...');
    });

    // Un 2e joueur vient de rejoindre → la partie va démarrer
    socket.on('player-joined', ({ playerName: opponentName }) => {
      setStatus(`${opponentName} a rejoint ! Démarrage...`);
    });

    // La partie démarre (event envoyé par le serveur aux deux joueurs)
    socket.on('game-start', () => {
      onGameReady({ name, code: roomCode });
    });

    return () => {
      socket.off('room-created');
      socket.off('player-joined');
      socket.off('game-start');
    };
  }, [name, roomCode, onGameReady]);

  const handleCreate = () => {
    if (!name.trim()) return;
    socket.emit('create-room', { playerName: name.trim() });
  };

  return (
    <div style={styles.wrapper}>
      <button style={styles.back} onClick={onBack}>← Retour</button>
      <h2 style={styles.title}>Créer une partie</h2>

      {!roomCode ? (
        <div style={styles.form}>
          <input
            style={styles.input}
            type="text"
            placeholder="Votre pseudo"
            value={name}
            maxLength={20}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleCreate()}
            autoFocus
          />
          <button style={styles.btn} onClick={handleCreate} disabled={!name.trim()}>
            Créer la room
          </button>
        </div>
      ) : (
        <div style={styles.waitBox}>
          <p style={styles.codeLabel}>Code de la room :</p>
          <div style={styles.code}>{roomCode}</div>
          <p style={styles.hint}>Partagez ce code avec votre adversaire.</p>
          <p style={styles.status}>{status}</p>
          <div style={styles.spinner} />
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { textAlign: 'center', maxWidth: '420px', width: '100%' },
  back: { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', marginBottom: '20px', fontSize: '0.9rem' },
  title: { fontSize: '1.8rem', color: '#e94560', marginBottom: '28px' },
  form: { display: 'flex', flexDirection: 'column', gap: '14px' },
  input: {
    padding: '12px 16px', fontSize: '1rem', borderRadius: '8px',
    border: '2px solid #0f3460', backgroundColor: '#16213e',
    color: '#eee', outline: 'none'
  },
  btn: {
    padding: '12px', fontSize: '1rem', backgroundColor: '#e94560',
    color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  },
  waitBox: { backgroundColor: '#0f3460', borderRadius: '12px', padding: '30px' },
  codeLabel: { color: '#aaa', marginBottom: '8px' },
  code: {
    fontSize: '2.8rem', fontWeight: 'bold', color: '#e94560',
    letterSpacing: '12px', marginBottom: '16px'
  },
  hint: { color: '#aaa', marginBottom: '16px', fontSize: '0.9rem' },
  status: { color: '#4caf50', marginBottom: '16px' },
  spinner: {
    width: '32px', height: '32px', border: '3px solid #e94560',
    borderTopColor: 'transparent', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite', margin: '0 auto'
  }
};
