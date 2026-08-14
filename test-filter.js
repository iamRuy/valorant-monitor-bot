// Teste manual do filtro — roda sem dependências externas
// Usage: node test-filter.js

const { analyzeMessage } = require('./filter');

const testCases = [
  // Devem disparar (score >= 6)
  { msg: 'bora jogar valorant?', expect: true },
  { msg: 'peguei jett no ascent e dei ace', expect: true },
  { msg: 'bora comp de valo', expect: true },
  { msg: 'alguém quer jogar vava?', expect: true },
  { msg: 'to no imortal 3 jogando de reyna', expect: true },
  { msg: 'spike plantada no B de haven', expect: true },
  { msg: 'clutch insano com a phantom', expect: true },

  // NÃO devem disparar (score < 6)
  { msg: 'bom dia galera!', expect: false },
  { msg: 'vou subir de rank', expect: false },
  { msg: 'comp agora?', expect: false },
  { msg: 'esse elo tá difícil', expect: false },
  { msg: 'alguém joga algo?', expect: false },
  { msg: 'vi uma mensagem legal', expect: false },
];

console.log('🧪 Testando filtro de relevância\n');
console.log('─'.repeat(70));

let passed = 0;
let failed = 0;

for (const tc of testCases) {
  const result = analyzeMessage(tc.msg);
  const status = result.isRelevant === tc.expect ? '✅' : '❌';
  
  if (result.isRelevant === tc.expect) {
    passed++;
  } else {
    failed++;
  }

  console.log(`${status} "${tc.msg}"`);
  console.log(`   Score: ${result.score} | Esperado: ${tc.expect ? 'ALERTA' : 'IGNORAR'} | Resultado: ${result.isRelevant ? 'ALERTA' : 'IGNORAR'}`);
  if (result.matchedKeywords.length > 0) {
    console.log(`   Keywords: ${result.matchedKeywords.join(', ')}`);
  }
  console.log('');
}

console.log('─'.repeat(70));
console.log(`\n📊 Resultado: ${passed}/${passed + failed} testes passaram`);
if (failed > 0) {
  console.log(`⚠️  ${failed} teste(s) falharam!`);
  process.exit(1);
} else {
  console.log('🎉 Todos os testes passaram!');
}
