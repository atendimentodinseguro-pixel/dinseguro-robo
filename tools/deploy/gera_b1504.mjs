// B1504: aplica o trecho no nuvem/worker.js e grava tools/deploy/publicar/b1504.json
import fs from 'node:fs';
const W = 'nuvem/worker.js'; let s = fs.readFileSync(W, 'utf8');
const T = [["const r1089 = await pede1089(env, P, fone, conv, q1089); return r1089.ok ? 1 : nao(r1089.motivo); } }   /* B1089 */",
"const r1089 = await pede1089(env, P, fone, conv, q1089); if (!r1089.ok && String(env.B1504 || '1') !== '0') { try { await nvNota(env, { fone, conv, sid: (P && P.sid) || '' }, 'IN100 no Quali NÃO foi pedida: ' + r1089.motivo + ' (B1504)'); await cntMais(env, 'b1504_nota'); } catch (e) {} } return r1089.ok ? 1 : nao(r1089.motivo); } }   /* B1089 */   /* B1504 (engenheiro 01/01, falha 6816, final 6937): a recusa do pedido da IN100 (robô sem sinal, fora da hora, faltou dado) não ficava escrita na conversa: só chamava o agente, e se a chamada se perdesse ninguém sabia que o pedido não saiu. Agora a recusa também vai em nota. B1504 = 0 desliga; contador b1504_nota */"]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único'); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync('tools/deploy/publicar/b1504.json', JSON.stringify(T, null, 1) + '\n');
