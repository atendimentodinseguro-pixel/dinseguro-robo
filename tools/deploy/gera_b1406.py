# B1406 a B1410: gera tools/deploy/publicar/b1406.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
v = "function f2HoraDita(txt, ag) { const t = String(txt || '').toLowerCase(); const amanha"
n = r"""/* B1406 (engenheiro 31/12, falha 6340, final 2523): a nuvem perguntou o horário, a cliente se despediu com 'Boa noite' e a leitura achou 'a noite' dentro de 'boa noite' → 'fica combinado' para as 19h. O cumprimento 'boa noite' / 'boa tarde' sai antes de procurar a hora. B1406 = 0 desliga */
let B1406_ON = true; const BOA1406 = /(?<![\wÀ-ÿ])boa (?:noite|tarde)(?![\wÀ-ÿ])/g;
function f2HoraDita(txt, ag) { const t = B1406_ON ? String(txt || '').toLowerCase().replace(BOA1406, ' ') : String(txt || '').toLowerCase(); const amanha"""
T.append([v, n])
v = "async function f2DepoisResposta(env, P, txt, o) { const ag = Date.now();"
T.append([v, v.replace("{ const ag", "{ B1406_ON = String((env && env.B1406) || '1') !== '0'; const ag")])
v = "return !r.data.some(q => q && (comAum || !ncEhAum(q)) && !(dt(q) < desde)); }"
n = "return !r.data.some(q => q && (comAum || !ncEhAum(q)) && !(comAum && outro1407(env, q)) && !(dt(q) < desde)); }"
T.append([v, n])
v = "async function ncNada1041(env, cpf, desde, comAum) {"
n = r"""/* B1407 (engenheiro 31/12, falhas 6341 e 6342, final 8060): na nova tentativa do aumento, a renovação do C6 digitada no mesmo minuto contava como 'proposta nova' e a nuvem parava. Quem confere o AUMENTO não conta renovação nem troca (pelo produto do New Corban); empréstimo novo, aumento e produto desconhecido continuam parando. B1407 = 0 desliga */
const outro1407 = (env, q) => String((env && env.B1407) || '1') !== '0' && ['port', 'refin'].includes(cadProd854(q));
""" + v
T.append([v, n])
v = "const oferta928 = tx => ofe928(B1313_ON ? String(tx == null ? '' : tx).replace(SALDO1313, ' ') : tx),"
n = r"""/* B1408 (engenheiro 31/12, falha 6330, final 4326): a explicação de como pedir a liberação ao banco antigo ('Pode confirmar o saldo e liberar o meu contrato… senão você perde os R$ …') também não é oferta nova. B1408 = 0 desliga */ let B1408_ON = true; const CONTR1408 = /\b(?:liberar|libera[çc][ãa]o\s+d[oe])\s+(?:o\s+)?(?:meu|seu|teu)\s+contrato\b/gi, limpa1408 = tx => B1408_ON ? tx.replace(CONTR1408, ' ') : tx; const oferta928 = tx => ofe928(B1313_ON ? limpa1408(String(tx == null ? '' : tx).replace(SALDO1313, ' ')) : tx),"""
T.append([v, n])
v = "async function fechou928(env, o) { B1313_ON = String((env && env.B1313) || '1') !== '0';"
T.append([v, v + " B1408_ON = String((env && env.B1408) || '1') !== '0';"])
v = "const x = f2TxtMsg(L[i]); if (/R\\$\\s*\\*?\\s*\\d/.test(x)) return false; if (/n[ãa]o h[áa] margem"
n = "const x = f2TxtMsg(L[i]); if (semTroca1409(env, x)) return true; if (/R\\$\\s*\\*?\\s*\\d/.test(x)) return false; if (/n[ãa]o h[áa] margem"
T.append([v, n])
v = "function semm1325(env, ms) {"
n = r"""/* B1409 (engenheiro 31/12, falha 6328, final 2775): o agente disse 'a troca não vai dar certo… nenhum banco que trabalha com a gente conseguiu melhorar', com o valor da parcela na frase, e no dia seguinte saiu 'ainda tem interesse na simulação?'. Esse retorno vale como o sem margem, desde que a mesma mensagem não traga outra oferta. B1409 = 0 desliga */
const semTroca1409 = (env, x) => String((env && env.B1409) || '1') !== '0' && /nenhum banco[^.!?\n]{0,60}(?:consegui|faz\b|fez\b|aceit|aprov)|troca n[ãa]o (?:vai dar certo|cabe|deu certo)/i.test(x) && !/aumento|renova|empr[ée]stimo novo|cr[ée]dito|https?:|\bSIM\b|\bmas\b|(?<!n[ãa]o )(?:liberad|dispon[íi]ve|separad)/i.test(x);
""" + v
T.append([v, n])
v = "return String(x.stage || '') === 'in_progress' || /^(ANDAMENTO|PENDENTE|APROVADO"
n = "if (B1410_ON && /^(ANDAMENTO|PENDENTE)$/.test(bs) && falta1410(L, x)) return false; " + v
T.append([v, n])
v = "function cesta797Assinou(L, t0) {"
n = r"""/* B1410 (engenheiro 31/12, falha 6335, final 1028): a portabilidade do C6 fica 'ANDAMENTO' no New Corban antes da selfie, e a CESTA chamou o agente duas vezes como 'o cliente JÁ ASSINOU'. A troca e o refin dela têm UM link só: se outra proposta do mesmo link ainda está em PENDENTE FORMALIZACAO, a de ANDAMENTO também não foi assinada. Sem par com o mesmo link = como antes (ANDAMENTO conta). B1410 = 0 desliga */
let B1410_ON = true; const falta1410 = (L, x) => { const lk = y => String(((y || {}).bank_reference || {}).formalization_link || '').trim(), k = lk(x); return !!k && x.stage === 'awaiting_formalization' && !(x.dates || {}).formalization_date && (L || []).some(y => y && y !== x && lk(y) === k && y.stage === 'awaiting_formalization' && /^PENDENTE\s+FORMALIZA/i.test(String((y.bank_reference || {}).bank_status || ''))); };
""" + v
T.append([v, n])
v = "async function cesta797Varre(env) {"
T.append([v, v + " B1410_ON = String((env && env.B1410) || '1') !== '0';"])
for a, b in T: assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1406.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
