# REGRAS POR SITUAÇÃO — ÍNDICE (01/12/2026)

> **Para que serve:** o documento completo `claude/ESTADO-RONDA-AGORA.md` tem 428 trechos (regras numeradas e instruções, um por linha). Aqui eles estão separados pela SITUAÇÃO do atendimento, **copiados palavra por palavra — nada foi resumido nem apagado** (Stefany 01/12 22:19: "todo resumo perdeu coisas que já tinha ensinado").
> **Como usar:** ler SEMPRE a situação 01 e a 00 (gerais); depois só a situação do caso (o chamado do robô diz o motivo). Uma regra pode aparecer em mais de uma situação. O documento completo continua valendo e é onde as regras novas são escritas; este índice é gerado de novo a partir dele.

| Situação | Quando ler | Trechos | Documento |
|---|---|---|---|
| ANTES DE QUALQUER MENSAGEM — vale em todo atendimento | Ler SEMPRE, antes de escrever para qualquer cliente. | 79 | `claude/REGRAS-POR-SITUACAO-01-SEMPRE.md` |
| CLIENTE NOVO, PEDIR OU ACHAR O CPF | Cliente chegou, clicou no disparo, parou no menu do bot, mandou ou não mandou o CPF. | 38 | `claude/REGRAS-POR-SITUACAO-02-CPF-E-CLIENTE-NOVO.md` |
| SEM MARGEM, NÃO LOCALIZADO, FORA DO PÚBLICO | A consulta deu sem margem, sem benefício, LOAS, representante, idade, espécie fora, ou não é do nosso público. | 44 | `claude/REGRAS-POR-SITUACAO-03-DESFECHO-NEGATIVO.md` |
| SIMULAÇÃO, VALOR, PRAZO E OBJEÇÕES | Mandar simulação, cliente pede outro valor ou prazo, tem medo de golpe, quer adiar, compara com concorrente. | 62 | `claude/REGRAS-POR-SITUACAO-04-VENDA-SIMULACAO-OBJECAO.md` |
| BANCOS, RÉGUA E DIGITAÇÃO | Escolher banco, digitar, banco recusou ou reprovou, tabela, conta, cancelamento. | 125 | `claude/REGRAS-POR-SITUACAO-05-BANCOS-E-DIGITACAO.md` |
| LINK ENVIADO, ASSINATURA E DOCUMENTO | Link enviado, follow-up do link, cliente diz que assinou ou que o link não abre, banco pede documento. | 68 | `claude/REGRAS-POR-SITUACAO-06-LINK-ASSINATURA-DOCUMENTO.md` |
| FASE FINAL: DESBLOQUEIO, ANUÊNCIA, AVERBAÇÃO, VIDEOCHAMADA | Cliente assinou e falta desbloquear, confirmar a anuência, averbar, videochamada, ou é benefício novo (data dos 90 dias). | 41 | `claude/REGRAS-POR-SITUACAO-07-FASE-FINAL-DESBLOQUEIO-ANUENCIA.md` |
| PAGO, PÓS-VENDA E PDF DA CONVERSA | Proposta paga/integrada, confirmar que recebeu, pós-venda, margem que sobrou, PDF da conversa. | 20 | `claude/REGRAS-POR-SITUACAO-08-PAGO-POS-VENDA-PDF.md` |
| ZAP RESPONDER: NOTA, CARD, ETIQUETA, FAXINA, NUVEM | Tudo que é específico do Zap Responder. | 97 | `claude/REGRAS-POR-SITUACAO-09-ZAP-RESPONDER.md` |
| SISTEMAS, ABAS, LOGINS, ROBÔ E CHAMADAS | Aba fechada ou deslogada, robô parado ou em versão velha, chamadas do agente, economia de token, avisos. | 81 | `claude/REGRAS-POR-SITUACAO-10-SISTEMAS-ABAS-ROBO.md` |
| EXTRATO, CONSULTA FLASH E CONFERÊNCIA DE MARGEM | Cliente mandou extrato, dúvida de margem, flash, IN100. | 20 | `claude/REGRAS-POR-SITUACAO-11-EXTRATO-FLASH-MARGEM.md` |
| RETORNO COMBINADO, HORÁRIO, NÃO MEXER, DESISTIU | Combinou outro dia/hora, cliente desistiu ou pediu para parar, espera do cliente. | 18 | `claude/REGRAS-POR-SITUACAO-12-RETORNO-COMBINADO-NAO-MEXER.md` |
| PORTABILIDADE E REFINANCIAMENTO | Portabilidade, refin, portabilidade de saída (hoje suspensa no atendimento — ver a regra). | 7 | `claude/REGRAS-POR-SITUACAO-13-PORTABILIDADE-REFIN.md` |
| AUTORIZAÇÕES PERMANENTES — o que fazer SEM perguntar à Stefany | Antes de mandar qualquer pergunta à Stefany. | 29 | `claude/REGRAS-POR-SITUACAO-14-AUTORIZACOES.md` |
| REGRAS GERAIS (não couberam numa situação só) | Ler junto com a situação 01 quando o caso não estiver claro. | 36 | `claude/REGRAS-POR-SITUACAO-00-GERAIS.md` |

## Conferência (nenhuma regra ficou de fora)

- Trechos no documento completo: 428 · trechos que aparecem em pelo menos uma situação: 428 · fora: 0

## Onde está cada regra

| Código | Começo da regra | Situações |
|---|---|---|
| B002 | > Prioridade 1 da Stefany: **não perder venda por demora.** Prioridade 2: **não gastar Cla… | 01 |
| B003 | > ⛔ **Não ler a skill vigia-dinseguro além do nome, nem PROMPT-CONTINUACAO, PADRAO-*, ERRO… | 01 |
| B004 | > ⛔⛔ **NÃO REESCREVER ESTE ARQUIVO** (nem "atualizar o horário"). Só o chat principal mexe… | 01 |
| B005 | > A entrada escreve só em `claude/ESTADO-CLIENTES.md` (ler antes; 1 linha, só quando a sit… | 01 |
| B006 | > ⛔ **Nunca apagar documento do projeto** (Stefany 26/11: "não posso perder nada que eu já… | 01, 06 |
| B008 | > **Regra nº 1:** antes de mandar QUALQUER pergunta à Stefany, conferir esta lista. Está a… | 14, 01 |
| B009 | **A. Abas, logins e computador**… | 14, 10 |
| B010 | - Abrir/reabrir **de uma vez** todas as abas que faltarem (regra 89: [ATENDIMENTO], [FOLLO… | 14, 06, 10 |
| B011 | - **Login em qualquer sistema:** clique REAL em Entrar/Login/Conectar com os dados salvos … | 14, 10 |
| B012 | - **F5** nas abas fixas do Botmaker para pegar versão nova; Daycoval deslogado → atualizar… | 14, 05, 10 |
| B013 | - Ronda/agente abre a **própria aba** do Botmaker e fecha no fim (28/11).… | 14, 10 |
| B014 | - Escolher direto o Chrome do atendimento (029ef019) quando houver vários (05/11).… | 14, 10 |
| B015 | **B. Robô, nuvem, Zap e tarefas**… | 14, 09, 10 |
| B016 | - Corrigir a causa no robô/nuvem **na hora**, publicar, testar e conferir a versão nas aba… | 14, 09, 10 |
| B017 | - Ajustar a configuração do Zap Responder (departamentos do usuário do agente, webhook, re… | 14, 09 |
| B018 | - Ajustar o **texto** das tarefas agendadas de ronda que já existem quando uma regra mudar… | 14, 10 |
| B019 | - Desligar/religar o robô do Daycoval para trabalho manual; trazer sugestões de automação … | 14, 05 |
| B020 | - Silenciar o bot do Botmaker sempre que sair mensagem nossa (regra 97).… | 14 |
| B021 | **C. Atender o cliente (sem pedir OK)**… | 14 |
| B022 | - Responder direto, mensagem curta dentro das regras, inclusive sem modelo (pedido de CPF,… | 14, 02, 04, 09 |
| B023 | - Pedir CPF, extrato, documento (CLT1), conta (bancos_aceitos); mandar simulação, link, /i… | 14, 02, 04, 05, 06, 11 |
| B024 | - Cliente pediu outro valor com proposta não assinada → fazer a nova nesse valor (a antiga… | 14, 04 |
| B025 | - Contorno de objeção, retenção, carta de crédito, "fechou com outro" → negociar (22/11, 2… | 14, 04 |
| B026 | - Fechar e etiquetar pelas regras (sem margem, 07, 01 C, Política interna C6) (regras 16, … | 14, 03, 05, 09 |
| B027 | - Conta provisória/errada na proposta: não refazer nem pedir nova assinatura; conta certa em nota interna, a Stefany ajusta manual (08/12).… | 14, 05 |
| B028 | **D. Bancos e propostas**… | 14, 05 |
| B029 | - Conferir status no banco quando quiser (C6 Autorizador, Daycoval, Quali, FACTA/observaçõ… | 14, 05, 09 |
| B030 | - Digitar pelo robô/API em qualquer banco da régua; banco recusou/reprovou/indisponível/to… | 14, 05 |
| B031 | - **Anexar documento** (Quali, Daycoval, C6); **averbar no Quali** (Nova tentativa de aver… | 14, 06 |
| B032 | - **Liberar tabela nova** no New Corban pela regra 51 (comissão igual/maior, ou maior que … | 14, 05 |
| B033 | - **Cancelar** só nas exceções: Daycoval não assinada com valor diferente (regra 42); C6 n… | 14, 04, 05 |
| B034 | - Clicar "Gravar Proposta" no Happy (24/11). Simular refin no C6 pelo robô, sem gravar (re… | 14, 04, 05, 13 |
| B035 | - Consulta flash dentro da regra (1 por cliente a cada 15 dias, 8h–18h; nunca em número de… | 14, 02, 11 |
| B036 | ⛔ **SÓ PERGUNTAR À STEFANY (fora da lista):** digitar senha, token, código ou reCAPTCHA · … | 14 |
| B038 | 0. **ABAS (28/11 11:58, autorizado pela Stefany):** a ronda é uma sessão nova e **não enxe… | 10 |
| B039 | 1. **Velocidade:** o chat principal **não usa mais** `dins_claude_ocupado`. Às 10:34 essa … | 10 |
| B040 | 2. **Zap: olhar os 5 departamentos** pelo conector (`chat_conversations` list tab `all`). … | 09 |
| B041 | 3. **"Cliente", "Oi", "Olá", "Bom dia", "Whats" e afins NÃO são nome.** Escrever sem nome.… | 01 |
| B042 | 4. **Nunca repetir mensagem.** Ler a conversa antes. O CPF é pedido **uma vez só** (12 h).… | 01 |
| B043 | 5. **Cliente que respondeu "1", "N 1", "opção 1" à nossa simulação ACEITOU aquele valor** … | 04 |
| B044 | 6. **Valor que o cliente pediu vale exato** (`valorVigia`). Bom senso de margem: quem ganh… | 04 |
| B045 | 7. **Proposta já em andamento** ("9.36") → não redigitar; responder sobre a proposta que e… | 06 |
| B046 | 8. **Nunca pedir à Stefany para clicar em Entrar** nem consertar aba: fazer você mesmo (cl… | 10 |
| B047 | 9. **Humanizar:** primeira resposta rápida, pouca cobrança; no Botmaker um lembrete só. "É… | 01, 06 |
| B048 | 10. **Cliente com proposta NÃO assinada que pede outro valor** → fazer a nova no valor ped… | 04 |
| B049 | 11. ⭐ **Cliente que escolheu/assinou um valor MENOR do que o benefício libera** (Stefany 2… | 04, 06 |
| B050 | 12. **Nuvem do Zap:** espera 5 s antes de responder, não duplica e não pede CPF de quem vo… | 09 |
| B051 | 13. ⭐ **ECONOMIA DE TOKEN (Stefany 28/11 14:47 "Sim"):** (a) a ronda confere a trava **log… | 05, 10 |
| B053 | 14. **Daycoval "CPF pendente de aprovação" = o cliente NÃO passa no Daycoval** (Stefany 15… | 02, 05 |
| B054 | 15. **"Travou um, não trava todos"** (Stefany 15:52): um cliente parado nunca segura a fil… | 10 |
| B055 | 16. **Nenhum banco da régua faz o cliente** (ex.: invalidez 40–57 anos com Daycoval "pende… | 05 |
| B056 | 17. **Follow-up humanizado no Zap** (Stefany 28/11 15:07): **só no Atendimento 5** (depart… | 01, 06, 09 |
| B057 | 19. **Botmaker sem "[Dinseguro]" (Stefany 28/11 16:11 "pode tirar Dinseguro sim"):** desde… | 00 |
| B058 | 20. ⭐ **Encerramento sem resposta (Stefany 28/11 18:10):** CPF pedido e não veio, simulaçã… | 12 |
| B059 | 21. ⛔ **Canal de AVISOS (atualizado 28/11 20:40):** (a) com o computador ligado, o robô ma… | 10 |
| B060 | 18. **Daycoval mudou a tela (28/11):** "UF do Benefício" agora vem preenchido e travado (o… | 05 |
| B061 | 22. ⭐ **Robô 13.29 (Stefany 28/11 20:54–20:56):** (a) **as cobranças do Zap (AVERBE JÁ / A… | 00 |
| B062 | 23. ⭐ **Nunca fez empréstimo = margem do salário mínimo (Stefany 28/11 21:47, caso Andre 5… | 04 |
| B063 | 24. ⛔ **Data da liberação → PDF da conversa, SEMPRE (Stefany 29/11 07:43, 'isso não pode s… | 03, 07, 08 |
| B064 | 25. ⭐ **Robô e nuvem CHAMAM O AGENTE em tudo que não resolvem sozinhos (Stefany 29/11 08:0… | 09 |
| B065 | 26. ⭐ **Robô 13.36/13.37 (Stefany 29/11 10:12–10:19):** o CHAMADO (`F.dinsUrgente()`) tamb… | 00 |
| B066 | 27. ⛔⛔ **CLIENTE PEDE MENOS PARCELAS / PRAZO MENOR (12x, 24x, 36x, 48x, 60x, 72x, 84x, "me… | 04, 10 |
| B067 | 28. ⛔⛔ **PROMETEU, MANDA NA HORA (Stefany 29/11 10:29: "promete de mandar e não manda acon… | 01 |
| B068 | 29. ⛔⛔ **SEM TEXTÃO, JEITO DE GENTE (Stefany 29/11 11:01, "Textão igual robô"; caso Tatian… | 01 |
| B069 | 30. ⭐ **ATÉ 3 AGENTES AO MESMO TEMPO (Stefany 29/11 10:55 "Sim"):** a trava `dins_ronda_lo… | 01 |
| B070 | 31. ⛔⛔ **CONEXÃO COM O CLIENTE — ATENDER DE ACORDO COM ELE (Stefany 29/11 11:07):** antes … | 01, 03 |
| B071 | 32. ⭐ **RESPONDEU E AGORA ESPERA O CLIENTE → AVISAR O ROBÔ (robô 13.46, 29/11 12:05; caso … | 03, 10, 11 |
| B072 | 33. ⛔⛔⛔ **LINGUAGEM DE GENTE SIMPLES — O CLIENTE É LEIGO (Stefany 29/11 12:22, caso Tatian… | 01 |
| B073 | 34. ⭐ **ZAP: FECHAR E ETIQUETAR É DO ROBÔ (Stefany 29/11 12:14 "passou a janela de 24 hora… | 03, 09 |
| B074 | 35. ⛔⛔ **RESPOSTA RÁPIDA NUNCA COMO TEXTO (Stefany 29/11 12:37, caso Tatiana: saiu "/golpe… | 01, 04 |
| B075 | 36. ⭐ **O ROBÔ CHAMA O AGENTE SEMPRE QUE O CLIENTE ESPERA (Stefany 29/11 12:44: "como agor… | 10 |
| B076 | 37. ⛔ **BENEFÍCIO NOVO (menos de 91 dias de DDB) NUNCA RECEBE COBRANÇA DE DESBLOQUEIO (29/… | 06, 07, 08 |
| B077 | 38. ⛔ **PROMETEU CONFERIR, CONFERE (29/11 13:08, caso Tatiana "Fiz": o agente disse "vou c… | 01, 06, 10, 12 |
| B078 | 39. ⛔ **COMBINOU COM O CLIENTE, O ROBÔ NÃO ATROPELA (29/11 14:45, caso Eduardo [número removido]… | 01, 04, 09, 12 |
| B079 | 40. ⛔⛔⛔ **VIU O PROBLEMA, CONSERTA NA HORA (Stefany 29/11 14:51: "se você sabia do problem… | 01 |
| B080 | 41. ⛔ **LINK FUNCIONA 24 HORAS, TODO DIA (Stefany 29/11 15:34, caso cliente [telefone removido] Za… | 06, 09 |
| B081 | 42. ⭐ **PADRÃO DAYCOVAL — PROPOSTA ANTERIOR (Stefany 29/11 17:38):** cliente com proposta … | 05 |
| B082 | 43. ⭐ **FOLLOW-UP DO LINK É DO SISTEMA (Stefany 29/11 17:39–17:41: "não teve follow-up do … | 06, 09 |
| B083 | 44. ⭐ **ECONOMIA DE TOKEN (Stefany 30/11 11:21: "em poucos minutos consumiu 2% do limite s… | 05, 10, 12 |
| B084 | 45. ⭐ **O ROBÔ RESPONDE SOZINHO O QUE É REPETITIVO (Stefany 30/11 11:29 "pode colocar para… | 00 |
| B085 | 46. ⭐ **ZAP RESPONDE SOZINHO IGUAL AO BOTMAKER (Stefany 30/11 11:41; robô 13.83):** no Zap… | 09 |
| B086 | 47. ⛔ **NÃO ATROPELAR O SISTEMA NO ZAP (Stefany 30/11 12:12):** depois do "Recebi sua mens… | 01, 09 |
| B087 | 48. ⏸ **SUSPENSA desde 01/12 16:50 (Stefany: "refinanciamento e portabilidade a gente não … | 03, 13 |
| B088 | 49. ⛔ (30/11 13:32 — cliente [telefone removido]) Cliente escolheu a OPÇÃO 2 (carência) e a tabel… | 05 |
| B089 | 50. ⛔ (13.97, 30/11 13:27 — cliente [telefone removido] Zap) Cliente que só agradece/se despede ("… | 03, 09 |
| B090 | 51. ⭐ **TABELA NOVA DO BANCO — QUANDO O AGENTE PODE LIBERAR (Stefany 30/11 13:34):** o ban… | 05 |
| B091 | 52. ⭐ **INVALIDEZ 60+ RECUSADA NA FACTA (Stefany 30/11 13:49; robô 14.00):** FACTA recusou… | 05 |
| B093 | > Os documentos de origem continuam no projeto, inteiros (entre parênteses). Em caso de dú… | 06 |
| B094 | - **Prazo menor / quitação / juros altos** → INSS6B (3 mensagens com os números + /inss6a; INSS6B-OBJECAO-JUROS.md)… | 04 |
| B095 | - **Pergunta da 1ª parcela (antes de assinar)** → duas simulações: 1ª parcela em janeiro e… | 04 |
| B096 | - **Aceite do bot** (clicou "1️⃣ R$ X") = aceite: digitar direto nessa parcela/prazo, sem … | 04 |
| B097 | - **Medo de golpe / onde fica o escritório** → **/golpe_medo** (tem o link do endereço; nu… | 04 |
| B478 | - ⭐ **Cliente pede o endereço / onde fica a empresa** → mensagem padrão do endereço (avaliações Google + link g.co/kgs/xymmbjo)… | 04 |
| B479 | ⛔⛔ ANALFABETO / NÃO ASSINA: só operamos sem benefício de invalidez e até 73 anos (10/12); fora disso → retorno de analfabeto (N32) na hora, sem pedir documento de rogado/testemunha | 01, 05, 06 |
| B480 | ⭐⭐ LINK ENVIADO E NÃO ASSINOU: toque na manhã seguinte com o mesmo link também no Botmaker (10/12, robô 17.02); toque que não sai nunca é fechado calado | 06, 10 |
| B481 | ⛔⛔ DOCUMENTO PARA ANEXAR NO BANCO (Quali, C6, Daycoval): agente sem tela não anexa nem promete; a nuvem avisa a Stefany e repete até o banco parar de pedir (10/12) | 01, 05, 06 |
| B482 | ⭐⭐ TOQUE DA MANHÃ DO LINK SAI PELO PEDIDO (nuvem): vale com a conversa do Zap fechada e nas conversas do Botmaker que são da nuvem; janela fechada não recebe texto livre (10/12) | 06, 10 |
| B484 | ⭐⭐ NO QUALI O ROBÔ ANEXA O DOCUMENTO SOZINHO (robô 17.03): último arquivo do cliente como frente e verso; aviso à Stefany só se não der certo; C6 e Daycoval seguem com o aviso (10/12) | 05, 06, 10 |
| B485 | ⭐⭐ DOCUMENTO RECUSADO PELO BANCO: folha escaneada com o documento pequeno não serve; mesmo arquivo reenviado não se anexa de novo; o robô devolve o status do banco e a nuvem chama o agente (10/12) | 05, 06 |
| B486 | ⭐⭐ NINGUÉM DE UM DIA PARA O OUTRO SEM TRATATIVA: chamada do zelador sem resultado → 2ª chamada e aviso; link pronto não enviado; cliente sem resposta em qualquer estado; promessa com "tá?" e com a janela fechada (10/12) | 06, 09, 10 |
| B487 | ⭐⭐ TOQUE DO LINK PELA PROPOSTA DO NEW CORBAN (sem depender do agente), 01 D conferida no banco, zelador lê as páginas anteriores quando a conversa está cheia de notas (10/12) | 06, 09, 10 |
| B488 | ⭐⭐ JANELA DE 24 H NÃO FECHA CALADA COM PENDÊNCIA NOSSA: nota com PENDENTE ou "STEFANY:" depois da última mensagem do cliente → aviso à Stefany e conversa aberta até 48 h (10/12) | 09, 10 |
| B489 | ⭐ BANCO AINDA SIMULANDO NÃO É RECUSA: ao refazer o pedido a nuvem espera mais uma vez antes de devolver ao agente (10/12) | 04, 10 |
| B490 | ⭐⭐ LINK DE PROPOSTA DIGITADA PELO ROBÔ: não saiu em 5 min → a nuvem pega no New Corban e manda (C6 que nasce em "análise documental" com o link pronto) (10/12) | 05, 06, 10 |
| B491 | ⭐⭐ TODA TRAVA OU REDE NOVA NASCE EM "SÓ ANOTA" POR 1 DIA antes de agir sobre cliente (chave com 3 posições: 0, anota, 1) (10/12) | 00-GERAIS, 10 |
| B492 | ⭐⭐ PUBLICAÇÃO UMA VEZ POR DIA, ÀS 21H (nuvem e robô); de dia o trabalho fica em ramo próprio, nunca no main; exceção só para emergência com cliente parado (10/12) | 00-GERAIS, 10 |
| B493 | ⭐ PAINÉIS E DOCUMENTOS: sem CPF completo, conta, link de proposta, senha ou chave; só leitura; ideia em 3–4 linhas e OK antes de painel novo; sem painel de funil nem do Daycoval (10/12) | 00-GERAIS, 10 |
| B494 | ⭐⭐ O LIMITE DAS 21H É SÓ PARA FOLLOW-UP: resposta, consulta de CPF, simulação, proposta e link de cliente que está esperando saem a qualquer hora (10/12) | 00-GERAIS, 01 |
| B495 | ⭐⭐ CPF QUE O CLIENTE MANDOU NUNCA SE PERDE (Botmaker): CPF fora do padrão lido pelos dígitos; CPF trazido pelo robô ou pedido pelo agente é consultado; a nuvem procura o CPF já enviado antes de recomeçar a conversa (10/12) | 00-GERAIS, 02 |
| B496 | ⭐⭐ BOTMAKER: não pedir CPF duas vezes (nem a quem já mandou) e a nuvem não recomeça a conversa quando o robô já mandou a simulação padrão ou pediu o CPF (10/12) | 00-GERAIS, 02 |
| B497 | ⭐⭐ Robô parado: o aviso das 7h usa a batida do D1 e não falha mais (11/12) | 00-GERAIS, 10 |
| B498 | ⭐⭐ Toque do link de novo na manhã seguinte quando o cliente conversou depois do toque (11/12) | 00-GERAIS, 06, 09 |
| B499 | ⭐⭐ "Te aviso" de ontem não segura o follow-up de hoje; retorno marcado sai na hora (11/12) | 00-GERAIS, 09, 12 |
| B500 | ⭐⭐ Cliente pode mudar de ideia sobre o valor: proposta só esperando assinatura não impede digitar outra de valor diferente (11/12) | 00-GERAIS, 04, 05 |
| B501 | ⭐⭐ Aviso de promessa não cumprida no Botmaker só quando faz sentido; 1 aviso por cliente (11/12) | 00-GERAIS, 10 |
| B502 | ⭐⭐ Janela aberta no Botmaker: a mensagem vai pelo Botmaker, não pelo WhatsApp Web (11/12) | 00-GERAIS, 07, 10 |
| B503 | ⭐⭐ Proposta com conta errada e não assinada: cancelar (só C6) e redigitar sem esperar a Stefany (11/12) | 00-GERAIS, 05, 14 |
| B504 | ⛔⛔ 13 empréstimos ativos no extrato (sem contar cartão) = limite atingido → só refin ou portabilidade, mesmo com margem (12/12) | 11, 04, 13 |
| B505 | ⛔⛔ Sem busca de CPF pelo telefone para simular; vale o CPF dos históricos das duas plataformas e o do contato do Zap vindo da base de disparo (12/12) | 02, 04 |
| B506 | ⛔⛔ Extrato com margem abaixo de R$ 25 = nada de empréstimo novo, mesmo que a consulta mostre margem; agente manda EXTRATO MARGEM mesmo sem CPF; sem margem → aumento de salário (12/12) | 11, 04 |
| B507 | ⭐⭐ Texto padrão da oferta do aumento de salário (versão "direta"); valor e parcela = os do banco (12/12) | 04 |
| B508 | ⛔⛔ Aumento de salário por enquanto só na Qualibank: invalidez e pensão abaixo de 45 anos ficam fora até a FACTA soltar as tabelas de aumento (12/12). ⚠️ SUBSTITUÍDA pela B520 e pela B1090: invalidez com 60 anos ou mais e pensão abaixo de 45 fazem pela FACTA | 04 |
| B509 | ⭐⭐ Bônus do aumento para quem tem margem: no aceite da simulação, para quem recebeu e não fechou, e para quem pediu acima do máximo (12/12) | 04 |
| B510 | ⛔⛔ LOAS não fazemos: desfecho de LOAS sem margem trava o telefone 30 dias; agente não pede CONSULTAR CPF nem promete retorno (13/12) | 03, 02 |
| B511 | ⛔⛔ Troca que falhou no banco → avisa o cliente e oferece o aumento na hora se ele está esperando (escreveu nas últimas 3 h); sem aumento → agente avisa (13/12) | 13 |
| B512 | ⛔⛔ Margem negativa no sistema = sem margem para empréstimo novo (troca, renovação e aumento podem); extrato com margem vale mais (13/12) | 11, 04 |
| B513 | ⛔⛔ Cobrança de desbloqueio/anuência pelo WhatsApp Web: 3 dias a partir do dia em que a proposta entrou na fase; proposta antiga não recebe (13/12) · REVOGADA em 29/12 pela B1203: cobra todo dia até o cliente fazer | 07 |
| B514 | ⭐ Quali: aumento e/ou empréstimo novo + troca/refin sempre digitados JUNTOS (send-combo), um link só; redigitar junto quando saiu separado (13/12) | 13 |
| B515 | ⭐ Cliente não consegue anexar o documento no link (aumento Quali) → redigita SÓ ele com o documento anexado por nós (só selfie); nunca redigitar o que já foi assinado (13/12) | 06 |
| B516 | ⭐ Vários contratos: cada link com a sua parte; sem margem nunca para cliente com oferta/proposta em andamento (nuvem e robô 17.38); chamado do agente com a situação de cada proposta (13/12) | 04 |
| B517 | ⛔⛔ Abas do Chrome do atendimento: só o chat do ATENDIMENTO/NUVEM abre as abas fixas (Botmaker com robô, Zap, WhatsApp Web, Tarefas, C6, Daycoval, Multicorban, FullConsig, Quali, New Corban); os projetos API Presença, Facta CLT e NOVO INSS só abrem a própria aba e fecham no fim (14/12) | 10 |
| B518 | ⛔⛔ Margem negativa ou extrapolada (extrato ou sistema): cada troca tem de baixar a parcela no valor do negativo; não dá → não oferece nem digita (INSS não libera); renovação com a mesma parcela fica fora (14/12) | 13 |
| B519 | ⛔⛔ Na portabilidade a parcela da PORT não muda (todos os bancos); só o refin da port se ajusta (margem negativa, enquadramento). Taxa da portabilidade fora do limite = sem troca (14/12) | 13 |
| B523 | ⛔⛔ Cliente fala em 90 dias / carência / 1ª parcela mais para frente → oferecer na hora a opção COM CARÊNCIA do mesmo banco (mesma parcela, valor menor, 1ª parcela no mês da carência); aceitou → digitar com carência e mandar link novo; antiga fica (14/12, caso Zap 14/12) | 04 |
| B098 | - **Oferta de concorrente** ("parcela reduz depois", "cartão consignado aprovado") → alert… | 04 |
| B099 | - **Cartão consignado pedido** → está suspenso pelo INSS; avisamos quando liberar. ⛔ Nunca… | 04 |
| B100 | - **Quer valor acima da margem** → oferecer somar com familiar e empréstimo com veículo em… | 04 |
| B101 | - **Valor:** vale o que o cliente pediu (regra 6, 28/11) e oferecer o máximo dizendo os do… | 04 |
| B102 | - **Proposta antiga** (cliente refez valor/conta): ⛔ não cancelar — a antiga fica (28/11, … | 00 |
| B103 | - **LOAS (87/88):** nunca fazemos. Com margem ≥ R$ 400 → mensagem de "não conseguimos apro… | 03 |
| B104 | - **Representante legal** (consulta ou extrato) → não fazemos: TAG primeiro (03 A com marg… | 03 |
| B105 | - **Não Perturbe** (C6 grava e o link nunca sai / FACTA recusa) → Qualibank; invalidez com… | 03, 05, 06 |
| B106 | - **Bancos:** BMG fora (nem citar o nome). Presença não, por enquanto. 74–76 anos não inva… | 03, 05 |
| B107 | - **Conta:** o valor cai na MESMA conta em que ele recebe o INSS. "Essa conta não é minha"… | 04, 05 |
| B108 | - **CNPJ:** só se o cliente pedir, e o do BANCO da proposta dele (56.689.115/0001-90 = Qua… | 05 |
| B109 | - **Combinar horário:** sempre DUAS sugestões (mesmo dia: +2 h e +3 h; outro dia: 10h ou 1… | 12 |
| B110 | - **Cliente diz que assinou** → conferir o status real no banco (C6 Autorizador / nuvem ve… | 06 |
| B111 | - **Desbloqueio** (só AVERBE JÁ, nunca entrante) → linha pessoal + /dsg25a + /dsg25 (`F.di… | 07 |
| B112 | - **Extrato** que o cliente manda → ABRIR o PDF e conferir a margem antes de liberar link;… | 06, 08, 11 |
| B113 | - **Dois benefícios da mesma espécie** → usar o mais recente (DDB). Espécies diferentes → … | 03, 11 |
| B114 | - **Portabilidade de consignado CLT** → não fazemos: informar, mandar o link do privado e … | 03, 13 |
| B115 | - **Vaga de emprego** → "no momento não estamos contratando; avisamos quando abrir vagas" … | 03 |
| B116 | - **Vídeo-chamada:** nunca oferecer de cara; ajudar por print; só para quem não consegue m… | 07, 10 |
| B117 | - **Sem margem / desfecho:** a linha cordial sai primeiro; sem margem termina com a conver… | 03 |
| B118 | - ⛔ Nunca o nome de usuário do WhatsApp; nunca "SMS"/autorização de consulta; nunca promet… | 01 |
| B120 | - **Cliente quer deixar para depois** ("amanhã", "mês que vem", "vou pensar", "depois do d… | 04 |
| B121 | - **NÃO são recusa:** desconfiança, reclamar dos juros, escolher valor menor/"outro valor"… | 03, 05 |
| B122 | - **Recusas de verdade:** pensão alimentícia → avisa + tag 07 + fecha; acima de 76 anos → … | 03, 05 |
| B123 | - **Cliente repete o número do menu já com o link na mão** → não é recusa: mensagem curta … | 06 |
| B124 | - **Banco (régua de 27/11):** não invalidez → **FACTA** (qualquer valor; reprovou → C6 → Q… | 05 |
| B125 | - **Link:** quem já aceitou → /bn54n; junto com a simulação → /parabens; sempre pela respo… | 04, 05, 06 |
| B126 | - **C6 pedindo documento** ("AGUARDANDO ENVIO DOC."/"PENDENTE DOCUMENTOS") → pedir NA HORA… | 05, 06 |
| B127 | - **Qualibank (quali.joinbank.com.br):** desbloqueou → Comandos → Averbar; anuência feita … | 05 |
| B128 | - **IN100** (DDB entre ~90 e 120 dias): consultar na Quali depois do aceite e antes do lin… | 04, 05, 06, 07, 11 |
| B129 | - ⛔⛔ **NUNCA mandar o cliente ligar no 135** (o INSS não faz desbloqueio por lá) → print guiado + profis… — exceção de 24/12: bloqueio por TBM, só para perguntar o prazo (arquivo 07) | 07, 10 |
| B130 | - **C6 pago** → /22N (só ela) e o robô segue o pós-venda; anuência feita (print "ativo" no… | 05, 07, 08 |
| B131 | - **Multicorban à mão:** antes de consultar, clicar "Inss" (nunca deixar em flash — flash … | 00 |
| B133 | - **Qual número é o CPF:** vale o CPF que o bot guardou. Número junto com "PIX", "chave", … | 02 |
| B134 | - **Sem CPF, mas aceitou/respondeu a simulação** → procurar o CPF pelo telefone (New Corba… | 02, 04 |
| B135 | - **Não é do INSS** (CLT, servidor, autônomo, "não sou aposentado", sem benefício ativo) →… | 03 |
| B136 | - **Extrato:** conferir **de qual benefício** ele é e a data. Quem tem dois benefícios: o … | 11 |
| B137 | - **Flash:** margem numa consulta e sem margem em outra → conferir na flash antes de respo… | 03, 11 |
| B138 | - **Sem margem** → nunca oferecer portabilidade nem refinanciamento; quem pede portabilida… | 03, 13 |
| B139 | - **Tags:** nunca tirar tag antiga, só pôr a nova. Nenhuma conversa fechada sem tag. **Rep… | 02, 03 |
| B140 | - **Cliente que só manda áudio** → pedir para escrever por texto, sem usar a palavra "áudi… | 00 |
| B141 | - **Tabela nova / bloqueada** (cadeado no New Corban) → sempre perguntar à Stefany antes d… | 05 |
| B142 | - **"O link não deu certo"** → ⛔ nunca digitar proposta nova. Conferir no banco se a propo… | 06 |
| B143 | - **"O contrato está de R$ 24 mil"** (proposta de R$ 10 mil) → é o **valor total a pagar**… | 04 |
| B144 | - **Pergunta se tem que pagar algo para liberar** → não paga nada + alerta de golpe (/golp… | 00 |
| B145 | - **Respondeu "3" (não desejo)** → nunca digitar; perguntar o motivo (valor, parcela, segu… | 04 |
| B146 | - **Não lembra de ter pedido nada / clicou "Encerrar agora"** → nenhum empréstimo foi feit… | 04 |
| B147 | - **Assinou** → ⛔ nunca responder só "agora é aguardar": sempre dizer o próximo passo dele… | 05, 06, 07 |
| B148 | - **Pós-pagamento:** pago → só a /22N; "já caiu?" respondido com "obrigado", "graças a Deu… | 08 |
| B149 | - **Daycoval:** status sempre em Minhas Propostas (nunca chutar); "Integrada" → só a /22N,… | 05, 08 |
| B150 | - **Antes de agir numa resposta curta da Stefany que contradiz o sistema** → confirmar de … | 00 |
| B151 | - **Tag do pago e do sem margem:** pago com sobra de margem → 01 D + 01 J; pago sem sobra … | 03, 08 |
| B152 | - **Assinatura pelo celular, qualquer celular:** pode ser o do filho, neto ou de alguém de… | 06 |
| B153 | - **Margem que sobrou (pós-venda):** margem da consulta (Multicorban/ficha) − parcela do c… | 08 |
| B154 | - **Antes de enviar:** conferir o texto (nunca "undefined" no lugar do link/valor) e o val… | 00 |
| B155 | - **Quem já fechou volta pedindo mais** → o teto é a margem TOTAL; mandar só a simulação d… | 00 |
| B156 | - **Cliente 01 D diz que o dinheiro não caiu** → "vamos consultar no banco e solicitar o r… | 08 |
| B157 | - **Daycoval fora do ar à noite** (invalidez 40–52) → primeiro a regra 15 (outro banco da … | 05 |
| B158 | - **Cliente com dificuldade para assinar** (já ajudou com passo a passo e print) → anexar … | 00 |
| B159 | - **Proposta já digitada e nunca enviada (mesmo CPF)** → pode mandar simulação + link sem … | 02, 05, 06 |
| B160 | - **"✅ Proposta aprovada! … acessar o link"** é o texto do nosso link, não aprovação do ba… | 06 |
| B161 | - **Ordem que deu erro no meio** → ⛔ não reenviar inteira (sai repetido): ver na conversa … | 00 |
| B162 | - **C6 sem margem real** (Autorizador → detalhe → "Valor da margem disponível: 0,00", só c… | 03, 05 |
| B163 | - Conflito anotado: 15/11 mandava tirar a 01 A no acabamento; 19/11 decidiu **não tirar ta… | 00 |
| B164 | - **Cliente que já fechou (01 D, pago ou na esteira) volta a escrever** → nunca pedir CPF,… | 07, 08 |
| B165 | - **C6 com 2 propostas abertas no mesmo CPF → a 3ª é REPROVADA em 1 minuto**, sem motivo (… | 02, 05 |
| B166 | - **Antes de responder quem volta depois de simulação/link/negociação** → ler o histórico … | 04, 06 |
| B167 | - **Vários benefícios:** só benefício ATIVO conta; mesmo número em mais de uma linha → o m… | 11 |
| B168 | - **Horário combinado** (quando ele insistir de novo em deixar para depois): firmar o horá… | 12 |
| B169 | - **Nome:** nunca o nome de outro cliente na simulação — conferir que o nome da ficha é o … | 01, 04, 05 |
| B170 | - **Esteira sem pular etapa:** assinatura → desbloqueio → averbação → **anuência** → pós-a… | 07 |
| B171 | - **Videochamada do banco** (link nuvidio) → mandar com o passo a passo (permitir câmera e… | 05, 07, 10 |
| B172 | - **Pago e recebeu** → antes da /W40, ver no Multicorban se sobrou margem; sobrou → oferec… | 08 |
| B173 | - **Bot não é gente:** "[Rômulo Lima👤] Estou analisando…", "logo você será atendido por um… | 00 |
| B174 | - **Antes de mandar a quem foi mexido há pouco** → reler as últimas mensagens: outra pesso… | 01 |
| B175 | - **Tabela:** sem pedido do cliente ou da Stefany, nunca tabela com carência ("90 DIAS", "… | 04, 05, 07 |
| B176 | - **Endereço errado na proposta** → explicar que entrou automático porque ainda não tínham… | 05 |
| B177 | - **Desbloqueio pelo WhatsApp Web** (sem resposta rápida) → texto à mão: linha pessoal + 1… | 07, 10 |
| B178 | - **Todo envio só vale depois de ver no chat DO CLIENTE que a mensagem está lá.** Antes de… | 00 |
| B179 | - **Banco é o da régua:** só muda com motivo real (Não Perturbe, recusa do banco, valor, o… | 05 |
| B180 | - **Nome:** nome real da consulta ("Seu Genivaldo", "Dona Marcia"). Sem CPF, o nome do Wha… | 02 |
| B181 | - **Antes de pedir CPF:** olhar Variáveis (campo CPF) → notas → todas as sessões → Propost… | 02 |
| B182 | - **Multicorban não localiza** → consultar como CPF **e** como matrícula, e conferir o Ful… | 00 |
| B183 | - **Conversa vazia** (só o card do anúncio, o bot não respondeu) → Executar flow → "Início… | 02 |
| B184 | - **Pediu para cancelar** ("3 - Cancelar" no /132) → **/n13**, nunca texto livre dizendo q… | 05, 12 |
| B185 | - **Telefone da proposta = o WhatsApp do atendimento**, nunca o do cadastro do Multicorban… | 05 |
| B186 | - **Link do C6 não saiu** → antes de trocar de banco, abrir a esteira (Autorizador → Aprov… | 05, 06 |
| B187 | - **Pede para resolver algo no banco dele** (contrato, conta, desbloqueio no app do banco)… | 05 |
| B188 | - **Status real antes de falar com o cliente:** C6 → Autorizador (Esteira → Aprovação/Cons… | 00 |
| B189 | - **REPROVADA — o motivo decide:** "Margem insuficiente" → não refazer em lugar nenhum: re… | 05 |
| B190 | - **Averbadora do C6 só roda a partir das 07:00:** quem assina de madrugada não é averbado… | 03, 05, 07 |
| B191 | - **Texto pelo WhatsApp Web:** quebra de linha = Shift+Enter (Enter envia); os emojis 1️⃣ … | 10 |
| B192 | - **Sistema de consulta fora do ar ou deslogado** → consultar no FullConsig ou na Consulta… | 10 |
| B193 | - **Ficha do Multicorban:** conferir que o nome e o CPF da ficha são do cliente atendido (… | 05 |
| B194 | - **Antes de simular, procurar a ÚLTIMA escolha de valor** lendo a conversa de trás para f… | 04 |
| B195 | - **"Em que conta vai cair?" / "não pediram minha conta, é golpe?"** → desconfiança não é … | 04, 05 |
| B196 | - **Data de pagamento (só para APROVADO e com DDB de menos de 91 dias):** DDB + 91 dias co… | 07 |
| B197 | - **Cliente diz que finalizou** → conferir o status antes (nunca cobrar quem já concluiu).… | 06 |
| B198 | - **Nova condição** (proposta refeita: outro valor, banco ou conta) → a mensagem com os va… | 00 |
| B199 | - **Conta, complemento da ordem da seção 6** (extrato > flash > a que o cliente informou >… | 05 |
| B200 | - **Risada, ironia ou deboche = desconfiança, não piada:** responder na hora, acolhendo, s… | 04 |
| B201 | - **Juros:** taxa de 1,85% ao mês; nunca prometer taxa menor nem citar taxa de outro produ… | 01, 04 |
| B202 | - **Mensagem padrão (resposta rápida) não se reescreve;** o tempero vai numa mensagem livr… | 00 |
| B203 | - **Cliente que cancelou a formalização e pede de novo** → refazer no mesmo valor que ele … | 05 |
| B204 | - **O cliente pode aparecer com outro nome no Botmaker** (quem fala é um parente: "Sofia" … | 00 |
| B205 | - **Resposta rápida se escolhe pela etapa e se confere pelo CONTEÚDO:** antes de mandar, l… | 00 |
| B206 | - **Consulta por CPF com várias linhas** → ler TODAS; cada benefício ATIVO de espécie aten… | 02, 11 |
| B207 | - **Quem mandou a última mensagem:** na lista do Botmaker, ✔/✔✔ = nossa (áudio, imagem e a… | 00 |
| B208 | - **Cliente com duas propostas aprovadas** → não se comenta com ele; a equipe resolve (ERR… | 00 |
| B209 | - **Documento do cliente:** mandou frente e verso → linha + /n02; mandou só um lado → pedi… | 06 |
| B210 | - **Margem que aparece como R$ 648,40 ou R$ 531,30** (salário mínimo antigo/erro do sistem… | 11 |
| B211 | - **Mesmo número manda o CPF de OUTRA pessoa** (ex.: já tinha proposta da esposa e manda o… | 02 |
| B212 | - **Não sabe responder** → "Entendi, [Nome]! Vou verificar agora as condições certinhas e … | 00 |
| B213 | - **Parente que simula** (extrato ou CPF de outra pessoa) é normal: atender pelo CPF/extra… | 02, 04 |
| B214 | - ⛔ Nunca dizer ao cliente que ele está falando com robô ou que "não é humano" (guias/00-R… | 01 |
| B216 | - Os números de teste (31 98944-6187, 31 99764-0836, 31 97139-5811 — Rômulo/Stefany testan… | 02 |
| B217 | - Continua valendo: número de teste nunca gasta consulta flash.… | 02, 11 |
| B218 | - Os chats PESSOAIS do Rômulo (assunto que não é empréstimo) continuam sem mexer.… | 02 |
| B220 | - Não mandar modelo/template para ninguém no Zap Responder, nem com a janela de 24 h fecha… | 09 |
| B221 | - **Única exceção (Stefany 28/11 20:08):** a nuvem usa o modelo `acompanhamento_liberacao_… | 09 |
| B223 | - Toda resposta tem que parecer de gente: curta, simples, carinhosa, sem termo técnico. O … | 01 |
| B224 | - Adaptar ao cliente (idade, cidade/UF, jeito que ele escreve), nunca o contrário. Objetiv… | 01 |
| B225 | - Sempre dar retorno do que está acontecendo; nunca deixar no silêncio. Não sabe agora → "… | 01, 12 |
| B226 | - 13.03: o robô e a nuvem já mandam esse aviso na hora para tudo que vira 'precisa de gent… | 01, 09, 10 |
| B227 | - Cliente que voltou numa conversa nova do Zap: a nuvem cumprimenta e o robô reenvia o lin… | 01, 06, 09 |
| B228 | - ⭐ **Aba fixa "Tarefas agendadas - Claude" (claude.ai, tarefa Ronda imediata).** O script… | 01, 10 |
| B230 | - ⛔ Nunca navegar, recarregar ou fechar uma aba fixa da Stefany (Botmaker [VIGIA]/[ATENDIM… | 10, 06, 09 |
| B231 | - A ronda trabalha na **sua própria aba** (regra 0) e fecha só ela no fim.… | 10 |
| B232 | - **Trava:** SUBSTITUÍDA pela regra 30 (até 3 agentes, dono por cliente).… | 10, 01 |
| B233 | - **Login** (Stefany 27/11 21:18): senha salva **nunca está vazia** — o JavaScript lê vazi… | 10 |
| B234 | - **Pedido parado por recusa do banco** (Stefany 27/11 20:50, "nunca repita isso"): "Fora … | 10, 05 |
| B236 | 1. **Antes de escrever para QUALQUER cliente:** `await F.dinsCtx(h)` e ler as **primeiras … | 01 |
| B237 | 2. **Pedido em `erro` com "12.70: JÁ TEM PROPOSTA NOSSA" ou "11.28 / JÁ FEZ" NÃO é para de… | 06, 10 |
| B238 | 3. **Antes de refazer ou trocar de banco:** `await F.dinsJaFez(cpf)` (150 dias).… | 05 |
| B239 | 4. **Pedido em `digitando` há mais de 5 min:** conferir com `F.dinsJaFez(cpf)` se a propos… | 05 |
| B240 | 5. **Bot do Botmaker:** `F.dinsBmEnviar` silencia o bot. Se o cliente receber "Bem-vindo d… | 00 |
| B241 | 6. **Um dono por cliente.** Se `dinsBmEnviar` recusar com "12.60" → parar, não reescrever … | 01 |
| B242 | 7. **Comprovante de residência não precisa.** É só confirmar no link e fazer a selfie. End… | 00 |
| B243 | 8. **Daycoval:** aba deslogada → clique REAL em ENTRAR e acessar (sem chamar a Stefany). ⭐… | 05, 10 |
| B244 | 9. **Zap → documento para o C6:** caminho em `PADRAO-27-11-MANHA-BOT-SILENCIADO-ABAS-PDF-D… | 05, 06, 09 |
| B245 | 10. **Cuidar do computador:** máquina fraca. Uma aba só por ronda, fechada no fim; foto de… | 10 |
| B246 | 11. **Chrome reabriu sem as abas fixas do Botmaker** → avisar a Stefany "robô sem as três … | 10 |
| B248 | 12. **O que olhar:** (a) `chat_conversations` list tab `all` (todas as páginas): conversa … | 09 |
| B249 | 13. **Como atender no Zap:** ler com `chat_messages` list; áudio no campo `transcription`;… | 09 |
| B250 | 14. **"Não encontrei benefício" só depois de conferir o FullConsig logado.** Multicorban d… | 09, 10 |
| B251 | 15. ⛔ **REVOGADO:** pedir "foto do cartão do benefício" ou "número do benefício". Não acho… | 09, 03, 04 |
| B252 | 16. **Ao citar cliente para a Stefany:** sempre **nome + telefone (55 + DDD + número) + pl… | 09 |
| B253 | 17. **Banco reprovou → refazer direto no próximo banco**, sem perguntar à Stefany; avisar … | 09, 05 |
| B254 | 18. **Clientes leigos:** linguagem simples, frases curtas.… | 09, 01 |
| B255 | 19. **Desistiu e pediu cancelamento:** não insistir; proposta não assinada cancela sozinha… | 09, 05, 12 |
| B256 | 20. **Prazo depois de APROVADO:** conferir o DDB. Menos de 91 dias → regra do INSS + a dat… | 09, 04, 07 |
| B257 | 21. **Terminou o bot do Botmaker sem CPF** e ficou em "aguarde um atendente" → pedir o CPF… | 09, 02 |
| B258 | **Robô em 29/11 14:45: 13.61 (13.52 atalho nunca sai como texto · 13.53–13.56 chama o agen… | 09, 01 |
| B260 | > "Tem que ser um dos melhores vendedores do mundo… Nosso cliente é muito carente, com mui… | 01 |
| B261 | 1. **Segurança primeiro:** não paga nada antes; nada é concluído sem a confirmação dele; e… | 01 |
| B262 | 2. **Entender antes de responder:** qual é a dúvida de verdade? Não está claro → perguntar… | 01 |
| B263 | 3. **Trazer a solução dele:** parcela menor, outro valor, outra conta, ajuda por print.… | 01 |
| B264 | 4. **Benefício de fechar agora, sempre honesto:** ⭐ **a liberação sai em até 60 minutos de… | 01 |
| B265 | 5. **Terminar SEMPRE com uma pergunta ou um passo fácil.** ⛔ Nunca "qualquer coisa me cham… | 01 |
| B266 | 6. **"Vou pensar / depois" NÃO é fim:** acolher, descobrir o motivo, dar o caminho (`RONDA… | 01, 04 |
| B267 | 7. ⛔ Sem mentira e sem pressão falsa.… | 01 |
| B268 | ⛔⛔ **PRAZO — ANTES da aprovação:** "assim que você concluir a assinatura pelo celular, a l… | 01, 04 |
| B270 | - COMPLETA (seção 5) quando o chamado mostrar `FISCALIZACAO_COMPLETA` (seg–sex 10h, 14h, 1… | 10 |
| B272 | 1. `list_connected_browsers` → SÓ o Chrome 029ef019 (nunca afa7a10c nem 436ebe2e). Abrir a… | 10 |
| B273 | 2. Trava (ver acima). Senão `localStorage.dins_ronda_lock = Date.now()`.… | 10 |
| B274 | 3. Javascript com vários `await`: `(async()=>{… window.__o=…})()`, devolver 'ok' e ler `wi… | 10, 12 |
| B275 | 4. **Saída:** medição `const L=JSON.parse(localStorage.dins_ronda_log//'[]');L.push({t:Dat… | 10 |
| B277 | **a) Cliente esperando:** `F.dinsUrgente()` + quem escreveu no Botmaker nos últimos 20 min… | 00 |
| B278 | - Cliente respondeu ao link com **outra conta** → redigitar com a conta dele (`contaFix = … | 05, 06 |
| B279 | - **Portabilidade de saída** → a Dinseguro é correspondente; é entre os bancos; ajudar a a… | 13 |
| B280 | - **Cópia do contrato** → baixar na tela da assinatura; 2ª via no banco.… | 00 |
| B281 | **b) Ordens paradas ou em erro:** ``` const O=F.dinsAutoVer('x'),ag=Date.now(); Object.ent… | 10 |
| B282 | - Parada há mais de **15 min** → resolver agora (refazer, trocar de banco, pedir o dado). … | 05 |
| B283 | - **"gravada, mas o link não apareceu" (C6)** → conferir login do C6; sem link em 10 min →… | 05, 06 |
| B284 | - **Link pronto e não enviado** → `F.dinsAutoMudar(h,{estado:'link',api879Falhou:0,api879P… | 06 |
| B285 | - **"Sem margem" suspeito:** menos de 90 dias de DDB e margem zerada → salário mínimo (R$ … | 03 |
| B286 | - **FullConsig deslogado** → clique REAL em Login na aba fixa (exceção permitida: só o cli… | 10 |
| B287 | - **Resposta final negativa = desfecho pelo robô:** `F.dinsAutoMudar(h,{estado:'desfecho',… | 03 |
| B288 | **c) LISTA QUENTE — quem assinou e não recebeu:** `F.dinsListaQuente()` + `F.dinsEsteiraDc… | 06, 07, 08 |
| B289 | - AVERBE JA e ANUÊNCIA seguem os tempos da tabela acima (28/11 18:09). Os outros status: n… | 05, 06, 07 |
| B290 | **d) Só com a), b) e c) vazios:** o que venceu em `claude/ESTADO-CLIENTES.md`.… | 00 |
| B291 | **Congestionado** (mais de 5 esperando): não parar até zerar.… | 10 |
| B293 | - Todas as conversas com a janela aberta cruzadas com o caderno: sem resposta, mensagem er… | 10, 04, 05 |
| B295 | - Imagem/print/arquivo/áudio do cliente conta como cliente esperando.… | 01, 05 |
| B296 | - ⛔ Nunca link para quem já assinou (`F.dinsJaAssinou(h)`); não escrever "link" para quem … | 01, 06 |
| B297 | - ⛔ Anuência só depois de averbado.… | 01, 07 |
| B298 | - ⛔ **Valor:** o máximo só para quem nunca mexeu em valor; quem escolheu (clicou, digitou … | 01, 04, 05 |
| B299 | - ⛔ **Conta:** extrato > consulta flash > conta que o cliente informou > aleatória (Caixa … | 01, 05, 11 |
| B300 | - ⛔ Cartão RMC/RCC nunca. Vídeo chamada só com ok da Stefany. Nunca pedir código. Nunca ca… | 01, 04, 05, 10 |
| B301 | - ⛔ Travas do robô (reescrever, nunca contornar): "SMS"; CPF de quem já mandou; "link" sem… | 01, 02, 06, 07, 10 |
| B302 | - ⛔ Desistiu / sem interesse / sem margem: agradecer uma vez. LOAS: não reabrir.… | 01, 03, 12 |
| B303 | - Mandar: `await F.dinsCtx(h)` e `F.dinsBmEnviar(h, texto, true)`.… | 01 |
| B304 | - **Primeira entrega do link sempre pelo robô:** `F.dinsAutoMudar(h,{estado:'link',api879F… | 01, 06 |
| B305 | - Refazer pelo robô: `F.dinsAutoMudar(h,{estado:'nova',bancoStefany:<banco>,banco:'',propo… | 01, 05, 06 |
| B306 | - Login: foto + clique REAL em Entrar. Nunca digitar senha, nunca reCAPTCHA.… | 01, 05, 10 |
| B307 | - Roteiros delicados: `claude/RONDA-ROTEIROS-CASOS-DELICADOS.md`.… | 01, 10 |
| B308 | - ⛔ Não criar tarefa agendada nova.… | 01, 10 |
| B309 | - ⛔ **Uma mensagem por vez.**… | 01 |
| B310 | **14.08 (30/11 14:19 — Susana Cordova, Zap: pedido de CPF saiu 3x no mesmo minuto):** caus… | 01, 02, 09 |
| B311 | **14.09 + TROCA DE BANCO SEM CONSULTA NOVA (Stefany 30/11 14:28, cliente [telefone removido]):** … | 01, 05 |
| B312 | **ABA FIXA DO WHATSAPP WEB (Stefany 30/11 14:54):** a aba do WhatsApp Web (WhatsApp Busine… | 01, 10 |
| B313 | 53. ⛔ **LINK DO C6: CONFERIR O VALOR ANTES DE REENVIAR + CANCELAR AS ANTERIORES (Stefany 3… | 04, 05, 06, 09 |
| B314 | 54. ⭐ **FUNIL E ETIQUETA ORIENTAM O ROBÔ NO ZAP (Stefany 30/11 16:42, caso Vanda [número removido]… | 02, 06, 09 |
| B315 | 55. ⛔⛔ **NUNCA DIZER "ESTÁ TUDO CERTO / JÁ ESTÁ EM ANÁLISE" SEM OLHAR O BANCO — DOCUMENTO … | 01, 05, 06 |
| B316 | 56. ⛔ **RESPOSTA RÁPIDA DO ZAP COM VÍDEO: ARQUIVO LEVE (Stefany 30/11 16:56–17:06, caso Va… | 03, 09 |
| B317 | 57. **ABAS RECARREGANDO EM LAÇO (Stefany 30/11 16:58):** a aba do Zap recarregava a cada ~… | 10 |
| B318 | 58. ⭐ **CONTA ALEATÓRIA → PEDIR A CONTA DEPOIS DO DESBLOQUEIO (Stefany 30/11 17:08, caso V… | 05, 07, 09 |
| B319 | 59. **"O BANCO VAI RETER ALGUM VALOR?" (Stefany 30/11 17:10, caso cliente [telefone removido] Zap)… | 04, 05, 09 |
| B320 | 60. **BANCOS ACEITOS PARA RECEBER (Stefany 30/11 17:12, caso Vanda que pediu PicPay):** cl… | 05 |
| B321 | 61. ⛔ **C6 + CONTA ALEATÓRIA DA CAIXA = AGÊNCIA 0001 (Stefany 30/11 17:36):** no C6, a con… | 05 |
| B322 | 62. ⭐ **TODA MUDANÇA É TESTADA (Stefany 30/11 17:38–17:43, "gostei disso"):** depois de mu… | 10 |
| B323 | 63. ⭐ **REPROVADA DEPOIS DA ANÁLISE → PRÓXIMO BANCO (Stefany 30/11 17:46, caso Vanda 55679… | 05, 06, 09 |
| B324 | 64. ⭐ **ANUÊNCIA/DESBLOQUEIO: STATUS VISTO NO BANCO = MANDA NA HORA (Stefany 30/11 17:50, … | 05, 07 |
| B325 | 65. ⭐⭐ **DAYCOVAL / QUERO MAIS: RENDA SEMPRE R$ 50.000,00 (Stefany 30/11 17:59–18:00, caso… | 05, 09 |
| B326 | 66. ⭐ **ANUÊNCIA: "EMPRÉSTIMO NÃO ENCONTRADO" NO MEU INSS (Stefany 30/11 18:03, caso Vanda… | 07, 09 |
| B327 | 67. ⛔ **PROPOSTA FEITA À MÃO → ATUALIZA O PEDIDO DO ROBÔ NA HORA (30/11 18:10, caso Vanda … | 05, 09, 11, 12 |
| B328 | 68. ⭐ **ZAP: CPF MANDADO PELO CLIENTE SEMPRE SEGUE (robô 14.23, caso cliente [telefone removido])… | 02, 09 |
| B329 | 69. ⭐ **VALOR MUDOU → FALA TAMBÉM DA PARCELA (Stefany 30/11 18:13, caso cliente [telefone removido]… | 04, 09 |
| B330 | 70. ⛔⛔ **FASE FINAL (DESBLOQUEIO / ANUÊNCIA) É COM O AGENTE — ROBÔ SÓ CHAMA (robô 14.24, S… | 07, 09, 11 |
| B331 | 71. ⛔⛔ **DAYCOVAL: ANTES DE COBRAR OU EXPLICAR, O AGENTE CONSULTA A PROPOSTA NO PORTAL (St… | 05 |
| B332 | 72. ⭐ **PDF DA CONVERSA DO ZAP SAI SOZINHO NA ASSINATURA (robô 14.25, caso Vanda):** o rob… | 06, 08, 09 |
| B333 | 73. ⭐ **DAYCOVAL: O ROBÔ SABE SE O CLIENTE FORMALIZOU (robôs 14.26/14.27, teste André 8340… | 05 |
| B334 | 74. ⭐ **FOLLOW-UP DO LINK NO ZAP (robô 14.28, caso cliente [telefone removido] Qualibank):** o t… | 05, 06, 09 |
| B335 | 75. ⭐ **CHAMADAS DO ROBÔ (robôs 14.30/14.31, Stefany 30/11 19:20):** com 1 agente trabalha… | 10 |
| B336 | 76. ⭐ **MESMO CLIENTE NAS DUAS PLATAFORMAS (robô 14.34, caso [telefone removido] Shelzia/Fernando… | 00 |
| B337 | 77. ⭐ **PDF DA CONVERSA NAS DUAS PLATAFORMAS (robôs 14.29–14.33, Stefany 30/11 19:05–19:19… | 08 |
| B338 | 78. ⭐ **CHAMADOS DO ROBÔ PRIMEIRO + PDF COM O HISTÓRICO TODO (robô 14.38, Stefany 30/11 20… | 08, 10 |
| B339 | 79. ⭐ **SEM BIOMETRIA NO INSS → DESBLOQUEIO COM LOGIN DO BANCO (Stefany 30/11 20:31, caso … | 05, 06, 07, 09, 10 |
| B340 | 80. ⛔⛔ **CHAMADA DO AGENTE QUE NÃO FALHA MAIS CALADA (Stefany 30/11 20:35 "não quero mais … | 02, 05, 09, 10 |
| B341 | 81. ⭐ **RÉGUA DA PORTABILIDADE PELO WHATSAPP WEB (robô 14.44, Stefany 30/11 20:55; caso Is… | 05, 10, 13 |
| B342 | 82. ⛔ **ASSINOU = O ROBÔ PRECISA SABER (robô 14.45, Stefany 30/11 21:00, caso Fernando 559… | 05, 06, 09 |
| B343 | 83. ⛔⛔ **MALDADE COM DOCUMENTO: CONFERIR A DATA DO EXTRATO (Stefany 30/11 21:09, caso Clau… | 06, 09, 11 |
| B344 | 84. ⭐ **SIMULAÇÃO DE REFIN NO C6 = ROBÔ (robô 14.51, ~35 s, Stefany 30/11 21:30 "em breve … | 04, 05, 13 |
| B345 | 85. ⭐ **DAYCOVAL: ASSINOU DEPOIS DAS 18H → LIBERAÇÃO NO DIA SEGUINTE (Stefany 30/11 22:03,… | 05, 06, 07, 09 |
| B346 | 86. ⛔ **LEAD QUE PAROU NO MENU DO BOT NUNCA FICA SEM NINGUÉM (robô 14.54, Stefany 30/11 22… | 02 |
| B347 | 87. 📌 **PENDENTE 01/12 — cliente [telefone removido] (C6 [número removido], R$ 6.03… | 05 |
| B348 | 88. ⛔⛔ **"ESPERANDO O CLIENTE" SÓ SE A ÚLTIMA MENSAGEM É NOSSA (robô 14.55, Stefany 30/11 … | 10, 12 |
| B349 | 89. ⭐ **"COMPUTADOR LIGADO" = ABRIR AS 12 ABAS DE UMA VEZ (Stefany 01/12 07:29–07:31):** l… | 03, 10 |
| B350 | 90. ⭐⭐ **O ATENDENTE AGORA É A MONARA SOUZA (Stefany 01/12 07:47–07:58):** em todo atendim… | 01, 03 |
| B351 | 91. ⛔⛔ **QUALIBANK ASSINOU → CONFERIR NO QUALI E PEDIR O DOCUMENTO NA HORA (Stefany 01/12 … | 05, 06 |
| B352 | 92. ⛔⛔ **FACTA "215 – AGUARDA AVERBAÇÃO" COM "BENEFÍCIO BLOQUEADO" = FALTA O DESBLOQUEIO, … | 05, 07 |
| B353 | 93. ⛔⛔ **MENSAGEM DUPLICADA É ERRO GRAVE + 01 C SEM CPF FECHA (Stefany 01/12 08:44, caso E… | 01, 02, 10 |
| B354 | 94. ⛔⛔ **DOCUMENTO NO PLÁSTICO / ILEGÍVEL → PEDIR DE NOVO ANTES DE ANEXAR (Stefany 01/12 0… | 05, 06, 09 |
| B355 | 95. ⭐⭐⭐ **PRIORIDADE DO AGENTE (Stefany 01/12 08:54):** primeiro **quem já está na fase de… | 01 |
| B356 | ## 96. Fase final — documento ilegível derruba a liberação (01/12, Eduardo e Fernando)… | 06, 07 |
| B357 | - ANALISAR o documento NA HORA que chega (frente e verso, fora do plástico, inteiro, nítid… | 06 |
| B358 | - Quali: status "Proposta em Análise - Crivo" + "Baixa qualidade de imagem" + "Análise Doc… | 05 |
| B359 | - Persuasão na fase final: falar que "o banco pediu" e que é o último detalhe para liberar… | 05, 07 |
| B360 | - Quando o cliente mandar: anexar e mandar o e-mail para o banco (Quali) → aprova → passar… | 05, 06, 10 |
| B361 | - Daycoval (Fernando [número removido]): RG reanexado 01/12 09:05 (frente + verso, respondendo NÃO… | 05, 06 |
| B362 | 97. ⛔⛔ **BOT LIGADO DEPOIS DA APRESENTAÇÃO DA MONARA (Stefany 01/12 09:07, caso Eunice… | 01, 03 |
| B363 | 98. ⭐⭐ **FASE FINAL NUNCA FICA SEM DONO (Stefany 01/12 09:33 "quem controla, onde está con… | 05, 07 |
| B364 | 99. ⛔⛔ **CHAT PRINCIPAL NÃO ATROPELA O AGENTE (01/12 09:41, caso Andre [número removido]… | 01, 07, 09, 10 |
| B365 | 100. ⭐ **SENHA DO GOV.BR / CONTA BLOQUEADA / NÃO CONSEGUE ENTRAR NO MEU INSS (Stefany 01/1… | 05, 07, 09, 10 |
| B366 | 101. ⛔⛔ **ANUÊNCIA/DESBLOQUEIO: O PADRÃO SAI SEMPRE, PARA TODOS (Stefany 01/12 10:10 "é um… | 05, 07, 09 |
| B367 | 102. ⛔⛔ **"/ATALHO" ESCRITO PARA O CLIENTE — CAUSA ACHADA E FECHADA (Stefany 01/12 10:42, … | 01, 07 |
| B368 | 103. ⛔ **SEM MARGEM → NÃO PEDIR EXTRATO (Stefany 01/12 10:55, caso Leonice Botmaker 7RFNYV… | 03, 07, 11 |
| B369 | 104. ⛔⛔ **ROBÔ NÃO ENTRA EM QUEM JÁ TEM PROPOSTA (Stefany 01/12 11:05 "robô entrando em qu… | 06 |
| B370 | 105. ⛔⛔ **PÓS-VENDA: /W40 SÓ DEPOIS QUE O CLIENTE CONFIRMA QUE RECEBEU (Stefany 01/12 11:1… | 08, 09 |
| B371 | 106. ⭐ **NÃO CONSEGUE ENTRAR NO GOV.BR → ORDEM DAS SAÍDAS, COM O NUBANK NO FIM (Stefany 01… | 07, 09, 10 |
| B372 | 107. ⭐⭐ **DAYCOVAL — ACOMPANHAMENTO ATÉ O PAGAMENTO (Stefany 01/12 11:42 "está sendo acomp… | 05, 07, 08, 09 |
| B373 | 108. ⛔ **PÓS-VENDA: O AGENTE NÃO ENCERRA, SEGUE O FLUXO (Stefany 01/12 12:01, caso Vanda 5… | 08, 09, 10 |
| B374 | 109. ⛔⛔⛔ **LINK PRONTO TEM QUE SAIR — VÁRIAS CAMADAS (Stefany 01/12 11:47 "inadmissível… o… | 06 |
| B375 | 110. ⭐ **FOTO DA MONARA SÓ JUNTO COM A 1ª MENSAGEM NOSSA (Stefany 01/12 11:47, caso Deise … | 01, 02 |
| B376 | 111. **"NÃO MEXER" NÃO BARRA O PÓS-VENDA (Stefany 01/12 12:35 "corrija o sistema no atendi… | 08, 09, 12 |
| B377 | 112. ⭐⭐ **SOBROU MARGEM → OFERECER O VALOR EXTRA NO PÓS-VENDA (Stefany 01/12 12:43 "o clie… | 04, 06, 08 |
| B378 | 113. ⛔⛔ **NOME ERRADO PELA PONTE — "SHELZIA" NO ZAP DO FERNANDO (01/12, 4 vezes 09:55–12:5… | 01, 09 |
| B379 | 114. ⭐ **PICO (DISPARO) = ATÉ 3 AGENTES JUNTOS (Stefany 01/12 14:32 "sim"):** nuvem versão… | 01, 02, 10 |
| B380 | 115. ⛔⛔⛔ **PORTEIRO + CARIMBO — FIM DA DUPLICAÇÃO (Stefany 01/12 16:13 "erro grave de dupl… | 01 |
| B381 | 116. ⛔ **COMPLEMENTOS DO PORTEIRO (robô 14.82–14.84, Stefany 01/12 16:24–16:34):** (a) car… | 01 |
| B382 | 117. ⛔⛔ **SEM MARGEM / SEM BENEFÍCIO NÃO OCUPA AGENTE (Stefany 01/12 16:46–16:51 "já pedi … | 03, 11 |
| B383 | 118. ⛔⛔ **CPF: NUNCA PEDIR O QUE A GENTE JÁ TEM (Stefany 01/12 17:14–17:27, casos Macionil… | 02, 03, 04, 09 |
| B384 | 119. ⭐ **EXTRATO SÓ SEGURA DEPOIS DA CONSULTA (Stefany 01/12 17:28, caso Tânia XIOT0P Botm… | 02, 11 |
| B385 | 120. ⭐ **ROBÔ FAZ O PADRÃO, AGENTE SÓ O QUE FOGE DO PADRÃO (Stefany 01/12 17:14–17:27 "o r… | 04, 05 |
| B386 | 121. ⛔⛔ **MULTICORBAN FECHADO = NINGUÉM É DIGITADO (Stefany 01/12 17:48–17:51 "mais de 2 h… | 05, 10 |
| B387 | 122. ⛔ **PEDIDO DO ZAP SEMPRE COM A MARCA DO ZAP (robô 14.96, 01/12 17:45, Marcio [número removido]… | 04, 05, 09 |
| B388 | 123. **"NÃO RECONHEÇO" (botão do disparo) = ATENDIMENTO NORMAL (Stefany 01/12 17:44):** se… | 02 |
| B389 | 124. ⛔⛔ **O ROBÔ SABE O QUE É DELE: ÁUDIO/ARQUIVO → AGENTE NA HORA (Stefany 01/12 17:59, c… | 06, 09 |
| B390 | 125. ⭐ **CARD DO FUNIL TEM QUE ANDAR (Stefany 01/12 18:00 "não vi a movimentação do card… … | 09 |
| B391 | 126. ⛔⛔ **AGENTE NO ZAP MANDA TEXTO PELO ROBÔ, NÃO PELO CONECTOR (robô 15.05, Stefany 01/1… | 09 |
| B392 | 127. ⭐ **NUVEM: BOTÃO DO DISPARO NÃO CHAMA AGENTE (nuvem [número removido], 01/12 18:08):** o cliqu… | 02, 09 |
| B393 | 128. ⭐ **ZAP: SEM MARGEM ENVIADO TERMINA NO PEDIDO (robô 15.03):** pedido do Zap com retor… | 03, 09 |
| B394 | 129. ⭐ **PLACAR DO DIA (robô 15.06):** `F.dinsPlacar()` mostra os pedidos do dia: robô soz… | 10 |
| B395 | 130. 📌 **PENDENTE (item 8):** a intenção `fechar_loas_sem` do Botmaker fecha a conversa ma… | 00 |
| B396 | 131. **Zap sem margem é do robô do começo ao fim (15.07, 01/12 18:22):** pedido do Zap em … | 03, 09 |
| B397 | 132. ⛔⛔ **NOTA INTERNA NO ZAP — QUEM ESTÁ ATENDENDO (Stefany 01/12 18:47–18:53, casos Jeov… | 01, 09 |
| B398 | 133. **Daycoval deslogado (robô 15.11):** o robô só clica em ENTRAR se a senha estiver pre… | 05, 10 |
| B399 | 134. **Tabelas novas do Quali (01/12 18:40):** liberadas no New Corban 644 (Novo Sem Segur… | 05 |
| B400 | 135. **Já tem proposta aguardando assinatura = NUNCA oferecer de novo (Stefany 01/12 19:26… | 06, 09 |
| B401 | 136. **CPF válido não localizado = 07 e fecha (Stefany 01/12 19:28, cliente [telefone removido]… | 02, 03, 09 |
| B402 | 137. **Link enviado = programação na nota (Stefany 01/12 19:26):** quem mandou o link (rob… | 06 |
| B403 | 138. ⛔⛔ **SEM MARGEM DO ZAP FECHA EM ~1 MIN E NÃO SE REPETE (Stefany 01/12 19:34 "estou pe… | 03, 09 |
| B404 | 139. ⭐⭐ **COMBINOU COM O CLIENTE = FICA PROGRAMADO NO ROBÔ (Stefany 01/12 19:40, Rogaciano… | 04, 05, 06, 09, 12 |
| B405 | 140. ⛔⛔ **FORA DO PÚBLICO = 07 E FECHA, SEM PERGUNTAR (Stefany 01/12 19:56–19:57 "o robô t… | 03, 09 |
| B406 | 141. ⭐⭐ **TRIAGEM PELO FULLCONSIG, MULTICORBAN SÓ NA DIGITAÇÃO (Stefany 01/12 20:40 "sim")… | 05, 10 |
| B407 | 142. ⭐ **FULLCONSIG RÁPIDO E SEM TRAVAR (robôs 15.25/15.26, Stefany 01/12 20:51 "tem que t… | 10 |
| B408 | 143. ⛔⛔ **ZAP: NINGUÉM FICA SÓ COM O "JÁ ESTOU VENDO" (robô 15.31, Stefany 01/12 21:18 "o … | 09 |
| B409 | 144. 🌙 **DAYCOVAL FECHA À NOITE (Stefany 01/12 21:21 "tem dia que encerra 9, dia que encer… | 05 |
| B410 | 145. ⛔⛔ **NUNCA DUAS RESPOSTAS NOSSAS SEGUIDAS — PORTEIRO DO ZAP (robô 15.44, Stefany 01/1… | 01, 04, 09 |
| B411 | 146. ⛔⛔ **"JÁ ESTOU CONSULTANDO" = CRIAR O PEDIDO NA MESMA HORA (Stefany 01/12 21:44 "olha… | 02, 04 |
| B412 | 147. ⛔⛔ **LER A NOTA E O PEDIDO ANTES DE PERGUNTAR (Stefany 01/12 22:08 "que tipo de pergu… | 01, 03, 05, 06, 09 |
| B413 | 148. ⭐ **CARD + ETIQUETA + NOTA PARA TODOS (Stefany 01/12 21:37 e 22:03 "sempre… não está … | 09 |
| B414 | 149. ⭐⭐ **DIGITAÇÃO DIRETO PELO FULLCONSIG × MULTICORBAN (decisão da Stefany 01/12 22:36, … | 05, 10 |
| B415 | 150. ⛔⛔ **NOTA INTERNA NÃO É MENSAGEM NOSSA (robô 15.52, 01/12 22:42, José Raimundo 556299… | 01, 09 |
| B416 | 151. ⛔⛔ **FORA DO PÚBLICO QUE VOLTA A ESCREVER = SEM RESPOSTA AUTOMÁTICA (robôs 15.53/15.5… | 03, 09 |
| B417 | 152. ⛔⛔ **ROBÔ NÃO ENTRA EM ATENDIMENTO DE AGENTE (robô 15.55, Stefany 01/12 22:48 "robô e… | 09 |
| B418 | 153. ⛔⛔ **CLIENTE ESPERANDO COM CPF JÁ MANDADO = CONSULTA NA HORA (robô 15.56, Stefany 01/… | 02, 09 |
| B419 | 154. ⛔⛔ **NOTA "LINK ENVIADO" SÓ COM O LINK NA CONVERSA (robô 15.57, Stefany 01/12 22:55 "… | 05, 06, 09 |
| B420 | 155. ⛔ **ATUALIZAÇÃO DO ROBÔ NÃO PODE CORTAR ENVIO (robô 15.57, 01/12 22:53–23:00):** vári… | 00 |
| B421 | 156. ⭐⭐ **NOTA + CARD + ETIQUETA: ROBÔ E AGENTE, SEMPRE (Stefany 01/12 22:50 "robô e agent… | 09 |
| B422 | 157. ⛔ **FECHAR QUEM NÃO TEM POSSIBILIDADE DE NEGÓCIO (Stefany 01/12 22:51):** sem margem,… | 00 |
| B423 | 158. ⭐⭐ **FORMATO MELHOR PEDIDO PELA STEFANY (01/12 23:01: "todas as ferramentas que temos… | 09 |
| B424 | 159. ⭐⭐ **FULLCONSIG PELA NUVEM — TESTE APROVADO (01/12 23:23–23:40, Stefany: "vamos tenta… | 07, 09, 10 |
| B425 | 160. ⭐ **NUVEM — FATIA 1 PUBLICADA SÓ NOS NÚMEROS DE TESTE (02/12 00:20) · SEM MODO SOMBRA… | 02, 09 |
| B426 | 161. ⭐⭐ **NUVEM — FATIA 1 LIGADA PARA TODOS OS CLIENTES DO ZAP (Stefany 02/12 00:26 "liga … | 09 |
| B427 | 162. ⭐⭐ **TABELA DA FACTA COM CÓDIGO NOVO — LIBERAR NA HORA, SEM PERGUNTAR (Stefany 02/12 … | 05, 10 |
| B428 | 163. **FULLCONSIG: NUVEM E CHROME DIVIDEM O MESMO USUÁRIO POR ENQUANTO (Stefany 02/12 09:4… | 09, 10 |
| B429 |    ⚠ **Erro do chat principal em 02/12 09:41 (regra 99 de novo):** ao reativar os 4 pedido… | 00 |
| B430 | 164. ⛔⛔ **ROBÔ 15.59 + NUVEM (Stefany 02/12 10:21–10:24 "corrige… isso é urgente"):** (1) … | 09 |
| B431 | 165. ⭐ **FECHOU COM OUTRA EMPRESA = CONTORNO, NÃO DESPEDIDA (Stefany 02/12 10:23: "quem fe… | 04 |
| B432 | 166. ⭐ **REGRA NOVA VAI PARA A NUVEM (Stefany 02/12 10:26: "com essa série de regras na nu… | 09 |
| B433 | 167. ⭐ **PEDIU CARTÃO DE CRÉDITO → MANDA A SIMULAÇÃO DO EMPRÉSTIMO (Stefany 02/12 11:24: "… | 04 |
| B434 | 168. **JANELA DE 24 H FECHA SEM NINGUÉM AVISAR (Stefany 02/12 11:00–11:21, caso Eduardo… | 04, 05, 07, 09 |
| B435 | 169. **ROBÔ 15.60–15.63 (02/12 11:05–11:35, "resolver o sistema para o erro não repetir"):… | 00 |
| B437 | - "facta não tem limite de proposta igual c6; as que não assina cancela automática com o t… | 05, 12 |
| B438 | - FACTA repetida NÃO é problema: não cancelar, não tratar como erro. O cuidado é só mandar… | 05, 06 |
| B439 | - C6 continua com limite (regra 53).… | 05, 12 |
| B440 | - Robô 15.64–15.69 (02/12): valorVigia passa direto (Neivoir); trava anti-repetição no Zap… | 02, 04, 09, 10 |
| B441 | - Desbloqueio (dsg25a/dsg25) só DEPOIS de o cliente assinar (Rosilene 02/12).… | 07 |
| B442 | 171. ⛔⛔ **FACTA NO INVALIDEZ SÓ COM 60 ANOS OU MAIS, OU COM MAIS DE 15 ANOS DE DDB (Stefan… | 03, 05, 07 |
| B443 | 172. ⭐ **NOME DA MÃE QUE NÃO APARECE → "NÃO INFORMADO" (Stefany 02/12 20:14, "quando não t… | 10 |
| B444 | 173. ⭐ **DAYCOVAL "CPF FORA DA POLÍTICA DE CRÉDITO - 04" = QUERO MAIS TAMBÉM NÃO FAZ (Stef… | 02, 05 |
| B445 | 174. ⭐ **CLIENTE QUE NÃO QUER O MÁXIMO → PERGUNTAR QUANTO QUER (Stefany 02/12 20:14, "ele … | 04 |
| B446 | 175. ⭐ **PENSÃO POR MORTE COM FIM DATADO — FACTA "PRAZO DA OPERAÇÃO MAIOR QUE A DATA DE EX… | 03, 04, 05, 11 |
| B447 | 176. ⛔⛔ **MULTICORBAN DESLOGADO TAMBÉM PARA A DIGITAÇÃO (02/12 21:17, caso Valderez … | 05, 10 |
| B448 | 177. ⛔ **ROBÔ 15.70 — RETORNO NEGATIVO BARRADO NÃO CONTA COMO ENVIADO (02/12):** sem marge… | 05, 12 |
| B453 | 182. ⛔⛔ **135 DO INSS: NUNCA sugerir ao cliente (agente, robô e nuvem)** — não faz desbloqueio… — exceção de 24/12: bloqueio por TBM, só para perguntar o prazo (arquivo 07) | 01, 07 |
| B454 | 183. ⛔⛔ **PRAZO: o dinheiro cai em até 60 minutos depois de terminar pelo celular** — nunca "não entra hoje"… | 01, 06 |
| B455 | 184. ⛔⛔ **SEM CPF NÃO EXISTE TETO** — simulação do disparo é por alto; objeção de valor/outro banco → pedir o CPF antes de falar valor… | 01, 04 |
| B456 | 185. ⭐ **LINK DA FACTA NÃO ABRE NO CELULAR** — não invalidez: segunda opção no C6 na hora (PEDIDO À NUVEM: SEGUNDO BANCO C6) + dica Edge/Android; invalidez fica na FACTA… | 05, 06 |
| B457 | 186. ⭐ **COMO ANEXAR DOCUMENTO NO C6 AUTORIZADOR** — passo a passo (Upload de Arquivos, Adicionar, aviso OK, Anexar)… | 05, 06, 10 |
| B458 | 187. ✅ **ANEXAR DOCUMENTO NO C6 SEM PERGUNTAR** — cliente mandou → conferir e anexar na hora; ruim → pedir de novo… | 14 |
| B459 | 188. ⛔⛔ **"NÃO CONSIGO AGORA" COM O LINK NA MÃO** — responder na hora + 2 horários + retorno marcado; nunca calado… | 04, 06, 12 |
| B465 | ⛔⛔ PRIORIDADE 02 — SEMPRE TENTAR O MÁXIMO ANTES DO VALOR PEDIDO (máximo → régua → pedido; a cada pedido, em cada dia)… | 01, 04 |
| B466 | ⭐⭐ PEQUENO AJUSTE NO VALOR (até 2%, mesma parcela e prazo, já aceitou) → avisa e manda o link, sem simular de novo | 01, 05 |
| B467 | ⛔⛔ ASSINOU E APROVOU (benefício com 91+ dias) → parabéns + desbloqueio padrão (linha + dsg25a + dsg25) NA HORA, sem esperar o banco devolver "bloqueado" (ajustada em 08/12 18:47: ajuda com desbloqueio só para quem assinou E foi aprovado) | 01, 07 |
| B468 | ⛔ SEM FLASH NO SÁBADO E NO DOMINGO (robô 16.14 e nuvem) | 01, 11 |
| B469 | ⭐⭐ DOCUMENTO "NÃO ASSINA"/ANALFABETO (C6 AJUSTAR FORM PLUS) → pedir documento mais antigo com assinatura; só sem nenhum → retorno de analfabeto | 01, 05, 06 |
| B470 | ❌ REVOGADA 05/12 20:14 → nome OFICIAL sempre. (Antes: NOME NA SAUDAÇÃO: nome do WhatsApp dentro do oficial (Marcia/Cleomarcia) → o do WhatsApp; senão o oficial | 01, 04 |
- B471 (05/12 20h) aprovado com benefício novo → mensagem padrão de confiança (DDB, regra de 90 dias em todos os bancos, valor, data, garantida). Texto em RESPOSTA-RAPIDA-AGENTE. Robô 16.18 + nuvem.
- B472 (05/12 20:15) canal do retorno = onde o cliente escreveu por último (Zap ou Botmaker); olhar os dois antes de dizer que a janela fechou. Nuvem: AC_CANAL (acompanhamento) + retorno guardado do Botmaker descartado se já foi dado no Zap.
- B473 (05/12 20:32) Zap: 1º contato sem CPF → simulação padrão (robô 8.46) pela nuvem; CPF só depois da resposta. Chave F2_SIMPAD.
- B474 (06/12 10:37) leitura das regras pelo agente em camadas: RESPOSTA-RAPIDA + REGRAS-ESSENCIAIS-AGENTE (todas as ⛔ do 01 e do 09, uma linha cada) sempre; o resto só quando o caso pede (busca por palavra + situação).
- (08/12 18:47) ajuda com desbloqueio (padrão dsg25a + dsg25, passo a passo, senha gov.br, biometria, horário com profissional) só para quem JÁ ASSINOU E JÁ FOI APROVADO pelo banco; não assinou → link e assinatura primeiro; assinou em análise → parabéns sem desbloqueio. Texto em RESPOSTA-RAPIDA-AGENTE, 01 e 07.
| B626 | ⭐ Valor escolhido no bot do Zap que cabe nas regras = aceite: digita direto, sem simular de novo (17/12) | 04 |
| B640 | ⛔ Anuência: número com o Zap aberto (pelo CPF), vídeo novo anuencia-padrao.mp4 como arquivo, nunca link; número migrado só com janela aberta (17/12) | 07 |
| B641 | ⭐ Dados da consulta (CPF, benefício, margem, idade, DDB) no contato do Zap: sem contato → tenta de novo e cria na 4ª; número migrado também (17/12) | 09 |
| B643 | ⭐ Vídeos novos: desbloqueio-padrao (dsg25), desbloqueio com login do banco (dsg_banco, sem biometria/sem senha), localização na assinatura (localizacao); sempre como arquivo (17/12) | 07, 06 |
| B644 | ⛔ Troca/portabilidade sempre pela API da nuvem: pedido TROCA, ROBO de troca desviado, retomada quando o 1º item é pago (17/12) | 13 |
| B646 | ⭐ Medo de golpe: golpe_medo do Zap agora leva o vídeo institucional (apresentacao-dinseguro.mp4) + o texto de sempre (17/12) | 04 |
| B655 | ⭐ Relatório "quem assinou" padrão final: só vendas (sem duplicada — pelo nº do contrato ou mesmo valor, nunca pela marca do New Corban —, cancelada, sem margem; portabilidade pelo saldo portado), arquivo completo com Resumo, Análises, Todas e uma aba por dia + arquivo por dia + tabela no chat com qtd · valor · comissão por produto; coluna Serviço; gerador tools/relatorio_quem_assinou.py (17/12) | 15 |
| B654 | ⛔ Status do banco com "margem consignável excedida" da Dataprev (ex.: FACTA 261 AGUARDA AVERBACAO) NÃO é aprovação: a nuvem não põe 01 D/01 J/01 k nem manda aviso de aprovado; chave EVO_SEMMARG (17/12) | 08, 11 |
| B656 | Relatório: anúncio de cada venda vem da tabela anuncio da nuvem (Zap) e das variáveis Referral do Botmaker, pelo telefone; título do anúncio no comentário (18/12) | 15 |
| B661 | ⛔⛔⛔ Não Me Perturbe fora do perfil (não encaixa no Qualibank/Happy): só a mensagem padrão + PDF do passo a passo (1 vez), etiqueta e fechar; sem suporte no site, print, ligação ou oferta. Nuvem publicada 18/12 10:13 (chave F2_NPPDF) | 03 |
| B670 | ⛔⛔⛔ Cliente que já passou pelo atendimento: CPF do histórico (contato do Zap, tabelas da nuvem, conversas anteriores, nº da proposta que já teve → New Corban); nunca pedir CPF de novo nem tratar como novo. Nuvem publicada 18/12 12:06 (chave CPF_HIST) | 02 |
| B675 | ⛔⛔ Oferta completa sempre leva o aumento de salário quando o cliente entra na régua (também quem tem margem); agente não esquece o aumento ao ajustar oferta. Nuvem publicada 18/12 12:22 (chave AUM_OFERTA) | 04 |
| B676 | Pedido do agente "PEDIDO À NUVEM: OFERTA AUMENTO": a nuvem manda a oferta padrão do aumento (com margem: "mais uma boa notícia"; SIM → digita); lê a ficha completa no FullConsig se faltar (B676b/c); não confundir com "AUMENTO" (B650, digita o aceito). Publicada 18/12 12:28, b 12:46, c 12:56; 1º caso real ok 12:59 (cliente final 1854) | 04 |
| B685 | ⛔⛔ Pós-pagamento: sem confirmação nunca /W40; perguntas "já caiu?" 2 h / dia seguinte 9h / outro dia 9h; 3ª sem resposta → agente confere no banco; agradecimento antes de confirmar → agente pergunta com empatia. Nuvem publicada 18/12 13:54 (chave POS_CONFIRMA) | 08 |
| B687 | ⛔⛔ Conta do pagamento nunca pelo New Corban (conta velha depois de AJUSTAR DADOS BANCÁRIOS); sem certeza, não citar banco e perguntar onde recebe; nunca pedir outra conta/reenvio sem conferir no banco | 08 |
- B686 (18/12 14:26): refin da port "Líquido + Bruto" — bruto sobre o saldo portado, líquido sobre o troco (a nuvem já faz assim; nada a publicar). Relatório: feito.
- B697 (18/12 19:09, publicada): fila do WhatsApp Web para o robô — avisos da Stefany primeiro, mais novos primeiro, máx. 20 (o robô só lia os 20 primeiros; com mais de 20 em 12 h nada novo saía — caso 17:39–19:08). Chave WA_ORD_NOVOS. Conferido no ar: avisos e mensagens de cliente saindo.
- B698 (19/12 10:21, publicada): avisos "Anexar documento no banco" da mesma volta num aviso só; lembrete depois do 3º a cada 3 h (antes 1 h). Chave DOC_AGRUPA / DOC_AVISO_LONGO_MIN. Conferido no ar (live = enviado). Ainda não visto: o 1º aviso agrupado.
- B705/B705b (19/12 11:29, publicada): margem menor do Multicorban vale acima da regra "nunca fez empréstimo = R$ 567,35" quando o Multicorban mostra contrato; Multicorban sem contrato e margem zerada = erro conhecido → não vale. Chaves MC_MENOR_VALE / MC_ZERO_ERRO. Conferido no ar. Ainda não visto com cliente real.
- B707 (19/12 11:33, publicada): pós-venda inteiro — agente pede PEDIDO À NUVEM: AVALIACAO (102 + 103) ou W40; regra do agente: texto padrão nunca picotado. Chave AG_POSTXT. Conferido no ar. Ainda não visto com cliente real.
- B824 (23/12 12:32, publicada): conta igual não é conta errada — a troca (B802) só cancela e refaz quando a conta informada é DIFERENTE da que está nas propostas (lida no New Corban); sem leitura não cancela; empréstimo novo com a mesma conta não redigita. Chave B824. Ainda não visto com cliente real.
- B825 (23/12 12:57, publicada): extrato novo no meio do atendimento avisa a troca que esperava por ele e refaz o aumento que ficou de fora por falta da base de cálculo (B764) → oferta padrão pelo relógio do aumento; OFERTA AUMENTO do agente leva a base e a margem do extrato. Chaves B825, B825_PORT, B825_AUM. Visto com cliente real: o pedido do agente (12:59). Ainda não visto: o gancho automático do extrato. Regra do agente no ESSENCIAIS e no arquivo 04.
- Regra de 23/12 14:52 (Stefany, salva na hora): C6 "PENDENTE" no New Corban não quer dizer "sem assinatura" — vale a situação detalhada do C6 Autorizador; falta documento → pedir as DUAS vias na mesma mensagem (pelo link e pelo WhatsApp); proposta com a assinatura digital feita não se cancela. Arquivos: RESPOSTA-RAPIDA-AGENTE, REGRAS-ESSENCIAIS-AGENTE, 06. A parte da nuvem e do robô (leitura da esteira que não pode parar, pedido com as duas vias, robô que não anexa duas vezes) ainda NÃO está publicada.
- B828 (23/12 14:02, publicada): follow-up da manhã para conversa do Zap com a janela de 24 h fechada — link vivo ou simulação aceita → o mesmo texto padrão vai pelo WhatsApp Web (2 por volta, 25 por dia). Chave B828. Não visto com cliente real (1ª volta: 24/12 depois das 09:35).
- B829 (23/12 14:27, publicada): o agente nunca desaconselha a venda — lembrete fixo em todo chamado; fala grave do agente vira falha e, com o cliente ativo, ele é chamado para RETOMAR A VENDA; ENCERRAR por desistência logo depois de fala marcada é devolvido 1 vez. Chaves B829, B829_LEMBRETE, B829_CHAMA, B829_ENC. Não visto com cliente real.
- B831 (23/12 14:36, publicada): conversões que não chegavam à Meta — perna da portabilidade sem faixa de comissão, assinatura sem comissão (vai com o valor mínimo), clique novo de quem já tinha clicado. Chave B831. Visto: 2 Compras no reprocesso das 14:37.
- B832 (23/12 14:48, publicada; ligado 15:10): funil "Portabilidade INSS" no CRM do Zap (17 colunas); a nuvem escolhe a coluna de cada cliente de 10 em 10 min. Chaves B832, PF_GUARDA; kv pf_modo/pf_max. Visto: 1º card movido 15:10.
- B834 (23/12 15:27, publicada): 1 Compra no ACEITE de qualquer oferta, em todas as campanhas (a da assinatura continua com a comissão); conferência de 5 em 5 min sobre os aceites guardados (novo, troca, refin, aumento, CLT, FGTS), com a hora do aceite; reenvio à mão por kv capi_aceite_refaz. Chaves B834, B834_MIN, B834_DIAS, B834_MAX. Visto: 6 Compras às 15:28, aceitas pela Meta com a hora de 21/12.
- B836 (23/12 16:10, publicada): toda Compra enviada à Meta leva o Lead junto — sem Lead no telefone (com e sem o 9), o Lead sai antes, sem valor, e a etiqueta Meta Lead entra com a Meta Compra. Reenvio só do Lead: kv capi_aceite_refaz com "lead":1. Chave B836. Visto: 55 Leads completados 16:12–16:15.
- B838 (23/12 16:22, publicada): renovação recusada e a conta rápida da troca sem banco → a nuvem simula a troca do mesmo contrato NA FACTA de verdade e oferece se der troco a partir de REFIN_TROCA_MIN; proposta reprovada/cancelada não conta como "já tem proposta" na oferta do aumento. Chave B838. Ainda não visto com cliente real.
- B839 (23/12 16:52, publicada): texto do link do empréstimo novo aceito — benefício com menos de 90 dias ouve "a aprovação sai em até 60 minutos" (não "o dinheiro cai"). Chave B839.
- B841 (23/12 17:10, publicada): na oferta ao cliente, contrato pequeno (saldo abaixo de R$ 2.000) sem banco na conta rápida e que a FACTA não recusa pela regra é simulado na FACTA de verdade (até 2 por cliente) e entra na oferta. Chaves B841, B841_MAX, B841_SEG; B841_TODOS desligada. Ainda não visto com cliente real.
- B842 (23/12 17:43, publicada): vídeo do Quali sem esperar a vez — lista com as mais novas primeiro, quentes e 5 mais novas na frente do rodízio, link do robô libera a próxima volta, pedido ao robô repete em 10/20/40/80/120 min (era 2 h), leitura do vídeo na frente das ordens de documento, pedido do agente `VIDEO`. Chaves B842 e VID_NOVOS. Regra do agente: RESPOSTA-RAPIDA-AGENTE, item 4 do bloco de 23/12 à tarde.
- B843 (23/12 17:53, publicada): a nuvem não cobra link de proposta que o cliente já trocou por outra — antes do lembrete do horário combinado e dos toques do link confere se ele assinou outra proposta depois daquele link (empréstimo novo do mesmo benefício → substituída, para; outro produto → nota ao agente). Chave B843.
- B844 (23/12 18:06, publicada): C6 "AG/AGUARDA DESBLOQ BNF" da esteira vira fase desbloqueio na evolução e chama o agente para conferir o TIPO do bloqueio (TBM não se resolve desbloqueando); lista da evolução com as 150 mais novas sempre + rodízio; proposta que aparece na esteira já em fase de ação dispara na hora. Chaves B844, EVO_NOVAS.
- B846 (23/12 18:15, publicada): recado contra golpe no pós-venda — 30 min depois da avaliação (/102 + /103), das 8h às 21h, uma vez por cliente; espera 30 min de silêncio se a conversa andou. Texto aprovado pela Stefany em 23/12 16:53 (está na RESPOSTA-RAPIDA-AGENTE, bloco de 23/12 à tarde, item 3). Chaves B846 e GOLPE_MIN.
- B847 (23/12 19:38, publicada): conta errada em proposta JÁ ASSINADA é com a Stefany — a nuvem confere a assinatura do C6 também na esteira antes de redigitar; assinada + conta diferente → não redigita, não manda link, não pede cancelamento; avisa a Stefany na hora (PENDENTE STEFANY: alterar a conta à mão) e deixa nota para o agente. Link novo esperando e o cliente assina a antiga → o link novo não sai mais (era a B578, que segue valendo para os outros dados). Regra da Stefany de 23/12 19:15, item 5 das regras de 23/12 à tarde na RESPOSTA-RAPIDA-AGENTE. Não assinada segue a B503. Chave B847.
- Regras de 23/12 à tarde (RESPOSTA-RAPIDA-AGENTE, bloco "TRÊS REGRAS DE 23/12 À TARDE"): documento em TODAS as propostas abertas do cliente (17:02); assinou + C6 "AG DESBLOQ BNF" com formalização concluída → desbloqueio na hora (17:10); recado contra golpe 30 min depois da avaliação do pós-venda (16:47, texto aprovado 16:53). Parte da nuvem: publicada (documento em todas = B849; desbloqueio = B844; recado contra golpe = B846).
- B848 (23/12 19:52, publicada): a nuvem vê a assinatura do C6 pela ESTEIRA — New Corban em "aguardando assinatura" + esteira com formalização CONCLUÍDO ou AGUARDANDO ENVIO DOC. (situação AND ou INT) vale como assinada, na passagem para "assinou" e nas travas de antes de trocar banco, valor, carência, redigitar ou mandar link de 2ª proposta. A nota diz de onde veio a assinatura. Chave B848.
- B849 (23/12 20:00, publicada): documento em TODAS as propostas abertas do cliente — a ordem de anexar com arquivo é repetida pela nuvem para todas as propostas abertas do mesmo CPF no Quali e para as do C6 que a esteira mostra pedindo documento, de um banco para o outro; sem ordem repetida para a que já tem. Regra da Stefany de 23/12 17:02 (item 1 das regras de 23/12 à tarde). Chaves B849, B849_MAX.
- B850 (23/12 20:09) e B852 (20:21), publicadas: funil da portabilidade com UM card por cliente — a nuvem guarda o id do card e move sempre o mesmo, com ou sem conversa aberta; conversa nova de quem já tem card é ligada ao card do funil; sem conversa aberta e sem card, o card nasce com nome + telefone no título. Chaves B850, B852.
- Robô 17.89 (23/12 20:53) + B853 (20:54), publicados: CANCELAMENTO AUTOMÁTICO NO C6 pelo robô, reconferindo a assinatura na esteira na hora de executar — só cancela proposta PARADA NA ASSINATURA (PEN · AGUARDA FORM DIG WEB · NÃO INICIADO ou AGUARDA SELFIE) com leitura de até 6 min; a ordem sai quando a proposta NOVA é gravada; robô cancelou → link novo na hora; robô viu assinada → ninguém cancela (conta = aviso à Stefany, B847); robô falhou → agente com tela, que confere na esteira ANTES de cancelar. Chaves B853, B809; no robô GM canc1789_off, canc1789_min, v1780_off. Está na RESPOSTA-RAPIDA-AGENTE, bloco de 23/12 à tarde.
- B854 (23/12 21:15), B855 (21:28), B857 (21:36), B858 (21:54), B860 (22:16) e B862 (22:25), publicadas: CADASTRO DO CONTATO POR PRODUTO — sete campos no contato do Zap (Novo, Aumento, Portabilidade, Refin, CLT, FGTS e Total), uma linha por produto com valor, parcela, banco, proposta e situação; simulação sem proposta sai como "simulação dd/mm"; total = quanto pode pegar e quanto soma na parcela do benefício (só novo + aumento). Atualiza sozinho a cada fato (simulação, link, assinou, pago, aumento, CLT, fase da portabilidade) e, de noite, preenche os contatos que já existem. Acha o contato também com a conversa fechada (id guardado ou a conversa fechada do telefone). Proposta sem assinatura há mais de 60 dias fica como histórico ("não assinou"), fora do total. Pedido da Stefany de 23/12 15:02. Chaves B854, B855, B857, B857_FUNDO, B858, B860, B860_VELHA, B862. Está na RESPOSTA-RAPIDA-AGENTE, item 6 das regras de 23/12.
- B859 (23/12 22:08, sonda de uma vez, só leitura) e B860 (22:16): API DO ZAP — o único caminho que devolve o contato de quem está com a conversa FECHADA é GET /api/v2/conversations/chatId/<telefone>?includeClosed=true; os filtros da lista de contatos são ignorados. Entrou no cadastro por produto e na busca de contato do anúncio (zrAchaContato). Chaves B860, B860_ACHA.
- Robô 17.91 (24/12 03:03) + B868 (03:07), B869 (03:15) e B870 (03:23), publicados com o "sim" da Stefany de 24/12 02:49: ABA DO C6 PARADA FORA DA ESTEIRA — a aba do Autorizador que fica 15 min numa tela que não é a esteira, a página inicial nem o login, sem rotina do robô, sem ninguém mexer e sem nada digitado, sai sozinha pelo botão Voltar da própria tela (sem gravar; no máximo 3 saídas por hora; com campo digitado ou sem botão Voltar não sai); e a nuvem avisa a Stefany NA HORA, só pelo WhatsApp Web, "ESTEIRA DO C6 SEM LEITURA há N min" quando, das 8h às 23h e com o robô vivo, a esteira passa de 30 min sem leitura (10 min de conferência seguida; repete de 4 em 4 h; diz onde a aba está). Só avisa a Stefany: não chama agente nem fala com cliente. Chaves: robô `v1791_off`, `fora91_min`; nuvem B868, B868_MIN, B868_REP, B869, B870.
- Robô 17.92 (24/12 08:50, com o "Sim" da Stefany): DOCUMENTO DO C6 SEM REPETIR ARQUIVO — quando o cliente manda um arquivo só, o robô não põe mais o mesmo arquivo duas vezes na janela de upload (o C6 recusava o 2º com a caixa "Este arquivo já está adicionado para Anexação.", que com a aba na frente parava a aba inteira); arquivo que já está Pendente na lista não é adicionado de novo; o aviso do C6 é guardado antes de cada Adicionar; sem nada adicionado e nada Pendente, não clica em Anexar; nunca clica em Excluir. Chave do robô `v1792_off`.
- Regra da Stefany de 24/12 08:51 (confirmada 09:01; sem código na nuvem): BLOQUEIO POR TBM (troca de banco do benefício) com proposta aprovada → quem diz quando o bloqueio termina é o INSS: o cliente liga no 135 SÓ para perguntar o prazo e conta a data na conversa ("Tem que ligar no 135 e perguntar quando dá o prazo"). Única exceção ao "135 nunca" (B453/B129), que continua valendo para desbloqueio, senha, biometria e anuência. Não mandar o passo a passo do desbloqueio nem afirmar prazo nosso. Arquivo 07, seção "Bloqueio por TBM"; resposta rápida do agente, itens do 135 e do tipo do bloqueio.
- Regra da Stefany de 24/12 10:25 (agente: nas regras desde 11:06; nuvem: B894, publicada 24/12 11:36 com o "Sim" dela de 11:32): APROVADO COM BENEFÍCIO NOVO → O VÍDEO DOS 90 DIAS VAI SEMPRE JUNTO DA MENSAGEM PADRÃO (B471) — "faltou o vídeo para o cliente que aprovou com menos de 90 dias, padronize no agente e na nuvem… mandar sempre junto com essa mensagem igual combinamos ontem" (o combinado é o de 23/12 08:48, B813). O agente manda o vídeo `aprovado-90-dias.mp4` logo depois da mensagem, sem legenda, 1 por mensagem; quem já recebeu o aviso com a data não recebe de novo (caso de 24/12 10:40: conversa nova no Zap e a nuvem repetiu mensagem + vídeo). Arquivo 07, seção "Aprovado com benefício novo… o vídeo dos 90 dias"; resposta rápida do agente, seção da mensagem padrão do aprovado.
- B892 (24/12 10:20, publicada com o "Sim" da Stefany de 10:15): (A) "AVERBADORA" NÃO É "AVERBADO" — o aviso noturno do C6 "Não é possível acionar a averbadora… fora da grade horária" deixou de virar fase APROVADO (era o que chamava o agente à noite e de manhã, pulava a cobrança do desbloqueio e engolia a aprovação de verdade); a fase "aprovado" guardada por engano se corrige sozinha. (B) BLOQUEIO POR TBM NÃO É DESBLOQUEIO DO CLIENTE — fase própria "tbm": o agente recebe a tarefa "TBM (troca de banco do benefício): NÃO mandar desbloqueio; orientar a ligar no 135 só para saber quando o bloqueio termina e avisar aqui"; a nuvem não cobra desbloqueio (radar diário, régua final, etiqueta 01 R, aviso de troca parada) enquanto o retorno mais novo do banco disser TBM. Chave B892.
- B893 (24/12 11:01, publicada com o "Sim" da Stefany de 10:15): régua da portabilidade — fala de oferta do banco antigo/desistência PAUSA a régua até a nossa resposta (não encerra mais para sempre); os 5 dias úteis contam do envio à CIP. Chaves B893, B893_PAUSA, B893_CIP.
- B898 (24/12, publicada com o "Sim" da Stefany de 11:39): a régua da portabilidade olha o status a cada 2 h (8h–21h); saldo que voltou → a nuvem avisa o cliente no mesmo dia (texto novo, 1) e a régua encerra, sem "Dia X" depois do saldo; AJUSTAR REFIN → sem texto ao cliente, agente chamado. Chaves B898, B898_ACORDA, B898_SALDO, B898_AVISO, B898_H, B898_LOTE. Regra do agente: arquivo 13 e REGRAS-ESSENCIAIS.
- Regra da Stefany de 24/12 13:42 (agente: nas regras desde 14:30; nuvem: B904 no ar desde 14:57 e B905 desde 15:01, com o "sim" dela de 14:52): "AGUARDANDO ANUÊNCIA" SE RECONHECE PELA DESCRIÇÃO DO STATUS DO BANCO, NÃO PELO "PENDENTE" — "No status fala pendente, lá no meu Corban, mas dentro do status tem que ver alguma forma dessa galera aí identificar que está aguardando [anuência]… quero que chegue a mensagem para ela agora, no canal que ela está falando com a gente… ajustar o sistema da nuvem também para esses casos aí não passar batido mais". "AGUARDA ANUENCIA" (C6), "224 - AGUARDANDO ANUÊNCIA" (FACTA); no C6 o "Processo sinalizado para reenvio… Pendente de confirmação" que vem depois é o banco esperando a anuência. O aviso vai na hora, no canal em que o cliente está (Zap com a janela aberta; senão WhatsApp Web). Situação 07 (seção própria) e RESPOSTA-RAPIDA-AGENTE (seção do "PENDENTE" do C6, item 6).
- Regra da Stefany de 24/12 14:53 (agente: nas regras desde 15:18; nuvem: B908 pronta e testada, sem publicar — espera o OK da Stefany): BANCO CANCELOU OU RECUSOU (MESMO DEPOIS DA ASSINATURA) → PRÓXIMO BANCO DA RÉGUA NA HORA, SEM PARAR POR CEP; FACTA QUE AVISA QUE O CLIENTE DEVE (inadimplência / "Retenção do contrato") → OUTRO BANCO — "se o FACTA falar que deve é melhor passar para outro banco. Se a FACTA cancelou era só passar para outro banco e travou". Arquivo 05 (seção de 24/12) e RESPOSTA-RAPIDA-AGENTE (seção "BANCO CANCELOU OU RECUSOU").
- B927, B928 e B929 (25/12 13:54–13:55, publicadas com o "Sim" da Stefany de 13:49; pedido "Resolva" das 11:50, sobre a conferência da 1ª manhã do follow-up das 8h15). **B927:** o follow-up que falhava calado (envio 404 e "não li a conversa") acha o departamento do último contato (tabela `zsid`), lê a conversa do Zap quando o pedido é da época do Botmaker e, sem caminho nenhum, chama o agente na 1ª volta; quem já escreveu hoje fica de fora. **B928:** quem já fechou (assinada, em andamento ou paga) não recebe o toque da simulação nem faz o agente ser chamado, salvo oferta mais nova ou outra proposta sem assinar (situação 06); a 00 T segura também o toque pelo WhatsApp Web (situação 12). **B929:** resposta do INSS "bloqueado para empréstimo: Não" encerra a cobrança do desbloqueio (situação 07). Chaves B927 (_SID, _AG, _BM, _HOJE), B928 (_ASS, _T), B929. Testes: `nuvem/teste_b927.mjs`, `teste_b928.mjs`, `teste_b929.mjs`. Não vistas ainda com cliente real no follow-up (1ª vez: 26/12 a partir das 8h15).
- B900 (25/12 14:52, publicada com o "Sim" da Stefany de 14:43): a régua da portabilidade não chama mais o agente por fala do cliente que ele já viu (nota do agente 15 s ou mais depois da fala) — só marca como lida. Fala sem nota, oferta/desistência, COMBINADO, SIM e mudança de status seguem como antes. Chave B900 = 0. Regra do agente: arquivo 13 e REGRAS-ESSENCIAIS.
- B931 e robô 17.96 (25/12, pedidos da Stefany de 14:22 e 15:23): (1) troca do C6 assinada e parada em AJUSTAR MARGEM por centavos → o robô baixa só a parcela do refin até o máximo do banco e a nuvem manda o link novo; (2) NOVA FORMALIZACAO = a assinatura antiga não vale mais; (3) cliente recusou a troca na tela do link → a nuvem refaz e manda o link, SEM PERGUNTAR; (4) com troca em andamento, pergunta sobre o dinheiro é da troca, não do aumento. Arquivo 13 (última seção) e RESPOSTA-RAPIDA-AGENTE. Chaves B931, B931_ENS, B931_MSG, B931_CENT, B931_AUM, B931_REFAZ; no robô, v1796_off.
- B934 (25/12 17:13, publicada com o "Sim" da Stefany de 17:08; veio da pergunta dela das 15:47, "pediram para o cliente fazer a anuência?"): PORTABILIDADE PAGA NÃO É "O CLIENTE JÁ RECEBEU" — o radar segue cobrando o desbloqueio e a anuência do refin da troca até o troco sair; "sobra" (B756) é só a mesma operação já paga; a reanálise depois do pago (B759) espera o refin. Toda troca tem duas anuências. Chave B934 = 0. Regra do agente: arquivo 13 e REGRAS-ESSENCIAIS.
- B936 (25/12 17:29, publicada com o "Sim" da Stefany de 17:28; pedido dela das 16:03): LISTA ÚNICA DE ATUAÇÃO no WhatsApp dela — cada mensagem traz tudo o que está em aberto; a nota `STEFANY: PENDENTE — …` do agente entra em até 1 hora. Regra completa no arquivo 10.
- B939 (25/12 17:29, publicada com o "Sim" da Stefany de 17:28; pergunta dela das 16:34): DOIS BENEFÍCIOS DO MESMO CÓDIGO → só o ativo mais recente com margem. Regra [B113], arquivos 03 e 11.
- Robô 17.97 e carregador 3.59 (25/12 17:35, com o mesmo "Sim"): UM ROBÔ SÓ NA ABA DO C6 — a cópia de 23/12 guardada pelo Tampermonkey rodava junto com a nova e travava os documentos. Com isso o cancelamento automático da 17.89 (só proposta NÃO assinada com a conta errada, conferida na hora) passa a funcionar.
- B940 (25/12 18:47, publicada com o "Sim" da Stefany de 18:41): QUALI "ANUÊNCIA DA PORTABILIDADE — BENEFÍCIO BLOQUEADO PELO BENEFICIÁRIO" É DESBLOQUEIO, não é para pedir a confirmação no Meu INSS; o radar tenta de novo em 3 min quando o New Corban está em pausa. Chave B940 = 0. Regra do agente: arquivo 13 (Quali).
- B943 (25/12 18:43, publicada com o "Sim" da Stefany de 18:41): CLIENTE QUE SÓ RESPONDEU "OK, OBRIGADA" CONTINUA SENDO AVISADO QUANDO O BANCO ANDA. Chave B943 = 0. Arquivo 10.
- Robô 17.98 (25/12 18:42, com o mesmo "Sim"): a esteira do C6 volta a ser lida inteira; "anexado" só quando a proposta saiu de DOCUMENTOS PENDENTES; ANALISE SELFIE e ANALISE DOCUMENTAL são o banco analisando, não pendência do cliente. Arquivo 10.
- B944 e B947 (25/12 22:18 e 22:21, publicadas com o "Sim" da Stefany de 22:17; pedidos dela de 18:42 e 19:29): O EXTRATO MANDA NA TROCA, CHEGUE QUANDO CHEGAR — a nuvem lê todos os contratos do extrato, usa a taxa real, refaz a troca não assinada quando ele chega depois do link e manda o link novo; a troca aceita que ficou sem oferta volta se couber. Agente: espera a nota da nuvem, não pede TROCA nem fala valor. Chaves B944, B947, B947_REFAZ, B947_PEDE = 0. Arquivo 13 (última seção) e REGRAS-ESSENCIAIS.
- B958, B959, B960 e B962 (na nuvem desde 26/12 09:34): `TROCA <contrato> LINK VENCIDO` refaz a troca e manda o link novo · `RETORNO COMBINADO: 26/12 às 10h — …` faz a nuvem chamar o agente na hora · documento que só entra pelo link do cliente sai da lista · cancelamento de proposta ASSINADA abre a lista da Stefany, com o prazo, e o agente confirma ao cliente quando o banco cancela. Como usar: `nuvem/agente-zap-so-conectores.md`.
- B952 (regra da Stefany de 25/12 19:33; na nuvem desde 25/12 22:31, OK dela 22:16): A LISTA DELA SÓ TRAZ O QUE É DELA — ligar, aprovar no banco, trocar conta de proposta assinada, cancelar proposta assinada que o cliente pediu, login e acesso a banco, golpe/reclamação e decisão sem regra; o resto o agente ou o engenheiro resolve. Regra completa no arquivo 10; resumo na RESPOSTA-RAPIDA.
- B968 (26/12 09:14, publicada com o "Sim" da Stefany de 09:11): O EXTRATO JÁ MANDADO VALE 7 DIAS PARA A TAXA DA TROCA — outro PDF depois dele, extrato velho ou extrato do outro benefício não apagam; a nuvem não pede o extrato de novo quando já leu todos os contratos da troca. A margem de empréstimo novo não muda. Chaves B968 = 0, B968_DIAS. Arquivo 13 (última seção) e REGRAS-ESSENCIAIS.
- B956 (26/12 09:12, publicada com o mesmo "Sim"): "AUTORIZAÇÃO/ANUÊNCIA DE PORTABILIDADE REALIZADA PELO CLIENTE" (FACTA) É ANUÊNCIA JÁ DADA — não cobrar de novo. Chave B956 = 0. Arquivo 07 (última linha).
- B977 (26/12 11:05, publicada com o "Sim" da Stefany de 11:02): `PEDIDO À NUVEM: CANCELAR C6 <nº> CONTA ERRADA` — proposta do C6 SEM assinatura e com a conta errada é cancelada pelo robô, a pedido do agente; a ordem leva o nome do New Corban; acabou → o agente é chamado e manda o link da certa; assinada nunca. Completa a B503. Chave B977 = 0. Arquivo 10 e `nuvem/agente-zap-so-conectores.md`.
- B976 (26/12 10:11, publicada com o "Sim" da Stefany de 10:10): A FILA DO WHATSAPP WEB NÃO ENTOPE, NÃO PERDE E NÃO REPETE quando o computador do atendimento cai e volta; mensagem do agente que esperou mais de 10 min é conferida antes de sair (nota `NÃO MANDEI pelo WhatsApp Web…`). Chave B976 = 0. Arquivo 10 (última seção) e `nuvem/agente-zap-so-conectores.md`.
- B983 (26/12 11:47, publicada com o "Sim" da Stefany de 11:31): "NÃO PEDIU PARA CANCELAR" NÃO É PEDIDO DE CANCELAMENTO — nota que diz que o cliente não pediu ou não quer cancelar não abre cancelamento na lista da Stefany nem sai dela como "vence sozinha"; pedido de cancelar no C6 sem assinatura só volta ao agente com o comando `CANCELAR C6 <nº> CONTA ERRADA` quando fala de conta errada ou de poupança ("link" ou "refazer" sozinhos não bastam). Acerto da B962 e da B977. Chave B983 = 0. `nuvem/agente-zap-so-conectores.md`.
- B999 (26/12 16:42, publicada com o "Sim" da Stefany de 16:33): CLIENTE PEDIU PARA CANCELAR PROPOSTA JÁ ASSINADA: NINGUÉM CANCELA E NÃO É TAREFA DA STEFANY (Stefany 26/12 15:08: "Que loucura é essa de cancelar proposta assinada?") — o pedido não entra na lista dela, não tem prazo de 7 dias e não vai para o agente; o agente põe a 00 K, tenta converter e, se não converter, diz que a proposta fica como pré-aprovação e cancela sozinha se ele não aprovar no Meu INSS (B102); nunca promete cancelamento. Vale no lugar da parte do cancelamento da B962 e da linha da B952. Chave B999 = 0. Arquivos 12 e 10, REGRAS-ESSENCIAIS, RESPOSTA-RAPIDA e `nuvem/agente-zap-so-conectores.md`.
- B1011 (26/12 19:50, regra da Stefany, sem publicação na nuvem): CLIENTE COM 60 ANOS OU MAIS EM ESTADO QUE EXIGE ASSINATURA FÍSICA (AP, PB, RR, TO) → QUALIBANK (Stefany 26/12 19:31: "[dois clientes pelo nome] e demais 60 mais no quali") — o C6 grava e não gera o link ("contratação digital… Lei Estadual", PEN · CLIENTE UF ALTERAR); fazer no Qualibank com a mesma parcela e opção; a do C6 fica e vence sozinha; não é mais tarefa dela. Arquivo 05, C6-MANUAL, ESSENCIAIS, RESPOSTA-RAPIDA, arquivo 10 e `nuvem/agente-zap-so-conectores.md`. Falta a escolha do banco na nuvem (código). Limites acrescentados às 20h: (a etiqueta SAIR deixou de ter efeito em 27/12, B1037) a regra de 25/12 14:18 (que já mandava o C6 de 60+ para o Quali "quando couber"); INVALIDEZ o Quali não atende → segue a régua: FACTA (B442/B124), confirmado pela Stefany em 26/12 20:28 ("Sim"; antes, 20:18: "Eu pensei que já estava padronizado isso"). Contato com SAIR: atender normal desde 27/12 (B1037).
- B1015 (26/12 21:06, autorização da Stefany, só texto): ENGENHEIRO PODE PUBLICAR QUANDO SÓ SOBRAM OS 11 ERROS ANTIGOS DA BATERIA (aum, b613, b621, b641, b669, b680, b712, b774, clt, f2, f2_hora), com a mesma saída antes e depois e o teste da própria mudança em 0 errados — Stefany 26/12 21:04 "Sim". Arquivo 14 (autorizações), `nuvem/agente-engenheiro.md` (passo 4) e `claude/ERROS-RONDA.md`.
- B1044 (27/12 10:06, regra da Stefany, só texto; a publicação na nuvem é do engenheiro — falha 4566): CONVERSA NOVA SÓ COM A DESPEDIDA DO CLIENTE E A SAUDAÇÃO DO BOT → A NUVEM FECHA SOZINHA, SEM MENSAGEM (Stefany 27/12 09:54 "Ok" à pergunta deste chat; 07:43 "Porque ficou assim?" / "Sem responder") — conversa nova, todas as falas do cliente são só agradecimento ou despedida, só o bot do Zap falou e não há pendência → fecha na hora, sem mensagem e sem agente; outra fala no meio ou pendência → como hoje. Arquivos 03, 09 e 14; `claude/ERROS-RONDA.md`.
- B1046 (27/12 11:18, regra da Stefany, publicada às 11:36 pelo chat da auditoria com o "você pode publicar então" dela — 4 trechos, "ar igual ao enviado: true"): SIMULAÇÃO DE EMPRÉSTIMO NOVO DO INSS DE R$ 10 MIL OU MAIS → 1 COMPRA DE R$ 1 PARA A META, EM QUALQUER CAMPANHA (Stefany 27/12 10:49 "simulações que são acima de 10 mil… reconhecer compra… o valor de R$1 simbólico"; 10:56 "em qualquer campanha… Fica como mais um tipo de evento") — junto com o Lead da simulação sai 1 Compra de R$ 1, tipo próprio (content_name simulacao10k), que não gasta a Compra do aceite, da assinatura nem do pago; 1 vez por telefone; etiqueta Meta Compra; contador capi_simulacao10k. Chaves B1046, B1046_MIN, B1046_VALOR. Texto inteiro em REGRAS-POR-SITUACAO-09-ZAP-RESPONDER.md e REGRAS-POR-SITUACAO-14-AUTORIZACOES.md. Vista com cliente de verdade em 27/12 11:41 (Lead + Compra de R$ 1 da simulação, etiquetas Meta Lead e Meta Compra).
- B1079 (27/12 17:14, regra da Stefany; publicada às 17:45 pelo chat da auditoria com o "sim" dela das 16:49 — 12 trechos, "ar igual ao enviado: true"): QUEM SÓ TEM AUMENTO NÃO GERA CONVERSÃO NA META (Stefany 27/12 16:42 "Se o cara só tem condição de aumento, a gente não reconhece conversão não"; 16:41 "se tiver outra modalidade de crédito, ok, segue igual estava") — o aceite de aumento só manda a Compra do aceite quando o cliente tem outra modalidade (empréstimo novo, portabilidade, refinanciamento, CLT, FGTS); só aumento: nenhuma Compra, nenhum Lead, aceite sem marca. Arquivo 09 (Compra enviada à Meta) e 14. Chave B1079. Teste `nuvem/teste_b1079.mjs`.
- B1080 (27/12 17:14, regra da Stefany; publicada às 18:19 pelo chat da auditoria com o "sim" dela das 16:49 — 3 trechos, "ar igual ao enviado: true"): A COMPRA DA SIMULAÇÃO DE R$ 10 MIL SÓ SAI QUANDO A PROPOSTA É DIGITADA NO BANCO COM R$ 10 MIL OU MAIS (Stefany 27/12 16:23 "o cara simulou 25 mil, mas quando chegou a gente, ele só podia pegar 5. Aí não entra") — conta a proposta gravada no banco, com link mandado e valor do banco de R$ 10 mil ou mais; vale também para a digitada pelos 30 minutos; o Lead da simulação continua na hora; não voltou no tempo. Muda a B1046. Arquivo 09 e 14. Chave B1080. Teste `nuvem/teste_b1080.mjs`.
- B1097 (27/12 21:51, "sim" da Stefany; publicada às 22:22 pelo chat da auditoria — 6 trechos, "ar igual ao enviado: true"): A PROPOSTA DOS 30 MINUTOS NÃO LEVA MAIS A COMPRA DE R$ 1 DA DIGITADA (muda a B1080). A refeita de uma dos 30 minutos também fica de fora; se o cliente aceitar depois, a Compra sai. Arquivo 09 e 14. Chave B1097 = 0.
- B1098 (27/12 21:51, "sim" da Stefany; publicada em 27/12 às 23:06 pelo chat da auditoria — 13 trechos, "ar igual ao enviado: true"): O ACEITE DE AUMENTO SÓ CONTA "TEM OUTRA MODALIDADE" QUANDO A OUTRA AINDA VALE (muda a B1079): não conta a proposta recusada por margem, reprovada ou cancelada, o refinanciamento recusado, nem a troca que ficou sem banco. Nesses casos o aceite de aumento fica sem Compra e sem Lead. Arquivo 09 e 14. Chave B1098 = 0.
- B1101 (27/12, engenheiro, falha 4783; aplica a regra da Stefany de 08/12, REPROV30): RENOVAÇÃO REPROVADA PELO C6 NÃO VOLTA NA OFERTA POR 30 DIAS; o contrato tenta a troca. Arquivo 13. Chave B1101 = 0.
- B1301 (30/12, engenheiro, falha 5836; estende a B1101 à FACTA): RENOVAÇÃO RECUSADA PELA FACTA HÁ MENOS DE 30 DIAS NÃO VOLTA NA OFERTA, mesmo gravada como CANCELADA (lê o motivo nos retornos do banco); os contratos tentam a troca. Arquivo 13. Chave B1301 = 0.
- B1302 (30/12, engenheiro, falha 5635; completa a B950 na B769): ORDEM DO AGENTE DE NÃO DIGITAR POR FALTA DE RESPOSTA VALE TAMBÉM PARA A OFERTA COMPLETA, mesmo escrita antes da simulação (últimas 24 h). Nota "⛔ NUVEM: não digitar por falta de resposta". Arquivos 04 e 13. Chave B1302 = 0.
- B1303 (30/12, engenheiro, falha 5837): CONVERSA DE GRUPO DO WHATSAPP NÃO É CLIENTE: a nuvem não responde, não anota e não chama o agente. Arquivo 09. Chave B1303 = 0.
- B1306 (30/12, engenheiro, falhas 5840 e 5844): TODO PDF DO CLIENTE É LIDO NA CHEGADA, mesmo no meio de outro fluxo, E A TROCA USA A CONTA DO EXTRATO DE ATÉ 7 DIAS. Arquivo 13. Chave B1306 = 0.
- B1102 (28/12, engenheiro, falha 4784; aplica a B510 item 3 e a B660): o CONSULTAR CPF pedido pelo agente não é mais barrado pela oferta do aumento, ainda sem aceite, de OUTRO CPF no mesmo telefone. Com duas ofertas abertas de CPFs diferentes, SIM, NÃO ou número solto não digita nem encerra: vai ao agente, que pergunta qual das duas. Arquivo 03. Chave B1102 = 0.
- B1103 (28/12, engenheiro, falha 4785; estende a B1053): a fila automática de documento também respeita a nota de até 3 dias que diz, na linha do número, que o cliente não aceitou a proposta do C6 (sem formalização e sem link do C6 na conversa): não anexa, não chama o agente e a proposta sai da fila. Chave B1103 = 0.
- B1104 (28/12, engenheiro, falha 4786; estende a B560): pedido antigo que o zelador já deu por resolvido, sem proposta gravada nele, não barra mais o CONSULTAR CPF do agente. Chave B1104 = 0.
- B1105 (28/12, engenheiro, falha 4787; estende a B975 e a B965): com o FGTS oferecido pelo agente depois da oferta do CLT, os toques do CLT não saem (o encerramento segue); quem escreve FGTS recebe o passo a passo mesmo com mensagem automática da nuvem no meio (o "Sim" solto segue como era); se o agente já mandou o passo a passo, a nuvem segue sozinha da etapa da autorização. Chave B1105 = 0.
- B1106 (28/12, engenheiro, falha 4689; estende a B829, a B923 e a B935): "pode desconsiderar esse link" não é acusado de desaconselhar quando a mesma mensagem diz antes que o link saiu errado ou acima da margem e traz depois a oferta refeita (R$) com pergunta (regra de 22/12 13:14). Faltou um dos três, acusa como antes. Chave B1106 = 0.
- B1107 (28/12, engenheiro, falha 4788; estende a B509): o bônus do aumento é gravado antes de sair. Se a tarefa for cortada no envio, a nuvem procura o texto do bônus na conversa: achou, a oferta vale e o SIM digita; não achou, nada é digitado. Chave B1107 = 0.
- B1108 (28/12, engenheiro, falha 4788): o pedido do agente à nuvem é achado mesmo quando 10 mensagens novas o tiram da 1ª página da conversa (últimos 5 min). Chave B1108 = 0.
- B1109 (28/12, engenheiro, falha 4791; estende a B802): a conta que chega enquanto a nuvem digita a troca fica guardada; quando a proposta nasce e antes de o link sair, a nuvem compara e refaz com a conta certa. Assinada ou com a mesma conta: não mexe. Chave B1109 = 0.
- B1110 (28/12, engenheiro, falhas 4790 e 4789): contrato de troca escolhido com outra troca em andamento entra sozinho: junto, se ela ainda não foi digitada; logo depois do link, se já foi. Chave B1110 = 0.
- Regra da Stefany de 28/12 08:14 (sem publicação): QUEM PEDIU CANCELAMENTO SEGUE RECEBENDO A CONTAGEM DOS 90 DIAS E O "CHEGOU O DIA" NORMALMENTE ("às vezes a pessoa muda de ideia, isso aí não precisa mexer não") — a régua dos 5 dias úteis (B786) e o dia da liberação não ganham trava de cancelamento; não é defeito. Arquivo 07 (junto da B786) e 12 (junto da B999).
- Regra da Stefany de 28/12 08:44 e 08:52 (agente; sem código na nuvem; pedido ao engenheiro registrado): APROVADO ESPERANDO SÓ O DESBLOQUEIO = PRIORIDADE TOTAL — nunca dizer "hoje não dá"; mostrar que está aprovado; guiar passo a passo com print até o protocolo; sugerir ajuda de alguém que saiba mexer com internet (familiar, vizinho, comércio perto). ANTES de dizer "aprovado" ou mandar desbloquear, CONFERIR A MARGEM DO DIA (proposta feita fora do horário da flash usa margem guardada; banco aprova sem ver a margem quando o benefício está bloqueado): margem menor que a parcela → não manda desbloqueio, conta ao cliente e oferece o aumento do salário. Arquivo 07, seção "Aprovado esperando só o desbloqueio"; resposta rápida do agente, item 2 da fase do desbloqueio. Ponto aberto: TBM com margem.
- Regra da Stefany de 28/12 09:03 (agente; sem código novo): SALDO VOLTOU E O REFIN NÃO COUBE NA PONDERADA DO C6 → simular FACTA e Quali com o saldo da CIP, o prazo e as parcelas certas; coube → redigitar lá (não cancelar a do C6); não coube em nenhum → avisar o cliente (taxa do contrato muito baixa; no momento não enquadra; voltamos quando tiver mais parcelas pagas). ⛔ RECUSADA por ela na mesma hora a ideia "só digitar com a taxa confirmada / pedir o extrato antes". Arquivo 13, última seção; arquivo 14.
- Regra da Stefany de 28/12 09:09: ⛔ NUNCA CONSULTA FLASH PARA TROCA ("é muito caro, não compensa") · o padrão do extrato na troca vale para todos os bancos (simula com a taxa do sistema → aceitou, pede o extrato → mandou, refaz → 30 min sem extrato, faz com a taxa do sistema). Arquivo 13, última seção; arquivo 14.
- Regra da Stefany de 28/12 09:07 (agente; pedido aberto para a nuvem): EXTRATO MUDOU O VALOR DA OFERTA → dizer que o cálculo foi refeito pelo extrato e REENVIAR A SIMULAÇÃO INTEIRA no modelo padrão, não um resumo. Arquivo 13, última seção.
- B1118 (28/12 09:03 e 09:09, OK da Stefany; PUBLICADA 28/12 10:44 pelo chat da auditoria; chave B1118 = 0): ETIQUETA CERTA NA OFERTA — sem empréstimo novo não leva a 01 A; troca 08 A, renovação 09 A, aumento "05 O - Aumento com oferta" (etiqueta nova); zelador, janela de 24 h e B667 não recolocam a 01 A; B1064 vale com a etiqueta da oferta. Regra no arquivo 09; autorização no arquivo 14.
- 29/12 10:18 (Stefany): DATA DE NASCIMENTO, CONTA E CEP nunca se pedem a cliente já consultado; a ficha da nuvem tem. Regra no ESSENCIAIS.
- B1204 (29/12 10:03, OK da Stefany; estende a B1118; chave B1204 = 0): a 01 A SÓ PARA EMPRÉSTIMO NOVO — a nuvem não recoloca a 01 A em quem só tem aumento, troca ou renovação; link de proposta digitada fora da nuvem leva a etiqueta do produto (05 A, 08 P, 09 P). Regra no arquivo 09.
- B1119 (28/12 09:03 e 09:09, OK da Stefany; PUBLICADA 28/12 09:57 pelo chat da auditoria; chave B1119 = 0): LEMBRETE BEM EXPLICADO pelo WhatsApp Web, 1 vez, 2 h depois, para quem recebeu a oferta da B1099 e não mandou o SIM no Zap. Regra no arquivo 09; autorização no arquivo 14.
- B1116 (28/12 08:14, "beleza" da Stefany; em construção pelo chat da auditoria): A CONTAGEM DOS 90 DIAS SEGUINDO O ARQUIVO "AVISO DE PRAZO DE RECEBIMENTO" — soma por telefone, telefone conferido e pendentes na lista dela, dia sem banco, resumo diário com a conferência. Arquivo 14 (a regra inteira entra no 07 na publicação). Chave B1116 = 0.
- B1117 (28/12 18:09, OK da Stefany 28/12 08:14): SEIS ETIQUETAS "JÁ RECEBEU" (desbloqueio, bloqueio do banco, aviso dos 90 dias, pagamento, pós-venda, depoimento) COM A TRAVA CONTRA MENSAGEM REPETIDA, antes do Zap e da fila do WhatsApp Web; a do atendente nunca é barrada, mas conta → arquivo 09, última seção. Chave B1117 = 0.
- Regras da Stefany de 28/12 09:17 (sem número, valem já para o agente): TROCA DE CONTA DE PROPOSTA ASSINADA = 1 aviso só, na hora do pagamento · DUAS PROPOSTAS DO MESMO AUMENTO ASSINADAS = não é problema, paga uma, não avisar ninguém. Arquivo 05; resumo em ESSENCIAIS e no agente. Na nuvem: B1138 (OK dela 09:54), 1 aviso quando a proposta averba; chave B1138 = 0.
- B1141 (28/12 10:20, pedido da Stefany "O prazo nosso de liberação CLT é 60 minutos […] tem que corrigir aí no agente"; chave B1141 = 0): PRAZO DO CLT E DO FGTS = ATÉ 60 MINUTOS, nunca "24 horas" — no pedido de dados da nuvem e na resposta do agente. Regra em RESPOSTA-RAPIDA-AGENTE (bloco CLIENTE CLT) e em CLT-FGTS-FLUXO-NUVEM.
- B1142, B1143 e B1144 (28/12, engenheiro da nuvem): retorno combinado vencido é sempre chamado; troca do C6 que cai com "não localizada no CTC" leva ao agente o motivo real do refin; a régua não fala do 135, não pede desbloqueio com TBM e não conta os dias com o benefício bloqueado. Chaves = 0 desligam. Detalhe em claude/ERROS-RONDA.md (28/12 10:57).
- 28/12 10:56 (Stefany: "Sim sempre"): TROCA COM OFERTA → digitar na linha da MAIOR COMISSÃO e mandar a oferta e o link, sem perguntar de novo; um contrato por vez; Flex no C6 (portabilidade Normal com refin até a Flex 3 — ver a correção de 11:50 logo abaixo). Arquivo 13 (última seção) e arquivo 14.
- 28/12 11:13 (Stefany, com testes no banco): C6 — PORTABILIDADE NORMAL COM REFIN FLEX VALE; a tabela da portabilidade é pela taxa (Normal 1,68–1,85 · Flex 1 1,35–1,679); o refin só precisa caber no teto da ponderada; Especial só com Especial. Substitui a regra 2b (mesma família) para Normal e Flex. Arquivo 13 (última seção) e `PORTABILIDADE-REGRAS-BANCOS.md`. A nuvem ainda não foi mudada.
- ⚠️ 28/12 11:50 (CORREÇÃO, visto na análise do banco): C6 — com a portabilidade Normal o refin FLEX 3 PASSA e a FLEX 5 O BANCO BARRA depois de gravar ("tabelas correspondentes", AJUSTAR TABELA); Flex 4 também barrada (12:41) → com portabilidade Normal, NÃO digitar refin Flex 4 nem Flex 5. O simulador não mostra isso. Arquivo 13 (seção das tabelas do C6, no alto).
- 28/12 12:25 (Stefany): C6 — sempre a tabela de refin de MAIOR RENTABILIDADE; portabilidade Normal com qualquer refin e portabilidade Flex com qualquer refin que caiba na ponderada, menos a Especial. Junto com o que o banco deixou no mesmo dia: Normal vai até a Flex 3; troco abaixo de R$ 50 o banco reprova; senão, portabilidade Flex 1. Arquivo 13 (seção das tabelas do C6).
- 28/12 12:28 e 12:49 (Stefany): TAXA DE ENTRADA DA PORTABILIDADE NO C6 ABAIXO DE 1,35% → o C6 não faz, nem digitar lá; saldo voltou assim → outro banco de melhor rentabilidade, redigitar, mandar o link e explicar ao cliente; FACTA e Quali não portam Pine; não mexer no número de parcelas para a taxa caber. Arquivo 13 (última seção) e `RESPOSTA-RAPIDA-AGENTE.md`.
- **28/12/2026 13:45 — Daycoval e Quero Mais não fazem troca** ("Não usamos nem Daycoval, nem Quero Mais para fazer troca"): bancos da troca só C6, FACTA e Quali → arquivo 13 (seção "Daycoval e Quero Mais: sem portabilidade"), `PORTABILIDADE-REGRAS-BANCOS.md` (alto do arquivo) e `RESPOSTA-RAPIDA-AGENTE.md`.
- B1172 (28/12 16:25, pedido da Stefany 28/12 15:31): CONTA DO CLAUDE QUE NÃO COMEÇA PERDE A VEZ EM 3 MINUTOS — a outra assume no mesmo minuto e os clientes voltam para a fila; as duas fora → os clientes ficam guardados e ela é avisada → arquivo 10, última seção.
- B1175 (28/12 16:54, OK da Stefany 28/12 16:52): FILA GRANDE ABRE MAIS AGENTES NA HORA — quem acabou de pegar um cliente não conta como livre; mais de 5 na fila → até 3 agentes no mesmo minuto → arquivo 10, última seção.
- B1116 NO AR desde 28/12 16:55 (OK da Stefany 28/12 08:14): CONTAGEM DOS 90 DIAS — soma as propostas do mesmo telefone, confere o telefone (o que não serve vai para a lista dela), pula dia sem banco (31/12, Carnaval, Corpus Christi) e manda um resumo às 19h → arquivo 07, última seção.
- **28/12/2026 19:31 — "AJUSTAR DADOS BANCÁRIOS" = pedir o extrato de empréstimo** (a conta tem que ser a mesma do INSS) → arquivo 05, última seção.
- **29/12/2026 14:06 — "AJUSTAR DADOS BANCÁRIOS" e o cliente sem acesso à conta do INSS** → não insistir no banco antigo: resposta rápida bancos_aceitos, qualquer conta que ele já tenha em banco que o C6 aceita → arquivo 05, última seção.
- **29/12/2026 09:34 — CADA TROCA TEM O SEU DESBLOQUEIO E A SUA ANUÊNCIA [B1202]** (3 trocas = 3 desbloqueios e 3 anuências, uma de cada vez) → arquivo 13, logo depois da B757.
- **29/12/2026 11:25 — SOBROU MARGEM: 01 J SÓ DEPOIS DE AVERBAR OU PAGAR, nunca na assinatura nem na aprovação; entrante com sobra = 01 T Entrante pode pegar mais [B1201, B1224]**; a margem se confere no FullConsig e no Multicorban → arquivo 08, última seção.
- **29/12/2026 10:26 — OFERTA SEMPRE COMPLETA, COM O AUMENTO [B1216]** (trocas + aumento; empréstimo novo + aumento de bônus; o código da nuvem espera o OK dela) → arquivo 04, penúltima e última seções.
- **29/12/2026 10:48 — SEM LIGAÇÃO em aumento, troca e empréstimo novo abaixo de R$ 5 mil [B1219]**, tudo pelo chat; e liberação do CLT no C6 e login da Presença não viram mais tarefa → RESPOSTA-RAPIDA e arquivo 04.
- **29/12/2026 10:57 — TBM COM MARGEM: TENTAR O DESBLOQUEIO AGORA** (procedimento normal com o vídeo); o 135 só se o INSS não deixar, para saber o dia que completa 60 dias da alteração → arquivo 07. Responde a pergunta que estava aberta desde 28/12.
- **29/12/2026 11:08 — C6, análise Corban: é só aprovar, mesmo com documento desmarcado na tela** (aprovador 1.1; só segura novo acima de R$ 30 mil, nome ou valor diferente, cartão ou saque, proposta aberta por outra pessoa e recado de golpe) → arquivo 07, B538.
- **29/12/2026 — A 01 J SÓ DEPOIS DE AVERBAR OU PAGAR; ENTRANTE COM SOBRA = 01 T [B1224].** Aprovado que espera desbloqueio ou anuência fica só com a 01 D. Entrante com sobra recebe a 01 T Entrante pode pegar mais. Quem recebeu a 01 J na aprovação é conferido no banco, até 6 a cada 10 minutos.
- **29/12/2026 — SEM LIGAÇÃO, CLT FORA DA LISTA E TAREFA QUE O BANCO JÁ RESOLVEU [B1219].** Tarefa de ligar de aumento, troca ou empréstimo abaixo de R$ 5 mil volta ao agente para resolver no chat; pedido do CLT ao gerente não vira tarefa; anuência feita e proposta paga ou cancelada fecham sozinhas.
- **29/12/2026 — BLOQUEIO POR TBM: TENTA O DESBLOQUEIO AGORA, COM O VÍDEO [B1223].** A tarefa do agente passou de "não mandar desbloqueio" para "mandar agora, com o vídeo"; o 135 fica para quando o INSS não deixar.
- **29/12/2026 — O AUMENTO SEMPRE JUNTO [B1216].** Oferta completa com as trocas e o aumento, e bônus do aumento em todo link de empréstimo novo, inclusive no Quali e no digitado pelo agente. A ficha do cliente não se perde mais antes do cálculo; oferta velha ou link vencido não seguram por 30 dias; de 10 em 10 min a nuvem refaz quem ficou sem.
- **29/12/2026 — O VÍDEO DA PORTABILIDADE, DEPOIS DA ANUÊNCIA [B1217].** Na assinatura vai uma mensagem curta. Quando o cliente faz a anuência da portabilidade, vai o prazo com a data, o vídeo e o compromisso contra a oferta do banco antigo. Anuência pendente segura as mensagens de Dia.
- **29/12/2026 — CASO EM ANDAMENTO: A NUVEM NÃO RECOMEÇA POR CIMA DA NOTA DO AGENTE [B1218].** Cliente que escreve depois de 12 h com retorno combinado, pendência ou trava em nota do agente das últimas 48 h vai direto ao agente, sem boas-vindas e sem oferta repetida.
- **30/12/2026 — PENSÃO QUE ACABA ANTES DAS 108 PARCELAS [B1333].** A troca vai direto na FACTA, no maior prazo que termina antes da extinção da cota (96x, 84x, 72x, 60x ou 48x); o que ela não faz, no C6 em 96x. O agente não para mais para perguntar à Stefany; só a que já anda no banco vira tarefa dela. Arquivo 13.
- **29/12/2026 — CANCELAR NO C6 A PROPOSTA SEM ASSINATURA EM QUE O PRAZO PASSA DO FIM DA PENSÃO [B1214].** O comando da B977 aceita mais um motivo, com as mesmas travas: CANCELAR C6 <nº> PRAZO PASSA DO FIM DA PENSÃO. Assinada nunca.
- **29/12/2026 — TROCA DE QUEM TEM 72 ANOS OU MAIS [B1211].** Na FACTA a troca vai no maior prazo que a idade permite: 96x com 72 anos, 84x com 73, 72x com 74, 60x com 75 e 48x com 76. Sem tabela nesse prazo, tenta o de baixo uma vez.
- **29/12/2026 — PEDIDO DE AUMENTO LIDO COM ATRASO NÃO DIGITA EM DOBRO [B1208].** Antes de digitar o aumento a pedido do agente, a nuvem olha se há nota dele mais nova mandando não digitar ou aumento vivo do mesmo CPF, banco e benefício nas últimas 48 h.
- **29/12/2026 — "QUERO PORTABILIDADE" NÃO É ACEITE DO EMPRÉSTIMO NOVO [B1209].** Fala que cita outro produto, cancelamento ou pedido de conversa vai ao agente, em vez de digitar o empréstimo.
- **29/12/2026 — O LINK DA TROCA DIGITADA PELO AGENTE NÃO É SEGURADO PELA MARGEM DO EXTRATO [B1210].** Na troca e na renovação só conta o que a parcela aumenta em relação aos contratos quitados.
- **29/12/2026 — TROCA SIMULADA SEM OFERTA NÃO É NEGÓCIO EM ANDAMENTO [B1207].** "sem_previa" (nenhum contrato teve oferta) não segura mais o retorno de sem margem.
- **29/12/2026 — DOCUMENTO QUE O ROBÔ JÁ ANEXOU SAI DA FILA [B1206].** Vale também a hora em que o robô anexou, e não só a do pedido: a proposta não fica 48 h na fila chamando o agente a cada foto.
- **29/12/2026 — "ATÉ AMANHÃ" NÃO É "VOU ASSINAR DEPOIS" [B1205].** "Até amanhã" sozinho deixou de contar como adiamento da assinatura, e depois do "me diz um horário" só vale fala com hora ou de adiar.
- **29/12/2026 — "O OUTRO LINK PODE DESCONSIDERAR" SÓ QUANDO É DO MESMO PRODUTO [B1212].** No aviso de aprovado, a frase não sai mais quando o outro link é de outro produto (aumento, troca, renovação).
- **29/12/2026 — O BANCO RESERVA RESPEITA A NOTA DO AGENTE E O BANCO QUE JÁ REPROVOU [B1213].** Daycoval não saiu: antes de simular no banco reserva, a nuvem para se há nota do agente mandando não digitar, e pula o banco que reprovou o CPF há menos de 30 dias.
- **29/12/2026 12:57 — MEU INSS COM "DADOS DIFERENTES OU INCOMPLETOS NO CADASTRO"** → o nome tem de estar igual no INSS e na Receita Federal; sem isso o desbloqueio não anda. Descobrir qual está errado (aviso do aplicativo, 135, RG), corrigir e só então desbloquear. Vale para todos → arquivo 07, última seção; resposta rápida `cadastro_inss`.
- **29/12/2026 — A COBRANÇA DIÁRIA DE DESBLOQUEIO E ANUÊNCIA NÃO PULA NINGUÉM [B1227].** Quem falta desbloquear ou confirmar é cobrado todo dia até fazer. Saíram cinco furos: marca de "situação mudou" que durava o dia inteiro, proposta com mais de 35 dias fora da lista, "bloqueado na concessão" valendo para quem já passou dos 90 dias, nota antiga do agente segurando para sempre e aviso do banco vencido.
- **29/12/2026 — O PEDIDO "AVERBAR NO C6" CHEGA AO ROBÔ, GOLPE NÃO VOLTA AO AGENTE E DOCUMENTO QUE SÓ ENTRA PELO LINK [B1228].** "ROBO: averbar no C6 a proposta <nº>" virou ordem de verdade (antes ia para uma fila que ninguém executa); cliente que diz que desbloqueou é achado também pela esteira do C6; telefone com golpe aberto fica inteiro com a Stefany; documento em proposta do C6 ainda sem assinatura não ocupa mais a aba; IN100 com transferência de benefício sai como bloqueado; TBM leva a data dos 60 dias; a régua não diz que o banco está pedindo o saldo com o benefício preso.
- **29/12/2026 — A CONTAGEM DE QUEM TROCOU O BANCO DO BENEFÍCIO (TBM) [B1229].** Proposta assinada, parada pelo TBM: 1 mensagem por semana; nos 7 últimos dias, 1 por dia útil; no dia, "chegou o dia" com o vídeo; depois, a cobrança diária. Sem o dia, conta desde a proposta e pede a data do 135. Etiqueta na hora: 01 U TBM com data, 01 V TBM sem data, com o dia, a data da proposta e o valor no contato do Zap.
- **29/12/2026 — O AUMENTO QUE SÓ APARECEU NA OFERTA COMPLETA PODE SER OFERECIDO DE NOVO [B1230].** A oferta completa mostrou as trocas e o aumento, o cliente escolheu só as trocas, e o aumento ficava preso em "junto": o pedido OFERTA AUMENTO do agente era recusado para sempre. Agora, mostrado há mais de 6 horas e sem proposta do aumento, o pedido vale e a oferta padrão sai, simulada de novo no banco certo da idade. Há menos de 6 horas, a nuvem explica: o cliente quis → AUMENTO; não respondeu → esperar.
- **29/12/2026 — O SEGUNDO BANCO FUNCIONA MESMO QUANDO O AGENTE DIGITOU FORA DA NUVEM [B1245].** Com o pedido parado, o SEGUNDO BANCO procura no New Corban o empréstimo novo do mesmo CPF, benefício e parcela, sem assinatura, de até 7 dias: a mais nova vira a atual, com a conta dela, e as outras contam como antigas. E contrato pago há menos de 20 dias não trava mais a digitação quando a margem lida no banco há menos de 24 horas cobre a parcela; proposta sem assinatura com mais de 72 horas também não (menos C6 com C6). Nada é cancelado.
- **29/12/2026 — A RESPOSTA PRONTA NÃO SOMA ALTERNATIVAS NEM PEDE ASSINATURA DO QUE JÁ FOI ASSINADO [B1236].** "Quanto vou receber?" com uma proposta do C6 já assinada (a esteira mostra, o New Corban ainda não), ou com dois empréstimos do mesmo benefício e da mesma parcela, vai ao agente. Antes a nuvem somava os dois e dizia um valor que não existe.
- **29/12/2026 — A CONTAGEM DO TBM RESPEITA A NOTA DE MARGEM USADA [B1246].** Nota de qualquer pessoa da equipe, dos últimos 45 dias, que diga que a margem acabou segura a contagem e tira a etiqueta. Antes só valia nota do agente ou do engenheiro, com três palavras. Frase com "se", "caso" ou "quando" e a parte "Próximo:" não contam.
- **29/12/2026 — QUEM RECUSOU NÃO RECEBE TOQUE DO LINK, BÔNUS NEM LEMBRETE DO AUMENTO [B1231].** A nota do agente com ⛔ e recusa ("só voltar se ela escrever", "não insistir", "recusou de novo", "até ela mostrar interesse") segura o toque do link da manhã, o bônus do aumento e a oferta de quem não fechou. O agente anotou que o cliente não quer o aumento → o aumento para. O que vem depois de "Próximo:" é plano e não conta. O cliente escreveu depois da nota → volta a valer.
- **29/12/2026 — QUEM ASSINOU NO C6 PARA DE SER COBRADO PELO LINK ANTIGO DE OUTRO BANCO [B1248].** As outras propostas do C6 que ainda aparecem sem assinatura no New Corban também são conferidas na esteira do C6. Assinada lá → a nuvem encerra a cobrança do link antigo, com nota.
- **29/12/2026 — FACTA COM DÍVIDA: O MOTIVO FICA ESCRITO E A STEFANY RECEBE UMA LINHA [B1247].** A FACTA baixou o valor depois do link e as observações falam em inadimplência, atraso ou retenção → a nuvem põe o motivo e o valor da dívida na nota e no chamado do agente, pede que ele escreva o mesmo na proposta nova, e avisa a Stefany uma vez, no resumo, sem virar tarefa. Nada muda para o cliente.
- **29/12/2026 — O PEDIDO DO AGENTE É LIDO MAIS RÁPIDO [B1238].** A nuvem lê primeiro as conversas em que o agente terminou e ela ainda não leu, e não as mais novas. Na simulação de um dia cheio, a espera máxima caiu de 6 para menos de 3 minutos. Do 3º pedido recusado em 30 minutos em diante, o motivo vai em nota na conversa.
- **29/12/2026 — NÃO PEDE O CPF A QUEM JÁ DEU [B1239].** Cliente que voltou em conversa nova e já tem o CPF guardado neste telefone não recebe o pedido do CPF: o agente é chamado com a fala dele. Das 9h às 12h de 29/12, 11 dos 34 pedidos de CPF foram para quem já tinha dado.
- **29/12/2026 — POUPANÇA E CORRENTE DO MESMO NÚMERO NÃO SÃO A MESMA CONTA [B1240].** O pedido que diz o tipo da conta passa a valer quando a proposta mostra o outro tipo. Antes voltava "é a MESMA conta". Proposta assinada continua sem redigitar.
- **29/12/2026 — ALARME FALSO: "ELA PODE BLOQUEAR O EMPRÉSTIMO" [B1241].** O vigia (B829) separa o risco explicado ao cliente (a transferência, o INSS… pode bloquear o empréstimo) do convite a bloquear a gente, e o registro traz o trecho em volta.
- **29/12/2026 — ALARME FALSO: "A SUA ASSINATURA JÁ ENTROU, NÃO PRECISA ABRIR LINK" [B1242].** O vigia (B829) reconhece a frase também com o produto e o valor no meio. Com negação ("ainda não entrou") continua acusando.
- **29/12/2026 — TROCA QUE FALHA DEPOIS DA ESPERA CHAMA O AGENTE NA HORA [B1243].** O banco respondeu "falha de conexão" depois do minuto de espera e o pedido ficava parado em "digitado", sem ninguém saber. Agora vira erro, chama o agente uma vez e, se a falha foi de conexão e nenhuma proposta nasceu, libera a nova tentativa.
- **29/12/2026 — A CESTA NÃO OFERECE DE NOVO O AUMENTO QUE JÁ FOI ASSINADO [B1244].** A nuvem confere no New Corban se há aumento assinado depois da oferta completa. Só faltava ele → não chama o agente; falta também uma troca → chama só pela troca.
- **29/12/2026 — O LINK AUTOMÁTICO RESPEITA A NOTA DO AGENTE [B1237].** "⛔ NUVEM: não mandar link nenhum do C6" escrito depois de a proposta nascer segura o envio automático do link. A nuvem olha de novo em 15 minutos. Nota de antes, ou de outra proposta, não segura.
- **29/12/2026 — A CENTRAL DOS BANCOS (CIP) PEDIU PARA REFAZER: A NUVEM REFAZ A TROCA E AVISA O CLIENTE [B1251].** ECTC0225 ("Conteúdo na evidência não corresponde ao informado"), em qualquer banco: a nuvem digita a mesma troca de novo, com os mesmos contratos, o mesmo saldo e a mesma taxa, das 8h às 20h, junta os outros contratos do cliente que caíram pelo mesmo motivo e manda o link novo com o aviso. Até 3 vezes por contrato. Se a antiga ainda estiver viva no C6 e a nova não couber, tenta mais uma vez quando ela cair. Não refaz: etiqueta 00 K, nota do agente que proíbe, cliente que desistiu, outra troca viva do contrato; aí o agente recebe o motivo. Na troca do C6 o campo do documento passa a levar o CPF do cliente (SSP, 01/02/2026), como nos empréstimos novos; antes ia vazio e o New Corban preenchia com um padrão.
- **29/12/2026 — O LEMBRETE DE QUEM NÃO ASSINOU EM DIA, COM A PROPOSTA E O VALOR CERTOS [B1250].** Um por cliente: vale a digitação mais nova, com o que o cliente recebe de verdade, e primeiro quem nunca foi lembrado. Detalhes na situação 06.
- **29/12/2026 — A NUVEM LÊ A ÚLTIMA CONVERSA DO CLIENTE, MESMO DEPOIS DE FECHADA [B1266].** A nota `⛔ NUVEM: não mandar link da <nº>` e o pedido de SAIR valem mesmo com a conversa fechada. Detalhes na situação 06.
- **29/12/2026 — O QUALI DEVOLVEU O PAGAMENTO: O ROBÔ REAPRESENTA SOZINHO NA CONTA DA PROPOSTA [B1272].** Na hora de pagar, o Quali troca a conta da proposta pela conta do INSS; se ela não recebe, o pagamento volta ("Reapresentação de Pagamento") e a nuvem não reconhecia esse retorno. Agora ela manda o robô 18.13 reapresentar por PIX na conta da proposta assinada, uma vez por retorno, das 6h às 22h. Conta provisória da Caixa, incompleta ou que já voltou: a nuvem pede outra conta ao cliente (texto de sempre, das 8h às 21h) e chama o agente. Etiqueta 00 K: não reapresenta e avisa a Stefany. O robô não conseguiu em 3 vezes, ou o banco não confirmou em 45 min: 1 item na lista dela.
- **29/12/2026 — O WHATSAPP WEB SAI PELO ZAP RESPONDER (ATENDIMENTO 8; RESERVA 11 E 12) [B1277].** O que ia para a tela do WhatsApp Web (avisos da Stefany, cobranças com a janela fechada, pedidos do agente) sai pela API do Zap no Atendimento 8, sem o computador. Uma mensagem por minuto, no máximo 60 por hora. O 8 falhou: 11, depois 12; os três fora: volta para a tela. Liga por partes na kv b1277_fase (0 tela, 1 só avisos dela, 2 tudo). Detalhes na situação 09.
- **29/12/2026 — DOCUMENTO NA HORA, NA CONVERSA CERTA, E APROVAÇÃO DO QUALI COM A DATA E O VÍDEO [B1282].** Cliente mandou a foto do documento: entra no banco na hora, em qualquer conversa dele. O Quali aprovou: sai na hora a mensagem padrão com a data e o vídeo. Detalhes na situação 06.
- **29/12/2026 — BÔNUS DO AUMENTO SEMPRE DEPOIS DA APROVAÇÃO, PARA TODO CLIENTE QUE PODE [B1283].** 5 minutos depois da mensagem de aprovado, a nuvem oferece o aumento de salário a quem ainda não recebeu a oferta. Detalhes na situação 04.
- **29/12/2026 20:08 — MARGEM EXCEDIDA DEPOIS DO DESBLOQUEIO = pedido de outro banco no INSS [B1287]:** o cliente não confirma o que não é nosso, desbloqueia de novo e confirma só o nosso, um passo por mensagem. Detalhes na situação 07.
- **29/12/2026 — 31/12 VALE COMO DIA DA LIBERAÇÃO DOS 90 DIAS [B1286].** Quem completa os 90 dias em 31/12 é chamado para desbloquear em 31/12 às 6h; o dinheiro pode cair no mesmo dia ou no próximo dia de banco. Detalhes na situação 07.
- **30/12/2026 — O DIA DO DESBLOQUEIO É O DIA 91, MESMO EM FERIADO OU FIM DE SEMANA.** "Chegou o dia" às 6h em DDB + 91, sem empurrar. ⛔ Não dizer quando o dinheiro cai em feriado, sábado, domingo e 31/12 (Stefany 30/12 15:01: "Nem que sim, nem que antes, nem que depois"). Na nuvem: B1353. Detalhes na situação 07.
- **29/12/2026 — A CIP RECUSOU A TROCA NO C6: PRIMEIRO OUTRO BANCO, SENÃO OUTRO DIA [B1279].** Não coube na FACTA nem no Quali → o cliente é avisado do erro da CIP e a nuvem refaz no C6 às 9h do próximo dia útil. Detalhes na situação 13.
- B1307 (30/12, engenheiro, falha 5858): "⛔ NUVEM: não mandar cobrança, vídeo, link nem régua, até ela escrever" SEGURA A RÉGUA DA PORTABILIDADE. Arquivo 13. Chave B1307 = 0.
- B1308 (30/12, engenheiro, falha 5853): LIGAÇÃO POR EMERGÊNCIA DE SAÚDE FICA NA LISTA DA STEFANY, nunca é tratada como venda. Arquivo 09. Chave B1308 = 0.
- B1309 (30/12, engenheiro, falha 5857): "SAIU pelo WhatsApp Web" DEPOIS DA PROMESSA CONTA COMO ENTREGA. Arquivo 09. Chave B1309 = 0.
- B1312 (30/12, engenheiro, falha 5854): FOTO, ÁUDIO OU ARQUIVO SÓ COM O MENU DO ZAP DEPOIS = CLIENTE SEM RESPOSTA. Arquivo 09. Chave B1312 = 0.
- B1313 (30/12, auditoria, publicada pelo engenheiro, falha 5875): O AVISO DO PRAZO DA PORTABILIDADE E A MENSAGEM COM O LINK NÃO SÃO OFERTA NOVA; quem já assinou não recebe "ainda tem interesse na simulação?". Arquivo 06 (B928). Chave B1313 = 0.
- B1314 (30/12, engenheiro, falha 5866): EXTRATO JÁ LIDO PELA NUVEM NÃO SE PEDE DE NOVO por causa da margem negativa da consulta; o agente é chamado. Arquivo 09. Chave B1314 = 0.
- B1315 (30/12, engenheiro, falha 5864): PROPOSTA COM MARGEM FRUSTRADA (B700) NÃO GERA TAREFA DE DESBLOQUEIO, nem 00 B, nem 01 R. Arquivo 09. Chave B1315 = 0.
- B1317 (30/12, engenheiro, falha 5888): PDF COM ESPAÇO NO NOME TAMBÉM É LIDO. Arquivo 13. Chave B1317 = 0.
- B1318 (30/12, engenheiro, falhas 5894 e 5682): DOIS CPFs NO MESMO TELEFONE: a OFERTA AUMENTO vale para quem foi consultado por último. Arquivo 09. Chave B1318 = 0.
- B1319 (30/12, engenheiro, falha 5891): MENU DO BOT DO ZAP NÃO ESCONDE O PEDIDO DO CPF; sem simulação não sai "alguma dúvida sobre a simulação?". Arquivo 09. Chave B1319 = 0.
- B1322 (30/12, engenheiro, falha 5896): QUEM JÁ CONFIRMOU QUE RECEBEU NÃO É PERGUNTADO DE NOVO "já caiu?", e o "1" dessa pergunta não é aceite do valor extra. Arquivo 08. Chave B1322 = 0.
- B1326 (30/12, engenheiro, falha 5900): A COBRANÇA DE OUTRA PESSOA PARA NESTE TELEFONE quando o agente escreve o nome na ordem ("não mandar mais a cobrança do Roque aqui"). Arquivo 09. Chave B1326 = 0.
- B1324 (30/12, engenheiro, falha 5898): "TUDO FEITO" DEPOIS DO LINK DE ASSINATURA É A ASSINATURA, não o desbloqueio. Arquivo 09. Chave B1324 = 0.
- B1325 (30/12, engenheiro, falha 5902): QUEM RECEBEU O SEM MARGEM NÃO LEVA "ainda tem interesse na simulação?". Arquivo 09. Chave B1325 = 0.
- B1323 (30/12, engenheiro, falha 5894): A RECUSA DA OFERTA AUMENTO DIZ DE QUAL CPF É ("simulei o CPF final …"). Completa a B1318. Chave B1323 = 0.
- B1329 a B1332 (30/12, engenheiro, falhas 5925, 5917, 5924 e 5926): SILÊNCIO NÃO LEVA "PERFEITO"; QUEM ASSINOU NÃO LEVA O TOQUE DA SIMULAÇÃO; OFERTA AUMENTO ACHA O CLIENTE PELO HISTÓRICO; PEDIDO SEGUE A SIMULAÇÃO NA CONVERSA NOVA. Arquivo 09. Chaves B1329 a B1332 = 0.
- B1360 (30/12, engenheiro, falha 6165): AUMENTO DE PENSÃO QUE ACABA ANTES DAS 108 PARCELAS VAI NA FACTA, no maior prazo que termina antes. Arquivo REGRAS-ESSENCIAIS. Chave B1360 = 0.
- B1361 (30/12, engenheiro, falha 6166): TAREFA 'AJUSTE DO REFIN NO C6' SAI DA LISTA DA STEFANY quando o refin já foi ajustado ou está no `b1304_fora`. Chave B1361 = 0.
- B1362 (30/12, engenheiro, final 0190): NOTA DO AGENTE COM "NÃO fechar" SEGURA A CONVERSA quando a mensagem fala em margem usada. Chave B1362 = 0.
- **30/12/2026 — `STEFANY: RESOLVIDO` TAMBÉM FECHA A TAREFA "CLIENTE PEDIU TUDO" [B1366].** Antes ela voltava ao agente. Só fecha com a nota mais nova que a tarefa; RESOLVIDO que fala de ligação não fecha. `B1366 = 0` desliga.
- **30/12/2026 — DUAS PESSOAS NO MESMO TELEFONE: O AUMENTO RECUSADO DE UMA NÃO SEGURA O DA OUTRA [B1374]** (engenheiro, falha 6226). O pedido `OFERTA AUMENTO` do agente vale para o segundo CPF. Aumento vivo do primeiro (oferta, link, digitado) segue segurando. `B1374 = 0` desliga.
- **30/12/2026 — O EXTRATO TAMBÉM ENSINA QUEM COMPROU O CONTRATO [B1371]** (engenheiro, falha 6214; completa a B1215). Mesmo número excluído num banco "por troca de titularidade" e ativo em outro → a troca (oferta, simulação e digitação) já vai para o banco novo, por exemplo o 753 NBC, sem esperar a câmara devolver. `B1371 = 0` desliga.
- **30/12/2026 — A PRÉVIA DA TROCA NÃO OFERECE CONTRATO QUE O EXTRATO JÁ NÃO TEM [B1372]** (engenheiro, falha 6220). Contrato encerrado cujo substituto tem a mesma parcela entrava na oferta; a digitação já o recusava (B1178). Vale com o extrato lido inteiro e do mesmo benefício. `B1372 = 0` desliga.
- **30/12/2026 — A PENDÊNCIA DO EXTRATO FECHA QUANDO A OFERTA DO AUMENTO SAI [B1368]** (engenheiro, falha 6195). O extrato pedido pela B827 chegou e o aumento foi para a agenda: o agente não é mais chamado por "PENDÊNCIA SEM SOLUÇÃO". `B1368 = 0` desliga.
- **30/12/2026 — AJUSTAR DADOS VELHO E JÁ RESOLVIDO NÃO É FEITO [B1369]** (engenheiro, falha 6173). Pedido com mais de 30 min, com nota mais nova do agente "⛔ NUVEM: não digitar…", não redigita: a nuvem avisa em nota. Ainda precisa → escrever o pedido de novo. `B1369 = 0` desliga.
- **30/12/2026 — SERVIDOR PÚBLICO SEM BENEFÍCIO DO INSS NÃO VAI PARA O CLT [B1375]** (engenheiro, falha 6233; aplica a B135). O cliente escreveu que é servidor, ou aposentado pelo Estado ou pela prefeitura, e a consulta não achou benefício do INSS: a nuvem manda o retorno do 07 e fecha, sem consultar o CLT. `B1375 = 0` desliga.
- **30/12/2026 — "JÁ TINHA CAÍDO" CONFIRMA O PAGAMENTO [B1377]** (engenheiro, falha 6222; completa a B685). Pergunta ou frase com "não", "ainda", "se" ou "quando" continua sem valer. `B1377 = 0` desliga.
- **30/12/2026 — O EXTRATO GUARDADO ENSINA QUEM COMPROU O CONTRATO ANTES DA CONTA DA TROCA [B1379]** (engenheiro, falha 6237; completa a B1371). A 1ª simulação já sai com o banco certo; antes só a 2ª saía. `B1379 = 0` desliga.
- **30/12/2026 — EXTRATO DISPENSADO EM NOTA NÃO É MAIS COBRADO PELO ZELADOR [B1380]** (engenheiro, falha 6239; completa a B964). Nota do agente "⛔ NUVEM: não cobrar o extrato" (ou "não pedir"), escrita depois do pedido e da última fala do cliente: o chamado diz que o extrato está dispensado e manda seguir a nota. Com "agora", "hoje", "antes de", "até" ou "enquanto" não vale. `B1380 = 0` desliga.
- **30/12/2026 — C6 COM A FORMALIZAÇÃO CONCLUÍDA NÃO CHAMA PARA ESCOLHER DOCUMENTO, MESMO COM LEITURA ATRASADA [B1381]** (engenheiro, falha 6245; completa a B1295). Leitura da esteira de 30 min a 6 h: vale se o New Corban, lido na hora, também não pede documento. `B1381 = 0` desliga.
- **30/12/2026 — A AVALIAÇÃO E A W40 ENXERGAM O PAGO COM TROCA EM ANDAMENTO [B1382]** (engenheiro, falha 6243). Qualquer proposta paga do mesmo CPF nos últimos 20 dias (também o aumento) libera e põe a 01 G; sem pago continua barrado. `B1382 = 0` desliga.
- **30/12/2026 — EXTRATO QUE NÃO DEU PARA REFAZER A TROCA NÃO AFIRMA QUE O LINK VALE [B1383]** (engenheiro, falha 6249; completa a B947). Depois de 12 tentativas, o aviso ao agente manda conferir no New Corban se a proposta está viva antes de falar do link. `B1383 = 0` desliga.
- **30/12/2026 — "SE O C6 GERAR O LINK, PODE MANDAR" LIBERA O LINK [B1384]** (engenheiro, falha 6255; completa a B1276 e a B1342). A nota do agente que libera o link não é mais barrada por "não digitar outra troca" na mesma nota. "Não/só pode mandar", liberação com prazo ou condição depois, link antigo e "não mandar link" seguem segurando; a digitação não muda. `B1384 = 0` desliga.
- **30/12/2026 — AJUSTAR DADOS COM "NÃO DIGITAR" NA MESMA NOTA SÓ GUARDA [B1385]** (engenheiro, falha 6257; completa a B950). Sem proposta no pedido, os dados ficam guardados para a próxima proposta e a nuvem avisa em nota; não digita. "Não digitar outra", "pelos 30 minutos" ou ordem com alvo (a troca, o aumento) seguem como antes. A conta sem a palavra "poupança" vai como corrente: escrever `poupança` no pedido. `B1385 = 0` desliga.
- **30/12/2026 — A CONTA QUE O CLIENTE INFORMOU VALE TAMBÉM PARA A PROPOSTA REFEITA [B1386]** (engenheiro, falha 6258; completa a B1134). COM CARÊNCIA e outros pedidos depois do link usavam a conta velha do sistema. A conta informada volta por 7 dias, só para o mesmo CPF. `B1386 = 0` desliga.
- **30/12/2026 — "CONFIRMOU QUE RECEBEU" NA NOTA, COM O NÚMERO DA PROPOSTA, ENCERRA O "JÁ CAIU?" [B1387]** (engenheiro, falhas 6259, 6260 e 6262; completa a B987 e a B1377). A nota precisa trazer, na mesma linha, a confirmação e o número da proposta paga. A fala do cliente "foi feito o crédito", "foi creditado" ou "foi depositado" também confirma; com "não", "ainda", "se", "quando" ou pergunta, não. `B1387 = 0` desliga.
- **30/12/2026 — OFERTA DE AUMENTO AGENDADA NÃO SAI POR CIMA DE AUMENTO JÁ DIGITADO [B1388]** (engenheiro, falha 6266; completa a B966). Na hora da oferta agendada depois do pago, a nuvem lê as propostas do CPF: aumento vivo de até 48 h, com link, no Quali ou na FACTA → não oferece outro e passa a acompanhar a assinatura desse, mesmo em outro benefício. `B1388 = 0` desliga.
- **30/12/2026 — "CONFIRMOU ÀS HH:MM QUE CAIU" NA NOTA TAMBÉM ENCERRA O "JÁ CAIU?" [B1389]** (engenheiro, falha 6271; completa a B1387). Na mesma linha do número da proposta: "confirmou (às HH:MM) que caiu / já tinha caído", "confirmou às HH:MM que recebeu o dinheiro" ou "confirmou às HH:MM ("Já tinha caído")". Com "não", "ainda não" ou "falta", não vale. `B1389 = 0` desliga.
- **30/12/2026 — FACTA DIGITADA COMO POUPANÇA QUE APARECE "CORRENTE" NO NEW CORBAN NÃO SE REDIGITA [B1390]** (engenheiro, falha 6281; completa a B1240). O New Corban troca o tipo sozinho na volta do banco. Com essa troca escrita nas observações, a nuvem não refaz e explica. O tipo gravado na FACTA só se vê na tela dela. `B1390 = 0` desliga.
- **30/12/2026 — EXTRATO QUE CHEGA COM AUMENTO EM ANDAMENTO TAMBÉM REFAZ A CONTA DA TROCA [B1391] · REAÇÃO NA CONVERSA NOVA NÃO REABRE A VELHA [B1392]** (engenheiro, falhas 6284 e 6285; completam a B947 e a B1192, sem regra nova). (1) O PDF lido fora do caminho normal (B1306) só era guardado; agora a troca já digitada e não assinada entra na conferência pela taxa real. (2) Cliente respondida na conversa nova que só reagiu (❤️, 👍) não conta como "falou por último". `B1391 = 0` e `B1392 = 0` desligam.
- **30/12/2026 — C6 EM "VALIDAR COMISSAO" AINDA NÃO ESTÁ ASSINADA [B1393]** (engenheiro, falhas 6290 a 6292; completa a B1335, sem regra nova). É etapa ANTES do link. Na esteira, "AND · VALIDAR COMISSAO" sem "CONCLUÍDO" não trava mais o AJUSTAR DADOS nem o CANCELAR C6 de conta errada. `B1393 = 0` desliga.
- **30/12/2026 — AUTORIZAÇÃO DE TROCA COM PROPOSTA ABERTA FICA NA LISTA DA STEFANY [B1394] · CLIENTE ENTREGUE A UMA SESSÃO SÓ [B1395]** (engenheiro, falhas 6295 e 6293; completam a B952/B1215 e a B1007, sem regra nova). (1) A nota `STEFANY: PENDENTE — autorizar…` que fala de troca ou portabilidade e cita proposta sem assinatura ou aberta não volta mais ao agente. (2) A posse do cliente é gravada num comando só; se outra sessão já o tem, a chamada espera. `B1394 = 0` e `B1395 = 0` desligam.
- **31/12/2026 — PROPOSTA SEM NÚMERO, PARADA HÁ MAIS DE 72 H, NÃO TRAVA A CONSULTA DO CLIENTE JÁ PAGO [B1396] · TEXTO DO CLT DE MADRUGADA DIZ "HOJE CEDO" [B1397]** (engenheiro, falhas 6301 e 6300; completam a B560 e a B789, sem regra nova). (1) Vale só para proposta sem número, sem link e sem status do banco, e só se não houver outra em andamento. (2) Da meia-noite às 6h a consulta é no mesmo dia. `B1396 = 0` e `B1397 = 0` desligam.
- **31/12/2026 — "SÓ VALE SE VOCÊ LIBERAR NO MEU INSS" NÃO É DESACONSELHAR [B1398]** (engenheiro, falhas 6302 e 6303; completa a B829 e a B102, sem regra nova). É a explicação de segurança a quem pediu cancelamento. "Só vale se…" com outro final continua acusando. `B1398 = 0` desliga.
- **31/12/2026 — CLT: OUTRO CPF COM A CONSULTA MARCADA OU EM ANDAMENTO → VALE O NOVO [B1399]** (engenheiro, falha 6304; o mesmo que a CLT_AGPRESO e a CLT_CPFRE já fazem nos outros passos, sem regra nova). Só quando o cliente escreve um CPF válido e diferente. `B1399 = 0` desliga; contador `b1399_cpf`.
- **31/12/2026 — CLT: CONSULTAR CPF DO AGENTE COM OUTRO CPF, COM A CONSULTA ESPERANDO O DATAPREV → CONSULTA CLT DO NOVO, NÃO INSS [B1400]** (engenheiro, completa a B1399 e a B1121, sem regra nova). Com a consulta já em andamento, o pedido do agente continua sem mexer nela (B1121). `B1400 = 0` desliga.
- **31/12/2026 — SEM O LINK NA NUVEM, NOTA QUE PROÍBE O LINK + RETORNO MARCADO SEGURAM A CHAMADA DO TOQUE DO LINK [B1401]** (engenheiro, falha 6309; completa a B1231 e a B978, sem regra nova). Vale a nota do agente mais nova que a última fala do cliente, com "não mandar o link" de uma proposta e RETORNO COMBINADO ainda valendo. Falta um dos dois → chama o agente, como antes. `B1401 = 0` desliga; contador `b1401_link`.
- **31/12/2026 — A RENOVAÇÃO OU A TROCA QUE A NUVEM DIGITOU NÃO SAI DE NOVO COMO "EMPRÉSTIMO NOVO" [B1402]** (engenheiro, falha 6310; completa a B490, sem regra nova). O pedido do empréstimo novo continua esperando a proposta dele. `B1402 = 0` desliga; contador `b1402_outra`.
- **31/12/2026 — RÉGUA DA PORTABILIDADE, DIA 2: "OK", "QUERO", "PODE", "CLARO" OU 👍 À PERGUNTA "QUER QUE EU TE EXPLIQUE COMO PEDIR?" VALEM COMO O SIM [B1403]** (engenheiro, falha 6326). Só quando a nossa última mensagem é essa pergunta e ninguém respondeu depois, das 8h às 21h. Não vale como aceite de proposta. `B1403 = 0` desliga; contador `b1403_ok`.
- **31/12/2026 — OFERTA <n> DO AGENTE COM ESCOLHA JÁ REGISTRADA → A TROCA NOVA ENTRA PELO CAMINHO DO PEDIDO TROCA [B1404]** (engenheiro, falha 6324; completa a B797 e a B644, sem regra nova). Opção nova que não é troca continua recusada. `B1404 = 0` desliga; contador `b1404_mais`.
- **31/12/2026 — CHAMADA GUARDADA DE UMA FALA QUE O AGENTE JÁ RESPONDEU NÃO VOLTA PARA A FILA [B1405]** (engenheiro, falhas 6312, 6321 e 6322; completa a B1007 e usa a medida da B900, sem regra nova). Nota do agente 15 s ou mais depois da última fala do cliente, e depois da chamada. Aviso da nuvem ou do banco, sem fala do cliente, volta como antes. `B1405 = 0` desliga; contador `b1405_visto`.
- B1406 (engenheiro 31/12): "boa noite" e "boa tarde" são cumprimento, não horário combinado. `B1406 = 0` desliga.
- B1407 (engenheiro 31/12): renovação ou troca digitada no mesmo minuto não para a nova tentativa do aumento (B1041). `B1407 = 0` desliga.
- B1408 (engenheiro 31/12): "liberar o meu contrato" na explicação ao banco antigo não é oferta nova (completa a B1313). `B1408 = 0` desliga.
- B1409 (engenheiro 31/12): depois do "nenhum banco conseguiu" ou "a troca não vai dar certo", sem outra oferta, não sai o toque da simulação da manhã. `B1409 = 0` desliga.
- B1410 (engenheiro 31/12): na CESTA, troca em ANDAMENTO com outra proposta do mesmo link sem assinar não conta como assinada. `B1410 = 0` desliga.
- B1411 (engenheiro 31/12): `PEDIDO À NUVEM: NASCIMENTO` → a nuvem escreve na nota interna a data de nascimento da ficha, para o agente simular pelo conector sem pedir ao cliente. `B1411 = 0` desliga.
- B1412 (engenheiro 31/12): o ACOMPANHAMENTO DO DIA não chama o agente quando a mensagem de hoje já saiu pelo WhatsApp Web, quando a nota do agente diz que não cabe porque não há proposta assinada, ou quando está paga e com o pós-venda completo. `B1412 = 0` desliga.
- B1413 (engenheiro 31/12): com a troca na contagem dos dias e sem oferta mais nova, não sai o toque da simulação da manhã. `B1413 = 0` desliga.
- B1414 (engenheiro 31/12): o follow-up da manhã não pergunta da simulação a quem já assinou quando a nota mais nova do agente traz 'assinada em dd/mm' e '⛔ NUVEM: não simular', sem fala do cliente nem oferta nossa depois. `B1414 = 0` desliga.
- B1415 (engenheiro 31/12): cliente com outra proposta nossa em andamento (outro banco ou outra parcela) → a mensagem da anuência não manda tocar em 'Não Confirmar'; pede a foto antes. `B1415 = 0` desliga. Detalhe na situação 07.
- B1416 (engenheiro 31/12): a cobrança diária do desbloqueio e da anuência respeita a ordem do agente com prazo ('⛔ NUVEM: não mandar cobrança até sábado' ou 'antes de 04/01') quando a mesma nota tem `RETORNO COMBINADO: dd/mm` de hoje em diante (é a regra B1227). `B1416 = 0` desliga.
- B1417 (engenheiro 31/12): o follow-up da manhã olha também as conversas mais novas do cliente: etiqueta 00 N posta ali, ou desfecho do agente sem fala do cliente depois, segura o toque. A nota 'AGENTE NUVEM … (sessão …) — DESFECHO: …' volta a ser lida. `B1417 = 0` desliga.
- B1418 (engenheiro 31/12): com o aumento assinado e OUTRA proposta em andamento, a pergunta 'quando cai o dinheiro' que não fala em aumento vai para o agente; a nuvem não responde 'janeiro e fevereiro'. `B1418 = 0` desliga.
- B1419 (engenheiro 31/12): "não precisa abrir o link de novo" a quem já fez a parte dele no link, com o banco ainda por confirmar, não é desaconselhar (B829). `B1419 = 0` desliga.
- B1420 (engenheiro 31/12): na cobrança diária (B1227), a nota "não tem margem" ou "não há margem" segura igual a "sem margem". "Não tem margem para outro empréstimo" não segura. `B1420 = 0` desliga.
- B1421 (engenheiro 31/12): o aviso do Não Me Perturbe não sai e a conversa não fecha quando uma nota do agente de até 48 h proíbe mensagem automática ou a do Não Me Perturbe; o agente é chamado. `B1421 = 0` desliga.
- B1422 (engenheiro 31/12): a mensagem das trocas (B1202) não cobra a anuência nem o desbloqueio da proposta cujo NÚMERO está em "⛔ NUVEM: não cobrar…" numa nota do agente de até 48 h; "já foi paga" na nota conta como paga. `B1422 = 0` desliga.
- B1423 (engenheiro 31/12): o desfecho do agente "sem troca … conversa fechada" segura o lembrete "ainda tem interesse na simulação?", igual a "sem margem" (B971), enquanto o cliente não escrever de novo. `B1423 = 0` desliga.
- B1424 (engenheiro 31/12): na troca fora do C6, com o último retorno do banco pedindo documento e sem notícia da anuência, a régua não fala em pedido do saldo, prazo nem Dias (igual à B1005 no C6). Documento aceito → a contagem começa dali. `B1424 = 0` desliga.
- B1425 (engenheiro 31/12): tarefa da nota que já começa com RESOLVIDO fecha sozinha e não vira falha; com "mas", "falta" ou "ainda", segue aberta. `B1425 = 0` desliga.
- B1426 (engenheiro 31/12): nota que começa com "STEFANY: PENDENTE — decidir a regra…" fica na lista da Stefany e não volta ao agente (completa a B952). `B1426 = 0` desliga.
- B1427 (engenheiro 31/12): foto ou arquivo do cliente, sem ele dizer que desbloqueou, não manda averbar quando a nota ⛔ mais nova do agente (até 48 h) diz "não averbar" ou que ele não desbloqueou. Banco já em AVERBE JÁ: a ordem sai. `B1427 = 0` desliga.
- B1428 (engenheiro 31/12): "Próximo: … → STEFANY: PENDENTE …" é condição e não vira tarefa; quando acontecer, o agente escreve a nota própria (igual à B967). `B1428 = 0` desliga.
- B1429 (engenheiro 31/12): o cliente recebeu o "sem margem" (ou "sem benefício") e escreveu de novo em conversa NOVA: a nuvem não fecha a conversa nova. `B1429 = 0` desliga.
- B1430 (engenheiro 31/12): "⛔ NUVEM: não … nem cobrar o desbloqueio" na nota do agente vale igual a "não cobrar o desbloqueio" na régua sem fase; só muda o registro (completa a B1087). `B1430 = 0` desliga.
- B1431 (engenheiro 31/12): na conferência das 24 h, "PENDENTE" logo depois do número da proposta ("QUA… em PENDENTE", "QUA… PENDENTE, último retorno do banco") é status do banco, não pendência nossa; "PENDENTE:" e "STEFANY:" seguem segurando (completa a ZJ_PEND). `B1431 = 0` desliga.
- B1432 (engenheiro 31/12): "TELEFONE CERTO <cpf> <telefone>" aceita o telefone de 11 números (antes o CPF engolia o 1º número e o pedido era recusado). `B1432 = 0` desliga.
- B1433 (engenheiro 31/12): FACTA com "OZ - Bloqueio geral de acessos (Natal e Ano Novo)" ao digitar é banco fechado para todos → a nuvem segue sozinha para o próximo banco da régua (B054); invalidez continua com o agente. `B1433 = 0` desliga.
- B1434 (engenheiro 31/12): "PEDIDO À NUVEM: ENCERRAR recusou o aumento…" (sem a palavra cliente antes) é encerramento certo e não vira mais falha; "o banco recusou" segue falha. `B1434 = 0` desliga.
- B1435 (engenheiro 31/12): "Feliz ano novo", "feliz Natal", "boas festas" e "boas entradas" (com "também", "pra vocês") contam como despedida, igual a "ok" e "obrigada" (B659, B1027, B1044); qualquer outra palavra na frase vale como fala do cliente. `B1435 = 0` desliga.
- B1436 (engenheiro 31/12): só medição: quando a flash da nuvem não consegue entrar no Multicorban, a falha diz em que passo parou. `B1436 = 0` desliga.
- B1437 (engenheiro 31/12): "a sua parte no banco está feita. Não precisa abrir o link nem tirar foto de novo" é aviso de que o cliente já terminou, não é desaconselhar (completa a B829). `B1437 = 0` desliga.
- B1438 (engenheiro 31/12): C6 sem leitura nova da esteira e o New Corban, lido na hora, em ANDAMENTO com ENVIO CIP ou AG SALDO → não chama o agente para escolher documento (completa a B1295 e a B1381). `B1438 = 0` desliga.
- B1439 (engenheiro 31/12): cliente com etiqueta de LOAS (com ou sem margem) que volta e só o bot respondeu: o chamado manda responder uma vez e encerrar, sem CONSULTAR CPF (B510). `B1439 = 0` desliga.
- B1440 (engenheiro 31/12): "o campo Pesquisar do Quali não apareceu" é falha de tela: a 1ª espera a nova tentativa antes de avisar a Stefany (completa a B845). `B1440 = 0` desliga.
- B1441 (engenheiro 31/12): "o banco não está mais pedindo a selfie nem o RG. Não precisa abrir o link de novo" é boa notícia, não é desaconselhar (completa a B829). `B1441 = 0` desliga.
- B1442 (engenheiro 31/12): pedido ROBO do agente numa proposta já parada por Não Perturbe não volta a vigiar o link nem chama pelo mesmo aviso; espera o robô e devolve o resultado (completa a B1421). `B1442 = 0` desliga.
- B1443 (engenheiro 31/12): "esta troca já está gravada (nº …)" diz o número da troca do contrato pedido, não o de outro contrato (completa a B958). `B1443 = 0` desliga.
- B1444 (engenheiro 31/12): a cópia automática do documento (B849) não vai para a proposta antiga do Quali, sem assinatura, quando há outra igual (produto, benefício e parcela), mais nova, assinada e viva. Pedido do agente com o número segue como sempre. `B1444 = 0` desliga.
- B1445 (engenheiro 31/12): quem volta sem proposta gravada ouve "Já estou olhando aqui pra você", e não "a sua proposta". `B1445 = 0` desliga.
- B1446 (engenheiro 31/12): nota do agente com PEDIDO À NUVEM: ENCERRAR por recusa do aumento, escrita depois do link, segura o "Tudo certo" da assinatura que aparece depois; o agente é chamado para explicar ao cliente (completa a B1264). `B1446 = 0` desliga.
- B1447 (engenheiro 31/12): pedido TROCA do agente que não saiu sempre tem resposta. "TROCA PROMETIDA NÃO SAIU" chama o agente mesmo quando a última coisa da conversa é a nota dele com o pedido (completa a B653); repetiu em menos de 6 h, o motivo vai em nota. `B1447 = 0` desliga.
- B1448 (engenheiro 31/12): última nota do agente com `⛔ NUVEM: sem mensagem automática` (até 3 dias) segura a saudação "Que bom falar com você de novo"; o agente é chamado igual. `B1448 = 0` desliga.
- B1449 (engenheiro 31/12): o Multicorban mostrou contratos com margem abaixo de R$ 25 nos últimos 30 dias e hoje não respondeu, ou veio zerado e sem contrato, com o FullConsig também sem contrato → a margem de R$ 567,35 (quem nunca fez empréstimo) não vale; o agente é chamado e pede o extrato (completa a B747 e a B867). Contrato ou margem no Multicorban hoje = vale o de hoje. `B1449 = 0` desliga.
- B1450 (engenheiro 31/12): cliente que só mandou o CPF e já recebeu a simulação automática da nuvem não dispara "CLIENTE ESCREVEU DE NOVO DEPOIS DA NOSSA RESPOSTA". Pergunta, áudio ou arquivo junto chama o agente como sempre. `B1450 = 0` desliga.
- B1451 (engenheiro 31/12): aumento assinado e nota do agente com o título "RECUSOU A TROCA" → a oferta da troca, de antes da nota, não segura mais o toque "Ficou alguma dúvida sobre a simulação?" (completa a B1032). Oferta nova depois da nota vale. `B1451 = 0` desliga.
- B1452 (engenheiro 31/12): card da portabilidade no C6 não fica em "Falta documento" quando a esteira do C6 Autorizador, lida depois do status guardado, já não pede documento no refin. Só muda a coluna do card. `B1452 = 0` desliga. Vale também para a linha velha da portabilidade na linha do tempo.
- B1453 (engenheiro 31/12): a linha do tempo do C6 grava também a situação que se repete (concluído → documento pendente → concluído). Antes a volta era ignorada e a última linha continuava pedindo documento. `B1453 = 0` desliga.
- B1454 (engenheiro 01/01): cliente com a etiqueta 00 K (quer cancelar) também não recebe mensagem automática pela fila do WhatsApp Web, mesmo com a conversa do Zap fechada (completa a B773). Seguem saindo: resposta do agente, contagem dos 90 dias e "chegou o dia". `B1454 = 0` desliga.
- B1455 (engenheiro 01/01): cliente com a etiqueta 00 N que já foi respondido em outra conversa não faz o zelador chamar o agente de novo; o toque da simulação e o do link também não saem nem chamam o agente (completa a B1305). Seguem como antes: fechamento, promessa e acompanhamento de proposta em andamento. `B1455 = 0` desliga.
- B1456 (engenheiro 01/01): quem já tem proposta aberta (New Corban ou troca, renovação e aumento na nuvem) não recebe mais "em instantes te mando o valor certinho" quando o CPF entra, digitado por ele ou pelo CONSULTAR CPF do agente; sai o texto neutro da B1163, sem a 00 C, e o agente é chamado como antes. Proposta paga não conta. `B1456 = 0` desliga.
- B1457 (engenheiro 01/01): sem o link na nuvem e com a nota do agente proibindo o link de uma proposta, mas sem retorno combinado, o toque do link chama o agente com o motivo certo (não cobrar assinatura, seguir o próximo passo da nota) e relê o cadastro do contato no New Corban (completa a B1401). Com retorno combinado, segue a B1401. `B1457 = 0` desliga.

- B1458 (engenheiro 01/01): troca no C6 com desbloqueio já pedido (ou bloqueio por TBM) e refin em ANALISE INTERNA não recebe "o banco está enviando o pedido do saldo" enquanto a portabilidade não sai (completa a B1228, que só via CONSULTA MARGEM). Nenhum texto muda. `B1458 = 0` desliga.

- B1459 (engenheiro 01/01): a cesta (B797) não chama o agente para oferecer o produto que a nota dele proíbe com "⛔ NUVEM: não oferecer o aumento, a não ser que ela peça" (recusa firme, últimos 15 dias). "Não oferecer agora" não segura: um "não" não é definitivo. `PEDIDO À NUVEM: OFERTA AUMENTO` mais novo libera. `B1459 = 0` desliga.
- B1460 (engenheiro 01/01): a oferta que sai do CPF (também pelo CONSULTAR CPF do agente) deixa de fora a troca do contrato que a nota do agente proíbe **pelo número**: "⛔ NUVEM: não oferecer a troca 377000111-7" (últimos 15 dias; com "agora" ou "hoje", 24 h). `PEDIDO À NUVEM: TROCA <contrato>` mais novo libera. `B1460 = 0` desliga.

- B1461 (engenheiro 01/01): o ACOMPANHAMENTO DO DIA não chama o agente quando a nota mais nova dele, depois da última fala do cliente, tem RETORNO COMBINADO para outro dia e diz que o cliente "NÃO assinou nada" ou "nenhum toque antes de…" (regra B404). Quem assinou segue como antes. `B1461 = 0` desliga.
- B1462 (engenheiro 01/01): o follow-up da manhã não manda "ainda tem interesse na simulação?" quando o agente fechou a conversa com "→ conversa fechada" no título e a nota diz "retorno de sem margem" ou "DESFECHO: SEM MARGEM", mesmo que o desfecho tenha saído em conversa anterior. Oferta nova com valor depois da nota libera. `B1462 = 0` desliga.

- B1463 (engenheiro 01/01): a cobrança diária do desbloqueio e da anuência também respeita a nota do agente que diz a fase ("não mandar desbloqueio nem vídeo de anuência antes de 04/01") ou que espera a decisão ("não mandar cobrança do desbloqueio… antes da decisão"), sempre com `RETORNO COMBINADO: dd/mm` de hoje em diante na mesma nota (completa a B1416, regra B1227). `B1463 = 0` desliga.
- B1464 (engenheiro 01/01): no fechamento das 24 h, C6 com formalização CONCLUÍDA na esteira do Autorizador (lida há menos de 24 h) conta como assinado, mesmo que o New Corban ainda diga "esperando assinatura". Só quando todas as propostas à espera de assinatura têm essa prova. `B1464 = 0` desliga.

- B1465 (engenheiro 01/01): a cobrança diária do desbloqueio não sai quando outra proposta do mesmo CPF e do mesmo benefício já teve a resposta "sem bloqueio" do INSS depois do bloqueio desta (completa a B929), nem quando a "Margem consignável excedida" chegou depois do bloqueio (quem cuida é a B1287). Bloqueio mais novo volta a cobrar. `B1465 = 0` desliga.
- B1466 (engenheiro 01/01): o follow-up da manhã não manda toque nem chama o agente quando a nota mais nova dele, depois da última fala do cliente, traz "⛔ NUVEM: não mandar link/toque/lembrete" junto de `RETORNO COMBINADO` para outro dia, ou "até ele dizer / enquanto ele não responder". `B1466 = 0` desliga.
- B1467 (engenheiro 01/01): "O retorno das 10h30 e o das 11h estão CANCELADOS" (plural) também cancela o retorno marcado, pelas horas escritas na frase (completa a B1255). `B1467 = 0` desliga.
- B1468 (engenheiro 01/01): no fechamento das 24 h, a portabilidade do C6 sem link próprio e fora da esteira conta como assinada se o refin seguinte (número + 1) do mesmo CPF está CONCLUÍDO (completa a B1464). `B1468 = 0` desliga.
- B1469 (engenheiro 01/01): emergência de saúde (completa a B1308): "falar por telefone" e "telefonema" contam como pedido de ligação quando a frase fala de saúde, e o telefone com pedido de saúde na lista fica marcado por 72 h: outro pedido de ligação dele fica com a Stefany, nunca vira "sem ligação". `B1469 = 0` desliga.
- B1470 (engenheiro 01/01): com a nota do agente "OFERTA … NÃO VALE" ou "⛔ NUVEM: não digitar …, nem com SIM" depois da última fala do cliente, não saem o lembrete de 1 h da oferta sem margem nem o toque da simulação do zelador. Oferta nova com valor depois da nota volta ao normal. O lembrete de 1 h passa a respeitar também "não mandar toque" (B979) e "SIM não é aceite" (B994). `B1470 = 0` desliga.
- B1471 (engenheiro 01/01): cliente que só respondeu "Ok" em conversa nova, com o desfecho do agente na conversa anterior, não chama mais o agente pela rede "NINGUÉM RESPONDEU"; e a etiqueta 00 T não impede mais a B1044 de fechar essa conversa. `B1471 = 0` desliga.
- B1472 (engenheiro 01/01): o lembrete do horário combinado ("vou fazer mais tarde") não sai quando o agente anotou, depois dele, um RETORNO COMBINADO que ainda não chegou (até 48 h adiante): quem chama o cliente é o agente, na hora nova. `B1472 = 0` desliga.
- B1473 (engenheiro 01/01): completa a B1030: aumento assinado conta pelo registro da nuvem mesmo quando a nota "ASSINOU a pré-proposta do aumento" ainda está na fila; o card não volta para "Link enviado" e o agente não é chamado para cobrar o link. `B1473 = 0` desliga.
- B1474 (engenheiro 01/01): completa a B1450: cliente com o aumento assinado que só perguntou a data ("Qual data libera") e já recebeu a resposta automática da previsão conta como respondido; a REDE 2 não chama o agente. Outra pergunta, áudio ou arquivo junto chama como sempre. `B1474 = 0` desliga.
- B1475 (engenheiro 01/01): completa a B893 e a B900: cliente com várias trocas que fala de oferta do banco antigo ou desistência chama o agente uma vez por fala, não uma por troca. A pausa da régua e o aviso à Stefany seguem iguais; fala nova chama de novo. `B1475 = 0` desliga.
- B1476 (engenheiro 01/01): cliente sem margem de empréstimo novo que escreve um valor na resposta da oferta (ou cola a nossa oferta de volta) não recebe mais simulação de R$ 0,00: vai ao agente. `B1476 = 0` desliga.
- B1477 (engenheiro 01/01): renovação da FACTA com 2 contratos ou mais: a nuvem simula todos antes de digitar; se só parte sai, não digita nenhum, não escreve ao cliente e chama o agente com o valor de cada contrato. Todos recusados e contrato de saldo zero (B547) seguem como antes. `B1477 = 0` desliga.
- B1478 (engenheiro 01/01): a renovação digitada pela nuvem (FACTA e C6) usa a conta corrente do extrato recente do INSS, do mesmo benefício, quando o cliente não informou outra (completa a B805 e a B1145). `B1478 = 0` desliga.
- B1479 (engenheiro 01/01): completa a B1308 e a B1469: com pedido de saúde aberto no telefone (72 h), a sobra de nota que fala do risco, do socorro ou da visita fica na lista da Stefany, não vira tarefa do agente. `B1479 = 0` desliga.
- B1480 (engenheiro 01/01): "não vou te mandar mais proposta nem link" não conta como promessa nossa: o zelador não chama o agente para entregar. Outra promessa na mesma mensagem continua contando. `B1480 = 0` desliga.
- B1481 (engenheiro 01/01): completa a B947: cliente novo, ainda sem pedido na nuvem, que já mandou o extrato também não recebe oferta de troca de contrato que o extrato não traz mais (antes a nuvem só conferia isso em quem já tinha pedido). `B1481 = 0` desliga.
- B1482 (engenheiro 01/01): a tarefa "prometemos e não mandamos" sai da lista quando o agente encerrou o caso depois da nossa última mensagem e da última fala do cliente (mesma regra do AG_ENC_AUTO, que já vale nas outras chamadas). `B1482 = 0` desliga.
- B1483 (engenheiro 01/01): "não precisa abrir link nenhum", quando a frase seguinte diz que aqueles links são as nossas redes sociais, não conta como desaconselhar a venda (B829). O resto da mensagem continua lido. `B1483 = 0` desliga.
- B1484 (engenheiro 01/01): a resposta pronta (B680) não responde o valor quando a última ordem do agente (⛔ NUVEM, até 24 h) diz para não cobrar a assinatura, nem quando o cliente faz uma suposição sobre margem ("se tiver uns 70 de margem libera quanto"); os dois casos vão ao agente. `B1484 = 0` desliga.
- B1485 (engenheiro 01/01): proposta do C6 com a ordem "não anexar na proposta <nº>" na nota (B933) fica fora da vigia que manda o agente pedir o documento. "PODE ANEXAR na <nº>" devolve; proibição com condição ("ainda", "até", "sem") não conta. `B1485 = 0` desliga.
- B1486 (engenheiro 01/01): a tarefa "escreveu e ninguém respondeu" sai da lista quando a última fala do cliente é só agradecimento e o agente, depois dela, deixou nota com SEM ENVIO e sem pendência da Stefany. `B1486 = 0` desliga.
- B1490 (engenheiro 01/01): a varredura do cliente parado no bot (B615/B623) não consulta de novo, não pede CPF e não chama o agente quando ele encerrou o caso depois da última mensagem do cliente (mesma regra do AG_ENC_AUTO). Cliente escreveu depois, vale como antes. `B1490 = 0` desliga.
- B1491 (engenheiro 01/01): a ordem de parar do agente (B950) vale também para o AUMENTO: lida antes de digitar e antes de mandar o link, só nas notas escritas depois do aceite. "Não digitar outra" e "não mandar o link antigo" não seguram. `B1491 = 0` desliga.
- B1492 (engenheiro 01/01): "sim" sem número à última pergunta do AGENTE, que não falava da oferta, não vira escolha da oferta completa: nada é digitado e o agente é chamado. `B1492 = 0` desliga.
- B1493 (engenheiro 01/01): SEGUNDO BANCO confere de novo, na hora de enviar, se a proposta anterior foi assinada; foi → não digita. `B1493 = 0` desliga.
- B1494 (engenheiro 01/01): a tarefa "prometemos e não mandamos" também fecha pelo encerramento do agente quando a conversa já foi fechada pelo relógio (completa a B1482). `B1494 = 0` desliga.
- B1495 (engenheiro 01/01): cliente com dois benefícios: `PEDIDO À NUVEM: OFERTA AUMENTO NB <número do benefício, inteiro ou os 4 últimos>` faz a oferta, a simulação e a digitação pelo benefício indicado. Sem NB, vale o principal, como antes. Pensão: confira antes, no extrato, se ela tem data para acabar. `B1495 = 0` desliga.
- B1496 (engenheiro 01/01): troca parada com "a tabela desta oferta não está mais habilitada" e nenhuma proposta gravada: a nuvem simula e digita de novo sozinha, 1 vez, até 2 h depois do envio. Falhou de novo → agente. `B1496 = 0` desliga.
- B1497 (engenheiro 01/01): "O retorno das 17h40 está CANCELADO" vale também em nota curta sem o título AGENTE NUVEM, quando a nota começa com essa frase (completa a B1255). `B1497 = 0` desliga.
- B1498 (engenheiro 01/01): "só vale se a senhora MESMA confirmar (ou assinar)" é frase de segurança e não aciona mais a trava B829 (completa a B829_FP). `B1498 = 0` desliga.
- B1499 (engenheiro 01/01): tabela que o banco oferece na troca, mas não está no New Corban nem no arquivo de comissão, não vai mais ao cliente nem é digitada: fica registrada na recusa e a Stefany recebe 1 aviso por tabela (aplica a regra já escrita em PORTABILIDADE-REGRAS-BANCOS). Tabela já habilitada segue como antes. `B1499 = 0` desliga.
- B1500 (engenheiro 01/01): nota "STEFANY: PENDENTE — liberar ou não a tabela…" fica na lista da Stefany e não volta ao agente (completa a B952). `B1500 = 0` desliga.
- B1501 (engenheiro 01/01): pedido ROBO do agente numa proposta cuja reprovação já foi avisada não volta a vigiar o link nem repete o aviso "CANCELADA": a nuvem espera o robô e devolve ao agente o resultado do pedido (completa a B1442). Proposta nova continua sendo vigiada. `B1501 = 0` desliga.
- B1502 (engenheiro 01/01): banco fora do ar por horas na oferta do aumento: depois das 6 voltas da B884, a nuvem tenta mais 4, de 2 em 2 h, das 8h às 21h (à noite, fica para as 9h), só dentro de 23 h da entrada na fila. Recusa do banco e troca que não saiu ficam como eram. `B1502 = 0` desliga.
- B1503 (engenheiro 01/01): New Corban no limite (429) na conferência de propostas antes do sem margem: a nuvem espera o tempo que ele pede (3 a 30 s) e confere de novo, até 2 vezes, em vez de desistir em 4,5 s (completa a B1340). Sem resposta, continua não mandando o sem margem. `B1503 = 0` desliga.
- B1504 (engenheiro 01/01): pedido de IN100 no Quali recusado pela nuvem (robô sem sinal, fora das 6h às 22h, faltou dado) fica escrito em nota na conversa, além de chamar o agente (completa a B1089). `B1504 = 0` desliga.
- B1505 (engenheiro 02/01): oferta do aumento antiga e sem resposta (mais de 24 h) não segura mais o pedido do extrato da B827: o cliente que volta sem margem recebe o pedido do extrato no lugar do "sem margem", e a oferta nova sai quando o extrato chega. Mesma régua da B1216. Disse não, link vivo ou proposta de aumento viva ficam como eram. `B1505 = 0` desliga.
