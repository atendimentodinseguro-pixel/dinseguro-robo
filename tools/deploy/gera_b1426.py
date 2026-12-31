# B1426, B1427 e B1428: gera tools/deploy/publicar/b1426.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
a = "const ela1161 = (o, t) => /^(nota|zj|mao)$/.test(o) && !SE952.test(t) && (aut1394(t) || "
T.append([a, r"""/* B1426 (engenheiro 31/12, falha 6467, final 6482): 'STEFANY: PENDENTE — decidir a regra para cliente com ação de superendividamento' voltava ao agente, que não cria regra. Decisão sem regra é da Stefany (B952). Só vale para a nota que COMEÇA pedindo a regra. B1426 = 0 desliga */
const regra1426 = t => String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1426 || '1') !== '0' && /^\W*(?:PENDENTE\W+)?(?:URGENTE\W+)?(?:DECIDIR|DEFINIR|CRIAR|DIZER) (?:A|UMA|QUAL A|QUAL E A) REGRA\b/.test(t);
const ela1161 = (o, t) => /^(nota|zj|mao)$/.test(o) && !SE952.test(t) && (regra1426(t) || aut1394(t) || """])
b = "async function foto1337(env, f, t) { try { "
T.append([b, r"""/* B1427 (engenheiro 31/12, falha 6465, final 0771): o cliente mandou o comprovante da CORREÇÃO DO NOME ('comprovante.pdf'), a nota do agente dizia 'não averbar por causa desse protocolo', e mesmo assim o robô recebeu a ordem de procurar o AVERBE JÁ. Agora, arquivo, foto ou 'comprovante' sem o cliente dizer que desbloqueou não dá ordem quando a nota ⛔ mais nova do agente (até 48 h) diz 'não averbar' ou que ele não desbloqueou. O agente segue chamado para olhar, e com o desbloqueio certo pede ROBO: averbar. Banco já em AVERBE JÁ: a ordem sai. Leitura falhou = como antes. B1427 = 0 desliga; contador b1427_nota */
async function nota1427(env, f, t) { try { if (String((env && env.B1427) || '1') === '0' || /desbloq|liber|averb|consegui|feito|\bfi(?:z|zemos)\b|pronto/i.test(t)) return false; const c = await nvConv(env, f); if (!c || !/^[0-9a-f]{24}$/i.test(String(c._id || ''))) return false; const T = m => Date.parse(m && m.createdAt) || 0, ag = Date.now(), N = ((await f2ConvZapPag(env, String(c._id), ag - 2 * 864e5, 4)) || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 2 * 864e5 && /AGENTE NUVEM/.test(f2TxtMsg(m)) && /⛔/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0]; if (!N || !/\bn[ãa]o\s+(?:mandar\s+)?averbar\b|\bn[ãa]o\s+desbloqueou\b/i.test(f2TxtMsg(N))) return false; try { await cntMais(env, 'b1427_nota'); } catch (e) {} return true; } catch (e) { return false; } }
async function foto1337(env, f, t) { try { if (await nota1427(env, f, t)) return true;   /* B1427 */ """])
c = "const d = c.slice(0, 70).match(/desde (\\d\\d)\\/(\\d\\d)\\b/);"
T.append([c, r"""if (prox1428(antes)) { antes += 'STEFANY:' + p; continue; } antes += 'STEFANY:' + p; if (/^\s*PENDENTE/i.test(p)) serio = true;   /* B1428 */ """ + c])
d = "const serio = /\\bSTEFANY\\s*:\\s*PENDENTE/i.test(s), P = []; let pronto = 0, desde = 0; for (const p of s.split(/\\bSTEFANY\\s*:/).slice(1)) {"
T.append([d, "let serio = false, antes = s.split(/\\bSTEFANY\\s*:/)[0]; const P = []; let pronto = 0, desde = 0; for (const p of s.split(/\\bSTEFANY\\s*:/).slice(1)) {"])
e = "function stef936(tx) {"
T.append([e, r"""/* B1428 (engenheiro 31/12, falha 6464, final 2977): 'Próximo: … → STEFANY: PENDENTE …' é passo futuro do agente, com condição, e virava tarefa aberta, mesmo depois de o cliente responder outra coisa. Agora só vira tarefa quando a condição acontece e o agente escreve a nota própria, igual à B967/B1088 no recado ao engenheiro. B1428 = 0 desliga */
const prox1428 = a => String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1428 || '1') !== '0' && /(?:^|\n)\s*Pr[óo]ximo\b[^\n:]{0,120}:[^\n]*→\s*$/i.test(a);
function stef936(tx) {"""])
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1426.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
