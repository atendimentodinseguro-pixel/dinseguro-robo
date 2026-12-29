# B1278: gera tools/deploy/publicar/b1278.json e aplica em nuvem/worker.js
import json
H = [
 ["async function reguaNota1005(env, R) {",
  r"""/* B1278 (engenheiro 29/12, falha 5809, final 5497): com '⛔ NUVEM/ROBÔ: nenhuma mensagem automática para ele agora' na nota do agente, a régua da portabilidade mandou 'sua portabilidade está assinada': ela só conhecia 'não mandar régua' (B1005). Agora essa frase (ou 'nada automático') na nota mais nova com ⛔, dos últimos 3 dias, SEGURA a régua, sem encerrar: olha de novo de hora em hora e segue quando uma nota mais nova com ⛔ não repetir a frase. A frase de um assunto só ('nenhuma mensagem automática do aumento') não segura. A resposta a quem escreveu COMBINADO ou SIM sai como antes. Erro de leitura = como era. B1278 = 0 desliga; contador b1278_segura */
function nada1278(tx, mesmoDia) { let tem = false, para = false; for (const ln of String(tx || '').split('\n')) { const i = ln.search(/⛔\s*(?:NUVEM|ROB[ÔO])[^:\n]{0,24}:/i); if (i < 0) continue; tem = true; for (const c of ln.slice(i).split(/;|\.\s+(?=[A-ZÀ-Ú"“])/)) { const m = /(?:nenhuma\s+mensagem\s+autom[áa]tica|nada\s+(?:de\s+)?autom[áa]tico)(?![a-zà-ú])([\s\S]*)$/i.exec(c); if (!m || (/(?:^|\s)hoje(?=[\s,.]|$)/i.test(m[1]) && !mesmoDia) || /^\s+(?:d[eoa]s?|sobre)\s+(?!nuvem|rob[ôo])/i.test(m[1])) continue; para = true; } } return tem ? (para ? 1 : -1) : 0; }
async function segura1278(env, R) { try { if (String((env && env.B1278) || '1') === '0') return 0; const ag = Date.now(), desde = ag - 3 * 864e5, T = m => Date.parse(m && m.createdAt) || 0, ids = new Set(); if (/^[0-9a-f]{24}$/.test(String(R.conv || ''))) ids.add(String(R.conv)); const o = await convDoId714(env, R.fone, ''); for (const c of (o.todas || [])) if (c && c._id && ids.size < 5) ids.add(String(c._id)); let t = 0, v = 0; for (const id of ids) for (const m of (await f2ConvZapPag(env, id, desde)) || []) { if (m.autor !== 'comentario' || T(m) <= Math.max(desde, t)) continue; const x = f2TxtMsg(m); if (/^\s*☁/.test(x) || !/AGENTE NUVEM|ENGENHEIRO \d/.test(x)) continue; const n = nada1278(x, diaCnt(T(m)) === diaCnt(ag)); if (n) { t = T(m); v = n; } } return v > 0 ? t : 0; } catch (e) { return 0; } }
async function reguaNota1005(env, R) {"""],
 ["throw new Error('B1005'); }   /* B1005: quem chamou para aqui; R.fim já está gravado */",
  "throw new Error('B1005'); }   /* B1005: quem chamou para aqui; R.fim já está gravado */ if (!/^(?:Combinado|É simples)/.test(String(tx || ''))) { const t1278 = await segura1278(env, R); if (t1278) { if (+R.seg1278 !== t1278) { R.seg1278 = t1278; try { await cntMais(env, 'b1278_segura'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: em espera pela nota do agente das ' + hm2(t1278) + ' (B1278)'); } throw new Error('B1278'); } }"],
 ["    } catch (e) { R.prox = ag + 10 * 60000; try { await grava(); } catch (x) {} } }\n  return n; }",
  "    } catch (e) { R.prox = ag + (String(e && e.message) === 'B1278' ? 60 : 10) * 60000; try { await grava(); } catch (x) {} } }\n  return n; }"]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1278' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1278.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
