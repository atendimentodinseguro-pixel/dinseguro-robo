// B757: a régua da fase final segue o cliente quando o Zap abre conversa nova. Roda o rffRoda de verdade, com tudo em volta simulado.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const i = s.indexOf('async function rffRoda('), j = s.indexOf('async function f2Passo(', i);
const RFF_RE = eval('({' + s.slice(s.indexOf('RFF_RE = {') + 10, s.indexOf('};', s.indexOf('RFF_RE = {'))) + '})');
const M = 60000, H = 3600000;
async function roda({ env = {}, R, convs, atual, ag }) {
  const logs = [], envios = []; let v = JSON.stringify(R);
  const DB = { prepare: q => ({ bind: (...a) => ({ run: async () => { if (/^INSERT/.test(q)) v = a[1]; }, first: async () => null, all: async () => ({ results: [] }) }), all: async () => ({ results: [{ k: 'rff:1', v }] }) }) };
  const D = class extends Date { static now() { return ag.t; } };
  const dep = { Date: D, horaBR: () => 10, naoMexe: async () => false, mfrustTem700: async () => false, bmMsgs: async () => ({ it: [] }), bmEnvia: async () => ({}), bmChatFone: async () => '',
    zrGet: async (_, u) => ({ http: 200, j: { messages: convs[u.split('/')[4]] || [] } }), zrEnvia: async (_, sid, f, tx) => { envios.push(sid); return { ok: 1 }; },
    f2TxtMsg: m => m.tx || '', nvConv: async () => atual, zrSidDe: c => c.sid, log: async (_, c, l) => logs.push(l), rffPrazo: (_, c) => c + 3 * H, f2Prox8: t => t + 20 * H,
    RFF_RE, RFF_NOVO_RE: /nunca-casa/, RFF_PASSOS: { desbloqueio: [30, 90, 'dia'] }, RFF_TX: { desbloqueio: [() => 'a', () => 'b', () => 'c'] }, rffDesbExtrato: async () => '' };
  const fn = new Function(...Object.keys(dep), s.slice(i, j) + '; return rffRoda;')(...Object.values(dep));
  const passo = async t => { ag.t = t; await fn({ DB, ...env }); return JSON.parse(v); };
  return { passo, logs, envios };
}
const t0 = Date.UTC(2026, 11, 22, 11, 0), iso = t => new Date(t).toISOString();
const base = () => ({ fone: '5500900000000', conv: 'velha', sid: 'dep1', nm: 'MARIA', fase: 'desbloqueio', cria: t0, prox: t0 + M, passo: 0 });
const video = { autor: 'atendente', createdAt: iso(t0 + 2 * M), tx: 'desbloqueio-padrao.mp4' };
const resp = { autor: 'usuario', createdAt: iso(t0 + 62 * M), tx: 'oi' };
const nova = { _id: 'nova', sid: 'dep2' };
{ const x = await roda({ R: base(), convs: { nova: [video] }, atual: nova, ag: {} });
  let R = await x.passo(t0 + 5 * M); ok('passa para a conversa nova', R.conv === 'nova' && R.sid === 'dep2' && !R.fim);
  R = await x.passo(t0 + 7 * M); ok('acha o vídeo na nova', +R.t0 === t0 + 2 * M);
  await x.passo(t0 + 33 * M); ok('cobra 1 vez, no departamento novo', x.envios.length === 1 && x.envios[0] === 'dep2'); }
{ const x = await roda({ R: base(), convs: { nova: [video, resp] }, atual: nova, ag: {} });
  await x.passo(t0 + 181 * M); const R = await x.passo(t0 + 183 * M);
  ok('cliente respondeu na nova → encerra sem falha e sem cobrar', /cliente respondeu/.test(R.fim) && !x.envios.length && !x.logs.some(l => /parou —/.test(l))); }
{ const x = await roda({ R: base(), convs: {}, atual: { _id: 'velha', sid: 'dep1' }, ag: {} });
  const R = await x.passo(t0 + 181 * M); ok('mesma conversa sem conteúdo → continua falha', /não saiu em 3 h/.test(R.fim)); }
{ const x = await roda({ R: base(), convs: {}, atual: { ...nova, isFechado: true }, ag: {} });
  const R = await x.passo(t0 + 5 * M); ok('conversa fechada não vale', R.conv === 'velha'); }
{ const x = await roda({ R: { ...base(), nTroca: 3 }, convs: {}, atual: nova, ag: {} });
  const R = await x.passo(t0 + 5 * M); ok('no máximo 3 trocas', R.conv === 'velha'); }
{ const x = await roda({ env: { RFF_OUTRACONV: '0' }, R: base(), convs: {}, atual: nova, ag: {} });
  const R = await x.passo(t0 + 181 * M); ok('RFF_OUTRACONV=0 volta ao antigo', R.conv === 'velha' && /não saiu em 3 h/.test(R.fim)); }
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
