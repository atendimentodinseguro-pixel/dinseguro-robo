#!/usr/bin/env python3
# B935 (engenheiro da nuvem 25/12, falhas 4185 e 4183): dois alarmes falsos. Nenhum texto a cliente.
#  (1) B829: "pode desconsiderar o link ANTERIOR" na mensagem que JÁ traz o link novo não é desaconselhar (regra de 22/12 13:14).
#  (2) PRONTO, NÃO PUBLICADO (hunks-b935-zelador.json; espera o OK, junto com o ZEL_OUTRACONV de 19/12, que não está no ar) — Zelador: o toque saiu na OUTRA conversa aberta do cliente (número guardado com/sem o 9) e a conferência só via uma.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem' / 'worker.js'
A1 = "function b829Fp(env, tx, nota) { if (String(env.B829_FP || '1') === '0') return tx; let n = b829N(tx);"
N1 = A1 + r""" if (!nota && String(env.B935 || '1') !== '0' && (String(tx || '').match(/https?:\/\/\S+/g) || []).some(u => !/youtu|gov\.br|wa\.me|whatsapp/i.test(u)) && /\bpode desconsiderar (o|esse|este|aquele) link (anterior|antigo|velho|de antes)\b/.test(n)) tx = n = n.replace(/\bpode desconsiderar (o|esse|este|aquele) link (anterior|antigo|velho|de antes)\b/g, ' ');   /* B935 (engenheiro 25/12, falha 4185): link refeito — a mesma mensagem traz o link NOVO e manda desconsiderar o ANTERIOR (regra de 22/12 13:14). O resto do texto continua lido. B935 = 0 desliga */
"""
A2 = "viu2 = String(c2._id); } } catch (e) {} }   /* ZEL_OUTRACONV"
N2 = "viu2 = String(c2._id); } if (!viu2 && String(env.B935 || '1') !== '0') viu2 = await zelOutra935(env, r.fone, String(c._id), ag); } catch (e) {} }   /* ZEL_OUTRACONV"
A3 = "async function nvConv(env, fone) {"
N3 = r"""/* B935 (engenheiro 25/12, falha 4183): o cliente tem 2 conversas abertas, uma guardada com o 9 e outra sem; o nvConv para na 1ª forma do número. Aqui olha as duas, só para conferir se o toque saiu (não manda nada). B935 = 0 desliga */
async function zelOutra935(env, fone, conv, ag) { const f = String(fone || '').replace(/\D/g, ''); const ja = new Set([String(conv)]); for (const v of [f, f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4)]) { if (!/^55\d{10,11}$/.test(v)) continue; const r = await zrGet(env, '/api/v2/conversations/chatId/' + v); const L = r.j ? [r.j.conversation].concat(Array.isArray(r.j.conversations) ? r.j.conversations : []) : []; for (const x of L) { if (!x || !x._id || ja.has(String(x._id)) || ja.size > 5) continue; ja.add(String(x._id)); const g = await zrGet(env, '/api/v2/conversations/' + x._id + '/messages'); if (((g && g.j && g.j.messages) || []).some(m => m && !['usuario', 'system', 'comentario'].includes(m.autor) && (Date.parse(m.createdAt) || 0) > ag - 120000)) return String(x._id); } } return ''; }
""" + A3
T = [[A2, N2], [A3, N3]] if '--zelador' in sys.argv else [[A1, N1]]
s = W.read_text(encoding='utf-8'); assert N1 not in s or '--zelador' in sys.argv
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
d = raiz / ('tools/deploy/publicar/b935a.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b935-zelador.json')
d.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8'); print('ok', d.name)
