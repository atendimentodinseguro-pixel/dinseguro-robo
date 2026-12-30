// Teste SEM ENVIO da B1295 (engenheiro 29/12, falha 5830): C6 com a formalização CONCLUÍDO → não chama o agente. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1295.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const pega = (a, b) => { const i = src.indexOf(a), f = src.indexOf(b, i + a.length); if (i < 0 || f < 0) throw new Error('sem ' + a); return src.slice(i, f); };
const BL = pega('/* B932 (Stefany', 'async function docArqs('), TE = pega('async function docAutoTenta(', "/* fase 'documento' vista na evolução");
const PEDE945 = new Function('return ' + pega('PEDE945 = /', '/i;').slice(10) + '/i')();
const ag = Date.now(), CV = 'a'.repeat(24), A = { arqs: [{ u: 'https://x/f1.jpg' }] };
const ob = (h, text, source = 'API') => ({ source, text, created_at: new Date(ag - h * 3600000).toISOString() });
const FR = 'Documento da Proposta Alterado: Adicionado o Frente do Documento', VE = 'Documento da Proposta Alterado: Adicionado o Verso do Documento', NE = 'Documentos não encontrados';
async function vai(o = {}) { const S = { ag: 0, cnt: [], nc: 0, aviso: 0 }, kv = new Map(); const env = Object.assign({ DB: { prepare: () => ({ bind: (...a) => ({ first: async () => kv.has(a[0]) ? { v: '1' } : null, run: async () => { kv.set(a[0], a[1]); } }) }) } }, o.env || {});
  const ctx = { PEDE945, chamaClaude: async () => { S.ag++; }, cntMais: async (e, k) => { S.cnt.push(k); }, log: async () => {}, c6Le: async () => o.E || null, c6Txt: e => [e.s, e.a, e.f].join(' · '), docRoboOn: () => 1, docCentralViva: async () => 1, docArqs: async () => o.A || A, docAviso: async () => { S.aviso++; return 'rb'; }, docAutoTx: () => 'tx', semAce1103: async () => 0,
    ncReq2: async (e, m, u) => { S.nc++; if (o.cai) throw new Error('limite'); return /observations/.test(u) ? { data: o.obs || [] } : { data: [{ id: 7, bank_reference: { proposal_number: 'QUA0000000001', bank_status: o.st || 'ANDAMENTO' } }] }; } };
  const f = new Function(...Object.keys(ctx), BL + TE + '; return docAutoTenta;')(...Object.values(ctx)); const it = Object.assign({ num: 'QUA0000000001', banco: 'Quali', canal: 'Zap', conv: CV, ref: '5511900000000' }, o.it || {});
  S.r = await f(env, it, 0); if (o.depois) { o.depois(o); S.r2 = await f(env, it, 0); } S.it = it; return S; }
const N = '980000001', C6 = { num: N, banco: 'C6' }, E = (s, a, f, t = 60000) => ({ tl: ag - t, p: { [N]: { s, a, f, c: '1' } } });
let r = await vai({ it: C6, E: E('AND', 'AGUARDA AVERBACAO', 'CONCLUÍDO'), depois: o => { o.E = E('PEN', 'DOCUMENTOS PENDENTES', 'PENDENTE DOCUMENTOS'); } });
T('CONCLUÍDO: não chama, não anexa, segue na fila; voltou a pedir → chama 1 vez', r.r === '' && r.r2 === '' && r.ag === 1 && r.aviso === 0 && r.cnt.filter(x => x === 'b1295_concluida').length === 1, r);
r = await vai({ it: C6, E: E('PEN', 'AGUARDA REFIN', 'CONCLUIDO') }); T('só CONCLUÍDO: ninguém é chamado', r.ag === 0 && r.aviso === 0, r);
for (const [n, o] of [['banco pede documento mesmo com CONCLUÍDO', { E: E('PEN', 'DOCUMENTOS PENDENTES', 'CONCLUÍDO') }], ['formalização não concluída', { E: E('AND', 'AGUARDA REFIN', 'AGUARDANDO ENVIO DOC.') }], ['leitura velha', { E: E('AND', 'X', 'CONCLUÍDO', 40 * 60000) }], ['sem leitura', {}], ['reprovada', { E: E('REP', 'X', 'CONCLUÍDO') }], ['B1295 = 0', { E: E('AND', 'X', 'CONCLUÍDO'), env: { B1295: '0' } }]]) { r = await vai({ it: C6, ...o }); T(n + ': chama como antes', r.ag === 1, r); }
r = await vai({ E: { tl: ag, p: { QUA0000000001: { s: 'AND', a: '', f: 'CONCLUÍDO' } } } }); T('Quali: não muda', r.ag === 1, r);
console.log('teste_b1295: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
