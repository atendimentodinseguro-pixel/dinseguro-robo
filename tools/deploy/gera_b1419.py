# B1419 e B1420: gera tools/deploy/publicar/b1419.json e aplica no nuvem/worker.js
import json
P = 'nuvem/worker.js'; s = open(P, encoding='utf-8', newline='').read(); T = []
v = "function b829Fp(env, tx, nota) {"
T.append([v, r"""/* B1419 (engenheiro 31/12, falhas 6433 e 6434, final 7743): a cliente disse 'Já fiz' e 'Entrou em análise', o agente respondeu que falta o banco confirmar a selfie e que não precisa abrir o link DE NOVO, e a B829 acusou de desaconselhar. Só com o texto dizendo que a parte dela no link foi até o final ou que falta o banco confirmar que recebeu, e só a frase do 'de novo'. O resto do texto continua lido. B1419 = 0 desliga */
const FEZ1419 = /\bsua parte no link (?:parece ter ido|ja foi|foi) ate o (?:final|fim)\b|\bfalta (?:so |agora |apenas )?o banco confirmar que recebeu\b/, NOVO1419 = /\bnao precisa (?:abrir|clicar)(?: n?o| nesse| esse| este| neste)? link (?:de novo|novamente|outra vez)\b/g;
""" + v])
v = "let n = b829N(tx); if (!nota && String(env.B1398 || '1') !== '0') {"
T.append([v, "let n = b829N(tx); if (!nota && String(env.B1419 || '1') !== '0' && FEZ1419.test(n)) { const n1419 = n.replace(NOVO1419, ' '); if (n1419 !== n) tx = n = n1419; } if (!nota && String(env.B1398 || '1') !== '0') {"])
v = "function segura1227(env, o, ag, tb) {"
T.append([v, r"""/* B1420 (engenheiro 31/12, falha 6435, final 5545): a regra B1227 manda a nota 'sem margem' segurar a cobrança sempre, mas o agente escreveu 'ela NÃO tem margem' e a leitura só conhecia 'sem margem': no dia seguinte saiu 'aprovado, dinheiro reservado'. 'Não tem margem para outro/novo empréstimo' não conta. B1420 = 0 desliga; contador b1420_margem */
const NTEM1420 = /n[ãa]o\s+(?:tem|h[áa]|tinha)\s+(?:mais\s+)?margem(?![a-zà-ú])(?!\s+(?:para|pra)\s+(?:um\s+|o\s+)?(?:outr|nov|mais|empr))/i;
""" + v])
v = "if (FORTE1227.test(tx)) return true; const m = /RETORNO"
T.append([v, "if (FORTE1227.test(tx)) return true; if (String((env && env.B1420) || '1') !== '0' && NTEM1420.test(tx)) { cntMais(env, 'b1420_margem').catch(() => 0); return true; } const m = /RETORNO"])
for a, b in T: assert s.count(a) == 1, (s.count(a), a); s = s.replace(a, b)
open(P, 'w', encoding='utf-8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1419.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
