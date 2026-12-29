# gera a B1187 (troca refeita no mesmo dia: o New Corban barra a chave de envio repetida, mesmo quando o 1º envio já morreu): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1187.json
# uso: python3 tools/deploy/gera_b1187.py   ·   --ensaio /tmp/worker_b1187.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1187.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# as duas funções novas, ao lado das da B1042
t("async function portEnvia(D, banco, L, X, job) {", r'''/* B1187 (chat principal 28/12/2026; 2 casos reais no mesmo dia: final 5315 às 19:25 e 19:47, final 6183 às 21:28): a chave de envio da troca é 'cliente + banco + contrato + dia'. Ela existe para não digitar em dobro, mas quando o 1º envio do dia já tinha morrido (o banco recusou ou reprovou), o pedido refeito no mesmo dia levava a mesma chave e o New Corban respondia 'Esta operação já foi enviada com dados diferentes', sem chegar ao banco: a troca parava e o cliente ficava sem o link. Agora, só nessa resposta, a nuvem confere que o envio anterior terminou e que o New Corban não mostra portabilidade viva desses contratos em banco nenhum, e então manda uma vez com chave nova. Na dúvida (lista não lida, contrato ilegível, operação ainda rodando, envio de menos de 5 min) fica como era. E o pedido 'de novo' da B1177 aceita a troca que parou à noite, sem esperar a volta das 8h que a marca como falhou. B1187 = 0 desliga; contador b1187_chave */
const b1187On = env => String((env && env.B1187) || '1') !== '0', REP1187 = /j[áa]\s+foi\s+enviada\s+com\s+dados\s+diferentes/i;
async function guarda1187(env, idem, op) { try { const ag = Date.now(); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('idk1187:' + idem, JSON.stringify({ t: ag, op: String(op || '') }), ag + 2 * 864e5).run(); } catch (e) {} }
async function solta1187(env, idem, cpf, cts) { try { const ag = Date.now(), quer = new Set((cts || []).map(portCtK).filter(Boolean)), cN = so2(cpf).replace(/^0+/, ''); if (!quer.size || cN.length < 8) return false;
  const q = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('idk1187:' + idem, ag).first(); if (q && q.v) { const v = JSON.parse(q.v); if (ag - (+v.t || ag) < 5 * 60000) return false; if (v.op) { const j = await ncReq2(env, 'GET', '/integrations/operations/' + v.op); if (!/^(completed|failed)$/.test(String((((j && j.data) || j) || {}).status || ''))) return false; } }
  const r = await ncReq2(env, 'GET', '/proposals?search=' + cN + '&search_type=cpf&per_page=50'); if (!r || !Array.isArray(r.data)) return false;
  const morta = x => x.stage === 'canceled' || /REPROV|CANCEL|RECUS/i.test(String((x.bank_reference || {}).bank_status || '')), viva = r.data.filter(x => x && !morta(x) && [3, 10].includes(+(((x.proposal || {}).product || {}).id))); if (viva.length > 10) return false;
  for (const x of viva) { let c = x.contracts; if (!(c || []).length) { const d = await ncReq2(env, 'GET', '/proposals/' + x.id); c = (((d && d.data) || d) || {}).contracts; } const n = (c || []).map(y => portCtK(y && y.number)).filter(Boolean); if (!n.length || n.some(k => quer.has(k))) return false; }
  try { await cntMais(env, 'b1187_chave'); } catch (e) {} return true; } catch (e) { return false; } }
async function portEnvia(D, banco, L, X, job) {''')

# o pedido "de novo" (console) da troca refeita depois da retenção aceita também a que parou à noite: a volta que marca 'falhou' só roda das 8h às 20h
t("const denovo = r => !!(r && op.denovo && r.st === 'falhou'), O = await kvJ('ret1176:' + n0);",
  "const jp1187 = op.denovo && b1187On(env) ? await kvJ('portjob:' + cpf) : null, parou1187 = !!jp1187 && jp1187.estado === 'erro', denovo = r => !!(r && op.denovo && (r.st === 'falhou' || (parou1187 && r.st === 'fila'))), O = await kvJ('ret1176:' + n0);   /* B1187 */")

# o envio: barrado pela chave repetida → confere e manda uma vez com chave nova; e guarda a hora e a operação de cada envio aceito
t("op.erro = 'envio: ' + String((e && e.message) || e).slice(0, 200); await cai1042(op.erro); return op; }",
  "op.erro = 'envio: ' + String((e && e.message) || e).slice(0, 200); if (D.digita === true && D.solta1187 && REP1187.test(op.erro) && await D.solta1187(idem1042, X.cli.tax_id, ct)) { try { corpo.idempotency_key = idem1042 + '-n' + Math.floor(D.agora() / 1000).toString(36); r = await D.nc('POST', path, corpo); delete op.erro; op.nova1187 = 1; if (D.log) await D.log('PORT DIGITA …' + String(X.cli.tax_id).slice(-4) + ': B1187 o envio anterior de hoje ao ' + banco + ' já tinha morrido, sem portabilidade viva no New Corban → mandei de novo com chave nova'); } catch (e2) { if (r === null) op.erro = 'envio: ' + String((e2 && e2.message) || e2).slice(0, 200); } }   /* B1187 */ if (op.erro) { await cai1042(op.erro); return op; } }")
t("op.opId = d0.operation_id || d0.id || null; if (!op.opId) { op.erro = 'resposta sem operation_id'; return op; }",
  "op.opId = d0.operation_id || d0.id || null; if (!op.opId) { op.erro = 'resposta sem operation_id'; return op; } if (D.guarda1187) await D.guarda1187(idem1042, op.opId);   /* B1187 */")
t("dvAg: b948On(env) ? dvAg948 : null, chave1042:", "dvAg: b948On(env) ? dvAg948 : null, solta1187: b1187On(env) && env.DB ? (i, c, n) => solta1187(env, i, c, n) : null, guarda1187: b1187On(env) && env.DB ? (i, o) => guarda1187(env, i, o) : null, chave1042:")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1187: %d trechos' % len(H))
