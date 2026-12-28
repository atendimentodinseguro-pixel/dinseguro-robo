# gera a B1151 (conserto da conferência dos avisos da portabilidade, B1126): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1151.json
# uso: python3 tools/deploy/gera_b1151.py            (troca nuvem/worker.js no lugar e grava o arquivo de publicação)
#      python3 tools/deploy/gera_b1151.py --ensaio /tmp/worker_b1151.js   (não mexe em nada do repositório: grava só a cópia trocada, para o teste)
import json, os, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1151.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# ---- 1) troca cancelada ou paga no New Corban não é "prazo vencido"
v = "let k = ''; try { k = conf1126Fase(R, ag, (LT || {})[String(R.num || '')] || [], c893); } catch (e) { k = ''; } if (!k) continue;"
t(v, v + " if (k === 'venc' && (P.fech || {})[String(R.id)]) k = 'canc';   /* B1151: cancelada ou paga no New Corban não é prazo vencido */")
# ---- 2) o "prazo vencido" leva os números das trocas, para a conferência ler a situação delas no New Corban
t("if (V.length) rel.venc.push({ nm: o.nm, fone: f, n: V.length, fimP: Math.min(...V.map(x => x.fimP || ag)) });",
  "if (V.length) rel.venc.push({ nm: o.nm, fone: f, n: V.length, fimP: Math.min(...V.map(x => x.fimP || ag)), ids: V.map(x => String((x.R || {}).id || '')).filter(Boolean).slice(0, 4) });")
# ---- 3) contador novo: quem já tinha recebido o aviso deste Dia em dia anterior
t("const rel = { t: ag, cli: 0, prev: 0, ok: 0, sem: [], venc: [], risco: 0, naoMexer: 0, fases: {} }, urg =",
  "const rel = { t: ag, cli: 0, prev: 0, ok: 0, sem: [], venc: [], risco: 0, naoMexer: 0, antes: 0, fases: {} }, urg =")
# ---- 4) Dia que a régua já mandou em dia anterior não é falta; quem fica na lista leva o Dia e o passo da régua
t("    rel.sem.push({ nm: o.nm, fone: f, k: x.k, conv: o.conv, pq: conf1126Porque(x, P, ag, f8), ult: Math.max(0, +((P.ult || {})[f] || 0), ...W.map(w => +w.t || 0)) }); }",
  "    const ps = +((x.R || {}).passo) || 0; if (P.b1151 && x.dia && ps >= x.dia && (+((P.antes || {})[f] || 0) || ((P.wa || {})[f8] || []).some(w => +w.t < +P.ini && new RegExp('Dia\\\\s*' + x.dia + '\\\\s*de\\\\s*5', 'i').test(String((w && w.tx) || ''))))) { rel.prev--; rel.antes++; continue; }   /* B1151: o aviso deste Dia já saiu em dia anterior (o banco informou outra data e a contagem voltou) — a régua não repete e isso não é falta */\n"
  "    rel.sem.push({ nm: o.nm, fone: f, k: x.k, conv: o.conv, dia: x.dia || 0, ps, pq: conf1126Porque(x, P, ag, f8), ult: Math.max(0, +((P.ult || {})[f] || 0), ...W.map(w => +w.t || 0)) }); }")
# ---- 5) o texto conta esses casos numa linha
v = "if (rel.risco) P.push('Com avisos parados por oferta do banco antigo: ' + rel.risco + '.');"
t(v, "if (rel.antes) P.push('Já tinham recebido o aviso deste dia antes (o banco mudou a data): ' + rel.antes + '.'); " + v)
# ---- 6) a leitura: chave, entregas do WhatsApp Web com o começo do texto (12 dias) e as três consultas novas
t("/* lê o que a conferência precisa (só leitura) e monta */",
  "/* lê o que a conferência precisa (só leitura) e monta */\n"
  "/* B1151 (28/12, 1ª rodada real da B1126 às 11h, conferida cliente por cliente: 12 apontados, 12 alarmes falsos e 1 'prazo vencido' que era troca cancelada). Três consertos, todos só de leitura:\n"
  "   (1) a conferência lia a conversa guardada na régua (a de quando a troca nasceu); o cliente tinha voltado em conversa nova e era nela que estavam o 'Dia N', a anuência ou a fala do agente (11 casos). Agora procura primeiro a conversa de AGORA pelo telefone (nvConv, a mesma que a régua usa para mandar) e só depois a guardada;\n"
  "   (2) 'Dia N' que a régua já tinha mandado em dia anterior (o banco informou outra data do saldo e a contagem voltou) não é falta: procura o 'Dia N de 5' nas entregas do WhatsApp Web e nas conversas dos últimos 12 dias (até 6 clientes por rodada) e conta à parte;\n"
  "   (3) troca que deu 'prazo vencido' tem a situação lida no New Corban (até 8 por rodada): cancelada ou paga sai da lista.\n"
  "   B1151 = 0 volta ao comportamento da B1126 */")
t("async function conf1126Faz(env, ag) { const c893 = b893C(env), ini = rptDia893(ag) + 3 * 3600000, P = { ini, wa: {}, fila: {}, zap: {}, ult: {}, nm: {} };",
  "async function conf1126Faz(env, ag) { const c893 = b893C(env), ini = rptDia893(ag) + 3 * 3600000, b1151 = String(env.B1151 || '1') !== '0', P = { ini, wa: {}, fila: {}, zap: {}, ult: {}, nm: {}, antes: {}, fech: {}, b1151 };")
t("try { const q = await env.DB.prepare(\"SELECT f8, t, de FROM lt WHERE k >= 'wa|' AND k < 'wa}' AND t > ?1 ORDER BY t DESC LIMIT 5000\").bind(ag - 8 * 864e5).all(); for (const l of ((q && q.results) || [])) { const f8 = String(l.f8 || ''); if (f8.length !== 8) continue; (P.wa[f8] = P.wa[f8] || []).push({ t: +l.t || 0, cod: String(l.de || '').replace(/^.*·\\s*/, '') }); } } catch (e) {}",
  "try { const q = await env.DB.prepare(\"SELECT f8, t, de, substr(tx, 1, 60) AS tx FROM lt WHERE k >= 'wa|' AND k < 'wa}' AND t > ?1 ORDER BY t DESC LIMIT 5000\").bind(ag - (b1151 ? 12 : 8) * 864e5).all(); for (const l of ((q && q.results) || [])) { const f8 = String(l.f8 || ''); if (f8.length !== 8) continue; (P.wa[f8] = P.wa[f8] || []).push({ t: +l.t || 0, cod: String(l.de || '').replace(/^.*·\\s*/, ''), tx: String(l.tx || '') }); } } catch (e) {}")
t("  let rel = conf1126Monta(recs, LT, P, ag, c893), n = 0, achou = 0;\n"
  "  for (const o of rel.sem) { if (n >= 25 || !o.conv) continue; n++; try { const g = await zrGet(env, '/api/v2/conversations/' + o.conv + '/messages'); const M = (g && g.http === 200 && g.j && g.j.messages) || []; const tz = Math.max(0, ...M.filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(String(m.autor)) && conf1126Vale(f2TxtMsg(m))).map(m => Date.parse(m.createdAt) || 0)); if (tz >= ini) { P.zap[o.fone] = tz; achou++; } else if (tz) P.ult[o.fone] = tz; } catch (e) {} }\n"
  "  if (n) rel = conf1126Monta(recs, LT, P, ag, c893); rel.lidas = n; rel.zap = achou; return rel; }",
  "  let rel = conf1126Monta(recs, LT, P, ag, c893), n = 0, achou = 0, muda = 0, nv = 0, na = 0; const nosso = m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(String(m.autor));\n"
  "  if (b1151) for (const o of rel.venc) for (const id of (o.ids || [])) { if (nv >= 8) break; nv++; try { const det = await ncReq2(env, 'GET', '/proposals/' + id), stg = String((((det && det.data) || det || {}).stage) || ''); if (/^(canceled|paid)$/.test(stg)) { P.fech[String(id)] = 1; muda++; } } catch (e) {} }   /* (3) */\n"
  "  for (const o of rel.sem) { if (n >= 25) continue; const cvs = []; if (b1151) { try { const c = await nvConv(env, o.fone); if (c && /^[0-9a-f]{24}$/.test(String(c._id || ''))) cvs.push(String(c._id)); } catch (e) {} } if (o.conv && !cvs.includes(String(o.conv))) cvs.push(String(o.conv)); if (!cvs.length) continue; n++; let viu = false;\n"
  "    for (const cv of cvs) { try { const g = await zrGet(env, '/api/v2/conversations/' + cv + '/messages'); const M = (g && g.http === 200 && g.j && g.j.messages) || []; const tz = Math.max(0, ...M.filter(m => nosso(m) && conf1126Vale(f2TxtMsg(m))).map(m => Date.parse(m.createdAt) || 0)); if (tz >= ini) { P.zap[o.fone] = tz; achou++; viu = true; break; } else if (tz) P.ult[o.fone] = Math.max(+P.ult[o.fone] || 0, tz); } catch (e) {} }   /* (1) */\n"
  "    if (!viu && b1151 && o.dia && o.ps >= o.dia && na < 6) { na++; const re = new RegExp('Dia\\\\s*' + o.dia + '\\\\s*de\\\\s*5', 'i'); for (const cv of cvs) { try { const all = (await f2ConvZapPag(env, cv, ag - 12 * 864e5)) || []; const ta = Math.max(0, ...all.filter(m => nosso(m) && re.test(f2TxtMsg(m))).map(m => Date.parse(m.createdAt) || 0)); if (ta && ta < ini) { P.antes[o.fone] = ta; muda++; break; } } catch (e) {} } } }   /* (2) */\n"
  "  if (n || muda) rel = conf1126Monta(recs, LT, P, ag, c893); rel.lidas = n; rel.zap = achou; return rel; }")
# ---- 8) rodada calada: enquanto ninguem conferir com cliente de verdade, a conferencia roda e guarda tudo, mas nao vai ao WhatsApp da Stefany
v = "async function conf1126(env) { try { if (!b1126On(env) || !env.DB) return 0;"
t(v,
  "/* B1151, rodada CALADA (regra da Stefany de 28/12: resumo novo para o WhatsApp dela roda calado e é conferido com cliente de verdade antes de chegar a ela). Enquanto não for solta, a conferência faz tudo, guarda o resultado e o texto em kv conf1126:<dia>:<hora> e escreve no registro pf, mas não manda nada a ela. Soltar depois de conferir: kv b1151_solta = 1 (ou variável B1151_SOLTA = 1). B1151 = 0 volta ao comportamento da B1126 (manda). Na dúvida (banco falhou), fica calada */\n"
  "async function calada1151(env) { if (String(env.B1151 || '1') === '0' || String(env.B1151_SOLTA || '0') === '1') return 0; try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('b1151_solta').first(); return r && String(r.v) === '1' ? 0 : 1; } catch (e) { return 1; } }\n" + v)
t("const rel = await conf1126Faz(env, ag), X = conf1126Texto(rel, hora); J = { t: ag, hora, st: 'feito',",
  "const rel = await conf1126Faz(env, ag), X = conf1126Texto(rel, hora), calada = await calada1151(env); J = { t: ag, hora, st: 'feito', calada,")
t("ent: (rel.prev || rel.venc.length) ? 0 : -1 }; await poe(J);", "ent: (rel.prev || rel.venc.length) && !calada ? 0 : -1 }; await poe(J);")
t("(J.ent === -1 ? ' · nada a avisar' : '') + ' (B1126)'); }", "(calada ? ' · RODADA CALADA (B1151): não foi à Stefany' : J.ent === -1 ? ' · nada a avisar' : '') + ' (B1126)'); }")
# ---- 7) o registro guarda o contador novo
t("naoMexer: rel.naoMexer, lidas: rel.lidas || 0, zap: rel.zap || 0 }, fases: rel.fases,",
  "naoMexer: rel.naoMexer, lidas: rel.lidas || 0, zap: rel.zap || 0, antes: rel.antes || 0 }, fases: rel.fases,")

if ensaio:
    open(ensaio, 'w', encoding='utf-8').write(s); print('b1151 (ensaio): %d trechos → %s' % (len(H), ensaio))
else:
    open(J, 'w', encoding='utf-8').write(json.dumps(H, ensure_ascii=False, indent=1)); open(W, 'w', encoding='utf-8').write(s); print('b1151: %d trechos' % len(H))
