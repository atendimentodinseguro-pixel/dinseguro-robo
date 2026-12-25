#!/usr/bin/env python3
# Gera tools/deploy/hunks-b945.json (ou publicar/b945.json com --publicar) e aplica em nuvem/worker.js
# B945 — DOCUMENTO QUE O C6 JÁ ACEITOU NÃO VAI PARA A LISTA DA STEFANY
#
# De onde veio (25/12/2026, visto ao vivo): o robô reenviou o documento às 18:50, o C6 aceitou às 18:59 e a proposta foi para ANALISE SELFIE.
# Às 19:21 a nuvem pôs na lista "o robô anexou e o banco continua pedindo". Dois motivos: a conferência de meia hora depois perguntava ao
# New Corban, que demora a atualizar o status do C6; e a palavra SELFIE (ou DOC) em qualquer lugar do status contava como pendência, também
# em "ANALISE SELFIE" e "ANALISE DOCUMENTAL", que são o banco analisando.
#
# O que faz, só no C6, só depois de o robô anexar (rb 2) e só com a esteira lida pelo robô há menos de 30 min: ainda pede (DOCUMENTOS PENDENTES, PENDENTE DOCUMENTOS, AGUARDANDO
# ENVIO DOC., AGUARDA SELFIE) → avisa, como antes; em ANALISE DOCUMENTAL ou ANALISE CREDITO → espera o banco terminar, sem
# aviso; passou do documento → encerra sem aviso. Esteira velha ou proposta fora dela → pergunta ao New Corban, como antes.
# A tarefa de documento que já está na lista sai pela mesma regra. Nenhum texto a cliente. Chave B945 = 0 desliga; contadores b945_ok, b945_espera.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B945 (25/12/2026 19:21, visto ao vivo): o C6 aceitou o documento e a nuvem pôs na lista 'o banco continua pedindo', porque perguntava ao New Corban (demora a atualizar) e lia 'ANALISE SELFIE' como pendência. No C6, depois de o robô anexar, vale primeiro a esteira lida por ele (até 30 min). true = não pede mais · false = ainda pede · null = o banco está analisando · undefined = a esteira não responde (vale o New Corban). B945 = 0 desliga */
const b945On = env => String((env && env.B945) || '1') !== '0', PEDE945 = /DOCUMENTOS?\s+PEND|PENDENTE\s+(?:DE\s+)?DOC|ENVIO\s+(?:DE\s+)?DOC|AGUARDA(?:NDO)?\s+(?:A\s+)?SELFIE|SELFIE\s+PEND/i;
async function esteira945(env, it) { try { if (!b945On(env) || !it || it.banco !== 'C6' || +it.rb !== 2 || !it.num) return undefined; const E = await c6Le(env), e = E && E.p && E.p[String(it.num)]; if (!e || Date.now() - (+E.tl || +E.t || 0) > 30 * 60000) return undefined; const tx = c6Txt(e); if (/^\s*(REP|CAN|INT)\b/i.test(String(e.s || ''))) return true; if (PEDE945.test(tx)) return false; if (/AN[ÁA]LISE\s+(?:DOCUMENTAL|CR[ÉE]DITO)/i.test(String(e.a || ''))) { try { await cntMais(env, 'b945_espera'); } catch (e2) {} return null; } if (/^\s*(AND|PEN)\b/i.test(String(e.s || '')) && /CONCLU/i.test(String(e.f || ''))) { try { await cntMais(env, 'b945_ok'); } catch (e2) {} return true; } return undefined; } catch (e) { return undefined; } }
"""

T = [
  ["async function docResolvido(env, it) { try { if (!it || !it.num || !env.NC_TOKEN) return null; ",
   BLOCO + "async function docResolvido(env, it) { try { if (!it || !it.num || !env.NC_TOKEN) return null; { const e945 = await esteira945(env, it); if (e945 !== undefined) return e945; } "],
  ["': o banco não pede mais → parei de avisar'); continue; } }\n",
   "': o banco não pede mais → parei de avisar'); continue; } if (res === null && (await esteira945(env, it)) === null) { fica.push(it); continue; } }   /* B945: o banco está analisando → não repete o aviso */\n"],
  ["return 'documento entrou'; return sit && sit.c6 && !/DOC|SELFIE/i.test(sit.tx) ? agora : ''; }",
   "return 'documento entrou'; return sit && sit.c6 && !(b945On(env) ? PEDE945 : /DOC|SELFIE/i).test(sit.tx) ? agora : ''; }"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'esteira945' not in s, 'o worker já tem a B945 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b945.json' if '--publicar' in sys.argv else 'hunks-b945.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:   # cópia para teste, sem tocar no worker do repositório
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
