#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1243.json (--json --publicar) e aplica em nuvem/worker.js
# B1243 — TROCA QUE FALHA DEPOIS DA ESPERA CHAMA O AGENTE NA HORA
#
# Visto em 29/12/2026 (falha 3729): o cliente aceitou a troca, a nuvem mandou ao banco e o banco só respondeu "falha de conexão" depois do minuto de espera. O pedido ficou parado em "digitado"
# e ninguém soube.
#
# Agora, quando todas as digitações do pedido falham depois da espera, ele vira erro, o agente é chamado uma vez e, se a falha foi de conexão, a próxima tentativa é liberada
# (só depois de conferir que nenhuma proposta nasceu daquele envio, para não digitar em dobro).
#
# B1243 = 0 volta ao de antes. Contador: b1243_tarde.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('if (D.guarda1187) await D.guarda1187(idem1042, op.opId);   /* B1187 */',
  'if (D.guarda1187) await D.guarda1187(idem1042, op.opId);   /* B1187 */ if (D.marca1243) op.idem1243 = idem1042;   /* B1243 */')
h('      if (D.b775 && vivas.length && vivas.every(o => o.link) && !job.v775) {',
  "      if (D.marca1243 && !vivas.length && job.ops.length && job.ops.every(o => o && o.erro && !o.rep799 && !o.np973 && !(o.propostas || []).length)) { job.estado = 'erro'; job.erro = job.ops.map(o => o.banco + ': ' + o.erro).join(' | ').slice(0, 300); for (const o of job.ops) { delete o.pendente; if (o.idem1243 && (TEC1041.test(String(o.erro)) || /falha de conex|tempo (?:de resposta|esgotado)|time-?d? ?out/i.test(String(o.erro)))) { try { await D.marca1243(o.idem1243, +o.t || ag); } catch (e) {} } } await D.jobPoe(job); n++; try { if (D.conta948) await D.conta948('b1243_tarde'); await D.log('PORT DIGITA …' + String(job.cpf).slice(-4) + ': erro (' + job.erro.slice(0, 160) + ') · o banco só respondeu depois da espera → agente chamado (B1243)'); } catch (e) {} if (D.erroDig) { try { await D.erroDig(job); } catch (e) {} } try { await D.avisa('Portabilidade não digitada', '…' + String(job.cpf).slice(-4) + ': ' + job.erro); } catch (e) {} continue; }   /* B1243 (plantão 29/12, final 3729): a operação passou da espera de 1 min e ficou 'pendente'; o banco falhou 1 min depois (conexão caiu) e a troca continuava em 'digitado' sem nada vivo, muda por 6 h, com o pedido repetido do agente ouvindo 'já está em andamento'. Agora vira erro na hora, com o mesmo chamado do agente de quando a falha vem dentro da espera. Falha técnica também libera chave de envio nova (B1042), que só vale sem proposta no New Corban. A nuvem não digita de novo sozinha. B1243 = 0 desliga; contador b1243_tarde */\n      if (D.b775 && vivas.length && vivas.every(o => o.link) && !job.v775) {")
h('async function chave1042(env, idem, cpf) {',
  "async function marca1243(env, idem, t0) { const ag = Date.now(), k = 'idf1042:' + idem; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); let v = {}; try { v = JSON.parse((r && r.v) || '{}'); } catch (e) {} await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify({ n: (+v.n || 0) + 1, t0: Math.min(+v.t0 || ag, +t0 || ag), t: ag }), ag + 864e5).run(); }   /* B1243: t0 = hora do envio, para achar proposta que tenha nascido dele */\nasync function chave1042(env, idem, cpf) {")
h("marca1042: String(env.B1042 || '1') !== '0' ? i => marca1042(env, i) : null,",
  "marca1042: String(env.B1042 || '1') !== '0' ? i => marca1042(env, i) : null, marca1243: String(env.B1243 || '1') !== '0' ? (i, t0) => String(env.B1042 || '1') !== '0' ? marca1243(env, i, t0) : null : null,")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'marca1243' not in s, 'o worker já tem a B1243: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1243.json' if '--publicar' in sys.argv else 'hunks-b1243.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
