# B1434, B1435 e B1436: gera um arquivo de trechos para cada uma e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1434.py 1434
import json, sys
P = 'nuvem/worker.js'; N = sys.argv[1]; T = []
if N == '1434':
    a = "return t.replace(/\\bcliente recusou/gi, 'cliente disse não');"
    T.append([a, """return (String((env && env.B1434) || '1') !== '0' ? t.replace(/(caso: |, | e )recusou(?= (?:[oa]s? )?(?:aumento|oferta|simula|troca|renova|empr[ée]stimo))/gi, '$1disse não a') : t).replace(/\\bcliente recusou/gi, 'cliente disse não'); /* B1434 (engenheiro 31/12, falhas 6497 e 6499, final 5547): 'recusou o aumento depois do contorno', sem a palavra cliente antes, é o mesmo encerramento certo e virava falha. 'o banco recusou' segue falha. B1434 = 0 desliga */"""])
if N == '1435':
    T.append(["const TCHAU980 = /^", """/* B1435 (engenheiro 31/12, falha 6502, final 5547): 'Feliz ano novo tbm boas entrada', em resposta ao nosso feliz ano novo, é despedida igual a 'ok' e 'obrigada' (B659, B1027 e B1044), mas não estava na lista e o agente era chamado à toa. Só troca a saudação de festa por 'ok' na leitura; qualquer outra palavra na frase continua valendo como fala do cliente. B1435 = 0 desliga */
const festa1435 = (env, s) => { s = String(s || ''); return String((env && env.B1435) || '1') === '0' ? s : s.replace(/(?<![a-zà-ú])(?:(?:um|uma) )?(?:feliz e pr[óo]spero ano novo|(?:feliz|pr[óo]spero) (?:ano(?: novo)?|natal)|bo(?:as|a) (?:festas?|entradas?))(?:,? (?:tamb[ée]m|tbm?))?(?:,? (?:pra|para|a) (?:voc[êe]s?|vcs?|todos)(?: (?:tamb[ée]m|tbm?|todos))?)?(?![a-zà-ú])/gi, 'ok'); };
const TCHAU980 = /^"""])
    T.append(["return L.includes(ZEL_ET.i) && TCHAU980.test(limpo) ?", "return L.includes(ZEL_ET.i) && TCHAU980.test(festa1435(env, limpo)) ?"])
    T.append(["function soTchau1027(ms) {", "function soTchau1027(ms, env) {"])
    T.append([".every(m => TCHAU980.test(String(f2TxtMsg(m) || '').replace(/[\\p{Extended_Pictographic}\\u200d\\ufe0f\\u{1f3fb}-\\u{1f3ff}]/gu, '').trim())); }", ".every(m => TCHAU980.test(festa1435(env, String(f2TxtMsg(m) || '').replace(/[\\p{Extended_Pictographic}\\u200d\\ufe0f\\u{1f3fb}-\\u{1f3ff}]/gu, '').trim()))); }"])
    T.append(["!soTchau1027(ms))", "!soTchau1027(ms, env))"])
    T.append(["tp(m) === 'text' && TCHAU980.test(limpo(m))", "tp(m) === 'text' && TCHAU980.test(festa1435(env, limpo(m)))"])
    T.append(["!novas.every(m => tp(m) === 'text' && AG_TCHAU.test(tx(m)))) return R;", "!novas.every(m => tp(m) === 'text' && AG_TCHAU.test(festa1435(env, tx(m))))) return R;"])
if N == '1436':
    i = open(P, encoding='utf-8', newline='').read(); k = i.index('async function mcFicha('); j = i.index("if (!(await mcEntra(env))) return null;", k)
    a = i[j-60:j+len("if (!(await mcEntra(env))) return null;")]
    T.append([a, a.replace("if (!(await mcEntra(env))) return null;", """const e1436 = {}; if (!(await mcEntra(env, e1436))) { if (diag && op !== 'dataBase' && String((env && env.B1436) || '1') !== '0') { const l1436 = e1436.login || {}; diag.msg = 'não entrou: ' + (e1436.erro || 'início ' + ((e1436.paginaLogin || {}).http || '?') + ((e1436.paginaLogin || {}).temCsrf ? '' : ' sem csrf') + ', login ' + (l1436.http || '?') + (l1436.pedeCodigo ? ' pede código' : '') + ', tela ' + ((e1436.telaConsulta || {}).http || '?') + ' · ' + String(l1436.txt || '')).slice(0, 200); } return null; } /* B1436 (engenheiro 31/12, falhas 6482, 6495 e 6500): a flash parava antes da consulta, ao entrar no Multicorban, e a linha dizia só 'http undefined'. Agora diz em que passo parou; só medição, nada muda para o cliente. B1436 = 0 desliga */""")])
s = open(P, encoding='utf-8', newline='').read()
for x, y in T: assert s.count(x) == 1, (s.count(x), x); s = s.replace(x, y)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b' + N + '.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
