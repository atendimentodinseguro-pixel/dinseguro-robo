// B1453 (e acerto da B1452): gera tools/deploy/publicar/b1453.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function ltC6(env, P9) {";
const n1 = `/* B1453 (engenheiro 31/12, falha 6598, final 3079): a linha do tempo guardava cada situação do C6 uma vez só (chave = proposta + situação, INSERT OR IGNORE). Proposta que foi de CONCLUÍDO para PENDENTE DOCUMENTOS e voltou a CONCLUÍDO: a volta era ignorada e a última linha continuava pedindo documento. Agora a mudança de situação leva o minuto na chave. B1453 = 0 desliga */
const vez1453 = (env, a, mudou) => String((env && env.B1453) || '1') !== '0' && a && mudou ? '|m' + Math.floor(Date.now() / 60000) : '';
`;
const a2 = "L.push({ k: 'c6|' + k + '|' + ltH(x.s + '|' + x.a + '|' + x.f), t:";
const n2 = "L.push({ k: 'c6|' + k + '|' + ltH(x.s + '|' + x.a + '|' + x.f) + vez1453(env, a, mudou), t:";
const a3 = "async function pfRoda(env) {";
const n3 = `/* B1452, 2ª parte: a mesma coisa na portabilidade. Linha 'C6 Autorizador' que pede documento, com a esteira de agora já sem pedir, passa a valer pela esteira (conserta também as linhas antigas, de antes da B1453) */
function lt1452(env, R, E, L) { try { if (String((env && env.B1452) || '1') === '0' || !R || !R.c6 || !R.num || !E || !E.p) return L; const x = E.p[String(R.num)]; if (!x || !x.a || /^\\s*(REP|CAN)/i.test(String(x.s || ''))) return L; const t = c6Txt(x); if (C6_PEDE816.test(t) || PF_DOC_RE.test(t)) return L; return L.map(l => /^C6 Autorizador/.test(String(l.de || '')) && pfLinha(l.tx) === 'doc' ? { de: 'C6 Autorizador', tx: t } : l); } catch (e) { return L; } }
`;
const a4 = "let k = pfFase(R52, ag, LT[String(R.num || '')] || [], b893C(env));";
const n4 = "const L52 = LT[String(R.num || '')] || []; let k = pfFase(R52, ag, lt1452(env, R, E52, L52), b893C(env));";
const T = [[a1, n1 + a1], [a2, n2], [a3, n3 + a3], [a4, n4]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1453.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
