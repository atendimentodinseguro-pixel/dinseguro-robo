# gera os trechos da B1489 e aplica em W (padrão nuvem/worker.js). SAIDA = arquivo dos trechos · W8DEST = onde gravar o código novo
import json, os
W=os.environ.get('W8SRC','nuvem/worker.js'); D=os.environ.get('W8DEST',W); s=open(W,encoding='utf-8').read(); P=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); P.append([v,n])
t("let B774_ON = true; function portDdbAnos(", r"""/* B1489 (chat de relatórios 01/01/2027; Stefany 15:33 "60+ nesses estados com restrição já avisei que é quali"; caso real final 4949): a regra dela de 26/12 (B1011: 60 anos ou mais em AP, PB, RR ou TO não assina pelo C6, a lei do estado não deixa o banco gerar o link) só valia no empréstimo novo, e depois de o C6 recusar (B1013). Na troca a nuvem ofereceu, o cliente aceitou e o C6 parou em 'CLIENTE UF - ALTERAR', sem link. Agora a troca desse cliente nem entra na conta do C6: vai no Quali; o que o Quali não faz, na FACTA; nenhum dos dois faz, não é oferecida. A UF é a que o C6 recebe: a do DDD do celular; sem celular, a da ficha. B1489 = 0 desliga */
let B1489_ON = true; const UF1489 = ['AP', 'PB', 'RR', 'TO'];
function lei1489(f, F, o, t) { try { if (!B1489_ON || !F || !F.nasc) return ''; const id = portIdade(F.nasc, t); if (!(id >= 60)) return ''; const tel = String((o && (o.fone || o.extFone)) || '').replace(/\D/g, '').replace(/^55(?=\d{10,11}$)/, ''), ficha = [f && f.cadastro, f && f.cadOutro].map(x => f2EndLimpo(x).uf).find(Boolean) || '', uf = (tel.length >= 10 && F2_UF_DDD[tel.slice(0, 2)]) || ficha; return UF1489.includes(uf) ? 'cliente com ' + id + ' anos, ' + uf + ': o C6 não gera o link de assinatura para 60 anos ou mais nesse estado (lei estadual); a troca vai no Quali ou, no que ele não faz, na FACTA (B1489)' : ''; } catch (e) { return ''; } }
let B774_ON = true; function portDdbAnos(""")
t("try { Object.defineProperty(R, '_f', { value: f, enumerable: false }); Object.defineProperty(R, '_F', { value: F, enumerable: false }); } catch (e) {}", "F.lei1489 = lei1489(f, F, opts, t0);   /* B1489 */ try { Object.defineProperty(R, '_f', { value: f, enumerable: false }); Object.defineProperty(R, '_F', { value: F, enumerable: false }); } catch (e) {}")
t("for (const c of cs) { const e = portElegivel(rg, c, t0, +F.esp, F.nasc, F.ddb);", "for (const c of cs) { const e = b === 'C6' && F.lei1489 ? { ok: false, motivo: F.lei1489 } /* B1489 */ : portElegivel(rg, c, t0, +F.esp, F.nasc, F.ddb);")
t("if (D.cota1333) { F.benef = nb1333(f.beneficio);", "F.lei1489 = lei1489(f, F, opts, t0);   /* B1489 */ if (D.cota1333) { F.benef = nb1333(f.beneficio);")
t("const rg = portRg(RG, b); const e = portElegivel(rg, c, agora, +F.esp, F.nasc, F.ddb);", "const rg = portRg(RG, b); const e = b === 'C6' && F.lei1489 ? { ok: false, motivo: F.lei1489 } /* B1489 */ : portElegivel(rg, c, agora, +F.esp, F.nasc, F.ddb);")
t("B954_ON = String(env.B954 || '1') !== '0'; const kOn", "B954_ON = String(env.B954 || '1') !== '0'; B1489_ON = String(env.B1489 || '1') !== '0'; const kOn")
if os.environ.get('SAIDA'): json.dump(P,open(os.environ['SAIDA'],'w',encoding='utf-8'),ensure_ascii=False)
open(D,'w',encoding='utf-8').write(s)
