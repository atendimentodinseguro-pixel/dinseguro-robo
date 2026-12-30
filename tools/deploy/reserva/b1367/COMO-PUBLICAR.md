# B1367 — Quali: "o documento já estava" sem o status do banco não vale como anexado

**Dono:** chat da auditoria (conta 2). **Espera o OK da Stefany.** Pedido dela: 30/12/2026 15:14 ("o robô não está anexando os documentos") e 15:46 ("mesmo cliente um anexa doc e outro não").

## O defeito
No Quali, cliente com portabilidade + refin: o robô anexa no refin e, ao abrir a portabilidade logo depois, responde
"o documento já estava no Quali (frente e verso) — não troquei" **sem o trecho "status no banco"** e não anexa.
A nuvem aceita como anexado e escreve na conversa "o robô anexou". O banco fica em "Documentos não encontrados",
porque só anda com o documento na portabilidade. Visto em 30/12 (final 8074, duas rodadas) e em 28/12 (finais 7050/7051).

## O que muda (só a nuvem; 3 trechos)
1. Chave `b1367On` e as funções `tela1367` e `cedo1367`, antes da `docRes`.
2. Na `docRes`: no Quali, "já estava" sem "status no banco" → o item continua ordem ao robô (rb 1), com identificador novo,
   para sair 2 minutos depois; até 2 vezes. Na 3ª vale como antes, com uma linha para o engenheiro.
3. Na entrega das ordens ao robô (`cltRelogio`): a ordem que voltou espera os 2 minutos.

Não muda: "já estava" com o status do banco, "anexado", documento recusado pelo banco (rb 5), C6, erro do robô.
`B1367 = 0` desliga. Contadores `b1367_tela` e `b1367_fim`.

## Como publicar
```
git pull
python3 tools/deploy/reserva/b1367/gera_b1367.py                      # confere: 3 trechos, cada um casa uma vez
python3 tools/deploy/reserva/b1367/gera_b1367.py --json --publicar    # grava nuvem/worker.js e tools/deploy/publicar/b1367.json
cp tools/deploy/reserva/b1367/teste_b1367.mjs nuvem/teste_b1367.mjs
node --no-warnings nuvem/teste_b1367.mjs                              # 22 certos · 0 errados
git mv tools/deploy/reserva/b1367/gera_b1367.py tools/deploy/gera_b1367.py && git rm -r -q tools/deploy/reserva/b1367
```
Antes do push: no D1, nada sendo digitado (`portjob:%` em digitando; `f2` e `aum` em digitando/dig).
Depois do push: `gh run list --limit 3` e, no registro da ação, "ar igual ao enviado: true".

## Testes (30/12 16:17)
- `teste_b1367`: 22 certos no código novo; no código do ar erra 16.
- Vizinhos iguais antes e depois: b920, b1010, b804, b845, b816, b993, b1282, b1284, b932, b830, b933, b849, b1327, b698.
- Bateria inteira: ver o registro no diário.

## Ainda não visto com cliente de verdade
A volta saindo sozinha pela nuvem. (À mão, em 30/12 15:56, a mesma proposta pedida de novo foi anexada na hora.)

## Fica para depois (robô)
Achar na tela por que o robô lê a tela de outra proposta: conferir o próprio número com "Contrato / Status" e
fechar menus abertos antes de abrir outro. Às 15:55 havia um menu ⋮ aberto na linha da proposta, sobra da rodada anterior.
