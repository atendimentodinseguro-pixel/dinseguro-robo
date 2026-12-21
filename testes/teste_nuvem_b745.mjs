// B745: pedido AUMENTO do agente com proposta em OUTRO banco → digita como bônus; mesmo banco → recusa
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('const pr9 = await aumPropDesde'); const j = s.indexOf('/* B745 */', i); const trecho = s.slice(i, j);
async function roda(banco, pr) { let rec = '', dig = 0; const A9 = { banco, cpf: '1' }; const f = new Function('env', 'A9', 'aumPropDesde', 'nao', 'aumLog', 'return (async () => { ' + trecho + ' return "segue"; })();');
  const r = await f({}, A9, async () => pr, async m => { rec = m; return 'nao'; }, async () => {}); return [r, A9.bonus || 0, rec]; }
const a = await roda('QUALIBANK', 'nº 125504434 FACTA aguardando'); const b = await roda('QUALIBANK', 'nº QUA1 QUALIBANK pago'); const c = await roda('FACTA', 'nº 1 FACTA x');
console.log(a, b, c); if (a[0] !== 'segue' || a[1] !== 1 || b[0] !== 'nao' || c[0] !== 'nao') process.exit(1);
