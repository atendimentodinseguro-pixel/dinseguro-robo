// Engenheiro 23/12: publicação de RFF_NOITE + RFF_JASAIU (falhas 3800-3803: régua criada 05:11, alarme às 08:11, antes da cobrança das 9h).
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const T = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2312b.json', import.meta.url), 'utf8'));
let v = s; for (const [x, y] of [...T].reverse()) { ok('trecho novo 1 vez', v.split(y).length === 2); v = v.replace(y, () => x); }
ok('antes: sem os 2 consertos', !/rffPrazo|RFF_JASAIU/.test(v));
let d = v; for (const [x, y] of T) { ok('trecho velho 1 vez', d.split(x).length === 2); d = d.replace(x, () => y); } ok('refeito = repositório', d === s);
new Function(s.replace('export default {', 'const W8={'));
const f = v => new Function('f2Prox8', v.slice(v.indexOf('function rffPrazo('), v.indexOf('\nasync function rffCria(')) + ' return rffPrazo;')(ag => { const d = new Date(ag - 3 * 3600000), h = d.getUTCHours(); d.setUTCHours(8, 0, 0, 0); return +d + 3 * 3600000 + (h >= 8 ? 86400000 : 0); });
ok('criada 05:11 → só alarma às 11:00', f(s)({}, Date.UTC(2026, 11, 23, 8, 11)) === Date.UTC(2026, 11, 23, 14, 0));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
