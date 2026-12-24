/* 17.90: cada aba grava ONDE está junto do pulso e a central manda o estado das abas na batida (só leitura).
   Roda os trechos reais do dinseguro-core.js (dados inventados).
   Uso: node testes/teste_robo_1790.cjs [arquivo]  — o arquivo opcional serve para testar o teste com defeito plantado. */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const entre = (a, b) => { const i = s.indexOf(a), j = s.indexOf(b, i); if (i < 0 || j < 0) throw new Error('trecho não achado: ' + a); return s.slice(i + a.length, j); };
const MIN = 60000, AG = 1800000000000;

/* ---------- 1. a aba grava onde está ---------- */
const onde = new Function(entre('/* 1790-ONDE-INI */', '/* 1790-ONDE-FIM */') + '; return onde1790;')();
const gm = G => (k, d) => (k in G ? G[k] : d);
const doc = (senha, escondida) => ({ hidden: !!escondida, querySelector: q => (q === 'input[type=password]' && senha ? {} : null) });
let o = onde({ pathname: '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx' }, doc(0, 0), gm({}), { __ver1790: '17.90' }, AG, AG - 7 * MIN);
T('esteira do C6: página, versão, hora do registro e hora em que a aba carregou', o && o.t === AG && o.i === AG - 7 * MIN && /Esteira\/AprovacaoConsulta\/UI\.AprovacaoConsultaAnd\.aspx$/.test(o.p) && o.v === '17.90' && o.pw === 0 && o.h === 0, o);
o = onde({ pathname: '/WebAutorizador/Login/AC.UI.LOGIN.aspx' }, doc(1, 1), gm({}), {}, AG, AG);
T('tela de login e aba escondida aparecem; sem versão conhecida fica vazio', o.pw === 1 && o.h === 1 && o.v === '' && /LOGIN\.aspx$/.test(o.p), o);
o = onde({ pathname: '/loans/QUA0001234567/documentos' }, doc(0, 0), gm({}), {}, AG, AG);
T('número de contrato não vai junto (vira #)', o.p === '/loans/QUA#/documentos', o);
o = onde({ pathname: '/chat/6b2516e8d4ecc4e9bc9aeff8/55119999900001' }, doc(0, 0), gm({}), {}, AG, AG);
T('código de conversa e telefone não vão junto', o.p === '/chat/#/#' && !/\d{5}/.test(o.p), o);
o = onde({ pathname: '/a b?c=d&e/' + 'x'.repeat(200) }, doc(0, 0), gm({}), {}, AG, AG);
T('página comprida é cortada em 70 e sem sinais estranhos', o.p.length === 70 && !/[?&= ]/.test(o.p), o);
o = onde({ pathname: '/a%20b(c)/d;e' }, doc(0, 0), gm({}), {}, AG, AG);
T('sinais fora de letras, números, / . # - saem da página', o.p === '/a20bc/de', o);
T('GM v1790_off = 1 desliga', onde({ pathname: '/x' }, doc(0, 0), gm({ v1790_off: 1 }), {}, AG, AG) === null);
T('documento sem leitura (erro) não derruba o pulso', (() => { const r = onde({ pathname: '/x' }, { get hidden() { return false; }, querySelector() { throw new Error('x'); } }, gm({}), {}, AG, AG); return r && r.pw === 0 && r.p === '/x'; })());
T('página ausente devolve registro vazio, sem erro', (() => { const r = onde(null, null, gm({}), null, AG, 0); return r && r.p === '' && r.i === AG && r.v === ''; })());
{ const m = s.match(/const bate = \(\) => \{ try \{ GM_setValue\('pulso1759_' \+ site, Date\.now\(\)\); \} catch \(e\) \{\} try \{ const o90 = onde1790\(location, document, GM_getValue, globalThis, Date\.now\(\), ini\); if \(o90\) GM_setValue\('onde1790_' \+ site, o90\); \} catch \(e\) \{\} \}; bate\(\); setInterval\(bate, 60000\);/);
  T('o pulso continua sendo gravado primeiro, sozinho no seu try; o registro novo vem depois, em outro try', !!m); }
{ /* roda o bate de verdade com um mundo de mentira */ const G = {}; const cab = entre('/* 1790-ONDE-INI */', "bate(); setInterval(bate, 60000);").replace('/* 1790-ONDE-FIM */', '');
  new Function('GM_setValue', 'GM_getValue', 'location', 'document', 'globalThis', 'site', 'ini', cab + ' bate();')((k, v) => { G[k] = JSON.parse(JSON.stringify(v)); }, gm(G), { pathname: '/WebAutorizador' }, doc(0, 0), { __ver1790: '17.90' }, 'c6', 123);
  T('bate() grava o pulso e o registro do site', G.pulso1759_c6 > 0 && G.onde1790_c6 && G.onde1790_c6.p === '/WebAutorizador' && G.onde1790_c6.i === 123 && G.onde1790_c6.v === '17.90', G);
  const G2 = { v1790_off: 1 }; new Function('GM_setValue', 'GM_getValue', 'location', 'document', 'globalThis', 'site', 'ini', cab + ' bate();')((k, v) => { G2[k] = v; }, gm(G2), { pathname: '/x' }, doc(0, 0), {}, 'quali', 1);
  T('desligado: só o pulso, como antes', G2.pulso1759_quali > 0 && !('onde1790_quali' in G2), G2);
  const G3 = {}; let erro = 0; try { new Function('GM_setValue', 'GM_getValue', 'location', 'document', 'globalThis', 'site', 'ini', cab + ' bate();')((k, v) => { if (/^onde/.test(k)) throw new Error('cheio'); G3[k] = v; }, gm(G3), { pathname: '/x' }, doc(0, 0), {}, 'nc', 1); } catch (e) { erro = 1; }
  T('falha ao gravar o registro não atrapalha o pulso', !erro && G3.pulso1759_nc > 0, G3); }

/* ---------- 2. a central monta o estado das abas ---------- */
const mk = () => { const g = {}; new Function('globalThis', entre('/* 1790-ABAS-INI */', '/* 1790-ABAS-FIM */'))(g); return g.__abas1790; };
const abas = mk();
let G = { pulso1759_c6: AG - 3 * MIN, onde1790_c6: { t: AG - 3 * MIN, i: AG - 63 * MIN, p: '/WebAutorizador/Login/AC.UI.LOGIN.aspx', v: '17.90', pw: 1, h: 1 }, pulso1759_quali: AG - 30000, onde1790_quali: { t: AG - 30000, i: AG - 5 * MIN, p: '/loans', v: '17.89', pw: 0, h: 0 }, pulso1755: { nc: AG - 20 * MIN, c6: AG - 90 * MIN }, pulso1759_zap: AG, esteira_c62_t: AG - 70 * MIN };
let r = abas(gm(G), AG);
T('C6: 3 min sem pulso, na tela de login, escondida, carregada há 63 min', r.ab.c6.m === 3 && r.ab.c6.pw === 1 && r.ab.c6.h === 1 && r.ab.c6.c === 63 && r.ab.c6.o === 3 && r.ab.c6.v === '17.90' && /LOGIN/.test(r.ab.c6.p), r.ab.c6);
T('usa o pulso mais novo dos dois lugares (igual ao vigia das abas)', r.ab.c6.m === 3 && r.ab.nc.m === 20, r.ab);
T('Quali viva: 0 ou 1 min, sem marca de login nem de escondida', r.ab.quali.m <= 1 && !('pw' in r.ab.quali) && !('h' in r.ab.quali) && r.ab.quali.v === '17.89' && r.ab.quali.c === 5, r.ab.quali);
T('aba que nunca deu sinal: -1 e sem página', r.ab.daycoval.m === -1 && !('p' in r.ab.daycoval) && r.ab.wa.m === -1 && r.ab.mc.m === -1, r.ab);
T('aba com pulso antigo (sem o registro novo): só os minutos', r.ab.nc.m === 20 && !('p' in r.ab.nc), r.ab.nc);
T('os 7 sites e mais nada', Object.keys(r.ab).sort().join() === 'c6,daycoval,mc,nc,quali,wa,zap', Object.keys(r.ab));
T('esteira do C6 lida há 70 min', r.c6e === 70, r.c6e);
T('esteira nunca lida: -1', abas(gm({}), AG).c6e === -1);
T('minutos nunca passam de 9999 nem ficam negativos', (() => { const x = abas(gm({ pulso1759_c6: 1, esteira_c62_t: AG + 5 * MIN, onde1790_c6: { t: AG + MIN, i: 5, p: '/x' } }), AG); return x.ab.c6.m === 9999 && x.c6e === 0 && x.ab.c6.o === 0 && x.ab.c6.c === 9999; })());
T('GM v1790_off = 1: nada vai na batida', JSON.stringify(abas(gm({ v1790_off: 1, pulso1759_c6: AG }), AG)) === '{}');
T('leitura com erro não derruba a batida', JSON.stringify(abas(() => { throw new Error('x'); }, AG)) === '{}');
T('nenhum dado além de minutos, página, versão e marcas', (() => { const ks = new Set(); for (const k in r.ab) for (const j in r.ab[k]) ks.add(j); return [...ks].sort().join() === 'c,h,m,o,p,pw,v'; })());
T('página e versão são cortadas', (() => { const x = abas(gm({ pulso1759_c6: AG, onde1790_c6: { t: AG, i: AG, p: 'p'.repeat(300), v: '1'.repeat(40) } }), AG); return x.ab.c6.p.length === 70 && x.ab.c6.v.length === 8; })());

/* ---------- 3. as duas batidas levam o estado e nada do que já ia mudou ---------- */
{ const cham = "(() => { try { return typeof globalThis.__abas1790 === 'function' ? globalThis.__abas1790(GM_getValue, ag) : {}; } catch (e90) { return {}; } })(), ";
  const antes = "zrMin: mi('zr_vivo') }; } catch (e68) { return {}; } })(), ";
  T('as duas batidas (central e vigia) levam o estado das abas', s.split(antes + cham).length === 3 && s.split(antes).length === 3, s.split(antes).length);
  T('a batida continua indo para /batida/ com os avisos e as peças', s.split("fetch(N.base + '/batida/' + N.seg, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(Object.assign({ t: ag, avisos: P.map(x => ({ titulo: x.titulo, detalhe: x.detalhe })) }, (() => { try { const pap68 = [").length === 3);
  /* a montagem do corpo com a função de verdade */ const g = {}; new Function('globalThis', entre('/* 1790-ABAS-INI */', '/* 1790-ABAS-FIM */'))(g);
  const corpo = new Function('globalThis', 'GM_getValue', 'ag', 'return Object.assign({ t: ag, avisos: [] }, { pap: ["tudo"], mcMin: 0, zrMin: 0 }, ' + cham.replace(/, $/, '') + ', { abertos: [] });')(g, gm(G), AG);
  T('o corpo da batida fica com t, avisos, pap, mcMin, zrMin, ab, c6e e abertos', Object.keys(corpo).sort().join() === 'ab,abertos,avisos,c6e,mcMin,pap,t,zrMin' && corpo.ab.c6.m === 3, Object.keys(corpo));
  const corpo2 = new Function('globalThis', 'GM_getValue', 'ag', 'return Object.assign({ t: ag }, { pap: ["tudo"], mcMin: 0, zrMin: 0 }, ' + cham.replace(/, $/, '') + ');')({}, gm(G), AG);
  T('sem a função (cópia velha) a batida sai igual a antes', Object.keys(corpo2).sort().join() === 'mcMin,pap,t,zrMin', Object.keys(corpo2)); }

/* ---------- 4. nada do que o robô FAZ mudou ---------- */
T('o vigia das abas não mudou', s.includes("const ult = Math.max(+P[s] || 0, +GM_getValue('pulso1759_' + s, 0) || 0); if (!+GM_getValue('v1779_off', 0) && s !== 'daycoval') {"));
T('a leitura da esteira do C6 não mudou', s.includes("if (!st && !ativos.length && ag33 - tRef > 4 * 60000) { sessionStorage.setItem('dins_c6_ref', String(ag33));") && s.includes("GM_setValue('esteira_c62', C); GM_setValue('esteira_c62_t', tRef);"));
T('o cancelamento da 17.89 não mudou', s.includes('/* 1789-CONF-INI */ const conf1789 = (it, o) =>') && s.includes("if (+g('canc1789_off', 0)) {"));
T('a versão é gravada para as abas lerem', /const VERSAO = '17\.9\d';  \/\* 17\.90 \(plantão do engenheiro 23\/12[^\n]*?\*\/ try \{ globalThis\.__ver1790 = VERSAO; \} catch \(e\) \{\} const VERSAO_17_89 = '17\.89';/.test(s) || /const VERSAO_17_90 = '17\.90';/.test(s));
T('versão', /const VERSAO(_17_90)? = '17\.90';/.test(s) && s.includes("const VERSAO_17_89 = '17.89';") && /GM v1790_off = 1 desliga/.test(s));
console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
