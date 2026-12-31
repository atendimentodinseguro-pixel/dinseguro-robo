# B1423, B1424 e B1425: gera tools/deploy/publicar/b1423.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
a = "const desf971 = (env, ms, tU) => { try { return b971On(env) && "
T.append([a, r"""/* B1423 (engenheiro 31/12, falha 6455, final 6802): 'DESFECHO: sem troca possível agora → conversa fechada' não era lido como desfecho (só sem margem, sem oferta e nenhum banco), e de manhã saiu 'ainda tem interesse na simulação que te mandei?'; o 'Sim' dela não era aceite de nada. Cliente que escreveu depois do desfecho: como antes. B1423 = 0 desliga */ const DESF1423 = /^[^\n]*AGENTE NUVEM[^\n—]{0,60}—\s*DESFECHO\s*:[^\n]*\bsem troca\b[^\n]*conversa fechada/i;
const desf971 = (env, ms, tU) => { try { if (b971On(env) && String((env && env.B1423) || '1') !== '0' && (ms || []).some(m => m && !m.isRemoved && m.autor === 'comentario' && (Date.parse(m.createdAt) || 0) > (+tU || 0) && DESF1423.test(f2TxtMsg(m)))) return true; return b971On(env) && """])
b = "async function rptRoda(env) { if (String(env.F2_RPT || '1') === '0'"
T.append([b, r"""/* B1424 (engenheiro 31/12, falha 6460, final 9456): troca no Quali assinada em 30/12 e parada em 'Documentos não encontrados'; sem notícia da anuência, 1 dia útil depois a régua disse 'o pedido do saldo já foi para o Safra, que tem até quinta-feira, 07/01'. No C6 a B1005 já não fala em pedido do saldo com documento pendente. Agora, fora do C6, com o último retorno do banco pedindo documento e sem anuência pedida nem feita e sem data de volta do saldo, o prazo, o vídeo e os Dias esperam; quando o banco deixa de pedir, a contagem recomeça dali. Leitura falhou = como era. B1424 = 0 desliga; contador b1424_doc */
const DOC1424 = /DOCUMENTOS?\s+N[ÃA]O\s+ENCONTRAD|ENVIO DOC|PENDENTE DOC|DOCUMENTOS? PEND/i;
function pede1424(L) { const O = (L || []).map((o, i) => ({ i, t: Date.parse(o && o.created_at) || 0, tx: String((o && o.text) || '').replace(/<[^>]+>/g, '').trim() })).filter(o => o.tx && !/^(?:Altera[çc][ãa]o de Proposta|Proposta (?:Assinada|inclu[íi]da)|IN100\b)/i.test(o.tx)).sort((a, b) => b.t - a.t || a.i - b.i); return !!O.length && DOC1424.test(O[0].tx); }
async function doc1424(env, R, ag) { try { if (String((env && env.B1424) || '1') === '0' || R.c6 || !R.num || R.pago || R.sv898 || +R.passo >= 5 || (!R.doc1424 && ag - (+R.dv1424 || 0) < 2 * 3600000)) return 0; let p = false; if (!(+R.ret > 0) && !(await anu1217(env, R))) { const o = await ncReq2(env, 'GET', '/proposals/' + R.id + '/observations?per_page=50'); if (!o || !Array.isArray(o.data)) return R.doc1424 ? 1 : 0; p = pede1424(o.data); } R.dv1424 = ag;
  if (p) { if (!R.doc1424) { R.doc1424 = ag; try { await cntMais(env, 'b1424_doc'); } catch (e) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o banco ainda pede o documento → o prazo, o vídeo e os Dias esperam (B1424)'); } return ag - R.doc1424 > 15 * 864e5 ? 2 : 1; }
  if (R.doc1424) { delete R.doc1424; if (!(+R.ret > ag)) { R.cip = ag; R.cipOk893 = 1; } await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: o banco não pede mais o documento → a contagem começa agora (B1424)'); } return 0; } catch (e) { return R.doc1424 ? 1 : 0; } }
async function rptRoda(env) { if (String(env.F2_RPT || '1') === '0'"""])
c = "      if (b1217On(env) && !R.v17 && +R.passo < 4 && !R.sv898 && !(b898s && rptJaVoltou898(R))) {"
T.append([c, r"""      if (!fw898 && !(b898s && rptJaVoltou898(R))) { const d24 = await doc1424(env, R, ag); if (d24 === 2) { await fim('régua completa (15 dias com o banco pedindo o documento; B1424)'); continue; } if (d24) { R.prox = ag + 30 * 60000; await grava(); continue; } base54 = rptBase893(R, b893c); }   /* B1424 */
""" + c])
d = "continue; }   /* B1308 */ if (nota && clt1219(env, x.tx)) {"
T.append([d, r"""continue; }   /* B1308 */ if (nota && feito1425(env, x.tx)) { await fecha(x, 'o agente já anotou RESOLVIDO', 'b1425_feito'); continue; }   /* B1425 */ if (nota && clt1219(env, x.tx)) {"""])
e = "async function prep1219(env, A, ag) {"
T.append([e, r"""/* B1425 (engenheiro 31/12, falha 6458, final 6217): 'STEFANY: RESOLVIDO — não precisa mais entrar no portal do Daycoval' ficou como texto de tarefa aberta e virou falha para o engenheiro. A tarefa que nasce da nota e já começa com RESOLVIDO fecha sozinha; com 'mas', 'porém', 'falta' ou 'ainda', segue aberta (igual à B1150). B1425 = 0 desliga; contador b1425_feito */
const feito1425 = (env, tx) => String((env && env.B1425) || '1') !== '0' && /^\W*RESOLVID[OA]\b/i.test(String(tx || '')) && !/\b(?:mas|por[ée]m|falta|ainda|PENDENTE)\b/i.test(String(tx || '').replace(/n[ãa]o\s+falta/gi, ''));
async function prep1219(env, A, ag) {"""])
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1423.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
