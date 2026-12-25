// 17.70: documento do C6 em andamento → as outras rotinas da aba não navegam
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const ini = src.indexOf("c6.c6consig.com.br' && window.top === window && !copia1797) {"), dec = src.indexOf('const docOcup70 =', ini), fimB = src.indexOf("if (location.host === 'web.whatsapp.com')", ini);
const usos = [...src.matchAll(/docOcup70\(\)/g)].map(m => m.index); const fora = usos.filter(i => i < dec || i > fimB);
const linha = src.slice(dec, src.indexOf('};', dec) + 2); const ss = {}; const sessionStorage = { getItem: k => ss[k] || null };
const mk = off => new Function('GM_getValue', 'sessionStorage', linha + '; return docOcup70;')(k => (k === 'v1770_off' ? off : 0), sessionStorage);
const a = mk(0)(); ss.dins_doc_ocup = String(Date.now() - 60000); const b = mk(0)(); const c = mk(1)(); ss.dins_doc_ocup = String(Date.now() - 300000); const d = mk(0)();
const marca = (src.match(/sessionStorage\.setItem\('dins_doc_ocup'/g) || []).length, limpa = src.includes("try { sessionStorage.removeItem('dins_doc_ocup'); } catch (e) {} try { if (res && res.r === 'ok')");
console.log('usos', usos.length, 'fora', fora.length, '| livre', a, 'ocupado', b, 'desligado', c, 'vencido', d, '| marcas', marca, 'limpa', limpa);
if (fora.length || usos.length < 5 || a || !b || c || d || marca < 3 || !limpa) process.exit(1);
