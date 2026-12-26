#!/usr/bin/env python3
# Gera tools/deploy/hunks-b977.json (ou publicar/b977.json com --publicar) e aplica em nuvem/worker.js
# B977 — CANCELAR NO C6 A PROPOSTA SEM ASSINATURA E COM A CONTA ERRADA: O PEDIDO DO AGENTE CHEGA AO ROBÔ
#
# De onde veio: 26/12/2026, 01:42 às 09:47, caso real do Zap. O agente digitou no C6 antes de o cliente dizer a conta, refez na conta certa e pediu ao
# robô o cancelamento da errada ("ROBO: cancelar…"). Esse pedido de texto livre não tem quem faça desde que o agente do Chrome acabou, e o C6 junta as
# duas no mesmo link: o cliente esperou o link das 02h às 09h45. A regra já existe (B503, Stefany 11/12 12:32 "nesses casos você mesmo pode cancelar e
# redigitar sempre"; 22/12 23:16 vale para a troca). O cancelamento automático do robô (17.89) já existe e funcionou com esse cliente às 09:45.
# No mesmo caso: (1) as ordens da troca saíram com o nome do CONTATO do WhatsApp e o robô recusou, porque a tela do C6 mostra o nome oficial;
# (2) a B962 tirou o pedido da lista como "sem assinatura: vence sozinha", e ninguém ficou com ele.
#
# O que faz:
#  (a) a ordem de cancelar no C6 leva o nome do cliente no New Corban, não o do contato;
#  (b) PEDIDO À NUVEM: CANCELAR C6 <nº> [<nº>] CONTA ERRADA (ou "ROBO: cancelar no C6 a <nº> (conta errada)"): a nuvem confere que a proposta é do C6,
#      deste cliente e sem assinatura, e manda ao robô, que confere de novo a assinatura e o nome na hora. Acabou → o agente é chamado para seguir.
#      Assinada, de outro banco, de outro cliente ou sem "conta errada" no pedido → não cancela e devolve com o motivo;
#  (c) pedido de cancelamento de proposta do C6 sem assinatura que fala de conta, de refazer ou do link volta para o agente com o comando (b), em vez de sumir;
#  (d) na lista da Stefany, proposta do C6 sem a data da assinatura mostra o prazo contado da digitação (o mais cedo possível).
#  (e) a troca refeita com a conta certa vai para o mesmo benefício, com a mesma margem negativa e fora do C6 se ele já reprovou (o saldo conferido já vai pela B979).
# Nenhum texto a cliente. Chave B977 = 0 desliga tudo. Contadores: b977_nome, b977_ordem, b977_fim, b977_nao, b977_volta.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B977 (26/12/2026, caso real das 01:42 às 09:47): 'ROBO: cancelar no C6 a <nº>' do agente não tinha quem fizesse, e o C6 junta a proposta da conta errada no link da certa → o cliente esperou 8 h pelo link. Regra B503 (Stefany 11/12 e 22/12): sem assinatura e com a conta errada, cancela e refaz na hora. Agora o pedido vira ordem ao robô (17.89, que confere de novo a assinatura e o nome na hora); a ordem leva o nome do New Corban, não o do contato do WhatsApp; acabou → o agente é chamado. Assinada nunca. B977 = 0 desliga */
const b977On = env => String((env && env.B977) || '1') !== '0', PARA977 = /\b(?:NAO|NEM|MENOS|EXCETO|SALVO|MANTER|MANTEM|MANTENHA|FICA|FICAR|VALE|CERTA|CERTO|DEPOIS|REFAZER|REFAZ|REDIGITAR)\b/;
/* lê o pedido; null = não é este pedido · { erro } = é, mas não dá para fazer. Só contam os números entre 'cancelar' e a primeira ressalva ('não cancelar a…', 'menos a…', 'depois refazer…') */
function le977(cmd) { const t = sa936(cmd).replace(/[*_`]/g, ''), m = /^(?:ROBO\b\s*:?\s*)?(?:NO C6\b[\s,:]*)?CANCELAR\b/.exec(t); if (!m) return null; const r = t.slice(m[0].length); if (!/\bC6\b|\b9\d{8}\b/.test(t)) return null; const k = PARA977.exec(r), fica = k ? r.slice(k.index) : '', N = s => [...new Set(s.match(/\b\d{8,12}\b/g) || [])], nums = N(k ? r.slice(0, k.index) : r).filter(n => n.length !== 11 && !N(fica).includes(n));
  if (!/\bCONTA\b[^.;]{0,40}\bERRAD|\bERRAD\w*\b[^.;]{0,20}\bCONTA\b|\bOUTRA CONTA\b|\bCONTA TROCADA\b/.test(t)) return { erro: 'no C6 eu só cancelo proposta SEM assinatura e com a CONTA ERRADA (regra B503). Se for isso, peça: CANCELAR C6 <nº da proposta> CONTA ERRADA. Outro motivo sem assinatura: vence sozinha; assinada: é com a Stefany' }; if (!nums.length) return { erro: 'não achei o número da proposta do C6: peça CANCELAR C6 <nº da proposta> CONTA ERRADA' }; return { nums: nums.slice(0, 8) }; }
const nc977 = async (env, busca, tipo) => { const r = await ncReq2(env, 'GET', '/proposals?search=' + encodeURIComponent(busca) + '&search_type=' + tipo + '&per_page=50'); return r && Array.isArray(r.data) ? r.data : null; }, num977 = p => String((((p || {}).bank_reference) || {}).proposal_number || ''), cpf977 = p => { const c = so2(((p || {}).customer || {}).cpf || ''); return c ? c.padStart(11, '0') : ''; };
/* o nome oficial (New Corban) para o robô conferir na tela do C6; '' = não deu para ler */
async function nome977(env, nums) { if (!b977On(env) || !env.NC_TOKEN) return ''; for (const n of (nums || []).map(String).filter(x => /^\d{8,12}$/.test(x)).slice(0, 2)) { try { const L = await nc977(env, n, 'bank_proposal_id'), p = (L || []).find(x => num977(x) === n), nm = String((((p || {}).customer) || {}).name || '').replace(/\s+/g, ' ').trim(); if (nm.split(' ').length > 1) return nm; } catch (e) {} } return ''; }
/* o pedido do agente: { ok, motivo } */
async function canc977(env, P, fone, conv, q) { const nao = async m => { try { await cntMais(env, 'b977_nao'); } catch (e) {} return { ok: 0, motivo: m }; }; if (q.erro) return await nao(q.erro); const f8 = so2(fone).slice(-8), cpf = P && P.cpf ? so2(P.cpf).padStart(11, '0') : '', alvo = [], par = {}; let nome = '', L = null;
  for (const n of q.nums) { let x = null; try { x = await nc977(env, n, 'bank_proposal_id'); } catch (e) { x = null; } if (!x) return await nao('não consegui conferir no New Corban a nº ' + n + ': peça de novo em 1 minuto. Não cancelei nada'); const p = x.find(y => num977(y) === n); if (!p) return await nao('não achei a nº ' + n + ' no New Corban: confira o número. Não cancelei nada');
    if (!/C6/i.test(String((((p.proposal || {}).bank) || {}).name || ''))) return await nao('a nº ' + n + ' não é do C6: nos outros bancos a proposta sem assinatura vence sozinha, não se cancela'); const tel = (((p.customer || {}).phones) || []).map(t => so2(String(t.area_code || '') + String(t.number || t.phone || '')).slice(-8)); if (cpf ? cpf977(p) !== cpf : !tel.includes(f8)) return await nao('a nº ' + n + ' não é deste cliente: confira o número. Não cancelei nada');
    if (p.stage === 'canceled' || (p.dates || {}).cancellation_date) continue; if (p.stage === 'paid' || (p.dates || {}).payment_date || (p.dates || {}).formalization_date || f2AssDe([p], [n]) || (await c6AssLt(env, [n])).length) return await nao('a nº ' + n + ' JÁ ESTÁ ASSINADA: não se cancela. Conta errada em proposta assinada: STEFANY: PENDENTE — trocar a conta no banco, com a conta certa'); nome = nome || String((p.customer || {}).name || '').replace(/\s+/g, ' ').trim(); if (!alvo.includes(n)) alvo.push(n);
    if (/\bPORT/i.test(String((((p.proposal || {}).product) || {}).name || ''))) { if (!L) { try { L = await nc977(env, cpf977(p).replace(/^0+/, ''), 'cpf'); } catch (e) { L = null; } } const d = y => Date.parse(String((y.dates || {}).created_at || '').replace(' ', 'T')) || 0, o = (L || []).find(y => num977(y) !== n && y.stage !== 'canceled' && /C6/i.test(String((((y.proposal || {}).bank) || {}).name || '')) && /\bPORT/i.test(String((((y.proposal || {}).product) || {}).name || '')) && String((((y.proposal || {}).product) || {}).name || '') !== String((((p.proposal || {}).product) || {}).name || '') && +((y.proposal || {}).installment_amount) === +((p.proposal || {}).installment_amount) && Math.abs(d(y) - d(p)) < 10 * 60000 && Math.abs(+num977(y) - +n) === 1); if (!o) return await nao('a nº ' + n + ' é de uma troca e não achei o par dela (portabilidade e refin saem juntos). Peça AJUSTAR DADOS conta=<banco> <agência> <conta-dígito>: a nuvem cancela as antigas e digita de novo na conta certa'); par[n] = num977(o); par[num977(o)] = n; if (!alvo.includes(num977(o))) alvo.push(num977(o)); } }
  if (!alvo.length) return { ok: 1, ja: 1, motivo: 'já estava(m) cancelada(s) no banco' };
  if (cpf) { try { const J = await portDeps(env).jobLe(cpf), tr = J && (J.ops || []).some(o => o && !o.erro && (o.propostas || []).map(String).some(z => alvo.includes(z))); if (tr) return await nao('essa proposta é da troca que a nuvem fez: peça AJUSTAR DADOS conta=<banco> <agência> <conta-dígito>, que ela cancela as antigas, digita de novo na conta certa e manda o link'); } catch (e) {} }
  { let O = []; try { const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'canc_ord'").first(); O = JSON.parse((r && r.v) || '[]').filter(x => x && Date.now() - (+x.t || 0) < 6 * 3600000 && alvo.includes(String(x.num))); } catch (e) {} const ult = n => O.filter(x => String(x.num) === n).pop(), ruim = alvo.map(ult).find(x => x && x.fim && x.r !== 'ok'); if (ruim) return await nao('o robô já tentou cancelar a nº ' + ruim.num + ' às ' + hm2(+ruim.fim) + ' e não conseguiu: ' + corta936(um936(ruim.d), 110) + '. Repetir não adianta: escreva ENGENHEIRO: cancelar no C6 a ' + ruim.num + ', conta errada, sem assinatura'); if (alvo.every(n => { const x = ult(n); return x && x.fim && x.r === 'ok'; })) return { ok: 1, ja: 1, motivo: 'o robô já cancelou; o New Corban demora a atualizar' }; }   /* o robô não repete ordem da mesma proposta */
  const k = await cancOrd809(env, alvo, nome, fone, { par, de: 'pedido do agente: conta errada (B977)' }); if (!k) return await nao('o robô do C6 está parado agora (computador do atendimento desligado ou aba fechada): peça de novo quando ele voltar. Não cancelei nada'); try { await cntMais(env, 'b977_ordem', k); } catch (e) {} await log(env, 'f2', String(fone).slice(-4) + ' B977: pedido do agente → ordem ao robô para cancelar no C6 ' + alvo.join(', ') + ' (sem assinatura, conta errada)');
  try { await nvNota(env, { conv, fone }, 'ordem ao robô para CANCELAR no C6 a ' + alvo.join(' e ') + ' (sem assinatura, conta errada). Ele confere a assinatura e o nome na hora. Quando terminar, a nuvem chama o agente. Enquanto isso, não mandar link.'); } catch (e) {} return { ok: 1 }; }
/* o robô terminou todas as ordens deste cliente → o agente segue, uma vez */
async function fim977(env, fone) { try { const f = String(fone || ''); if (!f) return 0; const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'canc_ord'").first(), v = String((r && r.v) || '[]'), L = JSON.parse(v), M = L.filter(x => x && /B977/.test(String(x.de || '')) && String(x.fone) === f && !x.av977); if (!M.length || M.some(x => !x.fim)) return 0; for (const x of M) x.av977 = 1; const ag = Date.now(), w = await env.DB.prepare("UPDATE kv SET v = ?1, exp = ?2 WHERE k = 'canc_ord' AND v = ?3").bind(JSON.stringify(L.slice(-40)), ag + 6 * 3600000, v).run(); if (!(w && w.meta && +w.meta.changes === 1)) return 0;
  const boas = M.filter(x => x.r === 'ok').map(x => x.num), ruins = M.filter(x => x.r !== 'ok'); try { await cntMais(env, 'b977_fim'); } catch (e) {} let cv = '', nm = ''; try { const c = await nvConv(env, f); if (c && c._id) cv = String(c._id); } catch (e) {} try { const P = await f2Pega(env, f); nm = (P && (P.nm || P.nome)) || ''; } catch (e) {}
  await chamaClaude(env, ag, f, nm, cv, ruins.length ? 'TAREFA DA NUVEM (B977): o robô NÃO cancelou no C6 a ' + ruins.map(x => x.num + ' (' + corta936(um936(x.d), 90) + ')').join(' e ') + (boas.length ? '; cancelou a ' + boas.join(' e ') : '') + '. Assinada → não se cancela: STEFANY: PENDENTE, com a conta certa. Robô parado ou tela com erro → ENGENHEIRO: …. Não mande link com a errada aberta' : 'TAREFA DA NUVEM (B977): o robô CANCELOU no C6 a ' + boas.join(' e ') + ' (conta errada). Confira no New Corban que só a certa está aberta e mande o link dela agora; se ainda não refez, refaça na conta certa e mande o link', ''); return 1; } catch (e) { return 0; } }
/* pedido da lista que é cancelamento de proposta do C6 sem assinatura, por causa da conta, de refazer ou do link: volta para o agente com o comando */
const quer977 = (x, S, N) => { const L = N.filter(n => S[n] && S[n].s === 'sem' && (/C6/i.test(String(S[n].b || '')) || /^9\d{8}$/.test(n))); return L.length && /\bCONTA\b|\bPOUPANCA\b|\bREFAZER\b|\bREDIGIT|\bLINK\b/.test(sa936(x.tx)) ? L : null; };
"""

A_CANC = "async function cancOrd809(env, nums, nome, fone, o) { const n853 = b853On(env); const nm = String(nome || '').replace(/\\s+/g, ' ').trim(); if (nm.split(' ').length < 2 || !(await docCentralViva(env))) return 0;"
A_PODE = "const nm = String((P.ficha && P.ficha.nome) || P.nome || '').replace(/\\s+/g, ' ').trim(); if (nm.split(' ').length < 2) return false; return !!(await docCentralViva(env)); } catch (e) { return false; } }"
T = [
  # (a) nome oficial na ordem
  [A_CANC, "async function cancOrd809(env, nums, nome, fone, o) { const n853 = b853On(env); let nm = String(nome || '').replace(/\\s+/g, ' ').trim(); if (!(await docCentralViva(env))) return 0; { const o977 = await nome977(env, nums); if (o977) { if (sa936(o977) !== sa936(nm)) { try { await cntMais(env, 'b977_nome'); } catch (e) {} } nm = o977; } }   /* B977: o nome do New Corban, que é o da tela do C6 */ if (nm.split(' ').length < 2) return 0;"],
  [A_PODE, "const nm = String((P.ficha && P.ficha.nome) || P.nome || '').replace(/\\s+/g, ' ').trim(); if (nm.split(' ').length < 2 && !(b977On(env) && env.NC_TOKEN)) return false;   /* B977: o nome vem do New Corban */ return !!(await docCentralViva(env)); } catch (e) { return false; } }"],
  # bloco novo antes do cancPode853
  ["async function cancPode853(env, P) {", BLOCO + "async function cancPode853(env, P) {"],
  # (b) o resultado
  ["async function cancFalha853(env, it) { const f4 = String(it.f4 || '');", "async function cancFalha853(env, it) { if (/B977/.test(String(it.de || ''))) { await log(env, 'f2', String(it.f4 || '') + ' B977: a ' + it.num + ' do C6 não foi cancelada (' + String(it.d || '').slice(0, 120) + ')'); return 'b977'; }   /* B977: quem fala é a fim977, com todas juntas */ const f4 = String(it.f4 || '');"],
  ["ag + 6 * 3600000).run(); } catch (e) {} } return mud; }   /* B809 */", "ag + 6 * 3600000).run(); } catch (e) {} for (const f977 of new Set(L.filter(x => x && x.fim && !x.av977 && /B977/.test(String(x.de || ''))).map(x => String(x.fone || '')))) await fim977(env, f977);   /* B977 */ } return mud; }   /* B809 */"],
  ["for (const it of feitos) { try { await cancFalha853(env, it); } catch (e) {} } }\n  return C.filter(", "for (const it of feitos) { try { await cancFalha853(env, it); } catch (e) {} } for (const f977 of new Set(feitos.filter(x => /B977/.test(String(x.de || ''))).map(x => String(x.fone || '')))) await fim977(env, f977);   /* B977 */ }\n  return C.filter("],
  # (b) o pedido na nota
  ["  { const w949 = b949On(env) && /^ROB[OÔ]\\b/i.test(cmd) ? waTexto949(cmd) : null;", "  { const q977 = b977On(env) ? le977(cmd) : null; if (q977) { const r977 = await canc977(env, P, fone, conv, q977); return r977.ok ? 1 : nao(r977.motivo); } }   /* B977 */\n  { const w949 = b949On(env) && /^ROB[OÔ]\\b/i.test(cmd) ? waTexto949(cmd) : null;"],
  # (c) a B962 não deixa mais o pedido sumir
  ["if (leu && V.every(s => s === 'sem' || s === 'morta')) { if (!pede) continue; x.fim = ag;", "if (leu && V.every(s => s === 'sem' || s === 'morta')) { if (!pede) continue; const v977 = b977On(env) ? quer977(x, S, N) : null; if (v977) { x.tx = 'cancelar no C6 a proposta SEM assinatura e com a conta errada: PEDIDO À NUVEM: CANCELAR C6 ' + v977.join(' ') + ' CONTA ERRADA (se for da troca: AJUSTAR DADOS conta=…). Depois, o link da certa'; try { if (await marca952(env, 'b977v:' + x.k, ag)) await cntMais(env, 'b977_volta'); } catch (e) {} continue; }   /* B977: conta errada não 'vence sozinha' enquanto prende o link da certa */ x.fim = ag;"],
  # (e) a troca refeita com a conta certa vai para o mesmo benefício, com a mesma margem negativa
  ["aceite: 'conta trocada (B802)', refaz: 1, antes: ops.map(op => op.banco + ' ' + (op.propostas || []).join('/')) }; if (c6.length) { job.espCanc802 = c6; job.tEsp802 = ag; }", "aceite: 'conta trocada (B802)', refaz: 1, antes: ops.map(op => op.banco + ' ' + (op.propostas || []).join('/')) }; if (c6.length) { job.espCanc802 = c6; job.tEsp802 = ag; } if (b977On(env)) for (const k of ['nb', 'margNeg', 'negExtr', 'foraC6', 'forcaC6', 'dvAg948']) if (j0[k] != null) job[k] = j0[k];   /* B977: a troca refeita é do mesmo benefício, com a mesma margem negativa e fora do C6 se ele já reprovou (o saldo conferido quem leva é a B979) */"],
  # (d) prazo do C6
  ["f: String(d.formalization_date || '').slice(0, 10), v:", "f: String(d.formalization_date || '').slice(0, 10), c: String(d.created_at || '').slice(0, 10), v:"],
  ["pz = F ? Date.parse(F + 'T03:00:00Z') + 7 * 864e5 : 0,", "C977 = !F && b977On(env) ? vivas.map(n => S[n].c).filter(c => /^\\d{4}-\\d\\d-\\d\\d$/.test(String(c || ''))).sort()[0] : '', pz = F || C977 ? Date.parse((F || C977) + 'T03:00:00Z') + 7 * 864e5 : 0,"],
  ["'⚠️ os 7 dias VENCERAM em ' : '⚠️ os 7 dias da assinatura VENCEM em ') + dm936(pz + 3 * 3600000)", "'⚠️ os 7 dias VENCERAM em ' : '⚠️ os 7 dias da assinatura VENCEM em ') + dm936(pz + 3 * 3600000) + (C977 ? ' (contado da digitação)' : '')"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'canc977' not in s, 'o worker já tem a B977 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho (\\b sem escape?)'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b977.json' if '--publicar' in sys.argv else 'hunks-b977.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
