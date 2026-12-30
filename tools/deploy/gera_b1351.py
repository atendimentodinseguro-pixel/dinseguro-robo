# gera os trechos da B1351 e da B1352 e aplica no nuvem/worker.js
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
def faz(arq, tr):
    global s
    for v,n in tr:
        assert s.count(v)==1,(arq,s.count(v),v[:80]); s=s.replace(v,n)
    json.dump(tr,open('tools/deploy/publicar/'+arq,'w',encoding='utf-8'),ensure_ascii=False,indent=1)
faz('b1351.json',[
 ["const volta1241 = (tx, fr) =>", r"""/* B1351 (engenheiro 30/12, falhas 6101, 6104, 6111 e 6113, finais 6069 e 8190): dois alarmes falsos da B829. (a) "o INSS pode bloquear o benefício" explica um risco, não convida o cliente a bloquear a gente; só quando quem bloqueia é o INSS ou a Dataprev. (b) "não precisa abrir link nenhum: eu vou dizendo onde tocar" troca o link pela nossa ajuda e segue a venda; sem essa ajuda logo depois, continua acusando. O resto do texto continua lido. B1351 = 0 desliga */
const INSS1351 = /\b(?:inss|dataprev) pode bloquear( de novo| novamente)? (?=(?:o |seu |o seu |esse |este )?beneficio\b)/g, GUIA1351 = /\bnao precisa (?:abrir|clicar em|clicar) link nenhum\b(?=\s*[:,;.-]?\s*(?:que |pois |porque )?eu (?:mesm[ao] )?(?:vou |te |lhe |ja )*(?:dizendo|digo|explicando|explico|guiando|guio|mostrando|mostro|falando|falo|ensinando|ensino|ajudando|ajudo)\b)/g;
const volta1241 = (tx, fr) =>"""],
 ["if (!nota && b1013On(env)) { const n1013 =", "if (!nota && String(env.B1351 || '1') !== '0') { const n1351 = n.replace(INSS1351, ' ').replace(GUIA1351, ' '); if (n1351 !== n) tx = n = n1351; } if (!nota && b1013On(env)) { const n1013 ="],
])
faz('b1352.json',[
 ["async function aumComboVarre(env) {", r"""/* B1352 (engenheiro 30/12, falha 6114, final 1864): o aumento estava junto da troca (combo) e o agente escreveu "⛔ NUVEM: não digitar nada (empréstimo novo, troca, aumento)". A trava segurou a troca, e a nuvem digitou só o aumento, porque a digitação automática do aumento que sobra do combo (B650 e B514) não lia as notas. Agora, antes dela, lê as notas do agente escritas DEPOIS que o aumento entrou no combo: tem essa ordem → não digita e deixa nota. PEDIDO À NUVEM: AUMENTO libera, como já era. O que vem depois de "Próximo:" é plano, não conta. Conversa não lida = como antes. B1352 = 0 desliga; contador b1352_nota */
const AUM1352 = /\bn[ãa]o\s+digit(?:ar|e)\s+(?:nem\s+)?(?:nada\b(?!\s+d[ao]\s+(?:troca|portabilidade))|(?:(?!\b(?:s[óo]|at[ée])(?![a-zà-ú])|\b(?:somente|apenas|mas|pode|antes|junto|por\s+cima|de\s+novo|outr[ao]s?)\b)[^\n;.⛔]){0,90}?\baumentos?\b)/i;
const ordem1352 = tx => String(tx || '').split(/\bPr[óo]ximo\s*:/i)[0].split('\n').some(l => { const i = l.search(/⛔\s*NUVEM\s*:/i); return i >= 0 && AUM1352.test(l.slice(i)); });
async function segura1352(env, A) { try { if (String((env && env.B1352) || '1') === '0') return false; const desde = +A.tMod || 0; if (!desde) return false; const f = f13(A.fone), c = (await nvConv(env, f)) || (await convFechada863(env, f)); if (!c || !c._id) return false; const ms = await f2ConvZapPag(env, String(c._id), desde), T = m => Date.parse(m && m.createdAt) || 0; const m = (ms || []).filter(x => x && !x.isRemoved && x.autor === 'comentario' && T(x) > desde && /AGENTE NUVEM/.test(f2TxtMsg(x)) && !/^\s*☁/.test(f2TxtMsg(x)) && ordem1352(f2TxtMsg(x))).sort((a, b) => T(b) - T(a))[0]; if (!m) return false;
  A.st = 'agente'; A.prox = 0; try { await cntMais(env, 'b1352_nota'); } catch (e) {} await aumLog(env, A, 'B1352: a nota do agente das ' + hm2(T(m)) + ' manda não digitar → NÃO digitei o aumento que estava junto da troca'); await aumPoe(env, A); await aumNota(env, Object.assign({}, A, { conv: String(c._id) }), 'NÃO DIGITADO: a nota do agente das ' + hm2(T(m)) + ' manda não digitar. Quando o cliente disser SIM ao aumento com palavras claras: PEDIDO À NUVEM: AUMENTO que a nuvem digita.'); return true; } catch (e) { return false; } }
async function aumComboVarre(env) {"""],
 ["""await aumLog(env, A, 'B650: aumento preso no combo (troca '""", """if (await segura1352(env, A)) { n++; continue; } await aumLog(env, A, 'B650: aumento preso no combo (troca '"""],
 ["""if (!A || A.st !== 'combo' || A.proposta) return 0; await aumLog(env, A, 'combo com a troca não saiu""", """if (!A || A.st !== 'combo' || A.proposta) return 0; if (await segura1352(env, A)) return 0; await aumLog(env, A, 'combo com a troca não saiu"""],
])
open(W,'w',encoding='utf-8').write(s)
