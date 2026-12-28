// gera a B1118: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1118.json · uso: node tools/deploy/gera_b1118.mjs [caminho do worker] [pasta de saída]
// B1118 (Stefany 28/12/2026 08:24, 09:03 e 09:09): a oferta SEM empréstimo novo leva a etiqueta do que foi oferecido (08 A, 09 A, 05 O), não a 01 A (INSS com margem).
import fs from 'node:fs';
const W = process.argv[2] || new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a regra e a chave de desligar, logo antes do envio da oferta
t(`async function f2SimEnvia(env, P, x) { P.st = 'sim'; P.tSim = Date.now(); P.tSt = P.tSim; await f2Poe(env, P);`, `/* B1118 (Stefany 28/12/2026 08:24, com a foto de uma conversa: "O cliente recebeu proposta só de troca e aumento e marcou com tag de margem, né? Tem que usar as tags corretamente." · 09:03: "Pode publicar na nuvem essa parte da etiqueta que você falou, levando a 01A, trocar para 08, da renovação para [09], isso aí ok." · 09:09: "Sim, a etiqueta certa da oferta pode publicar."): a oferta SEM empréstimo novo não leva mais a 01 A (INSS com margem). Leva a etiqueta do que foi oferecido: troca (port/combo) → 08 A · renovação (refin) → 09 A · aumento → 05 O (etiqueta nova, "Aumento com oferta"). Oferta COM empréstimo novo segue com a 01 A, como sempre. Para a 01 A não voltar por outro caminho, o zelador (fechamento da conversa), o fechamento da janela de 24 h (zj) e a padronização da B667 (card Simulação/Link sem etiqueta de etapa) também deixam de pôr a 01 A em quem recebeu oferta sem empréstimo novo nos últimos 8 dias; e a B1064 (01 I antiga com oferta nova) passa a valer também com a etiqueta da oferta. Só etiqueta: não manda mensagem nem muda a régua. B1118 = 0 volta tudo como era; contador b1118_etq */
const ET1118 = { '08A': '6b22905293d6bfe672065a4c', '09A': '6b22904ea75ba3090c070ea4', '05O': '6b325cfb3bb745d60abc0a04' };
const b1118On = env => String((env && env.B1118) || '1') !== '0' && String((env && env.ETQ_MARCA) || '1') !== '0';
const semNovo1118 = P => !!P && (!!P.semMargem || !(numL2(P.lib) > 0)) && ((P.oferta && P.oferta.itens) || []).some(y => y && y.tipo && y.tipo !== 'margem');
const et1118 = (env, P) => { try { if (!b1118On(env) || !semNovo1118(P)) return []; const it = ((P.oferta && P.oferta.itens) || []).filter(y => y && y.tipo), q = []; if (it.some(y => y.tipo === 'port' || y.tipo === 'combo')) q.push('08A'); if (it.some(y => y.tipo === 'refin')) q.push('09A'); if (it.some(y => y.tipo === 'aumento')) q.push('05O'); return q; } catch (e) { return []; } };
const etOf1118 = (env, et) => b1118On(env) && Object.values(ET1118).some(e => (et || []).includes(e));
async function marca1118(env, P, q) { try { Object.keys(ET1118).forEach(k => { if (!ETQ_ID[k]) ETQ_ID[k] = ET1118[k]; }); await etqMarca(env, P.fEnvio || P.fone, q, [], 'B1118 oferta sem empréstimo novo'); try { await cntMais(env, 'b1118_etq'); } catch (e) {} return 'B1118 ' + q.join('+'); } catch (e) { return 'erro'; } }
const seg1118 = (env, P) => b1118On(env) && !!P && +P.tSim > 0 && Date.now() - (+P.tSim) < 8 * 86400000 && semNovo1118(P);
async function naoA1118(env, fone) { try { if (!b1118On(env)) return false; return seg1118(env, await f2Pega(env, fone)); } catch (e) { return false; } }
const zj1118 = (env, D, P) => { try { if (D && Array.isArray(D.add) && seg1118(env, P)) D.add = D.add.filter(e => e !== ZJ_ET.A); } catch (e) {} return D; };
async function f2SimEnvia(env, P, x) { P.st = 'sim'; P.tSim = Date.now(); P.tSt = P.tSim; await f2Poe(env, P);`);

// 2) no envio da oferta: sem empréstimo novo → etiqueta do que foi oferecido; com empréstimo novo → 01 A, como antes
t(`let e1 = '?', e2 = '?', e4 = '?'; try { e1 = await zrApi(env, '/api/vincular_etiquetas', { chatId: String(P.fEnvio), labels_to_add: [F2_ET_A], labels_to_remove: [] }, P); } catch (e) {}
  try { e2 = await nvCard(env, P, F2_ST_SIM,`, `let e1 = '?', e2 = '?', e4 = '?'; const q1118 = et1118(env, P); try { e1 = q1118.length ? await marca1118(env, P, q1118) : await zrApi(env, '/api/vincular_etiquetas', { chatId: String(P.fEnvio), labels_to_add: [F2_ET_A], labels_to_remove: [] }, P); } catch (e) {}   /* B1118 */
  try { e2 = await nvCard(env, P, F2_ST_SIM,`);

// 3) zelador: ao fechar a conversa não põe a 01 A em quem recebeu oferta sem empréstimo novo
t(`let e1 = '-', e2 = '?'; if (etq) { try { e1 = await zrApi(env, '/api/vincular_etiquetas', { chatId: String(c.chatId || c.chat_id || r.fone).replace(/@.*$/, ''), labels_to_add: [etq], labels_to_remove: [] }, quem); } catch (e) { e1 = 'erro'; } }`, `let e1 = '-', e2 = '?'; if (etq === ZEL_ET.a && await naoA1118(env, r.fone)) { etq = ''; e1 = 'B1118 sem a 01 A'; }   /* B1118 */ if (etq) { try { e1 = await zrApi(env, '/api/vincular_etiquetas', { chatId: String(c.chatId || c.chat_id || r.fone).replace(/@.*$/, ''), labels_to_add: [etq], labels_to_remove: [] }, quem); } catch (e) { e1 = 'erro'; } }`);

// 4) padronização da B667: card em Simulação/Link sem etiqueta de etapa não ganha a 01 A quando a oferta foi sem empréstimo novo
t(`if ([ZEL_ST.sim, ZEL_ST.link].includes(st) && !et.some(e => PAD_ETAPA.includes(e))) quer = ZEL_ET.a; else if (`, `if ([ZEL_ST.sim, ZEL_ST.link].includes(st) && !et.some(e => PAD_ETAPA.includes(e))) quer = (await naoA1118(env, fone)) ? '' : ZEL_ET.a;   /* B1118 */ else if (`);

// 5) B1064 (01 I antiga com oferta nova): vale também com a etiqueta da oferta, já que a 01 A não vai mais nessas ofertas
t(`st !== ZEL_ST.sim || !et.includes(ZEL_ET.i) || !et.includes(ZEL_ET.a) || [ZEL_ET.k, ZEL_ET.loasI].some(e => et.includes(e))) return 0;`, `st !== ZEL_ST.sim || !et.includes(ZEL_ET.i) || !(et.includes(ZEL_ET.a) || etOf1118(env, et)) || [ZEL_ET.k, ZEL_ET.loasI].some(e => et.includes(e))) return 0;   /* B1118: vale também a etiqueta da oferta (08 A, 09 A, 05 O) */`);

// 6) fechamento da janela de 24 h (zj): "recebeu simulação e sumiu" / "recebeu o link e não assinou" não põe a 01 A em quem recebeu oferta sem empréstimo novo
t(`const D = zjDecide(et, st, L, P, b1037On(env));`, `const D = zj1118(env, zjDecide(et, st, L, P, b1037On(env)), P);   /* B1118 */`);

const O = process.argv[3] || new URL('./publicar', import.meta.url).pathname;
fs.writeFileSync(W, s); fs.writeFileSync(O + '/b1118.json', JSON.stringify(H, null, 1)); console.log(H.length + ' trechos · tamanho ' + s.length);
