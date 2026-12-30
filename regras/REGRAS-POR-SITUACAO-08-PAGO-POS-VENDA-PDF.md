# REGRAS POR SITUAÇÃO — PAGO, PÓS-VENDA E PDF DA CONVERSA

> **Quando ler:** Proposta paga/integrada, confirmar que recebeu, pós-venda, margem que sobrou, PDF da conversa.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 20 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B063] 24. ⛔ **Data da liberação → PDF da conversa, SEMPRE (Stefany 29/11 07:43, 'isso não pode ser esquecido'):** todo cliente que recebe a mensagem de aprovado + data da liberação tem o **PDF da conversa baixado** — inclusive quem já recebeu antes. Zap: o robô 13.32 gera sozinho. Botmaker: o chamado (`F.dinsUrgente()`) mostra `BAIXAR_PDF_CONVERSA` até baixar (⋮ → Baixar conversa → cada sessão) e marcar `F.dinsPdfOk(h)`. ⚠ O Botmaker só baixa sessão **concluída**: se a sessão com a mensagem da data ainda estiver aberta, baixar as concluídas e voltar quando ela fechar (só marcar `dinsPdfOk` com a sessão da data baixada).

[B076] 37. ⛔ **BENEFÍCIO NOVO (menos de 91 dias de DDB) NUNCA RECEBE COBRANÇA DE DESBLOQUEIO (29/11 13:10, caso Rivadal: recebeu a data ontem e hoje às 8h o robô mandou "só falta o desbloqueio"):** robô 13.58 pula a cobrança de desbloqueio (Botmaker e Zap) de quem está marcado em `F.dinsAprovado90(h)`, está em "desbloq. entrante" ou tem DDB < 91 dias. Mandou a data → marcar `F.dinsAprovado90(h)` sempre.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B112] - **Extrato** que o cliente manda → ABRIR o PDF e conferir a margem antes de liberar link; vale o extrato (PADRAO-EXTRATO-DE-EMPRESTIMO-CONFERIR-MARGEM).


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B130] - **C6 pago** → /22N (só ela) e o robô segue o pós-venda; anuência feita (print "ativo" no Meu INSS) → /pos_anuencia.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B148] - **Pós-pagamento:** pago → só a /22N; "já caiu?" respondido com "obrigado", "graças a Deus", "deu certo" ou emoji = CAIU (ler pelo contexto, sem ser literal) → comemoração + /W40 → 30 min (ou quando responder) → /102 + /103. ⛔ Nunca /22N, /W40, /102 e /103 juntos. Caiu com atendente na conversa → faz igual. Disse que não caiu depois do prazo → conferir no banco e avisar a Stefany (PADRAO-POS-PAGAMENTO-CADENCIA, CHECKLIST-FIXO-VIGIA).

[B149] - **Daycoval:** status sempre em Minhas Propostas (nunca chutar); "Integrada" → só a /22N, nunca escrever "já foi pago"; cliente sem conta corrente → pedir a conta onde quer receber (CHECKLIST-FIXO-VIGIA).

[B151] - **Tag do pago e do sem margem:** pago com sobra de margem → 01 D + 01 J; pago sem sobra → 01 D + 01 k. **01 k só para quem contratou**; quem não contratou e está sem margem = 01 I (VARREDURA-CHAT-PROPRIO-17-11, CHECKLIST-FIXO-VIGIA, PADRAO-TAGS-01).

[B153] - **Margem que sobrou (pós-venda):** margem da consulta (Multicorban/ficha) − parcela do contrato pago. Nunca usar a parcela de uma proposta antiga como margem. Valor ≈ parcela × 44 em 108x (ERROS-VIGIA-16-11-TARDE, caso Alessandro).

[B156] - **Cliente 01 D diz que o dinheiro não caiu** → "vamos consultar no banco e solicitar o reenvio; assim que o pagamento for refeito, te aviso". O reenvio é da Stefany: lembrar ela a cada 2 h (8h–20h) até resolver (PADRAO-CLIENTE-01D-QUER-MUDAR-VALOR, caso Jeferson). **Daycoval integrado com conta aleatória / sem conta corrente** → pedir a conta onde quer receber (banco, agência, conta com dígito, corrente ou poupança); o valor é reenviado no dia seguinte (PADRAO-DAYCOVAL-APROVADO-DESBLOQUEIO).

[B164] - **Cliente que já fechou (01 D, pago ou na esteira) volta a escrever** → nunca pedir CPF, nunca consulta nova, nunca "Recebi o seu CPF": responder com o andamento real da esteira (perguntar à Stefany se não souber). Só "ok/obrigado/combinado" não precisa de resposta (PADRAO-01D-PASSA-PARA-VIGIA, caso Jeniffer).

[B172] - **Pago e recebeu** → antes da /W40, ver no Multicorban se sobrou margem; sobrou → oferecer o valor extra para liberar hoje na mesma conta (01 J) (PADRAO-CLIENTE-PAGO-E-VIDEO).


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


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B332] 72. ⭐ **PDF DA CONVERSA DO ZAP SAI SOZINHO NA ASSINATURA (robô 14.25, caso Vanda):** o robô não via que o cliente do Zap tinha assinado (sem régua do Botmaker), então o PDF da assinatura não saía. Agora ele olha a esteira pelo link do pedido. Momentos do PDF: assinatura, mensagem de aprovado + data, pagamento.

[B337] 77. ⭐ **PDF DA CONVERSA NAS DUAS PLATAFORMAS (robôs 14.29–14.33, Stefany 30/11 19:05–19:19):** pasta do dia: MÊS / DIA / NOME - telefone - CPF - Proposta / **Botmaker** (um PDF por sessão — TODAS as sessões — + Arquivos) e **Zap Responder** (PDF + Arquivos). Baixou um, o robô pede o outro. Botmaker: o agente roda numa aba PRÓPRIA (papel vigia): abrir `https://go.botmaker.com/#/chats/<hash>` e `await F.dinsBmBaixarConversa(hash)`; a aba do Zap salva; conferir com `F.dinsBmPdfVer()`. A API do Botmaker só dá arquivos dos últimos 30 dias (o resto fica dentro dos PDFs das sessões).

[B338] 78. ⭐ **CHAMADOS DO ROBÔ PRIMEIRO + PDF COM O HISTÓRICO TODO (robô 14.38, Stefany 30/11 20:05–20:06 "sim"):** (a) Caso cliente [telefone removido] (Zap): mandou o RG e ficou ~10 min sem resposta. Causa: a nuvem grátis da Cloudflare tem limite de 1.000 gravações por dia; em 30/11 passou desse limite por volta de 16:15 e parou de guardar os pedidos do robô → a "Ronda imediata" não foi mais disparada (a aba de Tarefas mostrava "último chamado 16:15"); só as rondas de horário fixo rodaram. O limite volta à meia-noite UTC (21:00 de Brasília). (b) Robô 14.38: todo chamado fica anotado no localStorage do Botmaker (`dins_chamados`: nome, fone, conv, k, plat, motivo) e a nuvem é chamada no máximo 1 vez a cada 3 min (gasta menos gravações). (c) A Ronda imediata lê `dins_chamados` na entrada e atende ESSES clientes antes de olhar a fila; Zap olha da 1ª à 3ª página; foto/arquivo do cliente também conta como "esperando". (d) PDF do Zap (robôs 14.38–14.41): junta as conversas do número, da mais antiga à atual, com uma faixa "ATENDIMENTO ANTERIOR · desde dd/mm" separando cada atendimento. Sozinho, o robô junta as conversas que ele já viu desse número (a chave do robô não abre o histórico completo do Zap). Para o histórico INTEIRO (inclusive de meses atrás): o agente pega os ids no conector (`chat_conversations` action `contact_history` da conversa atual) e roda, em qualquer aba do robô, `F.dinsZrHist('<conversa atual>', ['<id1>','<id2>',…])` → a aba do Zap gera e salva o PDF completo na pasta do cliente (Zap Responder) e guarda os ids para os próximos PDFs. Conversa fechada continua baixável depois (testado com o Fernando: 6 atendimentos, 59 mensagens).

[B370] 105. ⛔⛔ **PÓS-VENDA: /W40 SÓ DEPOIS QUE O CLIENTE CONFIRMA QUE RECEBEU (Stefany 01/12 11:12, caso cliente [telefone removido] Zap: /22N às 09:47 e a /W40 saiu sozinha às 11:03 sem ela confirmar):** fluxo novo (robô 14.69): (1) pago → **/22N** (só ela); (2) o cliente tem que confirmar **com todas as letras** que recebeu ("1", "recebi", "caiu", "chegou", "já está na conta") — "obrigada", "ok" ou emoji NÃO valem; (3) sem confirmação → **follow-up da /22N**: 2 h depois, dia seguinte 9h e mais um dia 9h ("o valor do seu empréstimo já caiu na sua conta? 1️⃣ Sim, recebi 2️⃣ Ainda não caiu"); depois do 3º sem resposta → agente confere no banco e fala com ele; (4) confirmou → o agente vê se sobrou margem (valor extra, 10 min) → **/W40** → 30 min ou resposta → **/102 + /103**; (5) disse que NÃO caiu ("3", "ainda não") → para tudo e chama o agente: conferir a proposta no banco (conta/data) e avisar a Stefany para o reenvio. ⛔ Isso substitui a regra antiga "não respondeu → /W40 30 min depois da /22N" e a de "obrigado/graças a Deus = caiu".

[B372] 107. ⭐⭐ **DAYCOVAL — ACOMPANHAMENTO ATÉ O PAGAMENTO (Stefany 01/12 11:42 "está sendo acompanhado pelo robô? de quanto em quanto tempo?"; caso cliente [telefone removido] Zap, [número removido]: confirmou a anuência 10:30, o Daycoval marcou INTEGRADA por volta de 10:58 e a /22N só saiu 11:43, à mão):** como funciona — a aba fixa do Daycoval (Minhas Propostas) é lida pelo robô **a cada 10 min** (status + legado de cada proposta: Pendente Formalização → Formalização Concluída → AVERBA ONLINE / AGUARDA ANUENCIA → INTEGRADA = pago); ver `F.dinsEsteiraDc()` (campo `atualizado` = última leitura). Fase → ação: falta desbloqueio/anuência → padrão (regra 101) · **INTEGRADA → /22N na hora** e começa o pós-venda da regra 105. Furos fechados no robô 14.70: (1) a aba ficava na tela de simulação depois de uma digitação e a leitura parava (10:58–11:45) — agora volta sozinha para Minhas Propostas 5 min depois (só segura com digitação ativa nos últimos 20 min); (2) PAGO de cliente atendido no Zap não tinha como sair pela tela do Botmaker — agora a /22N sai pelo Zap e o pós-venda começa sozinho. Agente: `F.dinsEsteiraDc().atualizado` com mais de 20 min → clicar no menu Minhas Propostas da aba do Daycoval (nunca por endereço).

[B373] 108. ⛔ **PÓS-VENDA: O AGENTE NÃO ENCERRA, SEGUE O FLUXO (Stefany 01/12 12:01, caso cliente [telefone removido] Zap: respondeu "1" (recebi) às 11:47; o agente chamado respondeu "Que alegria… qualquer coisa é só me chamar" e parou; o robô tentou a /W40, que já tinha saído às 11:03 pelo Zap, a trava de repetida 14.60 barrou e o pós-venda TRAVOU):** robô 14.71 — (1) /W40 barrada por já ter saído conta como enviada e o fluxo segue para /102 + /103; (2) o chamado de cliente pago em pós-venda diz "seguir a REGRA 105". **Agente com cliente pago:** confirmou que recebeu → conferir se sobrou margem (oferecer valor extra se tiver) → /W40 → /102 + /103 (no Botmaker pela fila; no Zap o robô manda pela ponte). ⛔ Nunca fechar com "qualquer coisa me chama" antes da /102 + /103.

[B376] 111. **"NÃO MEXER" NÃO BARRA O PÓS-VENDA (Stefany 01/12 12:35 "corrija o sistema no atendimento do Fernando"; caso cliente [telefone removido] Zap: respondeu "1" (recebi) às 12:21, o agente respondeu "Que alegria…" e parou, e a /W40 do robô foi barrada por um "não mexer" que estava na conversa):** robô 14.74 — cliente PAGO que confirmou o recebimento recebe o pós-venda (/W40, /102, /103) mesmo com "não mexer". Fernando: "não mexer" tirado, /W40 saiu 12:36; /102 + /103 em 30 min ou quando ele responder.

[B377] 112. ⭐⭐ **SOBROU MARGEM → OFERECER O VALOR EXTRA NO PÓS-VENDA (Stefany 01/12 12:43 "o cliente que tem mais margem, como a gente faz o follow-up… para todos os clientes quando tem resto de margem"; caso cliente [telefone removido]: margem R$ 567,35, contrato com parcela R$ 225,70 — sobravam R$ 341,65 de parcela, cerca de R$ 15 mil, e a /W40 saiu sem oferecer):** robô 14.75 — quando o cliente pago CONFIRMA que recebeu: calcula a sobra (margem da consulta − parcela do contrato). **Sobra ≥ R$ 40** → antes da /W40 manda: "ainda sobrou margem… cerca de R$ X (sobra × 44) na mesma conta, parcela de até R$ Y — 1️⃣ Quero 2️⃣ Agora não". **Quero** → chama o agente: criar o pedido novo com a parcela da sobra (`dinsAutoCpf` com `valorVigia`), simular e mandar o link (a /W40 espera 2 h). **Agora não** ou 30 min sem resposta → segue a /W40. **Sem resposta** → 1 lembrete da oferta no dia seguinte às 10h. **Sem sobra** → /W40 na hora. Valor sempre "cerca de" até simular. Fernando: oferta mandada 12:5x (cerca de R$ 15.000, parcela até R$ 341,65; responde "QUERO").

[B685] ⛔⛔ **PÓS-PAGAMENTO NA NUVEM SEGUE O B370: SEM CONFIRMAÇÃO, NUNCA /W40 (Stefany 17/12 19:09, cliente final 2254: FACTA paga, a /W40 saiu 30 min depois da /22N sem ela confirmar, e o agente só anotou o "Amém, obrigada").**

A nuvem fazia: /22N → sem resposta em 30 min → /W40. Isso contrariava o B370.

Agora:
1. /22N.
2. Sem confirmação, perguntas "já caiu?" ("{nome}, o valor do seu empréstimo já caiu na sua conta? 😊 1️⃣ Sim, recebi 2️⃣ Ainda não caiu"): 2 h depois, no dia seguinte às 9h e no outro dia às 9h, sempre das 8h às 21h.
3. 3 h depois da 3ª pergunta sem resposta → o agente confere no banco e fala com o cliente.
4. Confirmou ("1", recebi, caiu…) → /W40 e, 30 min depois, /102 + /103, como antes.
5. "2" depois de uma pergunta = ainda não caiu → o agente confere no banco e pede o reenvio.
6. Agradecimento, amém ou emoji antes de confirmar → o agente responde com carinho e pergunta direto se caiu.

Chave POS_CONFIRMA = 0 volta à régua antiga. Agente: seção B685 em nuvem/agente-zap-so-conectores.md.

[B687] ⛔⛔ **CONTA DO PAGAMENTO NUNCA PELO NEW CORBAN (Stefany 18/12 17:05, cliente final 9832: C6 980551232 paga no SICOOB; o agente leu a conta da Caixa no New Corban, disse ao cliente que o dinheiro foi para a Caixa e pediu outra conta).** O New Corban guarda a conta da digitação; quando o banco pede AJUSTAR DADOS BANCÁRIOS / CBC da IF pagadora inválido, a conta é trocada no banco e o New Corban não atualiza. Nunca informar ao cliente a conta do pagamento lendo o New Corban; se o histórico tem ajuste de conta, a conta paga é a do ajuste (notas da conversa / tela do banco). Sem certeza: não citar banco nem agência, perguntar em qual banco ele recebe o benefício e pedir para olhar lá. Nunca pedir outra conta nem reenvio sem conferir no banco e avisar a Stefany. Agente: seção B685 em nuvem/agente-zap-so-conectores.md.

[B742] ⛔⛔ **PAGO COM O PEDIDO DA NUVEM JÁ FECHADO (Rômulo 21/12 18:17, cliente final 9888: Quali paga às 09:59 e nenhum pós-venda saiu em 8 h).** A vigia do pago só olhava pedidos vivos (link, assinou, fase final). O do cliente já estava fechado depois da videochamada, então ninguém viu o pagamento. Agora, de 5 em 5 min, a nuvem confere os pedidos FECHADOS dos últimos 10 dias que têm proposta e ainda não tiveram pós-venda (cada um no máximo a cada 30 min). Pago → pós-pagamento completo do B370/B685: card Pago, 01 D, /22N, perguntas "já caiu?", /W40 quando confirmar, /102 + /103. `B742 = 0` desliga. Teste: `testes/teste_nuvem_b742.mjs`.
[B744] Trava do B742: o pós-pagamento automático de pedido fechado só começa se a proposta foi PAGA nas últimas 36 h (pela data de pagamento do New Corban) e se a conversa ainda não tem a /22N ou o "já caiu?" depois do pagamento. Pago há mais tempo fica só no log (não manda "Parabéns" atrasado). Confere até 15 por rodada, de 3 em 3 min. `B744 = 0` tira a trava das 36 h.

## ⭐ REGRA DA STEFANY 22/12/2026 13:00 — VÍDEO DE DEPOIMENTO: PEDIR AUTORIZAÇÃO DE DIVULGAÇÃO (B760)
- No pós-venda, quando o cliente **mandar o vídeo de depoimento**, perguntar se ele **autoriza a divulgação nos nossos canais de comunicação e redes sociais** (Instagram, Facebook e WhatsApp), resposta SIM ou NÃO.
- Na nuvem (B760): vídeo que chega depois do pedido de depoimento (/W40) → a nuvem manda na hora, 1 vez só: "Muito obrigada pelo seu vídeo de depoimento! 💛 Você autoriza a Dinseguro a divulgar o seu depoimento nos nossos canais de comunicação e redes sociais (Instagram, Facebook e WhatsApp)? É só responder *SIM* ou *NÃO* 🙏" e deixa nota.
- Agente: se a pergunta já está na conversa, **não repetir**. Quando o cliente responder, anotar em nota **AUTORIZOU a divulgação** ou **NÃO AUTORIZOU a divulgação** (vídeo sem autorização NÃO pode ser usado) e seguir com a avaliação (/102 + /103).

## ⭐⭐ SOBROU MARGEM: 01 J SÓ DEPOIS DE AVERBAR OU PAGAR; ENTRANTE = 01 T [B1201, B1224] (Stefany 29/12/2026)
- ⛔ **MUDOU EM 29/12 ÀS 11:25: 01 J NUNCA NA ASSINATURA NEM NA APROVAÇÃO.** Palavras dela, sobre uma entrante que tinha acabado de assinar: "não ficou legal colocar a 01 J no cliente que assinou […] ele vai continuar recebendo mensagem que ele já contratou […] vai ficar assediando um cara que está no prazo de aguardar". E: "a gente averbou ele, sobrou margem, pagou, sobrou margem, deixa 01 J".
- **01 J** = averbou ou pagou **e** sobrou R$ 40 ou mais. É a etiqueta que entra em disparo.
- **01 T Entrante pode pegar mais** (etiqueta criada em 29/12) = entrante (benefício com menos de 90 dias) que já fechou com a gente e ainda tem R$ 40 ou mais de margem. Palavras dela, 11:26: "controlar separado o entrante […] não pegou tudo, pode pegar mais". Não entra em disparo. Averbou ou pagou → sai a 01 T e entra a 01 J.
- Aprovado que não é entrante e ainda não averbou (falta desbloqueio ou anuência) → só 01 D; a sobra se avalia quando averbar.
- A nuvem faz sozinha desde 29/12 11:48 [B1224] e confere quem tinha recebido a 01 J na aprovação. `B1224 = 0` desliga; contadores `b1224_t`, `b1224_espera`, `b1224_tirou`.
- Palavras dela: 08:40 "sempre quando sobra margem […] colocar a tag lá 01J para ele, sempre"; 09:24, de uma cliente paga sem a etiqueta: "não tem necessidade de confirmar, já averbou, eu deveria colocar"; 09:33: "é só você olhar a parcela que a gente fez e olha no FullConsig, no Multicorban, a margem que tinha lá. Se a parcela que a gente fez foi menor que a margem que tinha lá, sobrou margem."
- **Conta:** margem que o cliente tinha antes − a parcela que fizemos − a parcela das outras propostas novas do mesmo benefício. Sobra de **R$ 40 ou mais** → 01 D + **01 J** (e sai a 01 K). Menos → 01 D + 01 K.
- **Quando:** averbou ou pagou (não precisa esperar pagar: averbou já conta). Entrante aprovado, com a sobra, recebe a 01 T.
- **De onde vem a margem, nesta ordem:** o que o banco escreveu na proposta (C6 "Valor da margem disponível", Quali "Margem livre"), o extrato, a simulação, o FullConsig, o Multicorban (consulta normal). Consulta flash paga, nunca para isso.
- Consulta de depois da averbação já vem com a parcela descontada: aí o número dela é a própria sobra.
- **A nuvem faz sozinha desde 29/12 10:15** (OK da Stefany 29/12 10:14), inclusive para quem veio do Botmaker, foi digitado pelo agente ou está com a conversa fechada. Não achou a margem → tenta de hora em hora, 8 vezes, e registra. Às 20h confere os pagos dos últimos 3 dias que ficaram sem avaliação.
- `B1201 = 0` volta ao de antes. Contadores `b1201_j`, `b1201_k`, `b1201_banco`, `b1201_extr`, `b1201_sim`, `b1201_fc`, `b1201_mc`, `b1201_sem`.

## O Quali devolveu o pagamento ("Reapresentação de Pagamento") → o robô reapresenta sozinho [B1272] (Stefany 29/12/2026 17:41 e 18:02)

Fala dela: "aguardando reapresentar tem muito tempo, resolva e padronize para não ter esse erro de novo".

- **Por que volta:** na hora de pagar, o Quali troca a conta da proposta pela conta em que o cliente recebe o INSS. Se essa conta não recebe (encerrada, bloqueada, conta salário), o pagamento volta em segundos, mesmo com a conta certa no contrato. O New Corban continua mostrando a conta do contrato: não vale como prova de onde o banco tentou pagar.
- **Quem resolve é a nuvem com o robô:** Ações → Reapresentar → PIX, na conta do contrato assinado, em minutos. O agente não pede outra conta, não promete horário e não abre tarefa. A nuvem deixa a nota na conversa.
- **A conta do contrato também voltou, ou não serve** (provisória da Caixa, incompleta): a nuvem pede outra conta ao cliente, no nome e no CPF dele. Quando ele mandar banco, agência, conta com dígito e tipo, o agente escreve AJUSTAR DADOS conta=… e a Stefany troca no banco.
- **Cliente com a etiqueta 00 K:** não se reapresenta sem a Stefany mandar.
- **Nunca** dizer ao cliente que o empréstimo foi recusado: ele está aprovado, só o envio do dinheiro voltou.

- **"Já caiu?" só até confirmar (B1322, engenheiro 30/12, falha 5896):** a oferta do valor extra só sai depois que o cliente confirma o recebimento; daí em diante a nuvem não pergunta mais se caiu, e sem resposta à oferta segue para a /W40. Número que responde a uma pergunta "já caiu?" mais nova que a oferta (1 = recebi, 2 = não caiu) não é resposta à oferta. `B1322 = 0` desliga.
