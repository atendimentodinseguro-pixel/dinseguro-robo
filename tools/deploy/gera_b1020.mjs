// gera a B1020: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1020.json · uso: node tools/deploy/gera_b1020.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t("async function mem867Poe(env, x, f) { try {", String.raw`/* B1020 (engenheiro 27/12, falha 4552, final 9507): a parada da B812 (margem não confirmada) manda o agente seguir com o aumento, mas não guardava a consulta → OFERTA AUMENTO voltava 'não tenho este cliente na memória'. Agora guarda por 24 h, como a B867, sem a marca de sem margem (a oferta sai com o texto de quem tem outra coisa em andamento e sem os toques que encerram a conversa: ainda falta o extrato). Só guarda; não manda nada. B1020 = 0 desliga; contador b1020_mem */
async function mem867Poe(env, x, f, b1020) { try {`);
t("temEmp: 1, semMargem: 1, ficha: f2FichaDe(env, f)", "temEmp: 1, semMargem: b1020 ? 0 : 1, b1020: b1020 ? 1 : 0, ficha: f2FichaDe(env, f)");
t("+ b812Msg(mFc812, v8, +RM.__ctMc || 0, fa8, 0); try { await cntMais(env, 'b812'); } catch (e) {}", "+ b812Msg(mFc812, v8, +RM.__ctMc || 0, fa8, 0); try { await cntMais(env, 'b812'); } catch (e) {} if (String(env.B1020 || '1') !== '0' && b867On(env) && !/^bm:/.test(String(x.sid || '')) && await mem867Poe(env, x, f, 1)) { try { await cntMais(env, 'b1020_mem'); } catch (e) {} }   /* B1020 */\n   ");
t("→ uso a consulta guardada (sem margem pelo Multicorban)'); } }", "→ uso a consulta guardada (' + (M7.b1020 ? 'B1020: margem não confirmada, B812' : 'sem margem pelo Multicorban') + ')'); } }");
t("' min: deu SEM MARGEM pelo Multicorban e a consulta está guardada (B867)", "' min: ' + (M7.b1020 ? 'a MARGEM NÃO FOI CONFIRMADA (B812)' : 'deu SEM MARGEM pelo Multicorban') + ' e a consulta está guardada (B867)");
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1020.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
