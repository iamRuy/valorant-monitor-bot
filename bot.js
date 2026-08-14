// ============================================
// bot.js — Entry point do Valorant Monitor Bot
// ============================================

require('dotenv').config();

const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  Events,
  ChannelType,
} = require('discord.js');

const { analyzeMessage } = require('./filter');
const { COOLDOWN_MS, MAX_CONTENT_LENGTH } = require('./config');

// ── Validação de variáveis de ambiente ───────────────────────
const DISCORD_TOKEN = process.env.DISCORD_TOKEN;
const OWNER_ID = process.env.OWNER_ID;

if (!DISCORD_TOKEN || DISCORD_TOKEN === 'SEU_TOKEN_AQUI') {
  console.error('❌ DISCORD_TOKEN não configurado. Edite o arquivo .env');
  process.exit(1);
}

if (!OWNER_ID || OWNER_ID === 'SEU_ID_AQUI') {
  console.error('❌ OWNER_ID não configurado. Edite o arquivo .env');
  process.exit(1);
}

// ── Inicialização do Client ──────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

// ── Cooldown tracker (Map: channelId → timestamp) ────────────
const cooldowns = new Map();

/**
 * Verifica se um canal está em cooldown.
 * @param {string} channelId
 * @returns {boolean}
 */
function isOnCooldown(channelId) {
  const lastAlert = cooldowns.get(channelId);
  if (!lastAlert) return false;
  return Date.now() - lastAlert < COOLDOWN_MS;
}

/**
 * Registra o timestamp do último alerta para um canal.
 * @param {string} channelId
 */
function setCooldown(channelId) {
  cooldowns.set(channelId, Date.now());
}

/**
 * Retorna o tempo restante de cooldown formatado.
 * @param {string} channelId
 * @returns {string}
 */
function getCooldownRemaining(channelId) {
  const lastAlert = cooldowns.get(channelId);
  if (!lastAlert) return '0s';
  const remaining = COOLDOWN_MS - (Date.now() - lastAlert);
  if (remaining <= 0) return '0s';
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);
  return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
}

/**
 * Gera o link direto para uma mensagem no Discord.
 * @param {import('discord.js').Message} message
 * @returns {string}
 */
function getMessageLink(message) {
  return `https://discord.com/channels/${message.guild.id}/${message.channel.id}/${message.id}`;
}

/**
 * Trunca texto se necessário e adiciona reticências.
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
function truncate(text, max = MAX_CONTENT_LENGTH) {
  if (text.length <= max) return text;
  return text.slice(0, max - 3) + '...';
}

// ── Evento: Bot pronto ──────────────────────────────────────
client.once(Events.ClientReady, (readyClient) => {
  console.log('');
  console.log('╔════════════════════════════════════════════╗');
  console.log('║     🎯 Valorant Monitor Bot — Online!      ║');
  console.log('╠════════════════════════════════════════════╣');
  console.log(`║  Bot:       ${readyClient.user.tag.padEnd(30)}║`);
  console.log(`║  Servidores: ${String(readyClient.guilds.cache.size).padEnd(29)}║`);
  console.log(`║  Cooldown:   10 minutos por canal          ║`);
  console.log(`║  Alertas:    DM para ${OWNER_ID.slice(0, 10)}...        ║`);
  console.log('╚════════════════════════════════════════════╝');
  console.log('');
  console.log('📡 Monitorando todos os canais de texto...');
  console.log('');
});

// ── Evento: Nova mensagem ────────────────────────────────────
client.on(Events.MessageCreate, async (message) => {
  // Ignora bots (inclusive a si mesmo)
  if (message.author.bot) return;

  // Ignora DMs — só monitora servidores
  if (!message.guild) return;

  // Ignora mensagens do próprio dono (não se auto-notifica)
  if (message.author.id === OWNER_ID) return;

  // Ignora canais que não são de texto
  if (message.channel.type !== ChannelType.GuildText) return;

  // ── Análise de relevância ──────────────────────────────
  const result = analyzeMessage(message.content);

  if (!result.isRelevant) return;

  // ── Cooldown check ─────────────────────────────────────
  if (isOnCooldown(message.channel.id)) {
    const remaining = getCooldownRemaining(message.channel.id);
    console.log(
      `⏳ [COOLDOWN] #${message.channel.name} — próximo alerta em ${remaining}`
    );
    return;
  }

  // ── Montar e enviar alerta via DM ──────────────────────
  try {
    const owner = await client.users.fetch(OWNER_ID);

    const keywordList = result.details
      .map((d) => `\`${d.keyword}\` (${d.weight})`)
      .join(', ');

    const embed = new EmbedBuilder()
      .setColor(0xff4654) // Vermelho Valorant
      .setTitle('🔔 Conversa sobre Valorant detectada!')
      .setAuthor({
        name: message.author.displayName || message.author.username,
        iconURL: message.author.displayAvatarURL({ dynamic: true, size: 64 }),
      })
      .addFields(
        {
          name: '💬 Mensagem',
          value: truncate(message.content) || '*[sem texto]*',
        },
        {
          name: '📍 Canal',
          value: `#${message.channel.name} — **${message.guild.name}**`,
        },
        {
          name: '🔗 Ir para a mensagem',
          value: `[Clique aqui para pular direto](${getMessageLink(message)})`,
        },
        {
          name: '🎯 Keywords detectadas',
          value: keywordList,
          inline: true,
        },
        {
          name: '📊 Score',
          value: `**${result.score}** pontos`,
          inline: true,
        }
      )
      .setFooter({
        text: `Servidor: ${message.guild.name} • Canal: #${message.channel.name}`,
      })
      .setTimestamp(message.createdAt);

    await owner.send({ embeds: [embed] });

    // Registra cooldown
    setCooldown(message.channel.id);

    console.log(
      `✅ [ALERTA] Enviado DM — #${message.channel.name} | ` +
        `Score: ${result.score} | ` +
        `Keywords: ${result.matchedKeywords.join(', ')} | ` +
        `Autor: ${message.author.username}`
    );
  } catch (err) {
    if (err.code === 50007) {
      // Cannot send messages to this user (DMs desativadas)
      console.error(
        '❌ Não foi possível enviar DM. Verifique se suas DMs estão abertas ' +
          'para membros do servidor.'
      );
    } else {
      console.error('❌ Erro ao enviar alerta:', err.message);
    }
  }
});

// ── Tratamento de erros globais ──────────────────────────────
client.on(Events.Error, (error) => {
  console.error('❌ Erro no client Discord:', error.message);
});

process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled Promise Rejection:', error);
});

// ── Login ────────────────────────────────────────────────────
console.log('🔄 Conectando ao Discord...');
client.login(DISCORD_TOKEN);
