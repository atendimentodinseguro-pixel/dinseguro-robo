#!/usr/bin/env python3
# Gera tools/deploy/publicar/b831.json e aplica em nuvem/worker.js
# B831 (Stefany 23/12 14:05: "marcaram 3 conversões apenas na Meta do dia de hoje… tem coisa errada aí nesse evento, quero que
# você corrija de forma definitiva, onde sempre a gente vai conseguir fazer os reconhecimentos corretos das conversões").
# Levantamento de 23/12 (até 14h10): 96 clientes de anúncio, 36 aceitaram alguma oferta, a nuvem mandou 16 Lead e 5 Compra,
# a Meta mostrava 4, nenhum evento recusado. O número baixo vem das regras de 17/12 (Compra no aceite só de empréstimo novo;
# nas campanhas da lista, Compra só na assinatura) — essa parte é decisão da Stefany e NÃO está aqui.
# AQUI SÓ OS DEFEITOS (conversão que aconteceu e não chegava à Meta, ou chegava no anúncio errado):
#  1) PORT COM REFIN SEM COMISSÃO ACHADA: a perna da portabilidade vem com o prazo que FALTA do contrato (ex.: 75 meses) e
#     a tabela de comissão do refin da portabilidade só tem a faixa do prazo novo (108) → "sem comissão" → a Compra da
#     assinatura NÃO saía (3 propostas em 22/12). Agora a perna da portabilidade usa a faixa de maior prazo da tabela.
#  2) ASSINATURA SEM COMISSÃO NO ARQUIVO (qualquer outro motivo): em vez de não mandar nada, a Compra sai com o valor mínimo
#     (META_ACEITE_VALOR, R$ 1) — a conversão existe; o que falta é só o valor. Campanha cuja regra não conta aquele
#     produto (% zero) continua sem Compra, como antes.
#  3) CLIQUE NOVO DE QUEM JÁ TINHA CLICADO: a tabela anuncio guardava só o 1º clique de cada telefone. Depois de 7 dias o
#     cliente deixava de ser reconhecido ("clique com mais de 7 dias") mesmo clicando num anúncio hoje, e antes disso a
#     conversão ia para o anúncio antigo. Agora o clique novo (código de clique diferente) substitui o guardado, o anterior
#     fica no histórico (até 3) e as marcas de "já enviado" daquele telefone são zeradas, porque são de outro clique.
# CHAVE: B831 = 0 desliga os três. TESTE: nuvem/teste_b831.mjs
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

NOVO = r'''
/* B831 (Stefany 23/12 14:05 'reconhecimentos corretos das conversões'): CLIQUE NOVO de quem já tinha clicado num anúncio. A tabela anuncio guardava só o 1º clique do telefone: depois de 7 dias o cliente deixava de ser reconhecido mesmo clicando hoje, e antes disso a conversão ia para o anúncio antigo. Código de clique diferente → o clique novo passa a valer, o anterior vai para o histórico (ant, até 3) e as marcas de 'já enviado' do telefone são zeradas (eram de outro clique). B831 = 0 desliga */
async function anuncioDeNovo831(env, fone, ev, A) { const clid = String((A && (A.ctwa_clid || A.ctwaClid)) || ''); if (!clid || !env.DB) return 0; const r0 = await env.DB.prepare('SELECT t, v FROM anuncio WHERE fone = ?1').bind(String(fone)).first(); if (!r0 || !r0.v) return 0; let V0 = null; try { V0 = JSON.parse(r0.v); } catch (e) { V0 = {}; } const c0 = String(V0.ctwa_clid || V0.ctwaClid || ''); if (c0 === clid) return 0;
  const adDe = v => String((v && (v.source_id || v.sourceID || v.sourceId || v.ad_id)) || ''); const ag = Date.now(); const ant = (Array.isArray(V0.ant) ? V0.ant : []).concat([{ t: +r0.t || 0, ad: adDe(V0), clid: c0.slice(0, 120) }]).slice(-3);
  let V1 = Object.assign({ sid: String((ev && ev.sessionId) || ''), conv: String((ev && ev.conversationId) || '') }, A, { ant }); let tx = JSON.stringify(V1); if (tx.length > 4000) { for (const k of Object.keys(V1)) if (/^an_/.test(k) || k === 'referral') delete V1[k]; tx = JSON.stringify(V1); } if (tx.length > 4000) return 0;
  const up = await env.DB.prepare('UPDATE anuncio SET t = ?2, v = ?3 WHERE fone = ?1 AND t = ?4').bind(String(fone), ag, tx, +r0.t || 0).run(); if (!(up && up.meta && +up.meta.changes === 1)) return 0;
  const f = String(fone).replace(/\D/g, ''); for (const tp of ['lead', 'compra', 'assinatura', 'pago']) { const k = 'capi_' + tp + '_' + f; try { await kvDel1438(env, k); } catch (e) {} try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(k).run(); } catch (e) {} } try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('capi_val_' + f).run(); } catch (e) {}
  const dias = Math.max(0, Math.round((ag - (+r0.t || ag)) / 864e5)); await log(env, 'anuncio', f.slice(-4) + ' veio de ANÚNCIO DE NOVO (B831): clique novo no anúncio ' + (adDe(A) || '?') + ' (o guardado era o ' + (adDe(V0) || '?') + ', de ' + dias + ' dia(s) atrás) → passa a valer o clique novo'); try { await cntMais(env, 'capi_reclique'); } catch (e) {}
  try { const ad9 = adDe(A); if (ad9) await anzrFaz(env, fone, ad9, 0); if (String(env.B806 || '1') !== '0' && String(env.B800 || '1') !== '0' && typeof anu800Um === 'function') await anu800Um(env, String(fone), A, ag, {}); } catch (e) {}
  return 1; }
'''

T = [
  # 1) perna da portabilidade: sem faixa para o prazo que falta → a faixa de maior prazo da tabela
  ["if (!x || !Array.isArray(x.f)) continue; const f = x.f.find(y => prazo >= +y[0] && prazo <= +y[1]); if (!f) continue; const pct = +f[2] || 0; let v = 0; if (f[3] === 'L') v = lib * pct / 100;",
   "if (!x || !Array.isArray(x.f)) continue; let f = x.f.find(y => prazo >= +y[0] && prazo <= +y[1]); if (!f && tipo === 'port' && x.f.length && String((globalThis.__ENV778 || {}).B831 || '1') !== '0') f = x.f.slice().sort((a, b) => +b[1] - +a[1])[0];   /* B831: a perna da portabilidade vem com o prazo que FALTA do contrato; a comissão é a do refin da portabilidade no prazo novo (a maior faixa da tabela) */ if (!f) continue; const pct = +f[2] || 0; let v = 0; if (f[3] === 'L') v = lib * pct / 100;"],
  # 2) assinatura sem comissão achada: Compra com o valor mínimo, em vez de nada
  ["if (!c) { await marca('sem comissão'); await log(env, 'anuncio', cp.fo.slice(-4) + ' B651 campanha ' + (cp.nome || cp.id) + ': proposta ' + id + ' (' + bn + ', ' + campTipo(d) + ') assinada, mas sem comissão achada no arquivo → não mandei'); return 'sem comissão'; }",
   "if (!c && String(env.B831 || '1') !== '0') { const tp831 = campTipo(d); if (!(+cp[tp831] > 0)) { await marca('sem % na campanha'); return 'sem %'; } const vM831 = +env.META_ACEITE_VALOR > 0 ? +env.META_ACEITE_VALOR : 1; const r831 = await capiEnvia(env, cp.fo, 'assinatura', +pp.released_amount || +pp.financed_amount || vM831, vM831); await marca(r831 === 'ok' ? 'ok (valor mínimo)' : (r831 || 'sem comissão')); await log(env, 'anuncio', cp.fo.slice(-4) + ' B651 campanha ' + (cp.nome || cp.id) + ': proposta ' + id + ' (' + bn + ', ' + tp831 + ') assinada, sem comissão achada no arquivo → Compra com o valor mínimo de R$ ' + brl2(vM831) + ' (B831) → ' + r831); try { await cntMais(env, 'capi_semcom'); } catch (e) {} return r831; }   /* B831 */ if (!c) { await marca('sem comissão'); await log(env, 'anuncio', cp.fo.slice(-4) + ' B651 campanha ' + (cp.nome || cp.id) + ': proposta ' + id + ' (' + bn + ', ' + campTipo(d) + ') assinada, mas sem comissão achada no arquivo → não mandei'); return 'sem comissão'; }"],
  # 3) clique novo de quem já estava na tabela
  ["if (r && r.meta && +r.meta.changes === 1) { await log(env, 'anuncio', String(fone).slice(-4) + ' veio de ANÚNCIO: '",
   "if (!(r && r.meta && +r.meta.changes === 1) && String(env.B831 || '1') !== '0') { try { await anuncioDeNovo831(env, String(fone), ev, A); } catch (e831) {} }   /* B831 */ if (r && r.meta && +r.meta.changes === 1) { await log(env, 'anuncio', String(fone).slice(-4) + ' veio de ANÚNCIO: '"],
  # 4) a função nova
  ["\nasync function anuncioGuarda(env, fone, ev) {",
   NOVO + "async function anuncioGuarda(env, fone, ev) {"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function anuncioDeNovo831(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b831.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
