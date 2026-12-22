// Engenheiro 22/12: AUM_MOT — B675 diz o motivo; só banco sem oferta ou erro vira falha.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]);
const pega = n => { const i = s.indexOf('async function ' + n + '('); return s.slice(i, s.indexOf('\n/*', i)); };
async function roda(o) { const L = []; const log = async (env, c, l) => { L.push(l); };
  const F = new Function('log', 'aumLigado', 'aumDb', 'aumCalc', 'aumLe', 'aumNovo', 'aumBusca', 'aumLog', 'aumPoe', 'fcFicha', 'fcPost',
    pega('aumJuntoItem') + '\n' + pega('aumNaOferta675') + '\nreturn aumNaOferta675;');
  const f = F(log, () => true, async () => true, () => o.calc, async () => o.old || null, () => ({ banco: 'QUALIBANK', of: { released_amount: 500, installment: 40, term: 108 } }), async () => { if (o.erro) throw new Error('x'); return o.of ? { of: 1 } : { falhas: ['HTTP'] }; }, async (env, A, l) => log(env, 'f2', '2211 AUMENTO: ' + l), async () => {});
  const P = { fone: '5500000002211', oferta: { itens: [{ tipo: 'port' }] } }; const r = await f({}, P, { valorBeneficio: 2000 }, '0'); return { r, L, falha: L.filter(l => RE.test(l)) }; }
let R = await roda({ calc: { ok: 0, m: 'BPC/LOAS fica fora do aumento' } });
ok('fora da régua → diz o motivo', /oferta completa: BPC\/LOAS/.test(R.L[0])); ok('fora da régua → não é falha', !R.r && !R.falha.length);
R = await roda({ calc: { ok: 1 }, old: { st: 'link', tMod: Date.now() } }); ok('já em andamento → motivo, sem falha', /em andamento \(link\)/.test(R.L[0]) && !R.falha.length);
R = await roda({ calc: { ok: 1 } }); ok('banco sem oferta → uma falha só', !R.r && R.falha.length === 1 && /AUMENTO:/.test(R.falha[0]));
R = await roda({ calc: { ok: 1 }, erro: 1 }); ok('erro no cálculo → continua falha', R.falha.length === 1);
R = await roda({ calc: { ok: 1 }, of: 1 }); ok('aumento entra → true, sem falha', R.r === true && !R.falha.length && /ENTROU/.test(R.L.join()));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
