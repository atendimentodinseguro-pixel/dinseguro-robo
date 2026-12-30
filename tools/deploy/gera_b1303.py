# B1303: gera tools/deploy/publicar/b1303.json e aplica em nuvem/worker.js
import json
C = r"""/* B1303 (engenheiro 30/12, falha 5837): alguém escreveu no GRUPO interno "Tarefas rápidas" pelo WhatsApp e a nuvem atendeu o grupo como cliente nos dois números web que estão nele (Atendimentos 8 e 12): apresentação, "Vi sua mensagem aqui…" e chamada do agente, e um número nosso lia a mensagem do outro. Conversa de grupo não é cliente: a nuvem não responde, não anota e não chama o agente. Grupo = marca de grupo no evento, endereço @g.us, ou número com 18 algarismos ou mais (telefone tem no máximo 15). Também segura no envio e na chamada do agente. B1303 = 0 desliga; contador b1303_grupo */
const b1303On = env => String((env && env.B1303) || '1') !== '0';
function num1303(f) { const s = String(f || ''); if (/^bm:/.test(s)) return false; const d = s.replace(/\D/g, ''); return /@g\.us\b/i.test(s) || d.length >= 18; }
function grupo1303(env, ev) { try { if (!b1303On(env) || !ev || /^bm:/.test(String(ev.sessionId || ''))) return false; const r = ev.raw_message || {}, k = r.key || {}; return [ev.group, ev.isGroup, r.isGroup, r.isGroupMsg, (ev.conversation || {}).group].some(x => x === true) || [ev.chatId, r.from, r.chatId, r.remoteJid, k.remoteJid].some(x => typeof x === 'string' && num1303(x)); } catch (e) { return false; } }
"""
H = []
a = "async function trata(env, ev) { let g9 = '';"
H.append([a, C + "async function trata(env, ev) { if (grupo1303(env, ev)) { try { await cntMais(env, 'b1303_grupo'); } catch (e) {} return; }   /* B1303 */ let g9 = '';"])
a = "async function zrEnvia(env, sid, fone, texto, p1117) {"
H.append([a, a + " if (typeof b1303On === 'function' && b1303On(env) && !/^bm:/.test(String(sid || '')) && num1303(fone)) return { ok: false, http: 0, grupo: 1 };   /* B1303 */"])
a = "async function chamaClaude(env, ag, fone, nome, conv, motivo, txt, plat, velho) {"
H.append([a, a + " if (typeof b1303On === 'function' && b1303On(env) && !/^bm:/.test(String(conv || '')) && num1303(fone)) return 'grupo do WhatsApp: agente não chamado (B1303)';   /* B1303 */"])
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1303' not in s
for a, b in H:
    # o comentário /* */ no fim do trecho fica antes do resto da mesma linha: sintaxe preservada
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1303.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
