# gera a B1177 (conserto da B1176: a troca refeita usa o mesmo saldo da proposta que o banco já tinha aceitado): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1177.json
# uso: python3 tools/deploy/gera_b1177.py            (troca nuvem/worker.js no lugar e grava o arquivo de publicação)
#      python3 tools/deploy/gera_b1177.py --ensaio /tmp/worker_b1177.js   (não mexe em nada do repositório: grava só a cópia trocada, para o teste)
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1177.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# 1 — o saldo da proposta retida e a leitura dele na hora de digitar
t("/* ok 1 = a troca está sendo refeita (ja = já estava)", r'''/* B1177 (chat principal 28/12/2026, 1º caso real da B1176, no mesmo dia): a troca refeita saía com o saldo do sistema, e não com o da proposta que o banco já tinha aceitado (feito com o extrato do cliente, que a nuvem só guarda 7 dias). O sistema dizia 2,01% ao mês e o extrato 1,85%: o C6 recusou pela taxa. Agora a troca refeita leva o MESMO saldo da proposta retida e, quando a proposta traz, a mesma taxa do contrato (o Quali calcula o teto do refin com ela); extrato mais novo do cliente continua valendo mais. No pedido pelo console: os outros contratos dele retidos vão juntos mesmo com a régua já encerrada, "denovo": 1 tenta outra vez a que falhou, e o agente recebe o motivo de cada banco. B1177 = 0 volta o saldo do sistema; contador b1177_saldo */
const b1177On = env => String((env && env.B1177) || '1') !== '0';
async function saldo1177(env, job) { const M = await meus1176(env, job, job.so || []), S = {}, X = {}; for (const k of Object.keys(M)) if (+M[k].sr > 0) { S[M[k].num] = +M[k].sr; if (+M[k].tx > 0) X[M[k].num] = +M[k].tx; } const n = Object.keys(S).length; if (!n) return null; try { await cntMais(env, 'b1177_saldo', n); await log(env, 'port', 'PORT …' + String(job.cpf).slice(-4) + ': B1177 troca refeita com o saldo da proposta retida (' + Object.keys(S).map(c => 'final ' + c.slice(-4) + ' R$ ' + portBrl(S[c]) + (X[c] ? ' a ' + String(X[c]).replace('.', ',') + '%' : '')).join(', ') + ')'); } catch (e) {} return { S, X }; }
/* ok 1 = a troca está sendo refeita (ja = já estava)''')
t("  let ng9 = {}; if (job.margNeg != null) ng9 = {", "  if (D.saldo1177) { try { const s77 = await D.saldo1177(job); if (s77) { job.saldoReal = Object.assign({}, job.saldoReal || {}, s77.S); job.taxaReal = Object.assign({}, job.taxaReal || {}, s77.X); } } catch (e) {} }   /* B1177 */\n  let ng9 = {}; if (job.margNeg != null) ng9 = {")
t("ret1176: b1176On(env) ? (job, vivas, textos) =>", "saldo1177: b1176On(env) && b1177On(env) ? job => saldo1177(env, job) : null, ret1176: b1176On(env) ? (job, vivas, textos) =>")

t("saldoReal: job.saldoReal || null, so: Array", "saldoReal: job.saldoReal || null, taxaReal: job.taxaReal || null, so: Array")
t("ncLido: !!NC1, ext: e1, agora: t0 });", "ncLido: !!NC1, ext: e1, agora: t0 }); { const x77 = opts.taxaReal && typeof opts.taxaReal === 'object' && +RL[portCtK(c.contrato)] > 0 ? +chv(opts.taxaReal)[portCtK(c.contrato)] || 0 : 0; if (S.ok && x77 >= 0.5 && x77 <= 3) S.taxa = x77; }   /* B1177 */")

# 2 — refaz1176: tentar de novo a que falhou, juntar as já encerradas (só pelo console), o refin certo de cada contrato e o saldo guardado
t("const O = await kvJ('ret1176:' + n0); if (O) return", "const denovo = r => !!(r && op.denovo && r.st === 'falhou'), O = await kvJ('ret1176:' + n0); if (O && !denovo(O)) return")
t("itens = [{ x: eu, ct: ct0, refin: R.refin, bco: R.bco }];", "refDe = (x, i) => { const q = L.filter(y => /^Refin da Port$/i.test(String((((y || {}).proposal || {}).product || {}).name || '')) && Math.abs(criou(y) - criou(x)) < 10 * 60000 && Math.abs((+y.proposal.installment_amount || 0) - (+x.proposal.installment_amount || 0)) < 0.01); return q.length && !q.some(y => +y.id === +i) ? q[0].id : i; }, itens = [{ x: eu, ct: ct0, refin: refDe(eu, R.refin), bco: R.bco }];")
t("const l = await kvJ('rpt:' + x.id); if (!l || l.fim) continue;", "const l = await kvJ('rpt:' + x.id); if (!l || (l.fim && !(op.todos && /reten[cç]/i.test(String(l.fim))))) continue;")
t("|| await kvJ('ret1176:' + k)) continue; itens.push({ x, ct: c, refin: l.refin, bco: l.bco }); }", "|| (r => r && !denovo(r))(await kvJ('ret1176:' + k))) continue; itens.push({ x, ct: c, refin: refDe(x, l.refin), bco: l.bco }); }")
t("return nao('a digitação da troca pela nuvem está desligada'); if (op.ver)", "return nao('a digitação da troca pela nuvem está desligada'); const sr = {}, tx = {}; if (b1177On(env)) { let ex = null; try { ex = D.extCtr ? await D.extCtr(f, cts) : null; } catch (e) {} const tem = new Set((Array.isArray(ex) ? ex : []).map(x => portCtK(x && x.contrato))); for (const y of itens) if (+y.ct.outstanding_balance > 0 && !tem.has(portCtK(y.ct.number))) { sr[portCtK(y.ct.number)] = +y.ct.outstanding_balance; if (+y.ct.rate >= 0.5 && +y.ct.rate <= 3) tx[portCtK(y.ct.number)] = +y.ct.rate; } }   /* B1177 */ if (op.ver)")
t("troco: val(y.refin), de: y.bco || y.ct.origin_bank_name || '' })) };", "troco: val(y.refin), saldo: sr[portCtK(y.ct.number)] || 0, taxa: tx[portCtK(y.ct.number)] || 0, de: y.bco || y.ct.origin_bank_name || '' })) };")
t("try { if (await kvJ('ret1176:' + n0)) return { ok: 1, ja: 1, tx: 'a troca já foi refeita' };", "try { const O2 = await kvJ('ret1176:' + n0); if (O2 && !denovo(O2)) return { ok: 1, ja: 1, tx: 'a troca já foi refeita' };")
t("conv: String(R.conv || ''), perg: op.semPerg ? 0 : 1 }), ag + 45 * 864e5).run();", "conv: String(R.conv || ''), perg: op.semPerg ? 0 : 1, sr: sr[portCtK(y.ct.number)] || 0, tx: tx[portCtK(y.ct.number)] || 0 }), ag + 45 * 864e5).run(); if (op.denovo) for (const y of itens) await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('ret1176v:' + y.x.id).run();")
t("{ ver: +q.ver ? 1 : 0, semPerg: +q.semPerg ? 1 : 0 })", "{ ver: +q.ver ? 1 : 0, semPerg: +q.semPerg ? 1 : 0, denovo: +q.denovo ? 1 : 0, todos: 1 })")

# 3 — o motivo de cada banco chega ao agente; o texto não diz mais "um pouco"
t(".replace(/^os contratos que o cliente escolheu \\([^)]*\\) não tiveram oferta no banco$/, 'nenhum banco deu oferta'", ".replace(/^(?:os contratos que o cliente escolheu \\([^)]*\\) não tiveram oferta no banco|nenhum banco deu oferta)$/, 'nenhum banco deu oferta'")
t("mas não deu: ' + String(mot).slice(0, 160) + '. '", "mas não deu: ' + String(mot).slice(0, 320) + '. '")
t("{ st: 'falhou', mot: String(mot).slice(0, 200), tF: ag }", "{ st: 'falhou', mot: String(mot).slice(0, 320), tF: ag }")
t("O valor mudou um pouco porque o banco refez a conta hoje.", "O valor mudou porque o banco refez a conta hoje.")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1177: %d trechos' % len(H))
