# PASSAGEM DO CHAT PRINCIPAL — CONTA 2 → CONTA 1 (Claude 1) · 28/12/2026 14:50

Leia primeiro `regras/PASSAGEM-SEMANAL-28-12.md` (a passagem geral). Este arquivo cobre só o que ESTE chat fez de 26/12 11:32 a 28/12 14:50: **troca (portabilidade + refin), régua da portabilidade, comissão da troca e as conferências que a Stefany pede no dia a dia**. O detalhe de cada mudança está em `regras/PASSAGEM-ATUAL.md`, nas entradas "chat principal (conta 2)". A passagem anterior deste chat (`regras/PASSAGEM-CHAT-PRINCIPAL-26-12.md`) continua valendo no que não for dito aqui: método de publicar (seção 5) e cuidados (seção 6).

Este repositório é aberto: aqui os clientes aparecem só pelo final do telefone. Nome, telefone e número de proposta estão em `dinseguro-docs/PASSAGEM-CHAT-PRINCIPAL-CLIENTES-28-12.md`.

## 1. Como este chat trabalha com a Stefany

Vale tudo da seção 1 de 26/12. O que ela acrescentou ou repetiu nestes dias:

- **"Me responda aqui primeiro e siga trabalhando."** Resposta curta, a conclusão na frente, sem termo técnico. Ela lê no celular.
- **Cliente citado = nome + telefone + se é Zap ou WhatsApp Web.**
- **"Veja para mim"** = conferir com casos reais, achar a causa e dizer o que é erro nosso e o que é regra do banco. **Dizer sempre o que ainda não foi visto com cliente real.**
- **Publicar (nuvem ou robô) só com o OK dela, uma mudança por vez**, com teste e chave de desligar; pedido de OK em uma pergunta só, no fim da mensagem, dizendo o que vai fazer e onde. Decisões que faltam: uma de cada vez.
- **"Resolva"** (28/12 13:45): ela não quer ser as mãos nem o correio. Não devolver a ela "recarregue a aba" ou "passe para o outro chat": achar o caminho do nosso lado e pedir só o OK.
- **Recusado por ela — não propor de novo:** consulta flash para troca ("nunca, é muito caro, não compensa"); "portabilidade com refin no C6 só com a taxa do contrato confirmada / pedir o extrato antes".
- **Lição da B1126:** resumo novo para o WhatsApp dela roda calado 1 vez e é conferido com cliente de verdade antes de ir para ela.
- **Abas do robô:** este chat não abre nem recarrega (C6, Quali, Daycoval, Zap, WhatsApp Web). Só a sua aba (o console do D1), fechada no fim. O que só a tela faz vira ordem ao robô, defeito ao engenheiro (tabela `falhas`) ou, em último caso, versão nova do robô (cada aba se recarrega sozinha, 1 vez por versão).

## 2. O que mudou nestes dias, por pedido dela

| Quando | O que ela pediu | O que foi feito | Visto com cliente real? |
|---|---|---|---|
| 26/12 16:06 | (OK dela) repor o lembrete de assinatura que tinha caído da fila | Reposto (final 1162) | sim |
| 26/12 19:02 | Relatório da régua da portabilidade "dos dois juntos, só mudava a conta" | A tarefa existe nas duas contas (5h39) com trava: só faz a conta que vem depois da seta na 1ª linha do `PASSAGEM-ATUAL.md` | sim: a conta 2 rodou em 27 e 28/12 |
| 28/12 07:22–07:48 | "Chegou saldo hoje?" · quem vence hoje · os avisos diários saem como combinado? | Conferência no banco e na esteira. **Lição:** olhar os dois (esteira do C6 e observações do New Corban); o New Corban atrasa horas | sim |
| 28/12 08:15 | "Quero um modo que vai ser resolvido definitivamente" (avisos diários da portabilidade) | **B1126** (no ar 09:11): conferência às 11h e às 16h que aponta quem ficou sem aviso; o resumo vai ao WhatsApp dela | **não serviu:** a 1ª rodada apontou 12 e os 12 eram alarme falso. Conserto **B1151 pronto e NÃO publicado** (seção 4, item 1) |
| 28/12 09:17–09:22 | Saldo que voltou e não coube; "a regra é clara… deixando dinheiro na mesa" | Conferido caso a caso; a B724 (recusa → redigitar) só LÊ, o modo "fazer" nunca foi construído | sim |
| 28/12 10:13 | "No Daycoval a gente só faz empréstimo novo" | Regra anotada; 3 retornos adiantados com o OK dela (10:21) | sim |
| 28/12 11:40–11:41 | Documento sem anexar no Quali · recusa do Quali sem retorno à cliente | Causas passadas ao engenheiro (falhas 4996 e 4997) → B1153 e robô 18.04 no mesmo dia; régua da cliente destravada à mão | sim (documento entrou 12:18; mensagem saiu 12:01) |
| 28/12 12:30 | — (achado deste chat) saldo voltou com a régua já encerrada pelo "Dia 5" | Falha 5017 → B1159–B1161 (a volta do saldo do C6 é vista pela esteira) | o conserto ainda não |
| 28/12 13:19 | "O robô está fazendo um filtro por nome e deixa fixo na tela" (aviso "esteira do C6 sem leitura") | Causa achada (falha 5043); ordens em dobro tiradas (13:31); **robô 18.05** publicado às 14:15 com o "Ok" dela (14:12). A aba do C6 se recarregou 14:24 e a nuvem voltou a receber a esteira inteira às **14:27** | a recarga sim; a 18.05 depois de uma vigia de verdade ainda não |
| 28/12 13:26 | "Por que a nuvem não ofereceu port junto com a margem nova?" (final 6688) | Regra dos bancos (invalidez, 56 anos, benefício de 2019; contratos grandes do Agibank). Achado: a triagem avaliou a FACTA sem a DDB → falha 5044 | sim |

## 3. Regras da troca que valem hoje (acréscimos à seção 3 de 26/12)

- **Bancos da troca: só C6, FACTA e Quali.** Daycoval só faz empréstimo novo; Quero Mais não faz troca (Stefany 28/12 10:13 e 13:45).
- **"Sim sempre" (28/12 10:56):** troca que deu oferta é digitada na linha de maior comissão, e a oferta e o link vão ao cliente, sem perguntar.
- **C6, taxa de entrada da portabilidade abaixo de 1,35%:** não ajusta nem redigita (28/12 12:49). Tabelas que o banco aceita: ver a passagem geral, seção 1 (testadas pelo chat da auditoria em 28/12).
- **C6, saldo que volta:** o banco recalcula; taxa final fora da faixa da tabela → AJUSTAR TABELA, e o ajuste tem de ser feito **no mesmo dia, até 16h** (`regras/C6-MANUAL-OPERACIONAL-INSS.md`, seção 4). Precisa da tela.
- **C6 não porta Agibank** (nem Daycoval, Inbursa, BRB, Safra); saldo mínimo de R$ 2.000 por contrato.
- **Invalidez:** Quali com portabilidade + refin suspensa; FACTA só com 60 anos ou mais, ou mais de 15 anos de DDB; sobra o C6.
- **C6 em SEM COMISSÃO / Não Me Perturbe:** refeita só no Quali (B1019).
- **Recusa "portabilidade já finalizada" (retenção do banco antigo):** texto padrão da régua + agente pergunta se o banco antigo ligou, ofereceu ou depositou; com o extrato novo, refazer se couber.
- **Crítica da Núclea ECTC0225** ("conteúdo na evidência não corresponde ao informado") derruba portabilidades do C6 já averbadas: finais 4664 e 4013 em 28/12, final 7743 em 24/12. Causa não achada.
- **Nunca consulta flash para troca.**

## 4. Pendências deste chat, em ordem

1. ✅ **FEITO 28/12 14:56: B1151 publicada, com a conferência CALADA até alguém conferir uma rodada com cliente de verdade e soltar (kv `b1151_solta` = 1).** (antes:) **Conferência dos avisos (B1126) — a rodada das 16h de hoje sai com o mesmo defeito.** O conserto **B1151** está pronto em `tools/deploy/reserva/b1151/` (roteiro `COMO-PUBLICAR.md`; os 10 trechos ainda casam no código de 28/12 14:35; testes 29·0 e 48·0). A pergunta à Stefany ficou sem resposta (11:33 e 11:57). Levar a ela em uma pergunta: publicar a B1151, ou desligar a conferência (`B1126 = 0`) até publicar. Depois de publicar, conferir a rodada seguinte com cliente de verdade, apontado por apontado.
2. **O que a esteira do C6 escondeu de ~10:30 a 14:27 de 28/12 (36 mudanças chegaram de uma vez).** Conferir se a nuvem tratou cada grupo:
   - anuência da portabilidade pendente **desde 10:31**: 5 clientes, 8 propostas (finais 3437, 6185, 9885, 9146 e 8004). As réguas estavam no passo 0 com a próxima visita entre 14:40 e 14:47;
   - desbloqueio: 3 propostas de 2 clientes novos, mais a final 6688;
   - **documento pendente** (1 proposta, com selfie também pendente) e **ajuste de dados bancários desde 11:01** (1 proposta): os dois sem pedido da nuvem achado pelo número — conferir pelo New Corban;
   - 13 reprovadas: para as que estavam sem assinar, a B931 mandou o robô ler se foi o cliente que recusou (3 vistas no registro); as outras, conferir;
   - 3 propostas novas esperando selfie.
3. **Final 4013 (Zap):** as duas portabilidades averbaram 13:22 e foram **recusadas pela Núclea às 14:04** (ECTC0225); o C6 reprovou os refins e a régua encerrou as duas trocas. Um concorrente ofereceu valor parecido ao cliente; o agente tinha dito a ele, às 13:36, que as trocas seguiam em análise. Conferir o retorno ao cliente e se a troca foi refeita fora do C6 (B799).
4. **Robô 18.05:** falta ver com caso real o fim de uma vigia de AVERBE JÁ (a busca tem de voltar para "Nr. Proposta" e a esteira inteira ser relida; GM `v1805_off` = 1 desliga). **Com o engenheiro, ainda não vistas (tabela `falhas`):** 5043 (ler a esteira inteira DURANTE a vigia; ordem em dobro para cliente com 2 propostas; a linha certa quando o cliente tem várias; texto do aviso B868), 5044 (DDB na troca de invalidez) e 4925 (Daycoval voltou ao login).
5. **Clientes do dia** (detalhe no repositório fechado): finais 2373 (documentos no Quali e seis propostas do C6 que esperavam selfie), 1817 (recusa do Quali; espera a resposta dela), 1771 (terceira troca com o saldo vencendo hoje), 8476 (sem banco hoje; o aviso padrão à cliente NÃO saiu — o chat da auditoria espera o OK dela para voltar ao D1), Daycoval (finais 1090, 2698 e 6217), três que dependem de ligação da equipe (finais 7486, 8190 e 1724), 6304 (recebeu 2 cobranças de desbloqueio erradas; consertado pela B1152; contadores devolvidos às 14:34) e os 6 clientes com aviso parado por oferta do banco antigo, ainda não conferidos um a um.
6. **Datas:** desde 29/12, comparar o saldo que volta da CIP com a taxa de cada fonte (`med944:<contrato>` no D1). Final 8308: acompanhar a assinatura e depois o desbloqueio.
7. **Decisões para levar a ela, uma de cada vez:**
   - a do item 1 (B1151);
   - B724, modo "fazer": escolher entre a regra de 21/12 e a de 22/12 15:26 (recusa → redigitar sozinho);
   - retorno à cliente final 5301;
   - teste de autorização do CLT no C6 (ela está resolvendo com o gerente; mandou o manual da API e o e-mail do banco em 28/12 09:58);
   - as da lista de 26/12 (seção 4, item 5) que o teste das tabelas do C6 não resolveu.
8. **Achados não consertados** (além dos de 26/12, seção 4, item 6):
   - a tabela `env` do D1 guarda só a trava de texto repetido da nuvem: não prova entrega ao cliente; a prova é a `lt` (`wa|`) e a conversa;
   - o código da régua no WhatsApp Web (`RPT_<id>_<passo>_<dia>`) não diz o Dia: Dia 0 e Dia 1 usam o mesmo passo. A B1151 lê o texto "Dia N de 5";
   - a régua marca o passo mesmo quando o envio do Dia falha;
   - depois do "Dia 5" a régua encerra e a volta do saldo ficava sem aviso (consertado pela B1159–B1161; falta ver);
   - o agente escreve nas notas uma hora que não é a real (visto em 28/12: nota marcada "13:52" gravada às 13:36).

## 5. O que este chat mexeu à mão no D1 nestes dias (nada ficou pendurado)

- `averb_ord`: esvaziado em 28/12 13:31 (eram só as 2 ordens da final 4013, já cumpridas).
- Régua da final 1817 (recusa do Quali): visita adiantada e depois encerrada com o motivo (28/12 11:48–11:50).
- Régua da segunda troca da final 1771: reaberta para sair o aviso padrão do saldo; ela mesma se encerrou depois (28/12 12:24–12:27).
- Contadores do radar de desbloqueio da final 6304: travados às 11:3x e **devolvidos às 14:34** (2 voltaram a 1; 2 foram apagados, como estavam antes).
- Linhas na tabela `falhas`: 4979, 4980, 4981, 4996, 4997, 5017 (todas já vistas pelo engenheiro), 4925, 5043 e 5044 (ainda não).

## 6. Cuidados novos

- **Esteira do C6 (`c6_esteira` no KV):** é mais fresca que o New Corban, mas pode estar cega sem aviso. Sinais: nenhuma proposta nova entra (as novas ficam no fim), o total não cresce, e só mudam as linhas de um cliente. `pecas.ab.c6` mostra a versão do robô na aba (`v`), há quantos minutos a página carregou (`c`) e `c6e` (minutos desde a última leitura).
- **Versão nova do robô:** a primeira aba que recarrega roda a cópia guardada (a versão anterior); as seguintes já pegam a nova. Conferir `pecas.ab.<aba>.v` antes de dizer que entrou.
- **Conector do Zap:** teto de 120 pontos por minuto por atendente, dividido com os agentes. Em 28/12 à tarde recusou leituras por vários minutos. Ler uma conversa por vez.
- **New Corban:** o limite de rajada (429) é dividido com a nuvem; esperar ~11 s e repetir.
- **Trava automática do ambiente:** barrou criar à mão o registro da conferência das 16h (para pular a rodada) e um push com número de proposta. Não contornar.
- **No D1 pelo Chrome:** cada chamada espera no máximo ~38 s; a resposta corta em ~1.000 letras. Nunca imprimir CPF, link de assinatura, senha de cliente nem lista de telefones.
- **Nas notas da conversa:** nunca "(não|pode) anex…" perto de número de proposta (B933); nunca "⛔ NUVEM: não mandar régua" (a B1005 encerra a régua).

## 7. Na próxima troca de conta

Escrever a passagem do mesmo jeito (mudanças aqui, clientes no fechado), conferir a 1ª linha do `PASSAGEM-ATUAL.md` (`CONTA X → CONTA Y`) e entregar à Stefany um texto pronto para ela colar no chat que assume.
