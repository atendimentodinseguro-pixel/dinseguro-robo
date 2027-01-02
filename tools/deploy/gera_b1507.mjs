// B1507 (falhas 6855 e 6856): aplica o trecho no nuvem/worker.js e grava tools/deploy/reserva/b1507/b1507.json
import fs from 'node:fs';
const W = 'nuvem/worker.js'; let s = fs.readFileSync(W, 'utf8');
const V = "const AUM_TRANS = /erro interno|internal (server )?error|QIT0*5\\d\\d|\\b50[0-4]\\b|timeout|timed out|tempo esgotado|indispon|não terminou|running|pending|ECONNRESET|fetch failed/i;";
const T = [[V, "/* B1507 (engenheiro 02/01, falhas 6855 e 6856, finais 2315 e 2626): com o Qualibank fora do ar, o New Corban também responde 'simulação recusada: unavailable' (banco indisponível). A nuvem só conhecia a palavra em português, leu como recusa e tirou o cliente da fila do aumento. Agora é passageiro, como running e pending. Só nesse texto exato. B1507 = 0 desliga */\n" + V.replace('AUM_TRANS = /', 'AUM_TRANS = { b: /').replace('fetch failed/i;', "fetch failed/i, test(m) { return this.b.test(m) || (String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1507 || '1') !== '0' && /recusada: unavailable\\b/i.test(String(m))); } };")]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.mkdirSync('tools/deploy/reserva/b1507', { recursive: true }); fs.writeFileSync('tools/deploy/reserva/b1507/b1507.json', JSON.stringify(T, null, 1) + '\n');
