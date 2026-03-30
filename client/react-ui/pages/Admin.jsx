import { useState, useEffect } from 'react';
import socket from '../socket';

/**
 * Panneau d'administration local.
 * Affiche les rooms en attente et permet de rafraîchir la liste.
 */
export default function Admin({ onBack }) {
  const [rooms, setRooms] = useState([]);

  const fetchRooms = () => {
    socket.emit('request-rooms');
  };

  useEffect(() => {
    fetchRooms();

    socket.on('rooms-list', ({ rooms: list }) => {
      setRooms(list);
    });

    // Rafraîchissement automatique toutes les 5 secondes
    const interval = setInterval(fetchRooms, 5000);

    return () => {
      socket.off('rooms-list');
      clearInterval(interval);
    };
  }, []);

  return (
    <div style={styles.wrapper}>
      <button style={styles.back} onClick={onBack}>← Retour</button>
      <h2 style={styles.title}>Panneau Admin</h2>
      <p style={styles.subtitle}>Rooms en attente de joueur</p>

      <button style={styles.refresh} onClick={fetchRooms}>↻ Rafraîchir</button>

      {rooms.length === 0 ? (
        <p style={styles.empty}>Aucune room ouverte en ce moment.</p>
      ) : (
        <div style={styles.list}>
          {rooms.map((room) => (
            <div key={room.code} style={styles.roomCard}>
              <div style={styles.code}>{room.code}</div>
              <div style={styles.players}>
                Joueurs : {room.players.join(', ') || '—'}
              </div>
              <div style={styles.time}>
                Créée à {new Date(room.createdAt).toLocaleTimeString('fr-FR')}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { maxWidth: '500px', width: '100%' },
  back: { background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', marginBottom: '20px', fontSize: '0.9rem' },
  title: { fontSize: '1.8rem', color: '#e94560', marginBottom: '8px' },
  subtitle: { color: '#aaa', marginBottom: '20px', fontSize: '0.9rem' },
  refresh: {
    padding: '8px 16px', backgroundColor: '#0f3460', color: '#aaa',
    border: '1px solid #444', borderRadius: '6px', cursor: 'pointer', marginBottom: '20px'
  },
  empty: { color: '#555', textAlign: 'center', padding: '20px' },
  list: { display: 'flex', flexDirection: 'column', gap: '12px' },
  roomCard: {
    backgroundColor: '#0f3460', borderRadius: '10px', padding: '16px',
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    flexWrap: 'wrap', gap: '8px'
  },
  code: { fontWeight: 'bold', color: '#e94560', fontSize: '1.2rem', letterSpacing: '4px' },
  players: { color: '#ccc', fontSize: '0.9rem' },
  time: { color: '#666', fontSize: '0.8rem' }
};
