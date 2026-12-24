#!/usr/bin/env python3
# Gera tools/deploy/prontos/b893.json (NÃO publica: a pasta que publica é tools/deploy/publicar/) e aplica em nuvem/worker.js
# B893 (engenheiro 24/12, falhas 4037, 4041, 4042, 4043 e 4048): 'ROBO: mandar pelo WhatsApp Web a mensagem …' ia para a fila de tela, que
# ninguém executa, e voltava ao agente em 22 min sem envio. Agora entra na fila do WhatsApp Web que a própria nuvem já usa (wa_ord).
# B893 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "function waParaRobo697(W, env) {"
F = r"""/* B893 (engenheiro 24/12, falhas 4037, 4041, 4042, 4043 e 4048): o pedido 'ROBO: mandar pelo WhatsApp Web a mensagem para … : texto' não tinha executor (fila de tela) e voltava ao agente em 22 min sem envio. Agora o texto entra na fila do WhatsApp Web da nuvem (wa_ord). Só das 8h às 19h, só para o telefone da própria conversa, 1 por telefone em 12 h; etiqueta 00 K não recebe. Recusou → volta ao agente NA HORA com o motivo. B893 = 0 desliga */
function waAgLe893(cmd) { const m = String(cmd || '').match(/^ROB[OÔ]\b\s*:?\s*(?:mandar?|enviar?|envie)\b[^:]{0,20}?\bWhats\s?App\s+Web\b([^:]{0,220}):\s*(.+)$/i); if (!m) return null; const tx = m[2].trim().replace(/^["“”']+|["“”']+$/g, '').trim(); const fones = (m[1].replace(/CPF\s*:?\s*[\d.\-]+/gi, ' ').match(/\+?\d[\d ()\-]{8,18}\d/g) || []).map(x => x.replace(/\D/g, '')).filter(x => x.length >= 10 && x.length <= 13); return { tx, fones }; }
async function waAg893(env, fone, conv, P, cmd) { const q = waAgLe893(cmd); if (!q || String((env && env.B893) || '1') === '0' || !env.DB) return null; const ag = Date.now(), f9 = f13(fone), h = +hm2(ag).slice(0, 2);
  if (!/^55\d{10,11}$/.test(f9)) return { m: 'telefone inválido para o WhatsApp Web' }; if (q.fones.some(x => x.slice(-8) !== f9.slice(-8))) return { m: 'o telefone do pedido não é o desta conversa → não mandei' };
  if (q.tx.length < 10 || q.tx.length > 700) return { m: 'mensagem do WhatsApp Web vazia, curta demais ou com mais de 700 letras' }; if (/\d{3}\.?\d{3}\.?\d{3}-?\d{2}(?!\d)/.test(q.tx.replace(/https?:\/\/\S+/g, ' '))) return { m: 'a mensagem tem número de CPF ou telefone → escreva sem ele' };
  if (h < 8 || h >= 19) return { m: 'fora do horário do WhatsApp Web (8h às 19h) → peça de novo a partir das 8h' };
  try { if (await cancel773(env, fone)) return { m: 'cliente com a etiqueta 00 K (quer cancelar) → não vai mensagem pelo WhatsApp Web' }; } catch (e) {}
  let W = []; try { const rw = await env.DB.prepare("SELECT v FROM kv WHERE k = 'wa_ord'").first(); W = JSON.parse((rw && rw.v) || '[]').filter(x => x && ag - (+x.t || 0) < 12 * 3600000); } catch (e) { return { m: 'não li a fila do WhatsApp Web agora → peça de novo em 5 minutos' }; }
  const ja = W.find(x => String(x.fone || '').replace(/\D/g, '').slice(-8) === f9.slice(-8)); if (ja) return { m: 'já tem mensagem nossa para este telefone na fila do WhatsApp Web desde ' + hm2(+ja.t) + ' → não pus outra' };
  W.push({ h: 'AGWA_' + f9.slice(-8) + '_' + ag, fone: f9, nome: String((P && (P.nm || P.nome)) || ''), texto: q.tx, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('wa_ord', JSON.stringify(W.slice(-50)), ag + 864e5).run(); return { ok: 1 }; }
"""
A2 = "  if (String(env.TROCA_API || '1') !== '0' && ((mm = cmd.match(/^TROCA\\b"
N2 = r"""  { const w893 = await waAg893(env, fone, conv, P, cmd); if (w893 && !w893.ok) return await nao(w893.m); if (w893) { await log(env, 'f2', f4 + ' PEDIDO DO AGENTE: mensagem → fila do WhatsApp Web (B893)'); try { await cntMais(env, 'b893_wa'); } catch (e893) {} try { await nvNota(env, { conv, fone, fEnvio: (P && P.fEnvio) || fone, sid: P && P.sid }, 'NUVEM: a mensagem do agente entrou na FILA do WhatsApp Web (só sai com a aba do WhatsApp Web aberta no Chrome do robô; isto NÃO confirma a entrega). Não pedir de novo hoje.'); } catch (e893) {} return 1; } }   /* B893: antes da TROCA e da MARGEM, porque o texto ao cliente pode ter 'troca', 'link' ou 'documento' */
"""
T = [[A1, F + A1], [A2, N2 + A2]]
s = W.read_text(encoding='utf-8')
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:60])
    s = s.replace(v, n)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/prontos/b893.json').write_text(json.dumps(T, ensure_ascii=False), encoding='utf-8')
