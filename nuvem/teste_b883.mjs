// Teste da B883 (plantão 24/12, rodada das 07:53): o freio "mesmo cliente e mesmo assunto em 2 min" jogava fora a 2ª mensagem
// do cliente nas chamadas do aumento (a chamada vem sem o texto do cliente e o motivo começa sempre igual).
// Caso real (dados inventados aqui): o agente perguntou "10h ou 11h?", a cliente respondeu "10" 40 s depois e ninguém foi chamado.
// uso: TZ=UTC node --no-warnings nuvem/teste_b883.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const SEG = 1000, MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const ARQ = '/tmp/worker_b883_teste_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const WORKER883 = {') + '\nexport { chamaClaude, aumAgente, b883Fala, b883Corte };\n');
const W = await import(ARQ); try { fs.unlinkSync(ARQ); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 1500)); } };
const FONE = '5511970008830', CONV = 'aaaaaaaaaaaaaaaaaaaa8830', FONE2 = '5511970008831', CONV2 = 'aaaaaaaaaaaaaaaaaaaa8831';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
const msg = (autor, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const mk = sql => { const faz = a => ({ bind(...x) { return faz(x); }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }); return faz([]); };
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste883/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare: mk, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const S = { ms: {}, ag: [] }; S.ms[CONV] = []; S.ms[CONV2] = [];
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { const c = (/\/conversations\/([0-9a-f]{24})\/messages/.exec(u) || [])[1]; if (c) return R({ messages: S.ms[c] || [] }); if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: /8831/.test(u) ? CONV2 : CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (m === 'POST') return R({ ok: true }); return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const fire = () => { try { return JSON.parse(KVM.get('log:fire') || '[]'); } catch (e) { return []; } };
  const f2 = () => { try { return JSON.parse(KVM.get('log:f2') || '[]'); } catch (e) { return []; } };
  // o agente termina o cliente (a rota do agente marca "livre") e deixa a resposta e a nota na conversa
  const agenteFez = (seg, resposta, fone = FONE, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('atendente', resposta)); S.ms[conv].push(msg('comentario', '🧑‍💻 AGENTE NUVEM — respondi; esperando o cliente.')); try { db.prepare('UPDATE ag SET livre = ? WHERE fone = ?').run(AGORA, fone); } catch (e) {} };
  const cliente = (seg, tx, conv = CONV) => { AGORA += seg * SEG; S.ms[conv].push(msg('usuario', tx)); return tx; };
  return { env, S, KVM, cnt, fire, f2, agenteFez, cliente };
}
const A0 = (fone = FONE, conv = CONV) => ({ fone, fEnvio: fone, conv, sid: 'sid-teste', nome: 'maria', nm: 'Maria', cpf: '11122233344', banco: 'QUALIBANK', parc: 60.21, libOf: '2.635,21', parcOf: '60,21', st: 'oferta', origem: 'sem' });
const OFERTA = tx => 'A nuvem mandou a oferta do aumento (responder SIM para garantir) e o cliente escreveu: "' + tx.slice(0, 200) + '". Responda curto e, se ele quiser garantir, diga para responder SIM (a nuvem digita e manda o link).';
const LINK = tx => 'O cliente tem o link do aumento sem assinar e escreveu: "' + tx.slice(0, 200) + '". Ajude a abrir o link e confirmar pelo celular (reenvie o link se precisar).';
const PERG = 'Tranquilo, Maria! Te chamo às 10h ou às 11h, qual fica melhor?';
const segurou = M => M.fire().filter(x => /mesmo cliente e mesmo assunto há menos de 2 min/.test(x)).length;

// ───────── A. o caso real: resposta à pergunta do agente 40 s depois ─────────
let M = mundo();
let tx = M.cliente(0, 'Não consegui fazer agora estou em trabalho assim que der eu faço'); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('A01 1ª mensagem do cliente: o agente é chamado e RECEBE a fala dela', M.S.ag.length === 1 && /o cliente escreveu: "Não consegui fazer agora estou em trabalho assim que der eu faço"\. Responda curto/.test(M.S.ag[0]), { n: M.S.ag.length, fire: M.fire(), tx: M.S.ag[0] });
M.agenteFez(23, PERG);
tx = M.cliente(19, '10'); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('A02 resposta "10" 42 s depois da 1ª chamada, agente já livre: o agente é chamado DE NOVO', M.S.ag.length === 2 && /o cliente escreveu: "10"/.test(M.S.ag[1] || ''), { n: M.S.ag.length, fire: M.fire() });
T('A03 …sem a linha "mesmo cliente e mesmo assunto"', segurou(M) === 0, M.fire());
T('A04 …com a linha da B883 no registro e o contador', M.fire().some(x => /8830 B883: mesmo assunto há 42 s, mas a fala do cliente é outra → o agente é chamado/.test(x)) && M.cnt('b883_passou') === 1, { fire: M.fire(), c: M.cnt('b883_passou') });
T('A05 …e as duas linhas "agente chamado" do aumento no registro', M.f2().filter(x => /8830 AUMENTO: agente chamado: /.test(x)).length === 2, M.f2());

// ───────── B. o freio continua valendo para a MESMA fala ─────────
M = mundo(); tx = M.cliente(0, 'Como faço para assinar?'); await W.aumAgente(M.env, A0(), LINK(tx)); M.agenteFez(20, 'É só abrir o link e seguir as telas. Conseguiu abrir?');
M.cliente(15, 'Como faço para assinar?'); await W.aumAgente(M.env, A0(), LINK('Como faço para assinar?'));
T('B01 a mesma fala em 2 min: NÃO chama de novo (freio de chamada em dobro)', M.S.ag.length === 1 && segurou(M) === 1 && M.cnt('b883_passou') === 0, { n: M.S.ag.length, fire: M.fire() });
M.cliente(10, '  como FAÇO   para assinar? '); await W.aumAgente(M.env, A0(), LINK('  como FAÇO   para assinar? '));
T('B02 a mesma fala com maiúsculas e espaços diferentes: também é a mesma', M.S.ag.length === 1 && segurou(M) === 2, { n: M.S.ag.length, fire: M.fire() });
AGORA += 2 * MIN; M.S.ms[CONV].push(msg('usuario', 'Como faço para assinar?')); await W.aumAgente(M.env, A0(), LINK('Como faço para assinar?'));
T('B03 a mesma fala depois de 2 min: chama', M.S.ag.length === 2, { n: M.S.ag.length, fire: M.fire() });

// ───────── C. agente ainda atendendo: 1 sessão por cliente, como antes ─────────
M = mundo(); tx = M.cliente(0, 'Não consegui abrir'); await W.aumAgente(M.env, A0(), LINK(tx));
tx = M.cliente(30, 'Apareceu uma tela azul'); await W.aumAgente(M.env, A0(), LINK(tx));
T('C01 2ª mensagem 30 s depois com o agente AINDA atendendo: fica guardada (não abre 2ª sessão)', M.S.ag.length === 1 && M.fire().some(x => /já foi chamado para este cliente há 30 s → esta chamada sai quando ele terminar ou em 90 s/.test(x)) && !!M.KVM.get('ag_pend_' + FONE), { n: M.S.ag.length, fire: M.fire() });
T('C02 …e isso não conta como B883', M.cnt('b883_passou') === 0 && segurou(M) === 0);

// ───────── D. chave desligada: igual a antes ─────────
M = mundo({ env: { B883: '0' } }); tx = M.cliente(0, 'Não consegui fazer agora'); await W.aumAgente(M.env, A0(), OFERTA(tx)); M.agenteFez(23, PERG); tx = M.cliente(19, '10'); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('D01 B883 = 0: a 2ª fala em 2 min é segurada como antes (o defeito)', M.S.ag.length === 1 && segurou(M) === 1 && M.cnt('b883_passou') === 0, { n: M.S.ag.length, fire: M.fire() });
T('D02 B883 = 0: a função não devolve nada', W.b883Fala({ B883: '0' }, '', OFERTA('10')) === '');

// ───────── E. chamadas COM o texto do cliente (caminho de sempre): nada muda ─────────
M = mundo(); M.cliente(0, 'quero saber do meu emprestimo'); let r1 = await W.chamaClaude(M.env, AGORA, FONE, 'Maria', CONV, 'escreveu depois do pedido', 'quero saber do meu emprestimo', 'Zap'); M.agenteFez(20, 'Claro! Qual é a sua dúvida?');
M.cliente(15, 'quando cai o dinheiro'); let r2 = await W.chamaClaude(M.env, AGORA, FONE, 'Maria', CONV, 'escreveu depois do pedido', 'quando cai o dinheiro', 'Zap');
T('E01 com texto, 2 falas diferentes em 2 min: as 2 chamam (como antes) e a B883 não entra', M.S.ag.length === 2 && M.cnt('b883_passou') === 0 && !M.fire().some(x => /B883/.test(x)), { r1, r2, fire: M.fire() });
M.agenteFez(20, 'Cai em até 2 dias úteis depois da averbação. Posso ajudar em mais alguma coisa?'); M.cliente(10, 'quando cai o dinheiro'); let r3 = await W.chamaClaude(M.env, AGORA, FONE, 'Maria', CONV, 'escreveu depois do pedido', 'quando cai o dinheiro', 'Zap');
T('E02 com texto, a mesma fala em 2 min: segura (como antes)', M.S.ag.length === 2 && r3 === 'mesmo cliente há menos de 2 min', { r3, fire: M.fire() });
T('E03 com texto a função não devolve nada (a chave é a de antes)', W.b883Fala({}, 'oi', OFERTA('10')) === '');

// ───────── F. chamada sem texto e sem fala citada: nada muda ─────────
M = mundo(); M.cliente(0, 'sim'); const DIG = 'A digitação do aumento (operação New Corban 123) não terminou em 10 min. Conferir na lista de propostas antes de refazer e mandar o link ao cliente.';
await W.aumAgente(M.env, A0(), DIG); M.agenteFez(20, 'Já estou vendo o seu link, só um instante. Pode aguardar?'); AGORA += 30 * SEG; await W.aumAgente(M.env, A0(), DIG);
T('F01 motivo sem fala do cliente, repetido em 2 min: segura (como antes)', M.S.ag.length === 1 && segurou(M) === 1 && M.cnt('b883_passou') === 0, { n: M.S.ag.length, fire: M.fire() });
tx = M.cliente(10, 'e o meu link?'); await W.aumAgente(M.env, A0(), LINK(tx));
T('F02 depois de chamada sem fala, o cliente escreve em 2 min: chama (B883)', M.S.ag.length === 2 && M.cnt('b883_passou') === 1, { n: M.S.ag.length, fire: M.fire() });

M.agenteFez(15, 'Segue o seu link de novo. Conseguiu abrir?'); AGORA += 10 * SEG; await W.aumAgente(M.env, A0(), DIG);
T('F03 chamada sem fala logo depois de uma com fala (mesmo assunto em 2 min): segura, como antes', M.S.ag.length === 2 && segurou(M) === 2, { n: M.S.ag.length, fire: M.fire() });

// ───────── G. clientes diferentes não se misturam ─────────
M = mundo(); M.cliente(0, 'oi tudo bem', CONV); await W.aumAgente(M.env, A0(), OFERTA('oi tudo bem')); M.cliente(5, 'oi tudo bem', CONV2); await W.aumAgente(M.env, A0(FONE2, CONV2), OFERTA('oi tudo bem'));
T('G01 a mesma fala de 2 clientes diferentes: os 2 são atendidos', M.S.ag.length + db.prepare('SELECT COUNT(*) AS n FROM agq').get().n >= 2 && segurou(M) === 0, { n: M.S.ag.length, fire: M.fire() });

// ───────── H. a função sozinha ─────────
const F = (m, t) => W.b883Fala({}, t || '', m);
T('H01 fala diferente → marca diferente', F(OFERTA('10')) && F(OFERTA('10')) !== F(OFERTA('11')) && F(OFERTA('10')) !== F(OFERTA('Não consegui')));
T('H02 mesma fala → mesma marca, qualquer que seja o resto do motivo', F(OFERTA('10')) === F(LINK('10')) && F(OFERTA('10') + ' · HORA DA CHAMADA (Brasília): 07:42') === F(OFERTA('10') + ' · HORA DA CHAMADA (Brasília): 07:43'));
T('H03 maiúsculas e espaços não mudam a marca', F(OFERTA('Sim  Quero')) === F(OFERTA(' sim quero ')));
T('H04 motivo sem fala citada → vazio', F(DIG) === '' && F('') === '' && F(null) === '');
T('H05 fala vazia → vazio', F(OFERTA('')) === '' && F(OFERTA('   ')) === '');
T('H06 fala com aspas dentro não quebra', /^_[0-9a-z]+$/.test(F(OFERTA('ele disse "ok" e sumiu'))) && F(OFERTA('ele disse "ok" e sumiu')) !== F(OFERTA('ele disse "não" e sumiu')));
T('H07 número solto depois de outro pedido (AUM_NUMDUV): usa a resposta', F('O cliente respondeu "1", mas antes tinha escrito outra coisa: "quero a portabilidade". Esse número pode ser resposta ao menu do bot') === F(OFERTA('1')));
T('H08 formato da marca: _ + letras e números (cabe na chave do KV)', /^_[0-9a-z]{1,8}$/.test(F(OFERTA('Não consegui fazer agora estou em trabalho'))));
T('H09 fala de 200 letras', /^_[0-9a-z]{1,8}$/.test(F(OFERTA('a'.repeat(200)))) && F(OFERTA('a'.repeat(200))) !== F(OFERTA('a'.repeat(199) + 'b')));

// ───────── I. o agente recebe o PORQUÊ da chamada do aumento (o corte de 400 letras caía antes) ─────────
const motAg = t => (/ · motivo: ([\s\S]*?)(?:\nPADRÃO DE CADASTRO| · mensagem: |$)/.exec(String(t || '')) || [])[1] || '';
M = mundo(); tx = M.cliente(0, 'x'.repeat(200)); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('I01 fala de 200 letras: chega inteira ao agente', M.S.ag.length === 1 && M.S.ag[0].includes('o cliente escreveu: "' + 'x'.repeat(200) + '"'), { tx: M.S.ag[0] });
T('I02 …e a regra do começo do motivo continua lá (não fale prazo/mês)', /⛔ NÃO fale prazo\/mês de cair/.test(M.S.ag[0]) && /banco QUALIBANK, oferta R\$ 2\.635,21 em 108x de R\$ 60,21; passo: oferta; doc AUMENTO-SALARIO-PRE-PROPOSTA\)\. A nuvem mandou a oferta/.test(M.S.ag[0]), { tx: M.S.ag[0] });
T('I03 …o motivo que vai ao agente não passa de 1.000 letras e o texto inteiro não passa de 4.000', motAg(M.S.ag[0]).length > 400 && motAg(M.S.ag[0]).length <= 1000 && M.S.ag[0].length <= 4000, { n: motAg(M.S.ag[0]).length, t: M.S.ag[0].length });
M = mundo(); M.cliente(0, 'sim'); await W.aumAgente(M.env, A0(), 'A digitação do aumento não gravou no QUALIBANK: conta inválida para o convênio. Resolver pela regra (outro banco / pedir dado ao cliente).');
T('I04 motivo sem fala (erro da digitação): chega ao agente com o erro e o CPF', M.S.ag.length === 1 && /A digitação do aumento não gravou no QUALIBANK: conta inválida para o convênio\. Resolver pela regra \(outro banco \/ pedir dado ao cliente\)\. CPF 11122233344\./.test(M.S.ag[0]), { tx: M.S.ag[0] });
M = mundo(); M.cliente(0, 'não abre'); await W.aumAgente(M.env, Object.assign(A0(), { st: 'link', proposta: 'QUA0000000001', link: 'https://exemplo.invalid/assinar/' + 'k'.repeat(60) }), LINK('não abre o link, fica carregando e volta para a tela do começo'));
T('I05 com proposta e link no começo do motivo (começo mais comprido): a fala ainda chega', M.S.ag.length === 1 && M.S.ag[0].includes('escreveu: "não abre o link, fica carregando e volta para a tela do começo"') && M.S.ag[0].includes('link https://exemplo.invalid/assinar/'), { tx: M.S.ag[0] });
M = mundo({ env: { B883_MOT: '0' } }); tx = M.cliente(0, 'Não consegui fazer agora'); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('I06 B883_MOT = 0: o motivo volta a ser cortado em 400 (o agente não recebe a fala) — o defeito', M.S.ag.length === 1 && !/Não consegui fazer agora/.test(M.S.ag[0]) && motAg(M.S.ag[0]).length === 400, { n: motAg(M.S.ag[0]).length });
M.agenteFez(23, PERG); tx = M.cliente(19, '10'); await W.aumAgente(M.env, A0(), OFERTA(tx));
T('I07 B883_MOT = 0 não desliga a 1ª parte (a 2ª fala chama o agente)', M.S.ag.length === 2 && M.cnt('b883_passou') === 1, { n: M.S.ag.length });
M = mundo(); M.cliente(0, 'oi'); const LONGO = 'escreveu depois do pedido — ' + 'regra '.repeat(120);
await W.chamaClaude(M.env, AGORA, FONE, 'Maria', CONV, LONGO, 'oi', 'Zap');
T('I08 motivo comprido que NÃO é do aumento: continua cortado em 400', M.S.ag.length === 1 && motAg(M.S.ag[0]).length === 400, { n: motAg(M.S.ag[0]).length, tx: M.S.ag[0] });
const PRE = 'AUMENTO DE SALÁRIO INSS (pré-proposta …; passo: oferta; doc AUMENTO-SALARIO-PRE-PROPOSTA). ';
T('I09 corte: 320 letras depois do começo fixo', W.b883Corte({}, PRE + 'x'.repeat(900)) === PRE.length + 320 && W.b883Corte({}, 'x'.repeat(40) + PRE) === 400);
T('I10 corte: nunca menos de 400 nem mais de 1.000', W.b883Corte({}, 'AUMENTO DE SALÁRIO INSS (doc AUMENTO-SALARIO-PRE-PROPOSTA). x') === 400 && W.b883Corte({}, 'AUMENTO DE SALÁRIO INSS (' + 'y'.repeat(900) + 'doc AUMENTO-SALARIO-PRE-PROPOSTA). x') === 1000);
T('I11 corte: motivo do aumento sem o fim do começo fixo, outro motivo, vazio → 400', W.b883Corte({}, 'AUMENTO DE SALÁRIO INSS (sem fim') === 400 && W.b883Corte({}, 'CLIENTE SEM RESPOSTA HÁ 12 MIN') === 400 && W.b883Corte({}, '') === 400 && W.b883Corte({}, null) === 400);
T('I12 corte: chaves desligadas → 400', W.b883Corte({ B883: '0' }, PRE + 'x'.repeat(900)) === 400 && W.b883Corte({ B883_MOT: '0' }, PRE + 'x'.repeat(900)) === 400);

console.log('teste_b883: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
