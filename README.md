# 🎯 Valorant Monitor Bot

Bot para Discord que monitora mensagens em tempo real e envia **DM** quando detecta conversas sobre **Valorant**.

---

## ✨ Funcionalidades

- 📡 **Monitoramento em tempo real** de todos os canais de texto
- 🎯 **Sistema de pontuação por peso** com 90+ keywords (agentes, mapas, armas, ranks, gírias BR)
- 🛡️ **Anti falsos positivos** — palavras genéricas sozinhas não disparam alerta
- ⏳ **Cooldown de 10 minutos por canal** para evitar spam
- 📨 **Alerta via DM** com embed rico contendo:
  - Texto original da mensagem
  - Quem enviou (com avatar)
  - Link direto para pular para a conversa
  - Keywords detectadas e score de relevância

---

## 🚀 Setup Rápido (5 minutos)

### 1. Criar o Bot no Discord

1. Acesse o [Discord Developer Portal](https://discord.com/developers/applications)
2. Clique em **"New Application"** → dê um nome (ex: "Valorant Monitor")
3. Vá em **Bot** (menu lateral) → clique em **"Add Bot"**
4. Em **Privileged Gateway Intents**, ative:
   - ✅ **MESSAGE CONTENT INTENT**
5. Clique em **"Reset Token"** → copie o token gerado (⚠️ não compartilhe!)

### 2. Convidar o Bot ao Servidor

1. Vá em **OAuth2 → URL Generator**
2. Em **Scopes**, marque: `bot`
3. Em **Bot Permissions**, marque:
   - ✅ Read Messages/View Channels
   - ✅ Read Message History
4. Copie a URL gerada e abra no navegador para convidar o bot

### 3. Descobrir seu User ID

1. No Discord, vá em **Configurações → Avançado → Modo Desenvolvedor** → ative
2. Clique com botão direito no seu próprio nome → **"Copiar ID do Usuário"**

### 4. Configurar o Projeto

```bash
# Clone ou copie os arquivos para uma pasta
cd valorant-monitor-bot

# Copie o template de configuração
cp .env.example .env

# Edite o .env com seus dados
# DISCORD_TOKEN=seu_token_aqui
# OWNER_ID=seu_id_aqui
```

### 5. Instalar e Rodar

```bash
# Instala as dependências
npm install

# Inicia o bot
npm start
```

Se tudo estiver certo, você verá:

```
╔════════════════════════════════════════════╗
║     🎯 Valorant Monitor Bot — Online!      ║
╠════════════════════════════════════════════╣
║  Bot:       MeuBot#1234                    ║
║  Servidores: 1                             ║
║  Cooldown:   10 minutos por canal          ║
╚════════════════════════════════════════════╝

📡 Monitorando todos os canais de texto...
```

---

## 🎯 Como o Filtro Funciona

O bot usa um **sistema de pontuação por peso**. Cada keyword tem um valor numérico:

| Categoria | Exemplos | Peso |
|-----------|----------|:----:|
| Nome do jogo | `valorant`, `vava`, `valo` | 10 |
| Agentes | `jett`, `reyna`, `sage`, `omen`... | 5 |
| Armas | `vandal`, `phantom`, `operator`... | 4 |
| Mapas | `bind`, `haven`, `ascent`, `lotus`... | 4 |
| Mecânicas | `spike`, `clutch`, `ace`, `defuse`... | 4 |
| Ranks | `radiante`, `imortal`, `diamante`... | 3 |
| Genéricos | `comp`, `ranked`, `elo`, `mmr`... | 2 |

O alerta só dispara quando a soma dos pesos ≥ **6 pontos**.

### Exemplos

| Mensagem | Score | Dispara? |
|----------|:-----:|:--------:|
| "bora jogar valorant?" | 10 | ✅ |
| "peguei jett no ascent e dei ace" | 5+4+4 = 13 | ✅ |
| "vou subir de rank" | 2 | ❌ |
| "comp agora?" | 2 | ❌ |
| "bora comp de valo" | 2+10 = 12 | ✅ |

---

## ⚙️ Personalização

### Adicionar novas keywords

Edite o arquivo `config.js` e adicione entradas ao objeto `KEYWORDS`:

```js
const KEYWORDS = {
  // ...keywords existentes...
  'minha_keyword': 5,  // peso de 1 a 10
};
```

### Alterar o threshold

No `config.js`, modifique:

```js
const SCORE_THRESHOLD = 6; // aumente para menos alertas, diminua para mais
```

### Alterar o cooldown

No `config.js`, modifique o valor em minutos:

```js
const COOLDOWN_MS = 10 * 60 * 1000; // 10 minutos
```

---

## 🛠️ Requisitos

- **Node.js** 18 ou superior
- **npm** (vem com o Node.js)
- Bot com **Message Content Intent** ativado

---

## 📋 Estrutura do Projeto

```
valorant-monitor-bot/
├── .env.example    # Template de configuração
├── .gitignore      # Arquivos ignorados pelo git
├── package.json    # Dependências e scripts
├── config.js       # Keywords, pesos e configurações
├── filter.js       # Motor de análise de relevância
├── bot.js          # Lógica principal do bot
└── README.md       # Este arquivo
```
