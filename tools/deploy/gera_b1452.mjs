// B1452: gera tools/deploy/publicar/b1452.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function pfRoda(env) {";
const n1 = `/* B1452 (engenheiro 31/12, falha 6598, final 3079): o funil lê o refin no status que a régua guardou (R.st), e a régua dorme até a próxima mensagem; o C6 recebeu o documento e o card foi para 'Falta documento' mesmo assim. Agora, no C6, se o guardado pede documento e a esteira do C6 Autorizador, lida DEPOIS dele, mostra a proposta do mesmo cliente sem pedir documento, vale a esteira (só para escolher a coluna; a régua não muda). Proposta fora da esteira, reprovada ou cancelada, ou esteira mais velha: como antes. B1452 = 0 desliga; contador b1452_doc */
function doc1452(env, R, E) { try { if (String((env && env.B1452) || '1') === '0' || !R || R.fim || !R.c6 || !R.num || !R.refin || !E || !E.p || !(+E.t > (+R.stT || 0)) || pfLinha((R.st || {})[R.refin]) !== 'doc') return R; const x = E.p[String(R.num)], z = E.p[refin1304(env, E.p, R.num)]; if (!z) return R; if (x && x.c && z.c ? x.c !== z.c : !(pn(z.n) && lim1305(pn(z.n)) === lim1305(pn(R.nm)))) return R; const t = c6Txt(z); if (!z.a || /^\\s*(REP|CAN)/i.test(String(z.s || '')) || C6_PEDE816.test(t) || PF_DOC_RE.test(t)) return R; return Object.assign({}, R, { st: Object.assign({}, R.st, { [R.refin]: t }) }); } catch (e) { return R; } }
`;
const a2 = "const C = {}; for (const R of recs) { let k = pfFase(R, ag, LT[String(R.num || '')] || [], b893C(env));";
const n2 = "const E52 = await c6Le(env); let n52 = 0; const C = {}; for (const R of recs) { const R52 = doc1452(env, R, E52); if (R52 !== R) n52++; /* B1452 */ let k = pfFase(R52, ag, LT[String(R.num || '')] || [], b893C(env));";
const a3 = "let n = 0, mov = 0, bf850 = 0; const resumo = {};";
const n3 = "if (n52) { try { await cntMais(env, 'b1452_doc', n52); } catch (e) {} } let n = 0, mov = 0, bf850 = 0; const resumo = {};";
const T = [[a1, n1 + a1], [a2, n2], [a3, n3]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1452.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
