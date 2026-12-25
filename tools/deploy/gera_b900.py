#!/usr/bin/env python3
# Gera tools/deploy/publicar/b900.json e aplica no nuvem/worker.js.
# B900 (24/12, achado 12 da passagem das 12:40; OK da Stefany 25/12 14:43): a régua da portabilidade chamava o agente para
#  CADA fala do cliente que ela lia, mesmo quando o agente já tinha respondido em tempo real (o agente anotou em duas
#  conversas: "ENGENHEIRO: a régua da portabilidade está reabrindo, um a um, chamados de mensagens … que já têm resposta").
#  Agora: fala comum do cliente ("o cliente respondeu à régua") que já tem NOTA DO AGENTE depois dela só é marcada como lida.
#  Não muda: oferta do banco antigo / desistência (pausa, aviso à Stefany e agente), COMBINADO, SIM e mensagem nossa
#  encaminhada de volta. Fala sem nota do agente depois dela continua chamando o agente (a rede de segurança fica).
#  A nota só conta se veio 15 s ou mais depois da fala: antes disso o agente estava fechando o assunto anterior e pode
#  não ter visto a fala nova (as sessões reais levam 30 s ou mais até a nota). Mesmo critério do B650 (SEMRESP_JAOLHOU).
#  Chave B900 = 0 desliga. Nenhum texto a cliente.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1. chave no começo da volta ----
V1 = "let n898 = 0;   /* B898 */"
P.append((V1, V1 + " const b900 = String(env.B900 || '1') !== '0';   /* B900 */"))

# ---- 2. a nota mais nova do agente na conversa (as notas não entram na lista L de mensagens) ----
V2 = "let L = []; if (R.h) { const m = await bmMsgs(env, R.h, 120); if (m.erro) { R.prox = ag + 10 * 60000; await grava(); continue; }"
P.append((V2, "let nota900 = 0, j900 = 0;   /* B900 */ " + V2))
V3 = "L = (g.j.messages || []).filter(m => m && !m.isRemoved && m.autor !== 'system' && m.autor !== 'comentario').map(m => ({ t: Date.parse(m.createdAt) || 0, u: m.autor === 'usuario', tx: f2TxtMsg(m) })); }\n      L.sort((a, b) => a.t - b.t); const nos = re => L.some(x => !x.u && re.test(x.tx)); const ult = L[L.length - 1];"
N3 = ("L = (g.j.messages || []).filter(m => m && !m.isRemoved && m.autor !== 'system' && m.autor !== 'comentario').map(m => ({ t: Date.parse(m.createdAt) || 0, u: m.autor === 'usuario', tx: f2TxtMsg(m) }));"
      " if (b900) { for (const m9 of (g.j.messages || [])) { if (m9 && !m9.isRemoved && m9.autor === 'comentario' && /AGENTE NUVEM/.test(f2TxtMsg(m9))) nota900 = Math.max(nota900, Date.parse(m9.createdAt) || 0); } }   /* B900: a nota mais nova do AGENTE nesta conversa (as notas da nuvem, '☁️ NUVEM', não contam) */ }\n"
      "      L.sort((a, b) => a.t - b.t); const nos = re => L.some(x => !x.u && re.test(x.tx)); const ult = L[L.length - 1];")
P.append((V3, N3))

# ---- 3. fala comum do cliente que o agente já viu: só marca como lida ----
V4 = "if (!cortesia(t) && t) await agente('o cliente respondeu à régua: \"' + t.slice(0, 160) + '\". Responder.'); }\n      if (R.parou) continue;"
N4 = ("if (!cortesia(t) && t) { if (b900 && nota900 - x.t >= 15000) j900++; else await agente('o cliente respondeu à régua: \"' + t.slice(0, 160) + '\". Responder.'); } }   /* B900 (OK da Stefany 25/12 14:43): fala que já tem nota do agente 15 s ou mais depois dela foi vista em tempo real — a régua não abre outro chamado para a mesma fala. B900 = 0 volta ao de antes */\n"
      "      if (j900) { try { await cntMais(env, 'b900_javisto'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: ' + j900 + ' fala(s) do cliente já vista(s) pelo agente (nota dele depois da fala) → só marquei como lida(s), sem abrir outro chamado (B900)'); }\n"
      "      if (R.parou) continue;")
P.append((V4, N4))

for i, (v, n) in enumerate(P, 1):
    c = s.count(v)
    assert c == 1, f'trecho {i}: aparece {c} vez(es)'
    s = s.replace(v, n)
arq.write_text(s, encoding='utf-8')
out = raiz / 'tools' / 'deploy' / 'publicar' / 'b900.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
