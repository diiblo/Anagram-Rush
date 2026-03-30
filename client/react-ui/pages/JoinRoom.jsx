import { useState, useEffect } from 'react';
import socket from '../socket';

/**
 * Page pour rejoindre une room existante via son code.
 */
export default function JoinRoom({ onGameReady, onBack }) {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [waiting, setWaiting] = useState(false);
  const [status, setStatus] = useState('');

  useEffect(() => {
    // Confirmation que le joueur a bien rejoint
    socket.on('room-joined', ({ roomCode, players }) => {
      setWaiting(true);
      setStatus(`Room ${roomCode} rejointe. Joueurs : ${players.join(', ')}`);
    });

    // La partie démarre
    socket.on('game-start', () => {
      onGameReady({ name, code: code.toUpperCase() });
    });

    return () => {
      socket.off('room-joined');
      socket.off('game-start');
    };
  }, [name, code, onGameReady]);

  const handleJoin = () => {
    if (!name.trim() || !code.trim()) return;
    socket.emit('join-room', { playerName: name.trim(), roomCode: code.trim().toUpperCase() });
  };

  return (
    <div style={styles.wrapper}>
      <button style={styles.back} onClick={onBack}>← Retour</button>
      <h2 style={styles.title}>Rejoindre une partie</h2>

      {!waiting ? (
        <div style={styles.form}>
          <input
            style={styles.input}
            type="text"
            placeholder="Votre pseudo"
            value={name}
            maxLength={20}
            onChange={e => setName(e.target.value)}
            autoFocus
          />
          <input
            style={{ ...styles.input, textTransform: 'uppercase', letterSpacing: '6px', textAlign: 'center' }}
            type="text"
            placeholder="CODE"
            value={code}
            maxLength={4}
            onChange={e => setCode(e.target.value.toUpperCase())}
            onKeyDown={e => e.key === 'Enter' && handleJoin()}
          />
          <button
            style={styles.btn}
            onClick={handleJoin}
            disabled={!name.trim() || code.length !== 4}
          >
            Rejoindre
          </button>
        </div>
      ) : (
        <div style={styles.waitBox}>
          <p style={styles.status}>{status}</p>
          <p style={styles.hint}>La partie démarre quand les 2 joueurs sont prêts...</p>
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
  status: { color: '#4caf50', marginBottom: '12px' },
  hint: { color: '#aaa', marginBottom: '16px', fontSize: '0.9rem' },
  spinner: {
    width: '32px', height: '32px', border: '3px solid #e94560',
    borderTopColor: 'transparent', borderRadius: '50%',
    animation: 'spin 0.8s linear infinite', margin: '0 auto'
  }
};
