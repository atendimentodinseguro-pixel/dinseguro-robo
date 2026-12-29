// Teste SEM ENVIO do B861 (plantão do engenheiro 23/12):
// (1) a nuvem guarda o estado de cada aba do robô que vem na batida (robô 17.90) — só leitura;
// (2) a linha "B675 aumento NÃO entrou na oferta completa" diz o motivo e só vira falha quando é erro passageiro do banco ou motivo desconhecido.
// uso: node --no-warnings nuvem/teste_b861.mjs   (W8SRC=arquivo para testar outra cópia do worker)
// Sem cliente real: nomes, telefones, CPFs e números inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const s = fs.readFileSync(SRC, 'utf8');
const src = s.replace('export default {', 'const WORKER8 = {') + '\nexport { WORKER8, abas861, aumMot861, AUM_VELHO861, aumNaOferta675, aumJuntoItem, aumPoe, aumLe, pecasLe, pecasFalta };\n';
const tmp = '/tmp/worker_b861_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };

function mundo(opt = {}) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map(); const M = { sims: 0 };
  const env = Object.assign({ B1216: '0', /* regra nova: teste_b1216 */ ZR_API_KEY: 'x', NC_TOKEN: 'y', SEGREDO_URL: 'seg', AG_URL: '', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, String(v)); }, async delete(k) { kv.delete(k); }, async list() { return { keys: [] }; } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, opt.env || {});
  globalThis.fetch = async (u) => { u = String(u); if (/simulate-margin/.test(u)) { M.sims++; if (opt.sim) return opt.sim(u); } return new Response('{}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const pecas = () => { const r = db.prepare("SELECT v FROM kv WHERE k = 'pecas'").get(); return r ? JSON.parse(r.v) : null; };
  const falhas = () => db.prepare('SELECT cat, linha FROM falhas ORDER BY id').all();
  const f2 = () => { try { return JSON.parse(kv.get('log:f2') || '[]'); } catch (e) { return []; } };
  return { env, db, kv, M, pecas, falhas, f2 };
}
const bate = (m, corpo) => W.WORKER8.fetch(new Request('https://x/batida/seg', { method: 'POST', body: JSON.stringify(corpo) }), m.env, { waitUntil() {} });
const AB = { zap: { m: 0, p: '/chat/#', v: '17.90', c: 40, o: 0 }, c6: { m: 3, p: '/WebAutorizador/Login/AC.UI.LOGIN.aspx', v: '17.90', c: 63, o: 3, pw: 1, h: 1 }, quali: { m: 0, p: '/loans', v: '17.89', c: 5, o: 0 }, nc: { m: 20 }, daycoval: { m: -1 }, wa: { m: -1 }, mc: { m: 1, p: '/search/#', v: '17.90', c: 9, o: 1 } };

/* ---------- 1. estado das abas ---------- */
{ let m = mundo(); let r = await bate(m, { t: Date.now(), pap: ['tudo'], mcMin: 0, zrMin: 2, ab: AB, c6e: 70 }); let p = m.pecas();
  T('1.1 a batida continua respondendo e guardando as peças de sempre', r.status === 200 && p && Array.isArray(p.pap) && p.pap[0] === 'tudo' && p.mc === 0 && p.zr === 2 && p.t > 0, p);
  T('1.2 o estado de cada aba fica guardado', p.ab && p.ab.c6.m === 3 && p.ab.c6.pw === 1 && p.ab.c6.h === 1 && p.ab.c6.c === 63 && p.ab.c6.o === 3 && p.ab.c6.v === '17.90' && p.ab.c6.p === '/WebAutorizador/Login/AC.UI.LOGIN.aspx' && p.ab.quali.v === '17.89' && p.ab.nc.m === 20 && !('p' in p.ab.nc) && p.ab.daycoval.m === -1, p.ab);
  T('1.3 minutos desde a última leitura da esteira do C6', p.c6e === 70, p.c6e);
  T('1.4 a leitura das peças (aviso de aba fechada) não muda com os campos novos', JSON.stringify(W.pecasFalta(p)) === JSON.stringify(W.pecasFalta({ t: p.t, pap: p.pap, mc: p.mc, zr: p.zr })) && (await W.pecasLe(m.env)).ab.c6.m === 3);
  m = mundo(); await bate(m, { t: Date.now(), pap: ['tudo'], mcMin: 0, zrMin: 0 }); p = m.pecas();
  T('1.5 robô antigo (sem o estado das abas): o registro fica exatamente como antes', p && Object.keys(p).sort().join() === 'mc,pap,t,zr', p);
  m = mundo({ env: { B861: '0' } }); await bate(m, { t: Date.now(), pap: ['tudo'], mcMin: 0, zrMin: 0, ab: AB, c6e: 70 }); p = m.pecas();
  T('1.6 B861 = 0: o registro fica exatamente como antes', p && Object.keys(p).sort().join() === 'mc,pap,t,zr', p);
  m = mundo(); await bate(m, { t: Date.now(), mcMin: 0, ab: AB }); T('1.7 batida sem a lista de peças continua sem gravar o registro', m.pecas() === null);
  T('1.8 abas861: sem campo, com lista ou com lixo → nada', JSON.stringify([W.abas861({}, {}), W.abas861({}, { ab: [1] }), W.abas861({}, { ab: 'x' }), W.abas861({}, null)]) === '[{},{},{},{}]');
  const suja = W.abas861({}, { ab: { 'c6': { m: 1e9, p: '/a b?x=1&y=<script>"' + 'z'.repeat(200), v: '17.90<x>abcdefghij', c: -50, o: 'abc', pw: 'sim', h: 0 }, 'NOME GRANDE': { m: 1 }, ['x'.repeat(11)]: { m: 1 }, nulo: null, n1: 5, ok1: { m: '7' } }, c6e: '12.6' });
  T('1.9 números presos entre -1 e 9999, página só com letras, / . # - e cortada em 70, versão só dígitos e ponto', suja.ab.c6.m === 9999 && suja.ab.c6.c === -1 && suja.ab.c6.o === 0 && suja.ab.c6.p.length === 70 && /^[\w\/.#-]+$/.test(suja.ab.c6.p) && suja.ab.c6.v === '17.90' && suja.ab.c6.pw === 1 && !('h' in suja.ab.c6), suja.ab.c6);
  T('1.10 nome de site estranho, nulo ou que não é objeto fica de fora', Object.keys(suja.ab).sort().join() === 'c6,ok1' && suja.ab.ok1.m === 7 && suja.c6e === 13, suja);
  T('1.11 sem o campo c6e → -1 (nunca lida)', W.abas861({}, { ab: { c6: { m: 0 } } }).c6e === -1);
  const muitos = {}; for (let i = 0; i < 30; i++) muitos['s' + i] = { m: i }; T('1.12 no máximo 10 sites', Object.keys(W.abas861({}, { ab: muitos }).ab).length === 10);
  T('1.13 nenhum campo além dos combinados é guardado', (() => { const x = W.abas861({}, { ab: { c6: { m: 1, p: '/x', v: '1', c: 1, o: 1, cpf: '11144477735', nome: 'Fulana', extra: { a: 1 } } }, c6e: 1, outro: 'x' }); return Object.keys(x).sort().join() === 'ab,c6e' && Object.keys(x.ab.c6).sort().join() === 'c,m,o,p,v'; })());
}

/* ---------- 2. o motivo do B675 ---------- */
const VELHO = 'fora da régua do aumento ou o banco não deu oferta — ver log:aum';
T('2.1 texto antigo guardado igual', W.AUM_VELHO861 === VELHO);
T('2.2 motivo de regra', W.aumMot861({}, { q: 'regra', m: 'invalidez abaixo de 60 anos: não faz aumento' }) === 'regra: invalidez abaixo de 60 anos: não faz aumento');
T('2.3 aumento em andamento', W.aumMot861({}, { q: 'andamento', m: 'estado oferta' }) === 'já tem aumento em andamento neste telefone: estado oferta');
T('2.4 banco sem oferta', W.aumMot861({}, { q: 'banco', m: 'QUALIBANK: idade fora da política' }) === 'sem oferta do banco: QUALIBANK: idade fora da política — ver log:aum');
T('2.5 erro passageiro do banco', W.aumMot861({}, { q: 'passageiro', m: 'QUALIBANK: erro interno' }) === 'a simulação do banco falhou: QUALIBANK: erro interno — ver log:aum');
T('2.6 sem motivo, motivo desconhecido ou B861_AUM = 0 → texto antigo', W.aumMot861({}, null) === VELHO && W.aumMot861({}, {}) === VELHO && W.aumMot861({}, { q: 'outro', m: 'x' }) === VELHO && W.aumMot861({ B861_AUM: '0' }, { q: 'regra', m: 'x' }) === VELHO);
T('2.7 motivo comprido é cortado e fica numa linha só', (() => { const x = W.aumMot861({}, { q: 'banco', m: 'a\nb  c ' + 'x'.repeat(400) }); return !/\n/.test(x) && x.length < 200 && /^sem oferta do banco: a b c x/.test(x); })());

/* o que vira falha */
const FALHA_RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]);
const falhaTxt = eval(s.match(/const falhaTxt = (.*?);\n/)[1]);
const grava = (l, env = {}) => FALHA_RE.test(falhaTxt(env, l)) && !/MENSAGEM REPETIDA/.test(l);
const LN = mot => '2575 B675 aumento NÃO entrou na oferta completa (' + mot + ')';
T('3.1 regra não é falha', !grava(LN(W.aumMot861({}, { q: 'regra', m: 'invalidez abaixo de 60 anos: não faz aumento' }))));
T('3.2 regra com palavra de falha no motivo também não é', !grava(LN('regra: B764: pedir o extrato — consulta PENDENTE, o banco recusou')));
T('3.3 aumento em andamento não é falha', !grava(LN(W.aumMot861({}, { q: 'andamento', m: 'estado junto' }))));
T('3.4 banco sem oferta não é falha, mesmo com HTTP 422 ou "recusou" no motivo do banco', !grava(LN(W.aumMot861({}, { q: 'banco', m: 'FACTA: HTTP 422 o banco recusou a idade' }))));
T('3.5 erro passageiro do banco CONTINUA falha', grava(LN(W.aumMot861({}, { q: 'passageiro', m: 'QUALIBANK: timeout' }))));
T('3.6 texto antigo (motivo desconhecido) CONTINUA falha', grava(LN(VELHO)));
T('3.7 B861_AUM = 0: a linha de banco com HTTP 422 volta a ser falha', grava(LN('sem oferta do banco: FACTA: HTTP 422'), { B861_AUM: '0' }));
T('3.8 "sem o valor do benefício (ficha não lida)" continua falha', grava('2575 B675 aumento NÃO entrou na oferta completa: sem o valor do benefício (ficha não lida)'));
T('3.9 só vale no começo da linha (texto igual dentro de outra linha não esconde falha)', grava('2575 o link falhou · B675 aumento NÃO entrou na oferta completa (regra: x)') && grava('agente escreveu: 1 B675 aumento NÃO entrou na oferta completa (regra: x) e o envio falhou'));
T('3.10 as outras falhas não mudaram', grava('5571 FACTA recusou a proposta') && grava('0393 RÉGUA FASE FINAL desbloqueio: parou — o conteúdo padrão não saiu em 3 h') && !grava('5571 agente ENCERROU o caso: cliente recusou depois do contorno e se despediu → x') && !grava('1234 link enviado · C6'));
T('3.11 falhaGrava continua usando falhaTxt', /!FALHA_RE\.test\(falhaTxt\(env, linha\)\)/.test(s));

/* a linha de verdade, com a gravação de verdade */
const P = (it) => ({ fone: '5592900000000', fEnvio: '5592900000000', sid: 's', conv: 'c'.repeat(24), nome: 'Fulano', cpf: '11144477735', banco: 'FACTA', oferta: { itens: it || [{ n: 1, tipo: 'margem', valor: 10600, banco: 'FACTA' }, { n: 2, tipo: 'port', valor: 1200 }] } });
const F = { valorBeneficio: 2500, idade: 66, especie: '41' };
const comMot = mo => async (env, x) => { if (mo) x.mot861 = mo; return false; };
{ let m = mundo(); let r = await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot({ q: 'regra', m: 'idade 80 anos: fora do aumento' }) }); let l = m.f2().pop() || '';
  T('4.1 regra: a linha diz o motivo e NÃO vira falha', r === false && /0000 B675 aumento NÃO entrou na oferta completa \(regra: idade 80 anos: fora do aumento\)$/.test(l) && m.falhas().length === 0, { l, f: m.falhas() });
  m = mundo(); await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot({ q: 'andamento', m: 'estado oferta' }) }); l = m.f2().pop() || '';
  T('4.2 aumento em andamento: diz e não vira falha', /\(já tem aumento em andamento neste telefone: estado oferta\)$/.test(l) && m.falhas().length === 0, { l, f: m.falhas() });
  m = mundo(); await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot({ q: 'banco', m: 'QUALIBANK: sem oferta' }) }); l = m.f2().pop() || '';
  T('4.3 banco sem oferta: diz e não vira falha', /\(sem oferta do banco: QUALIBANK: sem oferta — ver log:aum\)$/.test(l) && m.falhas().length === 0, { l, f: m.falhas() });
  m = mundo(); await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot({ q: 'passageiro', m: 'QUALIBANK: erro interno' }) }); l = m.f2().pop() || '';
  T('4.4 erro passageiro do banco: diz e VIRA falha', /\(a simulação do banco falhou: QUALIBANK: erro interno — ver log:aum\)$/.test(l) && m.falhas().length === 1 && /B675/.test(m.falhas()[0].linha), { l, f: m.falhas() });
  m = mundo(); await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot(null) }); l = m.f2().pop() || '';
  T('4.5 sem motivo (rotina antiga ou erro): texto antigo e VIRA falha, como sempre', l.endsWith('(' + VELHO + ')') && m.falhas().length === 1, { l, f: m.falhas() });
  m = mundo({ env: { B861_AUM: '0' } }); await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: comMot({ q: 'regra', m: 'idade 80 anos: fora do aumento' }) }); l = m.f2().pop() || '';
  T('4.6 B861_AUM = 0: texto antigo e falha, como antes', l.endsWith('(' + VELHO + ')') && m.falhas().length === 1, { l, f: m.falhas() });
  m = mundo(); const c = []; r = await W.aumNaOferta675(m.env, P(), F, '11144477735', null, { junto: async (env, x, f, Pp) => { c.push(x); Pp.oferta.itens.push({ n: 3, tipo: 'aumento', valor: 900, parcela: 42 }); return true; } }); l = m.f2().pop() || '';
  T('4.7 quando o aumento ENTRA nada muda (mesma linha, mesmos dados passados)', r === true && /B675 aumento ENTROU na oferta completa \(margem \+ port \+ aumento\)$/.test(l) && m.falhas().length === 0 && c[0].cpf === '11144477735' && c[0].fone === '5592900000000' && c[0].conv === 'c'.repeat(24) && c[0].nome === 'Fulano', { l, c });
  m = mundo(); r = await W.aumNaOferta675(m.env, P([{ n: 1, tipo: 'margem', valor: 5000, banco: 'QUALIBANK' }]), F, '11144477735', null, { junto: comMot(null) }); l = m.f2().pop() || '';
  T('4.8 empréstimo novo na Qualibank: linha de sempre', r === false && /empréstimo novo na Qualibank \(duas propostas no mesmo banco\)$/.test(l), l);
}

/* a rotina de verdade do aumento devolve o motivo */
{ const X = () => ({ fone: '5592900000000', fEnvio: '5592900000000', sid: 's', conv: 'c'.repeat(24), nome: 'Fulano', cpf: '11144477735' });
  let m = mundo(); let x = X(); let r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 55, especie: '32', margem: 0 }, P());
  T('5.1 invalidez abaixo de 60: motivo de regra, com o texto da conta do aumento', r === false && x.mot861 && x.mot861.q === 'regra' && /invalidez abaixo de 60/.test(x.mot861.m) && m.M.sims === 0, x.mot861);
  m = mundo(); x = X(); r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 80, especie: '41', margem: 0 }, P());
  T('5.2 idade acima do limite: motivo de regra', r === false && x.mot861 && x.mot861.q === 'regra' && /idade 80 anos/.test(x.mot861.m), x.mot861);
  m = mundo(); await W.aumPoe(m.env, { fone: '5592900000000', st: 'oferta', tMod: Date.now() }); const g = await W.aumLe(m.env, '5592900000000'); x = X(); r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 66, especie: '41', margem: 0 }, P());
  T('5.3 aumento em andamento neste telefone: motivo próprio, sem simular', !!g && r === false && x.mot861 && x.mot861.q === 'andamento' && /estado oferta/.test(x.mot861.m) && m.M.sims === 0, { g, mo: x.mot861 });
  m = mundo(); x = X(); r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 66, especie: '41', margem: 0 }, P());
  T('5.4 entra pela conta mas o banco não deu oferta (aqui: ficha sem nascimento): motivo do banco, não passageiro', r === false && x.mot861 && x.mot861.q === 'banco' && /QUALIBANK/.test(x.mot861.m), x.mot861);
  m = mundo({ sim: () => new Response(JSON.stringify({ message: 'Internal server error' }), { status: 500, headers: { 'content-type': 'application/json' } }) }); x = X(); r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 66, especie: '41', margem: 0, nome: 'Fulano de Tal', nascimento: '1960-05-10', beneficio: '1234567890' }, P());
  T('5.5 banco com erro interno na simulação: motivo passageiro (continua falha)', r === false && x.mot861 && x.mot861.q === 'passageiro' && m.M.sims > 0, { mo: x.mot861, sims: m.M.sims });
  m = mundo({ env: { AUM_JUNTO: '0' } }); x = X(); r = await W.aumJuntoItem(m.env, x, { valorBeneficio: 1900, idade: 66, especie: '41' }, P());
  T('5.6 rotina desligada: sem motivo (a linha fica como antes)', r === false && !x.mot861, x.mot861);
}

/* o código */
T('6.1 as chaves existem', /String\(\(env && env\.B861\) \|\| '1'\) === '0'/.test(s) && /String\(\(env && env\.B861_AUM\) \|\| '1'\) === '0'/.test(s) && /String\(\(env && env\.B861_AUM\) \|\| '1'\) !== '0' && \/\^\\S\{1,8\} B675/.test(s));
T('6.2 a rota da batida guarda as peças com o estado das abas', s.includes("VALUES ('pecas', ?1, ?2)\").bind(JSON.stringify(Object.assign({ t: ag, pap: b.pap.map(String).slice(0, 12), mc: +b.mcMin || 0, zr: +b.zrMin || 0 }, abas861(env, b))), ag + 7 * 86400000).run();"));
console.log('teste_b861: ' + ok + ' certos, ' + er + ' errados');
process.exit(er ? 1 : 0);
