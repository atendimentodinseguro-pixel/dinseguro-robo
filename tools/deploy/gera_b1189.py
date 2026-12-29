#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1189.json (ou publicar/b1189.json com --publicar) e aplica em nuvem/worker.js
# B1189 — A PARTE DA NUVEM DO ROBÔ APROVADOR DO C6 (auditoria)
#
# Pedido da Stefany em 28/12/2026: 21:00 "sempre que aparecer pessoal na análise Corban, você mesmo já aprovar"; 21:13 empréstimo novo até R$ 30 mil, os
# outros sem limite; 21:17 "vamos padronizar isso aí para ser feito automático".
#
# O robô aprovador (c6-aprovador.js, versão 1.0) já aprova sozinho a portabilidade e o refin da portabilidade. O empréstimo novo e o refin comum pagam
# 1 minuto depois do Aprova: antes de aprovar esses dois ele pergunta à nuvem se existe conta para trocar. Sem esta rota ele esperava para sempre.
#
# (1) rota /c6aprov: batida do robô, a pergunta da conta (resposta 'ok' ou 'conta') e o motivo de não ter aprovado.
#     29/12 08:46, Stefany: "não existe esse negócio de conta para trocar… nessa fase de análise Corban é só aprovar. Se for a parte de conta, o banco mesmo
#     vai pedir depois". Conta para trocar não segura mais (B1189_CONTA = 1 volta a segurar). Só o recado de golpe segura.
#     Segura quando há tarefa aberta de TROCAR A CONTA ou de golpe para a proposta (pelo número; sem número, pelo telefone ou CPF do cliente).
#     Proposta que a nuvem não conhece, ou banco de dados sem resposta → não responde, e o robô tenta de novo em 3 min.
# (2) o aviso "análise Corban" do C6 no WhatsApp dela só sai se a proposta continuar nessa fase 20 min depois, com o motivo. Novo acima do limite e golpe: na hora.
# (3) conta para trocar numa proposta parada na análise Corban: sai o aviso único da B1138 ("TROCAR A CONTA AGORA no C6 e clicar em Aprova").
# (4) tarefa "aprovar no C6 a análise Corban" que o agente escreveu sai da lista quando as propostas dela já saíram dessa fase.
# B1189 = 0 desliga (o aviso volta a sair na hora e o robô volta a esperar). Contadores: b1189_ok, b1189_conta, b1189_saiu, b1189_aviso.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

# 1. as funções, antes do aviso da análise Corban
A1 = "const CORBAN_RE = "
B1 = r"""/* B1189 (Stefany 28/12/2026 21:00 "sempre que aparecer pessoal na análise Corban, você mesmo já aprovar" · 21:13 novo até R$ 30 mil · 21:17 "vamos padronizar isso aí para ser feito automático"): a parte da nuvem do robô APROVADOR do C6. (1) /c6aprov responde ao robô se pode aprovar: só o recado de golpe segura (Stefany 29/12 08:46: conta para trocar não segura); (2) o aviso da análise Corban só sai se ela continuar parada 20 min depois, com o motivo; (3) conta para trocar vira o aviso único da B1138. A rota é aberta (o robô mora no repositório aberto): só responde ok/conta, só aceita motivo da lista. B1189 = 0 desliga; contadores b1189_ok, b1189_conta, b1189_saiu, b1189_aviso */
const ap1189On = env => !!(env && env.DB) && String(env.B1189 || '1') !== '0';
const MOT1189 = { valor: 'o robô não aprova: é empréstimo novo acima de R$ 30 mil', conta: 'o robô espera trocar a conta', golpe: 'o robô não aprova: tem recado de golpe ou de contrato que o cliente não reconhece', doc: 'o robô não aprovou: falta documento na tela do C6', nome: 'o robô não aprovou: o nome da tela não é o da lista', tipo: 'o robô não aprovou: não é empréstimo novo, portabilidade nem refinanciamento', uso: 'o robô não aprovou: a proposta está aberta por outra pessoa no C6', erro: 'o robô tentou e a tela do C6 deu erro' };
const kvPoe1189 = (env, k, v, dias) => env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(v), Date.now() + dias * 864e5).run();
const kvLe1189 = async (env, k) => { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, Date.now()).first(); try { return JSON.parse((r && r.v) || 'null'); } catch (e) { return null; } };
/* de quem é a proposta: CPF e final do telefone, pela linha do tempo e pela leitura da esteira. null = a nuvem não conhece */
async function dono1189(env, n) { const C = new Set(), F = new Set(); let nome = ''; const r = await env.DB.prepare("SELECT cpf, f8 FROM lt WHERE prop = ?1 LIMIT 60").bind(n).all(); for (const y of ((r && r.results) || [])) { if (y.cpf) C.add(ltCpf(y.cpf)); if (y.f8) F.add(String(y.f8)); } try { const E = await c6Le(env), p = E && E.p && E.p[n]; if (p) { if (p.c) C.add(ltCpf(p.c)); nome = String(p.n || ''); } } catch (e) {} return C.size || F.size ? { C, F, nome } : null; }
/* o que segura a aprovação: 'golpe' · ''. Conta para trocar NÃO segura (Stefany 29/12 08:46 'é só aprovar… se for a parte de conta, o banco mesmo vai pedir depois'); B1189_CONTA = 1 volta a segurar */
async function prende1189(env, n, D) { let m = ''; for (const x of await abertas936(env)) { const N = nums1138(x), meu = N.includes(n) || (!N.length && ((x.fone && D.F.has(String(x.fone).slice(-8))) || (x.cpf && D.C.has(ltCpf(x.cpf))))); if (!meu) continue; const t = sa936(x.tx) + ' ' + sa936(x.det); if (/\bGOLPE\b|\bFRAUDE\b|NAO RECONHEC/.test(t)) return 'golpe'; if (String(env.B1189_CONTA || '0') === '1' && (x.org === 'conta' || conta1138(x) || CONTA952.test(t) || CONTA962.test(t))) m = 'conta'; } return m; }
async function c6aprov1189(env, url) { const q = k => String(url.searchParams.get(k) || '').slice(0, 20), nao = { ok: 0 }; if (!ap1189On(env)) return nao; const ag = Date.now();
  if (q('b') === '1') { await kvPoe1189(env, 'c6ap_bat', { t: ag, v: q('v').replace(/[^\d.]/g, ''), p: Math.max(0, Math.min(999, parseInt(q('p'), 10) || 0)) }, 10); return { ok: 1 }; }
  const n = q('n'); if (!/^\d{9,10}$/.test(n) || !(await db936(env))) return nao; const D = await dono1189(env, n); if (!D) return nao;
  if (q('s')) { const s = q('s'); if (!Object.prototype.hasOwnProperty.call(MOT1189, s) || s === 'golpe') return nao; const J = (await kvLe1189(env, 'c6apv:' + n)) || { t: ag, te: ag, num: n, nome: D.nome, cpf: [...D.C][0] || '' }; J.s = s; J.ts = ag; await kvPoe1189(env, 'c6apv:' + n, J, 20); return { ok: 1 }; }
  if (!/^(novo|refin)$/.test(q('t'))) return nao; const m = await prende1189(env, n, D);
  if (m) { if (m === 'conta') await kvPoe1189(env, 'c6apc:' + n, ag, 20); const J = (await kvLe1189(env, 'c6apv:' + n)) || { t: ag, te: ag, num: n, nome: D.nome, cpf: [...D.C][0] || '' }; J.s = 'conta'; J.g = m === 'golpe' ? 1 : 0; J.ts = ag; await kvPoe1189(env, 'c6apv:' + n, J, 20); if (!(await marca952(env, 'b1189m:' + n, ag))) return { ok: 1, r: 'conta' }; try { await cntMais(env, 'b1189_conta'); } catch (e) {} await log(env, 'aviso', 'B1189 C6 ' + n.slice(-4) + ': aprovador espera → ' + (m === 'golpe' ? 'recado de golpe na lista' : 'conta para trocar')); return { ok: 1, r: 'conta' }; }
  await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('c6apc:' + n).run(); try { await cntMais(env, 'b1189_ok'); } catch (e) {} return { ok: 1, r: 'ok' }; }
/* onde ela está agora: 'saiu' · 'corban' · '' (sem leitura mais nova que o aviso) */
async function onde1189(env, J, E, B) { const te = +J.te || +J.t || 0, p = E && E.p && E.p[J.num], tl = E ? (+E.tl || +E.t || 0) : 0; if (p && tl > te + 60000) return CORBAN_RE.test(c6Txt(p)) ? 'corban' : 'saiu'; if (B && +B.p === 0 && +B.t > te + 60000) return 'saiu'; const r = await env.DB.prepare("SELECT tx FROM lt WHERE prop = ?1 AND tipo = 'banco' AND t > ?2 ORDER BY t DESC LIMIT 12").bind(J.num, te).all(); const y = ((r && r.results) || []).map(z => um936(z.tx)).find(z => z && !RUI936.test(z)); return y ? (CORBAN_RE.test(y) ? 'corban' : 'saiu') : ''; }
async function ap1189Volta(env) { try { if (!ap1189On(env)) return 0; const ag = Date.now(), r = await env.DB.prepare("SELECT k, v FROM kv WHERE k >= 'c6apv:' AND k < 'c6apv;' AND exp > ?1 LIMIT 200").bind(ag).all(), L = (r && r.results) || []; if (!L.length) return 0; let E = null; try { E = await c6Le(env); } catch (e) {} const B = await kvLe1189(env, 'c6ap_bat'); let n = 0;
  for (const y of L) { let J = null; try { J = JSON.parse(y.v); } catch (e) {} const tira = () => env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(y.k).run(); if (!J || !J.num) { await tira(); continue; }
    if ((await onde1189(env, J, E, B)) === 'saiu') { await tira(); await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('c6apc:' + J.num).run(); try { await cntMais(env, 'b1189_saiu'); } catch (e) {} continue; }
    if (J.av) continue;   /* já avisei; a linha fica até ela sair da fase, para não avisar de novo */
    const idade = ag - (+J.t || ag), s = J.g ? 'golpe' : String(J.s || ''); if (idade < (/^(valor|golpe)$/.test(s) ? 0 : s === 'conta' ? 180 : 20) * 60000) continue;
    const parado = !B || ag - (+B.t || 0) > 10 * 60000, mot = MOT1189[s] || (parado ? 'o robô aprovador está parado' + (B ? ' desde ' + hm2(+B.t) : '') + ': abra o C6 no Chrome do aprovador' : 'o robô ainda não conseguiu aprovar');
    J.av = ag; await kvPoe1189(env, y.k, J, 20); await avisaNtfy(env, '🏦 ANÁLISE CORBAN — C6', 'C6 nº ' + J.num + (J.nome ? ' · ' + J.nome : '') + (J.cpf ? ' · CPF final ' + String(J.cpf).slice(-4) : '') + (+J.valor ? ' · R$ ' + brl2(+J.valor) : '') + ' · ' + mot + '.', { num: J.num, banco: 'C6', cpf: J.cpf, nome: J.nome, valor: J.valor, mot1189: mot }); try { await cntMais(env, 'b1189_aviso'); } catch (e) {} await log(env, 'aviso', 'B1189 C6 ' + J.num.slice(-4) + ' há ' + Math.round(idade / 60000) + ' min na análise Corban → lista da Stefany (' + (s || (parado ? 'robô parado' : 'sem motivo')) + ')'); n++; }
  return n; } catch (e) { try { await log(env, 'erro', 'B1189 ' + String((e && e.message) || e).slice(0, 100)); } catch (e2) {} return 0; } }
const CORBAN_RE = """

# 2. o aviso da análise Corban do C6 espera o robô
A2 = "const fase = st === 'MASTER' ? 'AGUARDA ATUAÇÃO/APROVAÇÃO DO MASTER' : 'ANÁLISE CORBAN';"
B2 = A2 + "\n    if (st === 'CORBAN' && ap1189On(env) && /^\\d{9,10}$/.test(String(o.prop || '')) && /c6/i.test(String(o.banco || ''))) { const J9 = (await kvLe1189(env, 'c6apv:' + o.prop)) || { t: ag, te: +o.t || ag, num: String(o.prop) }; J9.nome = nome || J9.nome || ''; J9.cpf = ltCpf(e.cpf || o.cpf || J9.cpf || ''); J9.valor = +e.valor || J9.valor || 0; await kvPoe1189(env, 'c6apv:' + o.prop, J9, 20); n++; continue; }   /* B1189: primeiro o robô aprovador; ela só é avisada se continuar parada */"

# 3. o motivo aparece na linha da tarefa
A3 = "return (x.fase === 'master' ? 'aguarda a aprovação do master' : 'análise Corban') + (v ? ' · R$ ' + v : ''); }"
B3 = "return (x.fase === 'master' ? 'aguarda a aprovação do master' : 'análise Corban') + (v ? ' · R$ ' + v : '') + (M && M.mot1189 ? ' · ' + corta936(String(M.mot1189), 130) : ''); }   /* B1189: com o motivo do robô */"

# 4. conta para trocar numa proposta que o robô segurou = última parada antes do dinheiro (aviso único da B1138)
A4 = "for (const n of N) S.push(await fase1138(env, n, z, ag));"
B4 = "for (const n of N) { let f9 = await fase1138(env, n, z, ag); if ((!f9 || f9 === 'nao') && ap1189On(env) && (await kvLe1189(env, 'c6apc:' + n))) { f9 = 'averb'; J.ap = 1; } S.push(f9); }   /* B1189 */"

# 4b. … e o texto diz o que fazer
A7 = "'💳 *TROCAR A CONTA AGORA*, averbou e vai pagar · ')"
B7 = "J.ap ? '💳 *TROCAR A CONTA AGORA* no C6 e clicar em Aprova (o robô não aprova esta) · ' : '💳 *TROCAR A CONTA AGORA*, averbou e vai pagar · ')"

# 4c. tarefa "aprovar a análise Corban" sai da lista quando todas as propostas dela já saíram dessa fase (leitura da esteira mais nova que a tarefa)
A8 = "case 'nota': case 'zj': { if (sit && sit.fim) return agora;"
B8 = A8 + " if (x.org === 'nota' && ap1189On(env) && !conta1138(x) && /\\bAPROVAR\\b[^.;]{0,80}\\bANALISE CORBAN\\b/.test(sa936(x.tx)) && E && E.p && (+E.tl || +E.t || 0) > (+x.t1 || +x.t0 || 0) + 60000) { const N9 = nums1138(x).filter(n => /^9[78]\\d{7}$/.test(n)); if (N9.length && N9.every(n => E.p[n] && !CORBAN_RE.test(c6Txt(E.p[n])))) return 'já saiu da análise Corban'; }   /* B1189 */"

# 5. a rota
A5 = "  if (url.pathname === '/') return new Response('ok', { status: 200 });"
B5 = A5 + "\n  if (url.pathname === '/c6aprov') { let r9 = { ok: 0 }; if (req.method === 'GET') { try { r9 = await c6aprov1189(env, url); } catch (e) { try { await log(env, 'erro', 'c6aprov ' + String((e && e.message) || e).slice(0, 100)); } catch (e2) {} } } return json(r9); }   /* B1189: robô aprovador do C6 */"

# 6. o relógio
A6 = "/* B1172 */ if (typeof etq1117 === 'function')"
B6 = "/* B1172 */ if (typeof ap1189Volta === 'function') ctx.waitUntil(ap1189Volta(env).catch(() => {}));   /* B1189 */ if (typeof etq1117 === 'function')"
T = [[A1, B1], [A2, B2], [A3, B3], [A4, B4], [A7, B7], [A8, B8], [A5, B5], [A6, B6]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'ap1189On' not in s, 'o worker já tem a B1189 — gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1189.json' if '--publicar' in sys.argv else 'hunks-b1189.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
