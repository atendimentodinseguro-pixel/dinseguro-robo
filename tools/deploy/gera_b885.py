#!/usr/bin/env python3
# Gera tools/deploy/publicar/b885.json e aplica em nuvem/worker.js
# B885 (engenheiro 24/12, falhas 3989–3999): a FACTA ficou sem responder das 07:52 em diante; cada aumento com a simulação presa
# virava "não deu oferta → agente" (7 clientes). Banco sem resposta não é recusa: a nuvem tenta de novo sozinha.
# (1) aumAceita: só erro passageiro → nova tentativa a cada 10 min (até 6); cliente escreveu no meio ou acabaram as tentativas → agente.
# (a fila AUMENTO DEPOIS já foi resolvida pela B884 do plantão.)
# Nenhum texto novo a cliente. B885 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
# --- funções
A = "async function aumAceita(env, A) { A.st = 'dig'; A.tAce = Date.now();"
T.append([A, r"""/* B885 (engenheiro 24/12, falhas 3989–3999): banco sem resposta na simulação do aumento não é "sem oferta" → a nuvem tenta de novo sozinha. B885 = 0 desliga */
const b885On = env => String((env && env.B885) || '1') !== '0';
const B885_MAX = 6, B885_MIN = 10;
async function b885Marca(env, A, falhas) { const n = (+(A.b885 || {}).n || 0) + 1; if (!b885On(env) || !aumSoTrans(falhas, env) || n > B885_MAX) return false; const ag = Date.now(); A.b885 = { n, t0: +(A.b885 || {}).t0 || +A.tAce || ag, m: String(falhas[0] || '').slice(0, 110) }; A.st = 'dig'; A.tAce = ag; A.prox = ag + B885_MIN * 60000; await aumPoe(env, A); await aumLog(env, A, 'B885: ' + A.banco + ' ainda não respondeu a simulação → a nuvem simula de novo em ' + B885_MIN + ' min (' + n + '/' + B885_MAX + ')'); if (n === 1) await aumNota(env, A, 'o ' + A.banco + ' não respondeu a simulação agora (não é recusa). A nuvem tenta de novo sozinha a cada ' + B885_MIN + ' min, até ' + B885_MAX + ' vezes, e manda o link. Se o cliente escrever antes disso, a nuvem para e chama o agente.'); try { await cntMais(env, 'b885_espera'); } catch (e) {} return true; }
async function b885Roda(env, A) { const ag = Date.now(), h = aumHora(), K = A.b885; let cli = +A.tCli || 0; try { const P = await f2Pega(env, A.fone); cli = Math.max(cli, +(P && P.cliT) || 0); } catch (e) {}
  if (cli > (+K.t0 || 0) + 5000) { delete A.b885; A.st = 'agente'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'B885: o cliente escreveu enquanto a nuvem esperava o banco → parei as tentativas, agente'); await aumAgente(env, A, 'B885: o ' + A.banco + ' não respondeu a simulação do aumento (não é recusa) e o cliente escreveu durante a espera; a nuvem parou de tentar. Leia a conversa: ele ainda quer o aumento → PEDIDO À NUVEM: AUMENTO; não quer → não digitar.'); return; }
  if (!(h >= 8 && h < 21) && ag - cli > 3 * 3600000) { A.tAce = A.prox = f2Prox8(ag); await aumPoe(env, A); return; }   /* nada proativo das 21h às 8h */
  A.tAce = ag; A.prox = ag + 15 * 60000; await aumPoe(env, A); const B = await aumBusca(env, A);
  const N = await aumLe(env, A.fone); if (N && ((+N.tCli || 0) > (+A.tCli || 0) || N.st !== 'dig')) { if (N.st === 'dig') { N.prox = ag; await aumPoe(env, N); } return; }   /* o cliente escreveu durante a simulação: a próxima volta chama o agente */
  if (!B.of) { if (await b885Marca(env, A, B.falhas)) return; delete A.b885; return aumSemOf885(env, A, B.falhas); }
  delete A.b885; await aumPoe(env, A); await aumLog(env, A, 'B885: ' + A.banco + ' respondeu na tentativa ' + K.n + ' → digitando'); try { await cntMais(env, 'b885_voltou'); } catch (e) {} return aumDigita(env, A, B.of); }
async function aumAceita(env, A) { delete A.b885; A.st = 'dig'; A.tAce = Date.now();"""])
# --- aceite sem oferta
A = "  if (!of) { A.st = 'agente'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'simulação do aumento sem oferta no aceite → agente · '"
T.append([A, "  if (!of) { if (await b885Marca(env, A, falhas)) return; return aumSemOf885(env, A, falhas); }\n  return aumDigita(env, A, of); }\nasync function aumSemOf885(env, A, falhas) { { A.st = 'agente'; A.prox = 0; await aumPoe(env, A); await aumLog(env, A, 'simulação do aumento sem oferta no aceite → agente · '"])
A = "'FACTA tabela Smart normal' : 'Qualibank tabela 617') + ').'); return; }\n  return aumDigita(env, A, of); }"
T.append([A, "'FACTA tabela Smart normal' : 'Qualibank tabela 617') + ').'); return; } }"])
# --- cliente escreve durante a espera
A = "  if (A.st === 'dig') { const tM864 = +A.tMod || 0;"
T.append([A, "  if (A.st === 'dig' && A.b885 && b885On(env) && tx && !cortesia(tx) && Date.now() > (+A.b885.t0 || 0) + 5000) { await b885Roda(env, A); return true; }   /* B885: não promete o link; para e chama o agente */\n" + A])
# --- relógio
A = "if (A.st === 'dig') { if (A.opId) await aumConfere(env, A, false); else if (ag - (+A.tAce || ag) > 15 * 60000) {"
T.append([A, "if (A.st === 'dig') { if (A.opId) await aumConfere(env, A, false); else if (A.b885) await b885Roda(env, A);   /* B885 */ else if (ag - (+A.tAce || ag) > 15 * 60000) {"])
s = W.read_text(encoding='utf-8')
assert '/* B885 ' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:80])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b885.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
