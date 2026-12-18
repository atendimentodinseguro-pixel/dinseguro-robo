// RFF_NOITE: as 3 h da régua da fase final contam só das 8h às 21h (Brasília).
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const pega = n => { const i = s.indexOf(n); let j = s.indexOf('{', i), k = 0; for (let x = j; x < s.length; x++) { if (s[x] === '{') k++; else if (s[x] === '}' && !--k) return s.slice(i, x + 1); } };
const f2Prox8 = eval('(' + pega('ag => { const d = new Date(ag - 3 * 3600000); const h8') + ')');
const rffPrazo = eval('(' + pega('function rffPrazo(') + ')');
const T = (h, m) => Date.UTC(2026, 11, 17, h + 3, m); const H = 3600000;
let e = 0; const ok = (n, a, b) => { const c = a === b; if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n, new Date(a - 3 * H).toISOString().slice(5, 16)); };
ok('14:00 → 17:00', rffPrazo({}, T(14, 0)), T(17, 0));
ok('20:34 → 10:34 do dia seguinte', rffPrazo({}, T(20, 34)), T(10, 34) + 24 * H);
ok('19:00 → 09:00 do dia seguinte', rffPrazo({}, T(19, 0)), T(9, 0) + 24 * H);
ok('23:00 → 11:00 do dia seguinte', rffPrazo({}, T(23, 0)), T(11, 0) + 24 * H);
ok('03:00 → 11:00 do mesmo dia', rffPrazo({}, T(3, 0)), T(11, 0));
ok('desligado 20:34 → 23:34', rffPrazo({ RFF_NOITE: '0' }, T(20, 34)), T(23, 34));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
