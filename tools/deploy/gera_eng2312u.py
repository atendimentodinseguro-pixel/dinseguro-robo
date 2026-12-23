# PORT_NOTA (engenheiro 23/12, falha 3923): gera os trechos e aplica no worker.js. uso: python3 tools/deploy/gera_eng2312u.py --json
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
NOVO = r'''/* PORT_NOTA (engenheiro 23/12, falha 3923, final 0463): o cliente escolheu a troca, em seguida perguntou outro prazo, e o agente deixou 3 notas "⛔ NUVEM: não digitar a troca antes do sim dele"; a nuvem não lia a nota e, passados os 30 min do extrato, digitou e mandou o link. Agora, antes de digitar a troca, lê as notas do agente escritas DEPOIS do aceite: tem essa ordem → não digita. Com o sim do cliente, o PEDIDO TROCA (aceite novo) libera. Conversa não lida em 2 tentativas → segue como antes, com registro. PORT_NOTA = 0 desliga */
const SEG_NOTA_RE = /⛔\s*NUVEM\s*:[^\n]*?\bn[ãa]o\s+digit(?:ar|e)\s+(?:nem\s+)?(?:nada\b|(?:(?:a|as|essa|esta)\s+)?(?:troca|portabilidade)s?\b)/i;
async function portSegNota(env, job) { if (String(env.PORT_NOTA || '1') === '0') return ''; const f9 = f13(job.foneP || job.fone); const desde = +job.segDe || Math.max(+job.t0 || 0, +job.tExtrato || 0); if (!desde) return ''; let ms = null;
  for (let i = 0; i < 2 && !ms; i++) { if (i) await dorme2(+env.PORT_NOTA_MS || 2000); try { const c = await nvConv(env, f9); if (c && c._id) ms = await f2ConvZapPag(env, String(c._id), desde); } catch (e) {} }
  if (!ms) { try { await log(env, 'f2', f9.slice(-4) + ' PORT_NOTA: não consegui ler as notas da conversa antes de digitar a troca → segue como antes'); } catch (e) {} return ''; }
  const m = ms.find(x => x && x.autor === 'comentario' && (Date.parse(x.createdAt) || 0) > desde && /AGENTE NUVEM/.test(f2TxtMsg(x)) && SEG_NOTA_RE.test(f2TxtMsg(x))); if (!m) return ''; job.segDe = desde; try { await cntMais(env, 'port_nota'); } catch (e) {} return 'nota do agente das ' + hm2(Date.parse(m.createdAt)) + ' manda não digitar a troca'; }
'''
T = [
  ["// ---------- ligação com a nuvem (env) ----------", NOVO + "// ---------- ligação com a nuvem (env) ----------"],
  ["return e9 ? 'o agente encerrou depois do aceite: ' + e9.mot : ''; } : null, b798:", "return e9 ? 'o agente encerrou depois do aceite: ' + e9.mot : await portSegNota(env, job); } : null, b798:"],
  ["'TROCA NÃO DIGITADA — ' + q9 + '. Se o cliente voltar atrás com palavras claras: tirar a etiqueta 00 K e pedir TROCA de novo.')", "'TROCA NÃO DIGITADA — ' + q9 + (/^nota do agente/.test(q9) ? '. Quando o cliente disser SIM com palavras claras: PEDIDO TROCA (com o número do contrato) que a nuvem digita.' : '. Se o cliente voltar atrás com palavras claras: tirar a etiqueta 00 K e pedir TROCA de novo.'))"],
  ["job.estado = 'extrato'; job.tExtrato = D.agora(); job.soExtrato = b.soExtrato ? 1 : 0;", "job.estado = 'extrato'; job.tExtrato = D.agora(); delete job.segDe; job.soExtrato = b.soExtrato ? 1 : 0;"],
  ["job.ops = []; job.estado = 'extrato'; job.tExtrato = D.agora(); job.extratoOk = 1; delete job.tEnviou;", "job.ops = []; job.estado = 'extrato'; job.tExtrato = D.agora(); delete job.segDe; job.extratoOk = 1; delete job.tEnviou;"],
  ["job.estado = 'extrato'; job.extratoOk = 1; job.tExtrato = D.agora(); await D.jobPoe(job); return { ok: true, motivo: 'vai digitar", "job.estado = 'extrato'; job.extratoOk = 1; job.tExtrato = D.agora(); delete job.segDe; await D.jobPoe(job); return { ok: true, motivo: 'vai digitar"],
]
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90]); s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/eng2312u.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
