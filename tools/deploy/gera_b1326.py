# B1326, B1324 e B1325 (engenheiro 30/12, falhas 5900, 5898 e 5902): aplica no repositório e gera os trechos de cada publicação. uso: python3 tools/deploy/gera_b1326.py
import json, os
R = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(R, '../../nuvem/worker.js'); s = open(W, encoding='utf8').read()
T = {
 'b1326': [[
  "/* B978 */ if (fase === 'desbloqueio' && await mfrustTem700(env, f9)) {",
  "/* B978 */ if (await outro1326(env, f9, p, ag)) { await kp(k9, 'telefone é de outra pessoa (B1326)', 864e5); continue; }   /* B1326 */ if (fase === 'desbloqueio' && await mfrustTem700(env, f9)) {"],
 [
  "function prod934(p) {",
  """/* B1326 (engenheiro 30/12, falha 5900, final 3088): o telefone do cadastro de um cliente hoje é de OUTRO cliente, e o radar cobrou o desbloqueio com o nome errado em 25, 27 e 30/12, mesmo com o aviso do agente. Agora a ordem do agente com o NOME ('⛔ NUVEM: não mandar mais a cobrança do Roque aqui') segura, neste telefone, só as propostas de quem tem esse primeiro nome, por 60 dias; a cobrança do dono do telefone segue. Com 'hoje', 'até', 'antes' ou 'enquanto' não vale. B1326 = 0 desliga; contador b1326_nome */
const nome1326 = x => String(x || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').trim().split(/\\s+/)[0].toLowerCase();
function nota1326(tx, nome) { const alvo = nome1326(nome); if (alvo.length < 3) return false; for (const ln of String(tx || '').split('\\n')) { const i = ln.search(/⛔\\s*NUVEM\\b[^:\\n]{0,24}:/i); if (i < 0) continue; for (const c of ln.slice(i).split(/;|\\.\\s+/)) { const m = /\\bn[ãa]o\\s+(?:mandar|cobrar|enviar)\\s+(?:mais\\s+)?(?:a\\s+|nenhuma\\s+)?cobran[çc]as?\\s+(?:de\\s+desbloqueio\\s+|do\\s+desbloqueio\\s+|da\\s+anu[êe]ncia\\s+)?d[oae]\\s+([A-ZÀ-Ú][A-Za-zÀ-ú]+)([\\s\\S]*)$/.exec(c); if (m && nome1326(m[1]) === alvo && !/\\bhoje\\b|\\bat[ée](?![a-zà-ú])|\\bantes\\b|\\benquanto\\b/i.test(m[2])) return true; } } return false; }
async function outro1326(env, f9, p, ag) { try { if (String((env && env.B1326) || '1') === '0' || !env.DB || !p || !p.id) return false; const k = 'nome1326:' + p.id + ':' + String(f9).slice(-8), j = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); if (j) return true; const nm = String((p.customer || {}).name || ''), T = m => Date.parse(m && m.createdAt) || 0, o = await convDoId714(env, f9, ''), vis = new Set(); for (const c of (o.todas || []).filter(x => x && x._id && !vis.has(String(x._id)) && vis.add(String(x._id))).slice(0, 4)) for (const m of (await f2ConvZapPag(env, String(c._id), ag - 5 * 864e5)) || []) { if (!m || m.isRemoved || m.autor !== 'comentario' || ag - T(m) > 5 * 864e5 || !/AGENTE NUVEM|ENGENHEIRO \\d/.test(f2TxtMsg(m)) || !nota1326(f2TxtMsg(m), nm)) continue; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(T(m)), ag + 60 * 864e5).run(); try { await cntMais(env, 'b1326_nome'); await log(env, 'f2', String(f9).slice(-4) + ' B1326: a proposta ' + String((p.bank_reference || {}).proposal_number || p.id) + ' é de outra pessoa; pela nota do agente, a cobrança dela não sai mais neste telefone'); } catch (e) {} return true; } return false; } catch (e) { return false; } }
function prod934(p) {"""]],
 'b1324': [[
  "if (!AV716_RE.test(t) && !AV716_IMG.test(t)) return ''; const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 12) return '';",
  "if (!AV716_RE.test(t) && !AV716_IMG.test(t)) return ''; const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 12) return ''; if (await ass1324(env, f, t)) return '';   /* B1324 */"],
 [
  "async function averbVeio716(env, fone, txt) {",
  """/* B1324 (engenheiro 30/12, falha 5898, final 4893): 'Tudo feito' logo depois do link de assinatura era a assinatura, e a B716 leu como 'desbloqueou'. Agora a frase que não fala em desbloqueio nem em liberar, sem foto, só conta como desbloqueio quando a nossa última mensagem sobre um dos dois assuntos foi a do desbloqueio; se foi o link de assinatura (até 24 h), não conta. Erro de leitura = como antes. B1324 = 0 desliga; contador b1324_ass */
async function ass1324(env, f, t) { try { if (String((env && env.B1324) || '1') === '0' || /desbloq|liber|averb|meu inss|protocolo|print|comprovante/i.test(t) || AV716_IMG.test(t)) return false; const c = await nvConv(env, f); if (!c || !/^[0-9a-f]{24}$/i.test(String(c._id || ''))) return false; const T = m => Date.parse(m && m.createdAt) || 0, ag = Date.now(), ms = ((await f2ConvZapPag(env, String(c._id), ag - 864e5, 2)) || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && ag - T(m) < 864e5).sort((a, b) => T(b) - T(a)); for (const m of ms) { const x = f2TxtMsg(m); if (/desbloq/i.test(x)) return false; if (FUPM_RE_LINK.test(x)) { try { await cntMais(env, 'b1324_ass'); } catch (e) {} return true; } } return false; } catch (e) { return false; } }
async function averbVeio716(env, fone, txt) {"""]],
 'b1325': [[
  "const F = fupmFase(ms, ag); if (['sim', 'outra'].includes(F.f) && desf971(env, ms, F.tU)) {",
  "const F = fupmFase(ms, ag); if (['sim', 'outra'].includes(F.f) && semm1325(env, ms)) { F.f = 'encerrada'; try { await cntMais(env, 'b1325_semm'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, o cliente já recebeu o sem margem e não há oferta mais nova (B1325)'); }   /* B1325 */ if (['sim', 'outra'].includes(F.f) && desf971(env, ms, F.tU)) {"],
 [
  "function fupmFase(ms, ag) {",
  """/* B1325 (engenheiro 30/12, falha 5902, final 8524): o cliente recebeu 'não há margem disponível' e no dia seguinte a nuvem perguntou se ele ainda queria a simulação. A conferência olhava só a última linha da conversa, que era o aviso da etiqueta posta pelo robô. Agora vale a nossa última mensagem ao cliente que fala de margem ou traz valor em R$: se foi o sem margem, o caso está encerrado; valor mandado depois dele = como antes. B1325 = 0 desliga; contador b1325_semm */
function semm1325(env, ms) { try { if (String((env && env.B1325) || '1') === '0') return false; const L = (ms || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor)); for (let i = L.length - 1; i >= 0; i--) { const x = f2TxtMsg(L[i]); if (/R\\$\\s*\\*?\\s*\\d/.test(x)) return false; if (/n[ãa]o h[áa] margem dispon[íi]vel|sem margem dispon[íi]vel|margem para empr[ée]stimo novo est[áa] toda usada/i.test(x)) return true; } return false; } catch (e) { return false; } }
function fupmFase(ms, ag) {"""]]
}
for k, L in T.items():
  for v, n in L:
    assert s.count(v) == 1, (k, s.count(v), v[:80]); s = s.replace(v, n)
  json.dump(L, open(os.path.join(R, 'publicar', k + '.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1)
open(W, 'w', encoding='utf8').write(s)
