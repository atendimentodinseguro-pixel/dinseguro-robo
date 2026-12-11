# REGRAS POR SITUAÇÃO — CLIENTE NOVO, PEDIR OU ACHAR O CPF

> **Quando ler:** Cliente chegou, clicou no disparo, parou no menu do bot, mandou ou não mandou o CPF.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 38 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B022] - Responder direto, mensagem curta dentro das regras, inclusive sem modelo (pedido de CPF, valor acima da margem, dúvida simples, cliente que voltou) (21/11, 10/11 "o que está no roteiro, fazer direto").

[B023] - Pedir CPF, extrato, documento (CLT1), conta (bancos_aceitos); mandar simulação, link, /inss6+/inss6a, golpe_medo, desbloqueio (dsg25a+dsg25), anuência (anuencia+anuencia2), biometria (0/1/2biometria), videochamada do banco, data do aprovado (regras 27, 64, 79, 92).

[B035] - Consulta flash dentro da regra (1 por cliente a cada 15 dias, 8h–18h; nunca em número de teste).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B053] 14. **Daycoval "CPF pendente de aprovação" = o cliente NÃO passa no Daycoval** (Stefany 15:52). Vai na hora para o **próximo banco da régua que faz** o cliente; nunca voltar ao Daycoval. O robô 13.15 já faz sozinho.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B133] - **Qual número é o CPF:** vale o CPF que o bot guardou. Número junto com "PIX", "chave", "telefone", "celular" ou com cara de telefone (DDD + 9) **não é CPF**. CPF com espaços vale. **Nunca descartar com um número só:** antes de "não localizado"/"sem benefício", ler a conversa toda e consultar outro CPF válido que ele tenha mandado (00-REGRAS-VIGENTES, caso Maurilio).

[B134] - **Sem CPF, mas aceitou/respondeu a simulação** → procurar o CPF pelo telefone (New Corban e FullConsig) antes de pedir. Achou com margem → simulação real, sem pedir dado. Achou sem margem/LOAS/espécie fora → pedir o CPF mesmo assim, para confirmar (o telefone pode ser de outra pessoa). Não achou → pedir uma vez (PADRAO-FOLLOWUP-POS-BLOQUEIO-META-18-11, 00-REGRAS-VIGENTES).

[B139] - **Tags:** nunca tirar tag antiga, só pôr a nova. Nenhuma conversa fechada sem tag. **Representante legal sem CPF** → pedir o CPF do titular, consultar e aí pôr a tag 03 A/03 B (00-REGRAS-VIGENTES, caso Joelma).

[B159] - **Proposta já digitada e nunca enviada (mesmo CPF)** → pode mandar simulação + link sem perguntar, depois de conferir: o CPF foi escrito pelo próprio cliente naquela conversa (ou está na variável do servidor), é igual ao da proposta, a proposta está viva no banco, valores pelo Detalhar do New Corban, e o nome bate com quem está falando. ⛔ Nunca confiar só no painel da tela ou na ordem do robô (caso Moraisvania, que recebeu a simulação da Jeniffer). Quem volta pelo anúncio → antes de pedir CPF, abrir as sessões anteriores e a esteira; proposta ativa → reenviar valores + link (PADRAO-REENVIAR-PROPOSTA-ATIVA-MESMO-CPF, ERROS-VIGIA-16-11-TARDE, caso Eder).

[B165] - **C6 com 2 propostas abertas no mesmo CPF → a 3ª é REPROVADA em 1 minuto**, sem motivo (robô 6.01 já trava). Como desde 28/11 não se cancela proposta, o caminho é o próximo banco da régua; se só o C6 fizer o cliente, perguntar à Stefany. ⛔ Nunca cancelar proposta assinada. Se a Stefany mandar cancelar alguma: depois disso o link antigo fica inválido — pegar o link NOVO e conferir que é diferente do que está no chat (PADRAO-CANCELAMENTO-C6, casos Marilza e Alessandro).

[B180] - **Nome:** nome real da consulta ("Seu Genivaldo", "Dona Marcia"). Sem CPF, o nome do WhatsApp só se for nome de pessoa; apelido, nome colado com número, frase ("Faço Parte…", "Pra Iris") ou emoji → cumprimentar sem nome. **CPF acabou de chegar e ainda não foi consultado → a mensagem vai sem nome**; da seguinte em diante, o nome exato da consulta (o CPF pode ser de outra pessoa — caso Nick/Monique). Apresentação: só "Aqui é da Dinseguro" — nunca "da equipe da Stefany" (PADRAO-NOME-E-CPF-DO-CLIENTE, PADRAO-REGRAS-10-11-2026).

[B181] - **Antes de pedir CPF:** olhar Variáveis (campo CPF) → notas → todas as sessões → Propostas do New Corban. Só sem achar nos quatro: pedido pessoal + 01 C (sem /n23 por cima) (PADRAO-NOME-E-CPF-DO-CLIENTE, caso Belle).

[B183] - **Conversa vazia** (só o card do anúncio, o bot não respondeu) → Executar flow → "Início do atendimento" (PADRAO-REGRAS-10-11-2026, caso Ronaldo).

[B206] - **Consulta por CPF com várias linhas** → ler TODAS; cada benefício ATIVO de espécie atendida é consultado. Desfecho negativo só depois de olhar todos os ativos — um benefício fora não fecha o cliente se há outro ativo atendido (ERROS-NUNCA-REPETIR, erro 72).

[B211] - **Mesmo número manda o CPF de OUTRA pessoa** (ex.: já tinha proposta da esposa e manda o do marido) → atendimento novo e completo para o CPF novo, com a proposta e o link dele (Prompt-Atendimento-Dinseguro, caso Maria/Reinaldo).

[B213] - **Parente que simula** (extrato ou CPF de outra pessoa) é normal: atender pelo CPF/extrato informado, sem estranhar; a confirmação do nome vai no link (robô 13.45) (guias/00-REGRAS-GERAIS 8.4 e 9.1).


## (origem) ⭐ NÚMEROS DE TESTE: RESPONDER IGUAL CLIENTE — Stefany 28/11 09:25

[B216] - Os números de teste (31 98944-6187, 31 99764-0836, 31 97139-5811 — Rômulo/Stefany testando) **recebem resposta como qualquer cliente**, no Botmaker e no Zap Responder. Isto SUBSTITUI a regra antiga "nunca tocar no chat de teste do Rômulo".

[B217] - Continua valendo: número de teste nunca gasta consulta flash.

[B218] - Os chats PESSOAIS do Rômulo (assunto que não é empréstimo) continuam sem mexer.


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B257] 21. **Terminou o bot do Botmaker sem CPF** e ficou em "aguarde um atendente" → pedir o CPF na hora.


## (origem) 6. Regras que nunca falham

[B301] - ⛔ Travas do robô (reescrever, nunca contornar): "SMS"; CPF de quem já mandou; "link" sem o link; 90 dias/data só para aprovado.

[B310] **14.08 (30/11 14:19 — Susana Cordova, Zap: pedido de CPF saiu 3x no mesmo minuto):** causa = várias abas com o robô mandando a mesma mensagem ao mesmo tempo. Agora todo envio do Zap passa por uma trava entre abas (conversa + texto): a mesma mensagem para a mesma conversa não sai de novo em 3 min. Se repetir, olhar o diário "14.08".


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B314] 54. ⭐ **FUNIL E ETIQUETA ORIENTAM O ROBÔ NO ZAP (Stefany 30/11 16:42, caso cliente [telefone removido]: tinha acabado de assinar, card em "Link enviado", e o robô pediu o CPF):** robô 14.15/14.16 — antes de qualquer mensagem automática (aviso, pedido de CPF, pedido novo) ele confere: card do funil Vendas INSS em **Simulação enviada / Link enviado / Assinou / Falta desbloqueio / Pago** → não manda, vai para gente; etiqueta **01 D** ou **Precisa de gente** → não manda; pedido do mesmo telefone em "não mexer" → não manda; atendente escreveu na conversa nas últimas 3 h → não atropela. Contato com nome que não é nome ("Oi", "Cliente") não conta como outra pessoa. **Etiqueta junto com o card:** simulação/link → **01 A**; assinou/desbloqueio/pago → **01 D**. O agente que atende à mão também põe a etiqueta (01 A quando manda simulação/link; 01 D quando o cliente assina).

[B328] 68. ⭐ **ZAP: CPF MANDADO PELO CLIENTE SEMPRE SEGUE (robô 14.23, caso cliente [telefone removido]):** o agente pediu o CPF, o cliente mandou e o robô não consultou porque "atendente conversou nas últimas 3 h". Agora CPF na mensagem do cliente passa (só card em andamento, 01 D e "não mexer" seguram).

[B340] 80. ⛔⛔ **CHAMADA DO AGENTE QUE NÃO FALHA MAIS CALADA (Stefany 30/11 20:35 "não quero mais ter que pedir isso… quero que o sistema funcione"; caso cliente [telefone removido] Zap: mandou o CPF às 20:04 e ninguém respondeu):** (a) **Nuvem:** o KV grátis da Cloudflare aceita 1.000 gravações/dia; passou disso, a nuvem jogava fora os pedidos do robô e a Ronda imediata não era disparada (30/11 de 16:15 a 20:48). Agora, quando o KV recusa, a nuvem grava num banco D1 (`dinseguro-kv`, ligado como `DB`, 100 mil gravações/dia grátis) — testado: chamada das 20:48 registrada e Ronda imediata disparada às 20:49. (b) **Robô 14.42:** depois de cada chamada confere se a nuvem registrou (`F.dinsChamaVer()`); 2 falhas seguidas → aviso no celular da Stefany pelo WhatsApp Web. Resultado para o cliente que não saiu em 3 min (desfecho barrado) → chama o agente na hora (antes esperava 10 min). (c) **Recados para a Stefany (Stefany 30/11 20:48):** com o computador ligado, todo recado sai pelo **WhatsApp Web** (sem custo) — robô 14.43 manda também o "robô voltou". O **modelo pago do Zap** fica só para quando o Web não consegue mandar: o "robô parado" (computador/Chrome sem sinal há 25 min), que a nuvem manda.

[B346] 86. ⛔ **LEAD QUE PAROU NO MENU DO BOT NUNCA FICA SEM NINGUÉM (robô 14.54, Stefany 30/11 22:16, caso cliente [telefone removido] Botmaker TWRDENANFMAZB057JTXZ: veio do anúncio 20:45, clicou "Crédito INSS", parou na pergunta do benefício e ficou 1h30 sem resposta):** causa raiz — o robô lia o botão **"Crédito INSS"** como "cliente que já fez proposta" (a palavra *crédito*) e travava a simulação padrão; e o recontato automático "[Rômulo] Dei uma olhada no seu caso" + as perguntas de menu do bot tiravam a conversa do vermelho como se fossem resposta nossa. Corrigido: botão do menu do bot não conta como "já fez proposta" ("crédito" só vale com contexto de dinheiro caindo); "Dei uma olhada", "Obrigado por confirmar" e pergunta com botões do bot **não são resposta**. Agora: parou no menu sem CPF → simulação padrão em ~8 min (robô); o resto → vermelho para o vigia. **Agente:** conversa que só tem bot depois da última mensagem do cliente = **sem resposta** — responder.

[B353] 93. ⛔⛔ **MENSAGEM DUPLICADA É ERRO GRAVE + 01 C SEM CPF FECHA (Stefany 01/12 08:44, caso cliente [telefone removido] Botmaker V3PHQQ: o aviso "vou encerrar o seu atendimento" saiu 08:23 e de novo 08:42):** causa — o robô só gravava "já mandei" no fim da rodada e a aba recarregou com a versão nova no meio. Robô 14.60: (a) o encerramento grava a marca ANTES de mandar; (b) **trava geral**: a mesma mensagem (sem contar a saudação) para a mesma conversa em 24 h não sai de novo, para robô e agente — recusa com "14.60: … não repete" (reescrever só se for de propósito algo novo; nunca contornar); (c) quem só tem **01 C** (pedimos o CPF e não veio, nunca recebeu simulação) → depois do aviso de encerramento a conversa é **FECHADA** (`fechar_01c`). Simulação padrão sem resposta continua só com a tag, sem fechar. Eduardo fechado à mão 08:5x.

[B375] 110. ⭐ **FOTO DA MONARA SÓ JUNTO COM A 1ª MENSAGEM NOSSA (Stefany 01/12 11:47, caso Deise 5LBLU5 Botmaker: a foto saiu às 11:27 no meio do menu do bot, o bot foi silenciado (14.62) e a cliente ficou parada no menu sem atendimento):** robô 14.72 — a foto não sai mais no começo da conversa; sai imediatamente antes da 1ª mensagem do robô/agente pela API (quando o bot já terminou), uma vez por conversa nova. Deise: CPF pedido 12:08. Germano, Adriele e Xavier seguiram normalmente (o robô assumiu).

[B379] 114. ⭐ **PICO (DISPARO) = ATÉ 3 AGENTES JUNTOS (Stefany 01/12 14:32 "sim"):** nuvem versão dd8b2d4a + robô 14.77 — com 4+ chamadas em 5 min a nuvem chama 1 agente novo por minuto (não segura mais por "agente trabalhando"); fora do pico volta sozinho a 1 agente a cada 2,5 min. Os agentes continuam no máximo 3 (`dins_agentes`) e cada cliente tem um dono por 10 min (`dins_donos`): **antes de pegar um cliente, conferir o dono; antes de enviar, reler a conversa**. Agente que entrar com 3 já ativos sai na hora.

[B383] 118. ⛔⛔ **CPF: NUNCA PEDIR O QUE A GENTE JÁ TEM (Stefany 01/12 17:14–17:27, casos cliente [telefone removido] Zap e cliente [telefone removido] Zap — "mandamos o disparo com nome e valor e o robô pediu o CPF"):** ordem do robô antes de pedir CPF: **0º campo "CPF" do contato no Zap** (campo criado 01/12, id 6b0f2e033dada9a6d0eb132d — o CSV de disparo passa a levar o CPF nesse campo; robô 14.93) → 1º New Corban pelo telefone → 2º Botmaker: **Variáveis do chat** + toda a conversa antiga (até 12 meses, pela API; 14.91) → 3º FullConsig pelo telefone → só então pede, 1 vez. CPF escrito de qualquer jeito (ponto, traço, espaço, vírgula, barra) é lido (14.91). CPF com dígito errado: o robô pede de novo NA HORA e não cria pedido; nunca "recebi o seu CPF" para CPF inválido (14.90). **Agente:** antes de pedir CPF no Zap, `dinsReversoTeste(fone)` + campo CPF do contato; nunca pedir sem conferir.

[B384] 119. ⭐ **EXTRATO SÓ SEGURA DEPOIS DA CONSULTA (Stefany 01/12 17:28, caso Tânia XIOT0P Botmaker: mandou CPF + extrato e ficou 12 min parada esperando agente):** robô 14.92 — quem mandou extrato segue para a consulta normal; **deu sem margem → o robô responde, tagueia e fecha sozinho**, sem agente e sem ler extrato. O extrato só segura (e chama o agente para ler) quando a consulta mostra margem > 0, antes de simular/digitar (regra Isa 13.93).

[B388] 123. **"NÃO RECONHEÇO" (botão do disparo) = ATENDIMENTO NORMAL (Stefany 01/12 17:44):** sem mensagem especial; conversa aberta → atende normal; se precisar, o bot fecha.

[B392] 127. ⭐ **NUVEM: BOTÃO DO DISPARO NÃO CHAMA AGENTE (nuvem [número removido], 01/12 18:08):** o clique em "Clique Aqui" do disparo chegava como tipo não-texto e a nuvem respondia "Oi! Recebi sua mensagem… já te respondo" + chamava o agente (por isso agentes pediram CPF a dezenas de clientes do disparo e o aviso saía repetido). Agora segue o fluxo: boas-vindas → CPF guardado/New Corban → senão o robô procura (campo CPF do Zap, Botmaker, FullConsig) e pede o CPF sozinho. Foto/arquivo/áudio continuam indo para o agente. **Agente:** cliente novo do disparo com o aviso "Recebi sua mensagem e já estou vendo" há menos de 4 min = o sistema está trabalhando → não pedir CPF.

[B401] 136. **CPF válido não localizado = 07 e fecha (Stefany 01/12 19:28, cliente [telefone removido] Zap):** "a gente só trabalha com aposentado — 07 e despacha, não é nosso público". Multicorban não acha (CPF e matrícula) e o FullConsig não acha/não responde → robô 15.16 fecha sozinho como não localizado (retorno + 07 + fechamento), sem chamar agente. ⛔ Agente nunca pergunta "você recebe aposentadoria?". Só pede de novo se o CPF estiver ERRADO (inválido).

[B411] 146. ⛔⛔ **"JÁ ESTOU CONSULTANDO" = CRIAR O PEDIDO NA MESMA HORA (Stefany 01/12 21:44 "olha o que a demora causa"; caso José: mandou o CPF 15:25, o agente respondeu "já estou consultando" 15:35, NÃO criou o pedido e o cliente esperou 6 h, com medo de golpe):** agente que recebe CPF cria o pedido (`F.dinsAutoCpf(h, cpf, nome, 0, false)`) ANTES de dizer que está consultando — ou não diz nada e deixa o robô (que acolhe e consulta sozinho). Robô 15.43: nossa última mensagem "já estou consultando / vou consultar" sem nada depois em 4 min → o cliente volta para a fila do robô.

[B418] 153. ⛔⛔ **CLIENTE ESPERANDO COM CPF JÁ MANDADO = CONSULTA NA HORA (robô 15.56, Stefany 01/12 22:52 "não deixe mais esse tempo todo o cliente esperando", cliente [telefone removido] Zap):** mandou o CPF 14:20; o agente respondeu "a consulta está lenta" 15:39 e NINGUÉM criou o pedido; 22:31 ela voltou ("Oiii", "Ok") e seguiu esperando. Pedido criado 22:53, consulta em 1 min: sem margem/LOAS, retorno enviado. Regra para robô e agente: cliente sem pedido que escreve sem CPF → procurar o CPF que ele JÁ mandou na conversa (7 dias) e consultar na hora, mesmo com agente na conversa. Agente: nunca responder "já estou consultando" sem o pedido existir (regra 146).

[B425] 160. ⭐ **NUVEM — FATIA 1 PUBLICADA SÓ NOS NÚMEROS DE TESTE (02/12 00:20) · SEM MODO SOMBRA · PUBLICAR VIROU 1 COMANDO.** (a) **Modo sombra cancelado** (Stefany 01/12 "isso não quero que rode logo"): cada fatia é testada nos números de teste e, passando, liga. (b) **Código da nuvem agora mora no repositório**: `dinseguro-robo/nuvem/worker.js` (cópia fiel do worker `dinseguro-zap`; a Stefany deu OK para baixar em 02/12 00:10). **Publicar:** editar `nuvem/worker.js` → `node --check` (copiando para .mjs) → commit + push → na aba do painel do Cloudflare (logada), 1 comando: baixa o arquivo do GitHub pelo commit, confere o SHA-256 com o daqui e envia para `…/workers/scripts/dinseguro-zap/content` (só troca o código; segredos, variáveis, D1 e KV ficam como estão — conferido). **Não usar mais o editor do painel** (Ctrl+H). Não precisou autorizar GitHub no Cloudflare. (c) **O que a fatia 1 faz** (função `f1Roda`, chamada no começo de `ordem(cpf, fonte)`): com CPF em mãos, consulta o FullConsig (sessão guardada 20 min na KV `fc_ck`; 1–3,5 s), aplica a mesma triagem da consulta rápida do robô (12.87/15.24) e, **só no caso "sem margem direto"** (benefício ATIVO, não LOAS, DDB ≥ 90 dias, margem < R$ 25 já com a regra do salário mínimo, COM empréstimos, SEM representante), espera 6 s e manda a linha do sem margem + texto n30, põe etiqueta 01 I, cria card em "Sem margem", encerra a conversa e NÃO manda o pedido para o Chrome. Todo o resto vai para a fila do Chrome como sempre. **Diferença para o robô:** no lugar do "proposta recente (30 dias)" a nuvem usa "empréstimo que começou do mês passado para cá → Chrome confere" (a nuvem não tem a lista de pedidos do Chrome). (d) **Liga/desliga:** números de teste sempre; todos os clientes só quando existir a variável `F1_TODOS = 1` no worker (**ainda NÃO ligada**). (e) **Provado em 02/12 00:17 pela rota `f1_teste/<segredo>?cpf=`** (só consulta e decide, não envia nada): …5187 → com margem R$ 567,35 (Chrome); …5077 → sem margem com representante (Chrome); …9870 → **sem_margem** (margem −81,05, 2 empréstimos) em 1,1 s. (f) **Falta para ligar:** teste de ponta a ponta com um número de teste escrevendo de verdade (os números de teste não têm conversa aberta; só a Stefany pode mandar a mensagem do celular de teste) — conferir as 2 mensagens, etiqueta, card e conversa encerrada; depois criar `F1_TODOS = 1`. (g) **Pendências da fatia 1:** nota interna (a nuvem ainda não grava nota); card quando a conversa já tem card (o Zap recusa criar — fica registrado no log); o log geral `log:f1` ainda não abre pela rota `log` (ajustar na próxima publicação).


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B440] - Robô 15.64–15.69 (02/12): valorVigia passa direto (Neivoir); trava anti-repetição no Zap (CPF 1x/12h, mensagem igual 1x/4h — Dayane); simulação presa no Zap reenviada (13.11); digitação interrompida adota o link da própria operação New Corban; link pronto e não enviado → robô manda sozinho 8h–21h, só se a conversa não tiver outro link de banco.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B444] 173. ⭐ **DAYCOVAL "CPF FORA DA POLÍTICA DE CRÉDITO - 04" = QUERO MAIS TAMBÉM NÃO FAZ (Stefany 02/12 19:45, "daycoval e quero mais mesma política de crédito"; caso Willian, invalidez 50 anos):** recusou o CPF no Daycoval → não tentar o Quero Mais → próximo da régua (invalidez 40–52 → C6) na hora.
[B495] ⭐⭐ **CPF QUE O CLIENTE MANDOU NUNCA SE PERDE — Botmaker (Stefany 10/12 21:14 "o que aconteceu?" · 21:18 "vamos corrigir também?" · 21:23 "o robô errou de novo"):** caso de 10/12: cliente nova do Botmaker mandou o CPF às 20:48 escrito com traço baixo no meio. (a) Nem o robô nem a nuvem reconheceram como CPF; (b) o agente pediu a consulta duas vezes e a nuvem devolveu, porque só procurava a conversa no Zap; (c) o robô levou o CPF à nuvem e ela respondeu "já é minha", jogando o CPF fora; (d) às 21:16 a cliente escreveu "Obrigada" e recebeu de novo a simulação genérica. Regra, na nuvem: (1) CPF escrito com ponto, traço, traço baixo, barra, vírgula ou espaço vale quando os dois dígitos conferem (`cpfSolto`; chave `BM_CPFSOLTO` = 0 desliga); (2) CPF que o robô traz a uma conversa que já é da nuvem é consultado quando ela ainda não tem o CPF (`BM_CPFDONA`); (3) `CONSULTAR CPF` do agente numa conversa do Botmaker sem pedido nasce na própria conversa do Botmaker (`AG_CPF_BM`); (4) antes de recomeçar a conversa com quem a nuvem não tem CPF, ela procura o CPF que o cliente já mandou nas últimas 3 horas e consulta esse (`BM_CPFVOLTA`). No robô (pendente, publicação das 21h): trocar as leituras estritas de CPF nas mensagens pelo leitor que confere os dígitos (`cpfDoTexto1490`).
[B496] ⭐⭐ **BOTMAKER: NÃO PEDIR CPF DUAS VEZES E NÃO RECOMEÇAR A CONVERSA (Stefany 10/12 21:23 "o robô errou de novo" · 22:11 "resolva tudo"):** caso de 10/12: às 20:33 o agente pediu o CPF e às 20:34 o robô pediu de novo; às 21:17 a nuvem, que entrou depois na conversa, mandou boas-vindas e a mesma simulação padrão que o robô já tinha mandado às 20:31. Regra: (1) robô — antes de pedir CPF no Botmaker o porteiro lê a conversa: se o cliente já mandou um CPF válido nas últimas 3 horas (com qualquer pontuação), não pede e abre a consulta; se o CPF já foi pedido por alguém (robô, agente ou nuvem) depois da última mensagem do cliente, não pede de novo (`GM cpf1708_off = 1` desliga); (2) nuvem — ao abrir uma conversa do Botmaker ela olha o que já saiu nas últimas 12 horas: simulação padrão e pedido de CPF do robô ou do agente valem como se fossem dela; quem só agradece não recebe nada, quem responde curto recebe o pedido de CPF, o resto vai para o agente (`BM_JAFOI = 0` desliga).
