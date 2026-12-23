#!/usr/bin/env python3
# Gera tools/deploy/publicar/b818.json e aplica em nuvem/worker.js
# B818 (23/12 10:17, defeito visto na repescagem das réguas reabertas pelo B817 — plantão do engenheiro, autorização da
#       Stefany de 23/12 10:12: conserto de defeito com teste e chave pode ser publicado e relatado depois).
# O que aconteceu: a régua da portabilidade leu o status no New Corban, o New Corban respondeu "Limite de requisições em
# janela curta atingido", a régua ENGOLIU o erro e seguiu com o status VELHO guardado ("AG SALDO"). Duas trocas que
# estavam REPROVADAS por retenção desde 22/12 receberam "Dia 0" e "Dia 5 de 5" pelo WhatsApp Web, e saiu o aviso
# "Port C6 parada antes da CIP" de uma proposta que a esteira do C6 já mostrava reprovada. Outra régua, sem conseguir ler
# o status, tratou a conversa como "oferta/desistência" em vez do reciclo.
# Agora:
#  1) leitura do status FALHOU (limite, erro, resposta vazia) → nada vai ao cliente nessa volta; lê de novo em 3 min;
#     na 10ª falha seguida (30 min) fica registrado para o engenheiro. Só o refin apagado (404) segue como antes.
#  2) no máximo RPT_ST_LOTE (12) leituras de status por volta; as outras réguas esperam a volta seguinte (1 min), sem
#     mandar nada. Às 10:00 venciam 15 réguas na mesma volta. Limite do New Corban atingido → fecha o orçamento da volta.
#  3) C6: proposta REPROVADA na esteira do banco e o New Corban dizendo outra coisa → nada vai ao cliente, nem o aviso
#     de "parada antes da CIP"; relê o New Corban a cada 10 min e, em 30 min sem bater, registra para o engenheiro.
#  4) fila do WhatsApp Web: o identificador da mensagem da régua passa a levar a marca do TEXTO. Antes era só
#     régua + passo + dia: dois textos diferentes no mesmo dia e passo (Dia N e desbloqueio, ou Dia 0 e o follow-up da
#     retenção) tinham o mesmo identificador e o segundo era descartado calado, com a régua achando que tinha enviado.
# Chave B818 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r'''/* B818 (23/12 10:17, repescagem das réguas reabertas): a leitura do status no New Corban falhou ('Limite de requisições em janela curta atingido'), a régua engoliu o erro, seguiu com o status VELHO e mandou 'Dia 0' e 'Dia 5 de 5' a dois clientes cujas trocas estavam REPROVADAS por retenção desde 22/12; saiu também o aviso 'Port C6 parada antes da CIP' de proposta reprovada na esteira. Agora: (1) leitura falhou → nada vai ao cliente nessa volta, lê de novo em 3 min e na 10ª falha seguida registra para o engenheiro; (2) no máximo RPT_ST_LOTE (12) leituras de status por volta; (3) C6 reprovada na esteira do banco com o New Corban dizendo outra coisa → espera sem mandar nada e sem aviso de CIP; (4) o identificador da mensagem na fila do WhatsApp Web leva a marca do texto (h818), para dois textos diferentes do mesmo dia e passo não se anularem. Chave B818 = 0 volta ao de antes. */
const h818 = s => { let h = 5381; for (const c of String(s || '')) h = ((h * 33) ^ c.codePointAt(0)) >>> 0; return h.toString(36); };
const rep818 = x => !!x && (/REPROV/i.test(String(x.a || '')) || String(x.s || '').trim().toUpperCase() === 'REP');
'''

T = [
 # 0. funções novas
 ["const rptCab = (k, b, fimT) => {", FN + "const rptCab = (k, b, fimT) => {"],
 # 1. chave e orçamento da volta
 ["const ag = Date.now(), hh = horaBR(); let wa766 = 0; let rs = [];",
  "const ag = Date.now(), hh = horaBR(); let wa766 = 0; const b818 = String(env.B818 || '1') !== '0', lot818 = Math.max(2, Math.min(60, +env.RPT_ST_LOTE || 12)); let st818 = 0;   /* B818 */ let rs = [];"],
 # 2. orçamento: régua que precisa ler o status e não cabe mais nesta volta espera a próxima, sem mandar nada
 ["if (ag - (+R.stT || 0) > 30 * 60000) { R.stT = ag; if (R.c6 && !R.par815 && String(env.B815 || '1') !== '0') {",
  "if (ag - (+R.stT || 0) > 30 * 60000) { if (b818 && st818 >= lot818) continue;   /* B818: orçamento de leituras da volta acabou → esta régua espera a volta seguinte, sem mandar nada com status velho */ st818++; R.stT = ag; if (R.c6 && !R.par815 && String(env.B815 || '1') !== '0') {"],
 # 3. leitura que falha não é mais engolida
 ["for (const id of [R.id, R.refin].filter(Boolean)) { try { const det = await ncReq2(env, 'GET', '/proposals/' + id); const d = (det && det.data) || det || {}; const br = d.bank_reference || {}; const ds = String(br.bank_status_description || br.bank_status || ''); const stg = String(d.stage || '');",
  "let er818 = ''; for (const id of [R.id, R.refin].filter(Boolean)) { try { let det = null; try { det = await ncReq2(env, 'GET', '/proposals/' + id); } catch (eL818) { if (!b818 || (+(eL818 && eL818.status) === 404 && id !== R.id)) throw eL818;   /* refin apagado (404): segue como antes */ er818 = ([eL818 && eL818.status, String((eL818 && eL818.message) || '').replace(/HTTP\\s*\\d*/g, '')].filter(Boolean).join(' ').replace(/\\s+/g, ' ').trim() || '?').slice(0, 60); break; } const d = (det && det.data) || det || {}; const br = d.bank_reference || {}; const ds = String(br.bank_status_description || br.bank_status || ''); const stg = String(d.stage || ''); if (b818 && !d.id && !d.bank_reference && !d.proposal) { er818 = 'resposta vazia'; break; }   /* B818 */"],
 # 4. falhou → nada vai ao cliente; tenta de novo em 3 min; 10ª falha seguida → engenheiro
 ["se fizer sentido.'); } catch (e) {} } if (R.parou) continue; }",
  "se fizer sentido.'); } catch (e) {} } if (er818) { R.stT = 0; R.stF = (+R.stF || 0) + 1; R.prox = ag + 3 * 60000; if (/429|Limite|Too Many/i.test(er818)) st818 = lot818; const v818 = R.stF === 1 ? 1 : (R.stF === 10 || R.stF % 100 === 0) ? 2 : 0; if (v818) { try { await cntMais(env, 'b818_semstatus'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: ' + (v818 === 1 ? 'a leitura do status no New Corban veio sem resposta (' + er818 + ') → nada vai ao cliente com status velho; leio de novo em 3 min (B818)' : 'não consegui ler o status no New Corban ' + R.stF + ' vezes seguidas (' + er818 + ') → a régua deste cliente está esperando, sem mandar nada (B818)')); } await grava(); continue; } if (R.stF) delete R.stF;   /* B818 */ if (R.parou) continue; }"],
 # 5. C6: reprovada na esteira do banco → não segue a régua nem avisa "parada antes da CIP"
 ["if (R.na815) { delete R.na815; R.ass = ag; }   /* B815 */",
  "if (R.na815) { delete R.na815; R.ass = ag; }   /* B815 */\n      if (b818 && R.c6 && R.num && !R.pago) { let x818 = null; try { const E818 = await c6Le(env); x818 = E818 && E818.p ? E818.p[String(R.num)] : null; } catch (e818) {} if (rep818(x818)) { R.e818 = (+R.e818 || 0) + 1; R.stT = 0; R.prox = ag + 10 * 60000; const nc818 = String((R.st || {})[R.id] || '').slice(0, 40); if (R.e818 === 1 || R.e818 === 4 || R.e818 % 100 === 0) { try { await cntMais(env, 'b818_esteira'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: C6 ' + R.num + (R.e818 === 1 ? ' está REPROVADA na esteira do banco (' + [x818.s, x818.a].filter(Boolean).join(' · ') + ') e o New Corban ainda diz \"' + nc818 + '\" → nada vai ao cliente; leio o New Corban de novo em 10 min (B818)' : ' segue REPROVADA na esteira do banco (' + [x818.s, x818.a].filter(Boolean).join(' · ') + ') e o New Corban diz \"' + nc818 + '\" há mais de 30 min → não consegui confirmar a reprovação; a régua deste cliente está esperando, sem mandar nada (B818)')); } await grava(); continue; } if (R.e818) delete R.e818; }   /* B818 */"],
 # 6. fila do WhatsApp Web: identificador com a marca do texto
 ["if (await vidWa(env, 'RPT_' + R.id + '_' + (+R.passo || 0) + '_' + diaCnt(ag), R.fone, R.nm || '', tx, Date.now())) {",
  "if (await vidWa(env, 'RPT_' + R.id + '_' + (+R.passo || 0) + '_' + diaCnt(ag) + (b818 ? '_' + h818(tx) : ''), R.fone, R.nm || '', tx, Date.now())) {   /* B818: + marca do texto */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'const h818 =' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b818.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
