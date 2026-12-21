// B739: margem negativa na consulta → sem simulação de empréstimo novo; troca que cabe vai sozinha; senão aumento/agente
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf('async function f2Neg739('); const j = src.indexOf('/* B739 (Rômulo', i); const code = src.slice(i, j);
const numL2 = x => +String(x).replace(/\./g, '').replace(',', '.'); const brl2 = x => (+x).toFixed(2);
const mk = (aumOk) => { const ev = []; const f = new Function('numL2', 'brl2', 'f2Log', 'f2Troca', 'aumOfereceP', 'f2Poe', 'f2Limpa', 'f2Gente', code + '; return f2Neg739;')(numL2, brl2, async () => {}, async () => true, async () => { ev.push('aum'); return aumOk; }, async () => {}, P => P, async () => { ev.push('agente'); }); return { f, ev }; };
let t = mk(true); const P1 = { lib: '25.141,36', marg: 567.35, ofertaMot: 'margem NEGATIVA de R$ 159,32 (B518)' }; const a = await t.f({}, P1); const ea = t.ev.join();
t = mk(false); const b = await t.f({}, { lib: '1', ofertaMot: 'margem NEGATIVA de R$ 10,00' }); const eb = t.ev.join();
t = mk(false); const P3 = { lib: '5.000,00', oferta: { neg: 50, itens: [{ tipo: 'margem', valor: 5000 }, { tipo: 'port', valor: 900 }] } }; const c = await t.f({}, P3);
t = mk(false); const d = await t.f({}, { lib: '1', ofertaMot: 'só a margem' }); const e = await t.f({ B739: '0' }, { lib: '1', oferta: { neg: 9 } });
console.log(a, ea, '|', b, eb, '|', c, P3.oferta.itens.map(y => y.tipo).join(), P3.lib, '|', d, e);
if (!(a === true && ea === 'aum' && b === true && eb === 'aum,agente' && c === false && P3.oferta.itens.length === 1 && P3.lib === '0,00' && d === false && e === false)) process.exit(1);
