# ERROS DA RONDA — pontos parados pelo agente engenheiro

## 09/12 ~18:05 — rodada do engenheiro (nuvem, sem Chrome) parada: ficou maior que o previsto
17 falhas não vistas (ids 107–137, menos as já vistas). Nada foi marcado como visto.

1. **13.11 no Botmaker (causa principal, 9 falhas: 123,124,127,129,130,132,133,134 + 122/126 parecidas)** —
   `nuvem/worker.js` f2Trinta (linha ~1050): aos 30 min, a nuvem não acha a simulação na conversa
   do Botmaker e chama o agente ("a simulação de R$ X não aparece na conversa → não digitei").
   Repetiu nos mesmos clientes (0775 e 7176 duas vezes). Suspeita: `f2Conversa` (linha ~902) lê o Botmaker
   e procura `'Novo Crédito Disponível'` + o valor `P.lib` no texto; a simulação do Botmaker provavelmente
   sai com outro texto/formato (ou como mídia) → nunca bate. Não deu para confirmar: as linhas não trazem
   o hash da conversa do Botmaker, e sem ele a rota `/ag/bm` (acao ler) não abre a conversa.
   Falta: ler 1 conversa real (hash) e comparar o texto da simulação com o que o código procura.
   Atenção: a regra "simulação que não sai chama o agente" entrou no commit 91bb8cc (17:35).
2. **UM DONO SÓ / Daycoval invalidez 40–52 (125,131,136,120)** — a nuvem já fez o PEDIDO AO ROBÔ;
   depende da tela do Daycoval (sem Chrome aqui). 113: falta o CPF do cliente 1312.
3. **RONDA "chamado sem telefone repetido 3x" (fire 108,114,115,116?,117,118,121,135)** — chamados do robô
   sem telefone (SONIA, ⏰, LUCIANA, DAYCOVAL deslogado, VERUSKA, MAX, ALINE). Precisa de tela.
4. **Pedido ao robô sem resposta em 22 min (111, 116)** e **régua fase final parou (137)**, **119 pendente p/ Stefany**.

Clientes: nenhum resolvido nesta rodada (Zap Responder sem login na sessão; Botmaker sem hash).
