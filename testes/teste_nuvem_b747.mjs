// B747: flash falhou 2x → Multicorban normal decide; margem suposta de 567,35 sem confirmação → agente
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function f2FlashFalha('); const j = s.indexOf('async function f2Chrome(', i); const code = s.slice(i, j);
const numL2 = x => +String(x).replace(/\./g, '').replace(',', '.') || 0; const brl2 = n => (+n).toFixed(2).replace('.', ',');
async function roda(R, P0) { const P = Object.assign({ tipo: 'aceite', porque: 'aceitou no critério e horário da flash', flashOk: 0, cpf: '1', parc: '567,34', lib: '25.141,36', marg: 567.35, temEmp: 0, empRec: null }, P0); let gente = '';
  const fn = new Function('f2Poe', 'f2FlashNuvem', 'f2Log', 'cntMais', 'f2Gente', 'mcFicha', 'so2', 'numL2', 'brl2', code + '; return f2FlashFalha;')(async () => {}, async () => 'chrome', async () => {}, async () => {}, async (e, p, m) => { gente = m; }, async () => R, x => String(x), numL2, brl2);
  const r = await fn({ MC_LOGIN: 1, MC_FLASH: '1' }, P); return [r, gente.slice(0, 40)]; }
const a = await roda({ 'Margem Disponível': 'R$ 0,01', __ctMc: 3 }); const b = await roda({ 'Margem Disponível': 'R$ 600,00', __ctMc: 0 }); const c = await roda(null); const d = await roda(null, { marg: 300, temEmp: 1, empRec: 200 }); const e = await roda({ 'Margem Disponível': 'R$ 0,00', __ctMc: 0 });
console.log(a, b, c, d, e); if (a[0] !== 'gente' || b[0] !== '' || c[0] !== 'gente' || d[0] !== '' || e[0] !== 'gente') process.exit(1);
