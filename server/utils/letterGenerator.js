/**
 * Génération d'un tirage de lettres équilibré, pondéré par fréquence d'usage.
 * Les poids sont inspirés de la distribution Scrabble français.
 */
const letterWeights = require('../../data/letterWeights.json');
const gameConfig = require('../../data/gameConfig.json');

const VOWELS = new Set(['A', 'E', 'I', 'O', 'U', 'Y']);

/**
 * Construit une "roue pondérée" : chaque lettre apparaît N fois selon son poids.
 * @returns {string[]}
 */
function buildWeightedPool() {
  const pool = [];
  for (const [letter, weight] of Object.entries(letterWeights)) {
    for (let i = 0; i < weight; i++) {
      pool.push(letter);
    }
  }
  return pool;
}

const WEIGHTED_POOL = buildWeightedPool();

/**
 * Génère un tirage aléatoire pondéré de N lettres.
 * Garantit au moins 3 voyelles dans le tirage.
 * @param {number} count - nombre de lettres à tirer
 * @returns {string[]} - tableau de lettres en majuscules
 */
function generateLetters(count = gameConfig.letterCount) {
  const drawn = [];

  for (let i = 0; i < count; i++) {
    const randomIndex = Math.floor(Math.random() * WEIGHTED_POOL.length);
    drawn.push(WEIGHTED_POOL[randomIndex]);
  }

  // S'assurer qu'il y a au moins 3 voyelles
  const vowelCount = drawn.filter(l => VOWELS.has(l)).length;
  if (vowelCount < 3) {
    const deficit = 3 - vowelCount;
    const vowelPool = [...VOWELS];

    for (let i = 0; i < deficit; i++) {
      // Trouver une consonne à remplacer
      const consonantIndex = drawn.findIndex(l => !VOWELS.has(l));
      if (consonantIndex !== -1) {
        const randomVowel = vowelPool[Math.floor(Math.random() * vowelPool.length)];
        drawn[consonantIndex] = randomVowel;
      }
    }
  }

  return drawn;
}

module.exports = { generateLetters };
