# B1301: gera tools/deploy/publicar/b1301.json e aplica em nuvem/worker.js
import json
C = r"""/* B1301 (engenheiro 30/12, falha 5836, final 6525): a regra "banco reprovou → não simula de novo por 30 dias" (Stefany 08/12) já valia na renovação do C6 (B1101), mas não na da FACTA: a nuvem ofereceu de novo a renovação que a FACTA tinha cancelado 15 dias antes, depois de assinada ("CANCELADO - POLITICA INTERNA - Ação Judicial"). A FACTA grava a recusa como CANCELADA; o motivo só está nos retornos do banco, lidos como na B908. Agora: a renovação mais nova deste CPF na FACTA foi recusada pelo banco há menos de 30 dias → não simula nem oferece, e os contratos tentam a troca. Não contam: desistência, perna da portabilidade e recusa por "propostas em andamento" (B821). Leitura que falha = como antes. B1301 = 0 desliga; contador b1301_refin */
async function refinRep1301(env, cpf) { if (String((env && env.B1301) || '1') === '0' || String(env.REPROV30 || '1') === '0') return ''; const z = v => String(v || '').replace(/\D/g, '').replace(/^0+/, ''), c = z(cpf); if (c.length < 8) return ''; try { const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=50');
  const x = ((r && r.data) || []).filter(y => { const p = (y && y.proposal) || {}, n = String((p.product || {}).name || ''); return y && z((y.customer || {}).cpf) === c && /facta/i.test(String((p.bank || {}).name || '')) && /refin/i.test(n) && !/port/i.test(n); }).sort((a, b) => dt((b.dates || {}).created_at) - dt((a.dates || {}).created_at))[0]; if (!x || !x.id) return '';
  const br = x.bank_reference || {}, d = x.dates || {}, bs = String(br.bank_status_description || '') + ' ' + String(br.bank_status || ''), rep = /REPROV|RECUSAD|NEGAD/i.test(bs); if (!rep && String(x.stage || '') !== 'canceled') return ''; const q = dt(d.cancellation_date) || dt(d.created_at); if (!q || Date.now() - q > 30 * 864e5) return '';
  const o = await ncReq2(env, 'GET', '/proposals/' + x.id + '/observations?per_page=15'), T = ((o && o.data) || []).filter(y => y && String(y.source || '') === 'API').map(y => String(y.text || '').replace(/<[^>]+>/g, ' ')); if (T.some(t => /propostas?\s+em\s+andamento/i.test(t)) || (!rep && !recusa908(T))) return '';
  try { await cntMais(env, 'b1301_refin'); } catch (e) {} return String(br.proposal_number || x.id) + ' em ' + new Date(q - 3 * 36e5).toISOString().slice(8, 10) + '/' + new Date(q - 3 * 36e5).toISOString().slice(5, 7); } catch (e) { return ''; } }
"""
H = []
a = "async function refinRep1101(env, cpf) {"
H.append([a, C + a])
a = "let fr = null; try { fr = await portFactaRefin(D, Object.assign({}, F, { renda: +f.renda || +f.valorBeneficio || 0 }), f.beneficio); }"
H.append([a, "let fr = null, rp1301 = ''; if (D.refinRepF) { try { rp1301 = await D.refinRepF(cpf); } catch (e) {} } try { fr = rp1301 ? { erro: 'o banco recusou a renovação há menos de 30 dias (nº ' + rp1301 + ') → não oferece de novo (B1301)' } : await portFactaRefin(D, Object.assign({}, F, { renda: +f.renda || +f.valorBeneficio || 0 }), f.beneficio); }"])
a = "refinRep: String(env.B1101 || '1') !== '0' ? cpf => refinRep1101(env, cpf) : null,"
H.append([a, a + " refinRepF: cpf => refinRep1301(env, cpf),"])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1301' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1301.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
