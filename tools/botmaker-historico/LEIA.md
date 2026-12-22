# Histórico do Botmaker (evidências) — baixar e montar

Feito em 22/12/2026 (conta 1) para baixar o que faltava do Botmaker (01/12 a 17/12/2026) e montar no mesmo modelo da pasta LOTE BOTMAKER.

- `bmg.js`: gera a página e o PDF de uma conversa no modelo "visual do Botmaker" (testado contra a amostra: 170 de 173 páginas saem idênticas).
- `run.js`: junta as mensagens, acha a linha de cada conversa no índice antigo, baixa a mídia, grava página + PDF e refaz o índice. Nada é apagado; o índice antigo fica guardado como `indice-ate-02-12-2026.html`.

Como roda: aba própria em `https://go.botmaker.com/robots.txt` no Chrome do atendimento (a pasta LOTE BOTMAKER já está liberada nesse Chrome, IndexedDB `bmHist2`, chave `root`). As mensagens vêm da API oficial do Botmaker por dentro da nuvem (rota `bm_exp`, B768, só leitura, chave temporária, fecha em 27/12/2026). O intervalo por pedido na API é de no máximo 1 mês.

Passos na aba: `BMX.prepara()` → `await BMX.mapaAntigo()` → `await BMX.midia()` → `await BMX.gera()` → `await BMX.indice()` → `await BMX.guardaListas()`.

Sem dado de cliente neste repositório: os nomes dos atendentes entram pela variável `BMG_AG` na própria aba.
