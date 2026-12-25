#!/usr/bin/env python3
# Gera o arquivo de trechos da B923 e aplica em nuvem/worker.js (engenheiro da nuvem, 25/12, falha 4133, final 6771)
# (a) o "SIM" que responde a uma pergunta do AGENTE sobre outra coisa (a troca) não é aceite do bônus do aumento: não digita, chama o agente.
# (b) B829: "pode desconsiderar aquele link" de proposta que NÃO CABE na margem, na mesma mensagem que já segue a venda, não é desaconselhar.
# B923 = 0 desliga as duas.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "async function aumTrata(env, fone, tx, o) {"
F = r"""/* B923 (engenheiro 25/12, falha 4133, final 6771): bônus do aumento oferecido às 08:38; às 09:03 o agente ofereceu a TROCA ("responder SIM") e o "Sim" do cliente digitou o AUMENTO. Agora, se a última mensagem nossa antes do SIM é do agente (sem a marca da nuvem), saiu depois da oferta e não fala do aumento/bônus → não digita, chama o agente. Leitura falhou → como antes. B923 = 0 desliga */
async function aumSimDeOutra923(env, A) { try { if (String(env.B923 || '1') === '0' || !/^[0-9a-f]{24}$/.test(String(A.conv || ''))) return ''; const g = await zrGet(env, '/api/v2/conversations/' + A.conv + '/messages'); if (!g || g.http !== 200 || !g.j) return ''; const L = (g.j.messages || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && f2TxtMsg(m)).sort((a, b) => (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0)); const u = L[L.length - 1]; if (!u) return ''; const t = f2TxtMsg(u); if (t.includes(MARCA) || (Date.parse(u.createdAt) || 0) <= (+A.tNos || 0) || /aument|b[ôo]nus/i.test(t)) return ''; return t.replace(/\s+/g, ' ').trim().slice(-110); } catch (e) { return ''; } }
"""
A2 = "    if (AUM_SIM.test(tx)) { await aumLog(env, A, 'cliente ACEITOU: \"'"
G = r"""    if (AUM_SIM.test(tx)) { const p923 = await aumSimDeOutra923(env, A); if (p923) { await aumPoe(env, A); await aumLog(env, A, 'B923: "' + tx.slice(0, 20) + '" responde à pergunta do agente, não à oferta do aumento → não digitei; agente chamado'); try { await cntMais(env, 'b923_outra'); } catch (e) {} await aumAgente(env, A, 'O cliente respondeu "' + tx.slice(0, 20) + '" à SUA última mensagem ("…' + p923 + '"), não à oferta do aumento: a nuvem NÃO digitou o aumento. Siga o que você perguntou.'); return true; } }   /* B923 */
"""
A3 = "if (nota) return /\\b00 k\\b/.test(n)"
H = r"""if (!nota && String(env.B923 || '1') !== '0' && /\b(nao vai sair|nao cabe|ja ocupa)\b/.test(n) && /\b(posso|vamos|quer que eu)\b[^?]*\?/.test(n)) tx = n = n.replace(/\bpode desconsiderar (o|esse|este|aquele) link\b/g, ' ');   /* B923 */ """
T = [[A1, F + A1], [A2, G + A2], [A3, H + A3]]
s = W.read_text(encoding='utf-8')
assert 'B923' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a)
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
d = raiz / ('tools/deploy/publicar/b923.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b923.json')
d.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', d.name, len(T))
