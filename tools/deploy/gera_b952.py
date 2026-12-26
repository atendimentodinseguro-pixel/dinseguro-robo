#!/usr/bin/env python3
# Gera tools/deploy/hunks-b952.json (ou publicar/b952.json com --publicar) e aplica em nuvem/worker.js
# B952 — A LISTA DA STEFANY SÓ TRAZ O QUE É DELA
#
# De onde veio: Stefany 25/12/2026 19:33, ao receber a lista das 19h25 com 28 tarefas: "Muitas coisas dá para ser feito pelo próprio agente, pelo
# próprio engenheiro… mandar para mim resolver coisa de dígito, verificador obrigatório, coisa que é básica… não deveria estar chegando como um
# problema para mim, que já deveria estar sendo resolvido." Das 28, umas 20 eram do agente, do engenheiro ou já estavam resolvidas. A regra
# escrita já dizia isso (B660, 18/12) e não bastou: precisa de trava na nuvem.
#
# De quem é cada tarefa:
#   DELA: ligar para o cliente, aprovar dentro do banco (análise Corban, master), trocar a conta de proposta assinada, cliente que pede uma
#   pessoa, golpe/não reconhece/reclamação séria, crédito da flash.
#   DO AGENTE: o resto das notas "STEFANY: …" (decidir pela regra, conferir, refazer, responder), cliente sem resposta, promessa, troca com erro.
#   DO ENGENHEIRO: documento que o robô não anexou, ajuste da parcela, cancelamento no C6, troca parada antes da CIP, banco de tela.
# O que faz com o que não é dela:
#   agente     → a nuvem devolve ao agente ("TAREFA SUA, NÃO DA STEFANY: …"), até 2 vezes, com 3 horas entre uma e outra, das 8h às 21h. Não
#                resolveu 3 horas depois da 2ª → entra na lista dela em "O agente não conseguiu sozinho", com o motivo. No máximo 2 por
#                minuto e 12 por hora (B952_N), quem está esperando resposta primeiro.
#   engenheiro → vira falha para o plantão do engenheiro. Mais de 24 horas sem solução → entra na lista dela.
# O recado "ENGENHEIRO: …" que o agente escreve na nota também vira falha para o plantão (antes ficava só na conversa).
# Nada some: o fim da lista diz quantas estão com o agente e com o engenheiro, e a primeira lista diz quantas passaram para eles.
# Ligação marcada para outro dia ("LIGAR SEGUNDA, 28/12") fica em "Marcadas para depois" e entra na lista às 7h do dia.
# Nada vai a cliente. Chave B952 = 0 desliga (volta a lista com tudo). Contadores: b952_ag, b952_eng, b952_sobe, b952_rec.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B952 (Stefany 25/12/2026 19:33, ao receber 28 tarefas: 'muitas coisas dá para ser feito pelo próprio agente, pelo próprio engenheiro… coisa de dígito… coisa básica não deveria estar chegando como um problema para mim'): a lista dela só traz o que é DELA. O que é do agente volta para o agente (até 2 vezes, 3 h entre elas); o que é do engenheiro vira falha para o plantão. Não resolveram → aí sim entra na lista, em 'O agente não conseguiu sozinho'. Ligação marcada para outro dia espera o dia. O fim da lista conta o que está com cada um. B952 = 0 volta a lista com tudo */
const b952On = env => on936(env) && String((env && env.B952) || '1') !== '0';
const ELA952 = /\bLIGAR\b|\bLIGUE\b|\bLIGACAO\b|\bTELEFONAR\b|\bVIDEO ?CHAMADA\b|\bATENDENTE\b|FALAR COM (?:UMA PESSOA|ALGUEM|UM HUMANO|A STEFANY)|PESSOA DE VERDADE|\bHUMANO\b|\bMASTER\b|ANALISE CORBAN|\bGOLPE\b|\bFRAUDE\b|NAO RECONHEC|\bPROCON\b|ADVOGAD|\bJUSTICA\b|\bBACEN\b|RECLAME AQUI|RECLAMACAO|\bPOLICIA\b|BOLETIM DE OCORR/, CONTA952 = /(?:ALTERAR|TROCAR|CORRIGIR|ACERTAR|MUDAR|PASSAR) (?:A |DE |PARA A )?CONTA\b|CONTA (?:ERRADA|CERTA)/, SE952 = /^(?:QUANDO|ASSIM QUE|DEPOIS QUE|SE) (?:ELE|ELA|O CLIENTE|A CLIENTE)\b/, FALTA952 = /\b(?:QUANDO|ASSIM QUE|DEPOIS QUE|SE) (?:ELE|ELA|O CLIENTE|A CLIENTE) (?:\S+ ){0,2}(?:MANDAR|ENVIAR|PASSAR|INFORMAR|DISSER|RESPONDER|CONFIRMAR)\b/;
/* de quem é a tarefa: ela · ag · eng */
function dono952(x) { const o = String((x && x.org) || ''), t = sa936(x && x.tx), d = t + ' ' + sa936(x && x.det); if (/^(corban|lig|form|conta|flash)$/.test(o)) return 'ela'; const ag9 = x && x.fone ? 'ag' : 'eng';   /* sem telefone o agente não tem como achar o cliente */ if (/^(doc|ajuste|canc|cip|dcy)$/.test(o)) return 'eng'; if (SE952.test(t)) return ag9; if (ELA952.test(d)) return 'ela'; if (/^(nota|zj|mao)$/.test(o) && CONTA952.test(d) && /ASSINAD|APROVAD|\bPAG[AO]\b/.test(d) && !FALTA952.test(t)) return 'ela'; return ag9; }
/* ligação marcada para outro dia: 'LIGAR SEGUNDA, 28/12' · 'LIGAR amanhã (26/12)' → 7h do dia; 0 = é para agora */
function ate952(x, ag) { const m = /\bLIGAR\b((?:[\s,(–—-]+(?:SO|NO|NA|DIA|AMANHA|SEGUNDA|TERCA|QUARTA|QUINTA|SEXTA|SABADO|DOMINGO|FEIRA|DE|MANHA|TARDE|CEDO)\b)*)[\s,(–—-]*(?:(\d{1,2})\/(\d{1,2})\b)?/.exec(sa936(x && x.tx)); if (!m) return 0; const hoje = Date.parse(diaCnt(ag) + 'T03:00:00Z'); let d = 0; if (m[2]) { const a = new Date(ag - 3 * 3600000).getUTCFullYear(); d = Date.UTC(a, +m[3] - 1, +m[2], 3); if (d < hoje - 200 * 864e5) d = Date.UTC(a + 1, +m[3] - 1, +m[2], 3); } else if (/\bAMANHA\b/.test(m[1])) d = Date.parse(diaCnt(+(x && x.t0) || ag) + 'T03:00:00Z') + 864e5; return d > hoje && d - hoje <= 45 * 864e5 ? d + 7 * 3600000 : 0; }
const ch952 = x => (+x.t0 || 0) + ':' + x.k, sabe952 = async (env, ag) => { const r = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'b952%' AND exp > ?1").bind(ag).all(), M = new Map(); for (const y of (r && r.results) || []) M.set(String(y.k), +y.v || 0); return M; }, marca952 = async (env, k, ag) => { const w = await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(ag), ag + 14 * 864e5).run(); return !!(w && w.meta && +w.meta.changes); };
/* reparte as abertas; o que o agente ou o engenheiro não resolveu volta para ela como tarefa nova */
async function separa952(env, A, ag) { const M = await sabe952(env, ag), Z = { ela: [], depois: [], ag: [], eng: [], passou: 0 }, nova = async x => { x.sai = 0; await env.DB.prepare('UPDATE pst SET sai = 0 WHERE k = ?1').bind(x.k).run(); }; for (const x of A) { const c = ch952(x), d = dono952(x); if (d === 'ela') { if (/^(nota|zj|mao)$/.test(x.org) && /\bLIGAR\b/.test(sa936(x.tx))) x.tipo = 'ligar'; const at = ate952(x, ag); if (at > ag) { if (!M.has('b952d:' + c)) await marca952(env, 'b952d:' + c, ag); x.ate = at; Z.depois.push(x); continue; } if (M.has('b952d:' + c)) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('b952d:' + c).run(); await nova(x); } Z.ela.push(x); continue; }
    const t2 = M.get('b952c:2:' + c) || 0, sobe = d === 'eng' ? ag - (+x.t0 || ag) > 24 * 3600000 : t2 > 0 && ag - t2 >= 3 * 3600000; if (!sobe) { Z[d].push(x); continue; } if (!M.has('b952s:' + c) && (await marca952(env, 'b952s:' + c, ag))) { await nova(x); try { await cntMais(env, 'b952_sobe'); } catch (e) {} } x.tipo = 'socorro'; x.tx = corta936((d === 'eng' ? 'o robô e o engenheiro não resolveram em 24 h: ' : 'o agente tentou 2 vezes: ') + x.tx, 260); Z.ela.push(x); } return Z; }
const motivo952 = x => { const b = um936((x.banco ? x.banco + ' ' : '') + (x.num || '')), t = corta936(um936(x.tx).replace(/"/g, "'"), 170); return /^(nota|zj|mao)$/.test(x.org) ? 'TAREFA SUA, NÃO DA STEFANY (B952): "' + t + '". Resolva agora. Erro de cadastro, link com erro e recusa na tela: refaça sem perguntar. Dúvida de banco: tabelas. Janela fechada: WhatsApp Web. Defeito: ENGENHEIRO: …. Fez: STEFANY: RESOLVIDO' : 'PENDÊNCIA SUA, EM ABERTO (B952): ' + (b ? b + ' · ' : '') + t + '. Resolva agora ou responda ao cliente'; };
/* a cada minuto: até 2 tarefas do agente voltam para ele; a do engenheiro entra na lista de falhas do plantão, uma vez */
async function trata952(env, A, ag) { const M = await sabe952(env, ag), hh = horaBR(), pr = x => /^(resp|prom|mudo|f2|erro|recusa)$/.test(x.org) ? 0 : 1, hora = [...M].filter(([k, v]) => /^b952c:/.test(k) && v > ag - 3600000).length, max = Math.max(1, Math.min(60, +env.B952_N || 12)); let n = 0, e9 = 0; for (const x of A.slice().sort((a, b) => pr(a) - pr(b) || a.t0 - b.t0)) {   /* quem está esperando resposta vem antes; no máximo 12 devoluções por hora (B952_N) */ const c = ch952(x), d = dono952(x); if (d === 'eng') { if (e9 < 5 && !M.has('b952e:' + c) && (await marca952(env, 'b952e:' + c, ag))) { e9++; try { await cntMais(env, 'b952_eng'); } catch (e) {} await log(env, 'erro', (String(x.fone).slice(-4) + ' B952 PARA O ENGENHEIRO (PENDENTE): ' + um936(x.org + ' ' + x.banco + ' ' + x.num) + ' — ' + x.tx).slice(0, 300)); } continue; }
    if (d !== 'ag' || !x.fone || n >= 2 || hora + n >= max || hh < 8 || hh >= 21) continue; const t1 = M.get('b952c:1:' + c) || 0, t2 = M.get('b952c:2:' + c) || 0, esp = /^(nota|zj|mao)$/.test(x.org) ? 2 * 60000 : 20 * 60000; if (t2 || (t1 ? ag - t1 < 3 * 3600000 : ag - (+x.t1 || ag) < esp)) continue; const ocup = await env.DB.prepare('SELECT conv, t, livre FROM ag WHERE fone = ?1').bind(x.fone).first(); if (ocup && +ocup.t > (+ocup.livre || 0) && ag - +ocup.t < 15 * 60000) continue;   /* o agente está com este cliente agora */
    if (await confere936(env, [x], ag)) continue; if (!(await marca952(env, 'b952c:' + (t1 ? 2 : 1) + ':' + c, ag))) continue; n++; let cv = ''; try { const y = await nvConv(env, x.fone); if (y && y._id) cv = String(y._id); } catch (e) {} if (!cv && ocup) cv = String(ocup.conv || ''); try { await cntMais(env, 'b952_ag'); } catch (e) {} await log(env, 'f2', x.fone.slice(-4) + ' B952: tarefa do agente que estava na lista da Stefany → devolvida ao agente (' + (t1 ? 2 : 1) + 'ª vez): ' + um936(x.tx).slice(0, 80)); try { const q9 = String((await chamaClaude(env, ag, x.fone, x.nome || '', cv, motivo952(x), '')) || ''); if (/^sem chamar: /.test(q9)) { x.fim = ag; x.mot = 'o agente já tratou'; await env.DB.prepare('UPDATE pst SET fim = ?2, mot = ?3 WHERE k = ?1 AND fim = 0').bind(x.k, ag, x.mot).run(); } } catch (e) {} } return n; }
/* fim da lista: o que está marcado para outro dia e o que está com o agente e o engenheiro */
function rodape952(Z) { if (!Z) return []; const P = [], por = [...new Map(Z.depois.slice().sort((a, b) => a.ate - b.ate).map(x => [quem936(x), x])).values()]; if (por.length) { P.push('\n📅 *Marcadas para depois* (' + por.length + ')'); for (const x of por.slice(0, 12)) P.push('• ' + dm936(x.ate) + ' · ' + ([x.nome ? '*' + x.nome + '*' : '', tel936(x.fone)].filter(Boolean).join(' · ') || x.num) + ' · ' + corta936(um936(x.tx), 90)); if (por.length > 12) P.push('… e mais ' + (por.length - 12)); } const g = new Set(Z.ag.map(quem936)).size, e = new Set(Z.eng.map(quem936)).size; if (g || e) P.push('\n🔧 *Não precisa fazer nada:* ' + [g ? g + ' com o agente' : '', e ? e + ' com o engenheiro' : ''].filter(Boolean).join(' e ') + '. Se não resolverem, aparece aqui.'); if (Z.passou) P.push('↪️ ' + Z.passou + ' que estavam na sua lista passaram para eles.'); return P; }
/* recado do agente "ENGENHEIRO: …": antes ficava só na conversa e ninguém lia; agora vira falha para o plantão, 1 vez por recado (o mesmo texto do mesmo cliente não repete por 14 dias) */
const REC952 = new Set(); async function recado952(env, fone, ms, ag) { if (!b952On(env) || !env.DB) return 0; const f = fone936(fone) || String(fone || '').replace(/\D/g, ''); let n = 0; for (const m of ms || []) { if (!m || m.isRemoved || m.autor !== 'comentario' || !(ag - (Date.parse(m.createdAt) || 0) < 3 * 3600000)) continue; const tx = f2TxtMsg(m); if (!/\bENGENHEIRO\s*:/.test(tx) || /^\s*(?:☁|🛠)/u.test(tx)) continue; for (const q of tx.split(/\bENGENHEIRO\s*:/).slice(1)) { const r = um936(q.split(/\n|\bSTEFANY\s*:|PEDIDO À NUVEM|⛔/)[0]); if (r.length < 15) continue; const k = 'b952r:' + f.slice(-8) + ':' + sa936(r).replace(/\b\d{1,2}(?::\d\d|\/\d\d?|H\d{0,2})\b/g, '').replace(/[^A-Z0-9]+/g, '').slice(0, 80); if (REC952.has(k)) continue; const novo = await marca952(env, k, ag); if (REC952.size > 500) REC952.clear(); REC952.add(k); if (!novo) continue; n++; try { await cntMais(env, 'b952_rec'); } catch (e) {} await log(env, 'erro', (f.slice(-4) + ' B952 RECADO DO AGENTE AO ENGENHEIRO (PENDENTE): ' + r).slice(0, 480)); } } return n; }
"""

T = [
  ["async function varre936(env) { try {", BLOCO + "async function varre936(env) { try {"],
  ["['ligar', '📞 *Ligar para o cliente*'], ['cliente',", "['ligar', '📞 *Ligar para o cliente*'], ['socorro', '🆘 *O agente não conseguiu sozinho*'], ['cliente',"],
  ["ligar: '📞', cliente: '💬', doc: '📎' }", "ligar: '📞', socorro: '🆘', cliente: '💬', doc: '📎' }"],
  ["  const cab = tot ? '📋 *Tarefas em aberto: ' + tot + '*'", "  P.push(...rodape952(o.z));   /* B952 */\n  const cab = tot ? '📋 *Tarefas em aberto: ' + tot + '*'"],
  ["pe = tot ? '\\n\\n_Aqui está tudo o que falta: vale só esta lista._'", "pe = tot ? (o.z ? '\\n\\n_Aqui está tudo o que depende de você: vale só esta lista._' : '\\n\\n_Aqui está tudo o que falta: vale só esta lista._')"],
  ["  let A = await abertas936(env); const R = await avWebLe(env, 'av820_fila')", "  let A = await abertas936(env), Z952 = null; if (b952On(env)) { try { await trata952(env, A, ag); } catch (e952) { await log(env, 'erro', 'B952: não consegui devolver as tarefas ao agente nesta volta (' + String((e952 && e952.message) || e952).slice(0, 120) + ') → a lista segue'); } try { Z952 = await separa952(env, A.filter(x => !+x.fim), ag); A = Z952.ela; } catch (e952) { Z952 = null; await log(env, 'erro', 'B952: não consegui separar a lista (' + String((e952 && e952.message) || e952).slice(0, 120) + ') → sai inteira, como antes'); } }   /* B952 */ const R = await avWebLe(env, 'av820_fila')"],
  ["  try { await confere936(env, A, ag); A = A.filter(x => !+x.fim); const rf =", "  try { await confere936(env, A, ag); A = A.filter(x => !+x.fim); if (Z952) { await confere936(env, Z952.ag.concat(Z952.eng, Z952.depois), ag); for (const q of ['ag', 'eng', 'depois']) Z952[q] = Z952[q].filter(x => !+x.fim); const vi = Z952.ag.concat(Z952.eng).filter(x => +x.sai > 1).length; if (vi && !(await kq('b952_ini'))) Z952.passou = vi; }   /* B952 */ const rf ="],
  ["{ ag, fora, info: dia ? info : [], ok: String(env.B936_OK || '0') === '1' }); if (!X.foi)", "{ ag, fora, info: dia ? info : [], ok: String(env.B936_OK || '0') === '1', z: Z952 }); if (X.foi && Z952) await kp('b952_ini', ag, 3650 * 864e5); if (!X.foi)"],
  ["  if (n) { const A = await abertas936(env); await confere936(env, A, ag); const rf =", "  if (n) { const A0 = await abertas936(env); await confere936(env, A0, ag); const Z = b952On(env) ? await separa952(env, A0.filter(x => !+x.fim), ag) : null, A = Z ? Z.ela : A0;   /* B952 */ const rf ="],
  ["await manda936(env, A.filter(x => !+x.fim), { ag, ok: true, fora: (rf && rf.results) || [] }); }", "await manda936(env, A.filter(x => !+x.fim), { ag, ok: true, fora: (rf && rf.results) || [], z: Z }); }"],
  # tarefas que nunca saíam sozinhas: troca com erro que o agente já tratou com o cliente; ajuste de proposta que o banco cancelou
  ["    case 'ajuste': return sit && sit.c6 && !/AJUSTAR MARGEM/i.test(sit.tx) ? agora : '';", "    case 'ajuste': return sit && ((sit.c6 && !/AJUSTAR MARGEM/i.test(sit.tx)) || (b952On(env) && sit.fim)) ? agora : '';   /* B952 */"],
  ["    case 'canc': case 'dado': case 'conta': case 'mao': case 'erro': return sit && sit.fim ? agora : '';", "    case 'erro': if (b952On(env)) { const r9 = await zap(0); if (r9) return r9; }   /* B952 */\n    case 'canc': case 'dado': case 'conta': case 'mao': return sit && sit.fim ? agora : '';"],
  # recado "ENGENHEIRO: …" na nota do agente
  ["try { await nota936(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e936) {}", "try { await nota936(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e936) {} try { await recado952(env, String(r.fone), g9.j.messages || [], ag); } catch (e952) {}"],
  # a trava da despedida (B659) não segura a tarefa devolvida
  ["!/^[0-9a-f]{24}$/.test(String(conv || '')) || /B659/.test(String(motivo || ''))) return R;", "!/^[0-9a-f]{24}$/.test(String(conv || '')) || /B659|B952/.test(String(motivo || ''))) return R;"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'separa952' not in s, 'o worker já tem a B952 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b952.json' if '--publicar' in sys.argv else 'hunks-b952.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
