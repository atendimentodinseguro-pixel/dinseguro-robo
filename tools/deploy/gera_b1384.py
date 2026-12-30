# gera o trecho da B1384 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
v="lib1342 = (env, tx) => LIB1276.test(tx) || (String((env && env.B1342) || '1') !== '0' && LIB1342.test(tx));"
n=r"""lib1342 = (env, tx) => LIB1276.test(tx) || (String((env && env.B1342) || '1') !== '0' && LIB1342.test(tx)) || lib1384(env, tx);
/* B1384 (engenheiro 30/12, falha 6255, final 0608): a troca estava gravada no C6, a nota dizia 'Se o C6 gerar o link, pode mandar … não digitar outra troca', e a B950 segurou o link das 11:16 até o agente mandar às 18:47. Mesmo princípio da B1276: a própria nota libera o link. 'Não/só pode mandar', liberação com prazo ou condição depois, e link antigo não valem. B1384 = 0 desliga; contador b1276_link */
const LIB1384 = /\blink\b(?!\s+(?:antig|anterior|velh|vencid))([^\n.;·⛔]{0,30}?)\bpode\s+mandar\b([^\n.;·⛔]{0,60})/i, lib1384 = (env, tx) => { if (String((env && env.B1384) || '1') === '0') return false; const m = LIB1384.exec(String(tx || '')); return !!m && !/(?:^|[^\p{L}])(?:n[ãa]o|nem|s[óo]|somente|nunca)(?![\p{L}])/iu.test(m[1]) && !/(?:^|[^\p{L}])(?:depois|quando|ap[óo]s|amanh[ãa]|se|at[ée]|antes|s[óo]|somente)(?![\p{L}])/iu.test(m[2]); };"""
assert s.count(v)==1; s=s.replace(v,n)
json.dump([[v,n]],open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1); open(W,'w',encoding='utf-8').write(s)
