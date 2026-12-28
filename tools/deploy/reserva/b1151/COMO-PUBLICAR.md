# B1151 — conserto da conferência dos avisos da portabilidade (B1126)

**Só publicar com o "sim" da Stefany.** A pergunta foi feita em 28/12 às 11:33 e às 11:57 e ficou sem resposta. Enquanto não entra, cada rodada da conferência (11h e 16h) vai ao WhatsApp dela com alarmes falsos. A outra saída é desligar a conferência com a variável `B1126 = 0` (também só com o OK dela).

## O que muda (10 trechos em `nuvem/worker.js`, chave `B1151 = 0` volta ao comportamento da B1126)

1. A conferência procura a conversa ATUAL do cliente pelo telefone (`nvConv`) e só depois a conversa guardada na régua (`R.conv`, a da criação da troca). Era a causa de 11 dos 12 alarmes falsos de 28/12 às 11h.
2. "Dia N" que o cliente já recebeu em dia anterior (o banco mudou a data de envio à CIP) não conta como "sem aviso": a conferência lê o texto "Dia N de 5" nas mensagens dos últimos 12 dias (fila do WhatsApp Web e conversa do Zap, no máximo 6 clientes por rodada). O resumo ganha a linha "Já tinham recebido o aviso deste dia antes (o banco mudou a data): N."
3. "Prazo vencido" de troca que o New Corban já mostra cancelada ou paga sai da lista (lê a etapa de no máximo 8 propostas por rodada).

## Como publicar

1. `git pull --rebase`.
2. `cp tools/deploy/reserva/b1151/gera_b1151.py tools/deploy/` · `cp tools/deploy/reserva/b1151/teste_b1151.mjs nuvem/` · `cp tools/deploy/reserva/b1151/teste_b1126_novo.mjs nuvem/teste_b1126.mjs` (o teste antigo muda 1 linha: a leitura paginada a mais; a troca exata está em `troca_teste_b1126.json`).
3. Ensaio sem mexer no repositório: `python3 tools/deploy/gera_b1151.py --ensaio /tmp/worker_b1151.js` e depois `W8SRC=/tmp/worker_b1151.js TZ=UTC node --no-warnings nuvem/teste_b1151.mjs` (29 certos) e `W8SRC=/tmp/worker_b1151.js TZ=UTC node --no-warnings nuvem/teste_b1126.mjs` (48 certos).
4. Valendo: `python3 tools/deploy/gera_b1151.py` (troca o `nuvem/worker.js` e grava `tools/deploy/publicar/b1151.json`). Bateria inteira: só as 11 falhas antigas, iguais antes e depois.
5. Diário, `git add` dos arquivos, um commit só para a publicação, push (o `publicar/b1151.json` novo dispara a Action `publicar-nuvem`).
6. Conferir no registro da Action: "ar igual ao enviado: true · configurações iguais: true".
7. Conferir a rodada seguinte com cliente de verdade ANTES de dizer que está certo: cada apontado, um por um (conversa atual pelo telefone, fila do WhatsApp Web, New Corban).

## Situação em 28/12 14:35

Os 10 trechos ainda casam 1 vez cada no `nuvem/worker.js` do repositório de agora (depois da B1167). Testes sobre o código de agora: B1151 29 certos · 0 errados; B1126 48 certos · 0 errados. O `worker.js` do repositório não é cópia fiel do ar: se a Action recusar um trecho, refazer em cima do código do ar.

Lição que fica: resumo novo para o WhatsApp da Stefany roda calado 1 vez e é conferido com cliente de verdade antes de ir para ela.
