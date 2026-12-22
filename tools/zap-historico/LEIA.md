# Histórico do Zap Responder (evidências) — relatório em texto → pasta LOTE ZAP RESPONDER

Feito em 22/12/2026 (conta 1). Converte o relatório de conversas que o Zap Responder exporta (um `.txt` por mês, dentro de um zip) em uma pasta no mesmo modelo do LOTE BOTMAKER: um PDF e uma página por cliente (telefone), mídias separadas por telefone, índice com busca e CSV.

Arquivos:
- `parse.py` / `converte.py`: leem os `.txt` e montam as conversas por cliente (`zap.json.gz`). Os nomes dos atendentes entram pela linha de comando; quem não é Bot, Sistema nem atendente é o cliente.
- `zmg.js`: o gerador de página + PDF (é o `bmg.js` do Botmaker com: linhas do Sistema no meio da conversa, departamento no início de cada atendimento, período pelo menor/maior horário).
- `zrun.js`: roda na aba. Baixa as mídias, converte as fotos para dentro do PDF, gera tudo, monta o índice e fecha um zip só.
- `gera.mjs`: teste no Node (sem imagens), para olhar o modelo antes de rodar.

Como rodar (gasta pouco: o robô faz sozinho, o Claude só confere):
1. `python3 converte.py <pasta dos txt> zap.json.gz "Atendente 1,Atendente 2,..."`
2. Chrome do atendimento, aba própria aberta em qualquer mídia de `https://s3.zapresponder.com.br/...` (o contêiner do Claude não alcança esse endereço; a aba alcança e as mídias são públicas).
3. Criar um campo de arquivo na página e mandar com a ferramenta de envio de arquivo: `zap.json.gz`, `zmg.js`, `zrun.js`, `LEIA-ME.txt` e os `.txt` originais (até 3,8 MB por envio).
4. Na aba: definir `BMG_AG` (atendentes) e `BMG_ORIGEM='Zap Responder'`, carregar `zmg.js` e `zrun.js`, depois `await ZX.carrega(arquivo)` → `await ZX.baixa(6)` → `await ZX.gera()` → `await ZX.zip()` → `ZX.salva()`. Baixa `LOTE ZAP RESPONDER.zip` em Downloads.
5. No computador: extrair o zip (pela ponte do computador, em pedaços de até ~140 s, e conferir o tamanho de cada arquivo no fim).

Números da rodada de 22/12/2026 (relatório de 05/06 a 03/12/2026): 6.265 atendimentos, 2.551 clientes, 33.204 mensagens, 1.197 mídias (1 não existe mais no Zap Responder), 4.100 páginas de PDF, zip de 534 MB.

O que o relatório não traz: mensagens de modelo (template) aparecem só como "sem conteúdo exportável"; 10 mídias vieram com endereço inválido (blob).

Sem dado de cliente neste repositório.
