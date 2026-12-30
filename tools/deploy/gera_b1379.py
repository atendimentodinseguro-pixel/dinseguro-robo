# gera os trechos da B1379 e aplica no nuvem/worker.js (SAIDA = arquivo dos trechos)
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
C="if (D.ens1379 && opts && (opts.extFone || opts.fone)) { try { await D.ens1379(opts.extFone || opts.fone); } catch (e) {} }   /* B1379 */ "
t("os dados pessoais e o endereço da ficha principal */ f = await portCipTira(D, cpf, f, R);", "os dados pessoais e o endereço da ficha principal */ "+C+"f = await portCipTira(D, cpf, f, R);")
t("if (x89.outro) R.nb2 = x89.outro; }   /* B1289 */ f = await portCipTira(D, cpf, f, R);", "if (x89.outro) R.nb2 = x89.outro; }   /* B1289 */ "+C+"f = await portCipTira(D, cpf, f, R);")
t("async function portCed1215(D, f, R) {",
"""/* B1379 (engenheiro 30/12, falha 6237, final 5404): a B1371 só valia na 2ª simulação: a troca escolhe o banco de origem antes de olhar o extrato, e o extrato guardado antes da publicação só ensinava depois. Agora a leitura guardada (até 36 h) ensina ANTES, na simulação, na digitação e na prévia. Uma vez por leitura. B1379 = 0 desliga; contador b1371_extrato */
async function ens1379(env, fone) { const f = String(fone || '').replace(/\\D/g, ''); if (String((env && env.B1379) || '1') === '0' || f.length < 10) return 0; const kc = 'extr_' + f.slice(-13), c = JSON.parse((await kvGet1438(env, kc)) || 'null'); if (!c || !c.r || !c.r.ok || c.r.v1371) return 0; const t = +String(c.id || '').split(':')[0] || 0; if (!t || Date.now() - t > 36 * 3600000) return 0; const q = await cedExt1371(env, c.r); if (c.r.v1371) await kvPut1438(env, kc, JSON.stringify(c), { expirationTtl: 2 * 86400 }); return q; }
async function portCed1215(D, f, R) {""")
t("ced1215: b1215On(env) && env.DB ? cs => cedLe1215(env, cs) : null,", "ced1215: b1215On(env) && env.DB ? cs => cedLe1215(env, cs) : null, ens1379: b1215On(env) && env.DB ? fone => ens1379(env, fone) : null,")
json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
