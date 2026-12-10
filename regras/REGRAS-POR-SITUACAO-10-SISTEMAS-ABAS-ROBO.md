# REGRAS POR SITUAÇÃO — SISTEMAS, ABAS, LOGINS, ROBÔ E CHAMADAS

> **Quando ler:** Aba fechada ou deslogada, robô parado ou em versão velha, chamadas do agente, economia de token, avisos.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 81 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B009] **A. Abas, logins e computador**

[B010] - Abrir/reabrir **de uma vez** todas as abas que faltarem (regra 89: [ATENDIMENTO], [FOLLOW-UP], [VIGIA], [VARREDURA] quando usada, Zap Responder, Tarefas agendadas, WhatsApp Web, Multicorban `app.multicorban.com`, New Corban, FullConsig, Quali, C6 Autorizador, Daycoval) e ligar o robô; Chrome caiu/reconectou → reabrir tudo sozinho (13/11, 22/11, 23/11, 29/11). Happy só quando for usar.

[B011] - **Login em qualquer sistema:** clique REAL em Entrar/Login/Conectar com os dados salvos (FullConsig, Multicorban, New Corban, Quali, C6, Daycoval, Happy). "Já existe sessão ativa" → encerrar a outra e entrar (08/11 "SEMPRE"). Aba travada/deslogada → recarregar e entrar (12/11, 23/11, 26/11 C6, 28/11 "definitivo").

[B012] - **F5** nas abas fixas do Botmaker para pegar versão nova; Daycoval deslogado → atualizar e Entrar (23/11, 29/11).

[B013] - Ronda/agente abre a **própria aba** do Botmaker e fecha no fim (28/11).

[B014] - Escolher direto o Chrome do atendimento (029ef019) quando houver vários (05/11).

[B015] **B. Robô, nuvem, Zap e tarefas**

[B016] - Corrigir a causa no robô/nuvem **na hora**, publicar, testar e conferir a versão nas abas (29/11 "já tem minha autorização para sempre ir se melhorando", 30/11 testar). Aceitar a atualização do Tampermonkey (15/11). Publicar robô/nuvem para não deixar cliente sem resposta (28/11).

[B018] - Ajustar o **texto** das tarefas agendadas de ronda que já existem quando uma regra mudar (sem criar tarefa nova) (28/11).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 (Stefany) — valem acima do resto deste arquivo

[B038] 0. **ABAS (28/11 11:58, autorizado pela Stefany):** a ronda é uma sessão nova e **não enxerga as abas fixas**. Ela abre **a sua própria aba**: `tabs_context_mcp` com `createIfEmpty:true` → `go.botmaker.com/robots.txt` → `sessionStorage.setItem('dins_papel','vigia')` → `go.botmaker.com/#/chats` → espera ~25 s → frame `F` nessa aba. **No fim, fecha a sua aba.** Nunca mexe nas abas fixas. Isto substitui a seção "ABAS E TRAVA" mais abaixo, na parte que proibia criar aba. Sem isso o Botmaker ficou sem ninguém de 27/11 21:20 a 28/11 12:30.

[B039] 1. **Velocidade:** o chat principal **não usa mais** `dins_claude_ocupado`. Às 10:34 essa marca fez todas as rondas saírem em 30 s.

[B046] 8. **Nunca pedir à Stefany para clicar em Entrar** nem consertar aba: fazer você mesmo (clique REAL).

[B051] 13. ⭐ **ECONOMIA DE TOKEN (Stefany 28/11 14:47 "Sim"):** (a) a ronda confere a trava **logo no robots.txt**, antes de carregar o Botmaker — trava de outra ronda → fecha e sai; (b) faz a **triagem barata** primeiro (Zap pelo conector + `dinsUrgente`/últimos 20 min/pedidos parados) e, **sem ninguém, sai sem ler este arquivo e sem foto de tela**; (c) este arquivo só é lido quando há cliente para atender; (d) ⭐ **horário (Stefany 29/11 10:37):** seg–sex de 15 em 15 min das 8h às 20h (:02, :17, :32, :47) e 1x por hora das 20h às 8h (:02); sábado de 30 em 30 min das 8h às 18h (:07, :37) e de 2 em 2 h no resto (:12); domingo 1x por hora das 8h às 20h (:22) e de 2 em 2 h de madrugada/noite (:27). As tarefas :42, :52 e :57 ficaram pausadas. A Ronda imediata (chamada pelo robô/nuvem) continua sempre ligada. O texto completo está em `/home/claude/rondas/prompt-ronda-2811-economia.txt` e nas 13 tarefas.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B054] 15. **"Travou um, não trava todos"** (Stefany 15:52): um cliente parado nunca segura a fila. Pedido parado num banco → seguir para o próximo da lista. Daycoval deslogado → clique REAL em ENTRAR (regra 8 de 27/11); o robô 13.15 também tira da fila do Daycoval quem ficou 10 min parado com o portal fora do ar.

[B059] 21. ⛔ **Canal de AVISOS (atualizado 28/11 20:40):** (a) com o computador ligado, o robô manda os avisos pelo **WhatsApp Web** para **[telefone removido]** (sem o 9; robô 13.28). (b) O aviso **"robô parado"/"robô voltou"** sai pela **nuvem** com o modelo **acompanhamento_liberacao_01 do atendimento 4** (foto amarela "AVISO DO ROBÔ" + o aviso no campo livre), para **5531989446187** — funciona com o computador desligado; a Stefany autorizou usar esse modelo só para ela (28/11 20:08). **Não responder** nada nas conversas desse número no Atendimento 2 e no atendimento 4 (são canal de avisos), não fechar com etiqueta. Modelo do Zap para CLIENTE continua proibido. (c) **10/12/2026 10:19 (Stefany: "os avisos quando o computador estiver ligado devem vir desse WhatsApp que está na web; o outro, que manda template, só quando estiver desligado o computador"):** vale também para TODO aviso da NUVEM (pendência sem solução, agente mudo, peça parada, promessa não cumprida, resumo do dia, flash sem crédito…). Robô batendo há menos de 3 min e hora entre 7h e 22h → o aviso sai pelo **WhatsApp Web** (a nuvem põe na fila `/fila → wa`; o robô 16.97 conta na batida o que saiu). O **modelo** só sai com o computador desligado, fora das 7h–22h, ou quando o WhatsApp Web não confirma em 7 min (aba dormindo, número não achado) — para o aviso nunca se perder. Chave `AVISO_WEB = 0` na nuvem volta ao de antes (sempre o modelo).

[B066] 27. ⛔⛔ **CLIENTE PEDE MENOS PARCELAS / PRAZO MENOR (12x, 24x, 36x, 48x, 60x, 72x, 84x, "menos vezes") — Stefany 21/11 e 25/11, reforçado 29/11 10:25 (teste Tatiana: a ronda ofereceu 84/72/60x e depois aceitou 24x — ERRADO):** ⛔ **nunca oferecer, simular nem calcular prazo menor, e nunca perguntar "em quantas vezes".** Prazo = o máximo da idade (108x). Resposta padrão, nesta ordem: (1) linha curta — fazemos no prazo máximo porque garante o maior valor hoje, mas ele não fica preso: pode adiantar parcelas ou quitar antes com desconto dos juros (direito por lei); (2) **/inss6**; (3) **/inss6a**. Pelo robô: `F.dinsFilaVigia({hash, acao:'fase_msg', quem:'robo', permitido:true, forcar:true, linha:'<linha>', atalhos:['/inss6','/inss6a|1']})`. Não dizer "não dá". Detalhes: `claude/PADRAO-PRAZO-MENOR-CONVENCER-MAXIMO-21-11.md`.

[B071] 32. ⭐ **RESPONDEU E AGORA ESPERA O CLIENTE → AVISAR O ROBÔ (robô 13.46, 29/11 12:05; caso Benedito: o agente pediu o extrato às 07:50, o pedido ficou em `erro` e o robô chamou o agente a cada 30 min — rondas vazias, Claude gasto à toa):** sempre que você atender um pedido que estava em `erro`/`com_margem`/`aguarda_extrato`/`alerta` e a próxima ação for do CLIENTE (mandar extrato, CPF, responder), rodar `F.dinsEsperaCliente(h)`. O robô para de te chamar por esse pedido por 6 h; se o cliente escrever, ele chama de novo pelo vermelho/Zap. Chamado e não achou nada para fazer? Descobrir qual pedido chamou (`F.dinsDiario(80)`, linhas "13.05: chamei o Claude") e resolver ou marcar — nunca sair só com "vazio".

[B075] 36. ⭐ **O ROBÔ CHAMA O AGENTE SEMPRE QUE O CLIENTE ESPERA (Stefany 29/11 12:44: "como agora não tem as rondas, o robô vai ter que chamar sempre"):** robô 13.53/13.54 — mensagem nova do cliente (Botmaker ou Zap) chama na hora; se o cliente continua esperando 2 min depois da chamada, chama de novo. Quem for chamado responde primeiro quem espera há mais tempo e nunca sai sem responder. Nuvem (29/11 13:00, versão 8b3b8e03, "Sim" da Stefany 12:56): no máximo 1 chamada a cada 20 s (antes 1 min). 13:05 (Stefany: "mesmo cliente pode chamar quando precisar", versão cf7cc5fe + robô 13.56): mensagem NOVA do mesmo cliente chama na hora; a mesma mensagem ainda sem resposta chama de novo depois de 2 min (o tempo do agente responder, para não sair resposta duplicada).

[B077] 38. ⛔ **PROMETEU CONFERIR, CONFERE (29/11 13:08, caso Tatiana "Fiz": o agente disse "vou conferir e já te aviso" e marcou esperaCli — ninguém ia conferir):** cliente diz que assinou/fez → conferir no banco NA MESMA RONDA (C6 Autorizador, FACTA andamento, New Corban) — ⭐ **o Autorizador do C6 pode ser acessado SEMPRE que precisar** (Stefany 29/11 13:16 "já falei isso"): deslogado → clique REAL em Entrar (dados salvos), Esteira → Aprovação/Consulta → Nr. Proposta → Pesquisar; o New Corban atrasa dias, o C6 mostra na hora e responder com o status real. O robô 13.57 transforma "vou conferir/já te aviso" num retorno em 5 min e chama o agente de volta; nunca `F.dinsEsperaCliente` depois de prometer conferir.

[B083] 44. ⭐ **ECONOMIA DE TOKEN (Stefany 30/11 11:21: "em poucos minutos consumiu 2% do limite semanal"):** das 11:08 às 11:21 o agente foi acionado 22 vezes e 15 (68%) saíram sem fazer nada ("ocupado"/"vazio"). A nuvem (versão cb1c2cbb) agora aciona **no máximo 1 agente a cada 2,5 min**; esse agente atende TODOS que esperam. Agente chamado e sem trabalho: sai em poucos passos, sem ler documento.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B116] - **Vídeo-chamada:** nunca oferecer de cara; ajudar por print; só para quem não consegue mesmo e com o ok da Stefany.


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B129] - ⛔⛔ **NUNCA mandar o cliente ligar no 135** (Stefany 04/12 16:37: "não adianta o cliente ligar para o 135 do INSS, eles não fazem desbloqueio — ninguém pode falar"; antes esta regra mandava ligar e o agente repetia ao cliente). Desbloqueio travado no gov.br/Meu INSS → recuperação da senha passo a passo + pedir *print da tela* onde travou e guiar na hora; se continuar difícil, oferecer agendar um horário com um profissional nosso para fazer o desbloqueio junto (robô 10.76). Assinatura é SEMPRE pelo celular.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B171] - **Videochamada do banco** (link nuvidio) → mandar com o passo a passo (permitir câmera e microfone, pôr os dados, fazer a chamada; ao terminar o valor cai); 10 min sem resposta → perguntar se conseguiu ou precisa de ajuda (PADRAO-CLIENTE-PAGO-E-VIDEO).

[B177] - **Desbloqueio pelo WhatsApp Web** (sem resposta rápida) → texto à mão: linha pessoal + 1️⃣ entrar no Meu INSS com o gov.br · 2️⃣ buscar "desbloquear" e escolher desbloquear o benefício para empréstimo · 3️⃣ selecionar o benefício, Desbloquear e confirmar + "me manda um print" (PADRAO-REGRAS-11-11-2026, caso Mauro).

[B191] - **Texto pelo WhatsApp Web:** quebra de linha = Shift+Enter (Enter envia); os emojis 1️⃣ 2️⃣ quebram → usar "1 -", "2 -"; abrir a conversa pela busca do número e conferir o cabeçalho antes de enviar; não tem os atalhos do Botmaker, então digitar o texto do atalho (/inss6a só junto com o PDF) (PADRAO-ATENDER-PELO-WHATSAPP-WEB).

[B192] - **Sistema de consulta fora do ar ou deslogado** → consultar no FullConsig ou na Consulta Cliente do New Corban. ⛔ Nenhum desfecho negativo (07, sem margem, /n30, fechar) sai de sistema que não respondeu: acolher, deixar aguardando e reconsultar quando voltar. Antes de "não encontrado", garantir que a sessão estava boa (CONSULTA-QUANDO-MULTICORBAN-CAI, caso Isaque).


## (origem) ⭐⭐⭐ CLIENTE NUNCA SEM RESPOSTA + JEITO HUMANO — 27/11 22:10 (Stefany) — ver PADRAO-NUNCA-DEIXAR-SEM-RESPOSTA-E-ATENDIMENTO-HUMANO-13-03-27-11

[B226] - 13.03: o robô e a nuvem já mandam esse aviso na hora para tudo que vira 'precisa de gente'. A ronda RESPONDE O ASSUNTO de verdade (não repete o aviso).

[B228] - ⭐ **Aba fixa "Tarefas agendadas - Claude" (claude.ai, tarefa Ronda imediata).** O script do Tampermonkey clica sozinho em "Executar agora" quando um cliente vira 'precisa de gente' (no máximo 1 a cada 3 min). ⛔ Nunca fechar nem navegar essa aba.


## (origem) ⭐⭐⭐ ABAS E TRAVA — 27/11 21:20 (a parte de "não criar aba" foi SUBSTITUÍDA pela regra 0 de 28/11)

[B230] - ⛔ Nunca navegar, recarregar ou fechar uma aba fixa da Stefany (Botmaker [VIGIA]/[ATENDIMENTO]/[FOLLOW-UP], Zap Responder, Multicorban, New Corban, FullConsig, Quali, Happy, C6, Daycoval, "Tarefas agendadas - Claude").

[B231] - A ronda trabalha na **sua própria aba** (regra 0) e fecha só ela no fim.

[B232] - **Trava:** SUBSTITUÍDA pela regra 30 (até 3 agentes, dono por cliente).

[B233] - **Login** (Stefany 27/11 21:18): senha salva **nunca está vazia** — o JavaScript lê vazio porque o Chrome esconde o valor. Foto da tela + clique REAL em Entrar/Login. Só chamar a Stefany se depois do clique pedir token, código ou reCAPTCHA.

[B234] - **Pedido parado por recusa do banco** (Stefany 27/11 20:50, "nunca repita isso"): "Fora da política de crédito", "CPF pendente de aprovação" (28/11), reprovada, recusada → próximo banco NA HORA (invalidez: até 57 anos C6, 58–59 Qualibank, 60+ FACTA; normal: C6). Nunca mandar o mesmo banco de novo. Simulação pronta (`simulada`) há mais de 3 min sem sair → mandar à mão e marcar `sim_enviada`.


## (origem) ⭐⭐ REGRAS DE 27/11 (Stefany aprovou incluir aqui às 10:26)

[B237] 2. **Pedido em `erro` com "12.70: JÁ TEM PROPOSTA NOSSA" ou "11.28 / JÁ FEZ" NÃO é para destravar** (exceção: regra 10 de 28/11, cliente que pede outro valor). Proposta antiga parece morta → `F.dinsParaStefany(h, motivo, nome)`.

[B243] 8. **Daycoval:** aba deslogada → clique REAL em ENTRAR e acessar (sem chamar a Stefany). ⭐ **Pediu TOKEN → os clientes do Daycoval vão para o próximo banco NA HORA** (Stefany 28/11 16:47; o robô 13.20 já faz sozinho). Dentro do portal só pelos menus, sem F5.

[B245] 10. **Cuidar do computador:** máquina fraca. Uma aba só por ronda, fechada no fim; foto de tela só quando não houver outro jeito.

[B246] 11. **Chrome reabriu sem as abas fixas do Botmaker** → avisar a Stefany "robô sem as três abas".


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B250] 14. **"Não encontrei benefício" só depois de conferir o FullConsig logado.** Multicorban desatualizado → vale o FullConsig com benefício ATIVO.


## (origem) 1. Toda entrada: PEGAR A FILA E RESOLVER

[B270] - COMPLETA (seção 5) quando o chamado mostrar `FISCALIZACAO_COMPLETA` (seg–sex 10h, 14h, 18h; sábado 10h e 16h; domingo 12h). As outras = FILA (seção 3). Fila vazia → sair em ~1 min.


## (origem) 2. Entrada e saída

[B272] 1. `list_connected_browsers` → SÓ o Chrome 029ef019 (nunca afa7a10c nem 436ebe2e). Abrir a sua aba (regra 0 de 28/11) e achar `F` (o frame com `dinsAntesDeParar`).

[B273] 2. Trava (ver acima). Senão `localStorage.dins_ronda_lock = Date.now()`.

[B274] 3. Javascript com vários `await`: `(async()=>{… window.__o=…})()`, devolver 'ok' e ler `window.__o` depois (limite 45 s). Tirar URLs do texto devolvido. Horários da API em UTC (−3 h).

[B275] 4. **Saída:** medição `const L=JSON.parse(localStorage.dins_ronda_log||'[]');L.push({t:Date.now(),r:'<vazio|resolveu|ocupado|completa>',n:<quantos>,q:'<nomes>'});localStorage.dins_ronda_log=JSON.stringify(L.slice(-400));` → `localStorage.removeItem('dins_ronda_lock')` → fechar a SUA aba.


## (origem) 3. A FILA (nesta ordem)

[B281] **b) Ordens paradas ou em erro:**
```
const O=F.dinsAutoVer('x'),ag=Date.now();
Object.entries(O).filter(([h,o])=>ag-(o.t||0)<3*864e5 && ['nova','consultando','ficha_ok','digitando','gravando','gravada','erro','alerta','pendente','aguarda_extrato','com_margem','simulada'].includes(o.estado)).map(([h,o])=>[h,o.nome,o.estado,o.banco,o.proposta,String(o.erro||'').slice(0,90),(o.hist||[]).slice(-1)[0]])
```

[B286] - **FullConsig deslogado** → clique REAL em Login na aba fixa (exceção permitida: só o clique de login).

[B291] **Congestionado** (mais de 5 esperando): não parar até zerar.


## (origem) 5. COMPLETA (10h, 14h, 18h — até 20 min)

[B293] - Todas as conversas com a janela aberta cruzadas com o caderno: sem resposta, mensagem errada, aceite sem digitação, link parado, oportunidade parada. Zap também (todas as abas). A lista quente inteira. Limpar `ESTADO-CLIENTES.md` (só clientes encerrados). Resumo curto à Stefany.


## (origem) 6. Regras que nunca falham

[B300] - ⛔ Cartão RMC/RCC nunca. Vídeo chamada só com ok da Stefany. Nunca pedir código. Nunca cancelar proposta. Nunca nome do banco na simulação.

[B301] - ⛔ Travas do robô (reescrever, nunca contornar): "SMS"; CPF de quem já mandou; "link" sem o link; 90 dias/data só para aprovado.

[B306] - Login: foto + clique REAL em Entrar. Nunca digitar senha, nunca reCAPTCHA.

[B307] - Roteiros delicados: `claude/RONDA-ROTEIROS-CASOS-DELICADOS.md`.

[B308] - ⛔ Não criar tarefa agendada nova.

[B312] **ABA FIXA DO WHATSAPP WEB (Stefany 30/11 14:54):** a aba do WhatsApp Web (WhatsApp Business da Dinseguro) fica SEMPRE aberta — é por ela que o robô manda os avisos para o celular da Stefany. ⛔ Não fechar, não recarregar e não abrir por endereço (send?phone=…) — isso reinicia o WhatsApp. Para mandar mensagem a um cliente por ela: achar a conversa na lista ou na busca pelo número, conferir o número no cabeçalho, escrever e enviar.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B317] 57. **ABAS RECARREGANDO EM LAÇO (Stefany 30/11 16:58):** a aba do Zap recarregava a cada ~5 min por "versão nova" e voltava na versão velha. Robô 14.18 / loader 3.49: 1 recarga por versão nova por aba, 15 min entre recargas, no máximo 3 por hora; o carregador não reaproveita o número de versão velho quando o GitHub falha. Publicar versões em lote, não uma atrás da outra (cada versão faz todas as abas recarregarem uma vez).

[B322] 62. ⭐ **TODA MUDANÇA É TESTADA (Stefany 30/11 17:38–17:43, "gostei disso"):** depois de mudar o robô, a nuvem, uma resposta rápida ou um processo: (1) testar a lógica sem mexer em cliente (ex.: `dinsTesteConta(ficha, banco)` no robô 14.20; mídia nova → mandar no número de teste e conferir o status); (2) conferir que as abas já estão rodando a versão nova (`dinsVersao()` em cada aba do robô); (3) só então dizer à Stefany que está pronto, com o resultado do teste. Se não der para testar, dizer isso.

[B335] 75. ⭐ **CHAMADAS DO ROBÔ (robôs 14.30/14.31, Stefany 30/11 19:20):** com 1 agente trabalhando o robô parava de chamar → clientes 10+ min sem resposta nas duas plataformas. Agora só segura com 3 agentes. A chamada para a nuvem vai como envio simples e aparece no diário ("13.05: chamei o Claude … → pedido enviado").

[B338] 78. ⭐ **CHAMADOS DO ROBÔ PRIMEIRO + PDF COM O HISTÓRICO TODO (robô 14.38, Stefany 30/11 20:05–20:06 "sim"):** (a) Caso cliente [telefone removido] (Zap): mandou o RG e ficou ~10 min sem resposta. Causa: a nuvem grátis da Cloudflare tem limite de 1.000 gravações por dia; em 30/11 passou desse limite por volta de 16:15 e parou de guardar os pedidos do robô → a "Ronda imediata" não foi mais disparada (a aba de Tarefas mostrava "último chamado 16:15"); só as rondas de horário fixo rodaram. O limite volta à meia-noite UTC (21:00 de Brasília). (b) Robô 14.38: todo chamado fica anotado no localStorage do Botmaker (`dins_chamados`: nome, fone, conv, k, plat, motivo) e a nuvem é chamada no máximo 1 vez a cada 3 min (gasta menos gravações). (c) A Ronda imediata lê `dins_chamados` na entrada e atende ESSES clientes antes de olhar a fila; Zap olha da 1ª à 3ª página; foto/arquivo do cliente também conta como "esperando". (d) PDF do Zap (robôs 14.38–14.41): junta as conversas do número, da mais antiga à atual, com uma faixa "ATENDIMENTO ANTERIOR · desde dd/mm" separando cada atendimento. Sozinho, o robô junta as conversas que ele já viu desse número (a chave do robô não abre o histórico completo do Zap). Para o histórico INTEIRO (inclusive de meses atrás): o agente pega os ids no conector (`chat_conversations` action `contact_history` da conversa atual) e roda, em qualquer aba do robô, `F.dinsZrHist('<conversa atual>', ['<id1>','<id2>',…])` → a aba do Zap gera e salva o PDF completo na pasta do cliente (Zap Responder) e guarda os ids para os próximos PDFs. Conversa fechada continua baixável depois (testado com o Fernando: 6 atendimentos, 59 mensagens).

[B339] 79. ⭐ **SEM BIOMETRIA NO INSS → DESBLOQUEIO COM LOGIN DO BANCO (Stefany 30/11 20:31, caso cliente [telefone removido] Zap: "a selfie não quer passar"):** cliente que tentou a selfie/reconhecimento facial do Meu INSS e não passa de jeito nenhum (geralmente não tem biometria coletada) → fazer o desbloqueio entrando no gov.br pelo **"Login com seu banco"** (autenticação bancária, sem selfie). Mandar: 1 linha curta pessoal + **0biometria** (imagem) + **1biometria** + **2biometria** — no Botmaker pela fila (`atalhos:['/0biometria','/1biometria','/2biometria']`), no Zap pelas respostas rápidas de mesmo nome (criadas em 30/11 em todos os departamentos; `chat_send` action `quick_reply`). Antes disso pode dar 1 dica simples (lugar claro, sem óculos, celular na altura do rosto). **Não conseguiu nem pelo banco** → ir ao cartório eleitoral (TRE/TSE) da região fazer a coleta da biometria: linha curta + **INSS27-2** (canais de apoio do TSE/TRE). A maioria consegue pelo banco — oferecer o banco primeiro.

[B340] 80. ⛔⛔ **CHAMADA DO AGENTE QUE NÃO FALHA MAIS CALADA (Stefany 30/11 20:35 "não quero mais ter que pedir isso… quero que o sistema funcione"; caso cliente [telefone removido] Zap: mandou o CPF às 20:04 e ninguém respondeu):** (a) **Nuvem:** o KV grátis da Cloudflare aceita 1.000 gravações/dia; passou disso, a nuvem jogava fora os pedidos do robô e a Ronda imediata não era disparada (30/11 de 16:15 a 20:48). Agora, quando o KV recusa, a nuvem grava num banco D1 (`dinseguro-kv`, ligado como `DB`, 100 mil gravações/dia grátis) — testado: chamada das 20:48 registrada e Ronda imediata disparada às 20:49. (b) **Robô 14.42:** depois de cada chamada confere se a nuvem registrou (`F.dinsChamaVer()`); 2 falhas seguidas → aviso no celular da Stefany pelo WhatsApp Web. Resultado para o cliente que não saiu em 3 min (desfecho barrado) → chama o agente na hora (antes esperava 10 min). (c) **Recados para a Stefany (Stefany 30/11 20:48):** com o computador ligado, todo recado sai pelo **WhatsApp Web** (sem custo) — robô 14.43 manda também o "robô voltou". O **modelo pago do Zap** fica só para quando o Web não consegue mandar: o "robô parado" (computador/Chrome sem sinal há 25 min), que a nuvem manda.

[B341] 81. ⭐ **RÉGUA DA PORTABILIDADE PELO WHATSAPP WEB (robô 14.44, Stefany 30/11 20:55; caso cliente [telefone removido], C6 [número removido], origem Caixa):** a régua de 5 dias úteis (`PADRAO-PORTABILIDADE-REGUA-5-DIAS-24-11`) sai pelo WhatsApp Web deste Chrome (sem custo). Israel: D1 enviado à mão 30/11 20:57; D2 01/12, D3 02/12, D4 03/12, D5 04/12 às 10h pelo robô. Novo cliente: `F.dinsReguaPort('<55+DDD+número>', '<primeiro nome>', '<banco de origem pelo NOME>', '<AAAA-MM-DD do D1>')` (D1 é mandado na hora, à mão, no WhatsApp Web). Ver: `F.dinsReguaPortVer()`. ⛔ Cliente respondeu com oferta do banco de origem, desistiu ou a portabilidade foi paga → `F.dinsReguaPortParar('<fone>')` e responder (oferta → pedir para comparar e avisar a Stefany). ⚠️ As respostas do cliente chegam no WhatsApp Business do celular/WhatsApp Web — a ronda não lê o WhatsApp Web sozinha: quem pegar o celular responde.

[B348] 88. ⛔⛔ **"ESPERANDO O CLIENTE" SÓ SE A ÚLTIMA MENSAGEM É NOSSA (robô 14.55, Stefany 30/11 23:11, caso Isabel Botmaker 5I5XQA4O51GMOBUV3TF7: escreveu "Boa tarde" às 15:46 e as rondas de 22:25, 22:57 e 23:02 marcaram `esperaCli` sem responder — 7 h sem resposta, e o robô seguiu chamando às 23:03/23:08/23:10):** chamado do robô = **responder o cliente**. `F.dinsEsperaCliente(h)`/`esperaCli` é só DEPOIS de mandar a nossa mensagem. Agora o robô confere: se a última mensagem da conversa é do cliente, desfaz o `esperaCli` na hora, anota "14.55: esperaCli recusado" e continua chamando (testado 23:20 na Isabel).

[B349] 89. ⭐ **"COMPUTADOR LIGADO" = ABRIR AS 12 ABAS DE UMA VEZ (Stefany 01/12 07:29–07:31):** lista oficial em `claude/PADRAO-ABRIR-TUDO-DEPOIS-DE-REINICIAR.md` (topo): [ATENDIMENTO], [FOLLOW-UP], [VIGIA], Zap Responder, **Tarefas agendadas – Claude (acionador do agente — sem ela ninguém é chamado)**, WhatsApp Web, Multicorban, New Corban, FullConsig, Qualibank, C6, Daycoval. Logins com clique; token do Daycoval é da Stefany. ⛔ **Happy não fica aberto** — abrir só quando for usar.

[B353] 93. ⛔⛔ **MENSAGEM DUPLICADA É ERRO GRAVE + 01 C SEM CPF FECHA (Stefany 01/12 08:44, caso cliente [telefone removido] Botmaker V3PHQQ: o aviso "vou encerrar o seu atendimento" saiu 08:23 e de novo 08:42):** causa — o robô só gravava "já mandei" no fim da rodada e a aba recarregou com a versão nova no meio. Robô 14.60: (a) o encerramento grava a marca ANTES de mandar; (b) **trava geral**: a mesma mensagem (sem contar a saudação) para a mesma conversa em 24 h não sai de novo, para robô e agente — recusa com "14.60: … não repete" (reescrever só se for de propósito algo novo; nunca contornar); (c) quem só tem **01 C** (pedimos o CPF e não veio, nunca recebeu simulação) → depois do aviso de encerramento a conversa é **FECHADA** (`fechar_01c`). Simulação padrão sem resposta continua só com a tag, sem fechar. Eduardo fechado à mão 08:5x.

[B360] - Quando o cliente mandar: anexar e mandar o e-mail para o banco (Quali) → aprova → passar NA HORA o link da videochamada.

[B364] 99. ⛔⛔ **CHAT PRINCIPAL NÃO ATROPELA O AGENTE (01/12 09:41, caso cliente [telefone removido] Zap: o agente chamado pelo robô mandou linha + 0/1/2biometria às 09:41:37 e o chat principal mandou o MESMO conjunto às 09:41:43 — duplicado):** causa — o chat principal leu a conversa às 09:39, demorou para abrir os prints e mandou sem reler, e não olhou que o robô já tinha chamado um agente para esse cliente (`dins_chamados` 09:39 e 09:41). O envio do Zap pelo conector não passa pelo robô, então a trava 14.60 não pega. **Regra para o chat principal e para todo agente:** imediatamente antes de mandar qualquer coisa ao cliente → (1) reler as últimas mensagens da conversa (`chat_messages` list / `dinsCtx`); se saiu mensagem nossa depois da última dele, NÃO mandar; (2) olhar `localStorage.dins_chamados` (aba do Botmaker): chamado desse cliente nos últimos 10 min e agente ativo em `dins_agentes` → deixar com o agente, não mandar.

[B365] 100. ⭐ **SENHA DO GOV.BR / CONTA BLOQUEADA / NÃO CONSEGUE ENTRAR NO MEU INSS (Stefany 01/12 10:05, vídeo "Recuperar senha INSS com biometria facial ou conta bancária"; caso cliente [telefone removido] Zap: "diz que fui bloqueado"):** cliente que não consegue entrar no Meu INSS (esqueceu a senha, conta bloqueada, não acha o login) → 1 linha curta + o vídeo https://youtu.be/W-iONEV813Y (Zap: resposta rápida **senha_gov**, em todos os departamentos; Botmaker/WhatsApp Web: a mesma linha com o link). Depois que entrar, segue o desbloqueio normal (dsg25a + dsg25) ou, sem biometria, o login pelo banco (0/1/2biometria — regra 79).

[B371] 106. ⭐ **NÃO CONSEGUE ENTRAR NO GOV.BR → ORDEM DAS SAÍDAS, COM O NUBANK NO FIM (Stefany 01/12 11:41, caso cliente [telefone removido] Zap: Sicredi deu erro na autenticação bancária):** (1) recuperar a senha do gov.br pelo próprio app (vídeo **senha_gov**); (2) entrar pelo **"Login com seu banco"** com o banco dele (0/1/2biometria); (3) se o banco dele não funcionar → **abrir conta no Nubank** pelo celular (grátis, abre na hora) e fazer o "Login com seu banco" pelo **Nubank** — "todos os nossos clientes conseguem fazer a autenticação pelo Nubank". Zap: resposta rápida **nubank_gov** (todos os departamentos); Botmaker/WhatsApp Web: o mesmo texto. Depois de entrar → desbloqueio normal (dsg25a + dsg25).

[B373] 108. ⛔ **PÓS-VENDA: O AGENTE NÃO ENCERRA, SEGUE O FLUXO (Stefany 01/12 12:01, caso cliente [telefone removido] Zap: respondeu "1" (recebi) às 11:47; o agente chamado respondeu "Que alegria… qualquer coisa é só me chamar" e parou; o robô tentou a /W40, que já tinha saído às 11:03 pelo Zap, a trava de repetida 14.60 barrou e o pós-venda TRAVOU):** robô 14.71 — (1) /W40 barrada por já ter saído conta como enviada e o fluxo segue para /102 + /103; (2) o chamado de cliente pago em pós-venda diz "seguir a REGRA 105". **Agente com cliente pago:** confirmou que recebeu → conferir se sobrou margem (oferecer valor extra se tiver) → /W40 → /102 + /103 (no Botmaker pela fila; no Zap o robô manda pela ponte). ⛔ Nunca fechar com "qualquer coisa me chama" antes da /102 + /103.

[B379] 114. ⭐ **PICO (DISPARO) = ATÉ 3 AGENTES JUNTOS (Stefany 01/12 14:32 "sim"):** nuvem versão dd8b2d4a + robô 14.77 — com 4+ chamadas em 5 min a nuvem chama 1 agente novo por minuto (não segura mais por "agente trabalhando"); fora do pico volta sozinho a 1 agente a cada 2,5 min. Os agentes continuam no máximo 3 (`dins_agentes`) e cada cliente tem um dono por 10 min (`dins_donos`): **antes de pegar um cliente, conferir o dono; antes de enviar, reler a conversa**. Agente que entrar com 3 já ativos sai na hora.

[B386] 121. ⛔⛔ **MULTICORBAN FECHADO = NINGUÉM É DIGITADO (Stefany 01/12 17:48–17:51 "mais de 2 horas que não digita ninguém… multicorban estava fechado e ninguém reabriu, eu tive que reabrir"):** sem a aba do Multicorban o robô não monta a ficha e manda todo mundo para o agente ("Multicorban sem benefício ATIVO → VIGIA monta a ficha 11.67") — 37 clientes travaram. Robô 14.97: a aba do Multicorban dá sinal a cada 20 s; **3 min sem sinal → aviso no celular da Stefany + chamado "ABA DO MULTICORBAN FECHADA"** (repete a cada 15 min, 8h–21h). **Agente chamado com esse motivo:** reabrir NA HORA a aba fixa `app.multicorban.com/search/form/inss` (clique REAL em Entrar se pedir login) e conferir que o robô voltou a consultar. Vale para toda aba da regra 89: aba de sistema faltando = reabrir sem perguntar. Pedido que travou por isso → `F.dinsAutoMudar(h,{estado:'nova',erro:'',ficha:null,tMc:0,rapida1287:'falhou'})`.

[B394] 129. ⭐ **PLACAR DO DIA (robô 15.06):** `F.dinsPlacar()` mostra os pedidos do dia: robô sozinho x com agente, propostas/link, desfechos, parados. Vai para o celular da Stefany às 20h. Meta: agente abaixo de 20%. Placar de 01/12 18:15: 135 pedidos (Zap 106, Botmaker 29), robô sozinho 56 (41%), com agente 79 (inflado pelas correções em massa do chat principal hoje), link 13, desfechos 45, em andamento 77.

[B398] 133. **Daycoval deslogado (robô 15.11):** o robô só clica em ENTRAR se a senha estiver preenchida de verdade; senha só "pintada" pelo Chrome → o robô chama o agente, que dá **1 clique REAL em ENTRAR** e mais nada (não digita, não recarrega, não abre outra aba). Caiu várias vezes seguidas = alguém abriu OUTRA sessão (agente/ronda em aba própria): ⛔ nenhum agente abre aba do Daycoval nem faz login fora da aba fixa (regra 71).

[B406] 141. ⭐⭐ **TRIAGEM PELO FULLCONSIG, MULTICORBAN SÓ NA DIGITAÇÃO (Stefany 01/12 20:40 "sim"):** teste de 01/12 20:3x — 16 de 16 clientes com a MESMA espécie e a MESMA margem no FullConsig e no Multicorban, em 2–8 s contra 1–4 min. Fluxo (robô 12.87 + 15.24): CPF → FullConsig → regras (LOAS, situação, DDB, idade, representante) → sem margem com empréstimos ativos = retorno direto (sem Multicorban); com margem → banco pela régua do robô → simulação pelo coeficiente → mensagem. **Aceitou ou 30 min → Multicorban** confirma margem/flash/conta → digita → link (margem menor no Multicorban = vale a menor, simula de novo e avisa o cliente). FullConsig fora/não achou → Multicorban como antes; "não localizado" só com os dois sem achar. "Bloqueado para empréstimo = Sim" não tira da triagem (desbloqueia depois de assinar). Valor do disparo sem aceite também passa pela triagem rápida. Ainda pelo Multicorban: DDB < 90 dias, 71+ anos, invalidez sem coeficiente (Daycoval/Qualibank). Desligar: `F.dinsRapida(false)`.

[B407] 142. ⭐ **FULLCONSIG RÁPIDO E SEM TRAVAR (robôs 15.25/15.26, Stefany 01/12 20:51 "tem que ter um formato de consulta rápido"):** a aba do FullConsig não cai; as falhas "não respondeu em 25 s" eram consultas de várias abas ao mesmo tempo carregando respostas de ~2 MB. Agora toda consulta entra numa fila executada pela própria aba do FullConsig (uma por vez) e a resposta volta enxugada (~40 KB, mesmo texto). Medido 21:05: 1,5 s por CPF; 6 juntos em 7,8 s, nenhum erro. Abas presas em versão velha (Multicorban/New Corban ficaram na 15.15 o dia todo) → robôs 15.27/15.30 recarregam mesmo com pedido em link ou ordem velha; se ainda assim uma aba ficar velha, pedir F5 à Stefany (o sistema de segurança não deixa o agente recarregar).

[B414] 149. ⭐⭐ **DIGITAÇÃO DIRETO PELO FULLCONSIG × MULTICORBAN (decisão da Stefany 01/12 22:36, palavras dela):** "Vai para o Multicorban quem aceitou a simulação e se encaixa na flash, e quem no FullConsig não tem dado bancário." · "Digita direto pelo FullConsig quando ele tem conta corrente completa (banco, agência e número) e o cliente é de digitação automática (não respondeu em 30 min) ou está fora dos critérios e do horário da flash." · "quando a conta do FullConsig e a do Multicorban forem diferentes coloca quem for conta corrente e se não tiver nenhum coloca do multicorban". Teste de 01/12: 10 de 14 clientes com a conta idêntica nos dois sistemas. **Situação: decisão registrada; a programação no robô ainda NÃO foi feita (pendente para 02/12) — até lá a ficha da digitação continua vindo do Multicorban.**

[B424] 159. ⭐⭐ **FULLCONSIG PELA NUVEM — TESTE APROVADO (01/12 23:23–23:40, Stefany: "vamos tentar colocar esse usuário do Full pois tenho 2"; 23:35 "pode confirmar, 19813 vai ficar aqui [na nuvem], amanhã coloco outro no outro por fora… sempre que aparecer isso pode configurar a nuvem para acessar mesmo assim"):** a Stefany digitou o usuário e a senha no cofre da nuvem (Cloudflare, worker dinseguro-zap, segredos `FC_LOGIN` e `FC_SENHA` — o Claude nunca vê nem digita). Rota só de teste na nuvem: `GET /fc_teste/<caminho secreto>?cpf=<11 dígitos>` — abre o login, entra (form `login` + `senha` em `/login/login`), e quando o FullConsig responde "sessão ativa" manda de novo com `confirmar_sessao=<código que ele devolve>` (autorizado pela Stefany: entra mesmo assim); depois consulta em `/consulta/validaConsultaOffline`. **Resultado:** sem bloqueio de servidor; login + consulta em 1,4–1,7 s; José Raimundo …0315 = margem R$ 567,35 e Neivoir …0049 = R$ 427,74, iguais aos do Chrome. O cofre da nuvem já tinha `NC_TOKEN` (New Corban) e `ZR_API_KEY` (Zap); **não tem a chave do Botmaker**. ⚠ **Hoje o usuário da nuvem é o MESMO do Chrome (19813@Administrador):** cada um que entra derruba o outro ("Sessão encerrada — acesso em outro computador" → Entrar novamente → Login → "Encerrar a outra sessão e entrar"). Às 23:40 o Chrome ficou logado de novo (a nuvem ainda não consulta para cliente). **Pendente 02/12:** (1) a Stefany põe o OUTRO usuário no Chrome (o 19813 fica só na nuvem); (2) nuvem guardar a sessão (não logar a cada consulta) e fazer a consulta completa (CPF → benefícios → margem/espécie/conta por benefício); (3) ligar a triagem da nuvem primeiro só nos números de teste; (4) chave do Botmaker no cofre, se a Stefany quiser a busca de CPF pelo Botmaker na nuvem. Publicar na nuvem: editor do worker → escolher a versão "Mais recente" (senão fica só leitura) → Ctrl+H → Ctrl+Alt+Enter → Implantar.

[B427] 162. ⭐⭐ **TABELA DA FACTA COM CÓDIGO NOVO — LIBERAR NA HORA, SEM PERGUNTAR (Stefany 02/12 09:39–09:40: "já te dei liberdade de liberar as tabelas… principalmente quando a comissão aumenta"; "toda tabela da FACTA hoje… na hora de digitar travar, pode liberar; se quiser liberar todas de uma vez também pode").** Caso de 02/12 09:14–09:41: a FACTA trocou o código do Smart 3 e 4 clientes acima de R$ 20 mil ficaram em erro "a tabela que serve (Novo Smart 3 - (Acima 20.000,00) SB) NÃO está liberada" (cliente [telefone removido], cliente [telefone removido], cliente [telefone removido], cliente [telefone removido], todos Zap). As Sugestões do sistema do New Corban NÃO mostravam o código novo. **Caminho que funcionou (3 min):** (1) conector New Corban `simular` (banco facta, produto margin, corpo igual ao `ncSimula` do robô, com o CPF de um cliente travado) → `consultar_execucao` → em `metadata.blocked_tables` vêm o código e o nome das tabelas não habilitadas; (2) `criar_tabelas` com `code`, `bank_id 935`, `covenant_id 7000`, `product_id 1`, `name` ("Inss " + nome do banco), `online_coefficient true`; (3) nos pedidos em erro com ficha: `F.dinsAutoMudar(h,{estado:'ficha_ok',erro:''})` → o robô digita de novo. **Criadas em 02/12 09:41:** 73148 "Inss Novo Smart 3 - (Acima 20.000,00) SB" (id 225472) e 73164 "… 90 DIAS SB" (id 225473). Resultado: André FACTA [número removido] R$ 33.016,88 com link em 1 min. Não criar ILETRADO (71714/71757) — o robô ignora. Smart 1 e Smart 2 podem ter mudado de código também: travou → mesmo caminho. Falta: conferir a comissão dos códigos novos na próxima coleta do TechApi e avisar a Stefany se vier menor. **Pendente no robô:** quando der "NÃO está liberada", o robô deveria criar a tabela sozinho (o código vem na própria simulação) em vez de parar 4 clientes.

[B428] 163. **FULLCONSIG: NUVEM E CHROME DIVIDEM O MESMO USUÁRIO POR ENQUANTO (Stefany 02/12 09:41):** "por enquanto as duas vão usando o mesmo usuário… se pedir para confirmar para retirar o acesso de um da outra, pode deixar retirar, pode acessar normal… até a gente colocar outro usuário, que a gente está mudando o login". Pediu "sessão ativa / encerrar a outra e entrar" → confirmar e entrar, no Chrome (clique real) e na nuvem (já faz sozinha). Não desligar a fatia 1 por causa disso.


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B440] - Robô 15.64–15.69 (02/12): valorVigia passa direto (Neivoir); trava anti-repetição no Zap (CPF 1x/12h, mensagem igual 1x/4h — Dayane); simulação presa no Zap reenviada (13.11); digitação interrompida adota o link da própria operação New Corban; link pronto e não enviado → robô manda sozinho 8h–21h, só se a conversa não tiver outro link de banco.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B443] 172. ⭐ **NOME DA MÃE QUE NÃO APARECE → "NÃO INFORMADO" (Stefany 02/12 20:14, "quando não tem nome da mãe vai como não informado, sempre está no projeto"; caso Willian, benefício novo sem mãe no Multicorban, FullConsig e New Corban):** banco que exige o nome da mãe (C6) e o dado não existe em nenhum sistema → digitar com **NÃO INFORMADO**. ⛔ Não parar a digitação nem perguntar ao cliente por isso.

[B447] 176. ⛔⛔ **MULTICORBAN DESLOGADO TAMBÉM PARA A DIGITAÇÃO (02/12 21:17, caso cliente [telefone removido] Botmaker S5X0GR2WWVFNLSVCBWJC: respondeu "250" às 20:49 e ficou 28 min sem resposta porque o Multicorban tinha deslogado; depois do clique em Conectar o robô digitou a FACTA [número removido] em 2 min):** a regra 121 vale para aba **deslogada**, não só fechada: tela de login no Multicorban (ou C6, Daycoval, FullConsig) → clique REAL em Conectar/Entrar na hora. Valor que o cliente deu como **parcela** ("250") → a parcela não pode passar desse valor (saiu R$ 251,90 — conferir antes de mandar).

[B457] 186. ⭐ **COMO ANEXAR DOCUMENTO NO C6 AUTORIZADOR — PASSO A PASSO (Stefany 04/12 20:47, caso Tereza C6 980320856: "anota isso aí, porque você vai fazer isso aí sozinho várias vezes"):** (1) Olhar as fotos do cliente numa aba própria (link da imagem do Zap): legível, fora do plástico, nome e CPF do titular (regra B354). Foto de lado → desenhar num canvas girado, fundo branco, e tirar screenshot escala 1. (2) Aba própria em c6.c6consig.com.br → Esteira → Aprovação/Consulta → Nr. Proposta → Pesquisar → clicar na ATIVIDADE ("DOCUMENTOS PENDENTES"). (3) Tela DOCUMENTAÇÃO → clipe ao lado de **DOC IDENTIFICACAO** → janela "Upload de Arquivos": `upload_image` da frente (coordenada do botão "Escolher arquivo") → **Adicionar**; o mesmo com o verso → **Adicionar** (as duas linhas ficam "Pendente"). (4) ⚠ **Antes de clicar em Anexar**, rodar no javascript da aba, em todas as janelas internas (iframes) e na principal: `w.confirm=()=>true; w.alert=()=>{}` — o C6 abre um aviso do navegador que o agente não consegue clicar. (5) Clicar em **Anexar**. Se o aviso travar a aba mesmo assim: os arquivos JÁ foram anexados — é só **atualizar a página (F5)**; as duas linhas aparecem com status **"Anexado"**. ⛔ **NUNCA fechar a aba nem sair da proposta com o aviso aberto** (Stefany 05/12 17:04, caso Edna 980321516): fechar a aba deixa a proposta TRAVADA uns 30 min (a tela diz "acesso só às HH:MM") → nesse caso os anexos já entraram: agendar a volta para depois desse horário e só clicar **Aprova**. (6) Clicar em **Fechar** (janela de upload) e depois em **Aprova** na tela DOCUMENTAÇÃO → a esteira passa para **AND / ANALISE CREDITO** (feito na Tereza 04/12 20:51). (7) ⛔ Nunca Reprova nem Cancelar. Fechar as abas próprias e avisar o cliente ("já anexei o seu documento no banco ✅"). ⭐⭐ **AUTOMÁTICO, SEM PERGUNTAR (Stefany 04/12 20:51: "de preferência eu quero que faça sem me perguntar… viu que está pendente e o cliente mandou o documento? Não quero que me fale, já quero que vá lá e resolva. Vê se está legível certinho; se não tiver, pede o cliente novamente"):** C6 com "DOCUMENTOS PENDENTES"/"AGUARDANDO ENVIO DOC." e o cliente já mandou o documento na conversa → o agente faz os passos acima na hora, sem avisar nem perguntar à Stefany. Foto ruim (plástico, reflexo, cortada, escura, ilegível, nome/CPF de outra pessoa) → pedir de novo ao cliente na hora (1 linha + CLT1). Cliente ainda não mandou → pedir (1 linha + CLT1).

[B480] ⭐⭐ **LINK ENVIADO E NÃO ASSINOU → TOQUE NA MANHÃ SEGUINTE TAMBÉM NO BOTMAKER (Stefany 10/12/2026 12:55 "por que os follow-ups de ontem não foram feitos hoje?" · 13:05 "vai corrigir definitivamente, porque esse problema é recorrente" · 13:18 "sim"):** no Zap a nuvem já mandava o toque do link na manhã seguinte (09/12); no Botmaker o robô só tinha o lembrete 40 min depois do link e o /132 2 h depois — quem recebia link num dia ficava sem nada no dia seguinte. **Agora (robô 17.02):** link enviado, sem assinatura, e ninguém falou com o cliente no dia seguinte → **um** toque curto com o **mesmo link**, das 8h às 21h: "Bom dia, <nome>! 😊 A sua proposta continua pronta, só falta você confirmar pelo celular. É rapidinho 👇 <link>" (mesmo texto do Zap, **sem o valor**). **Não sai** para quem assinou ou cuja proposta já andou no banco, tem 01 D ou etiqueta de recusa, falou por último (é atendimento: responder, não tocar), recusou depois do link, já recebeu mensagem nossa no dia, tem pedido vivo na nuvem ou está com a janela de 24 h fechada. Proposta mandada só para análise (cliente não aceitou a simulação) recebe a pergunta de dúvida, não a cobrança do link. Chave de desligar: `fu1701_off`. Junto (robô 16.99): toque do link que não consegue sair **nunca mais é fechado calado** — tenta de novo, e com 3 erros fica vermelho no quadro com o motivo.

[B482] ⭐⭐ **O TOQUE DA MANHÃ DO LINK SAI PELO PEDIDO, NÃO PELA CONVERSA ABERTA (Stefany 10/12/2026 13:46 "tem gente ainda sem receber o toque da manhã"):** medido em 10/12 às 13:55, entre os pedidos da nuvem com link de 08 e 09/12 sem assinar: no Zap só 3 de 13 tinham recebido o toque; 6 nem estavam na lista do zelador, porque a conversa do Zap estava fechada (o zelador tira da lista quem não tem conversa aberta); e 2 conversas do Botmaker que são da nuvem não recebiam de ninguém (o zelador é só do Zap e o robô não manda toque em conversa da nuvem). **Agora (nuvem, `linkManha`):** todo pedido da nuvem com link enviado em dia anterior (até 4 dias), proposta ainda esperando assinatura no banco, sem toque do link ainda, sem mensagem nossa no dia e sem o cliente esperando resposta → das 8h às 17h sai a MESMA mensagem do zelador ("<saudação>, <nome>! 😊 A sua proposta de R$ X continua pronta, só falta você confirmar pelo celular. É rapidinho 👇 <link>"), pelo canal do pedido (Zap ou Botmaker), com a janela de 24 h aberta. Link do dia com a janela fechando antes das 8h15 do dia seguinte → sai na véspera, das 18h às 21h. **Não sai:** proposta que andou no banco, cliente que falou por último (é atendimento), quem já recebeu mensagem nossa hoje, quem tem promessa de retorno do agente, cliente em "não mexer". **Janela de 24 h já fechada → não sai texto livre nem modelo**; fica registrado (contador `lkm_janela`) e depende de decisão da Stefany mandar pelo WhatsApp Web. Um toque por link; o zelador não repete quem recebeu por aqui. Olha 3 pedidos a cada 2 min. Chave `LINK_MANHA = 0` desliga. Teste: bloco "LKM" de `nuvem/teste_f2.mjs`.
