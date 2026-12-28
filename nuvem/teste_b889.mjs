// Teste B889: registros com telefone guardado antes da B875 passam para o telefone da proposta (etiqueta do radar e dia da liberação). Dados inventados. uso: node --no-warnings nuvem/teste_b889.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { radVarre, dia91Vigia, fone889 };\n';
fs.writeFileSync('/tmp/worker_b889_teste.mjs', src); const W = await import('/tmp/worker_b889_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const RealDate = Date; let agora = new RealDate('2026-12-28T10:00:00-03:00').getTime(); globalThis.Date = class extends RealDate { constructor(...a) { super(...(a.length ? a : [agora])); } static now() { return agora; } };
globalThis.setTimeout = (f) => { f(); return 0; };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
const mkEnv = (x = {}) => ({ ZR_API_KEY: 'k', NC_TOKEN: 'n', ...x, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, async batch() { return []; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } });
let pid = 2; let stg = 'in_progress'; let sdesc = 'AVERBE JA'; let ch = [];
const det = () => ({ data: { id: 123, stage: stg, references: { phone_id: pid }, proposal: { product: { name: 'Novo' }, bank: { name: 'C6' }, released_amount: 10000 }, customer: { cpf: '12345678909', name: 'CLIENTE TESTE', phones: [{ id: 1, area_code: '35', number: '999990001' }, { id: 2, area_code: '75', number: '988880002' }] }, bank_reference: { proposal_number: '980000001', bank_status: 'PENDENTE', bank_status_description: sdesc } } });
globalThis.fetch = async (u, o) => { u = String(u); const b = (o && o.body) ? String(o.body) : ''; ch.push(u.replace(/^https?:\/\/[^/]+/, '') + ' ' + b.slice(0, 200)); if (/\/proposals\/123\/observations/.test(u)) return new Response('{"data":[]}', { status: 200 }); if (/\/proposals\/123/.test(u)) return new Response(JSON.stringify(det()), { status: 200 }); if (/\/proposals\?/.test(u)) return new Response('{"data":[],"meta":{}}', { status: 200 }); return new Response('{"ok":true,"success":true}', { status: 200 }); };
const put = (k, v, exp) => db.prepare('INSERT OR REPLACE INTO kv (k,v,exp) VALUES (?,?,?)').run(k, v, exp || agora + 30 * 864e5);
const get = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
const ET = '6b258f3c86ecb9dca7de46a6';
const prepRad = () => { db.exec('DELETE FROM kv'); put('evo_123', 'desbloqueio|' + (agora - 30 * 3600000)); put('rad_123', JSON.stringify({ t0: agora - 30 * 3600000, tag: agora - 3600000, ck: agora - 3600000, ph: 'desbloqueio', fone: '5535999990001', num: '980000001', et: ET })); };
// 1. etiqueta guardada no 35, proposta digitou o 75 → passa para o 75
prepRad(); ch = []; await W.radVarre(mkEnv()); let V = ch.filter(x => /vincular_etiquetas/.test(x)); let R = JSON.parse(get('rad_123'));
T('R1 põe a etiqueta no telefone da proposta', V.some(x => /"chatId":"5575988880002".*labels_to_add":\["6b258f3c/.test(x)), V);
T('R2 tira a etiqueta do outro telefone', V.some(x => /"chatId":"5535999990001".*labels_to_remove":\["6b258f3c/.test(x)), V);
T('R3 o registro passa a guardar o telefone da proposta', R.fone === '5575988880002' && R.v889 === 1, R);
agora += 20 * 60000; ch = []; await W.radVarre(mkEnv()); T('R4 na volta seguinte não mexe de novo', !ch.some(x => /vincular_etiquetas/.test(x)) && !ch.some(x => /proposals\/123/.test(x)), ch);
// 2. etiqueta já no telefone da proposta → não troca
pid = 1; prepRad(); ch = []; await W.radVarre(mkEnv()); T('R5 telefone guardado = o da proposta: nada muda', !ch.some(x => /vincular_etiquetas/.test(x)) && JSON.parse(get('rad_123')).fone === '5535999990001', ch);
// 3. proposta sem phone_id → nada muda
pid = null; prepRad(); ch = []; await W.radVarre(mkEnv()); T('R6 proposta sem telefone digitado: nada muda', !ch.some(x => /vincular_etiquetas/.test(x)), ch);
// 4. chave desligada → como antes (não confere antes das 6 h)
pid = 2; prepRad(); ch = []; await W.radVarre(mkEnv({ B889: '0' })); T('R7 B889=0: não confere antes das 6 h nem troca', !ch.some(x => /vincular_etiquetas/.test(x)) && !ch.some(x => /proposals\/123/.test(x)) && JSON.parse(get('rad_123')).fone === '5535999990001', ch);
// 5. proposta saiu de andamento → continua tirando a etiqueta do guardado (sem troca)
stg = 'paid'; prepRad(); ch = []; await W.radVarre(mkEnv()); V = ch.filter(x => /vincular_etiquetas/.test(x)); T('R8 saiu de andamento: só retira, não põe em ninguém', V.length === 1 && /5535999990001.*labels_to_remove/.test(V[0]), V);
stg = 'in_progress';
// 6. falha ao pôr a etiqueta no novo → não tira do antigo nem troca o registro
prepRad(); ch = []; const f0 = globalThis.fetch; globalThis.fetch = async (u, o) => { if (/vincular_etiquetas/.test(String(u))) { ch.push('vinc ' + String((o && o.body) || '')); return new Response('{"error":"x"}', { status: 500 }); } return f0(u, o); };
await W.radVarre(mkEnv()); globalThis.fetch = f0; T('R9 falhou no novo: não tira do antigo, registro igual', !ch.some(x => /labels_to_remove":\["6b258f3c/.test(x)) && JSON.parse(get('rad_123')).fone === '5535999990001', ch);
// 7. helper
T('H1 fone889 sem foneProp = vazio', W.fone889({}, { customer: { phones: [{ area_code: '75', number: '988880002' }] } }) === '');
T('H2 fone889 com foneProp', W.fone889({}, { customer: { foneProp: 1, phones: [{ area_code: '75', number: '988880002' }] } }) === '5575988880002');
T('H3 fone889 desligado', W.fone889({ B889: '0' }, { customer: { foneProp: 1, phones: [{ area_code: '75', number: '988880002' }] } }) === '');
// 8. dia da liberação: d91 guardou o 35, proposta digitou o 75 → a mensagem vai para o 75
const hoje = RealDate.parse('2026-12-28T00:00:00-03:00');
const prepD = () => { db.exec('DELETE FROM kv'); try { db.exec('DELETE FROM jarec'); } catch (e) {}   /* B1117: cada caso é um dia novo, senão o mesmo telefone "já recebeu" */ put('d91_t', String(agora - 3600000)); put('d91_seed', '1'); put('d91scan_t', String(agora)); put('d91_123', JSON.stringify({ id: 123, fone: '5535999990001', t: hoje, nm: 'Cliente', bn: 'C6', vl: 10000 }), hoje + 15 * 864e5); };
pid = 2; prepD(); ch = []; await W.dia91Vigia(mkEnv({ BM_TOKEN: '' })); let wa = JSON.parse(get('wa_ord') || '[]'); let o = JSON.parse(get('d91_123'));
T('D1 desbloqueio vai para o telefone da proposta', wa.some(x => x.fone === '5575988880002') && !wa.some(x => x.fone === '5535999990001'), { wa, ch: ch.slice(0, 8) });
T('D2 registro do dia da liberação corrigido', o.fone === '5575988880002', o);
pid = 1; prepD(); ch = []; await W.dia91Vigia(mkEnv({ BM_TOKEN: '' })); wa = JSON.parse(get('wa_ord') || '[]'); T('D3 telefone guardado = o da proposta: vai para ele', wa.some(x => x.fone === '5535999990001'), wa);
pid = 2; prepD(); ch = []; await W.dia91Vigia(mkEnv({ BM_TOKEN: '', B889: '0' })); wa = JSON.parse(get('wa_ord') || '[]'); T('D4 B889=0: como antes (telefone guardado)', wa.some(x => x.fone === '5535999990001') && !wa.some(x => x.fone === '5575988880002'), wa);
console.log('B889:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
