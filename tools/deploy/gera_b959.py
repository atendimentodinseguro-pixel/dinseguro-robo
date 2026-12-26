#!/usr/bin/env python3
# Gera tools/deploy/hunks-b959.json (ou publicar/b959.json com --publicar) e aplica em nuvem/worker.js
# B959 — RETORNO COMBINADO: A NUVEM CHAMA O AGENTE NA HORA CERTA
#
# De onde veio: 25/12/2026. Os agentes combinam dia e hora com o cliente e escrevem "RETORNO COMBINADO: 26/12 de manhã" na nota, mas ninguém lia: o
# robô antigo tinha isso (dinsRetorno), a nuvem não. O retorno só acontecia se alguma outra rotina chamasse o agente naquele dia. Às 22:45 o agente
# do aumento de um cliente pediu ao engenheiro: "falta chamar o agente em 26/12, a partir das 8h, para mandar o link novo".
#
# O que faz: a nuvem lê na nota do agente "RETORNO COMBINADO: <dia> <hora>" (ou RETORNO MARCADO), guarda, e na hora chama o agente com o que foi
# combinado. Entende: 26/12 às 10h · 26/12 14:30 · amanhã às 9h · hoje 16h30 · segunda às 10h · sábado, 26/12, de manhã (9h) · à tarde (14h) ·
# à noite (18:30). Vale o retorno da nota mais nova. Conversa encerrada: rota /ag/ret. Ligação marcada para a Stefany não entra (é da lista dela).
# Cliente com 00 K ou na lista de não mexer: não chama. Só entre 7h e 22h. Nenhuma mensagem sai sozinha para o cliente. Chave B959 = 0 desliga.
# Contadores: b959_marca, b959_chama, b959_nao (não entendi o horário).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B959 RETORNO COMBINADO (25/12/2026): o agente combinava dia e hora com o cliente, escrevia 'RETORNO COMBINADO: 26/12 de manhã' na nota e ninguém lia. Agora a nuvem guarda e chama o agente na hora. Nada sai sozinho para o cliente. B959 = 0 desliga */
const b959On = env => String((env && env.B959) || '1') !== '0', RET959 = /\bRETORNO\s+(?:COMBINADO|MARCADO)\b[\s:—–-]*([^\n]{3,260})/g, DIA959 = ['DOMINGO', 'SEGUNDA', 'TERCA', 'QUARTA', 'QUINTA', 'SEXTA', 'SABADO'];
/* 'sábado, 26/12, de manhã' · 'amanhã às 9h' · 'hoje 15:30' → hora exata; 0 = não entendi */
function quando959(s, ag) { let t = ' ' + sa936(s).replace(/\s+/g, ' ') + ' '; const hoje = Date.parse(diaCnt(ag) + 'T03:00:00Z'), D = 864e5, H = 3600000; let d = 0, sem = 0; const m = /(?:^|[^\d/])(\d{1,2})\/(\d{1,2})(?:\/(\d{4}))?(?![\d/])/.exec(t);
  if (m) { if (+m[2] < 1 || +m[2] > 12 || +m[1] < 1 || +m[1] > 31) return 0; const a = +m[3] || new Date(ag - 3 * H).getUTCFullYear(); d = Date.UTC(a, +m[2] - 1, +m[1], 3); if (!m[3] && d < hoje - 200 * D) d = Date.UTC(a + 1, +m[2] - 1, +m[1], 3); t = t.replace(m[0], ' '); }
  else if (/\bDEPOIS DE AMANHA\b/.test(t)) d = hoje + 2 * D; else if (/\bAMANHA\b/.test(t)) d = hoje + D; else if (/\bHOJE\b/.test(t)) d = hoje; else { const w = new RegExp('\\b(' + DIA959.join('|') + ')\\b').exec(t); if (w) { d = hoje + ((DIA959.indexOf(w[1]) - new Date(hoje + 9 * H).getUTCDay() + 7) % 7) * D; sem = 1; } }
  let h = -1, mi = 0; const z = /(?:^|[^\d])(\d{1,2})\s*(?:H(?:ORAS?|S)?\b\s*|:(?=\d\d)|H(?=\d\d))(\d{2})?(?!\d)/.exec(t); if (z) { h = +z[1]; mi = +(z[2] || 0); } else if (/\bMEIO[- ]DIA\b/.test(t)) h = 12; else if (/\bFIM D[AE] TARDE\b/.test(t)) h = 17; else if (/\bNOITE\b/.test(t)) { h = 18; mi = 30; } else if (/\bTARDE\b/.test(t)) h = 14; else if (/\bMANHA\b|\bCEDO\b/.test(t.replace(/\bAMANHA\b/g, ' '))) h = 9;
  if (!d && h < 0) return 0; if (h < 0) { if (d <= hoje) return 0; h = 9; } if (h < 7 || h > 21 || mi > 59) return 0; if (!d) d = hoje; let q = d + h * H + mi * 60000; if (sem && q < ag - 10 * 60000) q += 7 * D; return q >= ag - 10 * 60000 && q <= ag + 20 * D ? q : 0; }
const ate959 = t => dm936(t) + ' às ' + hm2(t);
/* guarda o retorno; { ok: 0, motivo } = não marcou */
async function ret959Poe(env, o) { const ag = Date.now(), f = f13((o && o.fone) || ''); if (!b959On(env)) return { ok: 0, motivo: 'retorno marcado está desligado (B959 = 0)' }; if (!/^55\d{10,11}$/.test(f)) return { ok: 0, motivo: 'telefone inválido' }; if (!env.DB || !(await d1x1438(env))) return { ok: 0, motivo: 'a nuvem está sem o banco de dados agora: peça de novo em alguns minutos' }; const k = 'ret959:' + f.slice(-8); let A = null; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); A = JSON.parse((r && r.v) || 'null'); } catch (e) {} if (o.ver) return A && A.st === 'espera' ? { ok: 1, marcado: ate959(+A.t), para: A.m } : { ok: 1, marcado: 'nenhum retorno marcado' };
  const id = String(o.id || ''), tn = +o.tn || ag; if (A && ((id && A.id === id) || +A.tn > tn)) return { ok: 1, ja: 1 }; const t = quando959(o.quando, ag); if (!t) { if (id) await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(Object.assign({}, A || { fone: f, st: 'nao' }, { id, tn })), Math.max(ag + 2 * 864e5, (A && +A.t) || 0) + 2 * 864e5).run(); try { await cntMais(env, 'b959_nao'); } catch (e) {} await log(env, 'f2', f.slice(-4) + ' B959: não entendi o horário do retorno: "' + um936(o.quando).slice(0, 60) + '"'); return { ok: 0, motivo: 'não entendi o dia e a hora: escreva como 26/12 às 10h (entre 7h e 21h, até 20 dias)' }; }
  if (A && A.st === 'feito' && Math.abs(+A.t - t) < 30 * 60000) return { ok: 1, ja: 1 }; const R = { fone: f, conv: /^[0-9a-f]{24}$/.test(String(o.conv || '')) ? String(o.conv) : (A && A.conv) || '', nome: String(o.nome || (A && A.nome) || '').slice(0, 60), t, tn, id, m: corta936(um936(o.motivo), 170), st: 'espera' }; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(R), t + 3 * 864e5).run(); try { await cntMais(env, 'b959_marca'); } catch (e) {} await log(env, 'f2', f.slice(-4) + ' B959: retorno marcado para ' + ate959(t) + ': ' + (R.m || 'sem motivo').slice(0, 80)); return { ok: 1, quando: 'a nuvem chama o agente em ' + ate959(t) }; }
/* a nota mais nova do agente com RETORNO COMBINADO (até 3 h) */
async function ret959Le(env, fone, conv, ms, ag) { if (!b959On(env) || !env.DB) return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && ag - T(m) < 3 * 3600000).sort((a, b) => T(b) - T(a)); for (const m of L) { const tx = f2TxtMsg(m); if (!/AGENTE NUVEM/.test(tx) || /^\s*(?:☁|🛠)/u.test(tx)) continue; const Z = [...tx.matchAll(RET959)].map(z => { const q0 = z[1].split(/\.(?:\s|$)|;|\s[—–·]\s|\(/)[0], q = /\d|AMANHA|HOJE|SEGUNDA|TERCA|QUARTA|QUINTA|SEXTA|SABADO|DOMINGO/.test(sa936(q0)) ? q0 : z[1].slice(0, 70); return { q, m: q === q0 ? z[1].slice(q.length) : z[1] }; }); if (!Z.length) continue; const z = Z.find(y => quando959(y.q, ag)) || Z[0];   /* só em maiúsculas, com ou sem dois-pontos: 'RETORNO COMBINADO 26/12 10:00 (mantido): …' */ if (/STEFANY\s*:\s*PENDENTE[^\n]{0,220}\b(?:LIGAR|LIGUE|TELEFONAR)\b/i.test(tx)) return 0;   /* ligação dela: está na lista dela */ const r = await ret959Poe(env, { fone, conv, quando: z.q, motivo: z.m.replace(/^[\s.;:·—–()-]+/, ''), id: String(m._id || T(m)), tn: T(m) }); return r && r.ok && !r.ja ? 1 : 0; } return 0; }
/* a cada minuto: chegou a hora → chama o agente, uma vez */
async function ret959Varre(env) { if (!b959On(env) || !env.DB) return 0; const ag = Date.now(), h = horaBR(); if (h < 7 || h >= 22) return 0; const r = await env.DB.prepare("SELECT k, v FROM kv WHERE k >= 'ret959:' AND k < 'ret959;' AND exp > ?1 AND v LIKE '%\"st\":\"espera\"%' LIMIT 80").bind(ag).all(); let n = 0; for (const x of (r && r.results) || []) { let o = null; try { o = JSON.parse(x.v); } catch (e) { continue; } if (!o || !(+o.t <= ag) || n >= 3) continue;
    const w = await env.DB.prepare('UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3').bind(x.k, JSON.stringify(Object.assign({}, o, { st: 'feito', tF: ag })), x.v).run(); if (!(w && w.meta && +w.meta.changes === 1)) continue; const f4 = String(o.fone).slice(-4); if ((await naoMexe(env, o.fone)) || (String(env.B773 || '1') !== '0' && (await cancel773(env, o.fone)))) { await log(env, 'f2', f4 + ' B959: hora do retorno, mas o cliente quer cancelar ou está na lista de não mexer → não chamo'); continue; }
    let cv = String(o.conv || ''), ab = 0; try { const c = await nvConv(env, o.fone); if (c && c._id) { cv = String(c._id); ab = !c.isFechado; } } catch (e) {} n++; try { await cntMais(env, 'b959_chama'); } catch (e) {} await log(env, 'f2', f4 + ' B959: hora do retorno combinado (' + ate959(+o.t) + ') → chamo o agente'); try { await chamaClaude(env, ag, String(o.fone), o.nome || '', cv, 'TAREFA DA NUVEM — RETORNO COMBINADO COM O CLIENTE PARA AGORA (B959), ' + ate959(+o.t) + (o.m ? ': ' + o.m : '') + '. Leia a sua nota de ' + ate959(+o.tn) + ' e faça agora o que ficou combinado' + (ab ? '' : '. Conversa encerrada: WhatsApp Web pela rota /ag/wa') + '. Não cabe mais: nota dizendo por quê', ''); } catch (e) {} } return n; }
"""

A_ROTA = "if (url.pathname === '/ag/wa') {"
T = [
  ["/* NUVEM ↔ ROBÔ (Stefany 03/12 01:50 'nuvem robô também')", BLOCO + "/* NUVEM ↔ ROBÔ (Stefany 03/12 01:50 'nuvem robô também')"],
  ["  try { await agMudoConfere(env, ag, vivo9, mudos9); }", "  try { n += (await ret959Varre(env)) || 0; } catch (e) {}   /* B959 */\n  try { await agMudoConfere(env, ag, vivo9, mudos9); }"],
  ["try { await recado952(env, String(r.fone), g9.j.messages || [], ag); } catch (e952) {}", "try { await recado952(env, String(r.fone), g9.j.messages || [], ag); } catch (e952) {} try { await ret959Le(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e959) {}   /* B959 */"],
  ["|| /B659|B952/.test(String(motivo || ''))) return R;", "|| /B659|B952|B959/.test(String(motivo || ''))) return R;"],
  [A_ROTA, "if (url.pathname === '/ag/ret') { const k = String(env.AG_CHAVE || ''); if (k.length < 16 || req.method !== 'POST' || String(req.headers.get('authorization') || '') !== 'Bearer ' + k) return new Response('não encontrado', { status: 404 }); let b = {}; try { b = await req.json(); } catch (e) {} try { return json(await ret959Poe(env, { fone: b.fone, nome: b.nome, quando: b.quando, motivo: b.motivo, ver: b.ver })); } catch (e) { return json({ ok: 0, motivo: 'erro ' + String((e && e.message) || e).slice(0, 80) }); } }   /* B959: retorno marcado com a conversa encerrada */ " + A_ROTA],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'ret959Poe' not in s, 'o worker já tem a B959 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b959.json' if '--publicar' in sys.argv else 'hunks-b959.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
