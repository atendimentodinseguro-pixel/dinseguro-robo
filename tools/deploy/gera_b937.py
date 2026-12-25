#!/usr/bin/env python3
# Gera o arquivo de trechos da B937 e aplica em nuvem/worker.js
# B937 (plantão do engenheiro 25/12, rodada das 14:53; visto na conversa do cliente final 6185): o mesmo link da troca saiu 2 vezes
#   em 88 s — às 16:02 pela própria troca (PORT LINK) e às 16:03 pela AG_LINK, como "proposta digitada fora da nuvem".
#   A AG_LINK já pula a troca/refin da própria nuvem, mas media a idade pelo NASCIMENTO do registro (t0): registro reusado
#   (cliente que já tinha trocado antes e fez outra troca hoje) passava de 24 h e era tratado como se não existisse.
#   Agora também pula quando o NÚMERO da proposta está no registro da troca, qualquer que seja a idade dele, e a troca vai mandar
#   o link (ainda sem marca de envio) ou já mandou ESTE link. Marca de envio velha (caso final 8737 de 24/12: a troca não mandaria
#   sozinha e foi a AG_LINK que entregou o link), "mandar à mão" e registro encerrado (erro, fim, cancelado, recusado) → como era.
#   Os 3 clientes com link em dobro (24 e 25/12) eram registro reusado. Só deixa de mandar mensagem repetida; nada novo a cliente.
#   Chave B937 = 0 volta ao que era. Contador b937_segurou; 1 linha por proposta no log:f2.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A1 = "if (J && !/erro|fim|cancel|recus/i.test(String(J.estado || '')) && ag - (+J.t0 || +J.t || ag) < 86400000) vivo = 1; } catch (e) {} } if (vivo) continue; }"
N1 = (
"const e937 = J ? String(J.estado || '') : ''; if (J && !/erro|fim|cancel|recus/i.test(e937) && ag - (+J.t0 || +J.t || ag) < 86400000) vivo = 1; else if (J && String(env.B937 || '1') !== '0' && /^(digitando|digitado|link|enviado)$/.test(e937)) { const o937 = (Array.isArray(J.ops) ? J.ops : []).find(x => x && !x.erro && (x.propostas || []).map(String).includes(num)); const t937 = o937 ? (+o937.t || +J.tDig || 0) : 0; if (o937 && (e937 === 'enviado' ? (+J.tEnviou || 0) >= t937 : !J.tEnviou)) { vivo = 1; try { const k937 = 'aglk937_' + num; if (!(await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k937, ag).first())) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k937, String(ag), ag + 864e5).run(); await cntMais(env, 'b937_segurou'); await f2Log(env, P, 'B937: a proposta ' + num + ' é da troca da própria nuvem (' + e937 + ') → o AG_LINK não manda o link por cima'); } } catch (er937) {} } } } catch (e) {} } if (vivo) continue; }   /* B937 (plantão 25/12, final 6185): registro de troca reusado depois de 24 h não era reconhecido e o cliente recebia o mesmo link 2 vezes. Só segura quando a troca vai mandar (sem marca de envio) ou já mandou ESTE link; marca de envio velha → o AG_LINK manda, como antes. B937 = 0 desliga */"
)
T = [[A1, N1]]
s = W.read_text(encoding='utf-8')
assert 'B937' not in s and 'b937' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b937.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b937.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name)
