# B1363 — o saldo que a câmara devolveu entra sozinho na conta da troca

**Estado: PUBLICADA em 30/12/2026 16:54 (OK da Stefany 16:37). Commit `e6cc18ab`, Action 52827877153: ar igual ao enviado: true · configurações iguais: true.**
Chat principal (conta 2), 30/12/2026.

## A regra (Stefany, 30/12 14:59)
Na troca (portabilidade + refin), na digitação e na redigitação, os dados valem nesta ordem:
1. o saldo devedor que voltou da câmara;
2. o extrato de empréstimo do cliente;
3. só sem os dois, o sistema.

## O que faltava
A conta da troca (`portSaldo`) já punha o saldo informado na frente do extrato e do sistema, mas ninguém informava esse saldo: só o robô lendo a tela do C6 (B1304) ou o agente, à mão.
O C6 escreve no New Corban, nas observações da portabilidade, o que a câmara devolveu (saldo, parcelas a vencer, valor da parcela, data do retorno). A nuvem não lia isso.
Conferido em 30/12: de 13 retornos de dois dias, só 2 tinham entrado na linha do tempo (a leitura comum pega 10 observações e nem sempre passa de novo pela proposta).

## O que a B1363 faz
1. **Varredura** (`varre1363`, a cada 5 min, dentro da régua): acha as portabilidades do C6 com o saldo devolvido nos últimos 30 dias e ainda não lidas, e pede a leitura pela fila (no máximo 4 por vez).
2. **Leitura** (mensagem `cip1363` da fila): lê a ficha e as 50 observações da proposta no New Corban e guarda os números por CPF e contrato (`sd1363:<cpf>:<contrato>`, 45 dias). Limite do New Corban → a fila tenta de novo.
   A leitura comum das observações (`ltNc`) também guarda, quando o quadro passa por ela.
3. **Conta** (`portSimula`) e **oferta** (`portPrevia`): em qualquer oferta, simulação, digitação ou redigitação desse contrato, por 30 dias, usam o saldo, as parcelas a vencer e a parcela devolvidos, e tiram a taxa deles. A origem do saldo sai como `CIP: saldo que a câmara devolveu em dd/mm`.
4. **O que não muda**: saldo informado no pedido (`saldoReal`) continua na frente; contrato que sumiu do extrato do cliente continua barrado; números que não fecham com a parcela do contrato não são usados (e a conta avisa).
5. Só o C6 escreve esses números. FACTA e Quali seguem como antes.

Nenhuma mensagem nova ao cliente. Nenhuma tela de banco.

## Chave de desligar
`B1363 = 0` desliga tudo (varredura, leitura e uso na conta). Contadores: `b1363_guarda`, `b1363_usa`.

## Testes
- `teste_b1363.mjs`: 76 certos · 0 errados no código novo; no código de antes, os 4 casos que valem para ele passam.
- Texto real de duas portabilidades de 30/12 (propostas finais 7097 e 7185, lido pelo conector do New Corban, fora do repositório) passou pela leitura nova: saldo, parcelas, parcela e contrato certos.
- Bateria inteira da pasta `nuvem/` (646 testes, cada árvore com o seu `worker.js`): os mesmos 17 testes falham antes e depois, do mesmo jeito (pronto_b914_teste, teste_anubm, teste_aum, teste_b589, teste_b613, teste_b621, teste_b641, teste_b669, teste_b712, teste_b719, teste_clt, teste_f2, teste_f2_hora, teste_fila4, teste_fupm, teste_pagotodos, teste_refinfacta). O `teste_aglink` falhou uma vez na rodada em paralelo do código de antes e passa sozinho nas duas árvores (9 · 0).

## Como publicar
1. `git pull --rebase`. Conferir que nenhuma troca está sendo digitada há menos de 5 min.
2. `python3 tools/deploy/reserva/b1363/gera_b1363.py nuvem/worker.js nuvem/worker.js tools/deploy/publicar/b1363.json`
3. `cp tools/deploy/reserva/b1363/teste_b1363.mjs nuvem/teste_b1363.mjs` e rodar: `TZ=UTC node --no-warnings nuvem/teste_b1363.mjs`
4. Commit só desses arquivos e push. A Action `publicar-nuvem` tem de dizer: `ar igual ao enviado: true · configurações iguais: true`.
5. Depois: conferir no banco de dados os registros `sd1363:` e a linha `B1363 a câmara devolveu o saldo…` no registro.

## Visto no ar
Às 16:55 de 30/12 a nuvem guardou 3 retornos reais daquele dia (propostas finais 5916, 7143 e 7185), com os números iguais aos do banco. Uma quarta (final 7168) ficou sem nada: o New Corban não tinha as linhas do retorno dela. O C6 nem sempre escreve o retorno no New Corban.

## O que ainda não foi visto com cliente real
Nenhuma redigitação de verdade usou esses números ainda. Na primeira, conferir o aviso `(B1363)` no resultado da simulação e o contador `b1363_usa`.
