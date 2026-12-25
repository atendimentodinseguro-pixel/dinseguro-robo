/* B930: contrato SUSPENSO que ainda ocupa a margem + margem frustrada com o benefício liberado. Roda as funções reais do worker. Dados falsos.
   Uso: node testes/teste_b930.cjs [worker.js] */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../nuvem/worker.js', 'utf8'); let bad = 0, bons = 0;
const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };
const linha = t => { const i = s.indexOf(t); if (i < 0) throw new Error('não achei ' + t); return s.slice(s.lastIndexOf('\n', i) + 1, s.indexOf('\n', i)); };
const ate = (a, b) => { const i = s.indexOf(a), f = s.indexOf(b, i); if (i < 0 || f < 0) throw new Error('não achei ' + a); return s.slice(i, f); };
const src = [linha('const BANCO_NOME = {'), linha("const f2ExtratoResumo = EX =>").includes('/* B930') ? linha("const f2ExtratoResumo = EX =>") : linha("const f2ExtratoResumo = EX =>"), ate('function mfrustAcha700', 'async function primeiro627')].join('\n');
const monta = (envX, props) => { const S = { zap: [], notas: [], avisos: [], cnt: [], kv: [] }; const env = Object.assign({ NC_TOKEN: 'x', DB: { prepare: q => ({ bind: (...a) => ({ run: async () => { S.kv.push(a); }, first: async () => null }) }) } }, envX || {});
  const amb = { ENV892: env, NC: 'http://nc', brl2: v => (+v || 0).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.'), mfrustTem700: async () => false, f2Pega: async () => ({ cpf: '11122233344' }), kvGet1438: async () => '', fetch: async () => ({ ok: true, json: async () => ({ data: props }) }), zrEnvia: async (e, sid, f, t) => { S.zap.push(t); return { ok: 1 }; }, cntMais: async (e, k) => { S.cnt.push(k); }, nvNota: async (e, q, t) => { S.notas.push(t); }, avisaNtfy: async (e, a, b) => { S.avisos.push(b); }, log: async () => {} };
  const f = new Function(...Object.keys(amb), src + '\n; return { mfrust700, f2ExtratoResumo };')(...Object.values(amb)); return { S, env, f }; };
const hoje = Date.now(), criado = new Date(hoje - 2 * 3600000 - 3 * 3600000).toISOString().slice(0, 19).replace('T', ' ');
const prop = (o) => Object.assign({ id: 1, stage: 'in_progress', proposal: { product: { name: 'Margem Livre (Novo)' }, installment_amount: 500, released_amount: 20000, bank: { name: 'QualiBanking' } }, dates: { created_at: criado }, benefit: { registration_number: '1234567890' }, bank_reference: { proposal_number: 'QUA1' }, customer: { name: 'FULANA TESTE' } }, o || {});
const ctr = (parcela, sit, banco, n) => ({ contrato: String(n || 100000) + '', banco: banco || '104', parcela, sit: sit || 'Ativo' });
const ex = o => Object.assign({ ok: 1, nb: '1234567890', bloq: 0, disp: 14.21, consig: 1400, usada: 1385.79, ativos: 2, susp: 1, emitT: hoje - 3600000, ctr: [ctr(400), ctr(485.79), ctr(500.5, 'Suspenso', '707', '99-88877725')] }, o || {});
const q = { fone: '5531900000000' };
(async () => {
  { const m = monta({}, [prop()]); const r = await m.f.mfrust700(m.env, q, ex()); T('caso real: LIBERADO, suspenso ocupa a margem → explica ao cliente', !!r && m.S.zap.length === 1, { r, z: m.S.zap });
    const t = m.S.zap[0] || ''; T('texto: diz o banco e a parcela do suspenso e pede a baixa; não fala em desbloqueio nem em ligar no 135', /Daycoval/.test(t) && /500,50/.test(t) && /baixa/.test(t) && !/desbloque|135/i.test(t), t); T('conta b930_livre; nota diz LIBERADO, o suspenso e que margem excedida não é aprovação', m.S.cnt.join() === 'b930_livre' && /LIBERADO/.test(m.S.notas[0]) && /77725/.test(m.S.notas[0]) && /NÃO é aprovação/.test(m.S.notas[0]), m.S.notas); console.log('--- texto:\n' + t + '\n---'); }
  const nada = async (n, e, p, envX) => { const m = monta(envX, p || [prop()]); const r = await m.f.mfrust700(m.env, q, e); T(n, r === '' && !m.S.zap.length && !m.S.notas.length, { r, z: m.S.zap }); };
  await nada('a NOSSA proposta já está no extrato (mesma parcela) → não diz nada', ex({ ctr: [ctr(400), ctr(500), ctr(485)], susp: 0, ativos: 3 }));
  await nada('margem do extrato cobre a parcela → nada', ex({ disp: 500 }));
  await nada('lista de contratos incompleta → não arrisca', ex({ ativos: 5 }));
  await nada('sem a lista de contratos → não arrisca', ex({ ctr: [] }));
  await nada('extrato de mais de 72 h → não arrisca', ex({ emitT: hoje - 80 * 3600000 }));
  await nada('bloqueio não lido → não arrisca', ex({ bloq: -1 }));
  await nada('proposta de troca (refin) → não é este caso', ex(), [prop({ proposal: { product: { name: 'Refinanciamento' }, installment_amount: 500, bank: {} } })]);
  await nada('proposta já paga → nada', ex(), [prop({ dates: { created_at: criado, payment_date: '2026-12-25' } })]);
  await nada('extrato de outro benefício → nada', ex({ nb: '9999999999' }));
  await nada('B930 = 0 → volta ao de antes', ex(), null, { B930: '0' });
  { const m = monta({}, [prop()]); await m.f.mfrust700(m.env, q, ex({ ctr: [ctr(400), ctr(985.79)], susp: 0 })); T('liberado, sem suspenso: explica que a margem está usada, sem inventar banco', m.S.zap.length === 1 && !/suspenso|desbloque/i.test(m.S.zap[0]), m.S.zap); }
  { const m = monta({}, [prop()]); await m.f.mfrust700(m.env, q, ex({ bloq: 1 })); T('BLOQUEADO: segue o texto da B700 e o contador dela', /não precisa mais fazer o desbloqueio/.test(m.S.zap[0]) && m.S.cnt.join() === 'b700_frust' && /BLOQUEADO/.test(m.S.notas[0]), m.S); }
  { const m = monta(); const a = m.f.f2ExtratoResumo(ex()), b = m.f.f2ExtratoResumo(ex({ ctr: [ctr(400)] })); T('leitura do extrato lista o suspenso; sem suspenso fica como antes', /CONTRATO SUSPENSO/.test(a) && /Daycoval/.test(a) && !/SUSPENSO/.test(b), { a, b }); }
  { const m = monta({ B930: '0' }); T('B930 = 0: a leitura do extrato não muda', !/SUSPENSO/.test(m.f.f2ExtratoResumo(ex()))); }
  console.log('\nB930: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
})();
