// Teste do B838 — renovação recusada: quando a conta rápida não acha banco, a nuvem simula a troca NA FACTA de verdade;
// e proposta reprovada/cancelada não conta como "o cliente já tem proposta" na hora de oferecer o aumento.
// uso: node --no-warnings nuvem/teste_b838.mjs · Sem envio: banco, FACTA e New Corban de mentira. Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER838 = {') + '\nexport { refinRecusaTroca, refinFacta838, ofertaUpgradeLe, aumPropDesde, ncMorta838 };\n';
fs.writeFileSync('/tmp/worker_b838_teste.mjs', src); const W = await import('/tmp/worker_b838_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 700)); } };
let NCP = [];   // propostas que o New Corban de mentira devolve
globalThis.fetch = async url => { const u = String(url); if (/\/proposals\?search=/.test(u)) return new Response(JSON.stringify({ data: NCP }), { status: 200, headers: { 'content-type': 'application/json' } }); return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
const FONE = '5511900000088', CPF = '00000000272', CT = '90000000011';
function mundo(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.exec('CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))');
  const KVM = new Map(); const env = Object.assign({ NC_TOKEN: 'n', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const P = { fone: FONE, st: 'ofer', sid: 's1', fEnvio: FONE, cpf: CPF, nome: 'CLIENTE TESTE', nm: 'Cliente', oferta: { itens: [{ n: 1, tipo: 'refin', valor: 600, parcela: 53.35, prazo: 108, banco: 'C6', contrato: CT }, { n: 2, tipo: 'port', valor: 100, parcela: 54, prazo: 108, origem: 'do Banco X', contrato: '0000000022' }, { n: 3, tipo: 'aumento', valor: 3000, parcela: 70, prazo: 108, banco: 'QUALIBANK' }], quer: [1, 2], tQuer: Date.now() - 3600000 } };
  db.prepare('INSERT INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, 'ofer', Date.now(), JSON.stringify(P));
  const cru = () => db.prepare('SELECT v FROM f2 WHERE fone = ?').get(FONE).v; const pega = () => JSON.parse(cru());
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { try { return JSON.parse(KVM.get('log:f2') || '[]').join('\n'); } catch (e) { return ''; } };
  return { env, db, pega, cru, cnt, reg }; }
const job0 = x => Object.assign({ estado: 'erro', erro: 'recusado pelo banco: proposta 1 REPROVADA (Recusado Política Interna - 61)', cpf: CPF, fone: FONE, nome: 'CLIENTE TESTE', contratos: [CT], t: Date.now() }, x || {});
const semPrevia = async () => ({ ok: false, contratos: [], avisos: ['contrato ' + CT + ' (BANCO C6 CONSIGNADO S A): Quali: saldo abaixo do mínimo do banco (R$ 2000) / C6: contrato do próprio banco (é refin, não portabilidade)'] });
const facta = (ofs, rec) => { const f = async (cpf, so) => { f.n++; f.so = so; return { ok: !!(ofs && ofs.length), ofertas: ofs || [], recusas: rec || [], contratos: [{ contrato: CT, banco: '626', bancoNome: 'BANCO C6 CONSIGNADO S A', parcela: 53.35 }], motivo: ofs && ofs.length ? '' : 'nenhum banco deu oferta' }; }; f.n = 0; return f; };
const of = (troco, x) => Object.assign({ banco: 'FACTA', contrato: CT, troco, parcela: 53.35, parcOrig: 53.35, tab: 'T1' }, x || {});
const naoManda = async () => { throw new Error('não devia mandar'); };

// 1) a conta rápida não achou banco e a FACTA faz → oferece a troca do mesmo empréstimo
{ const M = mundo(); const job = job0(); let txt = ''; const S = facta([of(587.4)]); const r = await W.refinRecusaTroca(M.env, job, async () => {}, { previa: semPrevia, simula: S, manda: async t => { txt = t; return true; } });
  const P = M.pega(); const it = P.oferta.itens.find(y => y.b596);
  T('1 ofereceu', r === true && S.n === 1, [r, S.n]); T('1 a simulação foi só do contrato da renovação', Array.isArray(S.so) && S.so.join() === CT, S.so);
  T('1 opção nova: troca do mesmo contrato, valor em centena', it && it.n === 4 && it.tipo === 'port' && it.valor === 500 && it.contrato === CT && it.parcela === 53.35 && !it.parcOrig, it);
  T('1 a mensagem é a de sempre (não aprovou + outra saída + SIM)', /não aprovou a renovação/.test(txt) && /outro banco quita esse empréstimo/.test(txt) && /R\$ 500,00/.test(txt) && /parcela continua a mesma/.test(txt) && /SIM/.test(txt) && !/FACTA|contrato/i.test(txt), txt);
  T('1 pedido marcado e SIM vale a opção nova', job.b596 && job.avisouRecusa && JSON.stringify(W.ofertaUpgradeLe('sim', P.oferta, Date.now())) === '[4]', job);
  T('1 contador e registro', M.cnt('b838_facta') === 1 && /B596 \+ FACTA simulada no banco \(B838\): 90000000011 troco R\$ 587,40/.test(M.reg()), M.reg().slice(-500));
  T('1 segunda vez não repete', (await W.refinRecusaTroca(M.env, job, async () => {}, { previa: semPrevia, simula: S, manda: naoManda })) === false && S.n === 1); }
// 2) a conta rápida já achou banco → a FACTA nem é consultada (como antes)
{ const M = mundo(); const S = facta([of(900)]); let txt = ''; const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: async () => ({ ok: true, contratos: [{ contrato: CT, troco: 1234.56, parcela: 53.35, banco: '626', bancos: { QUALIBANK: { troco: 1234.56 } } }], avisos: [] }), simula: S, manda: async t => { txt = t; return true; } });
  T('2 conta rápida com banco: oferece por ela e não simula a FACTA', r === true && S.n === 0 && /R\$ 1\.200,00/.test(txt) && M.cnt('b838_facta') === 0, [r, S.n, txt]); }
// 3) a FACTA dá menos que o mínimo → aviso de sempre, com o registro
{ const M = mundo(); const S = facta([of(250)]); const job = job0(); const r = await W.refinRecusaTroca(M.env, job, async () => {}, { previa: semPrevia, simula: S, manda: naoManda });
  T('3 troco abaixo do mínimo: não oferece', r === false && S.n === 1 && M.pega().oferta.itens.length === 3 && !job.despachou && M.cnt('b838_facta') === 0, [r, S.n]);
  T('3 o registro conta o que a FACTA respondeu', /nenhum banco paga/.test(M.reg()) && /FACTA simulada no banco \(B838\)/.test(M.reg()) && /aviso de sempre/.test(M.reg()), M.reg().slice(-400)); }
{ const M = mundo({ REFIN_TROCA_MIN: '200' }); const S = facta([of(250)]); let txt = ''; const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: async t => { txt = t; return true; } });
  T('3 com o mínimo em 200 (variável de sempre), 250 já oferece', r === true && /R\$ 200,00/.test(txt), [r, txt]); }
// 4) a FACTA recusa pela regra dela → aviso de sempre, com o motivo
{ const M = mundo(); const S = facta([], [{ banco: 'FACTA', contrato: CT, motivo: 'parcela abaixo do mínimo do banco (R$ 50)', regra: 1 }]); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: naoManda });
  T('4 FACTA recusou: não oferece e registra o motivo', r === false && /FACTA simulada no banco \(B838\): parcela abaixo do mínimo do banco/.test(M.reg()), M.reg().slice(-400)); }
// 5) a simulação falha → aviso de sempre, nada quebra
{ const M = mundo(); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: async () => { throw new Error('New Corban fora do ar'); }, manda: naoManda });
  T('5 simulação com erro: segue com o aviso de sempre', r === false && /B838: a simulação na FACTA falhou \(New Corban fora do ar\)/.test(M.reg()), M.reg().slice(-300)); }
// 6) chave desligada e renovação da própria FACTA
{ const M = mundo({ B838: '0' }); const S = facta([of(900)]); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: naoManda });
  T('6 B838 = 0: como antes (não simula a FACTA)', r === false && S.n === 0 && !/B838/.test(M.reg()) && /nenhum banco paga/.test(M.reg()), [r, S.n, M.reg()]); }
{ const M = mundo(); const S = facta([of(900)]); const r = await W.refinRecusaTroca(M.env, job0({ banco: 'FACTA' }), async () => {}, { previa: semPrevia, simula: S, manda: naoManda });
  T('6 renovação da própria FACTA: não simula (ela não porta contrato dela)', r === false && S.n === 0, [r, S.n]); }
// 7) o que a FACTA devolve é filtrado: outro contrato e outro banco ficam fora; 2 tabelas → a maior; parcela menor não promete "continua a mesma"
{ const M = mundo(); const S = facta([of(900, { contrato: '77777777' }), of(900, { banco: 'C6' })]); const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: naoManda });
  T('7 oferta de outro contrato ou de outro banco não vale', r === false, r); }
{ const M = mundo(); const S = facta([of(410, { tab: 'A' }), of(735, { tab: 'B' })]); let txt = ''; const r = await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: async t => { txt = t; return true; } });
  const its = M.pega().oferta.itens.filter(y => y.b596); T('7 duas tabelas do mesmo contrato: 1 opção só, com a maior', r === true && its.length === 1 && its[0].valor === 700 && /R\$ 700,00/.test(txt), [its, txt]); }
{ const M = mundo(); const S = facta([of(650, { parcela: 40 })]); let txt = ''; await W.refinRecusaTroca(M.env, job0(), async () => {}, { previa: semPrevia, simula: S, manda: async t => { txt = t; return true; } });
  const it = M.pega().oferta.itens.find(y => y.b596); T('7 parcela menor que a de hoje: não diz "continua a mesma"', txt && !/parcela continua/.test(txt) && it.parcela === 40 && it.parcOrig === 53.35, [txt, it]); }
// 8) a função sozinha
{ const M = mundo(); const o = await W.refinFacta838(M.env, job0(), CPF, [CT], 300, { simula: facta([of(300)]) }); T('8 troco igual ao mínimo entra', o.L.length === 1 && o.L[0].troco === 300 && o.L[0].banco === '626' && o.L[0].f838 === 1, o); }
{ const M = mundo(); const o = await W.refinFacta838(M.env, job0(), CPF, [CT], 300, { simula: facta([of(299.99)]) }); T('8 um centavo abaixo não entra', o.L.length === 0 && /B838/.test(o.tx), o); }

// 9) proposta morta não conta como "o cliente já tem proposta" (oferta do aumento depois da troca sem banco)
const prop = (min, banco, st, x) => Object.assign({ id: 1, dates: { created_at: new Date(Date.now() - min * 60000 - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ') }, bank: { name: banco }, bank_reference: { proposal_number: '555', bank_status_description: st }, product: { name: 'Refinanciamento' }, proposal: {} }, x || {});
{ const M = mundo(); const desde = Date.now() - 6 * 3600000; const CPF = '12345678909';   // CPF de teste clássico; com zeros à esquerda a rotina nem consulta
  NCP = [prop(30, 'C6', 'REPROVADA')]; T('9 renovação REPROVADA há 30 min: não segura', (await W.aumPropDesde(M.env, CPF, desde)) === '', await W.aumPropDesde(M.env, CPF, desde));
  NCP = [prop(30, 'C6', 'Cancelada pelo banco')]; T('9 cancelada: não segura', (await W.aumPropDesde(M.env, CPF, desde)) === '');
  NCP = [prop(30, 'C6', 'Recusado Política Interna - 61')]; T('9 recusada: não segura', (await W.aumPropDesde(M.env, CPF, desde)) === '');
  NCP = [prop(30, 'C6', '', { status: { name: 'Reprovado' } })]; T('9 situação só no status do New Corban: não segura', (await W.aumPropDesde(M.env, CPF, desde)) === '');
  NCP = [prop(30, 'C6', 'AGUARDANDO ASSINATURA')]; T('9 proposta viva continua segurando', /nº 555 C6 AGUARDANDO ASSINATURA/.test(await W.aumPropDesde(M.env, CPF, desde)), await W.aumPropDesde(M.env, CPF, desde));
  NCP = [prop(10, 'C6', 'REPROVADA'), prop(40, 'FACTA', 'PENDENTE', { bank_reference: { proposal_number: '777', bank_status_description: 'PENDENTE' } })]; T('9 uma morta e uma viva: vale a viva', /nº 777 FACTA PENDENTE/.test(await W.aumPropDesde(M.env, CPF, desde)), await W.aumPropDesde(M.env, CPF, desde));
  NCP = [prop(30, 'C6', 'REPROVADA')]; const M0 = mundo({ B838: '0' }); T('9 B838 = 0: como antes (a reprovada segura)', /nº 555 C6 REPROVADA/.test(await W.aumPropDesde(M0.env, CPF, desde)));
  T('9 a leitura da situação', W.ncMorta838({ bank_reference: { bank_status_description: 'EXPIRADA' } }) && W.ncMorta838({ status: 'Negado' }) && !W.ncMorta838({ bank_reference: { bank_status_description: 'PAGO' } }) && !W.ncMorta838({}) && !W.ncMorta838(null)); }

console.log('B838: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
