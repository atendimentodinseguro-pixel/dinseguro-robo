// B1207: troca simulada em que nenhum banco teve oferta não segura o "sem margem". SEM ENVIO; dados inventados. uso: TZ=UTC node --no-warnings nuvem/teste_b1207.mjs (WORKER=/pasta/worker.js para outra cópia)
import fs from 'node:fs';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const pega = (a, b) => { const i = src.indexOf(a); if (i < 0) throw new Error('sumiu: ' + a); return src.slice(i, src.indexOf(b, i + a.length)); };
let AG = Date.UTC(2026, 11, 29, 10, 38, 20); const DR = Date; class DF extends DR { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } }
const cont = [], logs = []; const base = { Date: DF, cntMais: async (e, k) => { cont.push(k); }, f2Log: async (e, p, l) => { logs.push(l); }, f2Poe: async () => {}, nvNota: async () => {}, f2FuDep: () => true, f2Vg: () => 3600000, f2HoraDe: t => new DR(t - 3 * 3600000).getUTCHours(), hm2: t => new DR(t - 3 * 3600000).toISOString().slice(11, 16) };
const h = 3600000;
async function vivo(job, o = {}) { cont.length = 0; const d = { so2: v => String(v || '').replace(/\D/g, ''), f2Pega: async () => null, aumLe: async () => null, cntMais: base.cntMais, NC: 'http://x', fetch: async () => ({ ok: true, json: async () => ({ data: o.props || [] }) }) }; const f = new Function(...Object.keys(d), pega('async function semmVivo(', '\n/* B1112') + '; return semmVivo;')(...Object.values(d)); return f(Object.assign({ NC_TOKEN: 'n', DB: { prepare: () => ({ bind: () => ({ first: async () => ({ v: JSON.stringify(Object.assign({ t0: Date.now() - h }, job)) }) }) }) } }, o.env), '5511900000000', '11144477735'); }
T('C1 caso real: sem_previa não segura', await vivo({ estado: 'sem_previa' }) === '' && cont.includes('b1207_livre')); T('C2 desligada: segura', /sem_previa/.test(await vivo({ estado: 'sem_previa' }, { env: { B1207: '0' } })));
for (const e of ['previa', 'aceitou', 'extrato', 'digitando', 'digitado', 'enviado']) T('C3 ' + e + ' segura', /troca em andamento/.test(await vivo({ estado: e })));
T('C4 sem_previa com aceite segura', /troca/.test(await vivo({ estado: 'sem_previa', aceite: 1 }))); T('C5 sem_previa com operação segura', /troca/.test(await vivo({ estado: 'sem_previa', ops: [{}] })));
T('C6 sem_previa com proposta viva no New Corban segura', /proposta ativa/.test(await vivo({ estado: 'sem_previa' }, { props: [{ stage: 'in_progress', customer: { cpf: '11144477735' }, dates: { created_at: new Date().toISOString() }, bank_reference: { proposal_number: '9' } }] })));
console.log('teste_b1207: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
