# B1171 — agente na conta 1 sem o painel da Cloudflare (reserva, espera o OK da Stefany)

**Para que serve.** A variável `AG_CONTA` só muda no painel, e o painel só abre no Chrome do atendimento. Com ele fora da conta 1, esta mudança faz a nuvem chamar primeiro a conta 1 enquanto a variável disser 2. Vale até 05/01/2027 00:00. Quando o painel disser 1, não faz mais nada. `B1171 = 0` desliga.

**Testes (28/12 15:10, sobre o código do ar de 14:56):** teste_b1171 14·0 (o código do ar erra 9), teste_b997 19·0, teste_b1024 27·0; bateria de 477 arquivos: só 11 falhas, as mesmas do ar.

**Como publicar, depois do "sim":**
1. `git pull --rebase`; se alguém publicou depois de 14:56, tudo bem: o gerador confere se os 5 trechos ainda casam.
2. `cp tools/deploy/reserva/b1171/gera_b1171.py tools/deploy/ && cp tools/deploy/reserva/b1171/teste_b1171.mjs nuvem/`
3. `python3 tools/deploy/gera_b1171.py && node nuvem/teste_b1171.mjs && node nuvem/teste_b997.mjs`
4. `git rm -r tools/deploy/reserva/b1171`, um commit só com o gerador, o teste, `nuvem/worker.js` e `tools/deploy/publicar/b1171.json`, push, e conferir na Action "ar igual ao enviado: true · configurações iguais: true".
5. Conferir no Zap que voltaram as notas "AGENTE NUVEM" e que os clientes parados foram respondidos.

**Se o Chrome do atendimento aparecer antes:** mudar `AG_CONTA` para 1 no painel, com o OK dela, e esta reserva deixa de ser necessária.
