// Teste B755: anuência já confirmada pelo beneficiário não é pedida de novo. uso: node --no-warnings nuvem/teste_b755.mjs
import fs from 'node:fs';
import os from 'node:os';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const arq = os.tmpdir() + '/worker_b755_teste.mjs';
fs.writeFileSync(arq, s.replace('export default {', 'const WORKER8 = {') + '\nexport { evoUm, evoFase, anuConf755, ANU_DADA_RE };\n'); const W = await import(arq);
const CONF = 'Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário. Tratamento: Aprovada.';
const ENV = 'Anuência de portabilidade enviada ao cliente em 18/12/2026 16:47:13. Solicitação aprovada.';
const PEDE = 'AG SALDO + ANUENCIA';
T('AG SALDO + ANUENCIA é fase de anuência', (W.evoFase(PEDE) || [])[0] === 'anuencia');
T('confirmada depois do pedido: já dada', W.anuConf755([{ t: 9, tx: PEDE }, { t: 5, tx: CONF }, { t: 1, tx: ENV }]) === true);
T('pedido novo depois da confirmação: pede', W.anuConf755([{ t: 9, tx: ENV }, { t: 5, tx: CONF }]) === false);
T('sem confirmação: pede', W.anuConf755([{ t: 9, tx: PEDE }, { t: 1, tx: ENV }]) === false);
T('situação 1 (pendente) não conta', W.anuConf755([{ t: 9, tx: 'Consulta de Autorização de Portabilidade: situação 1 - Aguardando beneficiário.' }]) === false);
T('WhatsApp Web também reconhece a confirmação', W.ANU_DADA_RE.test(CONF) && !W.ANU_DADA_RE.test(ENV) && !W.ANU_DADA_RE.test(PEDE));
// evoUm de verdade, com New Corban e D1 falsos
async function roda(obs, extra = {}) {
  const kv = new Map(), sql = [];
  const DB = { prepare: q => { let a = []; const st = { bind: (...x) => { a = x; return st; }, first: async () => (/FROM kv/.test(q) && kv.has(a[0]) ? { v: kv.get(a[0]) } : null), all: async () => ({ results: [] }), run: async () => { sql.push([q, a]); if (/INTO kv/.test(q)) kv.set(a[0], a[1]); return { meta: { changes: 1 } }; } }; return st; }, batch: async () => [], exec: async () => {} };
  const ag = Date.now(), iso = m => new Date(ag - m * 60000).toISOString();
  const prop = { id: 755, stage: 'in_progress', customer: { name: 'MARIA TESTE', cpf: '00000000000', phones: [] }, proposal: { bank: { name: 'Banco C6' }, product: { name: 'Port com Refin' } }, bank_reference: { proposal_number: '900000001', bank_status_description: PEDE, status_date: new Date(ag - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ') }, dates: {} };
  const vf = globalThis.fetch; globalThis.fetch = async u => new Response(JSON.stringify(/observations/.test(String(u)) ? { data: obs.map(([m, text]) => ({ text, source: 'API', created_at: iso(m) })) } : /\/proposals\/755/.test(String(u)) ? { data: prop } : {}), { status: 200, headers: { 'content-type': 'application/json' } });
  let e9 = ''; try { await W.evoUm({ DB, NC_TOKEN: 'x', NEWCORBAN_TOKEN: 'x', ...extra }, 755); } catch (e) { e9 = String(e); } finally { globalThis.fetch = vf; }
  return { evo: kv.get('evo_755') || '', auto: kv.has('anuauto2_755'), e9 };
}
const a = await roda([[15, CONF], [4000, ENV]]), b = await roda([[4000, ENV]]), c = await roda([[15, CONF], [4000, ENV]], { EVO_ANUCONF: '0' });
T('evoUm: confirmada → não abre fase de anuência ' + JSON.stringify(a), a.evo !== '' && !/^anuencia/.test(a.evo) && !a.auto);
T('evoUm: sem confirmação → continua pedindo ' + JSON.stringify(b), /^anuencia/.test(b.evo) && b.auto);
T('evoUm: chave desligada → como antes ' + JSON.stringify(c), /^anuencia/.test(c.evo) && c.auto);
console.log('B755:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
