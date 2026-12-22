# Histórico do Botmaker (evidências) — baixar e montar

Feito em 22/12/2026 (conta 1) para baixar o que faltava do Botmaker (01/12 a 17/12/2026) e montar no mesmo modelo da pasta LOTE BOTMAKER.

- `bmg.js`: gera a página e o PDF de uma conversa no modelo "visual do Botmaker" (testado contra a amostra: 170 de 173 páginas saem idênticas).
- `run.js`: junta as mensagens, acha a linha de cada conversa no índice antigo, baixa a mídia, grava página + PDF e refaz o índice. Nada é apagado; o índice antigo fica guardado como `indice-ate-02-12-2026.html`.

Como roda: aba própria em `https://go.botmaker.com/robots.txt` no Chrome do atendimento (a pasta LOTE BOTMAKER já está liberada nesse Chrome, IndexedDB `bmHist2`, chave `root`). As mensagens vêm da API oficial do Botmaker por dentro da nuvem (rota `bm_exp`, B768, só leitura, chave temporária, fecha em 27/12/2026). O intervalo por pedido na API é de no máximo 1 mês.

Passos na aba: `BMX.prepara()` → `await BMX.mapaAntigo()` → `await BMX.midia()` → `await BMX.acertaMidia()` → `await BMX.geraPar(6)` (quem falhar: `await BMX.geraPar(1)`) → `await BMX.indice()` → `await BMX.guardaListas()`.

O que a rodada de 22/12 ensinou:
- Conversa que já existia antes de 01/12: o histórico antigo está nos dados brutos da própria pasta (`dados-brutos/meses`). Use `await BMX.antigoLocal(ids)` antes do `prepara`; não precisa da API (pedir conversa por conversa na API em volume fez a API responder 401 por alguns minutos).
- A hora das mensagens só vai até o segundo e a API muda a ordem das mensagens do mesmo segundo de um pedido para outro. Por isso `acertaMidia` acerta os vídeos do robô pelo título e os PDFs do robô devem ser conferidos pelo tamanho.
- Nome de arquivo não pode começar com ponto (o gerador já tira).
- `mapaAntigo` lê a página antiga da conversa; depois que a conversa é refeita a página antiga não existe mais, então ele só vale na primeira passada.

Sem dado de cliente neste repositório: os nomes dos atendentes entram pela variável `BMG_AG` na própria aba.
