# REGRAS POR SITUAÇÃO — FASE FINAL: DESBLOQUEIO, ANUÊNCIA, AVERBAÇÃO, VIDEOCHAMADA

> **Quando ler:** Cliente assinou e falta desbloquear, confirmar a anuência, averbar, videochamada, ou é benefício novo (data dos 90 dias).
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 41 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B063] 24. ⛔ **Data da liberação → PDF da conversa, SEMPRE (Stefany 29/11 07:43, 'isso não pode ser esquecido'):** todo cliente que recebe a mensagem de aprovado + data da liberação tem o **PDF da conversa baixado** — inclusive quem já recebeu antes. Zap: o robô 13.32 gera sozinho. Botmaker: o chamado (`F.dinsUrgente()`) mostra `BAIXAR_PDF_CONVERSA` até baixar (⋮ → Baixar conversa → cada sessão) e marcar `F.dinsPdfOk(h)`. ⚠ O Botmaker só baixa sessão **concluída**: se a sessão com a mensagem da data ainda estiver aberta, baixar as concluídas e voltar quando ela fechar (só marcar `dinsPdfOk` com a sessão da data baixada).

[B076] 37. ⛔ **BENEFÍCIO NOVO (menos de 91 dias de DDB) NUNCA RECEBE COBRANÇA DE DESBLOQUEIO (29/11 13:10, caso Rivadal: recebeu a data ontem e hoje às 8h o robô mandou "só falta o desbloqueio"):** robô 13.58 pula a cobrança de desbloqueio (Botmaker e Zap) de quem está marcado em `F.dinsAprovado90(h)`, está em "desbloq. entrante" ou tem DDB < 91 dias. Mandou a data → marcar `F.dinsAprovado90(h)` sempre.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B111] - **Desbloqueio** (só AVERBE JÁ, nunca entrante) → linha pessoal + /dsg25a + /dsg25 (`F.dinsMandaDesbloqueio`); **anuência** → linha + /anuencia + /anuencia2 (`F.dinsMandaAnuencia`). Meu INSS pede "Seção de demandas judiciais" → o cliente precisa trocar a agência do INSS. App bloqueado/não consegue desbloquear → primeiro assinar pelo link; depois a gente ajuda tela por tela. Portabilidade também precisa do desbloqueio.

[B116] - **Vídeo-chamada:** nunca oferecer de cara; ajudar por print; só para quem não consegue mesmo e com o ok da Stefany.


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B128] - **IN100** (DDB entre ~90 e 120 dias): consultar na Quali depois do aceite e antes do link; saldo menor → refazer com o saldo; R$ 0 → sem margem. DDB < 90 dias não consulta (robô 10.68–10.72) (PADRAO-IN100-MARGEM-ATUALIZADA-22-11).

[B129] - **Desbloqueio travado no gov.br** → ligar no **135** (grátis, seg–sáb 7h–22h) pedindo "desbloqueio do benefício para empréstimo consignado" (PROCESSO-DESBLOQUEIO-TRAVADO). Assinatura é SEMPRE pelo celular.

[B130] - **C6 pago** → /22N (só ela) e o robô segue o pós-venda; anuência feita (print "ativo" no Meu INSS) → /pos_anuencia.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B147] - **Assinou** → ⛔ nunca responder só "agora é aguardar": sempre dizer o próximo passo dele (desbloqueio quando o banco pedir — regra de "só AVERBE JÁ" acima, mais nova, vale sobre a de 17/11 que mandava na hora) (PADRAO-ASSINOU-JA-MANDA-DESBLOQUEIO).

[B164] - **Cliente que já fechou (01 D, pago ou na esteira) volta a escrever** → nunca pedir CPF, nunca consulta nova, nunca "Recebi o seu CPF": responder com o andamento real da esteira (perguntar à Stefany se não souber). Só "ok/obrigado/combinado" não precisa de resposta (PADRAO-01D-PASSA-PARA-VIGIA, caso Jeniffer).

[B170] - **Esteira sem pular etapa:** assinatura → desbloqueio → averbação → **anuência** → pós-anuência → pagamento. Averbou → dizer que o próximo passo é a anuência; ⛔ nunca "última etapa". Cliente diz que fez uma etapa → consultar o banco de novo e mandar a seguinte (PADRAO-CLIENTE-PAGO-E-VIDEO, PADRAO-REGRAS-11-11-2026, caso Waldirene).

[B171] - **Videochamada do banco** (link nuvidio) → mandar com o passo a passo (permitir câmera e microfone, pôr os dados, fazer a chamada; ao terminar o valor cai); 10 min sem resposta → perguntar se conseguiu ou precisa de ajuda (PADRAO-CLIENTE-PAGO-E-VIDEO).

[B175] - **Tabela:** sem pedido do cliente ou da Stefany, nunca tabela com carência ("90 DIAS", "+90d Car") nem ILETRADO; entre as que sobram, a que libera mais (PADRAO-REGRAS-11-11-2026).

[B177] - **Desbloqueio pelo WhatsApp Web** (sem resposta rápida) → texto à mão: linha pessoal + 1️⃣ entrar no Meu INSS com o gov.br · 2️⃣ buscar "desbloquear" e escolher desbloquear o benefício para empréstimo · 3️⃣ selecionar o benefício, Desbloquear e confirmar + "me manda um print" (PADRAO-REGRAS-11-11-2026, caso Mauro).

[B190] - **Averbadora do C6 só roda a partir das 07:00:** quem assina de madrugada não é averbado na hora. Não dizer que "o banco está demorando" sem ler as Observações (ESTEIRA-C6-COMO-LER).

[B196] - **Data de pagamento (só para APROVADO e com DDB de menos de 91 dias):** DDB + 91 dias corridos; caiu em sábado, domingo ou feriado nacional → próximo dia útil (feriados nacionais: 1/jan, Sexta-feira Santa, 21/abr, 1/mai, 7/set, 12/out, 2/nov, 15/nov, 20/nov, 25/dez). Mensagem: está aprovada, o que segura é a regra do INSS para benefício novo, e a data. Depois disso não mandar follow-up; só responder se voltar (PADRAO-DATA-DE-PAGAMENTO-90-DIAS). Antes de aprovado vale a regra do prazo de 60 minutos.


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B256] 20. **Prazo depois de APROVADO:** conferir o DDB. Menos de 91 dias → regra do INSS + a data. 91 ou mais → até 60 minutos. (Antes de aprovado o robô trava data — trava 10.95 — e isso está certo.)


## (origem) 3. A FILA (nesta ordem)

[B288] **c) LISTA QUENTE — quem assinou e não recebeu:** `F.dinsListaQuente()` + `F.dinsEsteiraDc()`.
| Status no banco | Significa | O que fazer |
|---|---|---|
| **AGUARDA DESBLOQ. ENTRANTE** | Aprovada; benefício com menos de 91 dias. **Cliente não consegue desbloquear.** | ⛔ NÃO mandar desbloqueio. Uma vez: aprovada + a **data** (DDB + 91 dias, próximo dia útil). Marcar `F.dinsAprovado90(h)`. |
| **AVERBE JA** (mais de 90 dias de DDB) | Falta desbloquear no Meu INSS | `F.dinsMandaDesbloqueio(h)` (no Zap: passo a passo na mesma conversa). ⭐ Cobrar **30 min** depois, **1 h depois** dessa e **no dia seguinte a partir das 8h** (Stefany 28/11 18:09; no Botmaker o robô 13.21 e no Zap o robô 13.29 fazem sozinhos) |
| **AGUARDA ANUENCIA** | Falta a anuência | /anuencia + /anuencia2. ⭐ Cobrar **30 min** depois, **1 h depois**, **2 h depois** e **no dia seguinte a partir das 8h** (Stefany 28/11 18:09; Botmaker: robô 13.21; Zap: robô 13.29) |
| Em análise / averba online | Banco trabalhando | Aguardar; 24 h → Stefany |
| Documento / vídeo / conta recusada | Falta algo | Pedir (vídeo: perguntar à Stefany) |
| Pago | Recebeu | Pós-venda (robô) |
| Recusada / cancelada | Banco recusou | Outro banco |

[B289] - AVERBE JA e ANUÊNCIA seguem os tempos da tabela acima (28/11 18:09). Os outros status: no máximo 1 cobrança por manhã e 1 por tarde por cliente. Anotar 1 linha no `ESTADO-CLIENTES.md`. Cliente que respondeu → atender, não cobrar.


## (origem) 6. Regras que nunca falham

[B297] - ⛔ Anuência só depois de averbado.

[B301] - ⛔ Travas do robô (reescrever, nunca contornar): "SMS"; CPF de quem já mandou; "link" sem o link; 90 dias/data só para aprovado.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B318] 58. ⭐ **CONTA ALEATÓRIA → PEDIR A CONTA DEPOIS DO DESBLOQUEIO (Stefany 30/11 17:08, caso cliente [telefone removido] Zap, C6 [número removido] digitada na Caixa 3880 poupança):** proposta digitada com a **conta aleatória** (Caixa 104 / 3880 / 1111131 poupança) e o cliente **fez o desbloqueio** → pedir para ele **confirmar a conta onde quer receber** (banco, agência, número, corrente ou poupança). ⛔ Nunca dizer que a conta é aleatória — só "me confirma a conta para o dinheiro cair certinho". A troca da conta na proposta assinada é com a Stefany (avisar com nome + telefone + plataforma + a conta que o cliente mandou).

[B324] 64. ⭐ **ANUÊNCIA/DESBLOQUEIO: STATUS VISTO NO BANCO = MANDA NA HORA (Stefany 30/11 17:50, "claro, nem precisa perguntar"):** viu no banco "AGUARDANDO ANUÊNCIA" → manda já a linha pessoal + /anuencia + /anuencia2; "AVERBE JÁ"/falta desbloqueio → linha + /dsg25a + /dsg25. Não perguntar à Stefany antes. Depois conferir que a mídia saiu (status "sent/read", não "error").

[B326] 66. ⭐ **ANUÊNCIA: "EMPRÉSTIMO NÃO ENCONTRADO" NO MEU INSS (Stefany 30/11 18:03, caso cliente [telefone removido] Zap — "isso é padrão"):** o contrato pode levar de 5 a 60 minutos para aparecer, mas geralmente aparece nos primeiros 5 a 15 minutos. Resposta padrão: é normal, leva uns minutinhos; **fechar o app Meu INSS, entrar de novo com o login e ir na parte de confirmação**; se não aparecer, tentar de novo daqui a pouco. Curto, sem alarme. (Antes da assinatura, "empréstimo a confirmar não encontrado" continua significando "está em análise".)

[B330] 70. ⛔⛔ **FASE FINAL (DESBLOQUEIO / ANUÊNCIA) É COM O AGENTE — ROBÔ SÓ CHAMA (robô 14.24, Stefany 30/11 18:15, caso cliente [telefone removido] Zap: ela já tinha confirmado no Meu INSS e mandado o extrato, e o robô mandou "o desbloqueio deu certo, agora confirme no Meu INSS"):** nos dois atendimentos (Botmaker e Zap) o robô não manda mais o passo a passo nem as cobranças de desbloqueio/anuência. Na hora em que mandaria, ele chama o agente (Ronda imediata, motivo "fase final (...) — hora do ..."). O agente: lê a conversa inteira, confere no banco (esteira) e no extrato do INSS o que já foi feito, e só então fala com o cliente (passo a passo, cobrança ou "já está certo, agora é aguardar"). Desligar: `__R.dinsPos1424(0)`.

[B339] 79. ⭐ **SEM BIOMETRIA NO INSS → DESBLOQUEIO COM LOGIN DO BANCO (Stefany 30/11 20:31, caso cliente [telefone removido] Zap: "a selfie não quer passar"):** cliente que tentou a selfie/reconhecimento facial do Meu INSS e não passa de jeito nenhum (geralmente não tem biometria coletada) → fazer o desbloqueio entrando no gov.br pelo **"Login com seu banco"** (autenticação bancária, sem selfie). Mandar: 1 linha curta pessoal + **0biometria** (imagem) + **1biometria** + **2biometria** — no Botmaker pela fila (`atalhos:['/0biometria','/1biometria','/2biometria']`), no Zap pelas respostas rápidas de mesmo nome (criadas em 30/11 em todos os departamentos; `chat_send` action `quick_reply`). Antes disso pode dar 1 dica simples (lugar claro, sem óculos, celular na altura do rosto). **Não conseguiu nem pelo banco** → ir ao cartório eleitoral (TRE/TSE) da região fazer a coleta da biometria: linha curta + **INSS27-2** (canais de apoio do TSE/TRE); ligar no 135 também ajuda. A maioria consegue pelo banco — oferecer o banco primeiro.

[B345] 85. ⭐ **DAYCOVAL: ASSINOU DEPOIS DAS 18H → LIBERAÇÃO NO DIA SEGUINTE (Stefany 30/11 22:03, caso cliente [telefone removido] Zap, Daycoval [número removido]: assinou e desbloqueou à noite):** no Daycoval/Quero Mais, cliente que assina (e desbloqueia) depois das 18h tem a liberação no **dia seguinte** — dar esse prazo a ele: "como a sua assinatura foi depois das 18h, o banco faz a liberação amanhã; assim que o dinheiro estiver na sua conta eu te aviso". Vale para DDB com **mais de 90 dias** (já é liberação). DDB com **menos de 90 dias** → continua valendo o prazo da aprovação (a data do INSS, DDB + 91 dias). No dia seguinte: conferir no portal Daycoval (Minhas Propostas) e, integrado/pago → avisar o cliente (/22N) e pós-venda. Fernando: avisado 30/11 22:05; nota interna na conversa do Zap; **01/12 de manhã conferir a liberação e avisar.**

[B352] 92. ⛔⛔ **FACTA "215 – AGUARDA AVERBAÇÃO" COM "BENEFÍCIO BLOQUEADO" = FALTA O DESBLOQUEIO, NÃO "ESTÁ EM ANÁLISE" (Stefany 01/12 08:25–08:26, "é seu dever, nem deveria perguntar"; caso cliente [telefone removido] Zap, FACTA [número removido]: assinou 10/11 e ficou 20 dias ouvindo "está em análise, não precisa fazer nada", enquanto todo dia às ~6h a FACTA tentava averbar e o INSS devolvia "IF – BENEFÍCIO BLOQUEADO NA CONCESSÃO"):** antes de dizer "em análise" de proposta FACTA, ler as **observações da proposta** no New Corban (`observacoes_proposta`): "Retorno Dataprev: IE/IF – benefício bloqueado…" → o cliente precisa **desbloquear no Meu INSS** → mandar NA HORA (sem perguntar à Stefany): 1 linha (já está aprovado, só falta liberar o benefício) + **dsg25a + dsg25** (vídeo), e acompanhar. DDB com menos de 91 dias → é benefício novo: dar a data (regra da data), não desbloqueio. Vale igual para Qualibank ("Aguardando Averbação – benefício bloqueado pelo beneficiário") e C6 (AVERBE JÁ).

[B356] ## 96. Fase final — documento ilegível derruba a liberação (01/12, Eduardo e Fernando)

[B359] - Persuasão na fase final: falar que "o banco pediu" e que é o último detalhe para liberar hoje; tom curto e animado. Ex.: "Eduardo, falta só um detalhe pro dinheiro cair hoje 🙏 O banco pediu uma foto mais nítida da sua CNH: tira de novo frente e verso, FORA do plástico, bem de pertinho e num lugar claro? Assim que chegar eu já mando e te passo a videochamada final ✅"

[B363] 98. ⭐⭐ **FASE FINAL NUNCA FICA SEM DONO (Stefany 01/12 09:33 "quem controla, onde está contando esse tempo"; robô 14.63):** o robô conta o tempo da fase final (Zap: `__R.dinsZrCob1329()`; Botmaker: régua do [FOLLOW-UP]) e na hora de cada cobrança chama o agente (14.24). Furo achado: depois da última cobrança, ou quando o cliente respondia, ninguém mais voltava (Antonio José da Silva Fay: nada desde 29/11 08:05; Vanda e André: nada desde 30/11). Agora, enquanto a fase no banco não mudar, o robô chama o agente **1x de manhã (9h) e 1x à tarde (15h), todo dia** (motivo "acompanhamento da fase final"). O agente confere no banco, lê a conversa e fala com o cliente (desbloqueio, anuência, documento, videochamada); janela do Zap fechada → WhatsApp Web. Ver: `__R.dinsAcomp1463()`, `__R.dinsPos1424().chamados`.

[B364] 99. ⛔⛔ **CHAT PRINCIPAL NÃO ATROPELA O AGENTE (01/12 09:41, caso cliente [telefone removido] Zap: o agente chamado pelo robô mandou linha + 0/1/2biometria às 09:41:37 e o chat principal mandou o MESMO conjunto às 09:41:43 — duplicado):** causa — o chat principal leu a conversa às 09:39, demorou para abrir os prints e mandou sem reler, e não olhou que o robô já tinha chamado um agente para esse cliente (`dins_chamados` 09:39 e 09:41). O envio do Zap pelo conector não passa pelo robô, então a trava 14.60 não pega. **Regra para o chat principal e para todo agente:** imediatamente antes de mandar qualquer coisa ao cliente → (1) reler as últimas mensagens da conversa (`chat_messages` list / `dinsCtx`); se saiu mensagem nossa depois da última dele, NÃO mandar; (2) olhar `localStorage.dins_chamados` (aba do Botmaker): chamado desse cliente nos últimos 10 min e agente ativo em `dins_agentes` → deixar com o agente, não mandar.

[B365] 100. ⭐ **SENHA DO GOV.BR / CONTA BLOQUEADA / NÃO CONSEGUE ENTRAR NO MEU INSS (Stefany 01/12 10:05, vídeo "Recuperar senha INSS com biometria facial ou conta bancária"; caso cliente [telefone removido] Zap: "diz que fui bloqueado"):** cliente que não consegue entrar no Meu INSS (esqueceu a senha, conta bloqueada, não acha o login) → 1 linha curta + o vídeo https://youtu.be/W-iONEV813Y (Zap: resposta rápida **senha_gov**, em todos os departamentos; Botmaker/WhatsApp Web: a mesma linha com o link). Depois que entrar, segue o desbloqueio normal (dsg25a + dsg25) ou, sem biometria, o login pelo banco (0/1/2biometria — regra 79).

[B366] 101. ⛔⛔ **ANUÊNCIA/DESBLOQUEIO: O PADRÃO SAI SEMPRE, PARA TODOS (Stefany 01/12 10:10 "é uma mensagem padrão… o robô entrou e não mandou, o agente entrou também e não mandou… padronizar para todos"; caso Fernando da cliente [telefone removido] Zap, Daycoval [número removido] "AGUARDA ANUENCIA" às 09:59):** o que deu errado — (1) o robô do Botmaker mandou a linha "Te mando abaixo como fazer:" pela ponte NO ZAP (onde o Fernando estava sendo atendido) e tentou as respostas rápidas no Botmaker, onde não existem: saiu "/anuencia" ESCRITO no Botmaker e o conteúdo nunca chegou; (2) o agente foi chamado às 09:59 e às 10:07 e respondeu "se aparecer no Meu INSS um pedido pra confirmar, é só confirmar" — sem o padrão; (3) a mensagem do robô saiu com o nome "Shelzia" (nome de perfil do outro número). Robô 14.65: (a) no Botmaker o conteúdo da /anuencia, /anuencia2 e /pos_anuencia sai pela API (nunca mais "/anuencia" escrito); (b) cliente que está sendo atendido no Zap NÃO recebe a linha do robô do Botmaker — o robô chama o agente; (c) o chamado diz exatamente o que mandar. **Agente, quando a fase for falta anuência:** ler a conversa; se o padrão ainda não saiu → 1 linha pessoal curta + **anuencia + anuencia2** (Zap: `chat_send` quick_reply `6b0dcb9ebccc9ac39abbf22b` e `6b0dcb9e94ef50f5cbf56a6a`; Botmaker: fila `/anuencia` + `/anuencia2`). **Falta desbloqueio:** conferir DDB (< 91 dias = só a data); senão linha + **dsg25a + dsg25** (Zap `6b0dbc6abccc9ac39ab9e9af` e `6b0dbc6a80681979bf158073`). Nunca trocar o padrão por frase genérica ("se aparecer, é só confirmar"). Depois que o cliente confirmar → **pos_anuencia**.

[B367] 102. ⛔⛔ **"/ATALHO" ESCRITO PARA O CLIENTE — CAUSA ACHADA E FECHADA (Stefany 01/12 10:42, print do Botmaker Shelzia/Fernando NN5WX: "[Dinseguro] /anuencia" às 10:01 — "já pedi hoje para não ter esse erro e ele persiste"; sugestão dela: clicar em resposta rápida em vez de escrever):** causa — pela tela o robô digitava "/anuencia" na caixa e apertava Enter para escolher a linha da lista; quando a lista não pegava o Enter, o Enter ENVIAVA o texto. Robô 14.66: resposta rápida com conteúdo conhecido **não passa mais pela tela** — sai pela API com o conteúdo de verdade (anuencia, anuencia2, pos_anuencia, dsg25, dsg25a, inss6, inss6a e todo atalho de texto que o robô já aprendeu: golpe_medo, W40, 102, 103, 132, n30…). Só atalho desconhecido ainda usa a tela. Se aparecer "/algo" escrito de novo: anotar o atalho aqui e cadastrar o conteúdo dele no robô (FIXO1461).

[B368] 103. ⛔ **SEM MARGEM → NÃO PEDIR EXTRATO (Stefany 01/12 10:55, caso Leonice Botmaker 7RFNYV, margem R$ 19,66: o agente respondeu "Hoje, sem margem, não libera… me manda o extrato de empréstimo do Meu INSS tirado hoje?" — "não precisa ficar pedindo extrato de empréstimo para quem não tem margem"):** cliente com desfecho sem margem que volta a escrever ("será que libera?", "ok") → resposta curta e carinhosa, porta aberta ("assim que liberar margem eu te aviso"), **sem pedir extrato nem nada**. Robô 14.67 recusa (Botmaker e Zap) mensagem que pede extrato a quem terminou em sem margem nos últimos 15 dias. (Extrato só se pede para quem TEM margem e precisa conferir — regra 83.)

[B371] 106. ⭐ **NÃO CONSEGUE ENTRAR NO GOV.BR → ORDEM DAS SAÍDAS, COM O NUBANK NO FIM (Stefany 01/12 11:41, caso cliente [telefone removido] Zap: Sicredi deu erro na autenticação bancária):** (1) recuperar a senha do gov.br pelo próprio app (vídeo **senha_gov**); (2) entrar pelo **"Login com seu banco"** com o banco dele (0/1/2biometria); (3) se o banco dele não funcionar → **abrir conta no Nubank** pelo celular (grátis, abre na hora) e fazer o "Login com seu banco" pelo **Nubank** — "todos os nossos clientes conseguem fazer a autenticação pelo Nubank". Zap: resposta rápida **nubank_gov** (todos os departamentos); Botmaker/WhatsApp Web: o mesmo texto. Depois de entrar → desbloqueio normal (dsg25a + dsg25).

[B372] 107. ⭐⭐ **DAYCOVAL — ACOMPANHAMENTO ATÉ O PAGAMENTO (Stefany 01/12 11:42 "está sendo acompanhado pelo robô? de quanto em quanto tempo?"; caso cliente [telefone removido] Zap, [número removido]: confirmou a anuência 10:30, o Daycoval marcou INTEGRADA por volta de 10:58 e a /22N só saiu 11:43, à mão):** como funciona — a aba fixa do Daycoval (Minhas Propostas) é lida pelo robô **a cada 10 min** (status + legado de cada proposta: Pendente Formalização → Formalização Concluída → AVERBA ONLINE / AGUARDA ANUENCIA → INTEGRADA = pago); ver `F.dinsEsteiraDc()` (campo `atualizado` = última leitura). Fase → ação: falta desbloqueio/anuência → padrão (regra 101) · **INTEGRADA → /22N na hora** e começa o pós-venda da regra 105. Furos fechados no robô 14.70: (1) a aba ficava na tela de simulação depois de uma digitação e a leitura parava (10:58–11:45) — agora volta sozinha para Minhas Propostas 5 min depois (só segura com digitação ativa nos últimos 20 min); (2) PAGO de cliente atendido no Zap não tinha como sair pela tela do Botmaker — agora a /22N sai pelo Zap e o pós-venda começa sozinho. Agente: `F.dinsEsteiraDc().atualizado` com mais de 20 min → clicar no menu Minhas Propostas da aba do Daycoval (nunca por endereço).

[B424] 159. ⭐⭐ **FULLCONSIG PELA NUVEM — TESTE APROVADO (01/12 23:23–23:40, Stefany: "vamos tentar colocar esse usuário do Full pois tenho 2"; 23:35 "pode confirmar, 19813 vai ficar aqui [na nuvem], amanhã coloco outro no outro por fora… sempre que aparecer isso pode configurar a nuvem para acessar mesmo assim"):** a Stefany digitou o usuário e a senha no cofre da nuvem (Cloudflare, worker dinseguro-zap, segredos `FC_LOGIN` e `FC_SENHA` — o Claude nunca vê nem digita). Rota só de teste na nuvem: `GET /fc_teste/<caminho secreto>?cpf=<11 dígitos>` — abre o login, entra (form `login` + `senha` em `/login/login`), e quando o FullConsig responde "sessão ativa" manda de novo com `confirmar_sessao=<código que ele devolve>` (autorizado pela Stefany: entra mesmo assim); depois consulta em `/consulta/validaConsultaOffline`. **Resultado:** sem bloqueio de servidor; login + consulta em 1,4–1,7 s; José Raimundo …0315 = margem R$ 567,35 e Neivoir …0049 = R$ 427,74, iguais aos do Chrome. O cofre da nuvem já tinha `NC_TOKEN` (New Corban) e `ZR_API_KEY` (Zap); **não tem a chave do Botmaker**. ⚠ **Hoje o usuário da nuvem é o MESMO do Chrome (19813@Administrador):** cada um que entra derruba o outro ("Sessão encerrada — acesso em outro computador" → Entrar novamente → Login → "Encerrar a outra sessão e entrar"). Às 23:40 o Chrome ficou logado de novo (a nuvem ainda não consulta para cliente). **Pendente 02/12:** (1) a Stefany põe o OUTRO usuário no Chrome (o 19813 fica só na nuvem); (2) nuvem guardar a sessão (não logar a cada consulta) e fazer a consulta completa (CPF → benefícios → margem/espécie/conta por benefício); (3) ligar a triagem da nuvem primeiro só nos números de teste; (4) chave do Botmaker no cofre, se a Stefany quiser a busca de CPF pelo Botmaker na nuvem. Publicar na nuvem: editor do worker → escolher a versão "Mais recente" (senão fica só leitura) → Ctrl+H → Ctrl+Alt+Enter → Implantar.

[B434] 168. **JANELA DE 24 H FECHA SEM NINGUÉM AVISAR (Stefany 02/12 11:00–11:21, caso Eduardo de cliente [telefone removido] Zap, Qualibank QUA0003361970 R$ 5.018,39: aprovado, 1º desconto em janeiro, valor programado para cair hoje — a janela fechou 02/12 09:02 e ninguém mandou nada):** causas — (1) fase final não tem lembrete automático (o 15.16 para em Assinou/Desbloqueio/Pago) e o agente só é chamado às 9h; (2) das 21h às 8h40 as abas estavam fechadas; (3) os toques das 9h saem em fila (Rosalina recebeu 09:07). Além disso a aba do Zap travou entre ~10:15 e 11:05 (recarregada; robô 15.60 vigia a aba do Zap). **Proposta aguardando OK da Stefany:** vigia de "janela fechando" — toda conversa com próximo passo (link sem assinar, simulação sem resposta, fase final, aprovado) cuja janela fecha nas próximas 3 h recebe a mensagem da fase ANTES de fechar; janela que fecha de madrugada → até 20:30 da noite anterior; fase final → agente com prioridade e o horário da janela. Lugar certo: nuvem (fatia 4). Eduardo: sem caminho hoje (modelo proibido para cliente, WhatsApp Web parado desde 01/12 ~14h com 53 na fila) — texto pronto entregue à Stefany.


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B441] - Desbloqueio (dsg25a/dsg25) só DEPOIS de o cliente assinar (Rosilene 02/12).


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B442] 171. ⛔⛔ **FACTA NO INVALIDEZ SÓ COM 60 ANOS OU MAIS, OU COM MAIS DE 15 ANOS DE DDB (Stefany 02/12 19:37–19:45, "facta só acima de 60 anos ou com mais de 15 anos de ddb"; caso Willian dos cliente [telefone removido] Botmaker J15RL5HUJZG3F3G3AC02, espécie 32, 50 anos, DDB 19/10/2026):** o chat principal digitou a FACTA [número removido] (R$ 48.822,56) só porque a simulação e a digitação da FACTA passaram — ERRADO. **O banco aceitar a simulação NÃO autoriza sair da régua.** Invalidez com menos de 60 anos e DDB com menos de 15 anos → nunca FACTA; seguir a régua pela idade (40–52 Daycoval/Quero Mais · 53–57 C6 · 58–59 Qualibank quando tiver tabela · ≤39 C6). Daycoval/Quero Mais recusou → C6.
