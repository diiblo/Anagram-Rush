/**
 * Page d'accueil : accès aux trois modes principaux.
 */
export default function Home({ onNavigate }) {
  return (
    <div style={styles.wrapper}>
      <h1 style={styles.title}>⚡ Anagram Rush</h1>
      <p style={styles.subtitle}>Duel de mots en temps réel</p>

      <div style={styles.buttons}>
        <button style={styles.btnPrimary} onClick={() => onNavigate('create')}>
          Créer une partie
        </button>
        <button style={styles.btnSecondary} onClick={() => onNavigate('join')}>
          Rejoindre une partie
        </button>
        <button style={styles.btnGhost} onClick={() => onNavigate('admin')}>
          Panneau Admin
        </button>
      </div>

      <div style={styles.rules}>
        <h3>Comment jouer ?</h3>
        <ul>
          <li>Deux joueurs reçoivent le même tirage de lettres.</li>
          <li>Formez un maximum de mots valides en 90 secondes.</li>
          <li>Un mot vaut autant de points que ses lettres (+2 bonus si ≥ 7 lettres).</li>
          <li>Le joueur avec le plus de points gagne !</li>
        </ul>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    textAlign: 'center',
    maxWidth: '480px',
    width: '100%'
  },
  title: {
    fontSize: '3rem',
    color: '#e94560',
    marginBottom: '8px',
    letterSpacing: '2px'
  },
  subtitle: {
    color: '#aaa',
    marginBottom: '40px',
    fontSize: '1.1rem'
  },
  buttons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '14px',
    marginBottom: '40px'
  },
  btnPrimary: {
    padding: '14px 24px',
    fontSize: '1rem',
    backgroundColor: '#e94560',
    color: '#fff',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'opacity 0.2s'
  },
  btnSecondary: {
    padding: '14px 24px',
    fontSize: '1rem',
    backgroundColor: '#0f3460',
    color: '#fff',
    border: '2px solid #e94560',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  btnGhost: {
    padding: '10px 24px',
    fontSize: '0.9rem',
    backgroundColor: 'transparent',
    color: '#aaa',
    border: '1px solid #444',
    borderRadius: '8px',
    cursor: 'pointer'
  },
  rules: {
    backgroundColor: '#0f3460',
    borderRadius: '12px',
    padding: '20px',
    textAlign: 'left',
    lineHeight: '1.8',
    fontSize: '0.9rem',
    color: '#ccc'
  }
};
