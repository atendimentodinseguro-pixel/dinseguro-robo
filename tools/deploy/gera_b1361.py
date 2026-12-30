# gera os trechos da B1361 e aplica no nuvem/worker.js
import json, os
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
FUN = r"""/* B1361 (engenheiro 30/12, falha 6166): a tarefa 'ajuste do refin no C6 até as 16h' ficava na lista da Stefany depois de resolvida, porque a linha da portabilidade continua em AJUSTAR REFIN no C6. Agora sai quando a esteira lida depois da tarefa mostra o refin do par em AGUARDA AVERB PORT (ajuste aceito), ou quando o número está no b1304_fora (uma pessoa já resolveu). Só o par do mesmo cliente vale. B1361 = 0 desliga; contador b1361_sai */
async function ajuste1361(env, x, E) { try { if (String((env && env.B1361) || '1') === '0' || !/^\d{6,12}$/.test(String(x.num || '')) || !/ajuste do refin/i.test(String(x.tx || '') + ' ' + String(x.det || ''))) return ''; const P9 = (E && E.p) || {}, me = P9[x.num], n2 = refin1304(env, P9, x.num), z = P9[n2], par = me && me.c && z && z.c === me.c ? z : null, fora = ((await kv1272(env, 'b1304_fora', [])) || []).map(String), ok = r => !!r && /^\s*AGUARDA\s+AVERB\w*\s+PORT\s*$/i.test(String(r.a || '')) && !/^\s*(REP|CAN|INT)/i.test(String(r.s || '')); let m = ''; if (fora.includes(String(x.num)) || (par && fora.includes(n2))) m = 'uma pessoa já resolveu na tela'; else if ((+(E || {}).tl || +(E || {}).t || 0) > (+x.t1 || +x.t0 || 0) + 60000 && (ok(me) || (me && /^\s*AJUSTAR\s+REFIN\s*$/i.test(String(me.a || '')) && ok(par)))) m = 'o refin já foi ajustado'; if (m) { try { await cntMais(env, 'b1361_sai'); } catch (e) {} } return m; } catch (e) { return ''; } }
"""
tr=[["async function saiu936(env, x, E, z) {", FUN+"async function saiu936(env, x, E, z) {"],
 ["case 'mao': case 'fone90': case 'numct': return sit && sit.fim ? agora : '';", "case 'mao': case 'fone90': case 'numct': { const m61 = await ajuste1361(env, x, E); if (m61) return m61; }   /* B1361 */ return sit && sit.fim ? agora : '';"]]
for v,n in tr:
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n)
json.dump(tr,open(os.environ.get('SAIDA','tools/deploy/publicar/b1361.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
