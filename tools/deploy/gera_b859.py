#!/usr/bin/env python3
# Gera tools/deploy/publicar/b859.json e aplica em nuvem/worker.js
# B859 — SONDA (só leitura) da busca de contato na API do Zap. Pendência antiga da passagem ("ANZR_ACHA: a busca de contato
# da API pública do Zap — /v2/contacts?search= e ?phone= — IGNORA o filtro, devolve sempre os 10 primeiros. Falta achar o
# parâmetro certo") que agora trava também o cadastro por produto: em 23/12 21:56 um cliente com contato no Zap e a
# conversa fechada ficou "sem contato" na B858 (o conector acha o mesmo contato pelo telefone).
# O QUE FAZ: uma vez (marca no D1, 3 dias), pega na gaveta zrcid_ um telefone com id de contato CONHECIDO e sem conversa
# aberta e pergunta à API, só com GET, por ~45 caminhos e parâmetros diferentes. Guarda em kv 'sonda859', para cada um: o
# HTTP, quantos itens vieram, se o id conhecido veio na resposta e se a resposta é a mesma lista de sempre (filtro
# ignorado). Não grava nada no Zap, não fala com cliente, não guarda telefone nem nome no resultado.
# Chave B859 (0 desliga). Depois de lida a resposta, a rota que funcionar entra na busca de contato (outra publicação).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B859 SONDA (só leitura, uma vez): acha qual caminho/parâmetro da API do Zap devolve o contato pelo telefone — a busca de hoje (/v2/contacts?search= e ?phone=) ignora o filtro e por isso cliente com a conversa fechada fica 'sem contato' (cadastro por produto, anúncio). Usa um telefone da gaveta zrcid_ (id conhecido) sem conversa aberta; só GET; resultado em kv 'sonda859' sem telefone nem nome. B859 = 0 desliga */\n"
  "const ROTAS859 = ['/v2/contacts', '/v2/contacts?search=<8>', '/v2/contacts?q=<8>', '/v2/contacts?query=<8>', '/v2/contacts?term=<8>', '/v2/contacts?text=<8>', '/v2/contacts?keyword=<8>', '/v2/contacts?filter=<8>', '/v2/contacts?name=<8>', '/v2/contacts?search=<f>', '/v2/contacts?q=<f>', '/v2/contacts?phone=<f>', '/v2/contacts?phone=<a>', '/v2/contacts?phones=<f>', '/v2/contacts?number=<f>', '/v2/contacts?telefone=<f>', '/v2/contacts?chatId=<f>', '/v2/contacts?limit=100&search=<8>', '/v2/contacts?page=1&limit=100&q=<8>', '/v2/contacts/phone/<f>', '/v2/contacts/phone/<a>', '/v2/contacts/chatId/<f>', '/v2/contacts/number/<f>', '/v2/contacts/by-phone/<f>', '/v2/contacts/find?phone=<f>', '/v2/contacts/search/<8>', '/v2/contacts/search?q=<8>', '/v2/contacts/search?search=<8>', '/api/v2/contacts?search=<8>', '/api/v2/contacts?q=<8>', '/api/v2/contacts?phone=<f>', '/api/v2/contacts/chatId/<f>', '/api/v2/contacts/phone/<f>', '/api/v2/conversations/chatId/<f>?closed=true', '/api/v2/conversations/chatId/<a>?closed=true', '/api/v2/conversations/chatId/<f>?isFechado=true', '/api/v2/conversations/chatId/<f>?includeClosed=true', '/api/v2/conversations/chatId/<f>?status=closed', '/api/v2/conversations/chatId/<f>?status=all', '/api/v2/conversations/chatId/<f>?all=true', '/api/v2/conversations/chatId/<f>?fechadas=true', '/api/v2/conversations?chatId=<f>', '/api/v2/conversations?chatId=<f>&closed=true', '/api/v2/conversations?search=<8>&closed=true', '/api/v2/conversations/closed/chatId/<f>'];\n"
  "async function sonda859(env) { try { if (globalThis.__sonda859 || String(env.B859 || '1') === '0' || !env.DB || !env.ZR_API_KEY) return 0; const ag = Date.now(); const ja = await env.DB.prepare(\"SELECT k FROM kv WHERE k = 'sonda859' AND exp > ?1\").bind(ag).first(); if (ja) { globalThis.__sonda859 = 1; return 0; }\n"
  "  await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('sonda859', ?1, ?2)\").bind(JSON.stringify({ t: ag, st: 'rodando' }), ag + 3 * 864e5).run(); globalThis.__sonda859 = 1;   /* a marca vai antes: a sonda roda uma vez só, mesmo se for cortada no meio */\n"
  "  const q = await env.DB.prepare(\"SELECT k, v FROM kv WHERE k >= 'zrcid_55' AND k < 'zrcid_56' ORDER BY exp ASC LIMIT 60\").all(); const G = ((q && q.results) || []).map(x => ({ f: String(x.k).slice(6), cid: String(x.v) })).filter(x => /^55\\d{10,11}$/.test(x.f) && /^[0-9a-f]{24}$/.test(x.cid));\n"
  "  let alvo = null, olhei = 0; for (const x of G.slice(0, 12)) { olhei++; let c = null; try { c = await nvConv(env, x.f); } catch (e) {} if (!c) { alvo = x; break; } } const semConversa = !!alvo; if (!alvo) alvo = G[0] || null;\n"
  "  if (!alvo) { await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('sonda859', ?1, ?2)\").bind(JSON.stringify({ t: ag, st: 'sem telefone com id guardado para testar' }), ag + 3 * 864e5).run(); return 0; }\n"
  "  const f = alvo.f, a = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4), o8 = f.slice(-8); const lista = j => { if (!j) return null; for (const k of ['contacts', 'conversations', 'items', 'data', 'results', 'docs']) { const v = j[k]; if (Array.isArray(v)) return v; if (v && Array.isArray(v.items)) return v.items; if (v && Array.isArray(v.contacts)) return v.contacts; } return Array.isArray(j) ? j : null; };\n"
  "  const R = []; let base = ''; for (const rota of ROTAS859) { let http = 0, n = -1, achou = 0, igual = 0, chaves = ''; try { const g = await zrGet(env, rota.replace('<f>', f).replace('<a>', a).replace('<8>', o8)); http = +(g && g.http) || 0; const j = g && g.j; const L = lista(j); n = L ? L.length : -1; const tx = j ? JSON.stringify(j) : ''; achou = tx.includes(alvo.cid) ? 1 : 0; const p0 = L && L[0] ? String(L[0]._id || L[0].id || '') : ''; if (rota === '/v2/contacts') base = p0; else if (p0 && base && p0 === base && n > 1) igual = 1; chaves = j && typeof j === 'object' && !Array.isArray(j) ? Object.keys(j).slice(0, 6).join(',') : ''; } catch (e) { http = -1; } R.push({ r: rota, h: http, n, a: achou, i: igual, k: chaves.slice(0, 60) }); }\n"
  "  const bons = R.filter(x => x.a && !x.i && x.h === 200 && x.r !== '/v2/contacts' && x.n <= 5).map(x => x.r);   /* 'bom' = trouxe o id certo numa resposta curta (até 5 itens ou um objeto só), que não é a lista de sempre */ await env.DB.prepare(\"INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('sonda859', ?1, ?2)\").bind(JSON.stringify({ t: ag, st: 'pronta', semConversa, olhei, bons, R }).slice(0, 60000), ag + 3 * 864e5).run();\n"
  "  await log(env, 'anuncio', 'B859 sonda da busca de contato do Zap: ' + R.length + ' caminhos testados com um telefone de id conhecido' + (semConversa ? ' e sem conversa aberta' : '') + ' → ' + (bons.length ? 'devolveram o contato certo: ' + bons.slice(0, 6).join(' · ') : 'NENHUM devolveu o contato filtrado') + ' (detalhe em kv sonda859)'); return R.length; } catch (e) { return 0; } }\n"
)

T = [
  ["const CADQ854 = new Map();", AJUDA + "const CADQ854 = new Map();"],
  ["const JOBF = { cadRoda854: e => cadRoda854(e),", "const JOBF = { sonda859: e => sonda859(e), cadRoda854: e => cadRoda854(e),"],
  ["ctx.waitUntil(jobQ(env, 'cadRoda854').catch(() => {}));   /* B854 */", "ctx.waitUntil(jobQ(env, 'cadRoda854').catch(() => {}));   /* B854 */ if (String(env.B859 || '1') !== '0') ctx.waitUntil(jobQ(env, 'sonda859').catch(() => {}));   /* B859: sonda de uma vez só */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'sonda859' not in s, 'o worker já tem a B859 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b859.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
