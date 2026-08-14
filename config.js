// ============================================
// config.js — Keywords, pesos e configurações
// ============================================

/**
 * Sistema de pontuação por peso.
 * Cada keyword tem um peso numérico. A soma dos pesos das keywords
 * encontradas na mensagem deve ultrapassar o THRESHOLD para disparar alerta.
 *
 * Isso evita falsos positivos: uma mensagem com apenas "comp" (peso 2)
 * não dispara, mas "comp valorant" (2 + 10 = 12) sim.
 */

const KEYWORDS = {
  // ── Nome do jogo (peso 10) ──────────────────────────────────
  // Match direto = quase certeza de ser sobre Valorant
  'valorant':   10,
  'vava':       10,
  'valzinho':   10,
  'valo':       10,
  'valorantzin': 10,

  // ── Agentes (peso 5) ───────────────────────────────────────
  'jett':       5,
  'reyna':      5,
  'sage':       5,
  'omen':       5,
  'phoenix':    5,
  'killjoy':    5,
  'viper':      5,
  'sova':       5,
  'breach':     5,
  'raze':       5,
  'cypher':     5,
  'brimstone':  5,
  'astra':      5,
  'yoru':       5,
  'neon':       5,
  'fade':       5,
  'harbor':     5,
  'gekko':      5,
  'deadlock':   5,
  'iso':        5,
  'clove':      5,
  'vyse':       5,
  'tejo':       5,
  'waylay':     5,
  'skye':       5,
  'kayo':       5,
  'chamber':    5,

  // ── Mecânicas de jogo (peso 4) ─────────────────────────────
  'spike':      4,
  'ulti':       4,
  'ult':        4,
  'eco':        4,
  'thrifty':    4,
  'ace':        4,
  'clutch':     4,
  'plant':      4,
  'defuse':     4,
  'rotate':     4,
  'full buy':   4,
  'force buy':  4,
  'save round': 4,
  'pistol round': 4,
  'anti eco':   4,
  'retake':     4,
  'lurk':       4,
  'entry':      4,
  'wallbang':   4,
  'odin':       4,
  'vandal':     4,
  'phantom':    4,
  'operator':   4,
  'spectre':    4,
  'sheriff':    4,
  'marshal':    4,
  'guardian':   4,
  'bulldog':    4,
  'stinger':    4,
  'judge':      4,
  'bucky':      4,
  'ghost':      4,
  'frenzy':     4,
  'classic':    3,
  'shorty':     4,
  'ares':       4,

  // ── Mapas (peso 4) ─────────────────────────────────────────
  'bind':       4,
  'haven':      4,
  'split':      4,
  'ascent':     4,
  'icebox':     4,
  'breeze':     4,
  'fracture':   4,
  'pearl':      4,
  'lotus':      4,
  'sunset':     4,
  'abyss':      4,

  // ── Ranks (peso 3) ─────────────────────────────────────────
  'radiante':   3,
  'radiant':    3,
  'imortal':    3,
  'immortal':   3,
  'diamante':   3,
  'diamond':    3,
  'platina':    3,
  'platinum':   3,
  'ascendente': 3,
  'ascendant':  3,
  'ouro':       3,
  'gold':       3,
  'prata':      3,
  'silver':     3,
  'bronze':     3,
  'ferro':      3,
  'iron':       3,

  // ── Termos genéricos (peso 2) ──────────────────────────────
  // Sozinhos não disparam, mas ajudam no contexto
  'comp':       2,
  'ranked':     2,
  'rank':       2,
  'elo':        2,
  'mmr':        2,
  'deathmatch': 2,
  'unrated':    2,
  'competitivo': 2,
  'ranqueada':  2,
  'ranqueado':  2,
};

/**
 * Pontuação mínima para disparar alerta.
 * Calibrado para exigir pelo menos:
 * - 1 keyword direta (10), ou
 * - 1 agente + 1 mecânica (5+4=9 ≥ 6), ou
 * - 2 agentes (5+5=10 ≥ 6), ou
 * - 1 agente + 1 rank (5+3=8 ≥ 6)
 * Mas NÃO dispara com keywords genéricas sozinhas.
 */
const SCORE_THRESHOLD = 6;

/**
 * Cooldown em milissegundos entre alertas do mesmo canal.
 * 10 minutos = 600.000ms
 */
const COOLDOWN_MS = 10 * 60 * 1000;

/**
 * Tamanho máximo do conteúdo da mensagem exibido no embed (em caracteres).
 */
const MAX_CONTENT_LENGTH = 1024;

module.exports = {
  KEYWORDS,
  SCORE_THRESHOLD,
  COOLDOWN_MS,
  MAX_CONTENT_LENGTH,
};
