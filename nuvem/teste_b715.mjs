// Teste B715: Compra da campanha (B651) com a ficha sem stage e pelo fluxo da nuvem. uso: node --no-warnings nuvem/teste_b715.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { campAssinou, capiCampF2, capiMin715, capiNovo };\n';
fs.writeFileSync('/tmp/worker_b715_teste.mjs', src); const W = await import('/tmp/worker_b715_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const ass = { bank_reference: { bank_status: 'PENDENTE', bank_status_description: 'INCONSISTENCIA DATAPREV - AUTORIZADO' }, dates: { formalization_date: '2026-12-18 12:12:00' } };
T('ficha sem stage, formalizada → assinou', W.campAssinou(ass) === true);
T('ficha sem stage, pendente formalização → não', W.campAssinou({ bank_reference: { bank_status: 'PENDENTE FORMALIZACAO' }, dates: {} }) === false);
T('ficha sem stage, cancelada → não', W.campAssinou({ bank_reference: { bank_status: 'CANCELADO' }, dates: { formalization_date: 'x', cancellation_date: 'y' } }) === false);
T('ficha sem stage, paga → sim', W.campAssinou({ dates: { payment_date: '2026-12-19' } }) === true);
T('lista com stage awaiting → não', W.campAssinou(Object.assign({ stage: 'awaiting_formalization' }, ass)) === false);
T('lista com stage in_progress → sim', W.campAssinou(Object.assign({ stage: 'in_progress' }, ass)) === true);
const env0 = { CAMP_F2: '1' };
T('aumento fica com o evoUm', /não é empréstimo novo/.test(await W.capiCampF2(env0, { tabela: 'AUMENTO - Smart 1' }, { fo: '5562900000001', novo: 70 })));
T('sem % na campanha', /sem %/.test(await W.capiCampF2(env0, { tabela: 'Novo Smart 3' }, { fo: '5562900000001', novo: 0 })));
T('desligado', (await W.capiCampF2({ CAMP_F2: '0' }, { tabela: 'Novo' }, { fo: '5562900000001', novo: 70 })) === '');

// mínimo por campanha (mock do D1: meta_camp + anuncio)
const mkDB = (camp, an) => ({ prepare: q => ({ bind: (...a) => ({ first: async () => { if (/meta_camp/.test(q)) return { v: JSON.stringify(camp) }; if (/FROM anuncio/.test(q)) { const r = an[a[0]]; return r ? { t: Date.now(), v: JSON.stringify(r) } : null; } if (/mfrust/.test(q) || /kv WHERE k = \?1 AND exp/.test(q)) return null; return null; }, run: async () => ({}) }), first: async () => (/meta_camp/.test(q) ? { v: JSON.stringify(camp) } : null) }) });
const camp = [{ id: 'c1', nome: 'COMPRA - PUBLICO ABERTO', ads: ['AD1'], novo: 70, min: 0 }];
const an = { '5562900000001': { ctwa_clid: 'x', source_id: 'AD1' }, '5562900000002': { ctwa_clid: 'y', source_id: 'AD9' } };
const envM = { DB: mkDB(camp, an) };
T('público aberto → mínimo 0', (await W.capiMin715(envM, '5562900000001')) === 0);
T('outra campanha → mínimo 100', (await W.capiMin715(envM, '5562900000002')) === 100);
T('CAMP_MIN=0 → 100 para todas', (await W.capiMin715(Object.assign({ CAMP_MIN: '0' }, envM), '5562900000001')) === 100);
T('outra campanha, margem 37 → sem lead', /sem margem/.test(await W.capiNovo(envM, { fone: '5562900000002', marg: 37.04, lib: 1637.84 }, 'sim')));
T('público aberto, margem 0 → sem lead', /sem margem/.test(await W.capiNovo(envM, { fone: '5562900000001', marg: 0, lib: 1637.84 }, 'sim')));
const rL = await W.capiNovo(envM, { fone: '5562900000001', marg: 37.04, lib: 1637.84 }, 'sim');
T('público aberto, margem 37 → passa da trava (vai ao envio)', /^lead/.test(rL), rL);
console.log('B715: ' + ok + ' certos · ' + er + ' errados');
