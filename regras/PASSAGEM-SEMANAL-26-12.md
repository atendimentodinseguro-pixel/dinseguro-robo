# PASSAGEM SEMANAL — CONTA 1 (Claude 1) → CONTA 2 (Claude 2) · 26/12/2026 10:10

**Passagens de cada chat (leia a do trabalho que você vai assumir):** chat principal (trocas, régua da portabilidade, comissão da troca) em `regras/PASSAGEM-CHAT-PRINCIPAL-26-12.md`; chat da auditoria (robô do Chrome e abas, defeitos com cliente real, lista da Stefany, telas de banco) em `regras/PASSAGEM-CHAT-AUDITORIA-26-12.md`; comissões em `dinseguro-docs/comissoes/PASSAGEM-CHAT-COMISSOES-26-12.md`.

Leia este arquivo inteiro antes de agir. O diário detalhado, com cada mudança, chave e teste, está em `regras/PASSAGEM-ATUAL.md`: as entradas de 21/12 19:45 até hoje estão ACIMA da seção "⭐ TROCA 21/12/2026 19:40". O git log é a fonte final:

`git log --since=2026-12-21 --format='%ad %h %s' --date=format:'%d/%m %H:%M'`

A semana teve 555 commits e cerca de 250 números B, da B755 à B975. Este repositório é aberto: aqui os clientes aparecem só pelo final do telefone. Os clientes em aberto, com nome e CPF, vão no texto que a Stefany cola no chat novo.

**Por que trocou:** a conta 1 bateu o limite de uso em 26/12 de manhã. A rodada das 09:53 do "Plantão do engenheiro" falhou com USAGE_LIMIT_REACHED. Conferido depois: só o plantão falhou; o agente e as outras tarefas da conta 1 seguem rodando (ver a seção 0, item 1).

## 0. Primeiros passos do Claude 2, nesta ordem

1. **AG_CONTA = 2.** É o mais urgente. Com o AG_CONTA em 1, o agente do Zap é chamado pela tarefa da conta 1, que está sem limite. Resultado: cliente sem resposta.
   - **Conferido às 10:20 de 26/12 (chat principal): o atendimento NÃO está parado.** O agente da conta 1 foi chamado às 10:02 e havia 3 agentes trabalhando às 10:17. O engenheiro que a nuvem chama (sem Chrome) fez rodada às 10:02 e continua lendo as notas `ENGENHEIRO:`. Quem parou foi o **plantão com Chrome**: a última rodada dele que chegou ao banco de dados foi em 25/12, às 17:54. Ele roda no modelo Fable; no mesmo minuto em que falhou, outra tarefa da conta 1, no modelo Opus, rodou até o fim. Ao que tudo indica, o limite que acabou é só o do Fable. Então o AG_CONTA = 2 é escolha da Stefany, não urgência.
   - Peça o OK da Stefany antes, porque é uma implantação.
   - Onde: Cloudflare → Workers → dinseguro-zap → Configurações → Variáveis → `AG_CONTA` = `2` → implantar.
   - Confira pela API de configurações que os bindings continuam todos lá. Em 21/12 eram 51.
   - Confira também que a tarefa "Agente do Zap por API 3" (ou o nome atual dela) está ligada na conta 2.
2. **Tarefas agendadas da conta 1 que precisam continuar** (lista na seção 4). Uma tarefa agendada pertence à conta que a criou. Pergunte à Stefany quais passam para a conta 2 e só depois ligue ou crie na conta 2, nunca as duas contas ao mesmo tempo. A mais importante é o **Plantão do engenheiro** (de hora em hora, 24 h).
3. Ler o topo do `PASSAGEM-ATUAL.md`, as entradas de 26/12, e o fim do `claude/ERROS-RONDA.md` (registro do engenheiro).
4. **Número B:** o próximo livre é a **B983** (B980 a B982 no ar, engenheiro).
   - A **B976** (chat principal, fila do WhatsApp Web), a **B978** e a **B979** (engenheiro) já estão no ar.
   - A **B977** (chat da auditoria, cancelamento no C6) está no ar desde 26/12 11:05.
   - Esses dois chats eram da conta 1 e pararam junto com ela. Se a Stefany pedir, o Claude 2 assume os dois. As anotações estão no topo do diário.
   - Robô: a próxima versão é a 18.00. Carregador: a próxima é a 3.60.
   - Antes de numerar, rode `git log --format=%s | grep -o 'B[0-9]\{3\}' | sort -u | tail -3` e `ls tools/deploy/publicar | sort -V | tail`.

## 1. Como trabalhar (o que mudou nesta semana)

**Publicar continua igual:** só pelo GitHub, com um `tools/deploy/publicar/bNNN.json` novo no main. A Action `publicar-nuvem` aplica os trechos e confere.
- A linha esperada no log é "ar igual ao enviado: true · configurações iguais: true".
- Um .json alterado não dispara a Action: rode à mão com o `gh api …/dispatches`.
- O `nuvem/worker.js` do repositório não é cópia fiel do ar. Em 23/12 faltavam nele as regras B721 a B729. Todo trecho tem de casar no código do ar.
- O código no ar tem cerca de 2,74 milhões de caracteres. A bateria inteira (`nuvem/teste_*.mjs`, cerca de 330 arquivos) tem **11 falhas antigas** conhecidas. Uma mudança nova não pode aumentar esse número.
- Toda mudança leva chave para desligar (`BNNN = 0`), teste e registro no diário.

**Quem pode publicar sem perguntar** (Stefany, 23/12 10:12): conserto de DEFEITO pode ir ao ar sem esperar o sim dela, com relato depois.

Precisa do SIM dela ANTES:
- regra de negócio nova;
- texto novo para cliente;
- mudança em quem recebe mensagem;
- qualquer coisa que cancele ou altere proposta;
- mudança no carregador do robô.

**Divisão das tarefas (regra B952, Stefany 25/12 19:33: "coisa básica não deveria estar chegando como um problema para mim").**
- `STEFANY: PENDENTE` só serve para:
  - ligar para o cliente;
  - aprovar dentro do banco;
  - trocar a conta de proposta JÁ ASSINADA;
  - golpe, reclamação ou cliente que quer falar com uma pessoa;
  - login, senha e acesso a banco;
  - cancelar proposta já assinada (B962);
  - decisão sem regra que gasta dinheiro ou não dá para desfazer.
- Todo o resto é do agente.
- Defeito vira `ENGENHEIRO: …` e vai para o plantão. Tela de banco (Autorizador do C6, portal do Daycoval, clicar em Aprova) também é do engenheiro.
- A lista única que a Stefany recebe no WhatsApp é a B936, guardada na tabela `pst` do D1. A B946 lê as notas de todas as conversas com chamada.

**Abas do robô.**
- Desde 21/12 as abas de tela do robô são da conta 1. Na prática, quem abria era o chat da auditoria.
- Os outros chats nunca abrem as abas do robô: Zap, WhatsApp Web, C6, Quali, Daycoval, New Corban, FullConsig e Multicorban. Eles só olham pelo D1 (kv `pecas`, batida do robô).
- O computador do atendimento caiu duas vezes nesta semana: 25/12 de 01:38 a 09:09 e 26/12 de cerca de 03:30 a 09:20.
- Quando ele volta: abrir de uma vez as abas que faltam, no grupo de um chat só, e entrar com 1 clique em "Entrar" usando os dados salvos.
- **Pergunte à Stefany se as abas passam para o Claude 2 nesta semana.**
- Chrome do atendimento: deviceId `029ef019-7b2c-42a9-8448-4c76c276b785`. O nome dele aparece às vezes como "Browser 1" e às vezes como "Browser 2"; vale o deviceId. Nunca usar o Chrome do Rômulo.

**D1:** só pelo console do painel (a API devolve 403). Clique na caixa antes de digitar e feche a sua aba no fim. O plantão usa os atalhos `window.q` e `window.kvg` do manual `claude/PLANTAO-ENGENHEIRO.md` (no projeto).

**Segurança (sempre):**
- Nunca digitar senha, token ou código.
- Nunca cancelar proposta. A única exceção é a B503: proposta do C6 NÃO assinada e com a conta errada, que o robô 17.89 já cancela.
- Nunca usar modelo pago do Zap.
- Nenhuma mensagem proativa a cliente das 21h às 8h.
- Nunca rodar `copia-port.mjs`.
- Nenhum dado de cliente neste repositório.

## 2. O que entrou de 21/12 à noite a 26/12 (tudo no ar, salvo onde marcado)

**CLT e FGTS (22–23/12)**
- B788: o CLT do C6 usa o usuário novo do New Corban (o INSS continua no antigo). Variável `CLT_C6_LOGIN` = usuário antigo faz voltar.
- B789: Dataprev fora ou instável não é mais "sem crédito".
  - A nuvem avisa o cliente uma vez e consulta de novo: de dia, a cada 30 min, até 4 vezes; à noite (o Dataprev só funciona até as 22h), às 6h05.
  - O resultado continua saindo às 8h (CLT_8H).
- B851: com o Dataprev fora, não gasta o limite da Presença.
- B896: erro 500 do C6 na selfie não vira "não aprovado".
- B915: o 404 do C6 dentro dos 32 min do link vale como "ainda esperando".
- B975: o "Sim" ao FGTS não é aceite do CLT.
- ⚠️ **Situação hoje:**
  - O C6 recusa o CLT no usuário novo desde 22/12 (`bank.operation_not_authorized`, 404). Em 23/12, quatro clientes reprogramados receberam o link e foram recusados de novo.
  - O login da Presença está bloqueado no New Corban desde 25/12 06:05.
  - **O CLT só está saindo pela FACTA.**
  - A Stefany precisa resolver com o C6 (habilitar o usuário) e desbloquear a Presença.

**Troca, portabilidade e refin**
- Régua da portabilidade:
  - B893: fala de oferta do banco antigo PAUSA a régua, não encerra.
  - B898: lê o status a cada 2 h e avisa no mesmo dia quando o saldo volta.
  - B900: não reabre chamado de fala já respondida.
  - B934: portabilidade paga não é "cliente já recebeu" da operação irmã.
- B798: a FACTA vai na troca comum. Com 2 ou mais links, a mensagem sai em partes curtas ("Link X de N").
- B799: troca do C6 reprovada é refeita na hora, fora do C6.
- B931 e robô 17.96: troca do C6 parada por centavos. A alteração no C6 abre NOVA FORMALIZAÇÃO com link novo, que vai ao cliente.
- B944: divisão da comissão Flex 1 a 3 do C6 (arquivo de comissões no repositório fechado).
- B947: o extrato manda na troca. Se chega depois do link e o cliente ainda não assinou, a troca é refeita com a taxa real.
- B968: o extrato vale 7 dias para a taxa da troca.
- B956: a FACTA avisa "anuência de portabilidade realizada" e a nuvem para de pedir.
- B958: `TROCA <contrato> LINK VENCIDO` refaz a troca e manda o link novo.
- B954: pensionista com menos de 45 anos não vai para o Qualibank.
- B973: a troca usa a conta da proposta mais nova do cliente.
- ⚠️ **Achados NÃO consertados:**
  - Taxa de portabilidade de 1,68% ou mais com taxa ponderada abaixo de 1,78% não cabe em par nenhum do C6 (pergunta pendente para a Stefany).
  - A MARGEM tem o mesmo buraco que a B968 consertou na taxa: um PDF que não é extrato esconde o extrato dentro das 36 h (`f2ExtratoVe` só olha o último PDF).

**Fase final, radares e cobranças**
- B755: IN100 bloqueado vira fase desbloqueio. A partir do 2º dia de cobrança, a Stefany recebe 1 aviso "📞 LIGAR".
- B756 e B757: refin da portabilidade em averbação = desbloqueio.
- B904 e B905: anuência para cliente sem conversa aberta no Zap. O radar marca o dia por fase (`_d` desbloqueio, `_a` anuência).
  - Na FACTA, "284 - ENVIAR PEDIDO DE ANUÊNCIA" NÃO é anuência pendente do cliente.
- B813 e B892: aprovado com menos de 90 dias recebe o vídeo junto da mensagem de APROVADO.
- B908 e B916: recusa do banco depois da assinatura → refazer em outro banco, nunca no banco que já recusou (Stefany, 24/12 14:53).
- B925: "Aprovado" do C6 não põe a etiqueta 01 D sem assinatura.
- B957: AJUSTAR MARGEM de proposta cancelada ou repetida não manda refazer.

**Agente, follow-up e zelador**
- B899 e B927–B929: follow-up da manhã do Zap.
  - Usa o departamento do último contato (tabela `zsid`).
  - Quem já fechou fica fora.
  - A etiqueta 00 T vale também no WhatsApp Web.
- B912: o zelador não fecha conversa com nota PENDENTE, "STEFANY:" ou PROMESSA recente.
- B950: `⛔ NUVEM: não digitar / não mandar link` vale para tudo.
- B953: o "Bem-vindo de volta" do bot não conta como resposta nossa.
- B959: RETORNO COMBINADO escrito na nota faz a nuvem chamar o agente na hora marcada.
- B949: a mensagem que o agente pede pelo WhatsApp Web sai de verdade.
  - Vai pela fila do robô, das 8h às 21h, no máximo 1 por cliente a cada 2 h, com "SAIU às…" na conversa.
  - Rota `POST /ag/wa` para conversa encerrada.
  - ⚠️ Em 26/12 ela entupiu a fila; consertado pela B976.

**Documentos e robô do Chrome (17.89 → 17.99)**
- Documento do C6 sem repetir arquivo (17.92).
- Aba do C6 parada sai pelo Voltar (17.91).
- Leitura da esteira com um robô só (17.98).
- Foto que o C6 recusa vira nova ordem (17.99).
- B890 e B891: documento do C6 não é mais barrado por "abri 2 vezes".
- B932 e B933: quem escolhe o documento é o agente. A nota "não anexar na <nº>" passa a barrar o anexo naquela proposta.
- B960: C6 em `AGUARDA FORM DIG WEB` (o documento só entra pelo link) e Quali já anexado saem da lista.
- B948: o C6 pede o dígito da AGÊNCIA na conta do BRB (vai `0`).
- B962: o pedido do cliente para cancelar proposta assinada abre a lista da Stefany com o prazo dos 7 dias. A nuvem não cancela nada.

**Meta Ads, anúncios e conversões**
- B800 e B806: dados completos do anúncio no contato do Zap (13 campos), gravados na chegada. O id do contato fica em `zrcid_<fone>`.
  - O token da nuvem NÃO lê anúncio na Meta: anúncio novo fica sem Campanha, Conjunto e Nome até a Stefany dar a permissão.
- **23/12 00:15 (Stefany, "686 está com qualidade baixa… pedi a divisão dos atendimentos"):** as campanhas "público aberto" e "CLT e FGTS" passaram para o **WhatsApp 0800 191** (558001912261).
  - Foram recriadas pelo conector (campanhas 120252835657410060 e 120252835664540060). As antigas do 686 foram pausadas (120252833892400060 e 120252638136070060).
  - A atribuição ficou em 1 dia de clique. A Meta não aceita 7 dias nesse tipo de campanha.
  - Às 12h30 de 23/12 o Atendimento 7 (0800 191) já recebia as conversas.
  - Detalhes no doc do projeto `claude/PASSAGEM-META-ADS-23-12-MEIA-NOITE.md`.
- ⚠️ **Limite de gasto da conta de anúncios (R$ 50.000):** em 20–21/12 a previsão era acabar em cerca de 12 dias, ou seja, por volta de 01/01. Conferir com a Stefany e o Rômulo.

**Outros**
- B768: histórico do Botmaker completo (52.337 conversas) na pasta LOTE BOTMAKER. A rota fecha sozinha em 27/12.
- O Botmaker está DESLIGADO: nenhuma tarefa nem chat abre o Botmaker.
- B811: simulação avulsa pela nuvem (kv `simav811`).
- B875–B877: o telefone usado é sempre o da proposta.
- B930 e robô 17.95: relatórios e documentos.

## 3. Pendências, em ordem

1. **AG_CONTA = 2** e **tarefas agendadas** (seção 0).
2. **B976 — fila do WhatsApp Web: NO AR desde 26/12 10:11** (OK da Stefany 10:10; "ar igual ao enviado: true").
   - A fila não entope, não perde e não repete mensagem. Regra no arquivo 10 (última seção); desligar com `B976 = 0`.
   - Falta ver a próxima vez que o computador do atendimento cair e voltar.
   - Já vista com cliente real: 8 mensagens saíram entre 10:14 e 10:32, sem repetir. Das 7 que tinham caído da fila, 6 já saíram. Falta 1 lembrete de assinatura, que espera o OK dela.
   - **Não gravar a lista `wa_ord` inteira por cima:** mensagem nova entra por `waOrd976`.
3. **B977 — cancelamento no C6: FEITA** (no ar desde 26/12 11:05, OK da Stefany 11:02). O agente pede `CANCELAR C6 <nº> CONTA ERRADA` e o robô cancela a proposta SEM assinatura. Falta ver com cliente real.
4. **2 trocas a refazer: FEITAS em 26/12.** Uma saiu no C6 com a taxa real (link entregue 09:31, espera a assinatura); a outra o C6 reprovou por CPF bloqueado e está encerrada. Detalhe em `dinseguro-docs/TROCAS-A-REFAZER-26-12.md`.
5. **Ainda NÃO vistas com cliente real** (conferido em 26/12 11:10): B958, B977, B954, B939, B916, a confirmação ao cliente depois que o banco cancela (B962) e o robô cancelando a troca antiga no C6 (B947). Já vistas em 26/12: B927, B928, B944, B945, B950, B953, B956, B959, B960 e B968.
6. **Esperando a Stefany:**
   - B914 (pronta, não publicada): oferta de empréstimo novo quando o benefício do FullConsig não é linha ativa no Multicorban.
   - Complemento do zelador `tools/deploy/hunks-b935-zelador.json`: toque que saiu na OUTRA conversa vira falha falsa.
   - Final 3589: cancelar ou não a FACTA e o refin do C6, sem assinatura; não mandar nada ao cliente.
   - Final 6217: ver no portal do Daycoval se o robô gravou a proposta em 108x.
   - Final 6185: duas trocas do C6 em AJUSTAR MARGEM por 1 centavo (precisa da tela do C6).
   - A pergunta do par do C6 (seção 2, "Troca").
7. **Portal do Daycoval** fora desde 25/12. Há tarefa única na conta 1 para 28/12 07:30, "Daycoval: 3ª tentativa da aba".
8. **Flash pela nuvem** sem ler nada desde 24/12 ("Não foram encontrado dados").
9. `SIMULAR VALOR 10000` com proposta aberta de outro banco devolve o máximo em vez do valor pedido (trecho `F2_MAXJA`).
10. `teste_f2.mjs` quebra no main. É antigo.

## 4. Tarefas agendadas da CONTA 1 (em 26/12 às 10:20 só o plantão estava falhando por limite)

| Tarefa | Quando | Observação |
|---|---|---|
| Plantão do engenheiro da nuvem | :53 de toda hora, 24 h | Manual: `claude/PLANTAO-ENGENHEIRO.md` (projeto). Trava `plantao_lock` no D1. **A mais importante.** |
| Agente da nuvem (API) — conta Claude 1 | chamado pela nuvem | Segue o AG_CONTA. Com AG_CONTA = 2, a conta 2 atende. |
| Ronda imediata | chamado pela nuvem | |
| Régua da portabilidade (relatório) | todo dia 5h39 | Só leitura. Roteiro: `dinseguro-docs/relatorios/regua-portabilidade/README.md`. **Desde 26/12 19:10 existe também na conta 2 (5h39), com trava:** só a conta da semana faz o relatório (Passo 0 do roteiro, que lê a 1ª linha do `PASSAGEM-ATUAL.md`). Não precisa ligar nem desligar na troca de conta. |
| Funil de vendas diário | todo dia 8h48 | Sem Botmaker. Sheet "Funil de vendas Dinseguro". |
| Bases de remarketing — conta 1 | todo dia 9h23 | Existe também na conta 2 (8h53), com trava `rodando.txt`. A conta 2 já cobre. |
| Coleta de comissões TechApi | seg–sex 7h50, 11h50, 17h50 | Roteiro único: `dinseguro-docs/comissoes/COMO-COLETAR-AUTOMATICO.md`. Tem trava de 2 h. Conferir se a da conta 2 está ligada. |
| Conversões Meta — Zap Responder | :52 de toda hora | Lead e Purchase pelo pixel do Zap. |
| Vigia da verba — Meta Ads | todo dia 7h34 | Só leitura. |
| Relatório quem assinou (noite) | todo dia 22h41 | Regra 15. |
| Stories de depoimento | segunda 9h33 | Chrome "2 Dinseguro" (afa7a10c…), nunca o do atendimento. |
| Lance em feriado nacional (campanha 120251666397850060) | 00:01 dos feriados | **O próximo é 01/01/2027.** |
| Daycoval: 3ª tentativa da aba | única, 28/12 07:30 | |

A Stefany decide quais passam para a conta 2. Nunca deixar a mesma tarefa ativa nas duas contas, a não ser as que já têm trava (bases e comissões).

## 5. Onde olhar rápido

- **Contadores do dia:** `select d, k, n from cnt where d = date('now','-3 hours') order by k;`
- **Lista da Stefany:** tabela `pst`. Falhas para o engenheiro: tabela `falhas`, a partir da chave kv `plantao_ult`.
- **Batida e estado das abas do robô:** kv `pecas`, campo `ab.<aba>.m` (minutos sem pulso).
- **Fila do WhatsApp Web:** kv `wa_ord`. Mensagens do agente: `wa949:`.
- **Troca de um CPF:** kv `portjob:<cpf>`. Extratos lidos para a taxa: kv `extc_<fone>` (8 dias).
- **CLT:** tabela `clt` (colunas fone, st, t, v). Em `v`, os campos `dec.acao`, `prox`, `av789`.
