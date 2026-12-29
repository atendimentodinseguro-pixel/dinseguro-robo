#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1237.json (--json --publicar) e aplica em nuvem/worker.js
# B1237 — O LINK AUTOMÁTICO RESPEITA A NOTA DO AGENTE
#
# Visto em 29/12/2026 (falha 5628, final 8540): o agente digitou a proposta nova, viu que o C6 a pôs no mesmo link de duas velhas e escreveu "⛔ NUVEM: não mandar link nenhum do C6".
# Dois minutos depois o envio automático do link (AG_LINK) mandou o link.
#
# Agora o envio automático lê a nota escrita depois de a proposta nascer, com a mesma leitura dos toques (B978), e entende também "link nenhum" e "link do <banco>" sem número.
# A proposta não fica marcada como resolvida: volta a ser olhada em 15 min. Nota de antes da proposta, ou sobre outra proposta, não segura.
#
# B1237 = 0 volta ao de antes. Contador: b1237_nota.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('async function agLink(env, jaDisparado) {',
  '/* B1237 (plantão 29/12, falha 5628, final 8540): o agente digitou a troca nova, viu que o C6 a pôs no MESMO link de duas propostas velhas que a cliente não pode assinar e escreveu \'⛔ NUVEM: não mandar link nenhum do C6 nem o do aumento QUA…\'; 2 min depois o AG_LINK mandou o link. Agora ele lê a nota do agente escrita depois de a proposta nascer: vale a leitura dos toques (B978) e também \'link nenhum\' e \'link do <banco>\' sem número. A proposta não é marcada como resolvida: volta a ser olhada em 15 min, dentro das 3 h do AG_LINK. Nota de antes da proposta, ou de outra proposta, não segura. B1237 = 0 desliga; contador b1237_nota */\nconst BCO1237 = b => /C6/i.test(b) ? \'C6\' : /FACTA/i.test(b) ? \'FACTA\' : /QUALI/i.test(b) ? \'QUALI\' : /DAYCOVAL/i.test(b) ? \'DAYCOVAL\' : \'\';\nfunction notaLink1237(tx, num, tipo, banco) { const b = BCO1237(String(banco || \'\')); for (const ln of String(tx || \'\').split(\'\\n\')) { const i = ln.search(/⛔\\s*NUVEM\\b[^:\\n]{0,24}:/i); if (i < 0) continue; for (const c of ln.slice(i).split(/;|⛔|\\.\\s+(?=[A-ZÀ-Ú"“])/)) { const m = /\\bn[ãa]o\\s+(?:mand|reenvi|envi)(?:ar|e|ie)\\b([\\s\\S]*)$/i.exec(c); if (!m) continue; const r = m[1].replace(/,?\\s+(?:e|nem)\\s+n[ãa]o\\s+(?!mand|reenvi|envi)[a-zç]+r\\b[\\s\\S]*$/i, \'\');\n  if (!/\\b(?:links?|toques?|lembretes?)\\b/i.test(r)) continue; if (num && r.toUpperCase().includes(String(num).toUpperCase())) return true;\n  const bs = [...r.matchAll(/\\b(C6|FACTA|QUALI\\w*|DAYCOVAL)\\b(?!\\s*,?\\s*(?:n[ºo°.]*\\s*)?(?:QUA)?\\d)/gi)].map(z => BCO1237(z[1])); if (bs.length) { if (b && bs.includes(b)) return true; continue; }   /* fala do banco, sem número: vale só para ele */\n  if (/\\blinks?\\s+nenhum\\b|\\bnenhum\\s+links?\\b/i.test(r) && !/\\bnenhum(?:\\s+links?)?\\s+d[aeo]s?\\s/i.test(r)) return true; if (notaToque978(\'⛔ NUVEM: não mandar \' + r, num, tipo)) return true; } } return false; }\nasync function agLink(env, jaDisparado) {')
h("    if (!(await f2Troca(env, P, P.st, 'link'))) continue;\n    Object.assign(P, { link, proposta: num, propNc: q.id,",
  "    if (String(env.B1237 || '1') !== '0') { const T78 = m => Date.parse(m && m.createdAt) || 0, tp78 = cadProd854(q), n78 = ms.filter(m => m && !m.isRemoved && m.autor === 'comentario' && T78(m) > o.t && !/^\\s*☁/.test(f2TxtMsg(m)) && notaLink1237(f2TxtMsg(m), num, tp78 === 'novo' ? 'margem' : tp78, o.banco)).sort((a, b) => T78(b) - T78(a))[0]; if (n78) { dbg.marc.push(num + ':nota'); try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(kk, 'nota do agente (B1237)', ag + 15 * 60000).run(); const k78 = 'aglk1237_' + num; if (!(await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k78, ag).first())) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k78, String(ag), ag + 864e5).run(); await cntMais(env, 'b1237_nota'); await f2Log(env, P, 'AG_LINK: o link da proposta ' + num + ' NÃO sai, pela nota do agente das ' + hm2(T78(n78)) + ' (B1237)'); } } catch (e) {} continue; } }   /* B1237 */\n    if (!(await f2Troca(env, P, P.st, 'link'))) continue;\n    Object.assign(P, { link, proposta: num, propNc: q.id,")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'notaLink1237' not in s, 'o worker já tem a B1237: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1237.json' if '--publicar' in sys.argv else 'hunks-b1237.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
