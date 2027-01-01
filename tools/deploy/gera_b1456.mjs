// B1456: gera tools/deploy/publicar/b1456.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function semValor1163(env, fone, sid) {";
const n1 = `/* B1456 (engenheiro 01/01, falha 6348, final 7595): o CONSULTAR CPF do agente (e o CPF digitado pelo cliente) mandava 'em instantes te mando o valor certinho' e só depois a nuvem via a proposta aberta e não simulava. Agora a mesma conferência (New Corban e trabalhos da nuvem) roda antes do aviso: com proposta aberta sai só o texto neutro da B1163, sem prometer valor e sem a 00 C. Proposta paga não conta (a simulação segue). A leitura é aproveitada na f1Roda, sem consultar duas vezes; erro ou mais de 5 s = como era. B1456 = 0 desliga; contador b1456_neutro */
async function aberta1456(env, cpf, fone, sid, doAg) { const R = { n: undefined, sim: false }; try { if (String((env && env.B1456) || '1') === '0' || String(env.ZAP_NUVEM || '') !== '1' || !agenteApiOn(env) || String(env.F1_PROP_AG || '1') === '0' || /^bm:/.test(String(sid || ''))) return R; const n = await Promise.race([ncTem1559(env, cpf), new Promise(z => setTimeout(() => z('erro tempo'), 5000))]); if (typeof n !== 'string' || /^erro/.test(n)) return R; R.n = n; if (/ paid$/.test(n)) return R; R.sim = /^proposta /.test(n) || (!n && String(env.CPF_VIVO || '1') !== '0' && !!(await jobVivoCpf(env, cpf, fone, doAg ? 1 : 0))); if (R.sim) { await cntMais(env, 'b1456_neutro'); await log(env, 'f2', String(fone).slice(-4) + ' B1456: já tem proposta aberta → aviso sem promessa de valor'); } } catch (e) {} return R; }
`;
const a2 = "let mot88 = null; const ordem = async (cpf, fonte) => {", n2 = "let n1456, mot88 = null; const ordem = async (cpf, fonte) => {";
const a3 = "x88.L = async s9 => {", n3 = "x88.n1456 = n1456; x88.L = async s9 => {";
const a4 = "let n59 = await ncTem1559(env, x.cpf); if (/^erro/", n4 = "let n59 = typeof x.n1456 === 'string' ? x.n1456 : await ncTem1559(env, x.cpf);   /* B1456 */ if (/^erro/";
const a5 = "const nt1163 = !ev.fcRe && !ev.agenteCpf && await semValor1163(env, fone, sid);";
const n5 = "let nt1163 = !ev.fcRe && !ev.agenteCpf && await semValor1163(env, fone, sid); if (!ev.fcRe && !nt1163) { const r1456 = await aberta1456(env, cpfT, fone, sid, ev.agenteCpf); n1456 = r1456.n; nt1163 = r1456.sim; }   /* B1456 */";
const T = [[a1, n1 + a1], [a2, n2], [a3, n3], [a4, n4], [a5, n5]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1456.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
