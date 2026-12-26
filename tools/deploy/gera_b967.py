# Gera tools/deploy/publicar/b967.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b967.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="/* B964 (engenheiro 26/12, falha 4268): quem só recebeu"
B1=r"""/* B967 (engenheiro 26/12): (1) falha 4285: o New Corban no limite (429) na conferência antes de digitar parava a digitação e chamava o agente; agora espera o tempo que ele informa (3 a 30 s, até 2 vezes) e confere de novo; continuou com erro → para, como antes. (2) falha 4286: a data de nascimento escrita no pedido 'ROBO: simular … refinanciamento' passa a valer quando o FullConsig vem sem ela. (3) falha 4287: 'ficou alguma dúvida sobre a simulação?… responda SIM' saía com pendência NOSSA anotada depois da última fala (link segurado, valor prometido); mesma regra da B912, agora também no toque; de manhã quem fala é o agente. (4) falha 4284: 'Próximo: … → ENGENHEIRO: …' é passo futuro, não recado. B967 = 0 desliga; contadores b967_429, b967_toque */
const b967On = env => String((env && env.B967) || '1') !== '0';
const pend967 = (env, ms, ag) => { try { if (!b967On(env)) return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = Math.max(0, ...L.filter(m => !['system', 'comentario'].includes(m.autor)).map(T)); return Math.max(0, ...L.filter(m => m.autor === 'comentario' && T(m) > u && ag - T(m) < 12 * 3600000 && !/^\s*☁️ NUVEM/.test(f2TxtMsg(m)) && /(?:STEFANY|ENGENHEIRO)\s*:\s*PENDENTE|PROMESSA EM ABERTO/.test(f2TxtMsg(m))).map(T)); } catch (e) { return 0; } };
/* B964 (engenheiro 26/12, falha 4268): quem só recebeu"""
A2="if (!r.ok) return 'erro ' + r.status; const j = await r.json(); const L = ((j && j.data) || []).filter(x => String(((x || {}).customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '') === cN && !ncEhAum(x));"
B2="if (!r.ok) { try { globalThis.__ra967 = +(r.headers && r.headers.get && r.headers.get('retry-after')) || 0; } catch (e) {} return 'erro ' + r.status; }"+A2[len("if (!r.ok) return 'erro ' + r.status;"):]
A3="  const n59 = await ncTem1559(env, P.cpf, [P.prop1 && P.prop1.proposta].concat((P.ant || []).map(a => a && a.proposta)).filter(Boolean), String(env.F2_59_SO_NOVO || '1') !== '0'); if (n59) return para("
B3="  const le967 = () => ncTem1559(env, P.cpf, [P.prop1 && P.prop1.proposta].concat((P.ant || []).map(a => a && a.proposta)).filter(Boolean), String(env.F2_59_SO_NOVO || '1') !== '0'); let n59 = await le967(); for (let i = 0; i < 2 && n59 === 'erro 429' && b967On(env); i++) { try { await cntMais(env, 'b967_429'); } catch (e) {} await new Promise(z => setTimeout(z, Math.max(3, Math.min(30, (+globalThis.__ra967 || 15) + 1)) * 1000)); n59 = await le967(); }   /* B967 */ if (n59) return para("
A4="return { contrato: cs[0], parcela: p ?"
B4="const nx = s.match(/nascimento\\D{0,6}(\\d{2}\\/\\d{2}\\/\\d{4})(?!\\d)/i); return { nasc: nx ? nx[1] : '', contrato: cs[0], parcela: p ?"
A5="const n = String(f.nascimento || f0.nascimento || '').match(/(\\d{2})\\/(\\d{2})\\/(\\d{4})/); if (!n) return tela('sem a data de nascimento');"
B5="const n = String(f.nascimento || f0.nascimento || (String((env && env.B967) || '1') !== '0' && q.nasc) || '').match(/(\\d{2})\\/(\\d{2})\\/(\\d{4})/);   /* B967 */ if (!n) return tela('sem a data de nascimento');"
A6="      if (acao === 'toque' && await ext964("
B6="      if (acao === 'toque') { const p967 = pend967(env, ms, ag); if (p967) { delete S.prox; if (+S.p967 !== p967) { S.p967 = p967; try { await log(env, 'zel', r.fone.slice(-4) + ' toque da simulação NÃO sai: pendência nossa anotada na conversa (nota das ' + hm2(p967) + ') (B967)'); await cntMais(env, 'b967_toque'); } catch (e) {} } await grava(ag); return; } }   /* B967 */\n"+A6
A7="/* B964: sem simulação → o agente faz o chamado */ if (['hoje'"
B7="/* B964: sem simulação → o agente faz o chamado */ if (F.f === 'sim' && pend967(env, ms, ag)) { F.f = 'outra'; try { await cntMais(env, 'b967_toque'); } catch (e) {} }   /* B967 */ if (['hoje'"
A8="for (const q of tx.split(/\\bENGENHEIRO\\s*:/).slice(1)) {"
B8="const p967 = tx.split(/\\bENGENHEIRO\\s*:/); for (const [i967, q] of p967.slice(1).entries()) { if (b967On(env) && /(?:^|\\n)\\s*Pr[óo]ximo\\s*:[^\\n]*→\\s*$/i.test(p967[i967])) continue;   /* B967 */"
T=[[A1,B1],[A2,B2],[A3,B3],[A4,B4],[A5,B5],[A6,B6],[A7,B7],[A8,B8]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b967.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
