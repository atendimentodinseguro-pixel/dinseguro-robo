#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1353.json (--json --publicar) e aplica em nuvem/worker.js
# B1353 — O DIA DO DESBLOQUEIO É O DIA 91, MESMO EM FERIADO OU FIM DE SEMANA
#
# Stefany 30/12/2026 07:27: "no dia 91 ele recebe a mensagem às 6h da manhã" · 07:33: "Mesmo no feriado quem completa o prazo de 91 dia pode fazer desbloqueio"
# 07:40: modelo padrão; em dia sem banco, a linha da data do dinheiro que ela aprovou para 31/12 (B1286) · 14:54: "Resolva de forma completa… tem que funcionar na nuvem"
#
# O dia do cliente passa a ser DDB + 91 sem empurrar: contagem, "chegou o dia" às 6h, pergunta de 2 h depois e o que o agente lê.
# O dinheiro continua em dia de banco: os textos dizem as duas datas quando elas são diferentes.
# B1353 = 0 volta ao de antes; contadores b1353_acerta e b1353_dia.
#
# uso: python3 gera_b1353.py --para /caminho/novo.js | --json | --json --publicar (o push PUBLICA: só com o OK da Stefany)
import json, pathlib, sys
aqui = pathlib.Path(__file__).resolve()
raiz = next(p for p in aqui.parents if (p / 'nuvem/worker.js').exists()); W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

# 1) as funções
h('const cel1116 = s => {', r'''/* B1353 (Stefany 30/12/2026 07:27 "no dia 91 ele recebe a mensagem às 6h da manhã" · 07:33 "Mesmo no feriado quem completa o prazo de 91 dia pode fazer desbloqueio" · 14:54 "Resolva de forma completa… isso aí tem que funcionar na nuvem"): o dia do cliente é DDB + 91, também em sábado, domingo e feriado, porque o desbloqueio é no Meu INSS e não no banco. Só o dinheiro espera o dia de banco, e o texto diz as duas datas. B1353 = 0 volta a empurrar para o dia útil; contadores b1353_acerta (data guardada com a conta antiga, corrigida no dia) e b1353_dia ("chegou o dia" em dia sem banco) */
const b1353On = env => String((env && env.B1353) || '1') !== '0', b1353Ja = () => b1353On((typeof ENV892 === 'undefined' ? null : ENV892) || {});
/* t = meia-noite de Brasília. '' = é dia de banco (ou 31/12 em dia de semana, que tem o texto da B1286); senão o motivo */
function motivo1353(t) { if (!b1353Ja() || !(+t > 0)) return ''; const d = new Date(+t + 15 * 3600000), w = d.getUTCDay(); return w === 6 ? 'sábado' : w === 0 ? 'domingo' : !semBanco1116(d) || (b1286Ja() && fimAno1286(d)) ? '' : 'feriado'; }
/* o próximo dia de banco depois de t */
function banco1353(t) { for (let k = 1; k <= 12; k++) { const x = +t + k * 864e5, d = new Date(x + 15 * 3600000); if (d.getUTCDay() % 6 && !semBanco1116(d)) return x; } return +t; }
const dia1353 = t => { const x = banco1353(t); return WD1199[new Date(x + 15 * 3600000).getUTCDay()] + ', ' + dm1199(x); };
const hojeT1353 = () => Date.parse(new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10) + 'T00:00:00-03:00');
/* a linha do dinheiro nas mensagens de antes do dia; '' = o dia é dia de banco */
const linha1353 = t => { const m = motivo1353(t); return m ? '\n\nComo ' + dm1199(t) + ' é ' + m + ', o dinheiro cai a partir de *' + dia1353(t) + '*.' : ''; };
const cel1116 = s => {''')

# 2) o dia: sem empurrar
h('''let t = new Date(ddb + 91 * 864e5); for (let i9 = 0; i9 < 10 && (t.getUTCDay() === 6 || t.getUTCDay() === 0 || (typeof pula1286''',
  '''let t = new Date(ddb + 91 * 864e5); for (let i9 = 0; !(typeof b1353Ja === 'function' && b1353Ja()) && i9 < 10 && (t.getUTCDay() === 6 || t.getUTCDay() === 0 || (typeof pula1286''')

# 3) a contagem: o próprio dia sempre conta
h('''if (pre90Util(x) || (typeof b1286Ja === 'function' && b1286Ja() && x === t + 15 * 3600000 && fimAno1286(new Date(x)))) n++; } return n; }''',
  '''if (pre90Util(x) || (typeof b1286Ja === 'function' && b1286Ja() && x === t + 15 * 3600000 && fimAno1286(new Date(x))) || (typeof b1353Ja === 'function' && b1353Ja() && x === t + 15 * 3600000)) n++; } return n; }''')

# 4) a data que ficou guardada com a conta antiga volta para o dia certo (só a que ainda não começou)
h('''if (ex716) { if (b1286On(env) && fimAno1286(new Date(t0716 + 15 * 3600000))) {''',
  '''if (ex716) { if (b1353On(env) && !(b1286On(env) && fimAno1286(new Date(t0716 + 15 * 3600000)))) { try { const o3 = JSON.parse(ex716); if (+o3.t > t0716 && +o3.t > hoje && !o3.t0) { o3.t = t0716; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('d91_' + p.id, JSON.stringify(o3), t0716 + 15 * 864e5).run(); await cntMais(env, 'b1353_acerta'); } } catch (e3) {} continue; } if (b1286On(env) && fimAno1286(new Date(t0716 + 15 * 3600000))) {''')

# 5) os textos da contagem (5 dias antes, a aula e a véspera)
h('''que já está *aprovado* ✅, pode ser liberado.\\n\\nAté lá eu te acompanho por aqui 🤝';''',
  '''que já está *aprovado* ✅, pode ser liberado.' + linha1353(t) + '\\n\\nAté lá eu te acompanho por aqui 🤝';''')
h('''\\n3️⃣ Eu aviso o banco na hora para liberar o seu dinheiro\\n\\nO vídeo é este aqui.''',
  '''\\n3️⃣ Eu aviso o banco na hora para liberar o seu dinheiro' + linha1353(t) + '\\n\\nO vídeo é este aqui.''')
h('''(typeof prox1286 === 'function' && prox1286(t) ? '\\n\\nComo é o último dia do ano,''',
  '''(motivo1353(t) ? linha1353(t) : typeof prox1286 === 'function' && prox1286(t) ? '\\n\\nComo é o último dia do ano,''')

# 6) o "chegou o dia"
h('''\' \' + (typeof hoje1286 === 'function' && hoje1286() ? 'já pode ser liberado ✅''',
  '''\' \' + (motivo1353(hojeT1353()) ? 'já pode ser liberado ✅\\n\\nHoje é ' + motivo1353(hojeT1353()) + ', mas você já pode desbloquear: o dinheiro cai a partir de *' + dia1353(hojeT1353()) + '*.' : typeof hoje1286 === 'function' && hoje1286() ? 'já pode ser liberado ✅''')
h('''' que eu já peço para o banco liberar na hora 🙏';''',
  '''' que eu já ' + (motivo1353(hojeT1353()) ? 'deixo o pedido pronto no banco' : 'peço para o banco liberar na hora') + ' 🙏';''')
h('''n++; await log(env, 'f2', f9.slice(-4) + ' DIA DA LIBERAÇÃO (' + (bn || 'banco') + ' nº ' + num + ', ' + (nEnv + 1) + 'º dia) → ' + via); };''',
  '''n++; if (!rep && motivo1353(hoje)) { try { await cntMais(env, 'b1353_dia'); } catch (e) {} } await log(env, 'f2', f9.slice(-4) + ' DIA DA LIBERAÇÃO (' + (bn || 'banco') + ' nº ' + num + ', ' + (nEnv + 1) + 'º dia) → ' + via); };''')

# 7) o aviso de aprovado diz o dia de desbloquear e o dia do dinheiro
h('''i9++) t = new Date(t.getTime() + 864e5);   /* 09/12 20:10: além de sábado''',
  '''i9++) t = new Date(t.getTime() + 864e5); const D53 = Date.parse(new Date(ddb + 91 * 864e5).toISOString().slice(0, 10) + 'T00:00:00-03:00'), M53 = motivo1353(D53); if (M53) t = new Date(banco1353(D53) + 15 * 3600000);   /* B1353 */   /* 09/12 20:10: além de sábado''')
h('''\\n\\nPor isso, o valor' + (vl > 0 ? ' de *R$ ' + brl2(vl) + '*' : '') + ' cai na sua conta a partir de *' + data + '* 📅\\n\\nPode ficar tranquilo: a sua proposta já está aprovada e garantida, e você não precisa fazer mais nada. Assim''',
  '''\\n\\nPor isso, ' + (M53 ? 'no dia *' + dm1199(D53) + '* (' + (M53 === 'feriado' ? WD1199[new Date(D53 + 15 * 3600000).getUTCDay()] + ', feriado' : M53) + ') eu te mando bem cedo o passo a passo para desbloquear o benefício no *Meu INSS*, e ' : '') + 'o valor' + (vl > 0 ? ' de *R$ ' + brl2(vl) + '*' : '') + ' cai na sua conta a partir de *' + data + '* 📅\\n\\nPode ficar tranquilo: a sua proposta já está aprovada e garantida, e ' + (M53 ? 'até lá ' : '') + 'você não precisa fazer mais nada. Assim''')

# 8) no próprio dia 91 "bloqueado na concessão" já é desbloqueio desde cedo (a conta antiga só virava ao meio-dia)
h("""return t > 0 && Date.now() - t < 91 * 864e5; } catch (e) { return false; } };   /* B974""",
  """return t > 0 && Date.now() - t < 91 * 864e5 - (typeof b1353On === 'function' && b1353On(env) ? 12 * 3600000 : 0); } catch (e) { return false; } };   /* B974""")

# 9) o cliente desbloqueou em dia sem banco: o agente recebe a data do dinheiro
h("""let out = ''; for (const id of ids.slice(0, 3)) { const kO = 'averb716_' + id;""",
  """let out = '', av53 = ''; const hj53 = hojeT1353(), m53 = motivo1353(hj53); for (const id of ids.slice(0, 3)) { const kO = 'averb716_' + id;""")
h("""/* B1199: 'consegui' antes de o benefício ter 90 dias não é desbloqueio feito */ const bn =""",
  """/* B1199: 'consegui' antes de o benefício ter 90 dias não é desbloqueio feito */ if (m53) { const t53 = d91Data(d91Ddb(d, null, env)); if (t53 && hj53 >= t53 && hj53 - t53 <= 3 * 864e5) av53 = '\\n⭐ B1353: hoje é ' + m53 + ', dia sem banco. O cliente completou o prazo e já pode desbloquear hoje, mas o dinheiro cai a partir de ' + dia1353(hj53) + '. Diga essa data. Não diga que cai hoje nem em 60 minutos.'; }   /* B1353 */ const bn =""")
h("""até averbar (Rômulo 20/12). Não averbou nas 20 → avisar a Stefany pelo WhatsApp Web. Responda ao cliente que já pediu ao banco a liberação.'; } }
  return out; }""",
  """até averbar (Rômulo 20/12). Não averbou nas 20 → avisar a Stefany pelo WhatsApp Web. Responda ao cliente que já pediu ao banco a liberação.'; } }
  return out + av53; }""")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1353On' not in s, 'o worker já tem a B1353'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--para' in sys.argv: pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = (raiz / 'tools/deploy/publicar/b1353.json') if '--publicar' in sys.argv else (aqui.parent / 't1353.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))
if __name__ == '__main__': main()
