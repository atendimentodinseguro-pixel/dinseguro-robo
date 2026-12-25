#!/usr/bin/env python3
# Gera tools/deploy/hunks-b951.json (ou publicar/b951.json com --publicar) e aplica em nuvem/worker.js
# B951 — O CLIENTE RECUSOU NA TELA DO C6: NÃO FOI O C6 QUE REPROVOU
#
# De onde veio: Stefany 25/12/2026 15:23 ("Já tem que refazer nem precisa perguntar refaz e manda o link") e 19:33. Uma troca do C6 apareceu
# REPROVADA porque o cliente tocou em recusar na tela do link ("Proposta cancelada por solicitação do cliente durante o aceite da proposta").
# A nuvem leu como "o C6 reprovou" e marcou o pedido como fora do C6. O cliente aceitou de novo 3 vezes e todo pedido voltava "nenhum banco deu
# oferta", porque o único banco que servia para ele era o C6. Virou tarefa para a Stefany por 2 dias.
#
# O que faz: quando o agente pede TROCA de novo, a nuvem lê o motivo no New Corban. Recusa do cliente na tela do link → refaz normal, com o C6.
# O pedido que já ficou marcado como fora do C6 por esse engano perde a marca na mesma hora. Reprovação de verdade do C6 continua fora do C6.
# Nenhum texto novo a cliente. Chave B951 = 0 desliga. Contador: b951_volta.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B951 (Stefany 25/12/2026 15:23 'Já tem que refazer nem precisa perguntar refaz e manda o link'; caso real de 23 a 25/12): 'cancelada por solicitação do cliente durante o aceite da proposta' = o cliente tocou em recusar na tela do link; não é reprovação do C6. A nuvem marcava a troca como fora do C6 e todo pedido novo voltava 'nenhum banco deu oferta'. Agora refaz com o C6, e o pedido antigo com a marca errada perde a marca. B951 = 0 desliga */
const b951On = env => String((env && env.B951) || '1') !== '0', RECUSOU951 = /SOLICITA[CÇ][AÃ]O\s+DO\s+CLIENTE\s+(?:DURANTE|NO|NA)\s+(?:O\s+|A\s+)?(?:ACEITE|TELA)|CLIENTE\s+RECUSOU\s+(?:NO|O|NA|DURANTE)\s/i;
/* o pedido parado fora do C6: as propostas que ele refazia foram recusadas pelo cliente? 1 = tirei a marca */
async function volta951(env, cpf, pj) { try { if (!b951On(env) || !pj || !+pj.foraC6 || !/^(erro|sem_previa|cancelado|recusou|sem_link)$/.test(String(pj.estado || ''))) return 0; const ns = [...new Set([].concat(pj.refazDe || [], ...(pj.ops || []).filter(o => o && /C6/i.test(String(o.banco || ''))).map(o => o.propostas || [])).map(String).filter(Boolean))]; if (!ns.length) return 0; const ler = ncLeEspera(env), j = await ler('/proposals?search=' + String(cpf).replace(/^0+/, '') + '&search_type=cpf&per_page=100'); const L = ((j && j.data) || []).filter(x => ns.includes(String((x.bank_reference || {}).proposal_number || ''))); if (!L.length) return 0;
  let sim = 0; for (const x of L) { const o = await ler('/proposals/' + x.id + '/observations?per_page=15'); if (RECUSOU951.test(((o && o.data) || []).map(y => String((y && y.text) || '')).join(' | '))) sim++; } if (!sim) return 0; delete pj.foraC6; delete pj.erro; pj.semC6 = 0; delete pj.r799; await portDeps(env).jobPoe(pj); try { await cntMais(env, 'b951_volta'); } catch (e) {} await log(env, 'f2', String(pj.foneP || pj.fone || '').slice(-4) + ' B951: quem recusou foi o cliente, na tela do link (' + ns.join('/') + '), não o C6 → o C6 volta a valer para esta troca'); return 1; } catch (e) { return 0; } }
"""

T = [
  ["async function trocaMorta(env, cpf, pj, cs) {", BLOCO + "async function trocaMorta(env, cpf, pj, cs) {"],
  ["    if (mn.every(o => /C6/i.test(String(o.banco || '')))) return { r: 'morta', por: 'reprovada pelo C6', viv, foraC6: 1, ns };",
   "    if (b951On(env) && RECUSOU951.test(tx) && mn.every(o => /C6/i.test(String(o.banco || '')))) { try { await cntMais(env, 'b951_volta'); } catch (e) {} return { r: 'morta', por: 'recusada pelo cliente na tela do link', viv, foraC6: 0, ns }; }   /* B951 */\n    if (mn.every(o => /C6/i.test(String(o.banco || '')))) return { r: 'morta', por: 'reprovada pelo C6', viv, foraC6: 1, ns };"],
  ["const est = String((pj && pj.estado) || ''); const cs = pts.map(y => String(y.contrato));", "if (pj && +pj.foraC6) await volta951(env, cpf, pj);   /* B951 */ const est = String((pj && pj.estado) || ''); const cs = pts.map(y => String(y.contrato));"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'volta951' not in s, 'o worker já tem a B951 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b951.json' if '--publicar' in sys.argv else 'hunks-b951.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
