// ============================================
// filter.js — Motor de análise de relevância
// ============================================

const { KEYWORDS, SCORE_THRESHOLD } = require('./config');

/**
 * Remove acentos e normaliza o texto para matching.
 * "Radiante" → "radiante", "ação" → "acao"
 */
function normalize(text) {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove combining diacritical marks
    .replace(/[^\w\s]/g, ' ')        // pontuação → espaço
    .replace(/\s+/g, ' ')            // múltiplos espaços → um
    .trim();
}

/**
 * Analisa uma mensagem e retorna se é relevante para Valorant.
 *
 * @param {string} content - Conteúdo da mensagem
 * @returns {{
 *   isRelevant: boolean,
 *   score: number,
 *   matchedKeywords: string[],
 *   details: Array<{keyword: string, weight: number}>
 * }}
 */
function analyzeMessage(content) {
  if (!content || content.trim().length === 0) {
    return { isRelevant: false, score: 0, matchedKeywords: [], details: [] };
  }

  const normalized = normalize(content);
  const words = normalized.split(' ');

  let score = 0;
  const matchedKeywords = [];
  const details = [];
  const alreadyMatched = new Set();

  // Ordena keywords por tamanho (desc) para priorizar multi-word matches
  const sortedKeywords = Object.entries(KEYWORDS).sort(
    ([a], [b]) => b.length - a.length
  );

  for (const [keyword, weight] of sortedKeywords) {
    if (alreadyMatched.has(keyword)) continue;

    const normalizedKeyword = normalize(keyword);
    const keywordParts = normalizedKeyword.split(' ');

    let found = false;

    if (keywordParts.length > 1) {
      // Multi-word keywords: busca a frase exata no texto normalizado
      if (normalized.includes(normalizedKeyword)) {
        found = true;
      }
    } else {
      // Single-word: usa word boundary para evitar match parcial
      // Ex: "sage" não deve matchear em "message" → mas "sage" sozinha sim
      //
      // Para keywords curtas (≤3 chars), exige match exato de palavra
      // Para keywords longas (>3 chars), aceita match se é uma palavra completa
      if (normalizedKeyword.length <= 3) {
        // Match exato: a keyword deve ser uma palavra inteira
        found = words.includes(normalizedKeyword);
      } else {
        // Word boundary match via regex
        const regex = new RegExp(`\\b${escapeRegex(normalizedKeyword)}\\b`);
        found = regex.test(normalized);
      }
    }

    if (found) {
      alreadyMatched.add(keyword);
      score += weight;
      matchedKeywords.push(keyword);
      details.push({ keyword, weight });
    }
  }

  return {
    isRelevant: score >= SCORE_THRESHOLD,
    score,
    matchedKeywords,
    details,
  };
}

/**
 * Escapa caracteres especiais de regex.
 */
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

module.exports = { analyzeMessage, normalize };
