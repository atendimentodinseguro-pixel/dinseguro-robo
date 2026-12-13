// Teste SEM ENVIO: aumento "depois" não mexe em quem já tem proposta no New Corban (caso final 2885, 13/12 10:27).
// uso: node --no-warnings nuvem/teste_aumdep.mjs
import fs from 'node:fs';
const SRC = new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER9 = {') + '\nexport { aumPropDesde };';
const tmp = '/tmp/worker_aumdep_teste.mjs'; fs.writeFileSync(tmp, src);
const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const env = { NC_TOKEN: 'x' }; let lista = [];
globalThis.fetch = async u => ({ ok: true, status: 200, json: async () => ({ data: lista }) });
const agora = Date.now(), d = ms => new Date(ms - 3 * 3600000).toISOString().replace('T', ' ').slice(0, 19);
lista = [{ dates: { created_at: d(agora - 30 * 60000) }, bank_reference: { proposal_number: 'QUA123', bank_status_description: 'ASSINADO' }, bank: { name: 'Qualibank' } }];
const r1 = await W.aumPropDesde(env, '12345678909', agora - 6 * 3600000);
T('proposta de 30 min atrás → acha', /QUA123/.test(r1), r1);
lista = [{ dates: { created_at: d(agora - 3 * 86400000) }, bank_reference: { proposal_number: 'OLD1' } }];
T('proposta de 3 dias atrás → não conta', (await W.aumPropDesde(env, '12345678909', agora - 6 * 3600000)) === '', '');
lista = [];
T('sem proposta → vazio', (await W.aumPropDesde(env, '12345678909', agora - 6 * 3600000)) === '', '');
globalThis.fetch = async () => ({ ok: false, status: 500 });
T('New Corban fora do ar → vazio (segue como antes)', (await W.aumPropDesde(env, '12345678909', 0)) === '', '');
console.log(`teste_aumdep: ${ok} certos · ${er} errados`);
