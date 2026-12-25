// Teste SEM ENVIO do B890 (plantão do engenheiro 24/12): (1) alarme falso do follow-up da manhã, (2) trava do ROBO_REFIN solta quando
// a simulação não sai, (3) fila automática de documentos sem repetir o aviso das "3 fotos" e sem guardar proposta que já tem pedido.
// Roda os trechos reais do worker com peças de mentira. Dados falsos. uso: node --no-warnings nuvem/teste_b890.mjs (W8SRC=outra cópia)
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const pega = (a, b, comB) => { const i = src.indexOf(a); if (i < 0) throw new Error('sem ' + a); const f = src.indexOf(b, i + a.length); if (f < 0) throw new Error('sem ' + b); return src.slice(i, f + (comB ? b.length : 0)); };
const tenta = f => { try { return f(); } catch (e) { return ''; } };
const RD = Date.now.bind(Date); let fixo = 0; Date.now = () => fixo || RD();
const hora = (h, m) => { fixo = new Date(2026, 11, 24, h, m, 0).getTime(); };

// ═════ 1. alarme do follow-up da manhã ═════
{ const FIM = "await log(env, 'erro', 'fupmRoda ' + String((e && e.message) || e).slice(0, 100)); } catch (e2) {} return 0; } }";
  const cAl = tenta(() => pega('function fupmAlarme890(', 'async function fupmRoda(')); const cRoda = pega('async function fupmRoda(', FIM, 1);
  const al = cAl ? new Function(cAl + '; return fupmAlarme890;')() : null; T('1.00 a função do alarme existe', !!al);
  if (al) { const Z = { c: [['5511900000001', 'aaaaaaaaaaaaaaaaaaaaaaaa'], ['5511900000002', 'bm:X1']] }, B = { c: [['5511900000002', 'bm:X1']] };
    T('1.01 com conversa do Zap: 9h31 ainda não confere', al({}, Z, 9 * 60 + 31).ok === false);
    T('1.02 com conversa do Zap: 10h04 ainda não, 10h05 sim', al({}, Z, 10 * 60 + 4).ok === false && al({}, Z, 10 * 60 + 5).ok === true && al({}, Z, 10 * 60 + 5).tx === '10h05');
    T('1.03 lista só do Botmaker: 9h30 como sempre', al({}, B, 9 * 60 + 30).ok === true && al({}, B, 9 * 60 + 30).tx === '9h30' && al({}, B, 9 * 60 + 29).ok === false);
    T('1.04 B890 = 0: 9h30 mesmo com Zap', al({ B890: '0' }, Z, 9 * 60 + 30).ok === true && al({ B890: '0' }, Z, 9 * 60 + 30).tx === '9h30');
    T('1.05 lista vazia ou nula não quebra (regra das 9h30); item sem conversa conta como Zap, igual à rotina', al({}, null, 600).tx === '9h30' && al({}, {}, 600).ok === true && al(null, { c: [null] }, 9 * 60 + 30).ok === true && al(null, { c: [null, ['5511900000001']] }, 9 * 60 + 30).ok === false && al(null, { c: [null, ['5511900000001']] }, 10 * 60 + 5).tx === '10h05'); }
  const roda = async (o) => { const kv = new Map(), avisos = [], logs = []; const L = { c: o.c, r: {}, av: {} }; for (const [f, r] of (o.r || [])) L.r[f.slice(-8)] = { r, t: 1 }; kv.set('fupm:D', JSON.stringify(L)); kv.set('batida_viva', String(Date.now()));
    const DB = { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { if (/SELECT v FROM kv WHERE k = \?1/.test(sql)) return kv.has(a[0]) ? { v: kv.get(a[0]) } : null; if (/batida_viva/.test(sql)) return { v: kv.get('batida_viva') }; return null; }, async run() { if (/INSERT OR REPLACE INTO kv/.test(sql)) kv.set(a[0], a[1]); return {}; }, async all() { return { results: [] }; } }; return q; } };
    const ctx = { zelDia: () => 'D', log: async (e, c, l) => { logs.push(l); }, avisaNtfy: async (e, t, d) => { avisos.push([t, d]); return true; }, fupmAlarme890: al || (() => ({ ok: false, tx: '' })), fupmCedo899: async () => new Map() /* B899: nestes cenários ninguém entra antes das 9h35 */, hoje927: async () => new Set() /* B927: nestes cenários ninguém escreveu hoje */, naoMexe: async () => { throw new Error('não era para processar conversa'); } };
    const f = new Function(...Object.keys(ctx), cRoda + '; return fupmRoda;')(...Object.values(ctx)); await f(Object.assign({ DB }, o.env || {})); return { avisos, logs, L: JSON.parse(kv.get('fupm:D')) }; };
  const zap = n => Array.from({ length: n }, (_, i) => ['55119000000' + (10 + i), 'aaaaaaaaaaaaaaaaaaaaaa' + (10 + i)]), bm = n => Array.from({ length: n }, (_, i) => ['55119000001' + (10 + i), 'bm:C' + i]);
  hora(9, 31); let g = await roda({ c: zap(5) });
  T('1.10 o caso visto: 9h31, lista do Zap (que só começa 9h35), ninguém recebeu → SEM alarme', g.avisos.length === 0 && !g.L.av.alarme, g);
  hora(10, 6); g = await roda({ c: zap(5), r: zap(5).map(x => [x[0], 'já falou hoje']) });
  T('1.11 10h06 e ninguém recebeu nem foi ao agente → alarme, dizendo 10h05', g.avisos.length === 1 && /NÃO SAIU/.test(g.avisos[0][0]) && /já passou das 10h05 e nenhuma das 5 conversas/.test(g.avisos[0][1]) && !!g.L.av.alarme, g);
  hora(10, 6); g = await roda({ c: zap(5), r: [[zap(5)[0][0], 'enviado (sim)'], ...zap(5).slice(1).map(x => [x[0], 'já falou hoje'])] });
  T('1.12 10h06 com 1 enviado → sem alarme', g.avisos.length === 0 && !g.L.av.alarme, g);
  hora(10, 6); g = await roda({ c: zap(5), r: [[zap(5)[0][0], 'enviado pelo WhatsApp Web (janela do Zap fechada, sim)'], ...zap(5).slice(1).map(x => [x[0], 'janela fechada'])] });
  T('1.13 enviado pelo WhatsApp Web conta como enviado', g.avisos.length === 0, g);
  hora(9, 31); g = await roda({ c: zap(5), env: { B890: '0' } });
  T('1.14 B890 = 0: volta ao de antes (alarme às 9h31, dizendo 9h30)', g.avisos.length === 1 && /já passou das 9h30/.test(g.avisos[0][1]), g);
  hora(9, 31); g = await roda({ c: bm(5), r: bm(5).map(x => [x[0], 'janela fechada']) });
  T('1.15 lista só do Botmaker (começa 8h15): alarme às 9h30 continua', g.avisos.length === 1 && /já passou das 9h30/.test(g.avisos[0][1]), g);
  hora(10, 6); g = await roda({ c: zap(3), r: zap(3).map(x => [x[0], 'já falou hoje']) });
  T('1.16 lista pequena (3 ou menos) não dá alarme, como antes', g.avisos.length === 0, g);
  hora(10, 6); const L2 = await roda({ c: zap(5), r: zap(5).map(x => [x[0], 'já falou hoje']) }); T('1.17 o alarme sai uma vez por dia (marca gravada)', !!L2.L.av.alarme && L2.avisos.length === 1, L2);
  fixo = 0; }

// ═════ 2. ROBO_REFIN: a trava solta quando a simulação não sai ═════
{ const corpo = pega('function roboRefinLe', 'async function roboMargem(') + pega('const PORT_REFIN_MIN = 300;', '/* REFIN DO C6 PELA API') + pega('async function portC6RefinApi(', 'function portRefinPrevia(');
  const PED = 'Fulano de Teste (CPF 52998224725): simular no C6 Autorizador, sem gravar, o refinanciamento do contrato 90100000001 (parcela R$ 857,87) e dizer aqui quanto cai na conta dele';
  const sim = (o = {}) => ({ status: 'success', released_amount: 1750, rate: 1.8, installment: 857.87, term: 108, table_name: 'INVALIDEZ', ...o });
  async function roda(txt, o = {}) { const g = { post: [], ag: [], log: [], kv: o.kv || new Map(), ttl: o.ttl || new Map() };
    const D = { login: () => 'L', dorme: async () => {}, nc: async (m, c, d) => { if (m === 'POST') { g.post.push([c, d]); if (o.http) throw new Error('HTTP 429 Limite de requisições'); return { data: { execution_id: 'e1' } }; } return { data: o.exec || { status: 'completed', result: { simulations: [sim(o.sim)] } } }; } };
    const ctx = { portDeps: () => D, log: async (e, c, l) => { g.log.push(l); }, chamaClaude: async (...a) => { g.ag.push(a); }, kvGet1438: async (e, k) => g.kv.get(k) || null, kvPut1438: async (e, k, v, op) => { g.kv.set(k, v); g.ttl.set(k, op && op.expirationTtl); }, cpfOk: c => c === '52998224725', fcPost: async () => ({}), fcFicha: async () => o.ficha === undefined ? { beneficios: 1, nome: 'FULANO', nascimento: '24/09/1966', especie: '32', beneficio: '1234562150', renda: 2668.12, contratos: [] } : o.ficha, portN2: v => Math.round(v * 100) / 100, PORT_N: 108, PORT_INVAL: [32, 92, 4, 5, 6], portIdade: n => 2026 - +n.slice(0, 4), portNeg: () => o.neg || 0, refinEscolhe: () => null };
    g.r = await new Function(...Object.keys(ctx), corpo + '; return roboRefin;')(...Object.values(ctx))(o.env || {}, '5511900005571', 'c1', { cpf: '52998224725', nome: 'Fulano' }, txt); g.m = (g.ag[0] || [])[5] || ''; return g; }
  const KR = 'robor_5511900005571_90100000001';
  let K = new Map(), TT = new Map(); let g = await roda(PED, { kv: K, ttl: TT, http: 1 });
  T('2.01 o caso visto: a API não simulou (limite) → segue para a tela e a trava fica SOLTA por pouco tempo', g.r === 0 && !g.ag.length && K.get(KR) === 'livre' && TT.get(KR) === 60 && /segue para a tela \(pedido de novo do mesmo contrato simula outra vez\)/.test(g.log.join('|')), { r: g.r, k: [...K], t: [...TT], l: g.log });
  g = await roda(PED, { kv: K, ttl: TT });
  T('2.02 o agente pede de novo o mesmo contrato → agora SIMULA e devolve (antes: ignorado 30 min)', g.r === 1 && g.post.length === 1 && g.ag.length === 1 && /APROVADO/.test(g.m) && (K.get(KR) === '1' || K.get(KR) === g.m) && TT.get(KR) === 1800, { r: g.r, p: g.post.length, m: g.m, k: [...K] });
  g = await roda(PED, { kv: K, ttl: TT }); T('2.03 depois de simulado, repetir em 30 min continua não simulando de novo', !g.post.length && (/B942/.test(src) ? g.r === 1 && g.ag.length === 1 && g.m === K.get(KR) : g.r === 0 && !g.ag.length && K.get(KR) === '1'), { r: g.r, k: [...K] });   /* B942 (25/12): repetido em 30 min recebe o resultado guardado, sem simular de novo */
  K = new Map(); g = await roda(PED, { kv: K, ficha: { erro: 'fora' } }); T('2.04 FullConsig fora → trava solta', g.r === 0 && K.get(KR) === 'livre', [...K]);
  g = await roda(PED, { kv: K }); T('2.05 … e o pedido seguinte simula', g.r === 1 && g.post.length === 1, g.r);
  K = new Map(); g = await roda(PED.replace(' (parcela R$ 857,87)', ''), { kv: K }); T('2.06 faltou a parcela → trava solta (o agente pode pedir de novo com a parcela)', g.r === 0 && K.get(KR) === 'livre', { r: g.r, k: [...K], l: g.log });
  g = await roda(PED, { kv: K }); T('2.07 … pedido de novo com a parcela simula', g.r === 1 && /857,87/.test(g.m), g.m);
  K = new Map(); g = await roda(PED, { kv: K, exec: { status: 'failed', error: { category: 'bank_business', message: 'sem margem' } } }); T('2.08 recusa do banco (resposta de verdade) → agente avisado e a trava de 30 min fica', g.r === 1 && /NÃO aprovou/.test(g.m) && (K.get(KR) === '1' || K.get(KR) === g.m), { m: g.m, k: [...K] });
  K = new Map(); g = await roda(PED, { kv: K, http: 1, env: { B890: '0' } }); T('2.09 B890 = 0: como antes (trava fica, registro sem o trecho novo)', g.r === 0 && K.get(KR) === '1' && !/pedido de novo/.test(g.log.join('|')), { k: [...K], l: g.log });
  g = await roda(PED, { kv: K, env: { B890: '0' } }); T('2.10 B890 = 0: o pedido repetido é ignorado como antes', g.r === 0 && !g.post.length, g.r);
  K = new Map([[KR, 'livre']]); g = await roda(PED, { kv: K, env: { B890: '0' } }); T('2.11 B890 = 0 com marca "livre" guardada: vale como trava (comportamento antigo)', g.r === 0 && !g.post.length, g.r);
  K = new Map(); g = await roda(PED, { kv: K, http: 1 }); T('2.12 CPF inteiro não vai no registro', !/52998224725/.test(g.log.join('|')), g.log);
  K = new Map(); g = await roda('anexar no C6 o documento na proposta 980000001', { kv: K }); T('2.13 pedido que não é simulação de refin → nada gravado', g.r === 0 && !K.size, [...K]); }

// ═════ 3. fila automática de documentos ═════
{ const cT = pega('async function docAutoTenta(', '/* fase \'documento\' vista na evolução');
  const cS = tenta(() => pega('function docQuerSai890(', 'async function docQuerVarre(')); const cV = pega('async function docQuerVarre(', 'const DOC_RUIM_RE');
  T('3.00 a função que tira da fila existe', !!cS);
  const ESC = { erro: 'o cliente mandou 3 arquivos seguidos e não dá para saber quais são a frente e o verso — o agente foi chamado para escolher', escolha: 1 };
  const mundo = (o = {}) => { const g = { logs: [], cnt: [], avisos: [], lidas: [], fila: o.fila || [], pend: o.pend || [], nPend: 0 };
    const ctx = { escolhe932: async () => false /* B932: teste próprio */, docArqs: async (e, it, hh, desde) => { g.lidas.push([it.conv, desde]); const r = typeof o.arqs === 'function' ? o.arqs(it, desde) : o.arqs; if (r === 'throw') throw new Error('falha'); return r; }, docAviso: async (e, x) => { g.avisos.push(x); return 'rb'; }, log: async (e, c, l) => { g.logs.push(l); }, cntMais: async (e, k) => { g.cnt.push(k); }, docAutoTx: it => 'ANEXAR ' + it.num, d1x1438: async () => true, docLe: async () => { g.nPend++; return g.pend; }, docQuerLe: async () => g.fila, docQuerPoe: async (e, L) => { g.fila = L; g.gravou = 1; } };
    const mk = (corpo, nome) => new Function(...Object.keys(ctx), 'docQuerSai890', 'docAutoTenta', corpo + '; return ' + nome + ';');
    const sai = cS ? new Function(cS + '; return docQuerSai890;')() : (() => false); const tentaF = mk(cT, 'docAutoTenta')(...Object.values(ctx), sai, null); g.tenta = tentaF; g.varre = mk(cV, 'docQuerVarre')(...Object.values(ctx), sai, tentaF); g.sai = sai; return g; };
  const ag = RD(); const item = (num, x) => Object.assign({ banco: 'C6', num, canal: 'Zap', ref: '5511900000001', conv: 'aaaaaaaaaaaaaaaaaaaaaaaa', nome: 'FULANO', lerr: 1, t: ag - 50 * 60000, tv: 0, releia: 0 }, x || {});
  // docAutoTenta
  let g = mundo({ arqs: ESC }); let it = item('980000001'); let r1 = await g.tenta({ DB: 1 }, it, 0), n1 = g.logs.length; let r2 = await g.tenta({ DB: 1 }, it, 0), r3 = await g.tenta({ DB: 1 }, it, 0);
  T('3.01 o caso visto: "3 arquivos seguidos" avisa UMA vez (antes: a cada 2 min)', r1 === '' && r2 === '' && r3 === '' && n1 === 1 && g.logs.length === 1 && /3 arquivos seguidos/.test(g.logs[0]) && /espero a escolha das fotos; aviso uma vez só \(B890\)/.test(g.logs[0]) && !/conversa INTEIRA/.test(g.logs[0]), g.logs);
  T('3.02 o item fica marcado (esc890) e nada é mandado anexar', +it.esc890 > 0 && g.avisos.length === 0, it);
  g = mundo({ arqs: ESC }); it = item('980000001'); await g.tenta({ DB: 1, B890: '0' }, it, 0); await g.tenta({ DB: 1, B890: '0' }, it, 0);
  T('3.03 B890 = 0: como antes (avisa toda vez, com o texto antigo, sem marca)', g.logs.length === 2 && /conversa INTEIRA a cada 2 min/.test(g.logs[1]) && !it.esc890 && it.lerr === 1, { l: g.logs, it });
  g = mundo({ arqs: { erro: 'HTTP 401 ao ler a conversa' } }); it = item('980000001'); await g.tenta({ DB: 1 }, it, 0); await g.tenta({ DB: 1 }, it, 0);
  T('3.04 leitura que FALHOU de verdade continua avisando e marcando erro (B535 intacto)', g.logs.length === 2 && /conversa INTEIRA a cada 2 min/.test(g.logs[0]) && it.lerr === 1 && !it.esc890, { l: g.logs, it });
  g = mundo({ arqs: 'throw' }); it = item('980000001', { lerr: 0 }); await g.tenta({ DB: 1 }, it, 0); T('3.05 leitura que quebrou: erro marcado, sem aviso (como antes)', it.lerr === 1 && g.logs.length === 0 && !it.esc890, it);
  g = mundo({ arqs: { erro: 'sem arquivo', vazio: 1 } }); it = item('980000001'); await g.tenta({ DB: 1 }, it, 0); T('3.06 conversa lida e sem arquivo: sem erro e sem aviso (como antes)', it.lerr === 0 && g.logs.length === 0, it);
  g = mundo({ arqs: { arqs: [{ id: 'a' }, { id: 'b' }] } }); it = item('980000001'); const ra = await g.tenta({ DB: 1 }, it, 0); T('3.07 achou 2 arquivos: manda anexar como antes', ra === 'anexando' && g.avisos.length === 1 && g.avisos[0].arqs.length === 2 && it.lerr === 0 && /ORDEM AO ROBÔ/.test(g.logs[0]), { ra, l: g.logs });
  g = mundo({ arqs: (i, d) => g.lidas.length <= 1 ? ESC : { arqs: [{ id: 'n1' }, { id: 'n2' }] } }); it = item('980000001'); await g.tenta({ DB: 1 }, it, 0); const rb = await g.tenta({ DB: 1 }, it, 0); T('3.08 depois das 3 fotos o cliente manda 2 certas: anexa normalmente', rb === 'anexando' && g.avisos.length === 1, { rb, l: g.logs });
  // docQuerSai890
  if (cS) { const s = mundo().sai; const q = item('980000001'); const p = x => Object.assign({ id: '980000001', num: '980000001', banco: 'C6', t: ag - 10 * 60000, t0: ag - 40 * 60000, rb: 3 }, x || {});
    T('3.20 pedido de anexar mais novo com fotos escolhidas → sai', s([p({ escolha: ['f1', 'f2'] })], q) === true);
    T('3.21 pedido mais novo em que o robô anexou (rb 2) → sai', s([p({ rb: 2 })], q) === true);
    T('3.22 pedido mais novo que só falhou (rb 3, sem escolha) → fica', s([p()], q) === false && s([p({ escolha: [] })], q) === false);
    T('3.23 pedido ANTIGO (de antes de entrar na fila) → fica, mesmo com rb 2 ou escolha (o banco pediu documento de novo)', s([p({ rb: 2, escolha: ['f1'], t: ag - 3 * 3600000, t0: ag - 30 * 3600000 })], q) === false);
    T('3.24 pedido criado antes e mexido depois (nova ordem) → sai', s([p({ escolha: ['f1', 'f2'], t0: ag - 30 * 3600000, t: ag - 5 * 60000 })], q) === true);
    T('3.25 outra proposta ou outro banco → fica', s([p({ num: '980000002', id: '980000002', escolha: ['f1'] })], q) === false && s([p({ banco: 'Quali', escolha: ['f1'] })], q) === false);
    T('3.26 lista vazia, nula ou com buraco não quebra', s([], q) === false && s(null, q) === false && s([null, undefined, {}], q) === false); }
  // docQuerVarre
  const P = x => Object.assign({ id: '980000001', num: '980000001', banco: 'C6', t: ag - 10 * 60000, t0: ag - 40 * 60000, rb: 3, escolha: ['f1', 'f2'] }, x || {});
  g = mundo({ arqs: ESC, fila: [item('980000001'), item('980000002')], pend: [P()] }); let n = await g.varre({ DB: 1 });
  T('3.30 o caso visto: a proposta com as fotos já escolhidas sai da fila sem ler a conversa; a outra fica', g.fila.length === 1 && g.fila[0].num === '980000002' && g.lidas.length === 1 && n === 1 && g.gravou === 1, { f: g.fila.map(x => x.num), l: g.lidas });
  T('3.31 … com 1 linha no registro e o contador', g.logs.filter(l => /980000001.*sai da fila automática \(B890\)/.test(l)).length === 1 && g.cnt.includes('b890_sai'), { l: g.logs, c: g.cnt });
  T('3.32 … e a que ficou avisa uma vez só', g.logs.filter(l => /980000002.*3 arquivos seguidos/.test(l)).length === 1 && +g.fila[0].esc890 > 0, g.logs);
  g.fila.forEach(x => { x.tv = 0; }); g.logs.length = 0; await g.varre({ DB: 1 }); g.fila.forEach(x => { x.tv = 0; }); await g.varre({ DB: 1 });
  T('3.33 nas voltas seguintes: continua na fila, é lida, e NÃO avisa de novo', g.fila.length === 1 && g.logs.length === 0 && g.lidas.length === 3, { l: g.logs, n: g.lidas.length });
  g = mundo({ arqs: ESC, fila: [item('980000001')], pend: [P()] }); await g.varre({ DB: 1, B890: '0' });
  T('3.34 B890 = 0: como antes (fica na fila, avisa, não lê o doc_pend)', g.fila.length === 1 && g.nPend === 0 && /conversa INTEIRA/.test(g.logs[0] || ''), { l: g.logs, n: g.nPend });
  g = mundo({ arqs: ESC, fila: [item('980000001', { releia: 1 })], pend: [] }); await g.varre({ DB: 1 });
  T('3.35 "3 fotos" com a releitura ligada: a releitura da conversa inteira desliga (não é erro de leitura)', g.fila.length === 1 && g.fila[0].releia === 0 && g.lidas[0][1] === 0, g.fila);
  g.fila[0].tv = 0; await g.varre({ DB: 1 }); T('3.36 … e a leitura seguinte olha só o que chegou depois de entrar na fila', g.lidas.length === 2 && g.lidas[1][1] > 0, g.lidas);
  g = mundo({ arqs: ESC, fila: [item('980000001', { releia: 1 })], pend: [] }); await g.varre({ DB: 1, B890: '0' }); T('3.37 B890 = 0: a releitura continua ligada como antes', g.fila[0].releia === 1, g.fila);
  g = mundo({ arqs: { erro: 'HTTP 401' }, fila: [item('980000001', { releia: 1 })], pend: [] }); await g.varre({ DB: 1 }); g.fila[0].tv = 0; await g.varre({ DB: 1 });
  T('3.38 leitura que falha: a releitura da conversa inteira CONTINUA (B535 intacto)', g.fila[0].releia === 1 && g.lidas.every(x => x[1] === 0) && g.logs.length === 2, { f: g.fila, l: g.lidas });
  g = mundo({ arqs: { erro: 'sem arquivo', vazio: 1 }, fila: [item('980000001', { releia: 1 })], pend: [] }); await g.varre({ DB: 1 }); T('3.39 leu e não achou: a releitura desliga (como antes)', g.fila[0].releia === 0, g.fila);
  g = mundo({ arqs: { arqs: [{ id: 'a' }, { id: 'b' }] }, fila: [item('980000001')], pend: [] }); await g.varre({ DB: 1 }); T('3.40 achou arquivo: manda anexar e sai da fila (como antes)', g.fila.length === 0 && g.avisos.length === 1, g.fila);
  g = mundo({ arqs: ESC, fila: [item('980000001', { t: ag - 49 * 3600000 })], pend: [] }); await g.varre({ DB: 1 }); T('3.41 item com mais de 48 h sai (como antes)', g.fila.length === 0 && g.lidas.length === 0, g.fila);
  g = mundo({ arqs: ESC, fila: [item('980000001', { tv: ag - 30000 })], pend: [] }); await g.varre({ DB: 1 }); T('3.42 lido há menos de 2 min: espera (como antes)', g.fila.length === 1 && g.lidas.length === 0, g.lidas);
  g = mundo({ arqs: ESC, fila: [item('980000001', { tv: ag - 30000 })], pend: [P()] }); await g.varre({ DB: 1 }); T('3.43 proposta com pedido pronto sai mesmo sem ser a vez de ler', g.fila.length === 0 && g.lidas.length === 0, g.fila);
  g = mundo({ arqs: ESC, fila: [item('980000001')], pend: [P({ t: ag - 3 * 3600000, t0: ag - 30 * 3600000, rb: 2 })] }); await g.varre({ DB: 1 }); T('3.44 pedido antigo (o banco pediu documento de novo): a fila continua olhando', g.fila.length === 1 && g.lidas.length === 1, g.fila);
  g = mundo({ arqs: ESC, fila: [], pend: [P()] }); n = await g.varre({ DB: 1 }); T('3.45 fila vazia: não lê nada', n === 0 && g.nPend === 0 && !g.gravou, g.nPend); }

// ═════ 4. encaixe ═════
T('4.01 chave B890 nos três pontos', (src.match(/env\.B890\) \|\| '1'\) !== '0'/g) || []).length >= 5, (src.match(/env\.B890\) \|\| '1'\) !== '0'/g) || []).length);
T('4.02 o alarme antigo (9h30 fixo) saiu da rotina', !src.includes("if (hm >= 9 * 60 + 30 && !L.av.alarme) {") && src.includes('const a890 = fupmAlarme890(env, L, hm); if (a890.ok && !L.av.alarme) {'));
T('4.03 as conversas do Zap continuam começando às 9h35 (desde a B899, menos as que têm a janela de 24 h fechando de manhã)', src.includes('if (!bm && hm < 9 * 60 + 35) continue;') || src.includes('const c899 = !bm && hm < 9 * 60 + 35; if (c899 && (!cedo899.has(fone.slice(-8)) || (R0 && +R0.d899 > ag))) continue;'));
console.log(`B890: ${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
