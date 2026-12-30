# B1345 e B1346 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1345.py <pasta de saída>
import json, sys
def poe(nome, P):
    s = open('nuvem/worker.js', encoding='utf8').read()
    for v, n in P:
        assert v != n and s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
    open('nuvem/worker.js', 'w', encoding='utf8').write(s)
    json.dump(P, open(sys.argv[1] + '/' + nome, 'w', encoding='utf8'), ensure_ascii=False, indent=1)
A = "async function livro968(env, fone, so) { const ag"
AN = """/* B1345 (engenheiro 30/12, falha 6036, final 1840): o livro dos extratos era guardado pelo telefone como ele chegou. A cliente mandou o extrato da pensão pelo número sem o 9 e foi atendida depois pelo mesmo número com o 9: o extrato já lido não era achado. Agora os dois jeitos do mesmo telefone são lidos juntos, e de cada benefício vale a leitura mais nova. B1345 = 0 desliga; contador b1345_nove */
const outro1345 = f => { const d = String(f || ''); return /^55\\d{2}9\\d{8}$/.test(d) ? d.slice(0, 4) + d.slice(5) : /^55\\d{2}[6-9]\\d{7}$/.test(d) ? d.slice(0, 4) + '9' + d.slice(4) : ''; };
async function livro968(env, fone, so) { const L = await livroUm968(env, fone, so); try { const f9 = String((env && env.B1345) || '1') === '0' ? '' : outro1345(fone); if (!f9) return L; const M = await livroUm968(env, f9, so); if (!M.length) return L; const m = new Map(); for (const x of L.concat(M)) { const y = m.get(x.nb); if (!y || +x.e > +y.e) m.set(x.nb, x); } try { await cntMais(env, 'b1345_nove'); } catch (e) {} return [...m.values()]; } catch (e) { return L; } }
async function livroUm968(env, fone, so) { const ag"""
poe('b1345.json', [[A, AN]])
B = "if (String(env.REFIN_API || '1') !== '0' || refinEhFacta(job)) job.api = 1; else delete job.api;"
BN = "if (String(env.B1346 || '1') !== '0' && !job.nm) { try { const p46 = await f2Pega(env, job.fone); if (p46 && p46.nm && String(p46.cpf || '').replace(/\\D/g, '').padStart(11, '0') === job.cpf) job.nm = String(p46.nm); } catch (e) {} }   /* B1346 (engenheiro 30/12, falha 6015, final 8060): o texto da renovação saía com o nome do perfil do WhatsApp ('Al') no lugar do nome da ficha (Aline), que as outras mensagens já usam (B616). job.nome não muda. B1346 = 0 desliga */ " + B
C = "job.texto = refinTexto(job.nome, job.res, job.parte);"
poe('b1346.json', [[B, BN], [C, "job.texto = refinTexto(job.nm || job.nome, job.res, job.parte);   /* B1346 */"]])
