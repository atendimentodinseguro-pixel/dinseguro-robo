#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1186.json (ou publicar/b1186.json com --publicar) e aplica em nuvem/worker.js
# B1186 — CONFIRMAÇÃO NO MEU INSS: UM VÍDEO SÓ POR CLIENTE
#
# De onde veio (visto com cliente de verdade em 28/12 20:13, final 4774, três trocas da FACTA): as propostas do mesmo cliente são conferidas ao mesmo
# tempo. O texto repetido é barrado, mas o vídeo não: ele saiu 2 vezes no mesmo segundo.
#
# O que faz: a primeira proposta que chega marca o cliente por 10 minutos; as outras do mesmo tipo não mandam de novo. Se o envio falhar, a marca sai.
# Troca e empréstimo novo têm textos diferentes e continuam saindo os dois. B1186 = 0 desliga. Contador: b1186_video.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B1186 (28/12 20:13, final 4774, três trocas da FACTA): as propostas do mesmo cliente são conferidas ao mesmo tempo; o texto repetido era barrado, o vídeo não, e saiu 2 vezes. Agora a primeira marca o cliente por 10 min (troca e empréstimo novo têm marcas separadas); envio que falhou solta a marca. B1186 = 0 desliga */
async function anuAutoZap(env, c, f9, nm, bn, num, port) { if (String((env && env.B1186) || '1') === '0' || !env.DB) return await anuAutoZap1(env, c, f9, nm, bn, num, port); const k = 'anu1186:' + f9 + (port ? ':p' : ':n'), ag = Date.now(); let meu = 1; try { const w = await env.DB.prepare("INSERT INTO kv (k, v, exp) VALUES (?1, ?2, ?3) ON CONFLICT(k) DO UPDATE SET v = ?2, exp = ?3 WHERE kv.exp < ?4").bind(k, String(num || ''), ag + 10 * 60000, ag).run(); meu = w && w.meta && +w.meta.changes ? 1 : 0; } catch (e) { meu = 1; }
  if (!meu) { try { await cntMais(env, 'b1186_video'); } catch (e) {} await log(env, 'f2', String(f9).slice(-4) + ' ANUÊNCIA ' + bn + ' ' + num + ': a mensagem com o vídeo já saiu agora por outra proposta deste cliente → uma vez só (B1186)'); return true; }
  let r = false; try { r = await anuAutoZap1(env, c, f9, nm, bn, num, port); } finally { if (!r) { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(k).run(); } catch (e) {} } } return r; }
async function anuAutoZap1(env, c, f9, nm, bn, num, port) {"""

T = [["async function anuAutoZap(env, c, f9, nm, bn, num, port) {", NOVO]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'anuAutoZap1' not in s, 'o worker já tem a B1186 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1186.json' if '--publicar' in sys.argv else 'hunks-b1186.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
