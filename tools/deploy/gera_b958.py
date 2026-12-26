#!/usr/bin/env python3
# Gera tools/deploy/hunks-b958.json (ou publicar/b958.json com --publicar) e aplica em nuvem/worker.js
# B958 — LINK VENCIDO: A TROCA É REFEITA E O CLIENTE RECEBE O LINK NOVO
#
# De onde veio: caso real de 24/12/2026. A cliente escreveu que o link tinha expirado. O agente prometeu um link novo e pediu TROCA duas vezes
# (24/12 12:47 e 25/12 08:07). A proposta antiga ainda constava viva, sem assinatura, então a nuvem lia "a troca já foi feita" e não fazia nem
# dizia nada. A cliente ficou 36 h sem link e a conversa foi encerrada pela janela de 24 h. Regra da Stefany (25/12 15:23): "Já tem que refazer
# nem precisa perguntar refaz e manda o link". Rodada do engenheiro das 22:55 deixou isso como ponto em aberto (falha 4255).
#
# O que faz: PEDIDO À NUVEM: TROCA <contrato> LINK VENCIDO →
#   (1) lê as propostas no New Corban: assinada = não faz nada e avisa o agente; sem leitura = pede para repetir;
#   (2) viva e sem assinatura = digita a mesma troca de novo e manda o link novo, dizendo que o anterior não vale mais; a antiga vence sozinha
#       (a nuvem não cancela nada); no máximo 1 vez a cada 20 h por cliente;
#   (3) no C6 o link é o mesmo enquanto a proposta está viva: devolve ao agente com o que fazer;
#   (4) troca na mesma proposta do empréstimo novo ou do aumento: devolve ao agente.
#   E o pedido TROCA de uma troca que já tem link deixa de morrer calado: volta para o agente dizendo o que já existe.
# Texto ao cliente: o mesmo da troca refeita com o extrato (B947, já aprovado), com "o link anterior venceu". Chave B958 = 0 desliga.
# Contadores: b958_refaz, b958_nao, b958_ja.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B958 LINK VENCIDO (caso real de 24/12/2026: 'o outro link expirou'; o agente pediu TROCA duas vezes, a antiga constava viva sem assinatura, a nuvem lia 'já foi feita' e não dizia nada; 36 h sem link). TROCA <contrato> LINK VENCIDO → confere que ninguém assinou, digita a mesma troca de novo e manda o link novo; a antiga vence sozinha, nada é cancelado. B958 = 0 desliga */
const b958On = env => String((env && env.B958) || '1') !== '0', LKV958 = /\b(?:VENCID[OA]S?|VENCEU|EXPIROU|EXPIRAD[OA]S?)\b/i;
/* null = segue o caminho de sempre */
async function venc958(env, P, fone, cpf, pj, cs, porque) { const ag = Date.now(), ct = o => (o.contratos || []).map(String), temP = o => !!(o && !o.erro && (o.propostas || []).length), c6 = o => /C6/i.test(String(o.banco || '')), junta = L => [...new Set([].concat(...L.map(o => o.propostas)).map(String))], nao = async m => { try { await cntMais(env, 'b958_nao'); } catch (e) {} return { ok: false, motivo: m }; };
  const alvo = (pj.ops || []).filter(o => temP(o) && ct(o).some(c => cs.includes(c))); if (!alvo.length) return null; const nums = junta(alvo), nm = 'nº ' + nums.join(' e ');
  if (pj.lv958 && ag - (+pj.lv958.t || 0) < 20 * 3600000) return await nao('esta troca já foi refeita por link vencido às ' + hm2(+pj.lv958.t) + ' (' + nm + '). Veja se o cliente abriu o link NOVO, e não o antigo. Se o novo também não abre, escreva ENGENHEIRO: com o que aparece na tela dele');
  const S = await ext947Sit(env, cpf, nums); if (!S || nums.some(n => !S[n])) return await nao('não consegui conferir no New Corban se a troca (' + nm + ') ainda espera a assinatura: peça de novo em alguns minutos');
  if (nums.some(n => S[n] === 'ass')) return await nao('a troca (' + nm + ') já está ASSINADA: não precisa de link novo. Siga a fase final'); if (!nums.some(n => S[n] === 'viva')) return null;   /* reprovada ou cancelada: caminho de sempre */
  const jt = alvo.filter(o => o.comMargem || o.comAum); if (jt.length) return await nao('a troca está na MESMA proposta do ' + (jt.some(o => o.comMargem) ? 'empréstimo novo' : 'aumento') + ' (nº ' + junta(jt).join(' e ') + '): digite as duas de novo pelo conector do New Corban, iguais às antigas, e mande o link novo. A antiga vence sozinha: não cancele');
  const R = alvo.filter(o => !c6(o)); if (!R.length) return await nao('no C6 o link é o mesmo enquanto a proposta está viva (' + nm + '): pegue o link no New Corban (proposta do refin), confira se é o que o cliente tem e mande de novo, pedindo para abrir no Chrome. Se a tela do banco der erro, escreva ENGENHEIRO: com o que aparece');
  const lk = 'portlk:' + cpf, tr = await env.DB.prepare("INSERT INTO kv (k, v, exp) VALUES (?1, '1', ?2) ON CONFLICT(k) DO UPDATE SET v = '1', exp = ?2 WHERE kv.exp < ?3").bind(lk, ag + 2 * 60000, ag).run(); if (!tr || !tr.meta || !tr.meta.changes) return await nao('a nuvem está mexendo nesta troca agora: peça de novo em 2 minutos');
  const velhas = junta(R), cts = [...new Set([].concat(...R.map(ct)))].filter(c => c && c !== 'NOVO' && c !== 'AUMENTO').slice(0, 26); try { const D = portDeps(env), J = await D.jobLe(cpf); if (!J || J.estado !== pj.estado || JSON.stringify((J.ops || []).map(o => o && o.propostas)) !== JSON.stringify((pj.ops || []).map(o => o && o.propostas))) return await nao('a troca mudou enquanto eu conferia: peça de novo em 2 minutos');
    J.opsAnt = (J.opsAnt || []).concat((J.ops || []).filter(o => temP(o) && !junta([o]).some(n => velhas.includes(n))).map(o => ({ banco: o.banco, link: o.link, propostas: o.propostas || [], troco: +o.troco || 0, contratos: o.contratos || [], comMargem: o.comMargem ? 1 : 0 }))).slice(-8);
    for (const k of ['tEnviou', 'erro', 'pacote', 'foraSo', 'v775', 'r799', 'trava864', 'k773', 'segDe', 'seg950', 'parte', 'partes', 'avCanc802', 'espCanc802', 'tEsp802', 'ass853', 'recusas', 'ext947', 'rec931', 'viaWa', 'wa961', 'n961']) delete J[k];
    Object.assign(J, { so: cts, ops: [], textos: [], enviados: 0, estado: 'extrato', extratoOk: 1, soExtrato: 0, tExtrato: ag, b532: { t: ag, fim: 'link vencido' }, aceite: 'link vencido (B958)', refaz: 1, lv958: { t: ag, ant: velhas, v: R.reduce((a, o) => a + (+o.troco || 0), 0) } }); await D.jobPoe(J);
  } finally { try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(lk).run(); } catch (e) {} }
  try { await cntMais(env, 'b958_refaz'); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B958 LINK VENCIDO (' + String(porque || '').slice(0, 40) + '): a troca nº ' + velhas.join('/') + ' está viva e sem assinatura → digito de novo e mando o link novo; a antiga vence sozinha');
  await ext947Nota(env, fone, 'LINK VENCIDO: a nuvem está digitando de novo a troca (contrato ' + cts.map(c => 'final ' + c.replace(/\D/g, '').slice(-4)).join(', ') + ') e manda o link novo sozinha em alguns minutos. A antiga (nº ' + velhas.join(' e ') + ') vence sozinha: não cancelar e não reenviar o link dela. Não digitar outra.'); return { ok: true, motivo: 'link vencido: a troca está sendo refeita' }; }
/* o texto é o da troca refeita com o extrato (B947), só muda o motivo */
function texto958(job, vivas, textos) { const J = Object.assign({}, job, { ext947: { ja: 1, t0: +((job.lv958 || {}).v) || 0 } }); return texto947(J, vivas, textos).map(t => String(t).replace(/^((?:[^\n,]{1,40}, )?)[rR]efiz a sua troca ([^\n]{0,200}?) com o extrato que você me mandou ✅/, (z, n, b) => n + (n ? 'o' : 'O') + ' link anterior venceu 🙏 Já refiz a sua troca ' + b + ' ✅').replace('porque agora usei a taxa certa do seu extrato', 'porque o banco refez a conta hoje')); }
"""

T = [
  ["async function troca644(env, P, fone, txt, porque) {", BLOCO + "async function troca644(env, P, fone, txt, porque) {"],
  ["let mt9 = null; if (cob && /^(enviado|link_manual)$/.test(est)) {",
   "if (cob && b958On(env) && LKV958.test(String(txt || '')) && /^(link|enviado|link_manual)$/.test(est)) { const v958 = await venc958(env, P, fone, cpf, pj, cs, porque); if (v958) return v958; }   /* B958 */ let mt9 = null; if (cob && /^(enviado|link_manual)$/.test(est)) {"],
  ["return { ok: true, ja: 1, motivo: 'a troca já foi feita ou está andando na nuvem (' + est + ')' };",
   "return { ok: true, ja: 1, est, nums: [...new Set([].concat(...((pj && pj.ops) || []).filter(o => o && !o.erro).map(o => o.propostas || [])).map(String))], motivo: 'a troca já foi feita ou está andando na nuvem (' + est + ')' };"],
  ["if (r644 && r644.ok) return 1; if (/^TROCA/i.test(cmd)) return nao(",
   "if (r644 && r644.ok && r644.ja && b958On(env) && /^TROCA/i.test(cmd) && /^(link|enviado|link_manual)$/.test(String(r644.est || ''))) { try { await cntMais(env, 'b958_ja'); } catch (e) {} return nao('esta troca já está gravada (nº ' + (r644.nums || []).join(' e ') + ') e já tem link: não fiz outra. Se o cliente só perdeu o link, mande o mesmo de novo. Se ele disse que o link venceu ou expirou, peça TROCA <número do contrato> LINK VENCIDO, que eu refaço e mando o novo'); }   /* B958: antes morria calado */ if (r644 && r644.ok) return 1; if (/^TROCA/i.test(cmd)) return nao("],
  ["if (job.ext947) { try { job.textos = texto947(job, vivas, job.textos); } catch (e) {} }   /* B947 */",
   "if (job.ext947) { try { job.textos = texto947(job, vivas, job.textos); } catch (e) {} }   /* B947 */ else if (job.lv958) { try { job.textos = texto958(job, vivas, job.textos); } catch (e) {} }   /* B958 */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'venc958' not in s, 'o worker já tem a B958 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b958.json' if '--publicar' in sys.argv else 'hunks-b958.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
