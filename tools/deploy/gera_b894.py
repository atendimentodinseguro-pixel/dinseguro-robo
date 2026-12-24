#!/usr/bin/env python3
# Gera tools/deploy/publicar/b894.json e aplica em nuvem/worker.js
# B894 — O VÍDEO DOS 90 DIAS VAI SEMPRE JUNTO DA MENSAGEM DE APROVADO, E O AVISO NÃO SE REPETE
# (Stefany 24/12 10:25: "faltou o vídeo para o cliente que aprovou com menos de 90 dias, padronize no agente e na nuvem…
# mandar sempre junto com essa mensagem igual combinamos ontem"; o combinado é o de 23/12 08:48, B813).
#
# (A) O VÍDEO. A B813 só manda o vídeo quando é a NUVEM que manda a mensagem padrão do aprovado com a data. Quando quem avisa
#     é o AGENTE (tarefa "dar o retorno de APROVADO"), a mensagem saía sem o vídeo — caso real de 23/12: aprovado às 17:40,
#     mensagem padrão do agente às 17:46, sem vídeo. Agora:
#       · a tarefa de aprovado que a nuvem passa ao agente já pede o vídeo junto;
#       · rede de segurança: quando a nuvem relê a conversa depois de uma chamada do agente (relógio do agente, de minuto em
#         minuto, até 20 min depois da chamada), se a mensagem padrão do aprovado saiu há mais de 2 min (e menos de 30) e não
#         há vídeo nosso depois dela, a nuvem manda o vídeo dos 90 dias (o mesmo arquivo da B813) e deixa nota. 1 vez por
#         mensagem (marca por telefone, gravada antes do envio); só com a janela de 24 h aberta. Se não sair, a nota avisa.
# (B) SEM REPETIR. Caso real de 24/12 10:40: o cliente já tinha recebido a mensagem de aprovado no dia anterior (do agente);
#     o Zap abriu conversa NOVA de manhã, a vigia da assinatura não achou a mensagem na conversa nova e mandou tudo de novo
#     (mensagem + vídeo). Agora a nuvem guarda por telefone, por 7 dias, a data e o valor de cada aviso de aprovado já dado
#     (o que ela manda e o que ela vê o agente mandar) e não repete o mesmo aviso (mesma data e mesmo valor).
# Não muda texto nenhum a cliente. Chaves: B894 = 0 desliga tudo; B894_REP = 0 desliga só a parte (B); B813 = 0 desliga o vídeo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

BLOCO = (
  "/* B894 (Stefany 24/12 10:25: 'faltou o vídeo para o cliente que aprovou com menos de 90 dias, padronize no agente e na nuvem… mandar sempre junto com essa mensagem igual combinamos ontem'). "
  "(A) A B813 só manda o vídeo quando é a NUVEM que manda a mensagem padrão; quando o AGENTE avisa o aprovado (caso real de 23/12: mensagem padrão às 17:46, sem vídeo) ele faltava. Agora a tarefa de aprovado já pede o vídeo e, quando a nuvem relê a conversa depois de uma chamada do agente (relógio do agente), mensagem padrão nossa com mais de 2 min (e menos de 30) e nenhum vídeo nosso depois dela → a nuvem manda o vídeo dos 90 dias e deixa nota. 1 vez por mensagem (marca por telefone, gravada antes do envio), só com a janela de 24 h aberta. "
  "(B) Caso real de 24/12 10:40: o cliente já tinha a mensagem de aprovado da véspera, o Zap abriu conversa NOVA e a vigia da assinatura, sem achar a mensagem na conversa nova, mandou tudo de novo. Agora a nuvem guarda por telefone, 7 dias, a data e o valor de cada aviso de aprovado já dado (o que ela manda e o que vê o agente mandar) e não repete o mesmo aviso. "
  "B894 = 0 desliga tudo; B894_REP = 0 desliga só a (B); B813 = 0 desliga o vídeo. */ "
  "const APROV90_RE894 = /APROVAD[AO][\\s\\S]{0,600}?90\\s+dias\\s+da\\s+concess[ãa]o[\\s\\S]{0,400}?a partir de/i;   /* o texto padrão (B471): 'APROVADA … 90 dias da concessão … cai na sua conta a partir de' */ "
  "const EVO_APROV_TX894 = 'dar o retorno de APROVADO pela regra (benefício novo: a data DDB+91 + o VÍDEO aprovado-90-dias junto, B471; senão o próximo passo da situação 07)'; "
  "const b894On = env => String((env && env.B894) || '1') !== '0'; const b894Rep = env => b894On(env) && String((env && env.B894_REP) || '1') !== '0'; "
  "const video894 = (m, env) => { try { const g = (m && m.mensagem) || {}; const u = String(zrArqUrl(m, env) || '') + ' ' + zrArqNome(m); if (/desbloqueio|anu[eê]ncia/i.test(u)) return false;   /* os outros vídeos padrão não contam */ return /video/i.test(String(g.type || g.tipo || '')) || /\\.mp4|aprovado-90-dias/i.test(u); } catch (e) { return false; } }; "
  "const apd894Le = tx => { const s = String(tx || ''); const d = ((s.match(/a partir de\\s*\\*?\\s*(\\d{1,2}\\/\\d{1,2}\\/\\d{2,4})/i) || [])[1] || '').split('/'); const v = ((s.match(/R\\$\\s*\\*?\\s*([\\d.]+,\\d{2})/) || [])[1] || '').replace(/\\D/g, ''); return { d: d.length === 3 ? d[0].padStart(2, '0') + '/' + d[1].padStart(2, '0') + '/' + (d[2].length === 2 ? '20' + d[2] : d[2]) : '', v }; };   /* a data e o valor do aviso */ "
  "async function apd894Lista(env, fone, ag) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('apd894:' + f13(fone), ag).first(); const L = r ? JSON.parse(String(r.v)) : []; return Array.isArray(L) ? L.filter(j => j && j.d) : []; } catch (e) { return []; } } "
  "async function apd894Poe(env, fone, t, tx, ag) { try { if (!b894Rep(env) || !env.DB) return 0; const x = apd894Le(tx); if (!x.d) return 0; const L = await apd894Lista(env, fone, ag); if (L.some(j => j.d === x.d && j.v === x.v)) return 0; L.push({ t: +t || ag, d: x.d, v: x.v }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('apd894:' + f13(fone), JSON.stringify(L.slice(-4)), ag + 7 * 864e5).run(); return 1; } catch (e) { return 0; } } "
  "async function apd894Ja(env, fone, tx, ag) { try { if (!b894Rep(env) || !env.DB) return null; const x = apd894Le(tx); if (!x.d) return null; return (await apd894Lista(env, fone, ag)).find(j => j.d === x.d && j.v === x.v) || null; } catch (e) { return null; } } "
  "async function aprov894(env, fone, conv, ms, ag) { try { if (!b894On(env) || !env.DB) return 0; const T = m => Date.parse(m && m.createdAt) || 0; const todas = (ms || []).filter(m => m && !m.isRemoved); const nos = todas.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor)); const mA = nos.filter(m => APROV90_RE894.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0]; if (!mA) return 0; const tA = T(mA); if (!tA || ag - tA > 24 * 3600000) return 0; const f = f13(fone); "
  "await apd894Poe(env, f, tA, f2TxtMsg(mA), ag);   /* (B) o aviso com esta data e este valor já foi dado a este telefone */ "
  "if (String(env.B813 || '1') === '0' || ag - tA < 120000 || ag - tA > 30 * 60000) return 0;   /* (A) espera 2 min: o agente manda o vídeo logo depois da mensagem, e o da nuvem (B813) sai em seguida; depois de 30 min o vídeo chegaria fora de hora */ "
  "if (nos.some(m => m !== mA && T(m) > tA - 60000 && video894(m, env))) return 0;   /* o vídeo já está na conversa */ "
  "const k = 'av894:' + f; const ja = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); if (ja && Math.abs(tA - (+ja.v || 0)) < 20 * 3600000) return 0;   /* o vídeo desta mensagem já foi tratado (pela B813 ou por aqui) */ "
  "const tU = await tCli722(env, conv, todas); if (!tU || ag - tU > 23 * 3600000) return 0;   /* janela de 24 h fechada: o vídeo não sai pelo Zap */ "
  "let sid = '', num = f; try { const c = await nvConv(env, f); if (c && c._id) { sid = zrSidDe(c); const n9 = String(c.chatId || '').replace(/\\D/g, ''); if (/^55\\d{10,11}$/.test(n9)) num = n9; } } catch (e) {} if (!sid) { try { const P = await f2Pega(env, f); if (P && P.sid && !/^bm:/.test(String(P.sid))) sid = String(P.sid); } catch (e) {} } "
  "await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(tA), ag + 3 * 864e5).run();   /* marca ANTES de mandar: nunca duas vezes */ "
  "const v = sid ? await aprov813(env, sid, num) : null; const ok = !!(v && v.ok); try { await cntMais(env, ok ? 'b894_video' : 'b894_falhou'); } catch (e) {} "
  "await log(env, 'f2', f.slice(-4) + ' B894: a mensagem padrão do aprovado (menos de 90 dias) saiu SEM o vídeo → a nuvem ' + (ok ? 'mandou o vídeo dos 90 dias' : 'tentou mandar o vídeo e NÃO saiu' + (sid ? '' : ' (conversa sem departamento)'))); "
  "try { await nvNota(env, { fone: f, fEnvio: num, conv: String(conv || ''), sid }, ok ? 'VÍDEO DOS 90 DIAS enviado pela nuvem (B894): a mensagem padrão do aprovado tinha saído sem ele. Não mandar de novo.' : 'VÍDEO DOS 90 DIAS NÃO saiu (B894): a mensagem padrão do aprovado foi sem ele. AGENTE: mande o vídeo aprovado-90-dias pelo conector, sem legenda (regra B471).'); } catch (e) {} "
  "return ok ? 1 : 0; } catch (e) { return 0; } } "
)

T = [
  # 1 — o bloco novo, junto da B813
  ["async function acRetData(env, p, det, tf) {",
   BLOCO + "async function acRetData(env, p, det, tf) {"],
  # 2 — o relógio do agente confere a conversa que acabou de ler
  ["try { await b829Ve(env, String(r.fone), conv, g9.j.messages || [], ag, +r.visto || 0); } catch (e829) {} }   /* B829 */",
   "try { await b829Ve(env, String(r.fone), conv, g9.j.messages || [], ag, +r.visto || 0); } catch (e829) {} }   /* B829 */ if (g9.http === 200 && g9.j) { try { await aprov894(env, String(r.fone), conv, g9.j.messages || [], ag); } catch (e894) {} }   /* B894: mensagem padrão do aprovado sem o vídeo dos 90 dias → a nuvem manda o vídeo */"],
  # 3 — o vídeo que a própria nuvem manda (B813) fica marcado: a rede de segurança não manda outro
  ["(v.ok ? 'enviado' : 'NÃO saiu (' + String(v.http) + ' ' + String(v.txt || '') + ')')); } catch (e) {} return v; }",
   "(v.ok ? 'enviado' : 'NÃO saiu (' + String(v.http) + ' ' + String(v.txt || '') + ')')); } catch (e) {} if (v.ok && env.DB && b894On(env)) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('av894:' + f13(f), String(Date.now()), Date.now() + 3 * 864e5).run(); } catch (e) {} }   /* B894: vídeo enviado → marcado */ return v; }"],
  # 4 — a tarefa de aprovado que vai ao agente já pede o vídeo junto
  ["'). Ação: ' + f[2] + '. Antes, releia a conversa: se isso já foi mandado depois desse horário, não repita.'",
   "'). Ação: ' + (f[0] === 'aprovado' && b894On(env) ? EVO_APROV_TX894 : f[2]) /* B894 */ + '. Antes, releia a conversa: se isso já foi mandado depois desse horário, não repita.'"],
  # 5 — vigia da assinatura: o aviso achado na conversa fica guardado; aviso já dado (outra conversa / status com data nova) não se repete
  ["if (ms.some(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && T(m) > tf && reR.test(f2TxtMsg(m)))) { await kp(kv9, 'ja respondido', 3 * 86400000); continue; }",
   "if (ms.some(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && T(m) > tf && reR.test(f2TxtMsg(m)))) { await kp(kv9, 'ja respondido', 3 * 86400000); if (ret) { try { await apd894Poe(env, f13t, ag, ret.tx, ag); } catch (e) {} }   /* B894 */ continue; }       if (ret) { let j894 = null; try { j894 = await apd894Ja(env, f13t, ret.tx, ag); } catch (e) {} if (j894) { await kp(kv9, 'ja respondido (B894)', 3 * 86400000); try { await cntMais(env, 'b894_rep'); } catch (e) {} await log(env, 'f2', f13t.slice(-4) + ' B894: o aviso de APROVADO com a data ' + ret.data + ' já foi dado a este cliente em ' + new Date((+j894.t || ag) - 3 * 3600000).toISOString().slice(8, 10) + '/' + new Date((+j894.t || ag) - 3 * 3600000).toISOString().slice(5, 7) + ' às ' + hm2(+j894.t || ag) + ' (conversa nova no Zap ou status do banco com data nova) → a nuvem NÃO repete'); continue; } }   /* B894 (B) */"],
  # 6 — o aviso que a nuvem manda fica guardado
  ["if (!r9.dup) { try { await aprov813(env, sid, f13t); } catch (e) {} }   /* B813 */ await kp(kv9, 'zap data', 3 * 86400000);",
   "if (!r9.dup) { try { await aprov813(env, sid, f13t); } catch (e) {} }   /* B813 */ try { await apd894Poe(env, f13t, ag, ret.tx, ag); } catch (e) {}   /* B894 */ await kp(kv9, 'zap data', 3 * 86400000);"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'aprov894' not in s, 'o worker já tem a B894 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b894.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
