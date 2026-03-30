import Phaser from 'phaser';

/**
 * Scène principale du jeu.
 * Affiche le HUD complet et gère les interactions joueur.
 * Communique avec le serveur via window.gameSocket (partagé depuis React).
 */
export default class GameScene extends Phaser.Scene {
  constructor() {
    super({ key: 'GameScene' });
  }

  create() {
    const W = this.scale.width;
    const H = this.scale.height;

    this.socket = window.gameSocket;
    this.playerName = window.gamePlayerName || 'Joueur';
    this.roomCode = window.gameRoomCode || '????';

    // État local de la scène
    this.letters = [];
    this.myScore = 0;
    this.opponentScore = 0;
    this.opponentName = '...';
    this.myWords = [];
    this.timeLeft = 90;

    // ── Fond et décorations ───────────────────────────────────────────────

    // Bandeau du haut
    this.add.rectangle(W / 2, 30, W, 60, 0x0f3460);
    this.add.text(W / 2, 30, `ANAGRAM RUSH  —  Room : ${this.roomCode}`, {
      fontSize: '14px', color: '#aaaaaa', fontFamily: 'monospace'
    }).setOrigin(0.5);

    // Séparateur vertical central
    this.add.rectangle(W / 2, H / 2 + 30, 2, H - 60, 0x0f3460);

    // ── Score joueur (gauche) ─────────────────────────────────────────────
    this.add.text(20, 65, this.playerName, {
      fontSize: '16px', color: '#e94560', fontFamily: 'Segoe UI'
    });
    this.myScoreText = this.add.text(20, 88, '0 pt', {
      fontSize: '28px', color: '#ffffff', fontFamily: 'Segoe UI', fontStyle: 'bold'
    });

    // ── Score adversaire (droite) ─────────────────────────────────────────
    this.opponentNameText = this.add.text(W - 20, 65, '...', {
      fontSize: '16px', color: '#4caf50', fontFamily: 'Segoe UI'
    }).setOrigin(1, 0);
    this.opponentScoreText = this.add.text(W - 20, 88, '0 pt', {
      fontSize: '28px', color: '#ffffff', fontFamily: 'Segoe UI', fontStyle: 'bold'
    }).setOrigin(1, 0);

    // ── Chrono (centre) ───────────────────────────────────────────────────
    this.timerText = this.add.text(W / 2, 75, '90', {
      fontSize: '36px', color: '#e94560', fontFamily: 'monospace', fontStyle: 'bold'
    }).setOrigin(0.5);
    this.add.text(W / 2, 108, 'secondes', {
      fontSize: '11px', color: '#555', fontFamily: 'Segoe UI'
    }).setOrigin(0.5);

    // ── Zone des lettres (milieu) ─────────────────────────────────────────
    this.add.text(W / 2, 140, 'Lettres disponibles', {
      fontSize: '13px', color: '#888', fontFamily: 'Segoe UI'
    }).setOrigin(0.5);

    this.letterTiles = []; // références aux objets graphiques des tuiles

    // ── Zone de saisie (bas) ──────────────────────────────────────────────
    // On utilise un vrai élément DOM pour le champ de saisie
    const inputEl = document.createElement('input');
    inputEl.type = 'text';
    inputEl.placeholder = 'Tapez un mot...';
    inputEl.maxLength = 12;
    inputEl.style.cssText = `
      width: 280px; padding: 10px 16px; font-size: 18px;
      border: 2px solid #e94560; border-radius: 8px;
      background: #16213e; color: #fff; outline: none;
      text-transform: lowercase; font-family: monospace;
    `;
    inputEl.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.submitWord();
    });

    this.inputElement = this.add.dom(W / 2 - 80, H - 65, inputEl);
    this.inputDom = inputEl;

    // Bouton Valider
    const validateBtn = this.add.text(W / 2 + 110, H - 65, '✓ Valider', {
      fontSize: '16px', color: '#fff', backgroundColor: '#e94560',
      padding: { x: 14, y: 10 }, fontFamily: 'Segoe UI', fontStyle: 'bold'
    }).setOrigin(0.5).setInteractive({ useHandCursor: true });
    validateBtn.on('pointerdown', () => this.submitWord());
    validateBtn.on('pointerover', () => validateBtn.setStyle({ backgroundColor: '#c73652' }));
    validateBtn.on('pointerout', () => validateBtn.setStyle({ backgroundColor: '#e94560' }));

    // ── Liste des mots trouvés (partie gauche) ────────────────────────────
    this.add.text(20, 420, 'Mes mots :', {
      fontSize: '12px', color: '#888', fontFamily: 'Segoe UI'
    });
    this.wordListText = this.add.text(20, 438, '', {
      fontSize: '13px', color: '#4caf50', fontFamily: 'monospace',
      wordWrap: { width: W / 2 - 40 }
    });

    // ── Feedback temporaire (centre) ──────────────────────────────────────
    this.feedbackText = this.add.text(W / 2, H - 110, '', {
      fontSize: '15px', color: '#4caf50', fontFamily: 'Segoe UI', fontStyle: 'italic'
    }).setOrigin(0.5);

    // ── Message d'attente initial ─────────────────────────────────────────
    this.waitingText = this.add.text(W / 2, H / 2, 'En attente du tirage...', {
      fontSize: '20px', color: '#555', fontFamily: 'Segoe UI'
    }).setOrigin(0.5);

    // ── Écouter les événements Socket.IO ─────────────────────────────────
    this.registerSocketEvents();
  }

  // ── Enregistrement des événements socket ─────────────────────────────────

  registerSocketEvents() {
    this.socket.on('game-start', ({ letters, duration }) => {
      this.letters = letters;
      this.timeLeft = duration;
      this.waitingText.setVisible(false);
      this.displayLetters(letters);
    });

    this.socket.on('word-accepted', ({ word, points, totalScore }) => {
      this.myScore = totalScore;
      this.myWords.push(word);
      this.myScoreText.setText(`${totalScore} pt`);
      this.wordListText.setText(this.myWords.join('  '));
      this.showFeedback(`+${points}  "${word}"`, '#4caf50');
    });

    this.socket.on('word-rejected', ({ word, reason }) => {
      this.showFeedback(`✗ "${word}" — ${reason}`, '#e94560');
    });

    this.socket.on('score-update', ({ players }) => {
      players.forEach(p => {
        if (p.name !== this.playerName) {
          this.opponentName = p.name;
          this.opponentScore = p.score;
          this.opponentNameText.setText(p.name);
          this.opponentScoreText.setText(`${p.score} pt`);
        }
      });
    });

    this.socket.on('tick', ({ timeLeft }) => {
      this.timeLeft = timeLeft;
      this.timerText.setText(String(timeLeft));
      // Passer en rouge si moins de 10 secondes
      if (timeLeft <= 10) {
        this.timerText.setStyle({ color: '#ff0000' });
      }
    });

    this.socket.on('game-end', (stats) => {
      // Passer la main à React pour afficher l'écran de fin
      if (typeof window.onGameEnd === 'function') {
        window.onGameEnd(stats);
      }
    });

    this.socket.on('player-left', ({ playerName }) => {
      this.showFeedback(`${playerName} a quitté la partie.`, '#ff9800');
    });
  }

  // ── Affichage des tuiles de lettres ──────────────────────────────────────

  displayLetters(letters) {
    const W = this.scale.width;
    const tileSize = 52;
    const gap = 8;
    const totalWidth = letters.length * (tileSize + gap) - gap;
    const startX = (W - totalWidth) / 2;
    const y = 230;

    // Nettoyer les anciennes tuiles si présentes
    this.letterTiles.forEach(t => t.destroy());
    this.letterTiles = [];

    letters.forEach((letter, i) => {
      const x = startX + i * (tileSize + gap) + tileSize / 2;

      // Fond de la tuile
      const tile = this.add.rectangle(x, y, tileSize, tileSize, 0x0f3460, 1)
        .setStrokeStyle(2, 0xe94560);

      // Lettre
      const text = this.add.text(x, y, letter, {
        fontSize: '22px', color: '#ffffff', fontFamily: 'monospace', fontStyle: 'bold'
      }).setOrigin(0.5);

      this.letterTiles.push(tile, text);
    });
  }

  // ── Soumission d'un mot ───────────────────────────────────────────────────

  submitWord() {
    const word = this.inputDom.value.trim();
    if (!word) return;

    this.socket.emit('submit-word', { word });
    this.inputDom.value = '';
    this.inputDom.focus();
  }

  // ── Feedback visuel temporaire ────────────────────────────────────────────

  showFeedback(message, color = '#ffffff') {
    this.feedbackText.setText(message).setStyle({ color });

    // Effacer après 2 secondes
    if (this.feedbackTimer) this.feedbackTimer.remove();
    this.feedbackTimer = this.time.delayedCall(2000, () => {
      this.feedbackText.setText('');
    });
  }

  // ── Nettoyage des listeners socket à la destruction de la scène ───────────

  shutdown() {
    this.socket.off('game-start');
    this.socket.off('word-accepted');
    this.socket.off('word-rejected');
    this.socket.off('score-update');
    this.socket.off('tick');
    this.socket.off('game-end');
    this.socket.off('player-left');
  }
}
