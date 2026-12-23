/* 17.88: pedido de recarga da aba do Quali presa no documento. Roda os trechos reais do dinseguro-core.js (dados inventados).
   Uso: node testes/teste_robo_1788.cjs [arquivo]  — o arquivo opcional serve para testar o teste com defeito plantado. */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const entre = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('trecho não achado: ' + a); return s.slice(i + a.length, j); };
const MIN = 60000, AG = 1800000000000;

/* ---------- 1. o gatilho (central) ---------- */
const gat = entre('/* 1788-GAT-INI */', '/* 1788-GAT-FIM */');
const central = (gm) => { const G = Object.assign({}, gm), g = {}, dia = []; new Function('globalThis', 'GM_getValue', 'GM_setValue', 'diario', gat)(g, (k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = JSON.parse(JSON.stringify(v)); }, (n, t) => dia.push(t)); return { f: g.__rec1788, G, dia }; };
const presa = (min, num) => ({ t: AG - min * MIN, r: 'erro', d: 'a tela aberta não é a do contrato ' + (num || 'QUA0001234567') + ' — não mexi (tela: contrato aberto; nºs: NOVO QUA0007654321)', num: num || 'QUA0001234567' });
const ok = min => ({ t: AG - min * MIN, r: 'ok', d: 'anexado no Quali: Frente e Verso', num: 'QUA0001111111' });
let c = central({}); let r = c.f({ a: presa(8), b: presa(2) }, AG);
T('2 respostas seguidas com a tela presa → pede a recarga', r === 1 && c.G.in100_fila.length === 1 && c.G.in100_fila[0].rec88 === AG, c.G);
T('o item nasce vencido (t = 1), sem dado de cliente e já marcado para não virar aviso', c.G.in100_fila[0].t === 1 && c.G.in100_fila[0].av1209 === 1 && /^rec88_/.test(c.G.in100_fila[0].hash) && Object.keys(c.G.in100_fila[0]).sort().join() === 'av1209,hash,rec88,t', c.G.in100_fila[0]);
T('fica registrado no diário', c.dia.length === 1 && /17\.88/.test(c.dia[0]), c.dia);
r = c.f({ a: presa(8), b: presa(2) }, AG + MIN); T('não pede de novo com o pedido ainda na fila', r === 0 && c.G.in100_fila.length === 1, c.G);
c.G.in100_fila = []; r = c.f({ a: Object.assign(presa(0), { t: AG + 15 * MIN }), b: Object.assign(presa(0), { t: AG + 18 * MIN }) }, AG + 20 * MIN); T('nem antes de 30 min do último pedido', r === 0 && c.G.in100_fila.length === 0, c.G);
r = c.f({ a: Object.assign(presa(0), { t: AG + 28 * MIN }), b: Object.assign(presa(0), { t: AG + 30 * MIN }) }, AG + 31 * MIN); T('depois de 30 min, se continua presa, pede de novo', r === 1 && c.G.rec1788_d.n === 2, c.G);
c = central({ in100_fila: [{ hash: 'rec88_y', t: 1, av1209: 1, rec88: AG - 40 * MIN }], rec1788_t: AG - 40 * MIN }); T('pedido antigo ainda na fila (aba fechada): não empilha outro', c.f({ a: presa(8), b: presa(2) }, AG) === 0 && c.G.in100_fila.length === 1, c.G);
c = central({}); T('1 resposta só: não pede', c.f({ a: presa(2) }, AG) === 0 && !c.G.in100_fila);
c = central({}); T('a última deu certo: não pede', c.f({ a: presa(9), b: presa(6), c: ok(1) }, AG) === 0 && !c.G.in100_fila);
c = central({}); T('deu certo no meio e depois 2 presas: pede', c.f({ a: ok(12), b: presa(6), c: presa(1) }, AG) === 1);
c = central({}); T('respostas velhas (mais de 25 min): não pede', c.f({ a: presa(40), b: presa(26) }, AG) === 0);
c = central({}); T('outro erro (não é a tela presa): não pede', c.f({ a: Object.assign(presa(5), { d: 'a proposta QUA0001234567 não apareceu na lista do Quali' }), b: presa(1) }, AG) === 0);
c = central({}); T('resultado do C6 não conta', c.f({ a: Object.assign(presa(5), { num: '980000001' }), b: Object.assign(presa(1), { num: '980000002' }) }, AG) === 0);
c = central({ v1788_off: 1 }); T('chave v1788_off desliga o gatilho', c.f({ a: presa(8), b: presa(2) }, AG) === 0 && !c.G.in100_fila);
c = central({ rec1788_d: { d: new Date(AG).toDateString(), n: 8 } }); T('teto de 8 pedidos por dia', c.f({ a: presa(8), b: presa(2) }, AG) === 0 && !c.G.in100_fila);
c = central({ rec1788_d: { d: 'ontem', n: 8 } }); T('o teto zera no dia seguinte', c.f({ a: presa(8), b: presa(2) }, AG) === 1 && c.G.rec1788_d.n === 1);
c = central({ in100_fila: [{ hash: 'h1', nome: 'FULANA DE TAL', cpf: '00000000191', beneficio: '1234567890', t: AG - MIN }] }); r = c.f({ a: presa(8), b: presa(2) }, AG);
T('IN100 de verdade na fila: o pedido entra na frente e ela continua lá', r === 1 && c.G.in100_fila.length === 2 && c.G.in100_fila[0].rec88 === AG && c.G.in100_fila[1].hash === 'h1', c.G);
T('o gatilho é chamado nas 2 cópias do bloco que lê o resultado do documento', s.split("const R03 = GM_getValue('doc_res', {}) || {}; try { if (globalThis.__rec1788) globalThis.__rec1788(R03, Date.now()); } catch (e88) {}").length === 3);

/* ---------- 2. a aba do Quali ---------- */
const fq = new Function(entre('/* 1788-Q-INI */', '/* 1788-Q-FIM */') + '; return rec1788q;')();
const laco = entre("    window.setInterval(async () => { if (ocupQ) return; let it = null; try { window.__dinsQualiTick = Date.now();", "\n      if (!/\\/inss-balances/.test(location.pathname)) { location.href = '/inss-balances'; return; }");
const linha88 = laco.split('\n').find(l => /rec1788q\(FQ/.test(l)); T('a linha do 17.88 está no laço da IN100', !!linha88);
/* roda o laço da IN100 de verdade; antiga = 1 tira a linha do 17.88 e devolve o 'const FQ' (é o código das versões até a 17.87) */
const cab = "let it = null; window.__dinsQualiTick = Date.now();";
const resto = entre("\n      if (!/\\/inss-balances/.test(location.pathname)) { location.href = '/inss-balances'; return; }", "\n      const cpfF = fmtCpf(it.cpf);");
const aba = async (o) => { const G = Object.assign({ in100_fila: o.fila }, o.gm || {}); const st = { href: '', reload: 0, cliques: 0 };
  let corpo = laco; if (o.antiga) corpo = corpo.replace(linha88 + '\n', '').replace('      window.__dinsQualiFila = FQ.length;', "      const FQ = GM_getValue('in100_fila', []) || []; window.__dinsQualiFila = FQ.length;");
  const loc = { pathname: o.path, reload: () => { st.reload++; } }; Object.defineProperty(loc, 'href', { set: v => { st.href = v; }, get: () => st.href });
  const doc = { body: { innerText: 'Consultas' }, querySelectorAll: () => [{ innerText: 'Consultar IN100', click: () => { st.cliques++; } }], querySelector: () => null };
  const f = new Function('window', 'GM_getValue', 'GM_setValue', 'location', 'document', 'console', 'rec1788q', 'T0Q88', 'mexeuQ', 'return (async () => { let ocupQ = false; ' + cab + corpo + "\n      if (!/\\/inss-balances/.test(location.pathname)) { location.href = '/inss-balances'; return; }" + resto + "\n      return 'consultaria'; })();");
  st.ret = await f({}, (k, d) => (k in G ? JSON.parse(JSON.stringify(G[k])) : d), (k, v) => { G[k] = JSON.parse(JSON.stringify(v)); }, loc, doc, { log() {} }, fq, o.t0, o.mexeu || 0); st.G = G; return st; };
(async () => {
  const agora = Date.now(), ped = (quando) => ({ hash: 'rec88_x', t: 1, av1209: 1, rec88: quando });
  let a = await aba({ antiga: 1, path: '/loans', fila: [ped(agora - 5000)], t0: agora - 3600000 });
  T('aba ANTIGA presa em /loans: sai para /inss-balances (a página carrega de novo) sem ler o item', a.href === '/inss-balances' && a.cliques === 0 && a.G.in100_fila.length === 1, a);
  a = await aba({ antiga: 1, path: '/inss-balances', fila: [ped(agora - 5000)], t0: agora });
  T('aba ANTIGA já em /inss-balances: o item some como vencido e NENHUMA IN100 é consultada', a.G.in100_fila.length === 0 && a.cliques === 0 && a.ret !== 'consultaria' && a.G.in100_res && /^(expirou|fora)$/.test((a.G.in100_res.rec88_x || {}).st || ''), a);
  a = await aba({ path: '/inss-balances', fila: [ped(agora - 5000)], t0: agora });
  T('aba NOVA carregada depois do pedido: só tira o item (sem recarregar, sem IN100)', a.G.in100_fila.length === 0 && a.reload === 0 && a.cliques === 0 && !a.href && !a.G.in100_res, a);
  a = await aba({ path: '/loans', fila: [ped(agora - 5000)], t0: agora - 3600000 });
  T('aba NOVA carregada antes do pedido: tira o item e recarrega', a.G.in100_fila.length === 0 && a.reload === 1 && a.cliques === 0, a);
  a = await aba({ path: '/loans', fila: [ped(agora - 5000)], t0: agora - 3600000, mexeu: agora - 30000 });
  T('alguém mexendo na aba (2 min): espera, o pedido fica', a.G.in100_fila.length === 1 && a.reload === 0 && !a.href, a);
  a = await aba({ path: '/loans', fila: [ped(agora - 5000)], t0: agora - 3600000, gm: { v1788_off: 1 } });
  T('chave v1788_off: tira o item e não recarrega', a.G.in100_fila.length === 0 && a.reload === 0 && !a.href, a);
  a = await aba({ path: '/loans', fila: [ped(agora - 45 * MIN)], t0: agora - 3600000 });
  T('pedido velho (30 min): só tira', a.G.in100_fila.length === 0 && a.reload === 0, a);
  const real = { hash: 'h1', nome: 'FULANA DE TAL', cpf: '00000000191', beneficio: '1234567890', t: agora - MIN };
  a = await aba({ path: '/loans', fila: [ped(agora - 5000), real], t0: agora });
  T('IN100 de verdade junto: o pedido sai e a IN100 segue o caminho de sempre', a.G.in100_fila.length === 1 && a.G.in100_fila[0].hash === 'h1' && a.href === '/inss-balances' && a.reload === 0, a);
  a = await aba({ path: '/loans', fila: [real], t0: agora });
  T('sem pedido: nada muda (IN100 normal)', a.G.in100_fila.length === 1 && a.href === '/inss-balances' && a.reload === 0, a);
  a = await aba({ path: '/loans', fila: [], t0: agora }); T('fila vazia: nada acontece', !a.href && a.reload === 0);
  T('a rotina olha a hora e o vencimento ANTES de clicar em Consultar IN100', /fim\(\{ st: 'fora'[\s\S]*fim\(\{ st: 'expirou' \}\)/.test(resto));
  T('conferência do contrato não mudou', s.includes("const contratoOk = () => new RegExp('Contrato\\\\s*\\\\n\\\\s*' + num + '\\\\b').test(document.body.innerText);"));
  T('versão', /const VERSAO(_17_88)? = '17\.88';/.test(s) && s.includes("const VERSAO_17_87 = '17.87';"));   /* 17.89: a 17.88 virou VERSAO_17_88 */
  console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERRO geral', e); process.exit(1); });
