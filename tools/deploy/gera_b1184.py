# gera a B1184 (retenção: o Quali não aceita porque o pedido antigo ainda está na CIP → refaz em outro banco; e o agente é chamado mesmo sem o número da conversa): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1184.json
# uso: python3 tools/deploy/gera_b1184.py   ·   --ensaio /tmp/worker_b1184.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1184.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

t("const b1177On = env =>", r'''/* B1184 (chat principal 28/12/2026 19:36, 2º caso real da B1176): a troca refeita depois da retenção passou na simulação do Quali e a digitação voltou 'Já existe um contrato com esse número aguardando retorno da CIP': o pedido antigo, retido em 21/12, ainda estava aberto no Quali. A troca parava ali, e o agente nem era chamado, porque a linha da régua não tinha o número da conversa. Agora: (1) nessa recusa, e só na troca refeita depois da retenção, a nuvem refaz uma vez nos outros bancos; (2) sem o número da conversa, ela acha a conversa fechada pelo telefone para chamar o agente; (3) com mais de um link, só a primeira mensagem diz que o link anterior não vale; (4) link pronto depois das 20h espera as 8h sem virar 'troca parada' (o limite era 9 h). B1184 = 0 desliga (1), (2) e (4); contador b1184_outro */
const b1184On = env => String((env && env.B1184) || '1') !== '0', CIPQ1184 = /J[áa]\s+existe\s+um\s+contrato\s+com\s+esse\s+n[úu]mero\s+aguardando\s+retorno\s+da\s+CIP/i;
const b1177On = env =>''')

# (1) outro banco
t("      if (job.ret1176 && /^(erro|pede_conta)$/.test(String(job.estado))) {",
  "      if (D.b1184 && job.ret1176 && job.estado === 'erro' && !job.foraQ1184 && !+job.soQ1019 && (job.ops || []).length && job.ops.every(o => o && o.erro) && job.ops.some(o => o.banco === 'QUALIBANK' && CIPQ1184.test(String(o.erro)))) { job.foraQ1184 = ag; job.estado = 'extrato'; job.extratoOk = 1; job.ops = []; job.textos = []; job.enviados = 0; for (const k of ['erro', 'pacote', 'foraSo']) delete job[k]; await D.jobPoe(job); n++; try { if (D.conta948) await D.conta948('b1184_outro'); await D.log('PORT …' + String(job.cpf).slice(-4) + ': B1184 o Quali ainda tem o pedido antigo deste contrato na CIP → refaço nos outros bancos'); } catch (e) {} continue; }   /* B1184 */\n"
  "      if (job.ret1176 && /^(erro|pede_conta)$/.test(String(job.estado))) {")
t("D.b1019 && +job.soQ1019 ? { bancos: ['QUALIBANK'] } : {}));", "D.b1019 && +job.soQ1019 ? { bancos: ['QUALIBANK'] } : {}, D.b1184 && +job.foraQ1184 ? { bancos: Object.keys(PORT_BANCOS).filter(b => b !== 'QUALIBANK' && !((job.semC6 || job.foraC6) && b === 'C6')) } : {}));   /* B1184 */")
t("saldo1177: b1176On(env) && b1177On(env) ?", "b1184: b1176On(env) && b1184On(env), saldo1177: b1176On(env) && b1177On(env) ?")

# (2) a conversa fechada
t("cv = String((c && c._id) || O.conv || ''); } catch (e) { cv = String(O.conv || ''); } const m = 'TAREFA DA NUVEM",
  "cv = String((c && c._id) || O.conv || ''); } catch (e) { cv = String(O.conv || ''); } if (b1184On(env) && !/^[0-9a-f]{24}$/.test(cv)) { try { const c = await convFechada863(env, f); cv = String((c && c._id) || ''); } catch (e) {} }   /* B1184 */ const m = 'TAREFA DA NUVEM")

# (3) o texto com mais de um link
t("+ '\\n\\n⚠️ O link anterior não vale mais. É só confirmar neste aqui:\\n\\n👉 ' + g.lk +", "+ (i ? '\\n\\nEsta é separada: confirma neste link também:\\n\\n👉 ' : '\\n\\n⚠️ O link anterior não vale mais. É só confirmar neste aqui:\\n\\n👉 ') + g.lk +")

# (4) link pronto depois das 20h espera as 8h: não é troca parada
t("ag - Math.max(+Os[0].t || 0, +((j || {}).tExtrato) || 0) < 9 * 3600000)", "ag - Math.max(+Os[0].t || 0, +((j || {}).tExtrato) || 0) < (est === 'link' && b1184On(env) ? 16 : 9) * 3600000)   /* B1184: das 20h às 8h são 12 h */")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1184: %d trechos' % len(H))
