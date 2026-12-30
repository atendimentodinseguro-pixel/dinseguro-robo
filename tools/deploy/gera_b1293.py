# B1293: gera tools/deploy/publicar/b1293.json e aplica em nuvem/worker.js
import json
A = "if (nos9 || (st9 && st9 !== 'bot' && !(String(env.B737 || '1') !== '0' && st9 === 'online'))) { await fim(2, 'p8 '"
B = r"""if (!nos9 && w627 && /wait|pend|fila|aguard|queue/.test(st9) && String(env.B1293 || '1') !== '0' && agenteApiOn(env) && !(await loasMarcado(env, r.fone)) && !(await fora1111(env, r.fone, ms.filter(m => m.autor === 'usuario'))) && (await semCpf980(env, r.fone, f2TxtMsg(ms[iu]))) !== 'tchau') { await fim(2, 'p14 fila sem resposta (B1293)'); try { await cntMais(env, 'b1293_fila'); } catch (e) {} await log(env, 'f2', String(r.fone).slice(-4) + ' B1293: a espera do primeiro atendimento acabou com a conversa na FILA e ninguém respondeu → agente chamado'); await chamaClaude(env, ag, r.fone, '', r.conv, 'CLIENTE NA FILA SEM RESPOSTA há ' + Math.round((ag - T(ms[iu])) / 60000) + ' min: é o primeiro contato desta conversa e só o robô do Zap (ou ninguém) respondeu. Assuma e responda AGORA pela regra do primeiro contato. Veja antes se ele tem outra conversa aberta ou CPF já informado.', f2TxtMsg(ms[iu]).slice(0, 200), 'Zap Responder'); continue; }   /* B1293 (engenheiro 29/12, falha 5828, final 6819): o cliente escreveu, a nuvem segurou 3 min o primeiro atendimento (B627) esperando o robô do Zap, a conversa foi para a fila e, na volta, a B647 pulava por 'status waiting' sem chamar ninguém: 40 min calada. Agora, só quem estava nessa espera e sem mensagem nossa, chama o agente. LOAS encerrado, fora do público e despedida continuam pulados. B1293 = 0 desliga; contador b1293_fila */
        """ + A
H = [[A, B]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1293' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1293.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
