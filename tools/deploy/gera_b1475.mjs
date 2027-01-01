// B1475: gera tools/deploy/publicar/b1475.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function rptRoda(env) {";
const n1 = String.raw`/* B1475 (engenheiro 01/01, falha 6648, final 0897): cliente com duas trocas escreveu 'Não confirmei nada eu cancelei' e a régua de cada troca abriu um chamado para a mesma fala, com 3 min de diferença. Agora a fala de oferta/desistência chama o agente uma vez por cliente: a régua da outra troca só anota. Só vale se o primeiro chamado saiu mesmo (ou entrou na fila do agente); a pausa da régua e o aviso à Stefany seguem iguais nas duas. Erro de leitura = chama, como era. B1475 = 0 desliga; contador b1475_fala */
const k1475 = (R, t) => 'rpt1475_' + String(R.fone).replace(/\D/g, '').slice(-8) + '_' + t;
async function ja1475(env, R, t) { try { if (String((env && env.B1475) || '1') === '0') return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k1475(R, t), Date.now()).first(); if (!r || !r.v || String(r.v) === String(R.id)) return false; try { await cntMais(env, 'b1475_fala'); } catch (e) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: a mesma fala já chamou o agente pela outra troca (NC ' + r.v + ') → só marquei como lida (B1475, NC ' + R.id + ')'); return true; } catch (e) { return false; } }
async function marca1475(env, R, t, ret) { try { if (String((env && env.B1475) || '1') !== '0' && /^(?:agente chamado|na fila do agente)/.test(String(ret || ''))) await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k1475(R, t), String(R.id), Date.now() + 2 * 864e5).run(); } catch (e) {} }
` + a1;
const a2 = "if (R.conv) await chamaClaude(env, ag, R.fone, R.nm, R.conv, msg, '', 'Zap Responder'); else await bmOrdem(env, { id: 'rpt_'", n2 = a2.replace('await chama', 'return await chama');
const a3 = "catch (eC) {} } await agente(so1155 ? ", n3 = "catch (eC) {} } if (!(await ja1475(env, R, x.t))) await marca1475(env, R, x.t, await agente(so1155 ? ";
const a4 = "tentar melhorar; não deu → avisar a Stefany.');   /* B1155 */", n4 = "tentar melhorar; não deu → avisar a Stefany.'));   /* B1155, B1475 */";
const T = [[a1, n1], [a2, n2], [a3, n3], [a4, n4]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1475.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
