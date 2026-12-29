# gera a B1220 (conferência dos avisos da portabilidade: o limite de 25 conversas por rodada e os avisos segurados de propósito viravam alarme falso): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1220.json
# uso: python3 tools/deploy/gera_b1220.py   ·   --ensaio /tmp/worker_b1220.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1220.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# 1. as funções novas, antes da conferência
t("async function conf1126Faz(env, ag) {", r'''/* B1220 (chat principal 29/12/2026, rodada das 11h conferida cliente por cliente: 11 apontados, 10 alarmes falsos e 1 de verdade, que virou a B1221). (1) A rodada lia no máximo 25 conversas; com 51 avisos previstos, quem ficou depois da 25ª saía como "não achei a entrega" mesmo tendo recebido o Dia 1 às 10h05 (7 casos). Agora lê até 60 (B1220_LER), e conversa que não foi lida vai para "não consegui conferir", nunca para "sem aviso". (2) Aviso segurado de propósito não é falta (3 casos): cliente que espera cancelamento ou está com a 00 K (cancel773) e, no desbloqueio e na anuência, nota do agente que manda não cobrar (radar978). B1220 = 0 volta; contadores b1220_seg e b1220_naoli */
const b1220On = env => String((env && env.B1220) || '1') !== '0' && String((env && env.B1151) || '1') !== '0', ler1220 = env => b1220On(env) ? Math.max(25, Math.min(120, +((env || {}).B1220_LER) || 60)) : 25;
async function separa1220(env, rel, naoLi, ag) { rel.seg = []; rel.naoLi = 0; if (!b1220On(env)) return rel; const fica = []; let n = 0;
  for (const o of rel.sem) { let pq = ''; try { if (await cancel773(env, f13(o.fone))) pq = 'espera cancelamento ou está com a 00 K'; } catch (e) {} if (!pq && (o.k === 'dbq' || o.k === 'anu') && n < 12) { n++; try { if (await radar978(env, f13(o.fone), o.k === 'dbq' ? 'desbloqueio' : 'anuencia')) pq = 'a nota do agente manda não cobrar'; } catch (e) {} }
    if (pq) { rel.seg.push({ nm: o.nm, fone: o.fone, k: o.k, pq }); rel.prev--; continue; } if (naoLi.has(o.fone)) { rel.naoLi++; rel.prev--; continue; } fica.push(o); }
  rel.sem = fica; try { if (rel.seg.length) await cntMais(env, 'b1220_seg', rel.seg.length); if (rel.naoLi) await cntMais(env, 'b1220_naoli', rel.naoLi); } catch (e) {} return rel; }
async function conf1126Faz(env, ag) {''')

# 2. quem ficou sem leitura
t("let rel = conf1126Monta(recs, LT, P, ag, c893), n = 0, achou = 0, muda = 0, nv = 0, na = 0;", "let rel = conf1126Monta(recs, LT, P, ag, c893), n = 0, achou = 0, muda = 0, nv = 0, na = 0; const naoLi = new Set();   /* B1220 */")
t("for (const o of rel.sem) { if (n >= 25) continue; const cvs = [];", "for (const o of rel.sem) { if (n >= ler1220(env)) { naoLi.add(o.fone); continue; } const cvs = [];")
t("if (!cvs.length) continue; n++; let viu = false;", "if (!cvs.length) continue; n++; let viu = false, leu = 0;")
t("const M = (g && g.http === 200 && g.j && g.j.messages) || [];", "const M = (g && g.http === 200 && g.j && g.j.messages) || []; if (g && g.http === 200 && g.j) leu++;")
t("else if (tz) P.ult[o.fone] = Math.max(+P.ult[o.fone] || 0, tz); } catch (e) {} }   /* (1) */", "else if (tz) P.ult[o.fone] = Math.max(+P.ult[o.fone] || 0, tz); } catch (e) {} }   /* (1) */ if (!viu && !leu) naoLi.add(o.fone);")
t("if (n || muda) rel = conf1126Monta(recs, LT, P, ag, c893); rel.lidas = n;", "if (n || muda) rel = conf1126Monta(recs, LT, P, ag, c893); rel = await separa1220(env, rel, naoLi, ag); rel.lidas = n;")

# 3. o que fica guardado e o texto
t("antes: rel.antes || 0 }, fases: rel.fases,", "antes: rel.antes || 0, seg: (rel.seg || []).length, naoLi: rel.naoLi || 0 }, seg: (rel.seg || []).slice(0, 40), fases: rel.fases,")
t("if (rel.risco) P.push('Com avisos parados por oferta do banco antigo: ' + rel.risco + '.');", "if ((rel.seg || []).length) P.push('Segurados de propósito (cancelamento, 00 K ou nota do agente): ' + rel.seg.length + '.'); if (rel.naoLi) P.push('Não consegui conferir: ' + rel.naoLi + '.'); if (rel.risco) P.push('Com avisos parados por oferta do banco antigo: ' + rel.risco + '.');")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1220: %d trechos' % len(H))
