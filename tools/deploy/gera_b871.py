#!/usr/bin/env python3
# Gera tools/deploy/publicar/b871.json e aplica em nuvem/worker.js
# B871 (plantão do engenheiro 24/12, rodada das 03:53) — AVISO FALSO "ANÚNCIO SEM CONTATO NO ZAP".
# Caso (24/12 03:28, cliente de anúncio, conversa encerrada, contato gravado no Zap sem o 9): a cura do anúncio (ANZR_CURA)
# tentou 12 vezes pôr o anúncio no contato, recebeu sempre 'já existe' e avisou a Stefany "a nuvem tentou 12 vezes… o
# relatório por anúncio vai sair sem ele". Conferido no contato: o anúncio JÁ ESTAVA lá (a B800 gravou os dados do anúncio
# horas antes pelo id guardado). 5 clientes parados assim desde 22/12, mais 1 a caminho.
# Causa: zrAnuncioContato só procurava o contato pela conversa e pela busca por telefone (que a API do Zap ignora); o id
# do contato que a própria nuvem guarda (zrcid_<telefone>: B806/B833/B858) nunca era lido aqui. Sem achar, tentava criar,
# o Zap respondia 400 'Contact already exists' e a volta seguinte repetia igual.
# Agora: sem conversa, a rotina lê o id guardado (telefone com e sem o 9), confere no Zap que o contato existe e que o
# telefone dele termina com os mesmos 8 dígitos, e segue para a conferência/gravação do anúncio de sempre (já está →
# 'já estava'; não está → grava). Contato de outro telefone, não lido ou sem telefone → não usa (segue como antes).
# Não manda nada a cliente e não muda quem recebe aviso: só deixa de avisar o que não é verdade.
# Chave B871 (0 volta ao de antes). Contador b871_gaveta.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A = "async function zrAnuncioContato(env, fone, ad) { try { if (String(env.ZR_ANUNCIO || '1') === '0' || !ad || !env.ZR_API_KEY) return ''; const c = await nvConv(env, fone); const ct = c && c.contato; let cid = String((ct && (ct._id || ct.id)) || ct || ''); if (!/^[0-9a-f]{24}$/.test(cid) && String(env.ANZR_ACHA || '1') !== '0') {"

F = ("/* B871 (plantão do engenheiro 24/12): a cura do anúncio (ANZR_CURA) não lia o id do contato que a nuvem já guarda (zrcid_<telefone>, B806/B833/B858). Cliente com a conversa encerrada e o contato gravado sem o 9 não era achado pela conversa nem pela busca, a criação voltava 400 'Contact already exists' e, depois de 12 voltas, saía o aviso 'ANÚNCIO SEM CONTATO NO ZAP' — com o anúncio já gravado no contato (24/12 03:28; 5 parados desde 22/12). Agora o id guardado é lido (com e sem o 9) e só vale se o Zap devolve esse contato com um telefone que termina nos mesmos 8 dígitos. B871 = 0 desliga */\n"
     "async function cidGaveta871(env, fone) { if (!env || !env.DB) return ''; const f = String(fone || '').replace(/\\D/g, ''); if (f.length < 10) return ''; const ok = x => /^[0-9a-f]{24}$/.test(String(x || '')); const alt = f.length === 13 ? f.slice(0, 4) + f.slice(5) : f.slice(0, 4) + '9' + f.slice(4); let cid = '';\n"
     "  for (const k of [f, alt]) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('zrcid_' + k).first(); if (r && ok(r.v)) { cid = String(r.v); break; } } catch (e) {} } if (!cid) return '';\n"
     "  const g = await zrGet(env, '/v2/contacts/' + cid); const k = g && g.http === 200 && g.j && g.j.contact; if (!k || String(k._id || k.id || '') !== cid) return '';\n"
     "  const fs8 = [].concat(k.phones || [], k.phone || [], k.telefone || []).map(x => String((x && (x.phone || x.number)) || x || '').replace(/\\D/g, '')).filter(x => x.length >= 8); if (!fs8.some(p => p.endsWith(f.slice(-8)))) return '';   /* contato de outro telefone (ou sem telefone lido) não vale */\n"
     "  try { await cntMais(env, 'b871_gaveta'); } catch (e) {} return cid; }\n")

B = F + A.replace(" if (!/^[0-9a-f]{24}$/.test(cid) && String(env.ANZR_ACHA || '1') !== '0') {",
                  " if (!/^[0-9a-f]{24}$/.test(cid) && String(env.B871 || '1') !== '0') { try { cid = String(await cidGaveta871(env, fone) || ''); } catch (e871) { cid = ''; } }   /* B871: id do contato guardado antes da busca e de tentar criar */ if (!/^[0-9a-f]{24}$/.test(cid) && String(env.ANZR_ACHA || '1') !== '0') {")

T = [[A, B]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'cidGaveta871' not in s, 'o worker já tem a B871 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    assert B != F + A, 'o trecho novo saiu igual ao velho'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b871.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
