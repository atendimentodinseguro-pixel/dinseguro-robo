#!/usr/bin/env python3
# Gera tools/deploy/publicar/b802.json e aplica em nuvem/worker.js
# B802 (Stefany 22/12 23:16–23:17: 'era para cancelar as propostas não assinadas e refazer com outra conta — deixamos de fazer uma venda grande por isso' ·
# 'corrija isso'). Caso de 22/12: 6 propostas de troca no C6 saíram numa conta que não era do cliente; o agente pediu AJUSTAR DADOS conta= e a nuvem
# devolveu 'sem margem' (recusa que só vale para empréstimo novo); o cliente ficou o dia inteiro esperando. Agora o AJUSTAR DADOS conta= de cliente
# que só tem TROCA digitada e não assinada: guarda a conta (vale mais que a do sistema), manda cancelar as antigas do C6 no Autorizador (tarefa de tela)
# e, assim que o New Corban mostra as antigas canceladas, redigita a troca com a conta certa e manda o link novo. Assinada → não mexe.
# Chave B802 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
FN = r"""async function trocaConta802(env, P, fone, conta, origem) { try { if (!P || !P.cpf || !conta || !env.DB) return 0; if (P.proposta && numL2(P.lib) && numL2(P.parc)) return 0;   /* tem empréstimo novo digitado: segue o ajuste de sempre */ const cpf = so2(P.cpf).padStart(11, '0'); const r0 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('portjob:' + cpf).first(); const j0 = r0 && r0.v ? JSON.parse(r0.v) : null; if (!j0 || !/^(link|enviado|link_manual|digitado)$/.test(String(j0.estado || ''))) return 0; const ops = (j0.ops || []).filter(o => o && !o.erro && (o.propostas || []).length); if (!ops.length) return 0;
  const nums = [].concat(...ops.map(o => o.propostas)).map(String).filter(Boolean); const ja = await f2AssReal(env, P, nums); if (ja) return 'a proposta nº ' + ja.num + ' da troca JÁ FOI ASSINADA (New Corban: ' + ja.desc + ') — conta de proposta assinada só se ajusta na tela do banco; não redigitei';
  const ag = Date.now(); P.contaCli = Object.assign({}, conta, { forca: 1 }); P.fichaOk = 1; await f2Poe(env, P); const c6 = [].concat(...ops.filter(o => /C6/i.test(String(o.banco || ''))).map(o => o.propostas)).map(String).filter(Boolean);
  const job = { cpf, t0: ag, estado: 'pede_conta', retrySis: 1, pediuConta: ag, tExtrato: ag, fone: String(P.fEnvio || P.fone), foneP: String(P.fone), nome: P.nm || P.nome, so: j0.so || [], semC6: j0.semC6 ? 1 : 0, parte: j0.parte || null, aceite: 'conta trocada (B802)', refaz: 1, antes: ops.map(op => op.banco + ' ' + (op.propostas || []).join('/')) }; if (c6.length) { job.espCanc802 = c6; job.tEsp802 = ag; }
  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('portjob:' + cpf, JSON.stringify(job), ag + 3 * 86400000).run(); try { await cntMais(env, 'b802_troca_conta'); } catch (e) {}
  await log(env, 'f2', String(fone).slice(-4) + ' B802 TROCA COM A CONTA ERRADA (' + String(origem || '').slice(0, 40) + '): conta nova guardada · ' + (c6.length ? 'esperando o cancelamento de ' + c6.length + ' proposta(s) do C6 no Autorizador para redigitar' : 'redigita no próximo minuto'));
  if (c6.length) await f2Tela(env, P, 'CANCELAR AGORA no Autorizador do C6 (Cadastro → Cancelamento de Proposta → motivo 000001 → Confirmar) as propostas nº ' + c6.join(', ') + ' (NÃO assinadas) do CPF final ' + cpf.slice(-4) + ': saíram com a conta de pagamento errada. Assim que o New Corban mostrar essas propostas canceladas, a nuvem redigita a troca com a conta certa e manda o link novo sozinha (B802). Não espere a Stefany; ao cliente, só uma linha: "estou refazendo com a sua conta certa, já te mando o link novo".');
  return 1; } catch (e) { return 'não consegui trocar a conta da troca: ' + String((e && e.message) || e).slice(0, 80); } }
"""
T = [
 ["async function agFaz(env, fone, conv, cmd) {", FN + "async function agFaz(env, fone, conv, cmd) {"],
 ["if ((mm = cmd.match(/^AJUST(?:AR|E)\\s*(?:DADOS?|ENDERE[ÇC]O|CEP|CONTA)?\\b\\s*:?\\s*(.+)/i))) { if ((!P || !P.cpf",
  "if ((mm = cmd.match(/^AJUST(?:AR|E)\\s*(?:DADOS?|ENDERE[ÇC]O|CEP|CONTA)?\\b\\s*:?\\s*(.+)/i))) { if (String(env.B802 || '1') !== '0' && P && P.cpf) { const d802 = f2AjusteLe(mm[1]); if (d802 && d802.conta) { const r802 = await trocaConta802(env, P, fone, d802.conta, cmd); if (r802 === 1) return 1; if (r802) return nao(r802); } }   /* B802 (Stefany 22/12 23:16): conta errada em TROCA não assinada → guarda a conta, manda cancelar as do C6 e redigita */ if ((!P || !P.cpf"],
 ["if (job.estado === 'pede_conta' && D.contaSis && !job.retrySis) {",
  "if (job.estado === 'pede_conta' && Array.isArray(job.espCanc802) && job.espCanc802.length) { let falta802 = job.espCanc802; try { if (D.canc802) falta802 = await D.canc802(job.cpf, job.espCanc802); } catch (e) {} if (falta802.length) { if (!job.avCanc802 && ag - (+job.tEsp802 || 0) > 2 * 3600000) { job.avCanc802 = ag; await D.jobPoe(job); try { await D.avisa('Troca esperando cancelamento no C6', '…' + String(job.cpf).slice(-4) + ': ' + falta802.join(', ') + ' ainda não aparecem canceladas (2 h) → cancelar no C6 Autorizador para a nuvem redigitar com a conta certa'); } catch (e) {} } continue; } delete job.espCanc802; job.pediuConta = ag; await D.jobPoe(job); n++; try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': B802 as antigas do C6 já estão canceladas → redigita a troca com a conta certa'); } catch (e) {} }   /* B802 */ if (job.estado === 'pede_conta' && D.contaSis && !job.retrySis) {"],
 ["contaCli: async fone => { const P = await f2Pega(env, String(fone || '')); return P && P.contaCli ? P.contaCli : null; },",
  "contaCli: async fone => { const P = await f2Pega(env, String(fone || '')); return P && P.contaCli ? P.contaCli : null; }, canc802: String(env.B802 || '1') === '0' ? null : async (cpf, nums) => { const r = await ncReq2(env, 'GET', '/proposals?search=' + String(cpf).replace(/\\D/g, '').replace(/^0+/, '') + '&search_type=cpf&per_page=40'); const L = r && Array.isArray(r.data) ? r.data : null; if (!L) return nums; return nums.filter(n => { const p = L.find(x => String((x.bank_reference || {}).proposal_number || '') === String(n)); return !(p && String(p.stage || '') === 'canceled'); }); },   /* B802: quais das antigas ainda NÃO estão canceladas no New Corban (não achou = ainda espera) */"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'trocaConta802' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b802.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
