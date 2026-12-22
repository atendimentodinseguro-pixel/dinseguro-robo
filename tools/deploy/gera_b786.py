#!/usr/bin/env python3
# Gera tools/deploy/publicar/b786.json e aplica em nuvem/worker.js
# B786 RÉGUA PRÉ-90 (Stefany 27/11 01:23 e 22/12 18:36 'os que estão perto de completar os 90 dias… 5 dias úteis antes e fazendo
# relacionamento com o cliente. Eu não estou vendo isso acontecer'): cliente com proposta APROVADA esperando o benefício completar
# os 90 dias (DDB + 91, dia útil) recebe 1 mensagem por dia útil nos 5 dias úteis antes da data (D-5 … D-1). No dia (D0) segue a
# rotina do dia da liberação (D91/B716). Canal: Zap com janela aberta; sem janela, fila do WhatsApp Web. 9h–19h, seg–sex sem feriado.
# Confere a fase no banco antes de cada envio (d91Fase): pago, cancelado, reprovado ou sem aprovação = não manda.
# Chave PRE90 = 0 desliga.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
TX = {
 5: "'Oi' + (nm ? ', ' + nm : '') + '! 😊 Aqui é da *Dinseguro*.\\n\\nPassando para te dar uma boa notícia: faltam só *5 dias úteis* para o seu benefício completar o prazo do INSS. No dia *' + dt + '* o seu empréstimo' + V + ', que já está *aprovado* ✅, fica liberado para cair na sua conta.\\n\\nEstou acompanhando tudo de perto por aqui 🤝'",
 4: "(nm ? nm + ', s' : 'S') + 'eguimos acompanhando a sua proposta *aprovada*' + V + ' 😊\\n\\nPode ficar tranquilo: você *não paga nada antes*. A primeira parcela só é descontada do benefício *depois* que o dinheiro cair na sua conta.\\n\\nFaltam *4 dias úteis* para o dia *' + dt + '* 📅'",
 3: "(nm ? nm + ', f' : 'F') + 'altam *3 dias úteis* para o dia *' + dt + '* 📅\\n\\nNesse dia vai faltar só um passo rapidinho no aplicativo *Meu INSS*, e eu faço junto com você, passo a passo, aqui pelo WhatsApp. É bem simples 😊'",
 2: "'Oi' + (nm ? ', ' + nm : '') + '! Faltam *2 dias úteis* 🙌\\n\\nPara o dia *' + dt + '* ser bem rápido, deixa separado o seu acesso do *gov.br* (CPF e senha) e confere se consegue entrar no aplicativo *Meu INSS*. Se tiver qualquer dificuldade, me chama aqui que eu te ajudo 🤝'",
 1: "(nm ? nm + ', a' : 'A') + 'manhã é o dia! 🎉 O seu benefício completa o prazo do INSS e o seu empréstimo' + V + ' já pode ser liberado.\\n\\nLogo cedo eu te chamo aqui para a gente fazer juntos o último passo no *Meu INSS*. Qual o melhor horário para você amanhã? ⏰'",
}
FN = ("/* B786 RÉGUA PRÉ-90 (Stefany 27/11 01:23 e 22/12 18:36 'perto de completar os 90 dias… 5 dias úteis antes e fazendo relacionamento com o cliente. Eu não estou vendo isso acontecer'): proposta APROVADA esperando os 90 dias → 1 mensagem por dia útil de D-5 a D-1 (D0 = rotina do dia da liberação). Zap com janela; sem janela, fila do WhatsApp Web. 9h–19h, dia útil. Confere a fase no banco (d91Fase) antes de cada envio. PRE90 = 0 desliga */\n"
      "const PRE90_TX = (n, nm, vl, dt) => { const V = vl ? ' de *R$ ' + brl2(vl) + '*' : ''; if (n === 5) return " + TX[5] + "; if (n === 4) return " + TX[4] + "; if (n === 3) return " + TX[3] + "; if (n === 2) return " + TX[2] + "; if (n === 1) return " + TX[1] + "; return ''; };\n"
      "function pre90Util(x) { const d = new Date(x); return d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && !feriadoNac(d); }\n"
      "function pre90Faltam(t, hoje) { let n = 0; for (let k = 1; k <= 20; k++) { const x = hoje + k * 864e5 + 15 * 3600000; if (x > t + 15 * 3600000) break; if (pre90Util(x)) n++; } return n; }   /* dias úteis de amanhã até a data (inclusive): 1 = amanhã é o dia */\n"
      "async function pre90Varre(env) { if (String(env.PRE90 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(); if (h < 9 || h >= 19) return 0;\n"
      "  const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kp = async (k, v, ttl) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); } catch (e) {} };\n"
      "  if (ag - (+(await kq('pre90_t')) || 0) < 30 * 60000) return 0; await kp('pre90_t', ag, 864e5);\n"
      "  const dia = diaCnt(ag), hoje = Date.parse(dia + 'T00:00:00-03:00'); if (!pre90Util(hoje + 15 * 3600000)) return 0;\n"
      "  const L = []; try { let cur = '', pg = 0; do { const q = cur ? '?per_page=200&cursor=' + encodeURIComponent(cur) : '?per_page=200&updated_since=' + encodeURIComponent(new Date(ag - 100 * 864e5).toISOString()); const r = await ncReq2(env, 'GET', '/proposals' + q); ((r && r.data) || []).forEach(x => { if (x && ['in_progress', 'awaiting_formalization'].includes(String(x.stage || '')) && !x.is_duplicate) L.push(x); }); cur = (r && r.meta && r.meta.next_cursor) || ''; pg++; } while (cur && pg < 8); } catch (e) { return 0; }\n"
      "  let n = 0, nDet = 0; const feito = new Set();\n"
      "  for (const p of L) { const t = d91Data(d91Ddb(p, null)); if (!t || t <= hoje) continue; const fal = pre90Faltam(t, hoje); if (fal < 1 || fal > 5) continue; const k = 'pre90_' + p.id + '_' + dia; if (await kq(k)) continue;\n"
      "    let x91 = null; try { x91 = JSON.parse((await kq('d91_' + p.id)) || 'null'); } catch (e) {} if (x91 && +x91.t && +x91.t <= hoje) { await kp(k, 'já está no dia da liberação (D91)', 3 * 864e5); continue; }\n"
      "    if (nDet >= 25) break; nDet++; let d = {}; try { const det = await ncReq2(env, 'GET', '/proposals/' + p.id); d = (det && det.data) || det || {}; } catch (e) { continue; }\n"
      "    const fa = await d91Fase(env, p.id, d); if (!fa || !fa.ok) { await kp(k, 'fase: ' + String((fa && fa.m) || '?').slice(0, 80), 864e5); continue; }\n"
      "    let fone = (x91 && x91.fone) || ''; if (!fone) { const ph = ((d.customer || {}).phones || [])[0]; const tel = ph ? '55' + String(ph.area_code || '') + String(ph.number || '') : ''; if (/^55\\d{10,11}$/.test(tel)) fone = f13(tel); } if (!fone) { await kp(k, 'sem telefone', 3 * 864e5); continue; }\n"
      "    if (feito.has(fone) || await kq('pre90f_' + fone + '_' + dia)) { await kp(k, 'já falei com este telefone hoje', 3 * 864e5); continue; } if (await naoMexe(env, fone)) { await kp(k, 'não mexer', 3 * 864e5); continue; }\n"
      "    const n0 = String(((d.customer || p.customer) || {}).name || '').trim().split(/\\s+/)[0] || ''; const nm = n0.length >= 3 ? n0[0] + n0.slice(1).toLowerCase() : ''; const vl = +(((d.proposal || p.proposal) || {}).released_amount || 0); const dD = new Date(t + 15 * 3600000); const dt = String(dD.getUTCDate()).padStart(2, '0') + '/' + String(dD.getUTCMonth() + 1).padStart(2, '0');\n"
      "    const tx = PRE90_TX(fal, nm, vl, dt); if (!tx) continue;\n"
      "    let c = null, tCli = 0, tNos = 0; try { c = await nvConv(env, fone); if (c && c._id) { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); const M = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved); tCli = Math.max(0, ...M.filter(m => m.autor === 'usuario').map(m => Date.parse(m.createdAt) || 0)); tNos = Math.max(0, ...M.filter(m => !['usuario', 'comentario', 'system'].includes(m.autor)).map(m => Date.parse(m.createdAt) || 0)); } } catch (e) {}\n"
      "    if (ag - tNos < 4 * 3600000 && h < 17) continue;   /* alguém da Dinseguro falou com o cliente há menos de 4 h → tenta mais tarde (depois das 17h manda assim mesmo, para não perder o dia) */\n"
      "    let ok = false, via = ''; if (c && c._id && !c.isFechado && tCli && ag - tCli < 23 * 3600000) { const r = await zrEnvia(env, zrSidDe(c), fone, tx); ok = !!(r && r.ok); via = 'Zap'; } else { ok = await vidWa(env, 'PRE90_' + p.id + '_' + dia, fone, nm, tx, ag); via = 'fila do WhatsApp Web'; }\n"
      "    if (ok) { await kp(k, 'enviado (' + via + ', D-' + fal + ')', 3 * 864e5); await kp('pre90f_' + fone + '_' + dia, '1', 2 * 864e5); feito.add(fone); n++; try { await cntMais(env, via === 'Zap' ? 'b786_zap' : 'b786_wa'); } catch (e) {} }\n"
      "    await log(env, 'f2', fone.slice(-4) + ' B786 RÉGUA PRÉ-90: proposta ' + p.id + ' aprovada, faltam ' + fal + ' dia(s) útil(eis) para ' + dt + ' → mensagem do D-' + fal + ' ' + (ok ? 'pelo ' + via : 'NÃO saiu (' + via + ')')); }\n"
      "  return n; }\n")
T = [
 ["async function dia91Vigia(env) {", FN + "async function dia91Vigia(env) {"],
 ["try { await dia91Vigia(env); } catch (e) {}", "try { await dia91Vigia(env); } catch (e) {} try { await pre90Varre(env); } catch (e) {}"],
]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b786.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'pre90Varre' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
