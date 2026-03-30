/**
 * Écran de fin de partie.
 * Affiche le gagnant, les scores et les mots trouvés par chaque joueur.
 */
export default function GameStats({ stats, onPlayAgain }) {
  if (!stats) return null;

  const { winner, players } = stats;

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        {/* Résultat principal */}
        <div style={styles.result}>
          {winner
            ? <><span style={styles.crown}>👑</span><h2>{winner} gagne !</h2></>
            : <h2 style={{ color: '#aaa' }}>Égalité !</h2>
          }
        </div>

        {/* Scores côte à côte */}
        <div style={styles.scores}>
          {players.map((player, i) => (
            <div
              key={i}
              style={{
                ...styles.playerCard,
                borderColor: player.name === winner ? '#e94560' : '#0f3460'
              }}
            >
              <h3 style={styles.playerName}>{player.name}</h3>
              <div style={styles.score}>{player.score} pts</div>
              <div style={styles.wordCount}>{player.words.length} mot(s)</div>

              {player.words.length > 0 && (
                <div style={styles.wordList}>
                  {player.words.map((w, j) => (
                    <span key={j} style={styles.wordBadge}>{w}</span>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>

        <button style={styles.btn} onClick={onPlayAgain}>
          Rejouer
        </button>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    minHeight: '100vh', padding: '20px'
  },
  card: {
    backgroundColor: '#16213e', borderRadius: '16px',
    padding: '40px', maxWidth: '700px', width: '100%', textAlign: 'center'
  },
  result: { marginBottom: '32px' },
  crown: { fontSize: '2.5rem', display: 'block', marginBottom: '8px' },
  scores: { display: 'flex', gap: '20px', justifyContent: 'center', marginBottom: '32px', flexWrap: 'wrap' },
  playerCard: {
    flex: '1', minWidth: '200px', backgroundColor: '#0f3460',
    borderRadius: '12px', padding: '20px', border: '2px solid'
  },
  playerName: { fontSize: '1.1rem', marginBottom: '8px', color: '#eee' },
  score: { fontSize: '2rem', fontWeight: 'bold', color: '#e94560', marginBottom: '4px' },
  wordCount: { color: '#aaa', fontSize: '0.85rem', marginBottom: '12px' },
  wordList: { display: 'flex', flexWrap: 'wrap', gap: '6px', justifyContent: 'center' },
  wordBadge: {
    backgroundColor: '#1a1a2e', borderRadius: '4px', padding: '3px 8px',
    fontSize: '0.8rem', color: '#4caf50'
  },
  btn: {
    padding: '14px 32px', fontSize: '1rem', backgroundColor: '#e94560',
    color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold'
  }
};
