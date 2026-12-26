# PASSAGEM DO CHAT PRINCIPAL — CONTA 1 → CONTA 2 (Claude 2) · 26/12/2026

Leia primeiro `regras/PASSAGEM-SEMANAL-26-12.md` (a passagem geral da semana). Este arquivo cobre só o que ESTE chat fez: **troca (portabilidade + refin), régua da portabilidade, tabela e comissão da troca, e as conferências que a Stefany pede no dia a dia**. O detalhe de cada mudança, com chave e teste, está em `regras/PASSAGEM-ATUAL.md`, nas entradas "chat principal (conta 1)".

Este repositório é aberto. Os clientes em aberto, os números de comissão e os atalhos do D1 estão no repositório fechado: `dinseguro-docs/PASSAGEM-CHAT-PRINCIPAL-CLIENTES-26-12.md`.

## 1. Como este chat trabalha com a Stefany

Ordem dela, que vale desde o começo: **"Continue o trabalho da nuvem da Dinseguro sem mudar nada. Siga o mesmo método de publicar: só o seu diff em cima do código que está no ar, conferir depois e implantar só com o meu OK. Responda sempre em português, curto."**

- Português sempre, curto, sem termo técnico. Ela lê no celular.
- Pergunta dela se responde na hora; depois o trabalho segue.
- **Neste chat, publicar na nuvem só com o OK dela, mudança por mudança.** (Quem pode publicar conserto de defeito sem esperar é o plantão do engenheiro.)
- Pedido de OK: uma pergunta só, sozinha no último parágrafo, com a ação e o alvo em palavras simples.
- "Veja para mim" quer dizer: conferir com casos reais, achar a causa e dizer o que é defeito nosso e o que é regra do banco.
- Dizer sempre o que ainda não foi visto com cliente real.
- Ela decide: cancelar proposta assinada, mensagem a cliente fora do padrão, regra de negócio nova.
- `git pull` antes de tudo: outros chats publicam na mesma nuvem. Reserve o número B com um arquivo `tools/deploy/hunks-bNNN.json` e a linha "Próximo número livre" do diário.

## 2. O que mudou nestes 7 dias, por pedido dela

| Quando | O que ela pediu | O que foi feito | Visto com cliente real? |
|---|---|---|---|
| 23/12 00:12 | Guardar a regra do relatório "quem assinou" | Regra 15 (`REGRAS-POR-SITUACAO-15`) | sim |
| 23/12 08:16 | FullConsig com 1 contrato e margem, Multicorban com 3 e margem zerada: "não dá para oferecer uma coisa que a gente provavelmente não tem" | **B812**: contratos ou margem diferentes nos dois → só o extrato de empréstimo confirma; contrato em banco nosso (FACTA) a nuvem confere sozinha | sim (12 vezes) |
| 23/12 09:15 | Troca parada em desbloqueio ou anuência "com extrema urgência" | **B814**: aviso diário e "LIGAR HOJE" quando a anuência vence | sim (3 vezes) |
| 23/12 10:06 | Relatório da régua da portabilidade todo dia às 6h | Tarefa agendada "Régua da portabilidade" (5h39), só leitura. Roteiro em `dinseguro-docs/relatorios/regua-portabilidade/` | sim, todo dia |
| 24/12 11:01 | "Todo mundo com portabilidade em andamento recebeu mensagem?" | **B893**: fala sobre oferta do banco antigo pausa a régua, não encerra; os 5 dias úteis contam do envio à CIP | sim: 5 contagens corrigidas e 1 pausa |
| 24/12 12:29 | Avisar a volta do saldo no mesmo dia | **B898**: a régua olha o status a cada 2 h, avisa a volta do saldo e para o "Dia X" | a visita sim (667); o aviso do saldo ainda não |
| 24/12 13:12 | Redigitar as trocas da FACTA de um cliente, paradas em "264" | Digitar de novo o mesmo contrato destrava a proposta antiga; a nova é cancelada como duplicada e o cliente não precisa assinar de novo. Não virou regra da nuvem | sim |
| 25/12 14:52 | A régua reabria para o agente fala já respondida | **B900**: fala que o agente já viu só é marcada como lida | sim (40 vezes) |
| 25/12 17:13 | "Pediram para o cliente fazer a anuência?" | **B934**: portabilidade paga não é "cliente já recebeu"; toda troca tem DUAS anuências (portabilidade e refin) | sim (11 trocas voltaram a contar; o refin do caso de origem foi pago em 26/12) |
| 25/12 18:47 | Anuência × bloqueio no Quali | **B940**: "Anuência da Portabilidade - Benefício bloqueado" é fase de DESBLOQUEIO | sim (1 correção) |
| 25/12 22:18 | "Quase todas as portas do C6 caem na Flex 5" | **B944**: a nuvem lia o extrato pela metade e não sabia a comissão das Flex 1, 2 e 3. Arquivo de comissão novo no ar | sim (10 contratos com a taxa do extrato em 26/12) |
| 25/12 22:21 | "O extrato é prioridade… a simulação deve ser refeita… e mandar o link novo" | **B947**: o extrato manda na troca, chegue antes ou depois do link | em parte: 4 extratos conferidos (3 sem mudança, 1 segurado por nota do agente). Nenhuma troca refeita ainda; falta ver o robô cancelando a antiga no C6 |
| 26/12 09:12 | (OK dela) | **B956**: a FACTA avisa que a anuência já foi feita e a nuvem para de pedir | sim (8 propostas em 26/12) |
| 26/12 09:14 | (OK dela) | **B968**: o extrato que o cliente já mandou vale 7 dias para a taxa da troca; outro PDF depois dele não apaga | sim (4 vezes; numa delas a troca saiu na tabela Normal pela taxa real) |
| 26/12 10:11 | (OK dela, 10:10) Fila do WhatsApp Web entupida na volta do computador: 7 clientes com mensagem repetida, 15 cobranças presas, 7 perdidas | **B976**: cada mensagem entra sozinha, a fila guarda 200, o robô recebe até 8 por vez e nada se repete | em parte: 8 mensagens novas saíram, uma a cada 16 s, sem repetir. Falta ver o computador cair e voltar |

Conferências feitas, sem mudança na nuvem:
- **Tabela da FACTA e do Quali (26/12):** a nuvem escolhe a tabela de maior comissão que o banco oferece e cadastra sozinha a que falta. A FACTA só entra na troca quando C6 e Quali não pegam o contrato (regra dela de 16/12, `PORT_FACTA_SO_SOBRA`).
- **Flex do C6 (25 e 26/12):** das trocas sem extrato, quase todas usam a taxa padrão de 1,50% do New Corban e caem na Flex 4 ou 5. Com a taxa real sobem de tabela. Análise em `dinseguro-docs/comissoes/ANALISE-FLEX-C6-25-12.md`.

## 3. Regras da troca que valem hoje

- **De onde vem a taxa e o saldo de cada contrato, nesta ordem:** saldo real informado (`saldoReal`), extrato do cliente (emitido há até 7 dias), New Corban (taxa padrão de 1,50%).
- A margem não segue essa regra: continua valendo o extrato das últimas 36 h.
- Sem oferta só por taxa ou saldo, e sem extrato: a nuvem pede o extrato antes de dizer que não deu.
- Invalidez: o Quali está com a portabilidade suspensa; a FACTA só com 60 anos ou mais, ou mais de 15 anos de DDB. Sobra o C6.
- Portabilidade paga NÃO é dinheiro na conta do cliente. O valor dele sai no refin, que ainda pede desbloqueio e anuência. Nunca dizer "foi pago" nessa hora.
- Na FACTA, "284 - ENVIAR PEDIDO DE ANUÊNCIA" é o banco tentando mandar o pedido, não é anuência pendente do cliente.
- "CPF do cliente bloqueado para operar com o C6 Consig" é resposta final do C6: não digitar de novo.
- Link da portabilidade vai ao cliente; o do refin nunca.
- A resposta ao cliente que ouviu "não deu" só muda quando a proposta nova já está digitada e com link.

## 4. Pendências deste chat, em ordem

1. **B976 (fila do WhatsApp Web): NO AR desde 26/12 10:11.** Falta ver a próxima vez que o computador do atendimento cair e voltar: ninguém pode receber a mesma mensagem duas vezes, e nada pode ficar preso. Onde olhar: contadores `b976_copia`, `b976_velha` e `b976_perdeu` (tabela `cnt`), a fila `wa_ord` (item sem `ok` = ainda não saiu; `wa_dado` = hora em que o robô pegou) e a tabela `lt`. Nunca gravar a lista `wa_ord` inteira por cima: usar `waOrd976`.
2. **Mensagens que caíram da fila em 26/12.** Das 7, 6 já saíram (os 4 desbloqueios que faltavam, com o OK da Stefany, entre 10:14 e 10:32). Falta 1: um lembrete de assinatura, o último da régua daquele cliente, que não volta sozinho. Só com o OK da Stefany: apagar `ult10` e pôr `dia` = ontem em `nass_<id>` (número no repositório fechado).
3. **Olhar os primeiros casos:** contadores `b944_ext`, `b947_fila`, `b947_refaz`, `b947_ok`, `b947_volta`, `b968_usa`, `b968_naopede`, `b956_fim`. O que falta provar é o robô cancelando a troca antiga no C6.
4. **A partir de 29/12, comparar o saldo que volta da CIP com a taxa de cada fonte:** a nuvem guarda em `med944:<contrato>` (kv do D1). Serve para a Stefany decidir o que fazer com a troca sem extrato.
5. **Decisões para levar a ela, uma de cada vez:**
   - a FACTA disputar todas as trocas pela nota dela (comissão + 20% do troco), e não só as que C6 e Quali não pegam;
   - tabelas com carência de 90 dias no Quali e na FACTA, que pagam um pouco mais (hoje barradas pela regra "sem carência sem pedido");
   - no C6, portabilidade Normal com refin Flex 1 ou 2 (o banco oferece; a nossa regra exige a mesma família nas duas pontas);
   - invalidez com portabilidade na tabela Normal em vez da INVAL;
   - troca sem extrato: seguir com 1,50% ou pedir o extrato sempre;
   - trocas em Flex 4 ou 5 ainda sem assinatura que cabem em tabela melhor.
6. **Achados que não foram consertados:**
   - margem: um PDF que não é extrato, mandado depois, esconde o extrato dentro das 36 h (`f2ExtratoVe`);
   - o robô anexa a foto do documento como ela veio: foto de lado vai de lado para o C6. É a hipótese para um caso recusado 4 vezes com RG legível (26/12). Quem cuida da tela do C6 é o chat da auditoria;
   - B691 pede o extrato ao cliente até de noite, quando o agente ordena a troca;
   - o radar do desbloqueio não respeita o RETORNO COMBINADO;
   - o radar do desbloqueio e da anuência (`anuWaVarre`) marca o dia do cliente na hora, mas só grava a fila no fim da volta, que leva uns 2 min. Se a volta for cortada no meio, a mensagem some e a marca fica. Não foi visto acontecer; com o `waOrd976` dá para gravar uma por uma;
   - portabilidade e refin da mesma troca podem mandar duas mensagens de desbloqueio no mesmo dia;
   - a régua lê só as 10 mensagens mais novas da conversa;
   - "BANCO ORIGINAL" (hoje PicPay) falta em `RPT_BCO`;
   - 24 tabelas da FACTA com comissão ainda não estão no New Corban (entram quando o banco oferecer).
7. **Clientes em aberto:** no repositório fechado.

## 5. Como publicar (o método deste chat)

1. `git pull --rebase`. Conferir o número livre e reservar.
2. Escrever `tools/deploy/gera_bNNN.py`: uma lista de trocas `velho → novo`, cada "velho" achado exatamente 1 vez no `nuvem/worker.js`. O gerador grava direto no `worker.js`: depois de só conferir, `git checkout -- nuvem/worker.js`.
3. Toda mudança tem chave (`BNNN = 0`), contador e teste `nuvem/teste_bNNN.mjs` com as funções reais e dados inventados. O teste tem de falhar no código antigo.
4. Plantar defeitos no código novo e conferir que o teste pega cada um.
5. Rodar a bateria inteira. Só podem falhar as 11 antigas: aum, b613, b621, b641, b669, b680, b712, b774, clt, f2, f2_hora.
6. Guardar no repositório como reserva (`hunks-bNNN.json`, testes em `tools/deploy/reserva/`) e pedir o OK.
7. Com o OK: `git pull`, gerar de novo sobre o código de agora, `node --check`, testes, `git mv` do json para `tools/deploy/publicar/`, um commit só para a publicação, por último. Uma publicação por push.
8. Conferir no registro da Action "ar igual ao enviado: true · configurações iguais: true".
9. Gravar a regra (essenciais, arquivo da situação, índice) e o diário, em outro commit.

## 6. Cuidados que já custaram caro

- **Dado que faz a nuvem falar com cliente** se mexe um cliente por vez, conferindo antes o que ela vai ler e olhando o registro depois. Em 23/12 uma repescagem em lote mandou mensagem errada a 2 clientes.
- **Conversa encerrada com a janela aberta:** a API do Zap abre outra conversa. Para saber se saiu, olhar todas as conversas do telefone.
- **O que o robô mandou pelo WhatsApp Web** está na tabela `lt` do D1 (`k` começando por `wa|`, código em `de`). É a prova de entrega.
- **Mensagem única pelo WhatsApp Web:** gravar `wa949:<8 dígitos>` com `st` = `espera` (mesmo formato da `waPede949`). A nuvem põe na fila, confere, repete se falhar e escreve na conversa.
- **Refazer uma troca pelo D1:** `portjob:<cpf>` com `estado` = `extrato`, `extratoOk` = 1, `so` = contratos, `t0` e `tExtrato` = agora, `tEnviou` = agora para segurar o envio até conferir o texto.
- A rota da nuvem usada pelo agente (`/ag/…`) não abre da sessão do chat: não insistir. O caminho é o console do D1 pelo Chrome, em aba própria, fechada no fim.
- Não baixar documento de cliente por endereço adivinhado e não rearmar cobranças em lote: a trava automática barra, e com razão.
- Abas do robô: só olhar. Quem abre é um chat só (ver a passagem geral).
