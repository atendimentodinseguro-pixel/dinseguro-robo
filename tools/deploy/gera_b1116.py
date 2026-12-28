#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1116.json (ou publicar/b1116.json com --publicar) e aplica em nuvem/worker.js
# B1116 — A CONTAGEM DOS 90 DIAS SEGUE O ARQUIVO DO AVISO DE PRAZO DA STEFANY
#
# De onde veio: 28/12/2026 08:14, "Os outros dois da contagem de 90 dias e as etiquetas com trava, beleza". O arquivo é o
# claude/AVISO-PRAZO-RECEBIMENTO-PROMPT-MESTRE.md (projeto da conta 2). A régua dos 5 dias úteis (B786) já rodava, mas:
#  - jogava fora toda proposta que o New Corban marca como repetida, inclusive a assinada (2 das 7 assinadas da semana de 11/01);
#  - cliente com 2 propostas recebia o valor de uma só, e a outra sumia sem ninguém saber;
#  - usava o 1º telefone do cadastro, não conferia fixo nem número errado, e não avisava ninguém;
#  - contava 31/12, Carnaval e Corpus Christi como dia de banco.
#
# O que faz:
#  (a) uma mensagem por telefone, com a SOMA das propostas diferentes que completam o prazo na janela; datas diferentes → a mais recente. A mesma
#      proposta digitada duas vezes conta uma vez, e a trocada por outra de parcela menor não conta (mesma regra da B762);
#  (b) telefone conferido (13 dígitos): o digitado na proposta primeiro, depois o confirmado, depois o do aviso de aprovado. Sem telefone, fixo, número
#      errado, mais de um sem confirmação, ou o mesmo telefone em dois CPFs → não manda e vai para a lista da Stefany; telefone acertado → sai da lista;
#  (c) dia sem banco (31/12, Carnaval, Corpus Christi) não conta e a data passa para o próximo dia útil, também no "chegou o dia";
#  (d) às 19h, resumo do dia para ela: quem foi avisado (saiu mesmo ou não) e quantas propostas ficaram de fora e por quê. Nada some.
# Os textos ao cliente são os de sempre (PRE90_TX). Pedido de cancelamento NÃO segura a contagem (Stefany 28/12 08:14).
# Chave B1116 = 0 volta ao que era. Contadores b1116_soma, b1116_fone, b1116_dois, b1116_rep, b1116_resumo.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

NOVO = r"""/* B1116 CONTAGEM DOS 90 DIAS PELO ARQUIVO DO AVISO DE PRAZO (Stefany 28/12/2026 08:14 "Os outros dois da contagem de 90 dias e as etiquetas com trava, beleza"): uma mensagem por telefone com a soma das propostas diferentes da janela (data mais recente); proposta que o New Corban marca como repetida não some mais da contagem (a assinada pode estar marcada); telefone conferido, e o que não serve vai para a lista dela; 31/12, Carnaval e Corpus Christi não contam como dia de banco; resumo às 19h com quem recebeu e por que as outras ficaram. Os textos são os de sempre. B1116 = 0 desliga; contadores b1116_* */
const b1116On = env => String((env && env.B1116) || '1') !== '0', b1116Ja = () => b1116On((typeof ENV892 === 'undefined' ? null : ENV892) || {});
const semBanco1116 = d => b1116Ja() ? rptFer(d) || (d.getUTCMonth() === 11 && d.getUTCDate() === 31) : feriadoNac(d);
const cel1116 = s => { let x = so2(s); if (x.length > 11 && x.startsWith('55')) x = x.slice(2); if (!x) return { m: 'sem telefone na proposta' }; if (x.length === 10 && /^\d\d[2-5]/.test(x)) return { m: 'o telefone é fixo' }; if (x.length === 10) x = x.slice(0, 2) + '9' + x.slice(2); return /^[1-9][1-9]9\d{8}$/.test(x) ? { f: '55' + x } : { m: 'o número do telefone está errado' }; };
async function fone1116(kq, d, guardado) { const C = (d && d.customer) || {}, ph = (C.phones || [])[0], a = C.foneAmb ? { m: 'o cadastro tem mais de um telefone e nenhum confirmado' } : cel1116(ph ? so2(ph.area_code) + so2(ph.number) : ''); if (C.foneProp && a.f) return a; const c = cel1116(await kq('atfone_' + so2(C.cpf).padStart(11, '0'))); if (c.f) return c; const g = cel1116(guardado); return g.f ? g : a; }   /* o digitado na proposta → o confirmado (TELEFONE CERTO) → o do aviso de aprovado → o do cadastro */
const cr1116 = p => Date.parse(String(((p && p.dates) || {}).created_at || '').replace(' ', 'T') + '-03:00') || 0, pa1116 = p => +(((p && p.proposal) || {}).installment_amount) || 0, vl1116 = p => +(((p && p.proposal) || {}).released_amount) || 0, cp1116 = p => { const c = so2(((p && p.customer) || {}).cpf); return c ? c.padStart(11, '0') : ''; }, be1116 = p => so2(((p && p.benefit) || {}).registration_number).replace(/^0+/, '');
function trocada1116(p, L) { const q = p.proposal || {}, b = (q.bank || {}).id, t = (q.product || {}).id, a = pa1116(p), c = cr1116(p); return !!(b && t && a > 0 && c) && L.some(x => { const y = (x && x.proposal) || {}; if (!x || x.id === p.id || cp1116(x) !== cp1116(p) || (y.bank || {}).id !== b || (y.product || {}).id !== t) return false; const d = cr1116(x) - c, z = pa1116(x); return d >= 600000 && d <= 3 * 864e5 && z > 0 && z < a - 0.01; }); }   /* a errada, já trocada por outra de parcela menor (B762) */
const FORA1116 = { fase: 'sem assinatura ou sem a aprovação do banco', fim: 'já andaram no banco (pagas, em anuência ou canceladas)', extr: 'com o benefício bloqueado pelo próprio cliente', d91: 'já no dia da liberação', fone: 'com telefone para conferir (está na sua lista)', dois: 'com o mesmo telefone em dois CPFs (está na sua lista)', mexer: 'na lista de não mexer', rep: 'repetidas ou trocadas por outra (contei uma vez só)', hoje: 'de cliente que já tinha recebido hoje', espera: 'com atendimento em andamento o dia todo', envio: 'com mensagem que não saiu', ler: 'que não consegui ler no New Corban' };
async function lista1116(env, ag, x, m) { const p = x.p, C = p.customer || {}, num = String((p.bank_reference || {}).proposal_number || ''), bn = String((((p.proposal || {}).bank) || {}).name || '').replace(/^Banco\s+/i, ''); try { if (on936(env) && (await db936(env))) return await poe936(env, { k: 'mao|fone90|' + cp1116(p), tipo: 'mao', org: 'fone90', ja: 0, nome: nome936(C.name), fone: '', f4: '', cpf: cp1116(p), banco: bn, num, nid: String(p.id), fase: '', tx: ('contagem dos 90 dias parada, ' + m + '. Qual é o WhatsApp certo?').slice(0, 260), det: ('Completa o prazo em ' + x.dt + '. ' + m).slice(0, 400) }, ag); await avisaNtfy(env, 'QUAL É O WHATSAPP DO CLIENTE?', String(C.name || '') + ' · CPF ' + cp1116(p) + ' · ' + bn + ' nº ' + num + ': contagem dos 90 dias parada, ' + m); } catch (e) {} return 0; }
const tira1116 = async (env, ag, cpf) => { try { if (on936(env) && (await db936(env))) await env.DB.prepare("UPDATE pst SET fim = ?2, mot = 'telefone certo na contagem' WHERE k = ?1 AND fim = 0").bind('mao|fone90|' + cpf, ag).run(); } catch (e) {} };
async function pre90Grupo1116(env, kq, kp, ag, h, dia, hoje, L) { let R = null; try { R = JSON.parse((await kq('b1116_' + dia)) || 'null'); } catch (e) {} if (!R || !R.P) R = { P: {}, M: [] }; const dm = t => { const d = new Date(t + 15 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); }; const nota = (p, s, t) => { R.P[p.id] = s; return kp('pre90_' + p.id + '_' + dia, t, 3 * 864e5); };
  const J = []; for (const p of L) { const t = d91Data(d91Ddb(p, null)); if (!t || t <= hoje) continue; const fal = pre90Faltam(t, hoje); if (fal >= 1 && fal <= 5) J.push({ p, t, dt: dm(t) }); } J.sort((a, b) => (a.p.stage === 'in_progress' ? 0 : 1) - (b.p.stage === 'in_progress' ? 0 : 1) || (cp1116(a.p) < cp1116(b.p) ? -1 : 1));
  let n = 0, nDet = 0; const G = new Map(); for (const x of J) { const p = x.p, s0 = R.P[p.id]; if (s0 && !/^(espera|ler|envio|fone|dois)$/.test(s0)) continue; const j = await kq('pre90_' + p.id + '_' + dia); if (!s0 && j) { R.P[p.id] = /^enviado/.test(j) ? 'msg' : /^fase/.test(j) ? 'fase' : /liberação/.test(j) ? 'd91' : 'hoje'; continue; }   /* já tratada hoje antes desta regra */
    if (nDet >= 40) { R.P[p.id] = 'ler'; continue; } let x91 = null; try { x91 = JSON.parse((await kq('d91_' + p.id)) || 'null'); } catch (e) {} if (x91 && +x91.t && +x91.t <= hoje) { await nota(p, 'd91', 'já está no dia da liberação (D91)'); continue; }
    nDet++; let d = {}, fa = null; try { const det = await ncReq2(env, 'GET', '/proposals/' + p.id); d = (det && det.data) || det || {}; fa = await d91Fase(env, p.id, d); } catch (e) { R.P[p.id] = 'ler'; continue; } if (!fa || !fa.ok) { await nota(p, fa && fa.fim ? 'fim' : fa && fa.extr ? 'extr' : 'fase', 'fase: ' + String((fa && fa.m) || '?').slice(0, 80)); continue; }
    const f = await fone1116(kq, d, x91 && x91.fone); if (!f.f) { R.P[p.id] = 'fone'; await kp('pre90_' + p.id + '_' + dia, 'telefone: ' + f.m, 3 * 864e5); if (s0 !== 'fone') { await lista1116(env, ag, x, f.m); try { await cntMais(env, 'b1116_fone'); } catch (e) {} } continue; }
    if (await naoMexe(env, f.f)) { await nota(p, 'mexer', 'não mexer'); continue; } if (!G.has(f.f)) G.set(f.f, []); G.get(f.f).push(x); }
  const falta = new Set(J.filter(x => R.P[x.p.id] === 'ler').map(x => cp1116(x.p)));   /* proposta do mesmo cliente ainda não lida: espera a próxima volta para não mandar a soma pela metade */
  for (const [fone, X] of G) { const C = [...new Set(X.map(x => cp1116(x.p)).filter(Boolean))]; let Q = [X]; if (C.length > 1) { let certos = 0; for (const c of C) if (cel1116(await kq('atfone_' + c)).f === fone) certos++; if (certos < C.length) { for (const x of X) { if (R.P[x.p.id] !== 'dois') { await lista1116(env, ag, x, 'o telefone (' + fone.slice(2, 4) + ') ' + fone.slice(4, 9) + '-' + fone.slice(9) + ' está em ' + C.length + ' CPFs'); try { await cntMais(env, 'b1116_dois'); } catch (e) {} } R.P[x.p.id] = 'dois'; await kp('pre90_' + x.p.id + '_' + dia, 'mesmo telefone em ' + C.length + ' CPFs', 3 * 864e5); } continue; } Q = C.map(c => X.filter(x => cp1116(x.p) === c)); }   /* marido e mulher no mesmo telefone: só depois de confirmado para os dois */
    for (const g of Q) { const c1 = cp1116(g[0].p), kf = 'pre90f_' + fone + '_' + dia + (Q.length > 1 ? '_' + c1.slice(-4) : ''); await tira1116(env, ag, c1); if (await kq(kf)) { for (const x of g) await nota(x.p, 'hoje', 'já falei com este telefone hoje'); continue; } if (falta.has(c1) && h < 17) { for (const x of g) R.P[x.p.id] = 'espera'; continue; }
      const S = []; for (const x of [...g].sort((a, b) => cr1116(b.p) - cr1116(a.p))) { if (trocada1116(x.p, L) || S.some(y => be1116(y.p) === be1116(x.p) && Math.abs(pa1116(y.p) - pa1116(x.p)) < 0.02)) { await nota(x.p, 'rep', 'repetida ou trocada por outra: não soma'); try { await cntMais(env, 'b1116_rep'); } catch (e) {} } else S.push(x); } if (!S.length) continue;
      const t = Math.max(...S.map(x => x.t)), fal = pre90Faltam(t, hoje), vl = Math.round(S.reduce((s, x) => s + vl1116(x.p), 0) * 100) / 100, dt = dm(t), id = S[0].p.id, n0 = String((S[0].p.customer || {}).name || '').trim().split(/\s+/)[0] || '', nm = n0.length >= 3 ? n0[0].toUpperCase() + n0.slice(1).toLowerCase() : ''; let tx = PRE90_TX(fal, nm, vl, dt); if (fal === 1 && t - hoje > 864e5 && String(env.B877 || '1') !== '0') tx = PRE90_TX1(nm, vl, dt, new Date(t + 15 * 3600000).getUTCDay()) || tx; if (!tx) continue;
      let c = null, tCli = 0, tNos = 0; try { c = await nvConv(env, fone); if (c && c._id) { const m = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'), M = ((m && m.j && m.j.messages) || []).filter(y => y && !y.isRemoved); tCli = Math.max(0, ...M.filter(y => y.autor === 'usuario').map(y => Date.parse(y.createdAt) || 0)); tNos = Math.max(0, ...M.filter(y => !['usuario', 'comentario', 'system'].includes(y.autor)).map(y => Date.parse(y.createdAt) || 0)); } } catch (e) {}
      if (ag - tNos < 4 * 3600000 && h < 17) { for (const x of S) R.P[x.p.id] = 'espera'; continue; }   /* alguém falou com ele há menos de 4 h → tenta mais tarde; depois das 17h manda assim mesmo */
      const cod = 'PRE90_' + id + '_' + dia; let ok = false, via = ''; if (c && c._id && !c.isFechado && tCli && ag - tCli < 23 * 3600000) { const r = await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, cod, fone, nm, tx, ag); via = 'fila do WhatsApp Web'; }
      if (ok) { await kp(kf, '1', 2 * 864e5); for (const x of S) await nota(x.p, 'msg', 'enviado (' + via + ', D-' + fal + (S.length > 1 ? ', soma de ' + S.length + ' propostas' : '') + ')'); R.M.push({ h: cod, fone, nm: nome936((S[0].p.customer || {}).name) || nm, fal, dt, vl, k: S.length, z: via === 'Zap' ? 1 : 0, t: ag }); n++; try { await cntMais(env, via === 'Zap' ? 'b786_zap' : 'b786_wa'); if (S.length > 1) await cntMais(env, 'b1116_soma'); } catch (e) {} } else for (const x of S) R.P[x.p.id] = 'envio';
      await log(env, 'f2', fone.slice(-4) + ' B786 RÉGUA PRÉ-90: ' + (S.length > 1 ? S.length + ' propostas somadas (' + S.map(x => x.p.id).join(', ') + ')' : 'proposta ' + id) + ', faltam ' + fal + ' dia(s) útil(eis) para ' + dt + ' → mensagem do D-' + fal + ' ' + (ok ? 'pelo ' + via : 'NÃO saiu (' + via + ')')); } }
  if (J.length) await kp('b1116_' + dia, JSON.stringify(R), 6 * 864e5); return n; }
function texto1116(R, C) { const P = Object.values(R.P || {}), M = R.M || [], E = []; if (M.length) { E.push('*Avisados hoje: ' + M.length + (M.length === 1 ? ' cliente*' : ' clientes*')); const top = M.slice(0, 7); for (const m of top) E.push('• ' + m.nm + ' ' + tel936(m.fone) + ': ' + (m.fal === 1 ? 'falta 1 dia útil' : 'faltam ' + m.fal + ' dias úteis') + ', ' + m.dt + ', R$ ' + brl2(m.vl) + (m.k > 1 ? ' (' + m.k + ' propostas)' : '') + ' ' + (m.z || C[m.h] === 1 ? '✅' : C[m.h] === 2 ? '❌ não saiu' : '⏳ na fila')); if (M.length > top.length) E.push('• e mais ' + (M.length - top.length)); } else E.push('*Avisados hoje: nenhum cliente*');
  const F = {}; for (const s of P) if (s !== 'msg') F[s] = (F[s] || 0) + 1; const t = Object.values(F).reduce((a, b) => a + b, 0); if (t) { E.push('', '*Ficaram sem aviso: ' + t + (t === 1 ? ' proposta*' : ' propostas*')); for (const [k, v] of Object.entries(F).sort((a, b) => b[1] - a[1])) E.push('• ' + v + ' ' + (FORA1116[k] || k)); } return E.join('\n').slice(0, 890); }
async function resumo1116(env) { try { const ag = Date.now(), dia = diaCnt(ag), le = async k => { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); return r ? String(r.v) : ''; }, kr = 'b1116r_' + dia; let R = null; try { R = JSON.parse((await le('b1116_' + dia)) || 'null'); } catch (e) {} if (!R || !Object.keys(R.P || {}).length || (await le(kr))) return 0;
  const C = {}; for (const m of R.M || []) if (!m.z) C[m.h] = await contou976(env, { h: m.h, fone: m.fone, t: m.t }); if (!(await avWebFila(env, 'Contagem dos 90 dias (' + dia.slice(8, 10) + '/' + dia.slice(5, 7) + ')', texto1116(R, C)))) return 0;   /* computador desligado: tenta de novo até as 21h; nunca pelo modelo pago */
  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(kr, String(ag), ag + 3 * 864e5).run(); try { await cntMais(env, 'b1116_resumo'); } catch (e) {} return 1; } catch (e) { return 0; } }
"""

T = [
  ["function d91Data(ddbTx) {", NOVO + "function d91Data(ddbTx) {"],
  ["let t = new Date(ddb + 91 * 864e5); for (let i9 = 0; i9 < 10 && (t.getUTCDay() === 6 || t.getUTCDay() === 0 || feriadoNac(t)); i9++) t = new Date(t.getTime() + 864e5); return Date.parse(",
   "let t = new Date(ddb + 91 * 864e5); for (let i9 = 0; i9 < 10 && (t.getUTCDay() === 6 || t.getUTCDay() === 0 || semBanco1116(t)); i9++) t = new Date(t.getTime() + 864e5); return Date.parse("],
  ["function pre90Util(x) { const d = new Date(x); return d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !feriadoNac(d); }",
   "function pre90Util(x) { const d = new Date(x); return d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !semBanco1116(d); }"],
  ["async function pre90Varre(env) { if (String(env.PRE90 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(); if (h < 9 || h >= 19) return 0;",
   "async function pre90Varre(env) { if (String(env.PRE90 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(); if (b1116On(env) && h >= 19 && h < 21) return await resumo1116(env); if (h < 9 || h >= 19) return 0;"],
  ["['in_progress', 'awaiting_formalization'].includes(String(x.stage || '')) && !x.is_duplicate) L.push(x);",
   "['in_progress', 'awaiting_formalization'].includes(String(x.stage || '')) && (b1116On(env) || !x.is_duplicate)) L.push(x);"],
  ["let n = 0, nDet = 0; const feito = new Set();\n  for (const p of L) { const t = d91Data(d91Ddb(p, null)); if (!t || t <= hoje) continue; const fal = pre90Faltam(t, hoje);",
   "if (b1116On(env)) return await pre90Grupo1116(env, kq, kp, ag, h, dia, hoje, L);   /* B1116 */ let n = 0, nDet = 0; const feito = new Set();\n  for (const p of L) { const t = d91Data(d91Ddb(p, null)); if (!t || t <= hoje) continue; const fal = pre90Faltam(t, hoje);"],
  ["if (/^(corban|lig|form|conta|flash)$/.test(o)) return 'ela'; if (ela1161(o, t)) return 'ela';",
   "if (/^(corban|lig|form|conta|flash|fone90)$/.test(o)) return 'ela'; if (ela1161(o, t)) return 'ela';"],
  ["case 'canc': case 'dado': case 'conta': case 'mao': return sit && sit.fim ? agora : '';",
   "case 'canc': case 'dado': case 'conta': case 'mao': case 'fone90': return sit && sit.fim ? agora : '';"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1116On' not in s, 'o worker já tem a B1116 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1116.json' if '--publicar' in sys.argv else 'hunks-b1116.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
