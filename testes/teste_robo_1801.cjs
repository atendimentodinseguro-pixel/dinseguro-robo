/* 18.01: fila do Quali fica só com a ordem mais nova de cada proposta e tipo. Roda o trecho REAL. Dados falsos. */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8'); let bad = 0, bons = 0; const T = (n, c, x) => { if (c) bons++; else { bad++; console.log('ERRO ' + n, JSON.stringify(x)); } };
const a = s.indexOf("window.__dinsQualiDocTick = Date.now()"), b = s.indexOf("it = FD[0]; const fim", a); if (a < 0 || b < 0) throw new Error('trecho não achado');
const roda = (fila, gm) => { const G = Object.assign({ doc_fila: fila }, gm); const it = new Function('window', 'GM_getValue', 'GM_setValue', 'location', 'mexeuQ', 'console', 'Date', s.slice(a, b) + '; return FD[0];')({}, (k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; }, { pathname: '/loans' }, 0, { log() {} }, class extends Date { getHours() { return 12; } }); return { it, ids: G.doc_fila.map(x => x.id).join() }; };
const q = (id, num, t, o) => Object.assign({ id, num, t, banco: 'Quali' }, o);
let r = roda([q('a1', 'QUA0000001', 1), q('b1', 'QUA0000002', 2), q('a2', 'QUA0000001', 3), { id: 'c6', banco: 'C6', num: '980000001', t: 1 }, { id: 'c6b', banco: 'C6', num: '980000001', t: 2 }, q('a3', 'QUA0000001', 4), q('b2', 'QUA0000002', 5)]);
T('fica a mais nova de cada uma; C6 intacto', r.ids === 'c6,c6b,a3,b2' && r.it.id === 'a3', r);
r = roda([q('a1', 'QUA0000001', 1), q('v1', 'QUA0000001', 2, { ver: 1 }), q('d1', 'QUA0000001', 3, { vid: 1 }), q('v2', 'QUA0000001', 4, { ver: 1 })]); T('conferir e vídeo não apagam o anexar', r.ids === 'a1,d1,v2' && r.it.id === 'a1', r);
r = roda([q('a1', 'QUA0000001', 1), q('b1', 'QUA0000002', 1)]); T('sem repetida: igual', r.ids === 'a1,b1', r);
r = roda([q('a1', 'QUA0000001', 5), q('a2', 'QUA0000001', 5)]); T('mesma hora: a que entrou depois', r.ids === 'a2', r);
r = roda([q('a1', 'QUA0000001', 1), q('a2', 'QUA0000001', 3)], { v1801_off: 1 }); T('desligada: como era', r.ids === 'a1,a2' && r.it.id === 'a1', r);
T('versão', /const VERSAO(_18_01)? = '18\.01';/.test(s) && s.includes("const VERSAO_18_00 = '18.00';"));
console.log('18.01: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
