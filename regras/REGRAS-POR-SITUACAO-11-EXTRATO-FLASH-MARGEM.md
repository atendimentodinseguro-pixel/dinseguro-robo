# REGRAS POR SITUAÇÃO — EXTRATO, CONSULTA FLASH E CONFERÊNCIA DE MARGEM

> **Quando ler:** Cliente mandou extrato, dúvida de margem, flash, IN100.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 20 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B023] - Pedir CPF, extrato, documento (CLT1), conta (bancos_aceitos); mandar simulação, link, /inss6+/inss6a, golpe_medo, desbloqueio (dsg25a+dsg25), anuência (anuencia+anuencia2), biometria (0/1/2biometria), videochamada do banco, data do aprovado (regras 27, 64, 79, 92).

[B035] - Consulta flash dentro da regra (1 por cliente a cada 15 dias, 8h–18h; nunca em número de teste).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B071] 32. ⭐ **RESPONDEU E AGORA ESPERA O CLIENTE → AVISAR O ROBÔ (robô 13.46, 29/11 12:05; caso Benedito: o agente pediu o extrato às 07:50, o pedido ficou em `erro` e o robô chamou o agente a cada 30 min — rondas vazias, Claude gasto à toa):** sempre que você atender um pedido que estava em `erro`/`com_margem`/`aguarda_extrato`/`alerta` e a próxima ação for do CLIENTE (mandar extrato, CPF, responder), rodar `F.dinsEsperaCliente(h)`. O robô para de te chamar por esse pedido por 6 h; se o cliente escrever, ele chama de novo pelo vermelho/Zap. Chamado e não achou nada para fazer? Descobrir qual pedido chamou (`F.dinsDiario(80)`, linhas "13.05: chamei o Claude") e resolver ou marcar — nunca sair só com "vazio".


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B112] - **Extrato** que o cliente manda → ABRIR o PDF e conferir a margem antes de liberar link; vale o extrato (PADRAO-EXTRATO-DE-EMPRESTIMO-CONFERIR-MARGEM).

[B113] - **Dois benefícios da mesma espécie** → usar o mais recente (DDB). Espécies diferentes → simular os dois. (Stefany 24/11; cobrada de novo em 25/12/2026 16:34.) Só conta benefício ATIVO. Mesmo código e os dois ativos: vale o mais recente **que tem margem**; o mais antigo não entra na simulação, na oferta nem na digitação, mesmo com margem maior. DDB em branco (31/12/1969) ou igual nos dois → vale o de número maior. A nuvem faz isso sozinha desde 25/12 17:29 (B939; `B939 = 0` desliga) e, quando consulta a margem para o agente, diz qual não usar.


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B128] - **IN100** (DDB entre ~90 e 120 dias): consultar na Quali depois do aceite e antes do link; saldo menor → refazer com o saldo; R$ 0 → sem margem. DDB < 90 dias não consulta (robô 10.68–10.72) (PADRAO-IN100-MARGEM-ATUALIZADA-22-11).


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B136] - **Extrato:** conferir **de qual benefício** ele é e a data. Quem tem dois benefícios: o extrato de um não muda a proposta do outro (caso Jandira). Extrato na página 2 ("Margem para Empréstimo") (00-REGRAS-VIGENTES, PADRAO-17-11-TARDE).

[B137] - **Flash:** margem numa consulta e sem margem em outra → conferir na flash antes de responder. ⛔ Nunca desmentir um "sem margem" que saiu depois da simulação sem ver se foi feita flash (caso Eli). Margem mínima para simular e digitar: **R$ 25** (00-REGRAS-VIGENTES).

[B167] - **Vários benefícios:** só benefício ATIVO conta; mesmo número em mais de uma linha → o mais recente; LOAS (87/88) fica de fora quando há outro consignável (PADRAO-REGRAS-12-11-2026).

[B206] - **Consulta por CPF com várias linhas** → ler TODAS; cada benefício ATIVO de espécie atendida é consultado. Desfecho negativo só depois de olhar todos os ativos — um benefício fora não fecha o cliente se há outro ativo atendido (ERROS-NUNCA-REPETIR, erro 72).

[B210] - **Margem que aparece como R$ 648,40 ou R$ 531,30** (salário mínimo antigo/erro do sistema) → considerar R$ 567,35 (parcela R$ 567,34), salvo se a flash mostrar margem menor (Prompt-Atendimento-Dinseguro, 06/11, casos Amélia e Luiz Henrique).
  - ⭐ **Reforço (Stefany 30/12/2026 08:10: "Isso já foi amplamente discutido e padronizado"):** FullConsig R$ 567,35 × Multicorban R$ 531,30 ou R$ 648,40, sem contrato ativo, **não é divergência da B812**: vale R$ 567,35, digita com R$ 567,34, sem pedir extrato e sem perguntar a ela. A B812 (pedir o extrato) fica para as outras diferenças e para quem tem contrato que pode ter ocupado a margem.


## (origem) ⭐ NÚMEROS DE TESTE: RESPONDER IGUAL CLIENTE — Stefany 28/11 09:25

[B217] - Continua valendo: número de teste nunca gasta consulta flash.


## (origem) 6. Regras que nunca falham

[B299] - ⛔ **Conta:** extrato > consulta flash > conta que o cliente informou > aleatória (Caixa 104 / 3880 / 1111131 poupança).


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B327] 67. ⛔ **PROPOSTA FEITA À MÃO → ATUALIZA O PEDIDO DO ROBÔ NA HORA (30/11 18:10, caso cliente [telefone removido] Zap: o chat principal fez as propostas FACTA à mão, deixou o pedido do robô no C6 antigo e marcado "não mexer" — ela mandou o extrato e perguntou "falta alguma coisa?" e ninguém respondeu):** quem digitar/trocar proposta à mão grava no pedido do robô na mesma hora: `F.dinsAutoMudar(h,{estado:'feito',banco,bancoStefany,proposta,link,liberado,parcela,prazo:'108',erro:''})` (estado 'feito', não 'link_enviado' — senão a 7.01 transforma em erro) e tira o "não mexer" (`F.dinsNaoMexer(h,false)`) assim que o problema que motivou acabar. Conferir com `F.dinsFaseLink1323(link,h)` que o robô enxerga a fase certa.

[B330] 70. ⛔⛔ **FASE FINAL (DESBLOQUEIO / ANUÊNCIA) É COM O AGENTE — ROBÔ SÓ CHAMA (robô 14.24, Stefany 30/11 18:15, caso cliente [telefone removido] Zap: ela já tinha confirmado no Meu INSS e mandado o extrato, e o robô mandou "o desbloqueio deu certo, agora confirme no Meu INSS"):** nos dois atendimentos (Botmaker e Zap) o robô não manda mais o passo a passo nem as cobranças de desbloqueio/anuência. Na hora em que mandaria, ele chama o agente (Ronda imediata, motivo "fase final (...) — hora do ..."). O agente: lê a conversa inteira, confere no banco (esteira) e no extrato do INSS o que já foi feito, e só então fala com o cliente (passo a passo, cobrança ou "já está certo, agora é aguardar"). Desligar: `__R.dinsPos1424(0)`.

[B343] 83. ⛔⛔ **MALDADE COM DOCUMENTO: CONFERIR A DATA DO EXTRATO (Stefany 30/11 21:09, caso cliente [telefone removido] Zap: mandou extrato de 19/05/2026 em 30/11 e o agente disse "vi aqui a sua aposentadoria certinha"):** extrato de empréstimo só vale se for **de hoje ou de poucos dias** (até 7 dias). Antes de usar, ver a **data de emissão** (no PDF "Emitido em"/data no topo, ou no nome do arquivo do Meu INSS: `extrato_emprestimo_consignado_completo_DDMMAA.pdf` → `190526` = 19/05/2026). Extrato velho → não serve para margem: "Esse extrato é de <mês>, <Nome>, e a margem muda todo mês 🙏 Consegue me mandar um tirado hoje no Meu INSS?" — e conferir também o NOME/CPF e o número do benefício contra a consulta. Desconfiar sempre: documento de outra pessoa, de outro benefício, antigo ou editado não vale. Se a consulta (Multicorban/FullConsig) já mostra a margem certa, não precisa pedir extrato.

[B368] 103. ⛔ **SEM MARGEM → NÃO PEDIR EXTRATO (Stefany 01/12 10:55, caso Leonice Botmaker 7RFNYV, margem R$ 19,66: o agente respondeu "Hoje, sem margem, não libera… me manda o extrato de empréstimo do Meu INSS tirado hoje?" — "não precisa ficar pedindo extrato de empréstimo para quem não tem margem"):** cliente com desfecho sem margem que volta a escrever ("será que libera?", "ok") → resposta curta e carinhosa, porta aberta ("assim que liberar margem eu te aviso"), **sem pedir extrato nem nada**. Robô 14.67 recusa (Botmaker e Zap) mensagem que pede extrato a quem terminou em sem margem nos últimos 15 dias. (Extrato só se pede para quem TEM margem e precisa conferir — regra 83.)

[B382] 117. ⛔⛔ **SEM MARGEM / SEM BENEFÍCIO NÃO OCUPA AGENTE (Stefany 01/12 16:46–16:51 "já pedi 1000 vezes… não pode ficar tomando atendimento, gastando quem não tem condição e quem não tem benefício"; "quem está sem margem não precisa pedir extrato"):** robô 14.85–14.89 — (a) cliente que já recebeu o desfecho negativo (sem margem, LOAS, sem benefício, não localizado, espécie fora, idade) e volta a escrever: o robô responde sozinho 1x a cada 24 h ("conferi aqui de novo…"; agradecimento/ok nem responde), tagueia e FECHA, sem chamar agente; só volta ao fluxo com CPF de OUTRA pessoa; (b) sem margem nunca pede extrato; (c) Zap: depois da mensagem de sem margem (inclusive a da Comunidade) o robô põe a etiqueta 01 I e fecha em ~2–3 min (faxina de 3 em 3 min, 14.89); (d) conversa do Zap nunca abre na tela do Botmaker (14.86).

[B384] 119. ⭐ **EXTRATO SÓ SEGURA DEPOIS DA CONSULTA (Stefany 01/12 17:28, caso Tânia XIOT0P Botmaker: mandou CPF + extrato e ficou 12 min parada esperando agente):** robô 14.92 — quem mandou extrato segue para a consulta normal; **deu sem margem → o robô responde, tagueia e fecha sozinho**, sem agente e sem ler extrato. O extrato só segura (e chama o agente para ler) quando a consulta mostra margem > 0, antes de simular/digitar (regra Isa 13.93).

[B446] 175. ⭐ **PENSÃO POR MORTE COM FIM DATADO — FACTA "PRAZO DA OPERAÇÃO MAIOR QUE A DATA DE EXTINÇÃO DO BENEFÍCIO" (Stefany 02/12 16:3x, "ela tem que mandar o extrato de empréstimo para sabermos a data de extinção do benefício"; caso cliente [telefone removido] Botmaker RA86JD5G3WU3AYY4M7H6, espécie 21, FACTA operação 342155 recusada):** pedir o **extrato de empréstimo do Meu INSS tirado hoje**, ler a data de extinção do benefício e simular um prazo que termine antes dela. Cliente que não consegue entrar no Meu INSS → regras 79/100/106 (login pelo banco, senha_gov, Nubank). ⚠ No mesmo dia o robô fez 2 propostas C6 para ela ([número removido] e [número removido]) sem mandar link: não cancelar; decidir depois do extrato.

[B468] ⛔ **SEM FLASH NO SÁBADO E NO DOMINGO (Stefany 05/12 17:23, caso Alice: "final de semana eu não faço Flash"):** sábado e domingo ninguém (robô, nuvem ou agente) gasta consulta flash do Multicorban. O aceite segue sem flash: conta corrente completa do FullConsig → digita e manda o link; sem conta completa → caminho de hoje sem flash (extrato/conta informada). Robô 16.14 (naoFazerFlash) e nuvem (f2Flash).

[B504] ⛔⛔ **13 EMPRÉSTIMOS ATIVOS = LIMITE ATINGIDO → SÓ REFIN OU PORTABILIDADE (Stefany 12/12 17:21):** "quando o cliente mandar o extrato de empréstimo e lá aparecer que tem 13 empréstimos ativos… não conta o cartão, conta os empréstimos… é sinal que ele atingiu a quantidade máxima de empréstimos que pode ter ativos. Então, mesmo que ele tenha margem, ele só pode fazer refinanciamento ou portabilidade." Na prática: (1) contar no EXTRATO DE EMPRÉSTIMO do cliente só os contratos de EMPRÉSTIMO ATIVOS (cartão RMC/RCC não conta); (2) 13 ou mais → NÃO oferecer nem digitar empréstimo NOVO, mesmo com margem livre; oferecer só refinanciamento ou portabilidade dos contratos que ele já tem; (3) FullConsig, Multicorban e outros sistemas podem errar a contagem — vale o extrato que o cliente mandou.

[B506] ⛔⛔ **EXTRATO COM MARGEM ABAIXO DE R$ 25 = NADA DE EMPRÉSTIMO NOVO, MESMO QUE A CONSULTA MOSTRE MARGEM (Stefany 12/12 21:39, cliente final 4281):** "ofereceu empréstimo para ele que mandou extrato com margem abaixo do mínimo, ele deveria receber oferta de aumento". Caso: às 14:49 o cliente mandou o extrato no Zap (R$ 8,41 livres). A nuvem não enxergou o arquivo e simulou empréstimo novo pela consulta (FullConsig R$ 45,51). O agente viu a diferença e confirmou mesmo assim. O cliente assinou e o banco travou em "margem excedida". Na prática: (1) a margem do EXTRATO vale mais que a da consulta, sempre; (2) extrato com margem de empréstimo disponível abaixo de R$ 25 → NÃO simular nem confirmar empréstimo novo; o caminho é refin/portabilidade e o **aumento de salário**; (3) o agente que ler o extrato manda na hora "PEDIDO À NUVEM: EXTRATO MARGEM: <valor>", **mesmo antes de o cliente mandar o CPF**: a nuvem guarda por 3 dias e usa quando o CPF chegar; (4) a nuvem agora acha o arquivo do extrato no Zap e anota em toda conversa sem margem se o cliente entra no aumento (banco e parcela estimada). A oferta automática do aumento ainda não está ligada: até lá o agente não promete valor do aumento.

[B512] ⛔⛔ **MARGEM NEGATIVA NO SISTEMA = SEM MARGEM PARA EMPRÉSTIMO NOVO (Stefany 13/12 07:43, substitui a regra das 00:30 que simulava pela parcela padrão):** "Margem negativa logo o cliente não tem margem para empréstimo novo. Pode ser falso negativo na maioria dos casos, mas ele vai estar com margem 0, mas não impede refinanciamento e portabilidade se tiver nas condições, e aumento. Nunca ofereça margem nova olhando no sistema o cliente com margem negativa, não faz sentido. Se após mandar o extrato tiver margem, aí é informação mais forte que o sistema e passa a valer o extrato." Na prática: (1) consulta com margem negativa → fluxo de SEM MARGEM (troca, renovação e aumento, se enquadrar) — NUNCA simulação de empréstimo novo pelo sistema; (2) o cliente manda o extrato e ele mostra margem de empréstimo disponível (R$ 25 ou mais) → vale o extrato: agente pede CONSULTAR CPF e a nuvem simula pela margem do extrato. Caso que gerou: cliente final 6070 recebeu oferta de R$ 25.000 com margem negativa (a nuvem simulava com a parcela fixa de R$ 567,34).

[B550] ⛔⛔ **MARGEM ABAIXO DE R$ 100 → PEDE O EXTRATO ANTES DE DIGITAR, COM PRAZO PARA O LINK (Stefany 15/12 08:52, caso de 15/12 com margem R$ 85,11 no Botmaker: a nuvem mandou a simulação de 2 opções, o cliente aceitou e ela digitou no C6 sem pedir o extrato — "com esse valor de margem já foi falado que pede o extrato de empréstimo para digitar e tem um tempo para envio do link se o cliente não mandar"; regra original de 20/11):** margem do sistema de R$ 25 a R$ 99,99 e nenhum extrato lido → a simulação sai normal, mas no aceite a nuvem NÃO digita: manda a linha "para eu confirmar a sua margem antes de preparar a proposta, preciso do seu extrato de empréstimo…" + o pedido padrão do extrato (intenção "Extrato de empréstimo" no Botmaker / vídeo + texto no Zap) e fica no estado `mbx`. Extrato chegou → vale a margem do extrato (menor → refaz; zerada → sem margem) e digita. Sem extrato em **30 min** (`F2_MBX_MIN`) → digita com a margem do sistema e manda o link (o cliente já pediu: vale a digitação 24 h da B544). `F2_MBX = 0` desliga. Agente: nesses casos nunca digitar pelo conector sem antes pedir o extrato e esperar o prazo.

[B550b] ⛔⛔ **O EXTRATO DA MARGEM BAIXA SE PEDE UMA VEZ SÓ (Stefany 15/12 12:17, "erro grave: já foi enviado 4x o pedido de extrato de empréstimo para o cliente" — mesmo caso da B550, margem R$ 85):** a B550 pedia de novo a cada passagem pelo f2Segue (quando o prazo de 30 min vencia e a cada "DIGITAR" do agente) — foram 5 pedidos (09:02, 11:12, 11:42, 11:57, 12:16), e o agente ainda mandou "não precisa do extrato" e "pode desconsiderar" no meio. Agora: já pedido (`mbxT`) → nunca pede de novo; prazo vencido ou "DIGITAR" do agente depois do pedido (ele leu a resposta do cliente, ex.: "não tenho") → digita; antes disso volta a esperar em silêncio. O "DIGITAR" do agente com o extrato já pedido não repete o "já estou fazendo a sua proposta".

## Extrato já mandado não se pede de novo — B710 (Stefany 19/12 14:32)
- Antes de pedir o extrato, a nuvem procura o PDF também na conversa ATUAL do Zap do telefone (não só na conversa guardada, que pode ser antiga ou do Botmaker). Chave EXT_ZAPATUAL.
- Se o último PDF do cliente é extrato ANTIGO mas um anterior (de hoje) vale, usa o anterior.

[B747] ⛔ MARGEM QUE NÃO EXISTE (Rômulo 21/12 18:43): a regra "nunca fez empréstimo e margem baixa = R$ 567,35" só vale quando NINGUÉM mostra contrato. (1) Se o Multicorban (consulta normal) mostra contrato, a regra dos R$ 567,35 não vale e fica a margem menor. (2) Flash não lida 2 vezes → a nuvem faz a consulta normal do Multicorban: margem menor que a parcela → NÃO digita, CASO DE DECISÃO (troca/portabilidade/aumento ou sem margem); margem confirmada → digita. (3) Nada confirmou e a margem era a suposta de R$ 567,35 → NÃO digita; agente pede o extrato de empréstimo. `B747 = 0` volta ao antigo.

[B930] ⛔⛔ **CONTRATO SUSPENSO QUE AINDA OCUPA A MARGEM (Stefany 25/12 14:21: "conseguir analisar o extrato ali logo"; caso real: empréstimo novo do Quali assinado e devolvido por "margem consignável excedida"):** a consulta não lista contrato suspenso no INSS e mostrava margem livre; no extrato a margem estava toda usada. (1) Extrato na conversa → ler margem disponível e contratos ANTES de digitar. (2) Não cobre a parcela → não digitar; dizer ao cliente qual contrato suspenso segura a margem (banco e parcela) e que ele peça a baixa no banco dele. (3) Extrato chegou depois do link ou da assinatura e não cobre → não é aprovada: sem parabéns, sem prazo, sem desbloqueio; explicar. (4) Não cancelar; margem voltou → extrato novo e refazer. Na nuvem: B930, no ar desde 25/12 15:20 (OK da Stefany 15:19), com texto próprio ao cliente quando o benefício está liberado. B930 = 0 desliga.
