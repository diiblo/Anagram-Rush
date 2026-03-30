/**
 * Utilitaires partagés entre le client et le serveur.
 * Ces fonctions sont importées côté client via Webpack
 * et dupliquées côté serveur (Node.js ne supporte pas les imports ES modules ici).
 */

/**
 * Normalise un mot : minuscules + suppression des accents.
 * @param {string} word
 * @returns {string}
 */
function normalizeWord(word) {
  return word
    .toLowerCase()
    .normalize('NFD')                    // décompose les caractères accentués
    .replace(/[\u0300-\u036f]/g, '');    // supprime les diacritiques
}

/**
 * Vérifie qu'un mot peut être formé à partir d'un tirage de lettres.
 * Chaque lettre du mot doit être disponible dans le tirage (sans répétition).
 * @param {string} word - mot normalisé
 * @param {string[]} letters - tirage de lettres (ex: ['A','R','B','R','E','...'])
 * @returns {boolean}
 */
function canFormWord(word, letters) {
  const normalized = normalizeWord(word);
  // Copie du tirage pour décompter les lettres
  const available = letters.map(l => l.toLowerCase());

  for (const char of normalized) {
    const index = available.indexOf(char);
    if (index === -1) return false;
    available.splice(index, 1); // on consomme la lettre
  }
  return true;
}

/**
 * Calcule le score d'un mot.
 * 1 point par lettre + 2 points bonus si le mot fait 7 lettres ou plus.
 * @param {string} word - mot normalisé
 * @param {number} bonusThreshold - seuil pour le bonus (défaut: 7)
 * @param {number} bonusPoints - points bonus (défaut: 2)
 * @returns {number}
 */
function calculateScore(word, bonusThreshold = 7, bonusPoints = 2) {
  const base = word.length;
  const bonus = word.length >= bonusThreshold ? bonusPoints : 0;
  return base + bonus;
}

// Export ES module (usage client Webpack)
export { normalizeWord, canFormWord, calculateScore };
