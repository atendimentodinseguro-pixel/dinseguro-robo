# gera os trechos da B1366 e aplica no nuvem/worker.js
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("const b1285On = env => String((env && env.B1285) || '1') !== '0';",
"""const b1285On = env => String((env && env.B1285) || '1') !== '0';
/* B1366 (engenheiro 30/12, falha 6188, final 1297): o cliente recusou, o agente escreveu 'STEFANY: RESOLVIDO' e a tarefa 'Cliente pediu TUDO: incluir à mão' voltou a ele 3 h depois. O RESOLVIDO só fechava a tarefa nascida de nota e as de erro ou recusa do banco (B1030); esta nasce do aviso 'à mão'. Agora ela também fecha, só ela, quando a nota é mais nova que a tarefa; e a conferência de cada minuto olha a última nota 'STEFANY:' da conversa, para a que já estava aberta. RESOLVIDO que só fala de ligação não fecha. B1366 = 0 desliga; contador b1366_tudo */
const b1366On = env => String((env && env.B1366) || '1') !== '0', TUDO1366 = 'Cliente pediu TUDO: incluir', so1366 = tx => String(tx || '').split(/\\bSTEFANY\\s*:/).slice(1).some(p => { const l = p.split('\\n')[0]; return /^\\s*(?:RESOLVID|FEITO)/i.test(l) && !/\\bligar\\b|\\bliga[çc][ãa]o\\b/i.test(l); });
async function saiu1366(env, x) { try { if (!b1366On(env) || !x.fone || !String(x.tx || '').startsWith(TUDO1366)) return ''; const c = await nvConv(env, x.fone); if (!c || !c._id) return ''; const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'), T = m => Date.parse(m && m.createdAt) || 0, u = ((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved && m.autor === 'comentario' && !/^\\s*☁/.test(f2TxtMsg(m)) && /\\bSTEFANY\\s*:/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0]; if (!u || T(u) <= (+x.t1 || 0)) return ''; const s = stef936(f2TxtMsg(u)); if (!s || !s.pronto || !so1366(f2TxtMsg(u))) return ''; try { await cntMais(env, 'b1366_tudo'); } catch (e) {} return 'o agente viu que resolveu'; } catch (e) { return ''; } }""")
t("} catch (e) {} } /* B1030 */ return 0; }",
"""} catch (e) {} } /* B1030 */ if (b1366On(env) && so1366(f2TxtMsg(N[0]))) { try { const r65 = await env.DB.prepare("UPDATE pst SET fim = ?2, mot = 'o agente viu que resolveu' WHERE fim = 0 AND org = 'mao' AND substr(tx, 1, ?4) = ?5 AND substr(fone, -8) = ?1 AND t1 < ?3").bind(f.slice(-8), ag, T(N[0]), TUDO1366.length, TUDO1366).run(); if (r65 && r65.meta && +r65.meta.changes) await cntMais(env, 'b1366_tudo', +r65.meta.changes); } catch (e) {} } /* B1366 */ return 0; }""")
t("if (m61) return m61; }   /* B1361 */","if (m61) return m61; }   /* B1361 */ if (x.org === 'mao' && z.n < 40 && String(x.tx || '').startsWith(TUDO1366)) { z.n++; const m65 = await saiu1366(env, x); if (m65) return m65; }   /* B1366 */")
json.dump(P,open(os.environ.get('SAIDA','/tmp/claude-0/-home-user-dinseguro-robo/f13a89cf-f53c-5c43-b84c-96c4d02a1c3c/scratchpad/b1366.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
