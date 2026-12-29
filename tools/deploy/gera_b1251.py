#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1251.json (--json --publicar) e aplica em nuvem/worker.js
# B1251 — A CENTRAL DOS BANCOS (CIP) PEDIU PARA REFAZER → A NUVEM REFAZ A TROCA E AVISA O CLIENTE; CPF NO CAMPO DO DOCUMENTO
#
# Stefany, 29/12/2026 14:35: "Tem que redigitar e mandar, porque é um erro que dá às vezes no sistema lá da CIP, que pede para refazer a proposta. Pode refazer com os mesmos dados…
# sempre que cai nessa fase é só refazer e avisar o cliente." 14:38: "Isso aí pode estar acontecendo em outros bancos… sempre acontecer isso aí, a gente tem que refazer."
#
# Visto: 5 clientes e 9 portabilidades do C6 entre 24 e 29/12, "Proposta recusada pela Núclea · ECTC0225 - Conteúdo na evidência não corresponde ao informado". O C6 reprova o refin na hora, reenvia a
# portabilidade sozinho por até 5 dias, sempre com a mesma recusa, e depois cancela. A régua mandava o agente procurar OUTRO banco, e a troca morria.
#
# Agora (8h às 20h, em qualquer banco):
# - a régua lê essa crítica na portabilidade → a nuvem digita a mesma troca de novo, com o mesmo saldo e a mesma taxa, junta os outros contratos do cliente que caíram pelo mesmo motivo e manda o link novo
#   com o aviso. Até 3 vezes por contrato. Se a nova não couber porque a antiga ainda está viva no C6, tenta mais uma vez assim que a antiga cair;
# - não refaz: etiqueta 00 K, nota do agente que proíbe, cliente que desistiu, outra troca viva do contrato. O agente recebe o motivo;
# - na troca do C6 vai o documento do cliente: RG = CPF, SSP, 01/02/2026 (regra da B548). Antes não ia nada e o New Corban preenchia com um padrão.
#
# Pelo console do D1: kv ret1176_pede = {"id": <NC da portabilidade>, "cip": 1} ("ver": 1 só confere; "denovo": 1 repete a que falhou).
# B1251 = 0 volta ao de antes. Contador: b1251_refaz.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('/* a pergunta da retenção (texto da B776) e o link novo (texto da B947/B958) na mesma mensagem;',
  '/* B1251 (Stefany 29/12/2026 14:35 e 14:38, 5 clientes do C6 com "Proposta recusada pela Núclea · ECTC0225 - Conteúdo na evidência não corresponde ao informado"): "é um erro que dá às vezes no sistema lá da CIP, que pede para refazer a proposta. Pode refazer com os mesmos dados… sempre que cai nessa fase é só refazer e avisar o cliente… isso pode estar acontecendo em outros bancos". Antes a régua tratava como reprovada, chamava o agente para achar OUTRO banco e a troca morria (o próprio C6 reenvia sozinho por até 5 dias, sempre com a mesma recusa, e depois cancela).\n   Agora, das 8h às 20h, em qualquer banco: a régua vê essa crítica na portabilidade → a nuvem digita a mesma troca de novo, com o mesmo saldo e a mesma taxa, junta os outros contratos dele que caíram pelo mesmo motivo e manda o link novo com o aviso. O mesmo contrato é refeito até 3 vezes. Não refaz: etiqueta 00 K, nota do agente que proíbe, cliente que desistiu, outra troca viva do contrato; aí o agente recebe o motivo.\n   E o campo do documento: na troca do C6 a nuvem não mandava documento nenhum e o New Corban preenchia com um padrão. Agora vai o RG = CPF do cliente, SSP, 01/02/2026 (a regra da B548, que já valia no empréstimo novo, no refin e na FACTA).\n   Pelo console: ret1176_pede = {"id": <NC da portabilidade>, "cip": 1} ("ver": 1 só confere, "denovo": 1 repete a que falhou). B1251 = 0 volta ao de antes; contador b1251_refaz */\nconst b1251On = env => String((env && env.B1251) || \'1\') !== \'0\', CIP1251 = /ECTC0*225\\b|CONTE[ÚU]DO\\s+(?:N|D)A\\s+EVID[ÊE]NCIA\\s+N[ÃA]O\\s+CORRESPONDE/i;\nconst doc1251 = (cpf, uf) => ({ document: Object.assign({ type: \'RG\', number: String(cpf || \'\').replace(/\\D/g, \'\').padStart(11, \'0\'), issuer: \'SSP\', issue_date: \'2026-02-01\' }, uf ? { issuer_state: uf } : {}) });\n/* a troca caiu por essa crítica? id = a perna que morreu; no C6 o refin cai primeiro e o motivo está na portabilidade */\nasync function cip1251(env, R, id, tx) { if (!b1251On(env) || !b1176On(env)) return \'\'; if (CIP1251.test(String(tx || \'\'))) return \'cip\'; if (!R || !R.id || +id === +R.id) return \'\'; let o = null; try { o = await ncReq2(env, \'GET\', \'/proposals/\' + R.id + \'/observations?per_page=25\'); } catch (e) { if ((R.n1251 = (+R.n1251 || 0) + 1) < 6) return \'esp\'; return \'\'; } delete R.n1251; return CIP1251.test(((o && o.data) || []).map(x => String((x && x.text) || \'\')).join(\' | \')) ? \'cip\' : \'\'; }\nconst AG1251 = (o, mot) => \'a CENTRAL DOS BANCOS (CIP) PEDIU PARA REFAZER o pedido (ECTC0225: é erro do sistema deles, não é recusa do cliente nem retenção). \' + o + \' \' + String(mot || \'?\').slice(0, 200) + \'. Veja no New Corban o que está de pé e, se couber, refaça com os mesmos dados (PEDIDO À NUVEM: TROCA). Ao cliente: "a central que liga os bancos pediu para fazer o pedido de novo". Nunca diga recusada, negada ou cancelada, e não pergunte se o banco antigo ligou.\';\nconst TX1251 = (N, um, de, conta) => \'Oi\' + (N ? \', \' + N : \'\') + \'! Aqui é a Monara, da Dinseguro 😊\\n\\nTenho uma atualização da sua troca \' + de + \': a central que faz a ligação entre os bancos pediu para o pedido ser feito de novo. É coisa do sistema deles, e da sua parte está tudo certo 🙏\\n\\nJá refiz para você, com \' + (um ? \'o mesmo contrato\' : \'os mesmos contratos\') + \' ✅\\n\\n\' + conta;\n/* a pergunta da retenção (texto da B776) e o link novo (texto da B947/B958) na mesma mensagem;')
h("esp30 = r => !!(r && r.st === 'espera'), vai30 = r => esp30(r) && !!(x30 || op.direto || cd);",
  "esp30 = r => !!(r && r.st === 'espera'), vai30 = r => esp30(r) && !!(x30 || op.direto || cd), cip50 = op.cip && b1251On(env) ? 1 : 0, nova50 = (r, i) => !!(cip50 && r && !esp30(r) && r.st !== 'fila' && (+r.nCip || 0) < 3 && !(r.ids || []).map(String).includes(String(i || R.id)));   /* B1251 */")
h('if (O && !denovo(O) && !nova15(O) && !vai30(O)) return (O.ids || [])',
  'if (O && !denovo(O) && !nova15(O) && !vai30(O) && !nova50(O)) return (O.ids || [])')
h('const fl = op.semPerg ? null : await falou1176(env, R, f);',
  'const fl = op.semPerg && !cip50 ? null : await falou1176(env, R, f);')
h('    const viv = L.filter(x => +x.id !== +R.id && port(x) && !morta(x) && ag - criou(x) < 60 * 864e5);',
  '    const E50 = cip50 ? await c6Le(env) : null, est50 = x => /^REP/i.test(String((((E50 && E50.p) || {})[nBco(x)] || {}).s || \'\')), mort50 = x => morta(x) || (cip50 && (est50(x) || (q => q.length > 0 && q.every(y => morta(y) || est50(y)))(L.filter(y => /^Refin da Port$/i.test(String((((y || {}).proposal || {}).product || {}).name || \'\')) && Math.abs(criou(y) - criou(x)) < 10 * 60000 && Math.abs((+y.proposal.installment_amount || 0) - (+x.proposal.installment_amount || 0)) < 0.01))));   /* B1251: no New Corban a portabilidade pode seguir "ANDAMENTO" com o refin já reprovado */\n    const viv = L.filter(x => +x.id !== +R.id && port(x) && !mort50(x) && ag - criou(x) < 60 * 864e5);')
h('for (const x of (cd ? [] : L).filter(y => +y.id !== +R.id && port(y) && morta(y) && nbDe(y) === nbDe(eu) && ag - criou(y) < 40 * 864e5).slice(0, 12)) {',
  'for (const x of (cd ? [] : L).filter(y => +y.id !== +R.id && port(y) && mort50(y) && nbDe(y) === nbDe(eu) && ag - criou(y) < 40 * 864e5).slice(0, 12)) {')
h("if (!l || (l.fim && !(op.todos && /reten[cç]/i.test(String(l.fim))) && !(x30 && (x30.ids || []).includes(+x.id)))) continue; const o = await ler('/proposals/' + x.id + '/observations?per_page=15');",
  "if (!l || (l.fim && !cip50 && !(op.todos && /reten[cç]/i.test(String(l.fim))) && !(x30 && (x30.ids || []).includes(+x.id)))) continue; const o = await ler('/proposals/' + x.id + '/observations?per_page=' + (cip50 ? 25 : 15));")
h('if (!RET1176(ob15) || (b1215On(env) && ced1215(ob15))) continue;',
  'if (!(cip50 ? CIP1251.test(ob15) : RET1176(ob15)) || (b1215On(env) && ced1215(ob15))) continue;')
h("(r => r && !denovo(r) && !vai30(r))(await kvJ('ret1176:' + k))) continue; itens.push(",
  "(r => r && !denovo(r) && !vai30(r) && !nova50(r, x.id))(await kvJ('ret1176:' + k))) continue; itens.push(")
h("try { const O2 = await kvJ('ret1176:' + n0); if (O2 && !denovo(O2) && !nova15(O2) && !vai30(O2)) return",
  "try { const O2 = await kvJ('ret1176:' + n0); if (O2 && !denovo(O2) && !nova15(O2) && !vai30(O2) && !nova50(O2)) return")
h("aceite: cd ? 'contrato vendido a outro banco' : 'retenção do banco antigo' };",
  "aceite: cd ? 'contrato vendido a outro banco' : cip50 ? 'a central dos bancos pediu de novo' : 'retenção do banco antigo' };")
h("    for (const y of itens) await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('ret1176:' + portCtK(y.ct.number), JSON.stringify({ t: ag, st: 'fila',",
  "    const n50 = {}; if (cip50) for (const y of itens) n50[y.x.id] = (+((await kvJ('ret1176:' + portCtK(y.ct.number))) || {}).nCip || 0) + 1;   /* B1251 */\n    for (const y of itens) await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('ret1176:' + portCtK(y.ct.number), JSON.stringify({ t: ag, st: 'fila', ...(cip50 ? { cip: 1, nCip: n50[y.x.id], nb50: nBco(y.x), viva50: est50(y.x) || morta(y.x) ? 0 : 1 } : {}),")
h("try { await cntMais(env, cd ? 'b1215_refaz' : 'b1176_refaz', cts.length); } catch (e) {} const fin = cts.map(c => 'final ' + so(c).slice(-4)).join(', ');",
  "try { await cntMais(env, cd ? 'b1215_refaz' : cip50 ? 'b1251_refaz' : 'b1176_refaz', cts.length); } catch (e) {} const fin = cts.map(c => 'final ' + so(c).slice(-4)).join(', '); if (cip50) { await log(env, 'f2', f.slice(-4) + ' B1251 A CIP PEDIU PARA REFAZER: contrato ' + fin + ' → digito a troca de novo com os mesmos dados; o link novo vai com o aviso'); await ext947Nota(env, f, 'A CENTRAL DOS BANCOS (CIP) PEDIU PARA REFAZER A TROCA (contrato ' + fin + '). É erro do sistema deles: não é recusa nem retenção. A nuvem está refazendo com os mesmos dados e manda o link novo sozinha em alguns minutos, com o aviso ao cliente. Não digitar outra, não dizer que foi recusada e não perguntar se o banco antigo ligou.'); return { ok: 1, tx: 'a nuvem refaz a troca com os mesmos dados e manda o link novo', cts }; }   /* B1251 */")
h("nao('a nuvem já refez este contrato uma vez, em ' + rptDM893(+O.t) + (cd ? ', e voltou de novo' : ', e o banco antigo segurou de novo'));",
  "nao(cip50 && O.cip ? 'a nuvem já refez este contrato ' + (+O.nCip || 1) + ' vez(es), a última em ' + rptDM893(+O.t) + ', e a central recusou de novo' /* B1251 */ : 'a nuvem já refez este contrato uma vez, em ' + rptDM893(+O.t) + (cd ? ', e voltou de novo' : ', e o banco antigo segurou de novo'));")
h('if (!perg) { const q30 = tR.map(x => M[portCtK(x.contrato)]).filter(o => o && o.ped);',
  "if (!perg && tR.every(x => M[portCtK(x.contrato)].cip)) { out[g.k] = TX1251(N, tR.length === 1, G.length > 1 || B.length > 1 ? 'd' + (B.length > 1 ? 'os contratos ' + lista(B.map(b => 'd' + b.a + ' ' + b.n)) : um.a + ' ' + um.n) : gb, conta); return; }   /* B1251 */ if (!perg) { const q30 = tR.map(x => M[portCtK(x.contrato)]).filter(o => o && o.ped);")
h("'TROCA REFEITA COM O BANCO QUE COMPROU O CONTRATO, ' + M[foi[0]].ced.nome + ' (' : 'TROCA REFEITA DEPOIS DA RETENÇÃO (')",
  "'TROCA REFEITA COM O BANCO QUE COMPROU O CONTRATO, ' + M[foi[0]].ced.nome + ' (' : foi.length && foi.every(k => M[k].cip) ? 'TROCA REFEITA A PEDIDO DA CENTRAL DOS BANCOS, CIP (' /* B1251 */ : 'TROCA REFEITA DEPOIS DA RETENÇÃO (')")
h("Conte ao cliente o que houve, sem prometer data; a Stefany já foi avisada. Não pergunte se o banco antigo ligou.' : 'TAREFA DA NUVEM — PORTABILIDADE' + (O.bco ?",
  "Conte ao cliente o que houve, sem prometer data; a Stefany já foi avisada. Não pergunte se o banco antigo ligou.' : O.cip ? 'TAREFA DA NUVEM — PORTABILIDADE' + (O.bco ? ' (origem ' + O.bco + ')' : '') + ' nº NC ' + O.ids[0] + ': ' + AG1251('A nuvem tentou refazer sozinha (contrato ' + fin + ') e não deu:', mot) + (op.avisado ? ' O link das outras trocas dele já foi, com o aviso de que esta não passou.' : '') + ' Antes, releia a conversa; não repita o que já saiu.' /* B1251 */ : 'TAREFA DA NUVEM — PORTABILIDADE' + (O.bco ?")
h('{ ver: +q.ver ? 1 : 0, semPerg: +q.semPerg ? 1 : 0, denovo: +q.denovo ? 1 : 0, todos: 1, direto: +q.direto ? 1 : 0,',
  '{ ver: +q.ver ? 1 : 0, semPerg: +q.semPerg || +q.cip ? 1 : 0, cip: +q.cip ? 1 : 0, denovo: +q.denovo ? 1 : 0, todos: 1, direto: +q.direto || +q.cip ? 1 : 0,')
h('  if (!b1176On(env) || hh < 8 || hh >= 20) return n; try { n += await varre1234(env); }',
  '  if (!b1176On(env) || hh < 8 || hh >= 20) return n; try { n += await volta1251(env, ag); } catch (e) {}   /* B1251 */ try { n += await varre1234(env); }')
h('async function varre1176(env) {',
  '/* B1251: a 1ª recusa da CIP chega com a portabilidade antiga ainda sendo reenviada pelo C6. Se a nova não coube por isso, a nuvem olha de 20 em 20 min e refaz uma vez assim que a antiga cair (até 6 dias) */\nasync function volta1251(env, ag) { if (!b1251On(env) || !env.DB) return 0; const lz = await env.DB.prepare("INSERT INTO kv (k, v, exp) VALUES (\'cip1251_t\', \'1\', ?1) ON CONFLICT(k) DO UPDATE SET v = \'1\', exp = ?1 WHERE kv.exp < ?2").bind(ag + 20 * 60000, ag).run(); if (!lz || !lz.meta || !lz.meta.changes) return 0;\n  const rs = ((await env.DB.prepare("SELECT k, v FROM kv WHERE k >= \'ret1176:\' AND k < \'ret1176;\' AND v LIKE \'%\\"viva50\\":1%\' AND v LIKE \'%\\"st\\":\\"falhou\\"%\' LIMIT 30").all()).results) || []; if (!rs.length) return 0; const E = await c6Le(env); if (!E || !E.p) return 0; const visto = new Set(); let n = 0;\n  for (const r of rs) { let O = null; try { O = JSON.parse(r.v); } catch (e) { continue; } if (!O || !O.cip || O.st !== \'falhou\' || visto.has(O.cpf)) continue; if (ag - (+O.t || 0) > 6 * 864e5) { await marca1176(env, [portCtK(O.num)], { viva50: 0 }); continue; } if (!/^REP/i.test(String(((E.p[O.nb50] || {}).s) || \'\'))) continue; visto.add(O.cpf); await marca1176(env, [portCtK(O.num)], { viva50: 0 });\n    const l = await env.DB.prepare(\'SELECT v FROM kv WHERE k = ?1\').bind(\'rpt:\' + O.ids[0]).first(); if (!l || !l.v) continue; const q = await refaz1176(env, JSON.parse(l.v), +O.ids[0], null, { cip: 1, semPerg: 1, direto: 1, denovo: 1, todos: 1 }); n++; await log(env, \'f2\', String(O.fone).slice(-4) + \' B1251: a portabilidade antiga caiu no C6 → \' + (q.ok ? q.tx : \'não refiz: \' + q.mot)); } return n; }\nasync function varre1176(env) {')
h("if (b1215On(env) && (ced15 = ced1215(tx7))) f776 = 'ret';   /* B1215 */ } catch (e7) {} let r76 = null; if (f776 && (hh < 8 || hh >= (f776 === 'ret' && b1176On(env) ? 20 : 21)))",
  "if (b1215On(env) && (ced15 = ced1215(tx7))) f776 = 'ret';   /* B1215 */ if (!f776) f776 = await cip1251(env, R, id, tx7);   /* B1251 */ } catch (e7) {} if (f776 === 'esp') { R.stT = 0; R.prox = ag + 5 * 60000; R.parou = 1; await grava(); break; }   /* B1251: o motivo não foi lido → olho de novo em 5 min, sem mandar para outro banco */ let r76 = null; if (f776 && (hh < 8 || hh >= ((f776 === 'ret' && b1176On(env)) || f776 === 'cip' ? 20 : 21)))")
h("if (f776 === 'ret' && b1176On(env)) { r76 = await refaz1176(env, R, id, d, ced15 ? { ced: ced15 } : null);",
  "if (f776 === 'cip') { const r50 = await refaz1176(env, R, id, d, { cip: 1, semPerg: 1, direto: 1 }); if (r50.esp && (+R.n1176 || 0) < 5) { R.n1176 = (+R.n1176 || 0) + 1; R.f776 = f776; R.stT = 0; R.prox = ag + 10 * 60000; await grava(); await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: a CIP pediu para refazer; ' + r50.mot + ' → tento de novo em 10 min (B1251)'); R.parou = 1; break; } if (!r50.ok && !r50.mudo) { try { await agente(AG1251('A nuvem não refez sozinha porque', r50.mot)); } catch (e) {} } await fim('proposta ' + id + ' ' + ds + ' ' + stg + ' · a CIP pediu para refazer → ' + (r50.ok ? r50.tx : 'não refiz: ' + String(r50.mot).slice(0, 120) + (r50.mudo ? '' : ' → agente chamado')) + ' (B1251)'); R.parou = 1; break; }   /* B1251 */ if (f776 === 'ret' && b1176On(env)) { r76 = await refaz1176(env, R, id, d, ced15 ? { ced: ced15 } : null);")
h("gender: X.sexo === 'F' ? 'FEMININO' : 'MASCULINO', nationality: 'BRASILEIRO' }), benefit:",
  "gender: X.sexo === 'F' ? 'FEMININO' : 'MASCULINO', nationality: 'BRASILEIRO' }, D.doc1251 ? D.doc1251(X.cli.tax_id, end.state) : {}), benefit:")
h('rgCpf: cpf => rgCpf(env, cpf),   /* B594b:',
  "rgCpf: cpf => rgCpf(env, cpf), doc1251: b1251On(env) && String(env.RG_CPF || '1') !== '0' ? doc1251 : null,   /* B1251 */   /* B594b:")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b1251On' not in s, 'o worker já tem a B1251: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1251.json' if '--publicar' in sys.argv else 'hunks-b1251.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
