// Engenheiro 22/12: RPT_FIMOK — fim normal da régua da portabilidade não vira falha.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const FALHA_RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]);
const i = s.indexOf("const fim = async m => { R.fim = m;", s.indexOf('async function rptRoda(env)'));
const src = s.slice(i, s.indexOf('\n', i)).replace('const fim = ', '').replace(/;\s*\/\*.*$/, '');
const roda = async (m, env = {}) => { let l = '', g = 0; const R = { fone: '5500000006183' }; const f = new Function('R', 'env', 'grava', 'cntMais', 'log', 'return (' + src + ')')(R, env, async () => { g++; }, async () => {}, async (a, b, c) => { l = c; }); await f(m); return { l, g, R }; };
let r = await roda('régua completa (Dia 5)');
ok('régua completa → "terminou", não é falha', /6183 RÉGUA DA PORT: terminou — régua completa/.test(r.l) && !FALHA_RE.test(r.l));
ok('o fim continua gravado', r.g === 1 && r.R.fim === 'régua completa (Dia 5)');
ok('portabilidade paga → não é falha', !FALHA_RE.test((await roda('portabilidade paga')).l));
ok('oferta/desistência continua chamando', FALHA_RE.test((await roda('cliente falou de oferta/desistência')).l));
ok('proposta cancelada continua chamando', FALHA_RE.test((await roda('proposta canceled')).l));
ok('RPT_FIMOK = 0 volta ao antigo', FALHA_RE.test((await roda('régua completa (Dia 5)', { RPT_FIMOK: '0' })).l));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
