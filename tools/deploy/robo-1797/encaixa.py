# encaixa a 17.97 no dinseguro-core.js (só roda no arquivo sem 17.97)
import re,sys
p=sys.argv[1] if len(sys.argv)>1 else '/home/claude/dinseguro-robo/dinseguro-core.js'
c=open(p,encoding='utf-8').read(); assert "VERSAO = '17.97'" not in c and '1797-DUPLA' not in c
def tr(a,b,n=1):
    global c
    assert c.count(a)==n,(c.count(a),a[:120]); c=c.replace(a,b)
# 1) duas cópias na mesma aba: a guardada pelo Tampermonkey (@require) não roda os blocos soltos; e a baixada desliga os laços do C6 de uma cópia velha
a="/* 17.55 VIGIA DAS ABAS: pulso de cada aba + reabrir a que cair (ver o comentário da VERSAO) */\n"
tr(a,"""/* 17.97 DUAS CÓPIAS DO ROBÔ NA MESMA ABA (ver o comentário da VERSAO): o Tampermonkey roda primeiro a cópia que ele guarda pelo @require e depois o carregador roda a cópia baixada. A trava antiga (7.07) só protege a parte grande do arquivo; o vigia das abas e o bloco do C6 ficam fora dela e rodavam nas DUAS cópias */
/* 1797-DUPLA-INI */ const copia1797 = (() => { try { if (typeof __dinsViaEvalLocal !== 'undefined') return 0; new Function('return 1')(); return 1; } catch (e) { return 0; } })();   /* 1 = cópia do @require num site em que a baixada roda → os blocos soltos não rodam aqui. Botmaker e WhatsApp (não aceitam a baixada) = 0 */
const tira1797 = (W, g) => { try { if (+g('v1797d_off', 0) || typeof W.dinsC6DocVer !== 'function') return 0; const N = 19 + (typeof W.dinsC6ForaEstado === 'function') + (typeof W.dinsMgEstado === 'function'), id = +W.setTimeout(() => {}, 0); if (!(id > N)) return 0; W.clearTimeout(id); for (let i = id - 1; i >= id - N; i--) { W.clearInterval(i); W.clearTimeout(i); } return N; } catch (e) { return 0; } };   /* cópia velha (sem esta trava) já ligou os laços dela no C6: são os últimos N relógios criados antes desta linha, porque as duas cópias rodam uma atrás da outra, sem nada no meio. dinsC6DocVer só existe na página se o bloco do C6 de outra cópia já rodou; são 19 relógios até a 17.90, mais 1 da 17.91 e mais 1 da 17.96 */
try { if (!copia1797 && typeof __dinsViaEvalLocal !== 'undefined' && location.host === 'c6.c6consig.com.br' && window.top === window) { const n97 = tira1797(typeof unsafeWindow !== 'undefined' ? unsafeWindow : window, GM_getValue); if (n97) { globalThis.__dupla1797 = n97; try { if (Date.now() - (+GM_getValue('dupla1797', 0) || 0) > 6 * 3600000) { GM_setValue('dupla1797', Date.now()); const D = GM_getValue('diario', []) || []; D.push({ t: Date.now(), nome: 'C6', txt: '👯 17.97: havia uma cópia antiga do robô rodando nesta aba do C6 → desliguei os ' + n97 + ' relógios dela' }); GM_setValue('diario', D.slice(-60)); } } catch (e) {} } } } catch (e) {} /* 1797-DUPLA-FIM */
"""+a)
a="try { (() => { const H = location.hostname; const site = /zapresponder/.test(H) ? 'zap'"
tr(a,"try { (() => { if (copia1797) return; const H = location.hostname; const site = /zapresponder/.test(H) ? 'zap'")
tr("try { const ncTok1732 = () => {","try { if (copia1797) throw 0; const ncTok1732 = () => {")
tr("  if (location.host === 'c6.c6consig.com.br' && window.top === window) {\n    const W = (typeof unsafeWindow","  if (location.host === 'c6.c6consig.com.br' && window.top === window && !copia1797) {   /* 17.97: só uma cópia do robô por aba */\n    const W = (typeof unsafeWindow")
# 2) a conta das aberturas é feita no clique que abre
tr("L64.push(p93 = Date.now()); T64[String(it.num)] = L64;",
   "if (+GM_getValue('v1797_off', 0)) L64.push(p93 = Date.now()); /* 17.97: quem conta é a própria abertura (conta1797, no clique da atividade) */ T64[String(it.num)] = L64;")
tr("sessionStorage.setItem('dins_c6cont', JSON.stringify({ id: it.id, num, ativ, ens: o.ensaio ? 1 : 0, t: Date.now() })); } catch (e) {} a.click();",
   "sessionStorage.setItem('dins_c6cont', JSON.stringify({ id: it.id, num, ativ, ens: o.ensaio ? 1 : 0, t: Date.now() })); } catch (e) {} conta1797(GM_getValue, GM_setValue, num, Date.now(), !!(o.ensaio || it.ens)); a.click();")
tr("/* 1793-INI */ const tiraPasso1793 =",
   """/* 1797-CONTA-INI */ const conta1797 = (g, s, num, t, ens) => { try { if (ens || +g('v1797_off', 0) || +g('v1764_off', 0)) return 0; const T = Object.assign({}, g('c6doc_tent64', {}) || {}), k = String(num); T[k] = (Array.isArray(T[k]) ? T[k] : []).filter(x => t - x < 60 * 60000).concat(t); s('c6doc_tent64', T); return T[k].length; } catch (e) { return 0; } }; /* 1797-CONTA-FIM */   /* 17.97: 1 abertura = 1 clique na atividade; trocar a pesquisa, pesquisar, recarga da página ou erro no meio do passo não contam */
      /* 1793-INI */ const tiraPasso1793 =""")
# 3) versão
m=re.search(r"\n  const VERSAO = '(17\.\d\d)';  /\* ",c); assert m; V0=m.group(1); assert V0<'17.97',V0
i=m.start()+1; j=c.index('\n',i); ant=c[i:j]
nova="""  const VERSAO = '17.97';  /* 17.97 (Stefany 23/12 23:13 'c6 autorizador robô anexar, muito importante lá' e 23:10 'robô avisa mas ele deve pegar e resolver'; visto ao vivo em 25/12 entre 16:58 e 17:08): HAVIA DOIS ROBÔS NA ABA DO C6. Além da cópia baixada (17.96) rodava a cópia que o Tampermonkey guardou pelo @require em 23/12 (17.86): a trava do 7.07 ('saio se a baixada roda aqui') só vale para a parte grande do arquivo, e o bloco do C6 e o vigia das abas estão fora dela. Os dois pegavam a mesma fila, cada um com a sua memória. O que isso causava: 'abri a proposta 2 vezes em 1 h sem terminar' sem ter aberto (7 propostas em sequência em 25/12); um voltava para a esteira enquanto o outro abria a proposta (47 min de silêncio à toa); o documento recusado era só reaprovado com a foto velha, porque a cópia antiga não tem a 17.95; e o cancelamento automático (17.89) nunca rodava, porque a cópia antiga devolvia a ordem como 'cancelar à mão'. Agora: (1) a cópia do @require não roda os blocos soltos onde a baixada roda; (2) enquanto o Tampermonkey não troca a cópia guardada (carregador 3.59), a baixada desliga os relógios da cópia velha no C6, na carga da página; (3) a conta das aberturas do 17.64 é feita no clique que abre a DOCUMENTAÇÃO, e não a cada passo. Pausa e silêncio do 17.69 e 17.85 não mudam. GM v1797d_off = 1 desliga o (2); v1797_off = 1 volta o (3) ao de antes. Testes: testes/teste_robo_1797.cjs e testes/teste_robo_1797_dupla.cjs */"""
c=c[:i]+nova+' '+ant.replace("  const VERSAO = '"+V0+"';","const VERSAO_"+V0.replace('.','_')+" = '"+V0+"';",1)+c[j:]
open(p,'w',encoding='utf-8').write(c); print('ok',len(c))
