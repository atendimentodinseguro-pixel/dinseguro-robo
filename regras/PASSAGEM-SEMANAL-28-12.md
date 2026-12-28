# PASSAGEM SEMANAL — CONTA 2 (Claude 2) → CONTA 1 (Claude 1) · 28/12/2026 14:45

Leia este arquivo inteiro antes de agir. Depois leia a passagem do chat cujo trabalho você vai assumir (seção 5).

O diário detalhado, com cada mudança, chave e teste, está em `regras/PASSAGEM-ATUAL.md`. As entradas de 26/12 10:10 até hoje ficam ACIMA da seção "⭐ TROCA 21/12/2026 19:40". O git log é a fonte final:

`git log --since=2026-12-26T10:00 --format='%ad %h %s' --date=format:'%d/%m %H:%M'`

De 26/12 10:10 a 28/12 14:30 foram cerca de 400 commits e quase 190 números B (da **B983** à **B1168**). O robô do Chrome foi da 18.00 à **18.05**.

Este repositório é aberto: os clientes aparecem só pelo final do telefone. A parte com nome, CPF e número de proposta está no repositório fechado `dinseguro-docs` (seção 5).

**Por que trocou:** é a passagem semanal (Stefany, 28/12 14:30). A conta 2 assumiu em 26/12 às 10:10, quando a conta 1 bateu o limite de uso (ver `PASSAGEM-SEMANAL-26-12.md`).

## 0. Primeiros passos do Claude 1, nesta ordem

1. **`AG_CONTA = 1`.** Hoje está em **2** (desde 26/12 14:11).
   - Peça o OK da Stefany antes, porque é uma implantação.
   - Onde: Cloudflare → Workers → dinseguro-zap → Configurações → Variáveis → `AG_CONTA` = `1` → implantar.
   - Confira pela API de configurações que os bindings continuam todos lá (52 em 26/12).
   - **Lição de 26/12:** a nuvem só passa para a outra conta quando a chamada dá ERRO. Uma conta sem limite ACEITA a chamada e a sessão nunca começa, e o agente fica mudo. Cada tarefa do agente tem teto de 30 chamadas por hora. Depois de trocar, confira na tabela `agp` do D1 que as sessões da conta 1 estão começando (campo `t` preenchido).
2. **1ª linha do `PASSAGEM-ATUAL.md`: já diz `CONTA 2 → CONTA 1`** (mudada nesta passagem). Ela decide qual conta faz o relatório da Régua da portabilidade das 5h39 (tarefa nas duas contas, com trava). A partir de 29/12, quem faz é a conta 1. Não precisa ligar nem desligar nada.
3. **Tarefa das bases da CONTA 1 (9h23): trocar o texto.** Ela ainda está com o texto antigo, sem a conferência do New Corban (OK da Stefany 28/12 09:53). O texto novo está em `dinseguro-docs/relatorios/remarketing/TEXTO-TAREFA-BASES.md`. **A Stefany não cola nada** (pedido dela, 28/12 10:50): quem assume faz a troca. Até lá nada quebra, porque a conta 2 roda antes (8h53) e a trava `rodando.txt` deixa só uma trabalhar.
4. **Tarefas agendadas** (seção 4). Tarefa agendada nunca fica ligada nas duas contas ao mesmo tempo, a não ser as que têm trava. Quem decide o que passa é a Stefany.
5. **Número B:** o próximo livre é a **B1170** (o engenheiro reservou a B1168 e a B1169 às 14h33; complemento do chat de relatórios e disparo, 14:55). Robô: a próxima versão é a **18.06**.
   - Antes de numerar: `git log --format=%s | grep -o 'B[0-9]\{3,4\}' | sed 's/B//' | sort -n -u | tail -3` e `ls tools/deploy/publicar | sort -V | tail`. Vários chats publicam ao mesmo tempo, e os números já colidiram.

## 1. Como trabalhar (o que mudou nesta semana)

**Publicar continua igual:** só pelo GitHub, com um `tools/deploy/publicar/bNNN.json` NOVO no main. A Action `publicar-nuvem` aplica os trechos e confere.
- No log, a linha esperada é "ar igual ao enviado: true · configurações iguais: true".
- Um .json alterado não dispara a Action: rode à mão com o `gh api …/dispatches`.
- Desde 27/12 a leitura de conferência tenta até 5 vezes, porque logo depois de publicar ela às vezes dá 404 (caso da B1080).
- O código no ar já tem cerca de **3,1 milhões** de caracteres. O `nuvem/worker.js` do repositório não é cópia fiel do ar: todo trecho tem de casar no código do AR.
- A bateria `nuvem/teste_*.mjs` tem **11 falhas antigas**. Uma mudança nova não pode aumentar esse número. **Em 28/12 10:40 eram 12 de 459 arquivos, já ANTES da mudança do dia** (lista na seção 8): compare sempre o antes com o depois, não com o número.

**Quem pode publicar sem perguntar:**
- Conserto de DEFEITO pode ir ao ar sem esperar o sim da Stefany, com relato depois (23/12).
- **B1015 (26/12 21:04):** o engenheiro pode publicar quando a bateria fica só com os 11 erros antigos, iguais antes e depois.
- Precisa do SIM dela ANTES:
  - regra de negócio nova;
  - texto novo para cliente;
  - mudança em quem recebe mensagem;
  - qualquer coisa que cancele ou altere proposta;
  - mudança no carregador do robô.
- Toda mudança leva chave para desligar (`BNNN = 0`), teste e registro no diário.

**Divisão das tarefas (B952).** `STEFANY: PENDENTE` só serve para:
- ligar para o cliente;
- aprovar dentro do banco;
- trocar a conta de proposta já assinada (só um aviso, na hora de averbar: B1138);
- golpe, reclamação ou cliente que quer falar com uma pessoa;
- login, senha e acesso;
- decisão sem regra que gasta dinheiro ou não dá para desfazer.

O resto é do agente. Defeito vira `ENGENHEIRO: …`.

**Regras novas da Stefany nesta semana (não perguntar de novo):**
- **B999:** pedido do cliente para cancelar proposta já assinada NÃO é tarefa dela. Ninguém cancela, e não existe prazo de 7 dias ("Que loucura é essa de cancelar proposta assinada?").
- **B1011:** cliente de 60+ em estado que exige assinatura física (AP, PB, RR, TO) vai para o **Qualibank**. Se for invalidez, vai pela régua (FACTA). Ela disse: "Eu pensei que já estava padronizado isso".
- **B1037:** a etiqueta **SAIR** não tem mais efeito no atendimento. Só o próprio pedido de parar segura.
- **B1044:** conversa nova só com despedida do cliente e saudação do bot fecha sozinha, sem mensagem.
- **Aumento:**
  - **B1090:** quem tem 72 ou 73 anos (o Quali recusa 108x pela idade) faz o aumento pela FACTA em 96x.
  - **B1099:** a lista de 72/73 anos recebe a oferta de 28 a 30/12, das 8h às 21h.
  - Cliente que assina duas propostas de aumento não é problema: paga uma só, e não precisa avisar.
- **Conversões da Meta:**
  - **B1046 → B1080 → B1097:** a Compra de R$ 1 da simulação de R$ 10 mil ou mais sai quando a proposta é DIGITADA no banco, não na simulação. A proposta digitada sozinha pela nuvem aos 30 minutos não conta.
  - **B1079/B1098:** só aumento não é conversão. O aceite do aumento só conta se o cliente tem outra modalidade que ainda vale.
- **B1118:** a 01 A só vai em oferta COM empréstimo novo. Sem empréstimo novo, a etiqueta é a do que foi oferecido: 08 A troca, 09 A renovação, 05 O aumento.
- **B1138:** troca de conta de proposta assinada gera 1 aviso só, quando averba ("não precisa ficar repetindo toda hora").
- **B1141:** o prazo do CLT e do FGTS dito ao cliente é **até 60 minutos**, não 24 h.
- **Troca, 28/12:** "Sim sempre": troca que deu oferta é digitada na linha da maior comissão, e a oferta e o link vão ao cliente, sem perguntar.
- **Bancos da troca são só C6, FACTA e Quali.** Daycoval faz só empréstimo novo, e Quero Mais não faz troca (28/12 10:13 e 13:45).
- **C6:** não ajusta nem redigita portabilidade com taxa de entrada abaixo de **1,35%** (28/12 12:49).
- **C6, tabelas que o banco aceita (testado em 28/12):** portabilidade Normal com refin até a Flex 3. Flex 4 e Flex 5 só com a portabilidade Flex 1. Troco abaixo de R$ 50 é reprovado. Detalhe no arquivo 13.
- **Pedido de cancelamento NÃO segura a contagem dos 90 dias** (28/12 08:14).

**Cuidados novos:**
- **Trava automática do ambiente:** em 28/12 13:14 o classificador barrou a consulta ao D1 pela aba da Cloudflare do chat da auditoria ("Unauthorized Access"). Não contorne. O chat da auditoria pediu à Stefany, às 14:06, o OK para voltar a consultar e gravar no D1. Confira se ela respondeu.
- **Conector do Zap com teto de uso:** são 60 pontos por minuto de ações pesadas da conta e **120 pontos por minuto por atendente** (o atendente é o mesmo dos agentes). Em 28/12, de 13:32 às 14:26, ele recusou várias chamadas. Nada de busca em lote no conector do Zap.
- **Abas do robô:** são da conta 2 desde 26/12 (chat da auditoria). **Pergunte à Stefany se passam para o Claude 1.** O Chrome do atendimento é o deviceId `029ef019-7b2c-42a9-8448-4c76c276b785`, nunca o Chrome do Rômulo. O computador do atendimento caiu de novo em 27/12 (voltou 09:53) e em 28/12 (8 abas reabertas às 07:30). O Daycoval pede o token de manhã.

**Segurança (sempre):**
- Nunca digitar senha, token ou código.
- Nunca cancelar proposta. A única exceção é o C6 NÃO assinado com a conta errada (B503/B977).
- Nunca usar modelo pago do Zap.
- Nenhuma mensagem proativa a cliente das 21h às 8h.
- Nunca rodar `copia-port.mjs`.
- Nenhum dado de cliente neste repositório.

## 2. O que entrou de 26/12 a 28/12 (no ar, salvo onde marcado)

**Engenheiro (B980–B1112, quase uma por rodada).** Os principais grupos:
- **Agente:**
  - conta que aceita a chamada e não começa passa a vez à outra (B997);
  - notas já entregues que o agente perdeu voltam pelo `/ag/notas` com `de_novo` (B1016);
  - cliente em atendimento numa sessão não é entregue a outra (B1007).
- **Retorno combinado:**
  - a régua lê o COMBINADO em até 5 min (B1012);
  - despedida com retorno marcado não vira "sem resposta" (B1018);
  - não pede CPF a quem tem retorno marcado (B1022);
  - "RETORNO MARCADO" no título não vale como horário (B1086).
- **Documento:**
  - foto nova escolhida pelo agente vira ordem ao robô (B986, robô 18.00);
  - documento mandado em conversa mais nova é achado (B989);
  - anexo proibido por nota fica parado e "PODE ANEXAR" solta (B993);
  - IN100 do Quali vira ordem na fila do robô (B1089, robô 18.02; ainda sem resposta do robô no teste real).
- **Aumento:**
  - FACTA baixou o valor depois do link → relê em 2 min e corrige (B1023, B1051);
  - erro de sistema do banco não é recusa (B1041);
  - "tudo junto" registra trocas e renovação antes do aumento (B1033);
  - aumento segue a conversa mais nova (B1057, B1077).
- **Troca:**
  - combo do Quali com a conta errada é refeito inteiro (B990);
  - SEGUNDO BANCO com o C6 já reprovado refaz na hora (B1052);
  - renovação reprovada pelo C6 há menos de 30 dias não volta na oferta (B1101);
  - "só simular" não digita (B1043).
- **Fase final:**
  - não chama o agente com a janela fechada ou com 00 K (B998);
  - "Cliente com 60 anos ou mais - aprovado" da FACTA é conferência de idade (B1006);
  - o vaivém do C6 entre CONSULTA MARGEM e AGUARDA DESBLOQ chama o agente 1 vez a cada 3 dias (B1073, B1092);
  - "conseguir" não vale como "desbloqueei" (B1038).
- **Radar de quem não assinou:**
  - não cobra proposta sem margem pelo extrato (B1025);
  - respeita a nota "não reenviar o link" (B1066).
- **Outros:**
  - senha do cliente não vai no chamado do agente nem fica guardada (B1024);
  - "Sim" escrito antes da oferta chegar, ou enquanto a nuvem confere o valor, não é aceite (B1091, B1094).

**Chats (com o OK da Stefany):**
- B983: "não pediu para cancelar" não é pedido de cancelamento.
- B999, B1011, B1037, B1044 (seção 1).
- B1019: troca do C6 em SEM COMISSÃO / Não Me Perturbe é refeita no Quali.
- B1046, B1079, B1080, B1097, B1098 (Meta).
- B1090, B1099, B1113, B1120 (aumento 72/73 pela FACTA, oferta pelo WhatsApp Web com o link do Zap oficial).
- B1118, B1119 (etiquetas por produto).
- **B1126** (09:11): conferência diária dos avisos da portabilidade. Por enquanto só aponta quem ficou sem aviso e por quê.
- B1138 e B1141.

**Robô do Chrome 18.00 → 18.05:**
- 18.00: foto nova que não baixou não vira Aprova com a foto velha.
- 18.01: fila do Quali.
- 18.02: IN100.
- 18.04: aba do Quali em segundo plano sem lentidão.
- **18.05 (28/12 14:12):** a aba do C6 solta o filtro por nome que a vigia do AVERBE JÁ deixava preso. A esteira ficou quase sem leitura de 10:11 às ~14h de 28/12 (falha 5043).

**Comissões, relatórios, bases e estudos (conta 2):**
- Comissões: coleta seg–sex 8h20, 12h20 e 18h20; 7 produtos. Passagem: `dinseguro-docs/comissoes/PASSAGEM-CHAT-COMISSOES-28-12.md`.
- Bases de remarketing:
  - conferem com o New Corban desde 28/12;
  - bases por produto;
  - a 01 R, a 01 S e a 06 A viraram listas separadas.
- "Quem assinou" ganhou a coluna **racional** (27/12):
  - portabilidade 50%;
  - aumento 25%;
  - CLT, novo com mais de 90 dias e refin 100%;
  - refin da port 50%;
  - FGTS 100%;
  - entrante pela fórmula do DDB.
- **Planilha de acompanhamento de todas as propostas** (pedido da Stefany, 28/12 12:48):
  - Excel, não Google;
  - 1ª versão entregue às 14:05 (19 abas);
  - scripts em `dinseguro-docs/relatorios/acompanhamento/`;
  - ela ainda não validou;
  - a atualização automática só com o OK dela.
- Estudo de público para empréstimo novo (Rômulo, tese da agência fechada): `dinseguro-docs/relatorios/estudo-publico/` e `dinseguro-docs/PASSAGEM-CHAT-ESTUDO-PUBLICO-28-12.md`.
- Campanhas de WhatsApp, artes e URA (Rômulo, "mensagem para hoje"): `dinseguro-docs/projeto-conta2/PASSAGEM-CAMPANHAS-28-12.md` + `PROMPT-MESTRE-DINSEGURO.md`.
- Aviso de prazo de recebimento: base semanal vira Excel + CSV do Zap, sem disparo. Roteiro em `dinseguro-docs/projeto-conta2/AVISO-PRAZO-RECEBIMENTO-PROMPT-MESTRE.md`.

## 3. Pendências, em ordem

1. **AG_CONTA = 1, tarefa das bases da conta 1 e tarefas agendadas** (seção 0).
2. **Esteira do C6 depois do robô 18.05.** **Conferido pelo chat principal: a aba do C6 se recarregou às 14:24, já na 18.05, e a nuvem voltou a receber a esteira INTEIRA às 14:27** (de 496 para 523 propostas; 529 às 14:38).
   - Falta ao engenheiro (falha 5043):
     - ler a esteira inteira DURANTE a vigia do AVERBE JÁ;
     - 1 ordem por nome (cliente com 2 propostas gera ordem em dobro);
     - o texto do B868.
   - O que a esteira cega escondeu de ~10:30 a 14:27 chegou de uma vez: **36 mudanças** (8 propostas esperando a anuência desde 10:31, 13 reprovadas, 4 esperando desbloqueio, 1 com documento pendente, 1 pedindo ajuste de dados bancários desde 11:01, o resto andamento normal). Falta conferir se a nuvem tratou cada uma: lista por final na `PASSAGEM-CHAT-PRINCIPAL-28-12.md` (seção 4, item 2) e com nome no repositório fechado.
3. **Esperando o OK da Stefany:**
   - **B1151:** conserto da conferência B1126, que deu 12 alarmes falsos na 1ª rodada. A rodada das 16h sai com o mesmo defeito sem ela. Pronta em `tools/deploy/reserva/b1151/` (roteiro `COMO-PUBLICAR.md`; ainda casa no código de 28/12 14:35).
   - **B1096** (engenheiro, pronta).
   - **Volta ao D1** para o chat da auditoria (trava). Com isso saem: o aviso padrão à cliente final 8476 (sem banco hoje); os dois defeitos do bot na tabela `falhas`; telefone, anúncio e avisos da portabilidade na planilha.
   - Retorno à final 5301.
   - Teste de autorização do CLT no C6.
4. **Bot do Zap fala por cima da nuvem** (achado de 17/12, reaberto pela foto da Stefany em 28/12 13:12).
   - A nuvem entra pela B615/B783 com a conversa parada num MENU do bot "Sara". Qualquer texto do cliente recebe "Escolha uma opção válida!" + o menu de novo. Visto em 4 de 13 conversas da aba Bot.
   - A API pública do Zap não tem "assumir".
   - Defeito 2 (suspeita): quem escolhe "Crédito CLT ou FGTS" no menu recebe o fluxo do INSS.
   - **Proposta para a Stefany:** última opção do menu = CLT/FGTS → a nuvem entra pelo fluxo CLT.
5. **Portabilidades do C6 recusadas pela Núclea** (crítica ECTC0225, "conteúdo na evidência não corresponde ao informado"):
   - finais 4664 e 4013 em 28/12;
   - final 7743, 17 vezes em 24/12.
   - Causa não achada: falta ver no C6 qual dado da evidência não bate.
6. **Invalidez + menos de 60 anos + DDB vazia:** a triagem da troca avalia a FACTA com "DDB desconhecida" (falha 5044). Buscar a DDB antes de recusar.
7. **Anuência da portabilidade que vence amanhã:** se já recebeu as 5 mensagens do limite (`PORT_ANU_DIAS`), não recebe no dia do vencimento (falha 5029).
8. **Taxa da troca perto de 1,35%:** com a taxa certa do extrato, a conta da nuvem cai entre 1,34% e 1,38%. Falta uma folga perto do limite. Publicar só com o OK dela.
9. **Planilha de acompanhamento:**
   - a Stefany validar a 1ª versão;
   - "proposta paga = corte de 100%" é suposição, marcada em amarelo;
   - falta telefone/anúncio, CIP/previsão do saldo, assinatura do C6 pela tela, Daycoval/Presença.
10. **Campanha do salário de janeiro** (texto e arte prontos):
    - perguntar ao Rômulo se o disparo saiu, para qual base e o resultado;
    - **o "SIM" da campanha pode ser lido pela nuvem como aceite** de oferta aberta: confirmar no código, ou tirar da lista quem tem oferta aberta.
11. **Salário mínimo de 2027 = R$ 1.743** (Decreto 13.219). O documento do aumento ainda usa R$ 1.741: a parcela estimada do piso passa de R$ 42,00 para R$ 42,70. Ver se a nuvem usa 1.741 e corrigir com o OK dela.
12. **Feriado de 01/01/2027:**
    - a tarefa "Lance em feriado nacional" (conta 1, 00:01) roda;
    - agências fecham em 31/12 e 01/01 e voltam em 04/01;
    - o Dataprev e os bancos podem não responder.
13. **Limite de gasto da conta de anúncios da Meta (R$ 50.000):** a previsão de 20–21/12 era acabar por volta de 01/01. Conferir com a Stefany e o Rômulo (vigia da verba, conta 1, 7h34).
14. **CLT:** no C6 a autorização funciona, mas a oferta volta 404 (28/12 10:12). Conferir se a Presença foi desbloqueada.
15. **Lista da Stefany (`pst`):** às 09:50 de 28/12 eram 140 tarefas de 131 clientes, 41 com 3 dias ou mais. As maiores: ligar (52), cancelamento (16), CLT sem segundo banco (14) e conta (12).
16. **Ainda NÃO vistos com cliente real:**
    - B1151 (não publicada);
    - a 18.05 depois de uma vigia de verdade;
    - a assinatura das 3 trocas da final 7178 (Flex 1 + Flex 3 aprovadas no mesmo link);
    - a IN100 do Quali pelo robô (B1089).
    - O resto está no diário, em cada entrada ("Ainda NÃO visto").

## 4. Tarefas agendadas (situação de 28/12)

| Tarefa | Conta | Quando | Observação |
|---|---|---|---|
| Relatório da Régua da portabilidade | **1 e 2** | todo dia 5h39 | Trava: só a conta da 1ª linha do `PASSAGEM-ATUAL.md` faz. Desde esta passagem, a conta 1. |
| Bases de remarketing | **1 e 2** | conta 2 8h53 · conta 1 9h23 | Trava `rodando.txt`. **Trocar o texto da conta 1** (seção 0, passo 3). |
| Coleta de comissões TechApi | 2 (e 1?) | seg–sex 8h20, 12h20, 18h20 | Roteiro único `dinseguro-docs/comissoes/COMO-COLETAR-AUTOMATICO.md`, trava de 2 h. Ver a passagem das comissões de 28/12. |
| Engenheiro da nuvem por API | 2 | chamado pela nuvem + reserva | Registro em `claude/ERROS-RONDA.md`. |
| Plantão do engenheiro (com Chrome) | 1 | :53 de toda hora | Parou em 26/12 pelo limite. Conferir se voltou. Manual `claude/PLANTAO-ENGENHEIRO.md`. |
| Agente do Zap por API | 1 e 2 | chamado pela nuvem | Segue o `AG_CONTA`. |
| Foto do painel | 2 | de 2 em 2 h | |
| Funil de vendas · Conversões Meta (:52) · Vigia da verba (7h34) · Quem assinou (22h41) · Stories (seg 9h33) · Lance em feriado (00:01 dos feriados) | 1 | | Continuaram na conta 1. O texto delas não está nos repositórios. |
| Conferências agendadas do chat da auditoria (ex.: 14:20) | 2 | | São lembretes do próprio chat. Somem com ele. |

A Stefany decide o que passa. Não deixar a mesma tarefa ativa nas duas contas, a não ser as que têm trava.

## 5. Passagens de cada chat (leia a do trabalho que você vai assumir)

| Chat | Parte aberta (este repositório) | Parte fechada (`dinseguro-docs`) |
|---|---|---|
| Principal (trocas, régua da portabilidade, comissão da troca, conferências) | **`regras/PASSAGEM-CHAT-PRINCIPAL-28-12.md`** (a de 26/12 continua valendo para o método de publicar e os cuidados) + entradas "chat principal" do diário até 28/12 14:50 | **`PASSAGEM-CHAT-PRINCIPAL-CLIENTES-28-12.md`** (clientes em aberto; o histórico está no arquivo de 26-12) |
| Auditoria (robô do Chrome e abas, defeitos com cliente real, lista da Stefany, telas de banco, planilha de acompanhamento) | **`regras/PASSAGEM-CHAT-AUDITORIA-28-12.md`** (a de 26/12 continua valendo no que não é citado nela) + entradas "chat da auditoria" do diário até 28/12 14:51 | **`PASSAGEM-CHAT-AUDITORIA-CLIENTES-28-12.md`** + `PROMPT-CHAT-AUDITORIA-CONTA-1-28-12.md` (o histórico está em `AUDITORIA-CONTA-2-CLIENTES.md` e no arquivo de 26-12) |
| Relatórios e disparo (quem assinou, bases, relatório de hora em hora) | entradas "chat dos relatórios" até 28/12 14:26 | `relatorios/` (remarketing, quem-assinou, regua-portabilidade, acompanhamento) |
| Comissões | — | `comissoes/PASSAGEM-CHAT-COMISSOES-28-12.md` |
| Estudo de público | — | `PASSAGEM-CHAT-ESTUDO-PUBLICO-28-12.md` + `PROMPT-CHAT-ESTUDO-PUBLICO-28-12.md` |
| Campanhas (Rômulo) | — | `projeto-conta2/PASSAGEM-CAMPANHAS-28-12.md` + `projeto-conta2/PROMPT-MESTRE-DINSEGURO.md` |
| Aviso de prazo de recebimento | — | `projeto-conta2/AVISO-PRAZO-RECEBIMENTO-PROMPT-MESTRE.md` |
| Etiquetas → remarketing | — | `projeto-conta2/ETIQUETAS-REMARKETING.md` |
| Passagens (o chat antigo da nuvem na conta 2: pedidos avulsos da Stefany sobre a nuvem e o agente; prazo do CLT, B1141) | seção 8 deste arquivo + entrada "chat das passagens" do diário (28/12 10:42 e 14:50) | `PASSAGEM-CHAT-PASSAGENS-28-12.md` + `PROMPT-CHAT-PASSAGENS-28-12.md` |
| Meta Ads / campanhas FC / leads do FullConsig | seção 7 da troca de 21/12 no diário + `PASSAGEM-SEMANAL-26-12.md` | — |

Os docs de `dinseguro-docs/projeto-conta2/` são cópias de docs do projeto da conta 2. A conta 1 não enxerga esse projeto.

## 6. Onde olhar rápido (D1, só pelo console do painel; a API devolve 403)

- **Contadores do dia:** `select d, k, n from cnt where d = date('now','-3 hours') order by k;`
- **Lista da Stefany:** tabela `pst`. **Falhas para o engenheiro:** tabela `falhas`, a partir da chave kv `plantao_ult`.
- **Sessões do agente:** tabela `agp` (campo `t` vazio = sessão aceita e nunca começada).
- **Batida e estado das abas do robô:** kv `pecas`, campo `ab.<aba>.m` (minutos sem pulso). **Esteira do C6:** `esteira_c62_t`. **Ordens de averbar:** `averb_ord`.
- **Fila do WhatsApp Web:** kv `wa_ord` (mensagem nova só por `waOrd976`; nunca gravar a lista inteira por cima).
- **Troca de um CPF:** kv `portjob:<cpf>`. **Régua da portabilidade:** `rpt:`. **CLT:** tabela `clt`.

## 7. Chat de RELATÓRIOS E DISPARO — bases de remarketing e arquivo de disparo (complemento, 28/12 14:55) (conta 2 → conta 1)

**O que é:** bases diárias de remarketing (WhatsApp, Ligação, Meta Ads) e arquivo de disparo sob pedido da Stefany.
- Tudo fica no Downloads do computador do atendimento:
  - `Remarketing-Rotina\` guarda `rmk_diario.py`, `nc_resumo.py`, `nomes_cache.json`, `excluir_telefones.txt`, `zap_criado.json`, `zap\` e `botmaker_congelado\` (nunca apagar);
  - uma pasta `Bases DD-MM` por dia.
- A versão anterior do script está em `_descartar\rmk_diario_antes_28-12.py`.
- Texto da tarefa e regras: `dinseguro-docs/relatorios/remarketing/` (`README.md` + `TEXTO-TAREFA-BASES.md`).

**Mudou nesta semana:**
- **28/12 (Stefany 09:53, "Sim"):** as bases conferem com o New Corban, só leitura e pelo CPF.
  - Sai das bases de venda quem tem proposta assinada/em andamento ou paga nos últimos 30 dias.
  - Sai da 01R e da 01S quem só tem proposta paga ou cancelada.
  - "Aguardando assinatura" não tira ninguém.
- **Bases por produto:** PORTABILIDADE, REFIN e AUMENTO, com o valor que o cliente já viu. Portabilidade não precisa de margem livre (25/12).
- **Listas separadas, que não são base de venda:** 01R (falta desbloqueio), 01S (falta anuência) e 06A (troca futura).
- **Regras de etiqueta de 23–25/12** (sai × continua) estão no script e no texto da tarefa.

**Números de 28/12** (com os 3 de teste):

| Base | Clientes |
|---|---|
| MAXIMO | 3.549 |
| 30 DIAS | 345 |
| 7 DIAS | 3 |
| 01J | 65 |
| PORTABILIDADE | 196 |
| REFIN | 31 |
| AUMENTO | 249 |
| 01R | 52 |
| 01S | 27 |
| 06A | 116 |

Hoje também saiu um arquivo de disparo "28-12 GERAL - Disparo.csv" (+ TESTE). O `rodando.txt` está "livre".

**Pendente para este chat (sem mexer em lista já entregue; erro se corrige no script):**
- Pedidos do agente para a lista de 28/12, por final:
  - **2711** e **7731** receberam disparo depois de pedir Sair;
  - **0440** pediu Sair;
  - **1299** fica fora dos disparos até fevereiro/2027;
  - **1127**: tirar o nome que veio errado no telefone;
  - **9414** fica fora da régua do aumento;
  - **5370** teve desfecho "Banco não faz".
- Falta decidir como o script trata isso: a etiqueta SAIR sozinha não tira (regra de 23/12). Usar `excluir_telefones.txt` para quem pediu Sair, ou perguntar à Stefany em 1 linha.
- A **01 E** (não assinou) entrar no gerador ainda espera a resposta da Stefany: em qual base, e se a 01 D tira.
- Os ~300 contatos do Zap importados em junho saem das bases em **17/01/2027** (prazo de 180 dias).
- Antes de um disparo novo, perguntar se o anterior já saiu.

**Freios deste chat:**
- nunca digitar senha nem resolver reCAPTCHA;
- nunca CPF nos CSVs;
- nunca mensagem a cliente;
- no Zap Responder, só exportar contatos (nunca mudar etiqueta, contato ou conversa);
- cliente QUALIFICADO nunca vai para o disparo; a trava final do script tem de dar 0;
- não mexer no robô, no vigia nem na nuvem.

**Mais dois avisos deste chat para a troca inteira:**
- O engenheiro que a nuvem chama (`ENG_URL`/`ENG_TOKEN`) é a tarefa "Engenheiro da nuvem por API (sem computador)" da **conta 2**. Ele segue funcionando enquanto a conta 2 tiver limite. Trocar para a conta 1 é implantação: só com o OK da Stefany.
- A "Foto da saúde do Painel Dinseguro" (conta 2, de 2 em 2 h, 8h31 a 20h31) **não tem trava**. Se a conta 1 ligar uma igual, deixar só uma.
- Lembretes de uma vez só que estão na conta 2: hoje 16:06 (rodada das 16h dos avisos), 29/12 08:31 (prazos de cancelamento e volta da cobrança de desbloqueio) e 31/12 08:31 (cancelamento no Quali + lance de feriado). Se a conta 2 estiver sem limite, a conta 1 confere esses itens no dia. A lista com nomes está em `dinseguro-docs/PASSAGEM-CHAT-AUDITORIA-CLIENTES-26-12.md`.

## 8. Chat das PASSAGENS (o chat antigo da nuvem na conta 2) — complemento, 28/12 14:50 (conta 2 → conta 1)

**O que é:** o chat em que a Stefany traz pedidos avulsos sobre a nuvem e o agente (corrigir regra, corrigir texto que vai ao cliente, entender um atendimento) e onde ela costumava pedir a passagem semanal. Não tem tarefa agendada própria nem número B reservado. Este arquivo já estava escrito por outro chat da conta 2 quando o pedido chegou aqui (14:30): este chat conferiu o que está acima e acrescentou só o que faltava.

**O que este chat fez de 26 a 28/12:**
- 26/12 11:29: recebeu a passagem da conta 1 e fez três perguntas à Stefany (AG_CONTA, computador, tarefas). As três foram resolvidas pelos outros chats (`AG_CONTA = 2` às 14:11 de 26/12; tarefas com trava nas duas contas).
- **28/12 10:20–10:42 — B1141, prazo do CLT e do FGTS = até 60 minutos** (diário, entrada das 10:42):
  - As "24 horas" não eram regra do agente. Vinham da última linha do pedido de dados da nuvem no CLT (`CLT_TX.dados`, 2ª mensagem do modelo da oferta). O agente só defendeu o que estava na conversa.
  - **Nuvem (publicada 10:36, 1 trecho):** a frase passou a ser "✅ O valor será creditado em sua conta em até 60 minutos!". `B1141 = 0` volta ao texto antigo. Teste `nuvem/teste_b1141.mjs` 25 · 0.
  - **Agente:** regra nova no bloco "CLIENTE CLT" do `RESPOSTA-RAPIDA-AGENTE.md`, 1 linha na cabeça do agente, seção nova no `CLT-FGTS-FLUXO-NUVEM.md` e linha no índice. Ele não defende mais prazo antigo que apareça na conversa.
  - **Visto em uso real:** o agente corrigiu o prazo com o cliente do caso às 10:38, sozinho, lendo a regra.
  - **Ainda NÃO visto:** a frase nova numa oferta de CLT de verdade. Às 10:38 de 28/12 a única conversa aberta com a etiqueta 04 A era a do caso; às 14:38 a nuvem ainda não tinha repetido o pedido de dados nela. Conferir na próxima oferta de CLT.
  - **Outros textos conferidos:** do `CLT_TX` até o fim do CLT, esse era o único texto com prazo (oferta, link, toques, selfie do C6 e FGTS não falam de prazo). No Zap, nenhuma resposta rápida fala em 24 horas. A /22N (aviso de pago, "até 48 horas úteis") e a /pos_anuencia não foram mexidas: a /22N é escolha da Stefany de 08/12 ("por prudência").
  - O doc `claude/RESPOSTA-RAPIDA-AGENTE.md` do projeto da conta 2 no claude.ai (cópia antiga, de 13/12) também foi corrigido.

**Bateria de testes em 28/12 10:40 (459 arquivos): 12 falhas, as mesmas com o código de antes e de depois da B1141** (saída idêntica nas duas cópias): `teste_aum`, `teste_b613`, `teste_b621`, `teste_b641`, `teste_b669`, `teste_b680`, `teste_b712`, `teste_b761`, `teste_b774`, `teste_clt`, `teste_f2` e `teste_f2_hora`. A conta conhecida era 11: uma delas é nova de outra mudança ou depende da data. Fica para o engenheiro ver qual.
- A bateria inteira leva cerca de 6 minutos com 5 testes ao mesmo tempo (eles esperam mais do que calculam). Os testes aceitam `W8SRC=<outra cópia do worker>`: é assim que se compara o antes com o depois.

**Tarefas agendadas da conta 2, lidas na própria conta às 14:35 de 28/12** (confere com a seção 4; as páginas mais antigas da lista não foram relidas):
- **Ligadas, com horário:** Régua da portabilidade (5h39; trava pela 1ª linha do diário) · Bases de remarketing do dia (8h53; trava `rodando.txt`; texto novo desde 28/12 10:39) · Coleta Tabela de Comissões TechApi (seg–sex 8h20, 12h20 e 18h20; trava de 2 h) · Foto da saúde e do controle do dia (de 2 em 2 h, 8h31 a 20h31; sem trava) · Engenheiro da nuvem por API (sem computador) (de 3 em 3 h no minuto 10, e chamado pela nuvem a cada falha nova).
- **Chamadas pela nuvem:** Agente do Zap por API 3 (só conectores) · Ronda imediata (chamada pela nuvem), que segue ligada mas é do tempo do Botmaker: a última rodada foi em 07/12.
- **Lembretes de uma vez só:** 28/12 16:06, 29/12 08:31 e 31/12 08:31 (os do fim da seção 7) e um lembrete de conversa separada em 04/01 às 21h06.
- **Desligadas:** Vigia das abas do robô (desde 21/12) e o Engenheiro antigo, "corrige falhas" (desde 06/12).

**Conector do Zap:** às 14:38 de 28/12 este chat também levou "Limite de uso do MCP por atendente" numa leitura simples de conversa (passou na 2ª tentativa). Soma com o que a auditoria registrou (seção 1, "Cuidados novos").

**Pendências antigas deste chat (18 a 21/12):** foram passadas em 21/12 (`PASSAGEM-SEMANAL-21-12.md`) e não voltaram a este chat: a busca por telefone da API pública do Zap que ignora o filtro (ANZR_ACHA) e dois clientes (finais 3026 e 9832). Nada foi reconferido aqui desde então.
