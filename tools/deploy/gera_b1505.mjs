// B1505: aplica os trechos no nuvem/worker.js e grava tools/deploy/publicar/b1505.json
import fs from 'node:fs';
const W = 'nuvem/worker.js'; let s = fs.readFileSync(W, 'utf8');
const T = [
["/* B827 (Stefany 23/12 13:28 'Sim' — regra e texto aprovados por ela)",
"/* B1505 (engenheiro 02/01, falha 6818, final 3322): oferta do aumento antiga e sem resposta (mais de 24 h) segurava o pedido do extrato da B827, e o cliente que voltava recebia o 'sem margem' seco; e, chegando o extrato, a oferta nova também não saía. A régua é a mesma que a oferta do aumento já usa (B1216, volta1216). Disse não, link vivo, aumento assinado ou proposta de aumento viva no New Corban = como era. B1505 = 0 desliga; contador b1505_volta */\nasync function velho1505(env, old, cpf) { try { if (String((env && env.B1505) || '1') === '0' || !old || !(await volta1216(env, old, 864e5))) return false; if (await viva1131(env, cpf)) return false; try { await cntMais(env, 'b1505_volta'); } catch (e) {} return true; } catch (e) { return false; } }\n/* B827 (Stefany 23/12 13:28 'Sim' — regra e texto aprovados por ela)"],
["if (await aumLe(env, x.fone)) return ''; if (await aumTemTag(env, x)) return '';",
"{ const a1505 = await aumLe(env, x.fone); if (a1505 && !(await velho1505(env, a1505, x.cpf))) return ''; }   /* B1505 */ if (await aumTemTag(env, x)) return '';"],
["  if (await aumLe(env, P.fone)) return out;   /* já existe aumento deste telefone",
"  const o1505 = await aumLe(env, P.fone), n1505 = !!o1505 && +P.b827 > (+o1505.tOf || +o1505.tMod || Infinity) && !(+((o1505.recalc || {}).t) > +P.b827) && await velho1505(env, o1505, cpf);   /* B1505: o extrato foi pedido de novo depois da oferta antiga */ if (o1505 && !n1505) return out;   /* já existe aumento deste telefone"],
["const kJ = 'aum825_' + f13(P.fone); if (await kvGet1438(env, kJ)) return out;",
"const kJ = 'aum825_' + f13(P.fone), j1505 = await kvGet1438(env, kJ); if (j1505 && !(n1505 && +j1505 < +P.b827)) return out;"]
];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync('tools/deploy/publicar/b1505.json', JSON.stringify(T, null, 1) + '\n');
