// Teste da 18.04: as esperas da aba do Quali não ficam presas ao relógio que o Chrome segura em segundo plano. uso: node testes/teste_robo_1804.cjs
const fs = require('fs'), path = require('path'); const s = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const t = s.split('/* 1804-INI */')[1].split('/* 1804-FIM */')[0]; const faz = new Function(t + '; return fazEsp1804;')();
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : i); } };
const LENTO = 400;   // o relógio comum "seguro" pelo Chrome
const mundo = modo => { const M = { criados: 0, setTimeout: (f, ms) => setTimeout(f, Math.max(ms, LENTO)), URL: { createObjectURL: () => 'blob:x' }, Blob: class {}, Worker: class { constructor() { M.criados++; if (modo === 'proibido') throw new Error('CSP'); if (modo === 'erro') setTimeout(() => this.onerror && this.onerror({}), 5); } postMessage(d) { if (modo === 'quebra') throw new Error('x'); if (modo === 'erro') return; setTimeout(() => this.onmessage({ data: d.id }), d.ms); } } }; return M; };
const mede = async (e, ms) => { const t0 = Date.now(); await e(ms); return Date.now() - t0; };
(async () => { let M = mundo('ok'), e = faz(M, 0), d = await mede(e, 20); T('aba escondida: a espera corre no tempo certo', d < 200, d);
  d = await mede(e, 60); T('segunda espera também, com o mesmo Worker', d >= 50 && d < 250 && M.criados === 1, d);
  const L = await Promise.all([mede(e, 10), mede(e, 90)]); T('duas esperas juntas não se misturam', L[0] < 80 && L[1] >= 80 && L[1] < 300, L);
  for (const m of ['proibido', 'erro', 'quebra']) { M = mundo(m); e = faz(M, 0); d = await mede(e, 20); T('sem Worker (' + m + '): vale o relógio comum', d >= LENTO - 10, d); }
  M = mundo('ok'); e = faz(M, 1); d = await mede(e, 20); T('v1804_off = 1: como era', d >= LENTO - 10 && M.criados === 0, d);
  const q = s.indexOf("if (location.host === 'quali.joinbank.com.br') {"); T('o bloco do Quali usa a espera nova', s.slice(q, q + 2500).includes('const esp = fazEsp1804(window, off1804)'));
  console.log('18.04: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0); })();
