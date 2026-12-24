#!/usr/bin/env python3
# Gera tools/deploy/publicar/b858.json e aplica em nuvem/worker.js
# B858 — complemento do cadastro por produto (B854/B855/B857), visto no ar em 23/12 21:45:
# a gravação só achava o contato pela conversa ABERTA do cliente. Quem está com a conversa fechada — justamente quem vai
# ser recontatado — voltava "sem contato": 21 dos 30 clientes da fila estavam em nova tentativa, cada tentativa lendo o
# New Corban para nada, e depois de 3 eram largados. Um deles tinha contato no Zap com etiquetas de três produtos.
# COMO FICA (chave B858; 0 volta à B857):
#  1. o contato é procurado ANTES de ler o New Corban: (a) conversa aberta; (b) id do contato já guardado pela nuvem
#     (zrcid_<telefone>, a mesma gaveta da B806/B833); (c) busca do contato pelo telefone na API do Zap;
#  2. achado por (a) ou (c), o id fica guardado na gaveta para as próximas vezes;
#  3. a gravação é feita direto no contato achado; se o contato lido tiver telefone e nenhum for o do cliente, não grava
#     e apaga a marca guardada (trava contra gravar dado de um cliente no contato de outro);
#  4. sem contato em nenhum dos três caminhos: não lê o New Corban e não tenta de novo em 10 min (o contato não aparece
#     sozinho); quando o cliente voltar a falar, os ganchos da B854 põem ele na fila outra vez.
# Contadores: b858_conversa, b858_gaveta, b858_busca, b858_sem.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B858 (complemento da B854, visto no ar em 23/12 21:45): o cadastro por produto só achava o contato pela conversa ABERTA; cliente com a conversa fechada — quem vai ser recontatado — ficava 'sem contato'. Agora o contato é procurado antes de ler o New Corban: conversa aberta → id guardado (zrcid_<telefone>) → busca pelo telefone; o id achado fica guardado. Sem contato: não lê o New Corban e não tenta de novo. B858 = 0 volta à B857 */\n"
  "const b858On = env => String((env && env.B858) || '1') !== '0';\n"
  "async function cadCid858(env, f) { let cid = '', de = ''; const ok = x => /^[0-9a-f]{24}$/.test(String(x || '')); const alt = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4);\n"
  "  try { const c = await nvConv(env, f); const ct = c && c.contato; const x = String((ct && (ct._id || ct.id)) || ct || ''); if (ok(x)) { cid = x; de = 'conversa'; } } catch (e) {}\n"
  "  if (!cid && env.DB) { for (const k of [f, alt]) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('zrcid_' + k).first(); if (r && ok(r.v)) { cid = String(r.v); de = 'gaveta'; break; } } catch (e) {} } }\n"
  "  if (!cid) { try { const x = await zrAchaContato(env, f); if (ok(x)) { cid = String(x); de = 'busca'; } } catch (e) {} }\n"
  "  try { await cntMais(env, 'b858_' + (de || 'sem')); } catch (e) {}\n"
  "  if (cid && de !== 'gaveta' && env.DB) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('zrcid_' + f, cid, Date.now() + 365 * 864e5).run(); } catch (e) {} }\n"
  "  return cid; }   /* id do contato do Zap: conversa aberta, depois o id guardado, depois a busca pelo telefone */\n"
  "async function cadCampos858(env, cid, f, campos) { try { if (String(env.B741 || '1') === '0') return ''; const quer = {}; for (const k in (campos || {})) { const id = ZR_CT_854[k]; if (id && campos[k] != null && String(campos[k]).trim()) quer[id] = String(campos[k]).replace(/\\s+/g, ' ').trim().slice(0, 140); } if (!Object.keys(quer).length) return '';\n"
  "  const g = await zrGet(env, '/v2/contacts/' + cid); const k = g && g.j && g.j.contact; if (!k || String(k._id || k.id || '') !== cid) return 'contato não lido';\n"
  "  const fs8 = [].concat(k.phones || [], k.phone || [], k.telefone || []).map(x => String((x && (x.phone || x.number)) || x || '').replace(/\\D/g, '')).filter(x => x.length >= 8); const alt = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4);\n"
  "  if (fs8.length && !fs8.some(p => p.endsWith(String(f).slice(-8)))) { try { if (env.DB) await env.DB.prepare('DELETE FROM kv WHERE k IN (?1, ?2) AND v = ?3').bind('zrcid_' + f, 'zrcid_' + alt, cid).run(); } catch (e) {} await log(env, 'erro', String(f).slice(-4) + ' B858 cadastro: o contato guardado é de outro telefone → não gravei e apaguei a marca'); return 'contato de outro telefone'; }\n"
  "  const af = (k.additionalFields && typeof k.additionalFields === 'object') ? k.additionalFields : {}; const muda = Object.keys(quer).filter(x => String(af[x] == null ? '' : af[x]) !== quer[x]); if (!muda.length) return 'já estava';\n"
  "  const r = await fetch(ZR + '/v2/contacts/' + cid, { method: 'PUT', headers: { Authorization: 'Bearer ' + env.ZR_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ additionalFields: Object.assign({}, af, quer) }) }); if (!r.ok) { await log(env, 'erro', String(f).slice(-4) + ' B858 cadastro: HTTP ' + r.status); return 'HTTP ' + r.status; } return 'gravou ' + muda.length; } catch (e) { return 'erro'; } }   /* grava os campos do cadastro por produto direto no contato (sem depender de conversa aberta); nunca apaga campo que já existe */\n"
)

T = [
  ["const CADQ854 = new Map();", AJUDA + "const CADQ854 = new Map();"],
  ["  const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=50'); const L0 = r && Array.isArray(r.data) ? r.data : null; if (!L0) return 'nc'; const L = L0.filter(x => so2(((x || {}).customer || {}).cpf).replace(/^0+/, '') === c);\n  const S857 =",
   "  let cid858 = ''; if (b858On(env)) { cid858 = await cadCid858(env, f); if (!cid858) return 'sem contato'; }   /* B858: sem contato no Zap não gasta leitura do New Corban */\n  const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=50'); const L0 = r && Array.isArray(r.data) ? r.data : null; if (!L0) return 'nc'; const L = L0.filter(x => so2(((x || {}).customer || {}).cpf).replace(/^0+/, '') === c);\n  const S857 ="],
  ["  const w = await zrCampos741(env, f, campos); if (/^(gravou|já estava)/.test(w)) { try { await kvPut1438(env, kh, sg, { expirationTtl: 30 * 86400 }); } catch (e) {}",
   "  const w = cid858 ? await cadCampos858(env, cid858, f, campos) : await zrCampos741(env, f, campos); if (/^(gravou|já estava)/.test(w)) { try { await kvPut1438(env, kh, sg, { expirationTtl: 30 * 86400 }); } catch (e) {}"],
  ["if (/^(sem contato|contato não lido|nc|HTTP|erro)/.test(String(r)) && (+x.v.n || 0) < 3) {",
   "if (/^(sem contato|contato não lido|nc|HTTP|erro)/.test(String(r)) && !(b858On(env) && /^sem contato/.test(String(r))) && (+x.v.n || 0) < 3) {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b858On' not in s, 'o worker já tem a B858 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b858.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
