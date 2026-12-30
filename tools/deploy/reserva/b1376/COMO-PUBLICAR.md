# B1376 — "Certo" escrito em menos de 4 segundos depois da simulação não é aceite
**Estado: RESERVA. Só publica com o OK da Stefany.** Engenheiro da nuvem, 30/12/2026, falha 6229 (final 1271).

- **Erro:** a simulação saiu 17:32:40 e o "Certo" chegou 17:32:42. A nuvem leu como aceite e passou a digitar. Ela respondia à mensagem anterior.
- **Conserto:** resposta que chega até 4 s depois da 1ª mensagem da oferta não é aceite; o agente é chamado e nada é digitado. Se o cliente repetir depois, vale. Completa a B1091 (escrito ANTES da oferta).
- **Por que não foi publicada sozinha (regra B1015):** a bateria muda. `f2`, `f2_hora`, `b856` e `b919` mandam o aceite no mesmo instante da oferta (relógio parado), e com a mudança passam a chamar o agente. É preciso ela aceitar a regra dos 4 segundos e depois ajustar esses 4 testes (aceite alguns segundos depois da oferta).
- **Já coberto pela B1378 (no ar 17:57):** a nota do agente "não é aceite", escrita antes da simulação, já segura. A B1376 cobre o cliente sem essa nota.
- **Testes:** `teste_b1376` 10 · 0 (copiar para `nuvem/`).
- **Publicar:** `SAIDA=tools/deploy/publicar/b1376.json python3 tools/deploy/reserva/b1376/gera_b1376.py`, bateria, commit e push. O `b1376.json` daqui foi conferido também em cima da B1375, B1377 e B1378.
- **Desligar:** `B1376 = 0`; contador `b1376_cedo`.
