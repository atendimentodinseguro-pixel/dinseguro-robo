// B746: horário do vídeo do Quali — seg a sex 9h–18h, sábado 8h–13h, feriado não
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('const vidHora719'); const j = s.indexOf('/* B746', i); const fi = s.indexOf('function feriadoNac('); const fj = s.indexOf('\n', fi);
const code = s.slice(fi, fj) + '\n' + s.slice(i, j) + '; return vidHora719;';
const roda = iso => { const real = Date.now; Date.now = () => Date.parse(iso); try { return new Function(code)()({}); } finally { Date.now = real; } };
const casos = [['2026-12-21T18:30:00-03:00', false], ['2026-12-21T17:59:00-03:00', true], ['2026-12-19T08:10:00-03:00', true], ['2026-12-19T13:05:00-03:00', false], ['2026-12-20T10:00:00-03:00', false], ['2026-12-25T10:00:00-03:00', false], ['2026-12-22T09:00:00-03:00', true]];
let ok = 1; for (const [t, e] of casos) { const r = roda(t); console.log(t, r); if (r !== e) ok = 0; } if (!ok) process.exit(1);
