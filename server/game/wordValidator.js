/**
 * Validation d'un mot soumis par un joueur.
 * Vérifie : longueur, présence dans le dictionnaire, formabilité depuis le tirage, doublons.
 */
const dictionary = require('../../data/dictionary.json');
const gameConfig = require('../../data/gameConfig.json');

// Normalisation identique au client (pas d'import ES module côté serveur)
function normalizeWord(word) {
  return word
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

// Vérifie si le mot peut être formé avec les lettres disponibles
function canFormWord(word, letters) {
  const available = letters.map(l => l.toLowerCase());
  for (const char of word) {
    const index = available.indexOf(char);
    if (index === -1) return false;
    available.splice(index, 1);
  }
  return true;
}

// Calcul du score (1 pt/lettre + bonus si >= bonusThreshold)
function calculateScore(word) {
  const base = word.length;
  const bonus = word.length >= gameConfig.bonusThreshold ? gameConfig.bonusPoints : 0;
  return base + bonus;
}

// Set pour des recherches O(1) dans le dictionnaire
const dictionarySet = new Set(dictionary.map(w => normalizeWord(w)));

/**
 * Valide un mot soumis par un joueur.
 * @param {string} rawWord - mot brut soumis par le joueur
 * @param {string[]} letters - tirage courant (lettres en majuscules)
 * @param {string[]} usedWords - mots déjà validés par CE joueur
 * @returns {{ valid: boolean, reason: string, points: number }}
 */
function validateWord(rawWord, letters, usedWords) {
  const word = normalizeWord(rawWord);

  // Trop court
  if (word.length < gameConfig.minWordLength) {
    return { valid: false, reason: `Mot trop court (minimum ${gameConfig.minWordLength} lettres)`, points: 0 };
  }

  // Doublon pour ce joueur
  if (usedWords.includes(word)) {
    return { valid: false, reason: 'Mot déjà soumis', points: 0 };
  }

  // Absent du dictionnaire
  if (!dictionarySet.has(word)) {
    return { valid: false, reason: 'Mot inconnu', points: 0 };
  }

  // Non formable avec le tirage
  if (!canFormWord(word, letters)) {
    return { valid: false, reason: 'Impossible avec ce tirage', points: 0 };
  }

  const points = calculateScore(word);
  return { valid: true, reason: 'OK', points };
}

module.exports = { validateWord, normalizeWord };
