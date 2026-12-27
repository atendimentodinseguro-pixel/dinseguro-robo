// Teste da B1038 (engenheiro 27/12, falha 4593). Dados inventados, função real. uso: node --no-warnings nuvem/teste_b1038.mjs (WORKER=outra cópia)
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const src = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); const tmp = '/tmp/worker_b1038_' + process.pid + '.mjs';
fs.writeFileSync(tmp, src.replace('export default {', 'const WORKER8 = {') + '\nexport { averbVeio716 };\n'); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
globalThis.fetch = async () => ({ ok: true, status: 200, json: async () => ({ data: { proposal: { bank: { name: 'Banco C6' } }, bank_reference: { bank_status_description: 'AGUARDA DESBLOQ BNF', proposal_number: '980000001' }, customer: { name: 'JOSE TESTE' } } }) });
async function ordem(tx, e) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); const ag = Date.now(); db.prepare('INSERT INTO kv VALUES (?,?,?)').run('desbF_5562900000001', JSON.stringify({ id: 111 }), ag + 864e5);
  const DB = { prepare: q => { const w = (...a) => ({ first: async () => db.prepare(q).get(...a) || null, all: async () => ({ results: db.prepare(q).all(...a) }), run: async () => db.prepare(q).run(...a) }); return Object.assign(w(), { bind: (...a) => w(...a) }); } };
  await W.averbVeio716(Object.assign({ DB, NC_TOKEN: 'x' }, e || {}), '5562900000001', tx); return JSON.parse(db.prepare("SELECT v FROM kv WHERE k='averb_ord'").get()?.v || '[]').length; }
for (const x of ['Vcs vão conseguir fazer a portabilidade sim ou não eu ainda estou no hospital', 'Não consegui', 'ainda não consegui desbloquear', 'não fiz ainda', 'nao desbloqueei', 'não está liberado', 'Será que vou conseguir?']) T('não averba: ' + x, await ordem(x) === 0, x);
for (const x of ['já desbloqueei', 'Consegui', 'consegui, segue o print', 'conseguimos desbloquear', 'Pronto, fiz', 'tá feito', 'ontem não consegui, mas hoje já desbloqueei', 'não consegui mandar o print mas desbloqueou', '[imagem]']) T('averba, como antes: ' + x, await ordem(x) === 1, x);
T('B1038 = 0: como antes', await ordem('vão conseguir fazer?', { B1038: '0' }) === 1);
console.log('teste_b1038: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
