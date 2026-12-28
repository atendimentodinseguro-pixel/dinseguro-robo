#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1180b.json (ou publicar/b1180b.json com --publicar) e aplica em nuvem/worker.js
# B1180, COMPLEMENTO — O CHAMADO DA TROCA SOLTA NÃO PODE CAIR NA TRAVA DA DESPEDIDA
#
# Visto com cliente de verdade em 28/12 19:31 (final 6408): a troca presa foi solta, mas o chamado ao agente caiu na trava da despedida (B659), porque a
# última fala da cliente era "Certo". A única das quatro que tinha pedido e esperava o link ficou sem ninguém olhando.
#
# O que faz: (1) o chamado diz TROCA PROMETIDA, que a B943 deixa passar pela trava; (2) 10 min depois de soltar, se não há nota nova do AGENTE NUVEM na
# conversa, a nuvem chama mais uma vez (uma só; até 6 h depois; no máximo 3 por volta). Conversa que não deu para ler: tenta na volta seguinte.
# Vai junto com a B1180: B1180 = 0 desliga tudo. Contador: b1180_volta.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

A_TX = "await f2Chama(env, P, 'B1180: a digitação da TROCA foi cortada no meio há ' + min + ' min e o link não saiu para o cliente. ANTES de tudo confira no New Corban, pelo CPF, se já existe portabilidade destes contratos: ' + ((j.so || []).join(', ') || 'todos') + '. Existe sem assinatura → mandar o link dela. Já assinada → nada a mandar. Não existe e o cliente ainda quer → PEDIDO À NUVEM: TROCA com esses contratos. Leia a conversa: se desistiu, não peça');"
VOLTA = r"""/* B1180, complemento (28/12 19:31, caso real final 6408): o chamado da troca solta caiu na trava da despedida (B659, a última fala era 'Certo') e a única cliente que esperava o link ficou sem ninguém olhando. Agora o texto diz TROCA PROMETIDA, que a B943 deixa passar; e 10 min depois de soltar, sem nota nova do AGENTE NUVEM na conversa, a nuvem chama mais uma vez (uma só, até 6 h). Vai junto com a B1180 */
const tx1180 = (min, so) => 'B1180: a digitação da TROCA foi cortada no meio há ' + min + ' min e o link não saiu para o cliente (TROCA PROMETIDA). ANTES de tudo confira no New Corban, pelo CPF, se já existe portabilidade destes contratos: ' + ((so || []).join(', ') || 'todos') + '. Existe sem assinatura → mandar o link dela. Já assinada → nada a mandar. Não existe e o cliente ainda quer → PEDIDO À NUVEM: TROCA com esses contratos. Leia a conversa: se desistiu, não peça';
async function volta1180(env, ag) { let n = 0; const rs = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'portjob:%' AND (exp = 0 OR exp > ?1) AND json_extract(v, '$.estado') = 'erro' AND json_extract(v, '$.presa1180') > ?2 AND json_extract(v, '$.presa1180') < ?3 AND json_extract(v, '$.cham1180') IS NULL LIMIT 3").bind(ag, ag - 6 * 3600000, ag - 10 * 60000).all();
  for (const r of ((rs && rs.results) || [])) { try { const j = JSON.parse(r.v), f = String(j.foneP || j.fone || ''), ini = +j.tIni1180 || (Math.max(+j.tExtrato || 0, +j.tPed1115 || 0, +j.simT || 0) + 40 * 60000); const P = f ? await f2Pega(env, f) : null; let viu = !P || !/^[0-9a-f]{24}$/.test(String(P.conv || '')) || +j.presa1180 - ini > 24 * 3600000 ? 1 : 0;
    if (!viu) { const g = await zrGet(env, '/api/v2/conversations/' + P.conv + '/messages'); if (!g || g.http !== 200 || !g.j) continue; const T = m => Date.parse(m.createdAt) || 0, L = (g.j.messages || []).filter(m => m && !m.isRemoved && T(m)); if (!L.length) continue; viu = L.some(m => m.autor === 'comentario' && /AGENTE NUVEM/.test(f2TxtMsg(m)) && T(m) > +j.presa1180) || Math.min(...L.map(T)) > +j.presa1180 ? 1 : 0; }
    j.cham1180 = viu ? 1 : 2; const w = await env.DB.prepare('UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3').bind(r.k, JSON.stringify(j).slice(0, 60000), r.v).run(); if (viu || !(w && w.meta && +w.meta.changes)) continue; n++; try { await cntMais(env, 'b1180_volta'); } catch (e) {}
    await log(env, 'port', 'PORT …' + String(j.cpf || '').slice(-4) + ': B1180 ninguém olhou a troca solta em ' + Math.round((ag - +j.presa1180) / 60000) + ' min → agente chamado de novo'); await f2Chama(env, P, tx1180(Math.round((ag - ini) / 60000), j.so)); } catch (e) { try { await log(env, 'port', 'B1180 volta: ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} } }
  return n; }
async function trocaPresa1180(env) {"""

T = [
  ["async function trocaPresa1180(env) {", VOLTA],
  [A_TX, "await f2Chama(env, P, tx1180(min, j.so));"],
  ["try { n += await trocaPresa1180(env); } catch (e) {}   /* B1180 */", "try { n += await trocaPresa1180(env); } catch (e) {} try { if (String(env.B1180 || '1') !== '0') n += await volta1180(env, Date.now()); } catch (e) {}   /* B1180 */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'volta1180' not in s, 'o worker já tem o complemento — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1180b.json' if '--publicar' in sys.argv else 'hunks-b1180b.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
