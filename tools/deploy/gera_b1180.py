#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1180.json (ou publicar/b1180.json com --publicar) e aplica em nuvem/worker.js
# B1180 — TROCA PRESA EM "DIGITANDO": SOLTAR E CHAMAR O AGENTE
#
# De onde veio (plantão do engenheiro 28/12 16h, item 38 do manual; montado e testado por ele, ajustado pela auditoria): a tarefa que digita a troca foi
# cortada no meio 6 vezes em 28/12 (12:20 a 15:20). O pedido ficava em "digitando" para sempre: a fila não pega esse estado, ninguém era avisado e o
# PEDIDO TROCA do agente ouvia "já está na troca em andamento". Uma cliente ficou da tarde inteira esperando o link.
#
# O que faz: com 20 min em "digitando", o pedido vira erro e o agente é chamado para CONFERIR no New Corban antes de pedir de novo. A nuvem não digita
# sozinha, porque podia sair em dobro. Presa há mais de 24 h: só solta, sem chamar. No máximo 2 por volta.
# B1180 = 0 desliga. Contador: b1180_presa.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B1180 (plantão 28/12, 6 trocas no mesmo dia; item 38 do manual): a tarefa da digitação cortada no meio deixava o pedido em 'digitando' para sempre: a fila não pega esse estado, não saía aviso e o PEDIDO TROCA do agente ouvia 'já está na troca em andamento'. Agora, com 20 min em 'digitando', o pedido vira erro e o agente é chamado para CONFERIR no New Corban antes de pedir de novo. A nuvem não digita sozinha (podia sair em dobro). Presa há mais de 24 h: só solta, sem chamar. B1180 = 0 desliga; contador b1180_presa */
async function trocaPresa1180(env) { if (String((env && env.B1180) || '1') === '0') return 0; const ag = Date.now(); let n = 0; const rs = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'portjob:%' AND (exp = 0 OR exp > ?1) AND json_extract(v, '$.estado') = 'digitando' LIMIT 40").bind(ag).all();
  for (const r of ((rs && rs.results) || [])) { if (n >= 2) break; try { const j = JSON.parse(r.v); if (!j || j.estado !== 'digitando') continue; const ini = +j.tIni1180 || (Math.max(+j.tExtrato || 0, +j.tPed1115 || 0, +j.simT || 0) + 40 * 60000); if (ag - ini < 20 * 60000) continue; const velha = ag - ini > 24 * 3600000, min = Math.round((ag - ini) / 60000); j.estado = 'erro'; j.erro = 'a digitação foi cortada no meio (B1180)'; j.presa1180 = ag;
    const w = await env.DB.prepare('UPDATE kv SET v = ?2, exp = ?3 WHERE k = ?1 AND v = ?4').bind(r.k, JSON.stringify(j).slice(0, 60000), ag + 3 * 864e5, r.v).run(); if (!(w && w.meta && +w.meta.changes)) continue; n++; try { await cntMais(env, 'b1180_presa'); } catch (e) {}
    const f = String(j.foneP || j.fone || ''); await log(env, 'port', 'PORT …' + String(j.cpf || '').slice(-4) + ': B1180 a digitação da troca foi cortada no meio há ' + min + ' min → ' + (velha ? 'pedido antigo, só soltei' : 'agente chamado para conferir')); if (velha || !f) continue;
    const P = (await f2Pega(env, f)) || { fone: f, fEnvio: String(j.fone || f), nome: j.nome }; await f2Chama(env, P, 'B1180: a digitação da TROCA foi cortada no meio há ' + min + ' min e o link não saiu para o cliente. ANTES de tudo confira no New Corban, pelo CPF, se já existe portabilidade destes contratos: ' + ((j.so || []).join(', ') || 'todos') + '. Existe sem assinatura → mandar o link dela. Já assinada → nada a mandar. Não existe e o cliente ainda quer → PEDIDO À NUVEM: TROCA com esses contratos. Leia a conversa: se desistiu, não peça'); } catch (e) { try { await log(env, 'port', 'B1180 erro: ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} } }
  return n; }
async function portFila(env) {"""

T = [
  ["job.estado = 'digitando'; await D.jobPoe(job); try { await portDigitaJob(D, job); }", "job.estado = 'digitando'; job.tIni1180 = ag; await D.jobPoe(job); try { await portDigitaJob(D, job); }"],
  ["async function portFila(env) {", NOVO],
  ["try { n += await varre1110(env); } catch (e) {}   /* B1110 */", "try { n += await varre1110(env); } catch (e) {}   /* B1110 */ try { n += await trocaPresa1180(env); } catch (e) {}   /* B1180 */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'trocaPresa1180' not in s, 'o worker já tem a B1180 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1180.json' if '--publicar' in sys.argv else 'hunks-b1180.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
