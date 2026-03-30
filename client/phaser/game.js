import Phaser from 'phaser';
import GameScene from './scenes/GameScene';

let gameInstance = null;

/**
 * Crée et monte l'instance Phaser dans le conteneur DOM fourni.
 * @param {HTMLElement} container
 */
export function createGame(container) {
  if (gameInstance) {
    gameInstance.destroy(true);
  }

  gameInstance = new Phaser.Game({
    type: Phaser.AUTO,
    width: 900,
    height: 600,
    backgroundColor: '#1a1a2e',
    parent: container,
    scene: [GameScene],
    scale: {
      mode: Phaser.Scale.FIT,
      autoCenter: Phaser.Scale.CENTER_BOTH
    },
    // Nécessaire pour this.add.dom() (champs de saisie HTML dans Phaser)
    dom: { createContainer: true },
    // Désactiver le son et la physique (non nécessaires pour ce jeu)
    audio: { noAudio: true }
  });

  return gameInstance;
}

/**
 * Détruit l'instance Phaser courante.
 */
export function destroyGame() {
  if (gameInstance) {
    gameInstance.destroy(true);
    gameInstance = null;
  }
}
