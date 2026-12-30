# B1300: gera tools/deploy/publicar/b1300.json e aplica em nuvem/worker.js (depois da B1299)
import json
C = r"""/* B1300 (engenheiro 30/12, falha 5693, final 9344): a portabilidade do C6 entrou como paga às 14:50 e às 14:55 a nuvem pediu para desbloquear o benefício; o refin da troca já tinha sido averbado no INSS às 14:15 (BZ, pendente de confirmação) e só faltava a anuência. Agora, antes desse pedido, lê o refin par (mesmo CPF, banco, benefício e parcela): averbado, sem bloqueio depois, ou já pago → o pedido de desbloqueio não sai e fica uma nota. Leitura falhou ou não achou o par = como antes. Só segura mensagem; nenhum texto a cliente muda. B1300 = 0 desliga; contador b1300_segura */
const AVB1300 = /Inclus[ãa]o efetuada com sucesso pendente de confirma/i, BLQ1300 = /bloquead[oa] para empr[ée]stimo (?:pelo|por)|\bDESBLOQ/i;
async function refinOk1300(env, d) { try { if (String(env.B1300 || '1') === '0') return ''; const cpfDe = x => String((((x || {}).customer) || {}).cpf || '').replace(/\D/g, '').replace(/^0+/, ''), nbDe = x => nb1687((((x || {}).benefit) || {}).registration_number), bk = x => String(((((x || {}).proposal) || {}).bank || {}).id || ''), pc = x => +(((x || {}).proposal) || {}).installment_amount || 0, cpf = cpfDe(d); if (!cpf || !pc(d) || !bk(d)) return '';
  const r = await ncReq2(env, 'GET', '/proposals?search=' + cpf.padStart(11, '0') + '&search_type=cpf&per_page=30'); const L = ((r && r.data) || []).filter(x => refinPort757(x) && String(x.stage || '') !== 'canceled' && cpfDe(x) === cpf && bk(x) === bk(d) && nbDe(x) === nbDe(d) && Math.abs(pc(x) - pc(d)) < 0.02); if (L.length !== 1) return ''; const num = String((L[0].bank_reference || {}).proposal_number || L[0].id); if (String(L[0].stage || '') === 'paid') return num + ' já paga';
  const o = await ncReq2(env, 'GET', '/proposals/' + L[0].id + '/observations?per_page=50'); let tA = 0, tB = 0; for (const x of ((o && o.data) || [])) { if (!x || x.source !== 'API') continue; const t = Date.parse(x.created_at) || 0, tx = String(x.text || ''); if (AVB1300.test(tx)) tA = Math.max(tA, t); else if (BLQ1300.test(tx)) tB = Math.max(tB, t); } return tA && tA > tB ? num + ' averbada no INSS, falta a anuência' : ''; } catch (e) { return ''; } }
"""
H = []
a = "async function pagoAviso(env, id, d) {"
H.append([a, C + a])
a = "  const JA_PG = /Seu empr[ée]stimo foi aprovado e o valor ser[áa] enviado"
H.append([a, "  if (ehPort9) { const v300 = await refinOk1300(env, d); if (v300) { await marca('refin ' + v300); try { await cntMais(env, 'b1300_segura'); } catch (e) {} try { const c300 = await nvConv(env, f9); if (c300 && c300._id && !c300.isFechado) await nvNota(env, { sid: zrSidDe(c300), conv: String(c300._id), fone: f9, fEnvio: f9 }, 'PAGO ' + bn + ' (' + hm2(tP) + '): PORTABILIDADE paga. NÃO pedi o desbloqueio: o refin da troca, ' + v300 + ' (B1300)'); } catch (e) {} await log(env, 'f2', f9.slice(-4) + ' PAGO ' + bn + ': portabilidade paga; não pedi desbloqueio, refin ' + v300 + ' (B1300)'); return 0; } }   /* B1300 */\n" + a])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1300' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1300.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
