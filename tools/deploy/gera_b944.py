#!/usr/bin/env python3
# Gera tools/deploy/publicar/b944.json (ou outro destino em argv[1]) e aplica no nuvem/worker.js.
# B944 (25/12, chat principal; Stefany 18:42 "praticamente quase todas as portas do C6 estão na Flex 5, que é a que menos rentabiliza… é erro
#  da nossa configuração ou só cabe essa taxa?") — a troca saía com a taxa errada e com a tabela errada. Quatro acertos:
#  1. EXTRATO: a leitura usada pela troca perdia 105 de 351 contratos ativos (69 extratos de 2 dias; só 19 com a lista completa): todo contrato
#     do Mercantil, PAN, QI, Banrisul e Banco Seguro (nome do banco em 5 linhas, ou número terminado em "123-4", que parecia código de banco), e
#     lia o valor emprestado no lugar da parcela quando ela passa de R$ 1.000. Sem o contrato do extrato, a conta ia para a taxa padrão de 1,50%
#     do New Corban → saldo alto → ponderada baixa → só Flex 4/5. A leitura completa da B658 (coluna por coluna) já lia certo: agora ela completa
#     a lista. Suspenso ("Suspe" + "nso" em 2 linhas) também passa a ser lido (era 0 de 12). Conferido contra o total que o próprio extrato
#     declara: 63 de 69 completos (antes 19); nos outros 6 falta só o suspenso, que a leitura já guardada não trazia. Nenhum contrato a mais.
#  2. TABELA: Flex 1, 2 e 3 do C6 pagam sobre o bruto E sobre o líquido; sem a divisão no arquivo de comissão, a comissão ficava vazia e elas iam
#     para o fim da fila (a nuvem escolhia a Flex 4/5 mesmo quando cabia a 3, a 2 ou a 1). A divisão passa a vir no arquivo (repositório fechado);
#     aqui, se um dia faltar de novo, vale o MÍNIMO garantido (% total sobre o menor entre saldo e troco), nunca o fim da fila.
#  3. INVALIDEZ no C6: a lista de tabelas de refin ia cortada em 8 pelo código, e a Flex 5 ficava de fora. As "Web" vão primeiro.
#  4. MEDIDA (não muda a conta): mais da metade das trocas sai sem o extrato e aí continua a taxa padrão. A nuvem passa a guardar, por contrato da troca,
#     a taxa que cada fonte dizia (kv med944:<contrato>), para comparar com o saldo que volta da CIP. B944_MEDE = 0 desliga só isto.
#  Chave B944 = 0 desliga. Contador b944_ext (contratos que só a leitura completa trouxe). Nenhum texto novo a cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1a. as funções novas (antes da lista de nomes dos bancos) ----
V1 = "const BANCO_NOME = { '001': 'Banco do Brasil', '012': 'Inbursa',"
N1 = r"""/* B944 (Stefany 25/12 18:42 'quase todas as portas do C6 estão na Flex 5 … muito importante para a operação ficar saudável'): a leitura dos contratos usada pela troca (extratoCtr1687) perdia todo contrato do Mercantil, PAN, QI, Banrisul e Banco Seguro e lia o valor emprestado no lugar da parcela acima de R$ 1.000; a leitura completa (extTab1687) lê certo e agora completa a lista. Sem o contrato do extrato a troca ia pela taxa padrão de 1,50% do New Corban e só cabia a Flex 4/5. B944 = 0 desliga */
const b944On = env => String((((env || (typeof ENV892 === 'undefined' ? null : ENV892)) || {}).B944) || '1') !== '0';
const NB944 = [[/^MERCA/, '389'], [/^DO ESTAD.*RIO GRAND/, '041'], [/^DO ESTAD.*SERGI/, '047'], [/^DO ESTAD.*PARA\b/, '037'], [/^C6/, '626'], [/^COOPE.*SICRED/, '748'], [/^COOPE.*(SICOOB|DO BRASI)/, '756'], [/^PAN\b/, '623'], [/^SEGUR/, '081'], [/^AGIBA/, '121'], [/^INBUR/, '012'], [/^BRADE/, '237'], [/^ITAU/, '341'], [/^DAYCO/, '707'], [/^PINE/, '643'], [/^BMG/, '318'], [/^SAFRA/, '422'], [/^DIGIO/, '954'], [/^DO BRASI/, '001']];
/* código do banco na leitura completa: o nome da linha vem primeiro ("BANCO MERCA NTIL…" sem o código, que ficou na linha de cima); senão o 1º "123 - NOME" (o "041 -" solto no fim é da linha de baixo) */
function banco944(t) { const x = portNorm(t).replace(/^BANCO (?=\d{3} ?-|BANCO )/, '').trim(); const n = x.match(/^BANCO (.+)$/); if (n) { const a = NB944.find(z => z[0].test(n[1])); if (a) return a[1]; } const m = x.match(/(\d{3}) ?- ?[A-Z]/); return m ? m[1] : ''; }
/* linhas ativas e suspensas da leitura completa, no formato dos contratos da troca. Linha que não fecha (duas grudadas, como "AtivoSuspe" das leituras guardadas antes da B944, sem data, sem parcela) fica de fora */
function tab944(tab) { const out = []; const dt = s => { const m = String(s || '').match(/\d{2}\/\d{4}/g); return m && m.length === 1 ? m[0] : ''; }; const rs = s => { const t = String(s || ''), q = t.match(/R\$\s*\d[\d.]*,\d{2}/g); return q && q.length === 1 && t.split('R$').length === 2 ? parseFloat(q[0].replace(/[^\d,]/g, '').replace(',', '.')) || 0 : 0; }; const pc = s => { const q = String(s || '').match(/\d{1,2},\d{2}/g); return q && q.length === 1 ? +q[0].replace(',', '.') : null; };
  for (const r of ((tab && tab.emprestimos) || [])) { if (!r || r.tabela !== 'ativo') continue; const sit = String(r.sit || ''); if (!/Ativo|Suspe/i.test(sit) || (/Ativo/i.test(sit) && /Suspe/i.test(sit))) continue; const cab = /^(SITUA)?ÇÃO/.test(sit) || /^\s*[A-Za-z]/.test(String(r.inicio || '')); let ct = String(r.contrato || '').replace(/\s+/g, ''); if (cab) ct = ct.replace(/^(CONTRA)?TO(?=[0-9A-Za-z])/, '');   /* 1ª linha da página: o título da coluna vem grudado */
    const q = String(r.qtde || '').match(/^\D*(\d{1,3})$/); const x = { contrato: ct, banco: banco944(r.banco), ini: dt(r.inicio), fim: dt(r.fim), total: q ? +q[1] : 0, parcela: rs(r.parcela), emprestado: rs(r.emprestado), cetM: pc(r.cetM), jurM: pc(r.jurM), sit: /Suspe/i.test(sit) ? 'Suspenso' : 'Ativo' }; if (!/\d{3}/.test(ct) || !x.ini || !x.fim || !(x.parcela > 0) || !(x.total > 0) || x.total > 120) continue; const cb = Object.values(r).join(' ').match(/CBC\s*:?\s*(\d{3})/i); if (cb) x.cbc = cb[1]; out.push(x); }
  return out; }
const mesmo944 = (a, b) => { const x = portCtK(a.contrato), y = portCtK(b.contrato); if (!x || !y) return false; if (x === y) return true; return Math.min(x.length, y.length) >= 6 && (x.endsWith(y) || y.endsWith(x) || x.startsWith(y) || y.startsWith(x)) && (Math.abs((+a.parcela || 0) - (+b.parcela || 0)) < 0.02 || (a.fim === b.fim && a.ini === b.ini)); };
function ctr944(ctr, tab, env) { const C = Array.isArray(ctr) ? ctr : []; if (!b944On(env)) return C; const T = tab944(tab); if (!T.length) return C; const out = [], us = new Set(); for (const c of C) { const i = T.findIndex((t, k) => !us.has(k) && mesmo944(c, t)); if (i < 0) { out.push(c); continue; } us.add(i); const t = T[i]; const igual = portCtK(c.contrato) === portCtK(t.contrato) && Math.abs((+c.parcela || 0) - t.parcela) < 0.02 && +c.total === t.total; out.push(igual ? c : Object.assign({}, t, c.cbc ? { cbc: c.cbc } : {})); }   /* mesmo contrato lido diferente (número cortado ou com o título grudado, valor no lugar da parcela) → vale a leitura completa, com a origem da antiga */ T.forEach((t, k) => { if (!us.has(k)) out.push(Object.assign({ tab944: 1 }, t)); }); return out; }
"""
P.append((V1, N1 + V1))

# ---- 1b. suspenso partido em duas linhas ----
V2 = "&& /^\\s*(Ativo|Suspens|Exclu|Encerr|Liquid|Reserv)/i.test(i[2])).sort((a, b) => b[1] - a[1]);"
N2 = "&& (b944On() ? /^\\s*(Ativo|Suspe|Exclu|Encerr|Liquid|Reserv)/i : /^\\s*(Ativo|Suspens|Exclu|Encerr|Liquid|Reserv)/i).test(i[2])).sort((a, b) => b[1] - a[1]);   /* B944: \"Suspe\" + \"nso\" vêm em 2 linhas */"
P.append((V2, N2))

# ---- 1c. a leitura nova já sai completa ----
V3 = "try { R.tab = extTab1687(pags); } catch (e) { R.tab = { emprestimos: [], cartoes: [] }; }"
N3 = V3 + " try { R.ctr = ctr944(R.ctr, R.tab); } catch (e) {}   /* B944 */"
P.append((V3, N3))

# ---- 1d. a leitura já guardada (até 48 h) é completada na hora de usar ----
V4 = "if (E9 && E9.ok && Array.isArray(E9.ctr) && b931On(env) && String(env.B931_CENT || '1') !== '0') E9.ctr.cent931 = cent931(E9);"
N4 = "if (E9 && E9.ok && Array.isArray(E9.ctr)) { try { E9.ctr = ctr944(E9.ctr, E9.tab, env); const n944 = E9.ctr.filter(c => c.tab944).length; if (n944) await cntMais(env, 'b944_ext'); } catch (e) {} }   /* B944 */ " + V4
P.append((V4, N4))

# ---- 2. comissão mista sem a divisão no arquivo: mínimo garantido ----
V5 = "if (cx.pB == null || cx.pL == null || !(sp > 0)) return null; return portN2((sp * cx.pB"
N5 = "if (!(sp > 0)) return null; if (cx.pB == null || cx.pL == null) { if (!b944On() || !(+cx.pct > 0)) return null; o.comPiso = 1; return portN2(Math.min(sp, +o.troco || 0) * cx.pct / 100); }   /* B944: sem a divisão, vale o mínimo garantido (nunca o fim da fila) */ return portN2((sp * cx.pB"
P.append((V5, N5))
V6 = "if (o.comRS != null && +o.comRS < +D.comMin) R.recusas.push("
N6 = "if (o.comRS != null && !o.comPiso && +o.comRS < +D.comMin) R.recusas.push("
P.append((V6, N6))

# ---- 3. invalidez no C6: as tabelas Web primeiro (a Flex 5 ficava fora das 8) ----
V7 = "/^(FLEX|NORMAL)/.test(portFam(Rf[k].n))); if (pi) dados.table_id = +pi;"
N7 = "/^(FLEX|NORMAL)/.test(portFam(Rf[k].n))); if (b944On()) fx.sort((a, b) => (/PLUS/.test(portNorm(Rf[a].n)) ? 1 : 0) - (/PLUS/.test(portNorm(Rf[b].n)) ? 1 : 0));   /* B944: Web antes de Web Plus — cortando em 8 a Flex 5 ficava de fora */ if (pi) dados.table_id = +pi;"
P.append((V7, N7))

# ---- 4. guarda a taxa de cada fonte por contrato da troca (só medida, para resolver depois as trocas sem extrato) ----
V8 = "ext: e1, agora: t0 }); const i = R.contratos.findIndex(x => String(x.contrato) === String(c.contrato));"
N8 = "ext: e1, agora: t0 }); if (D.med944 && opts.fone) { try { await D.med944(c.contrato, { b: String(c.banco || ''), p: +c.parcela || 0, tot: +c.total || 0, n: S.n, f: String(S.fonte || S.motivo || '').slice(0, 40), t: S.taxa, s: S.saldo, fc: [+c.taxa || 0, +c.valor || 0, +c.quitacao || 0, +c.restantes || 0], mc: m1 ? [+m1.taxa || 0, +m1.valor || 0, +m1.saldoMc || 0, +m1.restantes || 0] : null, nc: nc1 ? [+nc1.taxa || 0, nc1.padrao ? 1 : 0, +nc1.saldoNc || 0, +nc1.restantes || 0] : null, ex: e1 ? [+e1.emprestado || 0, e1.cetM, e1.jurM, e1.ini, e1.fim] : null }); } catch (e) {} }   /* B944: taxa de cada fonte (só guarda, não muda a conta) */ const i = R.contratos.findIndex(x => String(x.contrato) === String(c.contrato));"
P.append((V8, N8))
V9 = "extCtr: String(env.PORT_SALDO_EXT || '1') === '0' ? null : async fone =>"
N9 = "med944: !b944On(env) || String(env.B944_MEDE || '1') === '0' || !env.DB ? null : async (ct, x) => { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('med944:' + portCtK(ct), JSON.stringify(Object.assign({ q: Date.now() }, x)), Date.now() + 30 * 864e5).run(); },   /* B944: mais da metade das trocas sai sem o extrato, com a taxa padrão de 1,50% do New Corban; guardando a taxa que cada fonte dizia dá para comparar com o saldo que volta da CIP e escolher a melhor. B944_MEDE = 0 desliga */ " + V9
P.append((V9, N9))

if "/* B944: Web antes" in s:
    print('worker.js já tem a B944: só gero o arquivo de trechos')
else:
    for i, (v, n) in enumerate(P, 1):
        c = s.count(v)
        assert c == 1, f'trecho {i}: aparece {c} vez(es)'
        s = s.replace(v, n)
    arq.write_text(s, encoding='utf-8')
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz / 'tools' / 'deploy' / 'publicar' / 'b944.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
