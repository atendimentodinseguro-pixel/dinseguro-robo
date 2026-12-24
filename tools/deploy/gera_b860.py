#!/usr/bin/env python3
# Gera tools/deploy/publicar/b860.json e aplica em nuvem/worker.js
# B860 — duas coisas vistas no ar em 23/12 depois das 22h, as duas no cadastro por produto (B854…B858):
# (1) CONTATO DE QUEM ESTÁ COM A CONVERSA FECHADA. A sonda B859 (22:09) testou 45 caminhos da API do Zap com um telefone de
#     id conhecido e sem conversa aberta: só UM devolveu o contato certo —
#         GET /api/v2/conversations/chatId/<telefone>?includeClosed=true   (HTTP 200, { conversation: { contato … } })
#     Os filtros da lista de contatos (?search=, ?phone=, ?q=…) são ignorados ou dão erro; os outros jeitos de pedir a
#     conversa fechada dão 404. Agora:
#       · cadCid858 (cadastro por produto): conversa aberta → id guardado → CONVERSA FECHADA (novo) → busca antiga;
#       · zrAchaContato (anúncio/B800, pendência antiga "falta achar o parâmetro certo"): tenta a conversa fechada antes da
#         busca antiga. B860_ACHA = 0 desliga só essa parte.
#     Se a conversa devolvida trouxer chatId e ele não for do mesmo telefone (8 últimos dígitos), não vale.
#     Contadores: b858_fechada (cadastro) e b860_acha (anúncio).
# (2) PROPOSTA VELHA QUE NUNCA ANDOU. O New Corban guarda como "aguardando assinatura" proposta de quase um ano atrás (o
#     banco já venceu); a linha saiu "R$ 29 mil · esperando assinatura (15/01)" e entrou no "pode pegar" do Total. Agora
#     proposta sem assinatura há mais de 60 dias e proposta assinada/em andamento há mais de 150 dias não entram no
#     cadastro; e data com mais de 300 dias sai com o ano (dd/mm/aa). B860_VELHA = 0 desliga só essa parte.
# (3) A sonda B859 sai do relógio (já respondeu); a função fica.
# Chave B860 (0 volta à B858 no contato).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B860 (sonda B859 de 23/12 22:09): o único caminho da API do Zap que devolve o contato de quem está com a conversa FECHADA é GET /api/v2/conversations/chatId/<telefone>?includeClosed=true. Usado no cadastro por produto (cadCid858) e na busca de contato do anúncio (zrAchaContato; B860_ACHA = 0 desliga só essa). B860 = 0 volta ao de antes */\n"
  "const b860On = env => String((env && env.B860) || '1') !== '0';\n"
  "async function zrContatoFechada860(env, fone) { const f = String(fone || '').replace(/\\D/g, ''); const ok = x => /^[0-9a-f]{24}$/.test(String(x || '')); const o8 = f.slice(-8);\n"
  "  for (const v of [f, f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4)]) { if (!/^55\\d{10,11}$/.test(v)) continue; try { const r = await zrGet(env, '/api/v2/conversations/chatId/' + v + '?includeClosed=true'); const c = r && r.http === 200 && r.j && (r.j.conversation || (Array.isArray(r.j.conversations) && r.j.conversations[0])); if (!c) continue; const ch = String(c.chatId || '').replace(/\\D/g, ''); if (ch.length >= 10 && !ch.endsWith(o8)) continue; const ct = c.contato; const cid = String((ct && (ct._id || ct.id)) || ct || ''); if (ok(cid)) return cid; } catch (e) {} } return ''; }   /* id do contato pela conversa do telefone, aberta OU fechada (com e sem o 9); conversa de outro telefone não vale */\n"
)

T = [
  ["const CADQ854 = new Map();", AJUDA + "const CADQ854 = new Map();"],
  ["  if (!cid) { try { const x = await zrAchaContato(env, f); if (ok(x)) { cid = String(x); de = 'busca'; } } catch (e) {} }\n",
   "  if (!cid && b860On(env)) { try { const x = await zrContatoFechada860(env, f); if (ok(x)) { cid = String(x); de = 'fechada'; } } catch (e) {} }   /* B860: a conversa fechada do telefone traz o contato */\n"
   "  if (!cid) { try { const x = await zrAchaContato(env, f, { ja860: b860On(env) }); if (ok(x)) { cid = String(x); de = 'busca'; } } catch (e) {} }\n"],
  ["async function zrAchaContato(env, fone) { const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 10) return '';",
   "async function zrAchaContato(env, fone, o860) { const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 10) return ''; if (b860On(env) && String(env.B860_ACHA || '1') !== '0' && !(o860 && o860.ja860)) { try { const x860 = await zrContatoFechada860(env, f); if (x860) { try { await cntMais(env, 'b860_acha'); } catch (e) {} return x860; } } catch (e) {} }   /* B860: primeiro a conversa (aberta ou fechada) do telefone — os filtros da lista de contatos são ignorados pela API */"],
  ["const dd = t => { const d = new Date((+t || ag) - 3 * 3600000).toISOString(); return d.slice(8, 10) + '/' + d.slice(5, 7); };",
   "const dd = t => { const d = new Date((+t || ag) - 3 * 3600000).toISOString(); return d.slice(8, 10) + '/' + d.slice(5, 7) + (o855 && o855.velha && ag - (+t || ag) > 300 * 864e5 ? '/' + d.slice(2, 4) : ''); };   /* B860: data com mais de 300 dias sai com o ano */"],
  ["for (const x of (L || [])) { const k = cadProd854(x); if (!k) continue; const pp = x.proposal || {}, D = x.dates || {};",
   "for (const x of (L || [])) { const k = cadProd854(x); if (!k) continue; const pp = x.proposal || {}, D = x.dates || {}; if (o855 && o855.velha) { const t860 = dt(D.created_at), st860 = String(x.stage || ''); if (t860 > 0 && ((st860 === 'awaiting_formalization' && ag - t860 > 60 * 864e5) || (st860 === 'in_progress' && ag - t860 > 150 * 864e5))) continue; }   /* B860: proposta sem assinatura há mais de 60 dias, ou em andamento há mais de 150, o banco já venceu — o New Corban é que não atualizou */"],
  ["{ ordem: String(env.B855 || '1') !== '0', valor: b857On(env) }", "{ ordem: String(env.B855 || '1') !== '0', valor: b857On(env), velha: String(env.B860_VELHA || '1') !== '0' }"],
  [" if (String(env.B859 || '1') !== '0') ctx.waitUntil(jobQ(env, 'sonda859').catch(() => {}));   /* B859: sonda de uma vez só */",
   "   /* B859: a sonda rodou em 23/12 22:09 (resultado em kv sonda859) e saiu do relógio na B860; a função fica na tabela de rotinas */"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b860On' not in s, 'o worker já tem a B860 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b860.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
