# B1322 (engenheiro 30/12, falha 5896). uso: python3 tools/deploy/gera_b1322.py
import json, os
R = os.path.dirname(os.path.abspath(__file__)); W = os.path.join(R, '../../nuvem/worker.js'); s = open(W, encoding='utf8').read()
L = [["if (posConf685(env) && S.t22 && !S.w40) {   /* B685: sem", "if (posConf685(env) && S.t22 && !S.w40 && !(b1322On(env) && S.extra)) {   /* B1322 */   /* B685: sem"],
 ["async function f2Pos(env, P) { const ag", "/* B1322 (engenheiro 30/12, falha 5896, final 0258): a cliente confirmou que recebeu, ganhou a oferta do valor extra e não respondeu; no dia seguinte a nuvem perguntou de novo 'já caiu?', e o '1' (recebi) foi lido como 'Quero' o extra. Agora quem já confirmou (a oferta do extra só sai depois disso) não é perguntado de novo e segue para a /W40; e número que responde a uma pergunta 'já caiu?' mais nova que a oferta não é resposta à oferta. B1322 = 0 desliga */\nconst b1322On = env => String((env && env.B1322) || '1') !== '0';\nasync function f2Pos(env, P) { const ag"],
 ["if (S.extra && !S.extraResp) { if (n === '1'", "if (S.extra && !S.extraResp && !(b1322On(env) && n && +S.fuT > +S.extra)) { if (n === '1'"]]
for v, n in L:
  assert s.count(v) == 1, (s.count(v), v); s = s.replace(v, n)
json.dump(L, open(os.path.join(R, 'publicar', 'b1322.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(W, 'w', encoding='utf8').write(s)
