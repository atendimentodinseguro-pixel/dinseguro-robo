// Teste B717: status neutro do C6 não apaga a fase anterior (sem chamar o agente de novo pelo mesmo AVERBE JÁ). uso: node --no-warnings nuvem/teste_b717.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const src = s.replace('export default {', 'const WORKER8 = {') + '\nexport { evoFase };\n'; fs.writeFileSync('/tmp/worker_b717_teste.mjs', src); const W = await import('/tmp/worker_b717_teste.mjs');
T('código B717 presente', /fAnt717 !== 'outra' \? fAnt717 : 'outra'/.test(s) && /fAnt717 === 'outra' && ag - top\.t > 86400000/.test(s));
// simulação da decisão do evoUm (mesma lógica do worker)
const decide = (ant, tx, t, ag, memo = true) => { const f = W.evoFase(tx); const fA = ant ? ant.split('|')[0] : ''; const chave = (f ? f[0] : (memo && fA && fA !== 'outra' ? fA : 'outra')) + '|' + t; if (ant === chave) return { chama: 0, k: ant }; if (!f) return { chama: 0, k: chave }; if (!ant && ag - t > 86400000) return { chama: 0, k: chave }; if (ant && fA === f[0]) return { chama: 0, k: chave }; if (memo && fA === 'outra' && ag - t > 86400000) return { chama: 0, k: chave }; return { chama: 1, k: chave }; };
const ag = Date.parse('2026-12-20T11:31:00-03:00'), tA = Date.parse('2026-12-17T16:08:00-03:00'), tN = ag - 600000;
const AV = 'AVERBE JA', NEU = 'Não existem configurações de situação de esteira para o status APROVADO';
T('AVERBE JÁ é fase que pede ação', !!W.evoFase(AV));
let k = W.evoFase(AV)[0] + '|' + tA, n = 0; for (let i = 0; i < 40; i++) { const r = decide(k, i % 2 ? AV : NEU, i % 2 ? tA : tN + i, ag); n += r.chama; k = r.k; }
T('alternando neutro/AVERBE JÁ: agente não é chamado nenhuma vez', n === 0);
T('chave antiga "outra" + AVERBE JÁ de 3 dias: não chama', decide('outra|' + tN, AV, tA, ag).chama === 0);
T('fase nova de verdade (recente) ainda chama', decide('outra|' + tN, AV, ag - 60000, ag).chama === 1);
T('desligado (EVO_NEUTRO_MEMO=0): comportamento antigo chama', decide('outra|' + tN, AV, tA, ag, false).chama === 1);
console.log('B717:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
