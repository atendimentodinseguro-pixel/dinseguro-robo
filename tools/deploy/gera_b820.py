#!/usr/bin/env python3
# Gera tools/deploy/publicar/b820.json e aplica em nuvem/worker.js
# B820 (Stefany 23/12 09:54: "chega várias coisas no meu WhatsApp de avisos das falhas do sistema… coisas que eu já passei,
#       que eu já ensinei… que o engenheiro pode resolver… gostaria que fosse mais ágil, mais automatizado";
#       proposta de 23/12 10:05, item 5; OK dela 10:12 "Sim tudo").
# POLÍTICA DE AVISOS PARA A STEFANY:
#  - NA HORA, como hoje: análise Corban do C6, aguardando master da FACTA, proposta paga (aviso de pago que não saiu),
#    cliente pedindo atendente / PENDENTE STEFANY, "LIGAR HOJE" (anuência vencendo) e atendimento parado (robô parado ou
#    de volta, agente mudo, New Corban sem acesso). Teste e resumo do dia também.
#  - TODO O RESTO vai para um RESUMO de hora em hora (7h às 22h), numa mensagem só: primeiro o que é para ela ver
#    (ligar, cliente sem resposta, pendência, coisa para fazer à mão), depois uma linha com a contagem do que está com o
#    engenheiro (falhas do sistema).
#  - O mesmo aviso (mesmo assunto, mesmo cliente ou proposta) aparece uma vez por resumo, com "[3x]" se repetiu, e não
#    volta a aparecer por 6 horas (AV820_REP). Antes: um documento pendente gerava mais de 20 avisos num dia.
#  - Computador desligado: o resumo espera o computador voltar (não gasta modelo pago). Os avisos NA HORA continuam
#    indo pelo modelo quando o computador está desligado, como antes.
#  - Os avisos para ela deixam de levar o rodapé "Para falar com a nossa equipe, toque no link…", que é para cliente.
#  - Documento pendente: cada proposta entra sozinha no resumo (antes ia um lote por volta, que mudava de texto toda hora).
# Tudo continua escrito no registro (log:aviso) para o engenheiro do plantão. Chave B820 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r'''/* B820 (Stefany 23/12 09:54 'chega várias coisas no meu WhatsApp de avisos das falhas do sistema… que o engenheiro pode resolver'; proposta item 5 e OK 10:12 'Sim tudo'): POLÍTICA DE AVISOS. Na hora só: análise Corban, master, pago, cliente pedindo atendente / PENDENTE STEFANY, LIGAR HOJE e atendimento parado. O resto vai num resumo de hora em hora (7h–22h), o que é para ela ver primeiro e a contagem do que está com o engenheiro; o mesmo assunto não se repete por AV820_REP horas (6). Aviso para ela sai sem o rodapé de cliente. B820 = 0 volta ao de antes. */
const AV820_JA = /AN[ÁA]LISE CORBAN|\bMASTER\b|\bPAG[OA]S?\b|PENDENTE STEFANY|LIGAR HOJE|ROB[ÔO] PARADO|ROB[ÔO] VOLTOU|AGENTE MUDO|NEW CORBAN: |^\W*TESTE|^\W*RESUMO D/i;
const AV820_GENTE = /\batendente\b|falar com (?:uma pessoa|algu[eé]m|um humano|humano|a stefany|voc[eê]s?\b)|\bhumano\b|pessoa de verdade/i;
const AV820_SEU = /LIGAR|CLIENTE SEM RESPOSTA|SEM TRATATIVA|PEND[ÊE]NCIA|JANELA FECHOU|[ÀA] M[ÃA]O|PELA TELA|WHATSAPP DO CLIENTE|DADO ERRADO|CANCELAR NO C6|TROCA COM ERRO|TROCA PARADA|RECUSADA NA CIP|RETEN[ÇC][ÃA]O|PARADA ANTES DA CIP|REPROVADA|CANCELADA|OFERTA|DESIST|IDADE —|DOIS BENEF[ÍI]CIOS|MARGEM FRUSTRADA|PROMESSA N[ÃA]O CUMPRIDA|AN[ÚU]NCIO SEM CONTATO|PEDIU TUDO|ASSINADO SEM ETIQUETA/i;
const av820Rep = env => Math.max(1, Math.min(48, +((env && env.AV820_REP) || 6))) * 3600000;
const av820Sig = (t, d) => { const T = String(t || '').replace(/\(\d+º aviso\)/gi, '').replace(/—\s*\d+\s+documentos?/i, '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 60); const n = (String(t || '') + ' ' + String(d || '')).match(/(?:QUA)?\d{7,13}/); return T + '|' + (n ? n[0].slice(-8) : String(d || '').replace(/\d+/g, '#').replace(/\s+/g, ' ').trim().toLowerCase().slice(0, 40)); };
const av820NaHora = (t, d) => AV820_JA.test(String(t || '')) || AV820_GENTE.test(String(t || '') + ' ' + String(d || ''));
async function av820Guarda(env, titulo, detalhe) { const tit = String(titulo || 'Aviso'), det = String(detalhe || ''); if (av820NaHora(tit, det) || !env.DB || !(await d1x1438(env))) { try { await cntMais(env, 'b820_ja'); } catch (e) {} return false; } const ag = Date.now(), sig = av820Sig(tit, det); let J = {}; try { const rj = await env.DB.prepare("SELECT v FROM kv WHERE k = 'av820_ja' AND exp > ?1").bind(ag).first(); J = JSON.parse((rj && rj.v) || '{}') || {}; } catch (e) { J = {}; } if (+J[sig] > ag - av820Rep(env)) { try { await cntMais(env, 'b820_rep'); } catch (e) {} await log(env, 'aviso', ('resumo (repetido: já mostrei, não mostro de novo) ' + tit).slice(0, 80)); return true; } const L = await avWebLe(env, 'av820_fila'); const x = L.find(y => y && y.sig === sig); if (x) { x.n = (+x.n || 1) + 1; x.tit = tit.slice(0, 120); x.det = det.slice(0, 400); } else L.push({ t: ag, tit: tit.slice(0, 120), det: det.slice(0, 400), sig, n: 1 }); await avWebPoe(env, 'av820_fila', L); try { await cntMais(env, 'b820_resumo'); } catch (e) {} await log(env, 'aviso', ('resumo (guardado para a hora) ' + tit).slice(0, 80)); return true; }
function av820Texto(L) { const seu = L.filter(x => AV820_SEU.test(String(x.tit || ''))).sort((a, b) => (/LIGAR/i.test(b.tit) ? 1 : 0) - (/LIGAR/i.test(a.tit) ? 1 : 0) || a.t - b.t), eng = L.filter(x => !AV820_SEU.test(String(x.tit || ''))); const P = []; if (seu.length) { P.push('👉 *Para você ver* (' + seu.length + ')'); let k820 = 0, u820 = 0; for (const x of seu) { const l = (k820 + 1) + ') ' + String(x.tit).slice(0, 60) + (x.n > 1 ? ' [' + x.n + 'x]' : '') + ' — ' + String(x.det || '').replace(/\s+/g, ' ').slice(0, 90); if (k820 >= 6 || u820 + l.length > 600) break; P.push(l); k820++; u820 += l.length + 1; } if (seu.length > k820) P.push('… e mais ' + (seu.length - k820) + ' (peça a lista ao Claude)'); } if (eng.length) { const G = {}; eng.forEach(x => { const k = String(x.tit).replace(/\(\d+º aviso\)/gi, '').replace(/[:—].*$/, '').replace(/^\W+/, '').trim().slice(0, 34) || 'aviso'; G[k] = (G[k] || 0) + 1; }); const gs = Object.keys(G).sort((a, b) => G[b] - G[a]); P.push((seu.length ? '\n' : '') + '🛠 *Com o engenheiro* (' + eng.length + '): ' + gs.slice(0, 4).map(k => k + (G[k] > 1 ? ' ' + G[k] : '')).join(' · ') + (gs.length > 4 ? ' · e outros' : '')); } return { tit: 'Resumo da hora — ' + (seu.length ? seu.length + ' para você ver' : 'nada para você fazer') + (eng.length ? ' · ' + eng.length + ' com o engenheiro' : ''), det: P.join('\n').slice(0, 880), seu: seu.length, eng: eng.length }; }
async function av820Varre(env) { try { if (String(env.B820 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(); if (h < 7 || h >= 22) return 0; const L = await avWebLe(env, 'av820_fila'); if (!L.length) return 0; const rt = await env.DB.prepare("SELECT v FROM kv WHERE k = 'av820_t'").first(); const ult = +(rt && rt.v) || 0; const cada = Math.max(15, Math.min(240, +env.AV820_MIN || 60)) * 60000; if (ag - ult < cada || ag - Math.min(...L.map(x => +x.t || ag)) < 5 * 60000) return 0; const X = av820Texto(L); if (!(await avWebFila(env, X.tit, X.det))) return 0;   /* computador desligado: o resumo espera (sem modelo pago) */ let J = {}; try { const rj = await env.DB.prepare("SELECT v FROM kv WHERE k = 'av820_ja' AND exp > ?1").bind(ag).first(); J = JSON.parse((rj && rj.v) || '{}') || {}; } catch (e) { J = {}; } for (const k of Object.keys(J)) if (!(+J[k] > ag - 2 * 86400000)) delete J[k]; L.forEach(x => { J[x.sig] = ag; }); const ks = Object.keys(J).sort((a, b) => J[b] - J[a]).slice(0, 400); const J2 = {}; ks.forEach(k => { J2[k] = J[k]; }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('av820_ja', JSON.stringify(J2), ag + 3 * 86400000).run(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('av820_t', String(ag), ag + 3 * 86400000).run(); try { const H820 = (await avWebLe(env, 'av820_hist')).concat(L.map(x => ({ t: x.t, e: ag, tit: x.tit, det: x.det, n: x.n }))).slice(-50); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('av820_hist', JSON.stringify(H820), ag + 2 * 86400000).run(); } catch (e) {}   /* a lista completa dos últimos resumos fica guardada 2 dias (kv av820_hist) */ await avWebPoe(env, 'av820_fila', []); try { await cntMais(env, 'b820_envio'); } catch (e) {} await log(env, 'aviso', ('RESUMO DA HORA enviado: ' + X.seu + ' para a Stefany ver, ' + X.eng + ' com o engenheiro').slice(0, 80)); return 1; } catch (e) { return 0; } }
'''

T = [
 # 0. a política entra no único ponto por onde todo aviso passa
 ["async function avisaNtfy(env, titulo, detalhe) { if (await avWebFila(env, titulo, detalhe)) return true; return avisaModelo(env, titulo, detalhe); }",
  FN + "async function avisaNtfy(env, titulo, detalhe) { if (String(env.B820 || '1') !== '0') { try { if (await av820Guarda(env, titulo, detalhe)) return true; } catch (e820) {} }   /* B820: o que não é 'na hora' vai para o resumo da hora */ if (await avWebFila(env, titulo, detalhe)) return true; return avisaModelo(env, titulo, detalhe); }"],
 # 1. o relógio de 1 min manda o resumo da hora
 ["ctx.waitUntil(engRelogio(env));",
  "ctx.waitUntil(engRelogio(env)); if (typeof av820Varre === 'function') ctx.waitUntil(av820Varre(env).catch(() => {}));   /* B820: resumo da hora */"],
 # 2. aviso para a Stefany sai sem o rodapé de cliente
 ["function waRodape712(h, texto, env) { if (String((env && env.WA_RODAPE) || '1') === '0') return texto;",
  "function waRodape712(h, texto, env) { if (String((env && env.WA_RODAPE) || '1') === '0') return texto; if (String((env && env.B820) || '1') !== '0' && /^AVN_/.test(String(h || ''))) return texto;   /* B820: aviso para a Stefany não leva o rodapé 'toque no link para falar com a nossa equipe' */"],
 # 3. documento pendente: cada proposta entra sozinha no resumo
 ["if (lote.length === 1 || String(env.DOC_AGRUPA || '1') === '0') { for (const [t, d] of lote) await avisaNtfy(env, t, d); return; }",
  "if (lote.length === 1 || String(env.DOC_AGRUPA || '1') === '0' || String(env.B820 || '1') !== '0') { for (const [t, d] of lote) await avisaNtfy(env, t, d); return; }   /* B820: com o resumo da hora, cada proposta entra sozinha (não repete) */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'av820Guarda' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b820.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
