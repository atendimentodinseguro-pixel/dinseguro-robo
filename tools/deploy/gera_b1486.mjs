// B1486: gera tools/deploy/publicar/b1486.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function zap936(env, x, soFechada) {";
const n1 = String.raw`/* B1486 (engenheiro 01/01, falha 6684, final 7368): a cliente só respondeu 'Ok' e 'Obg', o agente leu e deixou a nota 'SEM ENVIO, SÓ AGRADECEU', e a tarefa 'escreveu e ninguém respondeu' voltou a ele 3 h depois, porque só mensagem nossa fechava a tarefa. A chamada de sem resposta já respeita essa nota (B650); agora a lista também. Só na 'resp', só quando a última fala é agradecimento e a nota do agente, mais nova que ela, diz SEM ENVIO e não deixa pendência. B1486 = 0 desliga; contador b1486_agrad */
function agrad1486(env, x, ms) { try { if (String((env && env.B1486) || '1') === '0' || !x || x.org !== 'resp') return false; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = L.filter(m => m.autor === 'usuario').sort((a, b) => T(b) - T(a))[0]; if (!u || !cortesia(f2TxtMsg(u))) return false; return L.some(m => { if (m.autor !== 'comentario' || T(m) <= T(u)) return false; const t = String(f2TxtMsg(m) || ''); return /AGENTE NUVEM/.test(t) && /SEM ENVIO/.test(t) && !/STEFANY\s*:\s*PENDENTE/.test(t); }); } catch (e) { return false; } }
` + a1;
const a2 = "if (resp1082(env, x, (g && g.j && g.j.messages) || [])) {";
const n2 = "if (agrad1486(env, x, (g && g.j && g.j.messages) || [])) { try { await cntMais(env, 'b1486_agrad'); } catch (e) {} return 'só agradeceu'; }   /* B1486 */ " + a2;
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1486.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
