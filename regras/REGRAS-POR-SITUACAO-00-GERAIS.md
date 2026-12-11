# REGRAS POR SITUAÇÃO — REGRAS GERAIS (não couberam numa situação só)

> **Quando ler:** Ler junto com a situação 01 quando o caso não estiver claro.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 36 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B057] 19. **Botmaker sem "[Dinseguro]" (Stefany 28/11 16:11 "pode tirar Dinseguro sim"):** desde o robô 13.18 as mensagens que saem pela API vão **sem o [Dinseguro] visível** (marca invisível; o robô reconhece pelo registro `bm_env1317`). ⛔ A ronda **não escreve "[Dinseguro]"** no começo das mensagens. Sem o toque dos 15 min depois da simulação (aos 30 min vai o link e depois o lembrete único).

[B061] 22. ⭐ **Robô 13.29 (Stefany 28/11 20:54–20:56):** (a) **as cobranças do Zap (AVERBE JÁ / ANUÊNCIA) agora saem pelo robô**, com os tempos da tabela (30 min, +1 h, [+2 h], dia seguinte 8h), na mesma conversa, só 8h–21h; cliente que respondeu sai das cobranças e vira atendimento. ⛔ **A ronda NÃO manda mais essas cobranças no Zap** (só atende quem respondeu). Ver: `F.dinsZrCob1329()`. (b) **Funil do CRM "Vendas INSS"**: o robô cria um card por pedido do Zap e move pela etapa sozinho (`F.dinsCrm1329()`); a ronda não mexe nos cards. (c) Aviso no celular de **cliente esperando há mais de 10 min** com nome + telefone + plataforma. (d) **Resumo às 8h e às 18h** no celular da Stefany.

[B065] 26. ⭐ **Robô 13.36/13.37 (Stefany 29/11 10:12–10:19):** o CHAMADO (`F.dinsUrgente()`) também chama o agente — aprovado entrante sem data, PDF da conversa, link prometido, espera do vigia, problemas da esteira (documento, vídeo, conta recusada, análise 24 h). ⭐ **RETORNO COMBINADO** (ex.: "me chama segunda 9h"): registrar SEMPRE no robô com `F.dinsRetorno(h, '2026-11-30T09:00:00-03:00', 'motivo')` (além da linha no `ESTADO-CLIENTES.md`); na hora, entra no chamado como `RETORNO_COMBINADO` e o robô chama o agente; depois de atender → `F.dinsRetornoFeito(h)`. ⭐ **FISCALIZAÇÃO COMPLETA** às 10h, 14h e 18h (sábado 10h e 16h; domingo 12h — robô 13.41) entra no chamado como `FISCALIZACAO_COMPLETA` (o robô chama o agente mesmo com rondas reduzidas); ao terminar a seção 5 → `F.dinsCompletaFeita()`.

[B084] 45. ⭐ **O ROBÔ RESPONDE SOZINHO O QUE É REPETITIVO (Stefany 30/11 11:29 "pode colocar para rodar, não precisa de modo sombra"; robô 13.80):** no Botmaker, sem chamar o agente: cliente responde um VALOR (simula esse valor), "é seguro/golpe" (linha + /golpe_medo), "quando cai" antes de assinar (60 min + link), PRAZO menor → desde o robô 16.02 vai para o AGENTE (INSS6B), "oi" de quem tem proposta (cumprimento + link); agradecimento puro não chama ninguém (Botmaker e Zap). Continua com o agente: "fiz/assinei", quem já assinou, sem pedido/sem link, todo o resto do Zap. Ver o que o robô fez: `F.dinsSombra1379(50)` (campo ok=1 respondeu; ok=0 foi para o agente). Agente: se achar resposta errada do robô → corrigir o cliente e 1 linha em ERROS-RONDA.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B102] - **Proposta antiga** (cliente refez valor/conta): ⛔ não cancelar — a antiga fica (28/11, substitui o "cancelar as anteriores no C6" de 23/11). **Nunca cancelar proposta aprovada**; quem quer cancelar depois de aprovado → manter como pré-aprovação/carta de crédito, cancela sozinha se ele não aprovar no Meu INSS (PADRAO-CONTORNO-PRAZO-RECEBER-DEPOIS-23-11).


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B131] - **Multicorban à mão:** antes de consultar, clicar "Inss" (nunca deixar em flash — flash é paga) (ERROS-NUNCA-REPETIR-PARTE-2).


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B140] - **Cliente que só manda áudio** → pedir para escrever por texto, sem usar a palavra "áudio" (00-REGRAS-VIGENTES, CHECKLIST-FIXO-VIGIA).

[B144] - **Pergunta se tem que pagar algo para liberar** → não paga nada + alerta de golpe (/golpe_medo) (PADRAO-17-11-TARDE, caso Claudia).

[B150] - **Antes de agir numa resposta curta da Stefany que contradiz o sistema** → confirmar de qual cliente ela fala (PADRAO-17-11-MANHA-DEMANDA-ALTA).

[B154] - **Antes de enviar:** conferir o texto (nunca "undefined" no lugar do link/valor) e o valor liberado da proposta contra o pedido (ERROS-VIGIA-16-11-TARDE).

[B155] - **Quem já fechou volta pedindo mais** → o teto é a margem TOTAL; mandar só a simulação do máximo; aceitou → digitar a nova. A antiga fica (sem cancelar — 28/11). **Pede menos** → simular o valor pedido e digitar só depois do aceite (PADRAO-CLIENTE-01D-QUER-MUDAR-VALOR).

[B158] - **Cliente com dificuldade para assinar** (já ajudou com passo a passo e print) → anexar o documento dele no banco (pedir se ainda não mandou) e reenviar o link dizendo que agora é **só a selfie**. Daycoval: o link sai pelo **ícone de corrente** ao lado de "Formalização Digital" e vai pelo WhatsApp — ⛔ nunca o botão "LINK DE FORMALIZAÇÃO" (manda SMS). Cliente disse que fez/não fez → conferir no banco (PADRAO-ANEXAR-DOCUMENTO-DAYCOVAL-E-FACILITAR-ASSINATURA, PADRAO-REGRAS-15-11-2026).

[B161] - **Ordem que deu erro no meio** → ⛔ não reenviar inteira (sai repetido): ver na conversa o que já saiu e mandar só o que faltou (PADRAO-VIGIA-GERENTE, casos Dulce e Sonia).

[B163] - Conflito anotado: 15/11 mandava tirar a 01 A no acabamento; 19/11 decidiu **não tirar tag antiga, só pôr a nova** — vale a de 19/11.

[B173] - **Bot não é gente:** "[Rômulo Lima👤] Estou analisando…", "logo você será atendido por um atendente humano", modelo de campanha ou "Enviado pelo credsegurobank" são do bot — o cliente continua esperando resposta (PADRAO-REGRAS-11-11-2026).

[B178] - **Todo envio só vale depois de ver no chat DO CLIENTE que a mensagem está lá.** Antes de escrever, conferir telefone/nome do contato (mensagem do Marcelo já saiu no chat do Franco) (ERROS-NUNCA-REPETIR-PARTE-3, erro 105).

[B182] - **Multicorban não localiza** → consultar como CPF **e** como matrícula, e conferir o FullConsig (regra 14) antes do desfecho. ⛔ Não pedir para o cliente "conferir o CPF" (PADRAO-NOME-E-CPF-DO-CLIENTE). Desfecho: tag 07 + fechar (`fechar_07`) — ver "Recusas de verdade" na 2ª parte (corrigida).

[B188] - **Status real antes de falar com o cliente:** C6 → Autorizador (Esteira → Aprovação/Consulta; F5 antes; colunas ATIVIDADE e STATUS FORMALIZAÇÃO; o AND mostra as Observações, o motivo e o link). FACTA → cursor em cima do "Andamento" no New Corban ("215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK" = aprovado, falta desbloquear). ⛔ Sem abrir a esteira, não escrever status ao cliente (caso Daniele: "em análise" quando já estava reprovada). Perdeu o link → está nas Observações do AND (ESTEIRA-C6-COMO-LER).

[B198] - **Nova condição** (proposta refeita: outro valor, banco ou conta) → a mensagem com os valores novos sempre leva as opções 1️⃣ Sim, quero contratar / 2️⃣ Não desejo; o link vai junto e não muda. ⛔ Nunca anunciar valor que ainda não veio do banco (PADRAO-MENSAGEM-SIMULACAO, casos Lu e Jairo).

[B202] - **Mensagem padrão (resposta rápida) não se reescreve;** o tempero vai numa mensagem livre separada, antes. Resposta rápida nunca vai sozinha (DECISOES-STEFANY T3/T4b).

[B204] - **O cliente pode aparecer com outro nome no Botmaker** (quem fala é um parente: "Sofia" = Antonio) → tratar pelo nome oficial da consulta (DECISOES-STEFANY N6).

[B205] - **Resposta rápida se escolhe pela etapa e se confere pelo CONTEÚDO:** antes de mandar, ler o texto do atalho — se fala de link, proposta, prazo ou cancelamento que o cliente não tem, não vai. **/132 só para quem já recebeu o link** (ERROS-NUNCA-REPETIR, erro 63).

[B207] - **Quem mandou a última mensagem:** na lista do Botmaker, ✔/✔✔ = nossa (áudio, imagem e arquivo nossos não têm colchete); na conversa, balão à direita = nosso, à esquerda = cliente (ERROS-NUNCA-REPETIR, erro 71).

[B208] - **Cliente com duas propostas aprovadas** → não se comenta com ele; a equipe resolve (ERROS-NUNCA-REPETIR, erro 59).

[B212] - **Não sabe responder** → "Entendi, [Nome]! Vou verificar agora as condições certinhas e já te retorno aqui 😊" e chamar a Stefany na hora (guias/02-VIGIA 7.7). "O link não abre" → resposta rápida /147 + conferir no banco se a proposta está viva (guias/02-VIGIA 7.1).


## (origem) ⭐⭐ REGRAS DE 27/11 (Stefany aprovou incluir aqui às 10:26)

[B240] 5. **Bot do Botmaker:** `F.dinsBmEnviar` silencia o bot. Se o cliente receber "Bem-vindo de volta" / "aguarde um atendente" depois da sua mensagem: `F.dinsBmIntent(h,'silenciar_bot_robo')` e 1 linha em `ERROS-RONDA.md`.

[B242] 7. **Comprovante de residência não precisa.** É só confirmar no link e fazer a selfie. Endereço não trava a proposta.


## (origem) 3. A FILA (nesta ordem)

[B277] **a) Cliente esperando:** `F.dinsUrgente()` + quem escreveu no Botmaker nos últimos 20 min + o Zap (regras 12 e 13). `await F.dinsCtx(h)`; cliente falou por último (texto, imagem, áudio) → responder como vendedor. Nossa última já depois da dele, ou só "ok/obrigado" → não responder.

[B280] - **Cópia do contrato** → baixar na tela da assinatura; 2ª via no banco.

[B290] **d) Só com a), b) e c) vazios:** o que venceu em `claude/ESTADO-CLIENTES.md`.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B336] 76. ⭐ **MESMO CLIENTE NAS DUAS PLATAFORMAS (robô 14.34, caso [telefone removido] Shelzia/Fernando):** escreveu no Botmaker e o atendimento seguiu no Zap → o Botmaker não fica vermelho. ⛔ O aviso automático "já estamos te atendendo pelo outro WhatsApp" está DESLIGADO desde o robô 14.36 (saiu pela ponte no Zap, no número errado e com o nome de perfil) — se precisar avisar, o agente manda à mão na conversa PARADA (Botmaker), pelo nome real, nunca pelo nome de perfil. Agente: antes de responder um vermelho do Botmaker, procurar o telefone no Zap (chat_conversations search) — se está andando lá, não duplicar.

[B395] 130. 📌 **PENDENTE (item 8):** a intenção `fechar_loas_sem` do Botmaker fecha a conversa mas NÃO põe a tag 02 I — corrigir no desenho do bot (Bots com fluxos → Chatbots → intenção fechar_loas_sem → ação de tag 02 I), com cuidado, na análise do fim do dia.

[B420] 155. ⛔ **ATUALIZAÇÃO DO ROBÔ NÃO PODE CORTAR ENVIO (robô 15.57, 01/12 22:53–23:00):** várias versões publicadas em sequência recarregaram as abas no meio do envio — "simulação + link interrompida (a ordem sumiu no meio)" em Essony, Rogaciano, Maria Sandra e Paulo Sergio. Regras: (1) a aba não recarrega com simulação/link saindo (últimos 4 min); (2) o Claude junta as correções e publica UMA versão de cada vez, nunca 5 em 15 minutos com o atendimento rodando; (3) depois de publicar, conferir quem ficou "interrompido" e reenviar.

[B422] 157. ⛔ **FECHAR QUEM NÃO TEM POSSIBILIDADE DE NEGÓCIO (Stefany 01/12 22:51):** sem margem, não é aposentado/fora do público, política interna do banco sem outro banco, LOAS sem margem → etiqueta certa + nota + conversa ENCERRADA; não fica aberta ocupando a fila. A faxina do Zap (a cada 10 min) faz isso quando a última mensagem é nossa; **pendente (02/12): fechar também quando o cliente só respondeu "ok/obrigado" depois do retorno negativo.**

[B429]    ⚠ **Erro do chat principal em 02/12 09:41 (regra 99 de novo):** ao reativar os 4 pedidos, um agente da ronda estava reativando os mesmos na mesma hora ("vigia mudou: chk936, aceite, simGravar…") → o André Caetano ([telefone removido], Zap) ficou com DUAS propostas FACTA: [número removido] (R$ 33.016,88, 09:42) e [número removido] (R$ 33.016,44, 09:43 — é a que está no pedido e no link). A primeira fica sem assinar e cancela sozinha (não cancelar). Antes de `dinsAutoMudar` em pedido parado: olhar o fim do histórico do pedido e `dins_agentes`/`dins_donos` NA HORA de mudar, não minutos antes.

[B435] 169. **ROBÔ 15.60–15.63 (02/12 11:05–11:35, "resolver o sistema para o erro não repetir"):** 15.60 vigia da aba do Zap (zr_vivo; 3 min sem sinal → aviso + agente dá F5). 15.61 VIGIA DA JANELA DE 24 H no Zap (`F.dinsJanela1561()`): conversa com próximo passo cuja janela fecha em até 3 h (ou de madrugada/antes de 9h30 → das 20h às 21h) recebe o toque antes de fechar; fase final e com margem → chama o agente com a hora; e promessa "já estou vendo / te falo em poucos minutos" sem nada depois conta como cliente esperando. 15.62 retorno negativo barrado pelo porteiro 15.44 ("não falar por cima") NÃO conta mais como enviado (cliente [telefone removido] LOAS e cliente [telefone removido] espécie 31 ficaram sem retorno desde 01/12 — pedidos voltaram para desfecho 11:30). 15.63 pedido que sumiu depois do "ASSUMIU" é refeito a cada 30 min enquanto não houver pedido do telefone (cliente [telefone removido]: CPF 01/12 19:13, pedido criado à mão 11:30); cliente que diz "não tenho margem / já consultei no Meu INSS" sem CPF → 01 I e encerra (cliente [telefone removido], fechado à mão 11:30). cliente [telefone removido] (Botmaker, FACTA [número removido]): toque saiu 11:32.

[B491] ⭐⭐ **TODA TRAVA OU REDE NOVA NASCE EM "SÓ ANOTA" POR 1 DIA (Stefany 10/12 18:47 "sim", depois do erro das 16:37 — a conferência nova do "já assinou" entrou direto em produção e tirou a etiqueta certa de um cliente do C6):** mudança na nuvem ou no robô que passa a AGIR sozinha sobre cliente (mandar mensagem, mexer em etiqueta ou card, fechar conversa, chamar o agente, anexar ou trocar documento) entra primeiro no modo "só anota": durante 1 dia de atendimento ela grava no diário/contador o que FARIA, sem fazer. No dia seguinte compara-se o anotado com o que aconteceu de verdade (caso a caso, com cliente real); só então liga. A chave de cada mudança passa a ter 3 posições: `0` desliga · `anota` só escreve o que faria · `1` faz. Não vale para correção de erro que está prejudicando cliente agora (essa entra ligada, com teste e conferência, e a Stefany é avisada na hora).
[B492] ⭐⭐ **PUBLICAÇÃO UMA VEZ POR DIA, ÀS 21H (Stefany 10/12 18:47 "sim" — em 10/12 foram 9 publicações da nuvem entre 15:53 e 17:26, com cliente ao vivo, e uma delas quase publicou lixo porque a área de transferência mudou no meio do copiar-e-colar):** nuvem (Cloudflare) e robô (`dinseguro-core.js` no ramo `main`, que as abas baixam sozinhas) só são publicados às 21h, fora do atendimento, tudo junto, com os testes rodados e a conferência no dia seguinte cedo. Durante o dia o trabalho fica em ramo próprio do GitHub (nunca no `main`, porque o `main` É a publicação do robô). **Exceção:** emergência com cliente parado ou erro ativo prejudicando cliente — publica na hora e avisa a Stefany dizendo o que entrou. Regras da pasta `regras/` continuam indo para o GitHub na mesma hora (texto não é publicação de código). Antes de implantar a nuvem: conferir a contagem de linhas na tela (já salvou uma publicação errada em 10/12 17:25). Uma sessão por vez mexe no `nuvem/worker.js`.
[B493] ⭐ **PAINÉIS E DOCUMENTOS DE ACOMPANHAMENTO (Stefany 10/12 20:38):** (1) nunca colocar CPF completo, conta bancária, link de proposta, senha ou chave em painel ou documento — cliente aparece só com primeiro nome e final do telefone; (2) painel usa só leitura nos sistemas (New Corban, Zap Responder, Botmaker): nunca manda mensagem a cliente nem muda proposta; (3) antes de construir painel novo, mostrar a ideia em 3 ou 4 linhas e esperar o OK dela; (4) não fazer painel de funil de vendas (o Zap Responder já tem um nativo) nem do Daycoval (o portal dele já mostra as propostas assinadas e ativas); (5) atualização por "foto de agora", gastando pouco — não precisa ser ao vivo; (6) dizer sempre o que conseguiu abrir e o que não conseguiu. Os três blocos que ela escolheu para o painel principal: saúde do sistema (robô, nuvem, rondas e abas), clientes parados e propostas por banco e fase.
[B494] ⭐⭐ **O LIMITE DAS 21H É SÓ PARA FOLLOW-UP (Stefany 10/12 21:18 "essa regra de após 21h é só para follow-up" · "pode mandar hoje sim"):** das 21h às 8h não sai follow-up nem toque proativo (lembrete de link, toque da simulação, régua, cobrança de assinatura, retorno sem o cliente ter escrito). Resposta a quem escreveu, consulta de CPF, simulação, proposta e link de cliente que está esperando saem a qualquer hora, também depois das 21h. Nunca empurrar para "amanhã cedinho" só por causa do horário; se a consulta travou, o caso é resolvido na mesma noite (a nuvem consulta; o que só existe em tela vira ordem ao robô) e a causa é corrigida. Caso de 10/12: cliente do Botmaker mandou o CPF às 20:48 escrito com traço baixo, a consulta não andou, às 21:06 recebeu "amanhã cedinho te mando" — a Stefany mandou enviar no mesmo dia.
[B495] ⭐⭐ **CPF QUE O CLIENTE MANDOU NUNCA SE PERDE — Botmaker (Stefany 10/12 21:14 "o que aconteceu?" · 21:18 "vamos corrigir também?" · 21:23 "o robô errou de novo"):** caso de 10/12: cliente nova do Botmaker mandou o CPF às 20:48 escrito com traço baixo no meio. (a) Nem o robô nem a nuvem reconheceram como CPF; (b) o agente pediu a consulta duas vezes e a nuvem devolveu, porque só procurava a conversa no Zap; (c) o robô levou o CPF à nuvem e ela respondeu "já é minha", jogando o CPF fora; (d) às 21:16 a cliente escreveu "Obrigada" e recebeu de novo a simulação genérica. Regra, na nuvem: (1) CPF escrito com ponto, traço, traço baixo, barra, vírgula ou espaço vale quando os dois dígitos conferem (`cpfSolto`; chave `BM_CPFSOLTO` = 0 desliga); (2) CPF que o robô traz a uma conversa que já é da nuvem é consultado quando ela ainda não tem o CPF (`BM_CPFDONA`); (3) `CONSULTAR CPF` do agente numa conversa do Botmaker sem pedido nasce na própria conversa do Botmaker (`AG_CPF_BM`); (4) antes de recomeçar a conversa com quem a nuvem não tem CPF, ela procura o CPF que o cliente já mandou nas últimas 3 horas e consulta esse (`BM_CPFVOLTA`). No robô (pendente, publicação das 21h): trocar as leituras estritas de CPF nas mensagens pelo leitor que confere os dígitos (`cpfDoTexto1490`).
[B496] ⭐⭐ **BOTMAKER: NÃO PEDIR CPF DUAS VEZES E NÃO RECOMEÇAR A CONVERSA (Stefany 10/12 21:23 "o robô errou de novo" · 22:11 "resolva tudo"):** caso de 10/12: às 20:33 o agente pediu o CPF e às 20:34 o robô pediu de novo; às 21:17 a nuvem, que entrou depois na conversa, mandou boas-vindas e a mesma simulação padrão que o robô já tinha mandado às 20:31. Regra: (1) robô — antes de pedir CPF no Botmaker o porteiro lê a conversa: se o cliente já mandou um CPF válido nas últimas 3 horas (com qualquer pontuação), não pede e abre a consulta; se o CPF já foi pedido por alguém (robô, agente ou nuvem) depois da última mensagem do cliente, não pede de novo (`GM cpf1708_off = 1` desliga); (2) nuvem — ao abrir uma conversa do Botmaker ela olha o que já saiu nas últimas 12 horas: simulação padrão e pedido de CPF do robô ou do agente valem como se fossem dela; quem só agradece não recebe nada, quem responde curto recebe o pedido de CPF, o resto vai para o agente (`BM_JAFOI = 0` desliga).
[B497] ⭐⭐ **ROBÔ PARADO: O AVISO DAS 7H NÃO PODE FALHAR (Stefany 11/12 08:44 "resolva tudo"):** caso de 11/12: o Chrome do atendimento fechou às 00:13 e às 7h ninguém foi avisado; as abas só voltaram às 08:30, quando a Stefany pediu. A nuvem guardava a hora da última batida só no KV (`batida_t`), que passa do limite de gravações e vai para o D1 com validade de 6 h — às 7h o valor tinha vencido e o aviso não saía. Agora a hora vem do `batida_viva` do D1 (1 por minuto) e a marca do aviso também fica no D1 (`parado_av@d1`); contador `robo_parado_av`. Chave `BATIDA_D1 = 0` volta ao jeito antigo. O aviso sai das 7h às 22h, uma vez por parada, pelo modelo (o WhatsApp Web está no computador parado). Ramo `fix-batida-1112`, publica às 21h (B492).
[B498] ⭐⭐ **TOQUE DO LINK DE NOVO NA MANHÃ SEGUINTE QUANDO O CLIENTE CONVERSOU DEPOIS DO TOQUE (Stefany 11/12 09:07 "novamente no Zap pessoas sem receber o follow-up da manhã"):** casos de 11/12 (3 clientes do Zap): link de 09/12, toque da manhã em 10/12, o cliente respondeu depois do toque (dúvida sobre pagamento, valor, prazo) e nós respondemos; em 11/12 de manhã nada saiu — o toque do link só saía uma vez na vida do link e o acompanhamento do dia não vale para a fase do link. Agora: cliente escreveu depois do último toque do link e ninguém falou com ele hoje → o toque do link (mesmo texto, mesmo link, conferindo antes no banco que não assinou) sai de novo de manhã, 1 por dia, só se houve conversa depois do anterior. Sem conversa depois do toque a régua acaba como antes (17h: mensagem final + 01 A + fecha). Chave `ZEL_LINK_RE = 0` desliga. Ramo `fix-batida-1112`.
