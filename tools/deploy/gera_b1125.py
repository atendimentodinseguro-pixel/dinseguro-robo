# gera os trechos da B1125 (conserto, 28/12): recupera quem aceitou a oferta da B1099 pelo link antes da B1120 e ficou parado
import json,sys
A=sys.argv[1] if len(sys.argv)>1 else 'nuvem/worker.js'; O=sys.argv[2] if len(sys.argv)>2 else '/tmp/b1125'
S=open(A,encoding='utf-8',newline='').read(); P=[]
def t(v,n):
    assert S.count(v)==1,(S.count(v),v[:120]); P.append([v,n])
t("async function aumRelogio(env) {","""/* B1125 (28/12, final 3638): antes da B1120 o "SIM" do link ficou na espera do bot e a cliente só recebeu o pedido de CPF. De minuto em minuto: oferta da B1099 aberta + mensagem do cliente no Zap depois da oferta, há mais de 90 s e menos de 3 h, que o aumento não viu, e nenhum atendente na conversa → passa a mensagem ao aumento (SIM digita, outra coisa chama o agente). 1 vez por conversa. B1125 = 0 desliga; contador b1125_volta */
async function volta1125(env) { const ag = Date.now(); if (String((env && env.B1125) || '1') === '0' || !env.DB) return 0; await b5Db(env); let n = 0;
  const rs = await env.DB.prepare("SELECT a.fone, a.v, b.chat, b.conv, b.sid, b.t FROM aum a JOIN bot5 b ON b.fone = a.fone WHERE a.st = 'oferta' AND json_extract(a.v, '$.v1099.st') = 'fila' AND b.t < ?1 AND b.t > ?2 LIMIT 10").bind(ag - 90000, ag - 3 * 3600000).all();
  for (const r of ((rs && rs.results) || [])) { let A; try { A = JSON.parse(r.v); } catch (e) { continue; } if (!aumLigado(env, r.fone) || (+r.t || 0) <= (+A.tOf || 0) || (+A.tCli || 0) > (+r.t || 0) - 5000 || !/^[0-9a-f]{24}$/i.test(String(r.conv || ''))) continue; const k = 'b1125:' + r.conv; if (await kvGet1438(env, k)) continue;
    const g = await zrGet(env, '/api/v2/conversations/' + r.conv + '/messages'); if (!g || g.http !== 200 || !g.j) continue; const T = m => Date.parse(m && m.createdAt) || 0, ms = (g.j.messages || []).filter(m => m && !m.isRemoved && T(m) > (+A.tOf || 0)); await kvPut1438(env, k, String(ag), { expirationTtl: 86400 }); if (ms.some(m => !['usuario', 'bot', 'system', 'comentario'].includes(m.autor))) continue;
    const cl = ms.filter(m => m.autor === 'usuario').sort((a, b) => T(a) - T(b)).map(m => String(f2TxtMsg(m) || '').trim()).filter(Boolean); if (!cl.length) continue; const tx = cl.some(x => AUM_SIM.test(x)) && !cl.some(x => AUM_NAO.test(x)) ? cl.find(x => AUM_SIM.test(x)) : cl[cl.length - 1];
    try { await cntMais(env, 'b1125_volta'); } catch (e) {} await aumLog(env, A, 'B1125: a mensagem do cliente pelo link tinha ficado na espera do bot → tratada agora'); await aumPoe(env, A); if (await aumTrata(env, r.fone, tx, { fEnvio: String(r.chat || r.fone), sid: r.sid, conv: r.conv })) n++; } return n; }
async function aumRelogio(env) {""")
t("let n = 0; try { await varre1107(env, ag); } catch (e) {} try { await vez1099(env); }","let n = 0; try { await varre1107(env, ag); } catch (e) {} try { await volta1125(env); } catch (e) { try { await log(env, 'erro', 'B1125: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} } try { await vez1099(env); }")
t("  if (S.includes('T') && !resposta) { await log(env, 'sombra',","""  if (!resposta && S.includes('T') && String(env.B1125 || '1') !== '0' && cli > 0 && Date.now() - cli < 24 * 3600000) { try { const A21 = await aumLe(env, f); if (A21 && A21.v1099 && ['dig', 'link'].includes(String(A21.st)) && (+A21.tAce || 0) >= cli - 10 * 60000) resposta = true; } catch (e) {} }   /* B1125: aceitou a oferta da B1099 → a etiqueta 00 T antiga não segura o aviso nem o link */
  if (S.includes('T') && !resposta) { await log(env, 'sombra',""")
W=S
for v,n in P: W=W.replace(v,n)
json.dump(P,open(O+'/b1125.json','w'),ensure_ascii=False,indent=1); open(O+'/worker.js','w',encoding='utf-8',newline='').write(W); print(len(P),'trechos',len(S),'->',len(W))
