#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1178.json (ou publicar/b1178.json com --publicar) e aplica em nuvem/worker.js
# B1178 — O NÚMERO DO CONTRATO VAI AO BANCO IDÊNTICO AO DO EXTRATO DO INSS
#
# De onde veio: Stefany 28/12/2026 18:17 ("o número do contrato tem que estar exatamente, letras, tracinho, o que tiver tem que ficar idêntico ao que
# está no INSS… qualquer dígito errado a gente perde um envio de saldo"), com a foto da FACTA: o contrato "99-9999999/99A" aparecia lá só com os números.
#
# O que se viu: o pedido saiu daqui com o número certo (a própria FACTA registrou com tracinho, barra e letra no dia da assinatura), mas o campo que ela
# usa para pedir a autorização ao INSS guardou só os números → "VO - Contrato não encontrado". Contrato só com números: nunca deu esse erro. Com
# tracinho: erro na 1ª vez e certo na 2ª (3 de 3). Com barra e letra: parado de 24/12 até alguém trocar à mão. Ninguém tinha sido avisado.
#
# O que faz:
#  (a) com o extrato lido, o banco recebe o número do extrato, letra por letra (C6, FACTA e Quali), mesmo quando o sistema escreve de outro jeito;
#  (b) extrato lido inteiro e o número do sistema não está nele → não digita; o motivo diz qual contrato do extrato tem a mesma parcela;
#  (c) a FACTA respondeu que não achou o contrato (ou outra recusa no pedido da autorização) → tarefa na hora para a Stefany, com o número certo para pôr
#      em "Alterar Consignação de Ataque". Só com tracinho ou só números espera 1 h, porque costuma passar sozinho. Passou → a tarefa sai da lista.
# B1178 = 0 desliga. Contadores: b1178_extrato, b1178_recusa, b1178_aviso, b1178_passou.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B1178 (Stefany 28/12/2026 18:17: 'o número do contrato tem que estar exatamente, letras, tracinho, o que tiver tem que ficar idêntico ao que está no INSS… qualquer dígito errado a gente perde um envio de saldo'): com o extrato lido, C6, FACTA e Quali recebem o número do extrato, letra por letra. Número do sistema que não está no extrato inteiro → não digita. B1178 = 0 desliga */
const b1178On = env => String((env && env.B1178) || '1') !== '0', dig1178 = s => String(s || '').replace(/\D/g, '').replace(/^0+/, ''), VAL1178 = /^[0-9A-Za-z][0-9A-Za-z\/._-]{3,27}$/, T0_1178 = Date.UTC(2026, 11, 28, 21, 30);
/* qual contrato do extrato é este do sistema, e com que número ele vai ao banco: { e: contrato do extrato, ct: número a mandar ('' = o do sistema já é o certo) }. (1) as mesmas letras e números; (2) a mesma parcela e só a letra, ou o final depois do traço, se perdeu no sistema; (3) a mesma parcela e a leitura do PDF cortou ou grudou o número → fica o do sistema. Precisa ser um só */
function inss1178(EXc, c) { if (!EXc || !c) return null; const k = portCtK(c.contrato), sis = String(c.contrato || '').trim(); if (!k) return null; const tx = x => String((x && x.contrato) || '').trim().replace(/^(?:CONTRA)?TO(?=\d)/i, ''), bom = x => VAL1178.test(tx(x)), da = (e, n) => ({ e, ct: n && n !== sis && VAL1178.test(n) ? n : '' });
  const L = Object.keys(EXc).filter(q => q !== '__todos').map(q => EXc[q]).filter(bom), um = f => { const A = L.filter(f); return A.length === 1 ? A[0] : null; }, ig = um(x => portCtK(tx(x)) === k) || (EXc[k] && bom(EXc[k]) ? EXc[k] : null); if (ig) return da(ig, tx(ig)); if (k.length < 5) return null;
  const P = x => Math.abs((+x.parcela || 0) - (+c.parcela || 0)) < 0.02, d = dig1178(k); const l = um(x => P(x) && ((d.length >= 5 && dig1178(tx(x)) === d && d === k) || portCtK(tx(x).replace(/[-_\/.][0-9A-Za-z]{1,5}$/, '')) === k)); if (l) return da(l, tx(l));
  const g = k.length >= 6 ? um(x => { const q = portCtK(tx(x)); return P(x) && q.length >= 6 && (q.includes(k) || k.includes(q)); }) : null; return g ? da(g, '') : null; }
/* o pedido da autorização ao INSS que a FACTA não conseguiu fazer. Lê o que o banco escreveu na proposta a cada volta do acompanhamento */
const ERR1178 = /autoriza[çc][ãa]o de portabilidade:\s*([A-Z0-9]{2})\s*-\s*([^.|]{4,110})/i, OK1178 = /autoriza[çc][ãa]o de portabilidade inclu[íi]da com sucesso|autoriza[çc][ãa]o\/anu[êe]ncia de portabilidade realizada/i;
async function num1178(env, d, L) { if (!b1178On(env) || !on936(env) || !Array.isArray(L) || !L.length || !/FACTA/i.test(String((((d || {}).proposal || {}).bank || {}).name || ''))) return 0; const num = String(((d.bank_reference || {}).proposal_number) || ''); if (!/^\d{6,13}$/.test(num)) return 0; let e = 0, ok = 0, cod = '', msg = '', ct = '';
  for (const o of L) { const x = um936(o && o.tx), t = +(o && o.t) || 0, m = x.match(ERR1178); if (m && t >= e) { e = t; cod = m[1].toUpperCase(); msg = um936(m[2]); } if (OK1178.test(x) && t > ok) ok = t; const c = x.match(/Contrato:\s*(\S{4,28})\s+Parcelas Restantes/i); if (c) ct = c[1]; } if (!e) return 0; await db936(env); const k = 'mao|numct|' + num, ag = Date.now();
  if (ok >= e) { const r = await env.DB.prepare("UPDATE pst SET fim = ?2, mot = 'o INSS aceitou o pedido' WHERE k = ?1 AND fim = 0").bind(k, ag).run(); if (r && r.meta && +r.meta.changes) await cntMais(env, 'b1178_passou'); return 0; }
  if (e < T0_1178 || String(d.stage || '') !== 'in_progress' || (cod === 'VO' && !/[A-Za-z\/]/.test(ct) && ag - e < 3600000)) return 0;
  const a = await env.DB.prepare('SELECT fim FROM pst WHERE k = ?1').bind(k).first(); if (a && (!+a.fim || +a.fim >= e)) return 0; const cu = d.customer || {}, ph = (cu.phones || [])[0], fo = ph ? '55' + String(ph.area_code || '') + String(ph.number || '') : '';
  await avisaNtfy(env, 'NÚMERO DO CONTRATO NA FACTA: ' + (nome936(cu.name) || 'proposta ' + num.slice(-3)), (cod === 'VO' ? 'o INSS não achou o contrato e a troca parou. Na FACTA, em Alterar Consignação de Ataque, pôr ' + (ct || 'o número') + ', igual ao extrato do INSS' : 'o INSS não aceitou o pedido da troca (' + cod + ': ' + corta936(msg, 90) + '). Conferir na FACTA, em Alterar Consignação de Ataque, se está ' + (ct || 'igual ao extrato')), { fone: fone936(fo), nome: cu.name, cpf: cu.cpf, num, banco: 'FACTA', desde: e }); try { await cntMais(env, 'b1178_aviso'); } catch (e2) {} return 1; }
"""

T = [
  # as funções novas entram antes da troca
  ["async function portSimula(D, cpfIn, opts) {", NOVO + "async function portSimula(D, cpfIn, opts) {"],
  ["b1056: String(env.B1056 || '1') !== '0',", "b1178: b1178On(env), b1056: String(env.B1056 || '1') !== '0',"],
  # (a) o contrato do extrato
  ["const e1 = EXc ? (EXc[portCtK(c.contrato)] || null) : null;",
   "const x1178 = D.b1178 && EXc ? inss1178(EXc, c) : null, e1 = EXc ? (EXc[portCtK(c.contrato)] || (x1178 && x1178.e) || null) : null; if (x1178 && x1178.ct) { c.ctInss = x1178.ct; R.avisos.push('contrato ' + c.contrato + ': vai ao banco com o número do extrato do INSS, ' + c.ctInss + ' (B1178)'); if (D.cnt947) { try { await D.cnt947('b1178_extrato'); } catch (e) {} } }   /* B1178 */"],
  # (b) o número do sistema não está no extrato inteiro
  ["if (D.cnt947) { try { await D.cnt947('b947_sumiu'); } catch (e) {} } continue; }   /* B947 (25/12:",
   "if (D.cnt947) { try { await D.cnt947('b947_sumiu'); } catch (e) {} } continue; } if (D.b1178 && !e1 && EXc && EXc.__todos && !(+RL[portCtK(c.contrato)] > 0)) { const n1178 = [...new Set(EXc.__todos.filter(x => Math.abs((+x.parcela || 0) - (+c.parcela || 0)) < 0.02).map(x => String(x.contrato)))].slice(0, 3).join(' ou '); R.recusas.push({ banco: 'TODOS', contrato: String(c.contrato), regra: 1, motivo: 'o número deste contrato no sistema não está no extrato do INSS' + (n1178 ? ' (lá, a parcela de R$ ' + portBrl(c.parcela) + ' é do contrato ' + n1178 + ')' : '') + ': com número diferente o banco perde o pedido do saldo, então a nuvem não digita (B1178)' }); if (D.cnt947) { try { await D.cnt947('b1178_recusa'); } catch (e) {} } continue; }   /* B1178 */   /* B947 (25/12:"],
  # o que vai a cada banco
  ["const contrato = { bank_code: +String(c.banco).replace(/\\D/g, ''), contract_number: String(c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes, installments_total: +c.total || +c.restantes, rate: +c.taxa || 0, dataprev_contract_number: String(c.contrato) };",
   "const contrato = { bank_code: +String(c.banco).replace(/\\D/g, ''), contract_number: String(c.ctInss || c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes, installments_total: +c.total || +c.restantes, rate: +c.taxa || 0, dataprev_contract_number: String(c.ctInss || c.contrato) };   /* B1178 */"],
  ["const ct = c => ({ bank_code: String(c.banco).replace(/\\D/g, ''), contract_number: String(c.contrato),",
   "const ct = c => ({ bank_code: String(c.banco).replace(/\\D/g, ''), contract_number: String(c.ctInss || c.contrato) /* B1178 */,"],
  ["contract: { bank_code: +String(c.banco).replace(/\\D/g, ''), contract_number: String(c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes }, refinancing: { term: PORT_N } };",
   "contract: { bank_code: +String(c.banco).replace(/\\D/g, ''), contract_number: String(c.ctInss || c.contrato) /* B1178 */, installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes }, refinancing: { term: PORT_N } };"],
  # (c) o aviso da FACTA
  ["const n9 = await ltGrava(env, L); try { await corbanAviso(env, L, { nome: cu.name,",
   "const n9 = await ltGrava(env, L); try { await num1178(env, d, L); } catch (e) {}   /* B1178 */ try { await corbanAviso(env, L, { nome: cu.name,"],
  ["const ORG936 = [['corban',", "const ORG936 = [['numct', 'mao', /NUMERO DO CONTRATO NA FACTA/], ['corban',"],
  ["if (/^(corban|lig|form|conta|flash|fone90)$/.test(o)) return 'ela';", "if (/^(corban|lig|form|conta|flash|fone90|numct)$/.test(o)) return 'ela';"],
  ["case 'canc': case 'dado': case 'conta': case 'mao': case 'fone90': return sit && sit.fim ? agora : '';", "case 'canc': case 'dado': case 'conta': case 'mao': case 'fone90': case 'numct': return sit && sit.fim ? agora : '';"],
  ["case 'flash': return 'recarregar o crédito da consulta flash no Multicorban (sem ele nenhuma flash roda)'; }", "case 'numct': return corta936(um936(D), 260);   /* B1178 */ case 'flash': return 'recarregar o crédito da consulta flash no Multicorban (sem ele nenhuma flash roda)'; }"],
  ["const AV820_JA = /AN[ÁA]LISE CORBAN|", "const AV820_JA = /N[ÚU]MERO DO CONTRATO NA FACTA|AN[ÁA]LISE CORBAN|"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1178On' not in s, 'o worker já tem a B1178 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1178.json' if '--publicar' in sys.argv else 'hunks-b1178.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
