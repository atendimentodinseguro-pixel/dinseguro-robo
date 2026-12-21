# REGRAS POR SITUAÇÃO — SEM MARGEM, NÃO LOCALIZADO, FORA DO PÚBLICO

> **Quando ler:** A consulta deu sem margem, sem benefício, LOAS, representante, idade, espécie fora, ou não é do nosso público.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 44 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B026] - Fechar e etiquetar pelas regras (sem margem, 07, 01 C, Política interna C6) (regras 16, 34, 93).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B063] 24. ⛔ **Data da liberação → PDF da conversa, SEMPRE (Stefany 29/11 07:43, 'isso não pode ser esquecido'):** todo cliente que recebe a mensagem de aprovado + data da liberação tem o **PDF da conversa baixado** — inclusive quem já recebeu antes. Zap: o robô 13.32 gera sozinho. Botmaker: o chamado (`F.dinsUrgente()`) mostra `BAIXAR_PDF_CONVERSA` até baixar (⋮ → Baixar conversa → cada sessão) e marcar `F.dinsPdfOk(h)`. ⚠ O Botmaker só baixa sessão **concluída**: se a sessão com a mensagem da data ainda estiver aberta, baixar as concluídas e voltar quando ela fechar (só marcar `dinsPdfOk` com a sessão da data baixada).

[B070] 31. ⛔⛔ **CONEXÃO COM O CLIENTE — ATENDER DE ACORDO COM ELE (Stefany 29/11 11:07):** antes de responder, olhar quem é: **idade, cidade/UF, benefício, o jeito que ele escreve** (`F.dinsCtx(h)` / pedido do robô / ficha; no Zap, o pedido `zr1251` e a conversa) e **adaptar**: idoso → mais calma, frases bem simples, carinho; quem escreve curto → responder curto; citar a cidade dele quando couber com naturalidade ("aqui de BH a gente atende todo o Brasil, inclusive aí em <cidade>"). Objetivo de cada mensagem, nesta ordem: **conexão → segurança → venda com o VALOR MÁXIMO que conseguirmos em 108x**. Responder o que ele perguntou E puxar para o próximo passo da venda. ⛔ Nunca perguntar "quer que eu te mande o manual?" — **manda** (no Zap: a linha curta e, em seguida, o conteúdo/arquivo; no Botmaker: fila com /inss6 + /inss6a). ⛔ Resposta genérica que serviria para qualquer cliente = errada.

[B071] 32. ⭐ **RESPONDEU E AGORA ESPERA O CLIENTE → AVISAR O ROBÔ (robô 13.46, 29/11 12:05; caso Benedito: o agente pediu o extrato às 07:50, o pedido ficou em `erro` e o robô chamou o agente a cada 30 min — rondas vazias, Claude gasto à toa):** sempre que você atender um pedido que estava em `erro`/`com_margem`/`aguarda_extrato`/`alerta` e a próxima ação for do CLIENTE (mandar extrato, CPF, responder), rodar `F.dinsEsperaCliente(h)`. O robô para de te chamar por esse pedido por 6 h; se o cliente escrever, ele chama de novo pelo vermelho/Zap. Chamado e não achou nada para fazer? Descobrir qual pedido chamou (`F.dinsDiario(80)`, linhas "13.05: chamei o Claude") e resolver ou marcar — nunca sair só com "vazio".

[B073] 34. ⭐ **ZAP: FECHAR E ETIQUETAR É DO ROBÔ (Stefany 29/11 12:14 "passou a janela de 24 horas, etiquetar e fechar… sem margem já pode fechar… pode colocar robô"):** o robô 13.48 (aba do Zap, a cada 10 min) faz sozinho: **sem margem** → 01 I (01 k se tem 01 D) + fecha na hora; **não localizado** → 07 + fecha; **Política interna C6** com a nossa mensagem por último → fecha; **janela de 24 h vencida** → 01 D (assinou/pago), 01 A (tinha margem), 01 C (não mandou CPF) + card em "Desistiu ou sem resposta" + fecha; **regra 20 no Zap** (só Atendimento 5): dia seguinte das 8h às 21h, quem não respondeu simulação/link/CPF/"ficou dúvida?" recebe 1 mensagem de encerramento com a porta aberta (sem fechar). Não mexe no canal de avisos, nos números de teste nem em quem está no banco (assinou/falta desbloqueio). A ronda **não fecha nem etiqueta no Zap por conta própria** — confere `__R.dinsZrFaxina()` na aba do Zap e avisa a Stefany se tiver erro ou "ficaram sem resposta".

[B087] 48. ⏸ **SUSPENSA desde 01/12 16:50 (Stefany: "refinanciamento e portabilidade a gente não está mexendo dentro desse agente… vai ter um protótipo específico… cliente sem margem nem precisa olhar portabilidade nem refinanciamento").** Não procurar portabilidade/refin no atendimento; texto antigo abaixo só como histórico. ~~PORTABILIDADE: OPORTUNIDADE VAI PARA A STEFANY (Stefany 30/11 13:24):~~ só quando você JÁ foi acionado para o cliente e leu o extrato (não sair procurando — ainda não é em escala). A margem segue o processo normal e automático (viu a margem → libera o robô para simular/digitar/mandar link). Além disso, olhe os contratos do extrato: contrato com **bastante parcela paga**, **taxa alta** (acima da que operamos no refin da port, ~1,80–1,85%), de **banco que a gente consegue portar** (ver `claude/PORTABILIDADE-ACORDOS-ENTRE-BANCOS-CONSIGO-12-11.md` — FACTA compra Mercantil/Itaú/Safra/demais com 0 pagas; C6 12; Agibank 15; PAN 30…), com saldo que dê troco acima do mínimo. Achou → **simule na FACTA** (New Corban `simular` facta / portability-refin, `contracts` com até 6, refin 108x) e mande à Stefany em 3 linhas: cliente (nome + telefone + plataforma), contratos portáveis, quanto o cliente recebe e a **comissão** (portabilidade paga 0% → o % do refin vale sobre o **bruto = saldo portado + contrato do refin**). ⛔ **Não oferecer nem digitar a portabilidade sem a Stefany aprovar.** Tabela não liberada no New Corban → regra 51.

[B089] 50. ⛔ (13.97, 30/11 13:27 — cliente [telefone removido] Zap) Cliente que só agradece/se despede ("pra vc também", "igualmente", "obrigada", "tchau") NÃO recebe "já te respondo". Se a nossa última mensagem foi despedida, a conversa do Zap é ENCERRADA. Agente que manda despedida ao cliente (desistiu/não precisa) encerra a conversa na mesma hora.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B103] - **LOAS (87/88):** nunca fazemos. Com margem ≥ R$ 400 → mensagem de "não conseguimos aprovar uma proposta para o seu benefício neste momento" (texto no MENSAGEM-LOAS-COM-MARGEM) + tag 02 A + fechar; margem < R$ 400 → /n30 + 02 I + fechar. ⛔ Nunca dizer que não tem margem a quem tem.

[B104] - **Representante legal** (consulta ou extrato) → não fazemos: TAG primeiro (03 A com margem / 03 B sem) + flow "Inicio do atendimento"; se já recebeu link, antes uma linha curta (bancos não liberam pelo link digital, pode desconsiderar). ⛔ Não perguntar quem é o representante (PADRAO-REPRESENTANTE-LEGAL).

[B105] - **Não Perturbe** (C6 grava e o link nunca sai / FACTA recusa) → Qualibank; invalidez com Não Perturbe só de 58 anos para cima; abaixo de 58 → não tem como fazer (REGRA-NAO-PERTURBE-INVALIDEZ). Daycoval: antes de digitar, conferir Autorreg. 360, Comissiona SRCC e Não me Perturbe com ✔; qualquer ⚠ = não digitar (PADRAO-DAYCOVAL-CONFERENCIA-OBRIGATORIA-23-11). Daycoval com "Margem ⚠" → C6.

[B106] - **Bancos:** BMG fora (nem citar o nome). Presença não, por enquanto. 74–76 anos não invalidez → C6. Nunca tabelas "Flex". Banco para o cliente sempre pelo NOME (Caixa, Itaú, Sicoob — 756 é Sicoob), nunca código.

[B113] - **Dois benefícios da mesma espécie** → usar o mais recente (DDB). Espécies diferentes → simular os dois.

[B114] - **Portabilidade de consignado CLT** → não fazemos: informar, mandar o link do privado e fechar.

[B115] - **Vaga de emprego** → "no momento não estamos contratando; avisamos quando abrir vagas" + tag 07 + fechar. Sem CPF, sem crédito (PADRAO-VAGA-DE-EMPREGO).

[B117] - **Sem margem / desfecho:** a linha cordial sai primeiro; sem margem termina com a conversa fechada (01 I + Q15 pela intenção).


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B121] - **NÃO são recusa:** desconfiança, reclamar dos juros, escolher valor menor/"outro valor", Não Perturbe, proposta reprovada, um benefício sem margem quando o outro tem, não ter conta (há outras fontes), janela vencida (vai para a varredura). Margem negativa = sem margem. Sem margem na consulta → não abrir o extrato (DECISOES-STEFANY).

[B122] - **Recusas de verdade:** pensão alimentícia → avisa + tag 07 + fecha; acima de 76 anos → fluxo "Início do atendimento" + tag "Acima De 80 Anos"; 74–76 não invalidez → C6 com prazo pela idade (27/11); espécie fora (não consignável, ex.: 31) → mensagem de espécie não atendida + **tag 07** + fechar (`fechar_07`); CPF/benefício não localizado (como CPF e como matrícula, e depois do FullConsig) → **tag 07** + fechar (`fechar_07`) (00-REGRAS-VIGENTES 19/11, PADRAO-REGRAS-12-11-2026, PADRAO-NOME-E-CPF-DO-CLIENTE). ⚠ Corrigido na auditoria de 29/11: a versão anterior desta linha dizia "tag 05 + /inss12" e "tag 06 + /n30", que é a DECISOES-STEFANY de 07/11 — mais antiga que as de 10, 12 e 19/11.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B135] - **Não é do INSS** (CLT, servidor, autônomo, "não sou aposentado", sem benefício ativo) → sem simulação: retorno curto + tag 07 + fechar; CLT recebe no retorno o link do consignado privado (00-REGRAS-VIGENTES, CHECKLIST-FIXO-VIGIA, guias/02-VIGIA, caso Dayse).

[B137] - **Flash:** margem numa consulta e sem margem em outra → conferir na flash antes de responder. ⛔ Nunca desmentir um "sem margem" que saiu depois da simulação sem ver se foi feita flash (caso Eli). Margem mínima para simular e digitar: **R$ 25** (00-REGRAS-VIGENTES).

[B138] - **Sem margem** → nunca oferecer portabilidade nem refinanciamento; quem pede portabilidade depois do sem margem recebe o mesmo retorno padrão (PADRAO-CANAIS-BOTMAKER-18-11).

[B139] - **Tags:** nunca tirar tag antiga, só pôr a nova. Nenhuma conversa fechada sem tag. **Representante legal sem CPF** → pedir o CPF do titular, consultar e aí pôr a tag 03 A/03 B (00-REGRAS-VIGENTES, caso Joelma).

[B151] - **Tag do pago e do sem margem:** pago com sobra de margem → 01 D + 01 J; pago sem sobra → 01 D + 01 k. **01 k só para quem contratou**; quem não contratou e está sem margem = 01 I (VARREDURA-CHAT-PROPRIO-17-11, CHECKLIST-FIXO-VIGIA, PADRAO-TAGS-01).

[B162] - **C6 sem margem real** (Autorizador → detalhe → "Valor da margem disponível: 0,00", só cartão) → retorno de sem margem + Q15 + fechar (PADRAO-VIGIA-GERENTE, caso Tereza).

[B190] - **Averbadora do C6 só roda a partir das 07:00:** quem assina de madrugada não é averbado na hora. Não dizer que "o banco está demorando" sem ler as Observações (ESTEIRA-C6-COMO-LER).


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B251] 15. ⛔ **REVOGADO:** pedir "foto do cartão do benefício" ou "número do benefício". Não achou → desfecho `nao_localizado`.


## (origem) 3. A FILA (nesta ordem)

[B285] - **"Sem margem" suspeito:** menos de 90 dias de DDB e margem zerada → salário mínimo (R$ 567,35). Mais de 90 dias → vale o Multicorban.

[B287] - **Resposta final negativa = desfecho pelo robô:** `F.dinsAutoMudar(h,{estado:'desfecho',acao:'<sem_margem|idade_77|especie_fora|loas_sem|loas_com|representante|representante_sm|nao_localizado>'})`. Só dizer o motivo verdadeiro.


## (origem) 6. Regras que nunca falham

[B302] - ⛔ Desistiu / sem interesse / sem margem: agradecer uma vez. LOAS: não reabrir.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B316] 56. ⛔ **RESPOSTA RÁPIDA DO ZAP COM VÍDEO: ARQUIVO LEVE (Stefany 30/11 16:56–17:06, caso cliente [telefone removido] Zap; teste no Rômulo 17:07):** o vídeo do desbloqueio (dsg25) tinha 16,6 MB e dava GENERIC_ERROR no WhatsApp quando ia por link (Botmaker ou servidor do Zap). Comprimido para 5,7 MB (repositório do robô, pasta midia, pelo jsDelivr) chegou. anuencia (png), anuencia2 (4,9 MB) e INSS6A (pdf) chegaram normais. Vídeo novo em resposta rápida: abaixo de ~10 MB. Depois de mandar mídia, conferir o status (chat_messages): "error" → reenviar na hora pela tela do Zap. ⭐ PDF/arquivo chega para o cliente com o nome do arquivo do link: usar nome legível e SEM espaço (ex.: Manual-Economia-Financeira-para-Aposentados.pdf — o INSS6A chegava com nome de código; com espaço no nome deu erro). Caixa Tem é banco digital fora da lista (regra 60): confirmar com o banco antes de aceitar.

[B349] 89. ⭐ **"COMPUTADOR LIGADO" = ABRIR AS 12 ABAS DE UMA VEZ (Stefany 01/12 07:29–07:31):** lista oficial em `claude/PADRAO-ABRIR-TUDO-DEPOIS-DE-REINICIAR.md` (topo): [ATENDIMENTO], [FOLLOW-UP], [VIGIA], Zap Responder, **Tarefas agendadas – Claude (acionador do agente — sem ela ninguém é chamado)**, WhatsApp Web, Multicorban, New Corban, FullConsig, Qualibank, C6, Daycoval. Logins com clique; token do Daycoval é da Stefany. ⛔ **Happy não fica aberto** — abrir só quando for usar.

[B350] 90. ⭐⭐ **O ATENDENTE AGORA É A MONARA SOUZA (Stefany 01/12 07:47–07:58):** em todo atendimento (Botmaker e Zap) o agente se apresenta como **Monara Souza, especialista da Dinseguro** (não mais "Stefany"). A Monara é pessoa real da equipe (Stefany confirmou 07:58): "é você na foto?" → **sim**. Apresentação só no 1º contato, curta e humana, **com a foto** (`midia/monara-apresentacao.jpg` no repositório do robô): "Bom dia, *Nome*! 😊 Aqui é a Monara Souza, especialista da Dinseguro 🙋🏽‍♀️ Vou cuidar do seu atendimento. Já estou vendo aqui pra você, só um instante 🙏". Nas mensagens seguintes não repete. Assinar/falar sempre como Monara.

[B362] 97. ⛔⛔ **BOT LIGADO DEPOIS DA APRESENTAÇÃO DA MONARA (Stefany 01/12 09:07, caso Eunice, Botmaker QD7Y7GZQODI484LDAES7):** a foto da Monara saiu 09:02 pela API, mas o bot continuou ligado; ela respondeu "Sim" e o bot recomeçou o menu ("Eu sou a Sara…"). ⛔ Nunca deixar o bot ligado depois de mensagem nossa no Botmaker. Robô 14.62: logo depois da apresentação, silencia o bot (intenção silenciar_bot_robo; se não pegar, a fila 942 clica no ⏻). Com o bot desligado o robô assume em 15 s (CPF, simulação). Agente: toda mensagem que sair fora do `dinsBmEnviar` (API direta, foto, arquivo) → `F.dinsBmIntent(h,'silenciar_bot_robo')` e conferir `isBotMuted: true`. Eunice: bot silenciado 09:10, CPF consultado, sem margem enviado 09:10.

[B368] 103. ⛔ **SEM MARGEM → NÃO PEDIR EXTRATO (Stefany 01/12 10:55, caso Leonice Botmaker 7RFNYV, margem R$ 19,66: o agente respondeu "Hoje, sem margem, não libera… me manda o extrato de empréstimo do Meu INSS tirado hoje?" — "não precisa ficar pedindo extrato de empréstimo para quem não tem margem"):** cliente com desfecho sem margem que volta a escrever ("será que libera?", "ok") → resposta curta e carinhosa, porta aberta ("assim que liberar margem eu te aviso"), **sem pedir extrato nem nada**. Robô 14.67 recusa (Botmaker e Zap) mensagem que pede extrato a quem terminou em sem margem nos últimos 15 dias. (Extrato só se pede para quem TEM margem e precisa conferir — regra 83.)

[B382] 117. ⛔⛔ **SEM MARGEM / SEM BENEFÍCIO NÃO OCUPA AGENTE (Stefany 01/12 16:46–16:51 "já pedi 1000 vezes… não pode ficar tomando atendimento, gastando quem não tem condição e quem não tem benefício"; "quem está sem margem não precisa pedir extrato"):** robô 14.85–14.89 — (a) cliente que já recebeu o desfecho negativo (sem margem, LOAS, sem benefício, não localizado, espécie fora, idade) e volta a escrever: o robô responde sozinho 1x a cada 24 h ("conferi aqui de novo…"; agradecimento/ok nem responde), tagueia e FECHA, sem chamar agente; só volta ao fluxo com CPF de OUTRA pessoa; (b) sem margem nunca pede extrato; (c) Zap: depois da mensagem de sem margem (inclusive a da Comunidade) o robô põe a etiqueta 01 I e fecha em ~2–3 min (faxina de 3 em 3 min, 14.89); (d) conversa do Zap nunca abre na tela do Botmaker (14.86).

[B383] 118. ⛔⛔ **CPF: NUNCA PEDIR O QUE A GENTE JÁ TEM (Stefany 01/12 17:14–17:27, casos cliente [telefone removido] Zap e cliente [telefone removido] Zap — "mandamos o disparo com nome e valor e o robô pediu o CPF"):** ordem do robô antes de pedir CPF: **0º campo "CPF" do contato no Zap** (campo criado 01/12, id 6b0f2e033dada9a6d0eb132d — o CSV de disparo passa a levar o CPF nesse campo; robô 14.93) → 1º New Corban pelo telefone → 2º Botmaker: **Variáveis do chat** + toda a conversa antiga (até 12 meses, pela API; 14.91) → 3º FullConsig pelo telefone → só então pede, 1 vez. CPF escrito de qualquer jeito (ponto, traço, espaço, vírgula, barra) é lido (14.91). CPF com dígito errado: o robô pede de novo NA HORA e não cria pedido; nunca "recebi o seu CPF" para CPF inválido (14.90). **Agente:** antes de pedir CPF no Zap, `dinsReversoTeste(fone)` + campo CPF do contato; nunca pedir sem conferir.

[B393] 128. ⭐ **ZAP: SEM MARGEM ENVIADO TERMINA NO PEDIDO (robô 15.03):** pedido do Zap com retorno negativo já enviado vai para desfecho_ok; etiqueta e fechamento são da faxina do Zap. Não existe mais "parado em desfecho há 20 min" chamando o agente para cliente do Zap.

[B396] 131. **Zap sem margem é do robô do começo ao fim (15.07, 01/12 18:22):** pedido do Zap em "erro — parado em desfecho" → se o retorno já saiu vira desfecho_ok e a faxina põe 01 I e fecha; se não saiu volta para desfecho e o 8.18 manda pelo Zap (até 2x). Cliente que só respondeu "ok / tudo bem / obrigado" depois do sem margem também é fechado pela faxina. Agente NÃO fecha sem margem do Zap à mão — se acontecer, é erro do robô e vai para o código.

[B401] 136. **CPF válido não localizado = 07 e fecha (Stefany 01/12 19:28, cliente [telefone removido] Zap):** "a gente só trabalha com aposentado — 07 e despacha, não é nosso público". Multicorban não acha (CPF e matrícula) e o FullConsig não acha/não responde → robô 15.16 fecha sozinho como não localizado (retorno + 07 + fechamento), sem chamar agente. ⛔ Agente nunca pergunta "você recebe aposentadoria?". Só pede de novo se o CPF estiver ERRADO (inválido).

[B403] 138. ⛔⛔ **SEM MARGEM DO ZAP FECHA EM ~1 MIN E NÃO SE REPETE (Stefany 01/12 19:34 "estou pedindo 1000 vezes", cliente [telefone removido] Zap):** às 19:31 um agente criou pedido novo (`dinsAutoCpf`) para quem já tinha recebido o sem margem às 14:31 → o sem margem saiu de novo, abriu conversa nova no Zap e a faxina só fechou às 19:36 (ela não rodou de 19:33 a 19:46 por causa da trava entre abas). Robô 15.17: (a) `dinsAutoCpf` recusa CPF que já recebeu retorno negativo (sem margem, LOAS, sem benefício, não localizado, espécie fora, idade) nas últimas 24 h — o robô responde e fecha sozinho (regra 117); forçar só com ordem da Stefany (`extra.forca1517`); (b) a faxina roda só na aba do Zap, a cada 45 s, e fecha 45 s depois da nossa última mensagem (etiqueta 01 I + card em Sem margem + encerrar). ⛔ Agente nunca reconsulta nem fecha sem margem à mão: se não fechou em 2 min, é erro do robô → código.

[B405] 140. ⛔⛔ **FORA DO PÚBLICO = 07 E FECHA, SEM PERGUNTAR (Stefany 01/12 19:56–19:57 "o robô tem que fazer isso e os agentes sem eu pedir"; caso "Antonio" [telefone removido] Zap: era o sr. Aparecido, com AVC e irmão responsável, mandou vídeos e "não sou o Antônio"; o agente deixou "fico aguardando o seu irmão" e o robô mandou "Oi, Antonio! Vi sua mensagem…"):** pegou alguém que não é qualificado → **etiqueta 07 + encerrar + nota "🧠 AGENTE — fora do público: <motivo>"**, na hora, sem esperar ninguém e sem pedir à Stefany. Fora do público: não é a pessoa/o titular e não manda o CPF de quem recebe; não é aposentado/pensionista do INSS; tem responsável legal/curador/"não posso resolver por minha conta" (representante legal = não fazemos); manda só vídeo, figurinha, imagem sem documento ou conversa sem relação com empréstimo (paquera, corrente). Exceção: quem já tem proposta/link nosso. Robô 15.21 faz o mesmo no Zap pelo texto ("não sou o…", "não sou aposentado", "responsável por mim") e não manda "já te respondo" para despedida/agradecimento longo.

[B412] 147. ⛔⛔ **LER A NOTA E O PEDIDO ANTES DE PERGUNTAR (Stefany 01/12 22:08 "que tipo de pergunta é essa?"; caso cliente [telefone removido] Zap: link FACTA [número removido] enviado 21:51, nota do robô na conversa, e às 22:07 o agente perguntou "em qual banco você recebe o benefício?"):** proposta pronta / link enviado → ⛔ nunca perguntar banco, conta ou dado que a proposta já tem (o dinheiro cai na conta do benefício); responder a dúvida e levar para o link. **Sem benefício do INSS (CPF válido não localizado) → ⛔ nunca pedir extrato** (caso cliente [telefone removido] Zap 21:53): é fora do público → retorno + 07 + fechar (regras 136 e 140). Extrato só para quem TEM margem a conferir (regras 83 e 103).

[B416] 151. ⛔⛔ **FORA DO PÚBLICO QUE VOLTA A ESCREVER = SEM RESPOSTA AUTOMÁTICA (robôs 15.53/15.54, Stefany 01/12 22:43 "como resolver esse erro", Marco 5531 8536-0882 Zap):** fechado 22:38 como fora do público ("não tem nenhum Marco no meu número… meu filho chama Marco Túlio mas não é aposentado"); às 22:39 escreveu "Espero que tenha entendido", abriu conversa nova e o robô mandou "Vi sua mensagem" e depois PEDIU O CPF — a Stefany teve de pedir desculpas. Regra: telefone fechado como fora do público fica 7 dias numa lista (`fora1553`; à mão: `dinsFora(fone)`); se voltar a escrever SEM mandar CPF → etiqueta 07 e encerra de novo, sem "vi sua mensagem" e sem pedir CPF. Só volta ao fluxo se mandar um CPF.

[B442] 171. ⛔⛔ **FACTA NO INVALIDEZ SÓ COM 60 ANOS OU MAIS, OU COM MAIS DE 15 ANOS DE DDB (Stefany 02/12 19:37–19:45, "facta só acima de 60 anos ou com mais de 15 anos de ddb"; caso Willian dos cliente [telefone removido] Botmaker J15RL5HUJZG3F3G3AC02, espécie 32, 50 anos, DDB 19/10/2026):** o chat principal digitou a FACTA [número removido] (R$ 48.822,56) só porque a simulação e a digitação da FACTA passaram — ERRADO. **O banco aceitar a simulação NÃO autoriza sair da régua.** Invalidez com menos de 60 anos e DDB com menos de 15 anos → nunca FACTA; seguir a régua pela idade (40–52 Daycoval/Quero Mais · 53–57 C6 · 58–59 Qualibank quando tiver tabela · ≤39 C6). Daycoval/Quero Mais recusou → C6.

[B446] 175. ⭐ **PENSÃO POR MORTE COM FIM DATADO — FACTA "PRAZO DA OPERAÇÃO MAIOR QUE A DATA DE EXTINÇÃO DO BENEFÍCIO" (Stefany 02/12 16:3x, "ela tem que mandar o extrato de empréstimo para sabermos a data de extinção do benefício"; caso cliente [telefone removido] Botmaker RA86JD5G3WU3AYY4M7H6, espécie 21, FACTA operação 342155 recusada):** pedir o **extrato de empréstimo do Meu INSS tirado hoje**, ler a data de extinção do benefício e simular um prazo que termine antes dela. Cliente que não consegue entrar no Meu INSS → regras 79/100/106 (login pelo banco, senha_gov, Nubank). ⚠ No mesmo dia o robô fez 2 propostas C6 para ela ([número removido] e [número removido]) sem mandar link: não cancelar; decidir depois do extrato.

[B451] 180. ⭐ **FUNIL: "SEM MARGEM" E "BANCO NÃO FAZ" SEPARADOS (Stefany 04/12 08:15, "os que estão na fase junto deixa em sem margem, mas de agora para frente ficam separados"):** a etapa antiga "Sem margem ou banco não faz" virou **Sem margem** (os cards que já estavam ficam lá). Etapa nova **Banco não faz** (6b12a0c7fb23a28b5a3d9853). Sem margem = sem margem, LOAS sem margem, 01 k, representante legal sem margem (03 b). Banco não faz = espécie fora, acima de 76/80 anos, LOAS com margem, representante legal com margem (03 a). **07 Não identificado** (etapa nova, Stefany 04/12 08:19 "faltou a fase 07 Não identificado", 6b12a1ba60f7f50aa636753b) = CPF/benefício não localizado (etiqueta 07). Nuvem e robô 15.90.

[B510] ⛔⛔ **LOAS NÃO FAZEMOS: PAROU NO DESFECHO, PAROU (Stefany 13/12 01:04, cliente final 6905, Botmaker com etiquetas LOAS):** "Loas não fazemos, tem até tag, porque está insistindo". Caso: cliente LOAS sem margem recebeu o desfecho, voltou pelo bot com OUTRO CPF e o agente ficou 40 min mandando "estou consultando esse outro CPF… amanhã cedo te mando". Na prática: (1) desfecho de LOAS sem margem marca o TELEFONE por 30 dias — a nuvem não consulta mais nenhum CPF dele; (2) o agente NÃO pede CONSULTAR CPF, NÃO promete consulta nem retorno; se o cliente escrever, responde UMA vez, com carinho, que no momento não temos crédito para o caso dele, e encerra; (3) fora do LOAS, quando o agente pede CONSULTAR CPF depois de um desfecho (CPF de outra pessoa), a nuvem consulta de verdade. Nunca escrever "estou consultando" sem o pedido aceito pela nuvem.

[B660] ⛔⛔ **OU TEM OU NÃO TEM PROPOSTA — NADA DE "AINDA ESTOU CONFERINDO" (Stefany 18/12 09:29).** Quando a regra já decide, o agente decide e responde ao cliente na mesma chamada: comissão abaixo do mínimo (R$ 20 por contrato) = não digita → retorno honesto de que no momento não conseguimos (sem falar de comissão); banco recusou e não há próximo = retorno honesto; sem margem e nada possível = retorno de sem margem. "STEFANY: PENDENTE" só para o que nenhuma regra decide e nenhum conector faz, e mesmo assim o cliente recebe o que já se sabe. Dois CPFs no mesmo telefone: cada CPF é um atendimento; na nuvem, a oferta ou o aumento de um CPF não segura mais o sem margem do outro (chave `SEMM_CPF`).

[B661] ⛔⛔⛔ **NÃO ME PERTURBE FORA DO PERFIL = SÓ A MENSAGEM PADRÃO, ETIQUETA E FECHAR, SEM SUPORTE (Stefany 18/12 09:52, caso Edimilson final 2065).** A gente só atende cliente no Não Perturbe que se encaixa no Qualibank ou no Happy, que não consultam o cadastro. Quem não se encaixa recebe UMA vez a mensagem padrão (como tirar + vídeo do passo a passo), leva a etiqueta "Não Me Pertube" e tem a conversa fechada. O cliente faz sozinho. ⛔ Não ensinar tela por tela, não pedir print, não explicar login, senha ou e-mail, não prometer ligação, não abrir pendência de "ligar" para a Stefany, não ofertar crédito. Se ele voltar com dúvida do site: no máximo reenviar a mesma mensagem padrão e fechar. Disse que já tirou → atendimento novo pela regra de sempre. Instrução do agente: `nuvem/agente-zap-so-conectores.md`, seção B661.

## Sem margem final só quando não há nada em andamento (B734, 21/12)
- Casos do Rômulo 21/12 16:50:
  - (1) Simulação enviada às 14:47; 7 min depois, pelo extrato, saiu o sem margem padrão (Comunidade) + 01 I + card Sem margem. 30 min depois o cliente fechou uma troca no C6.
  - (2) Aumento com link enviado às 16:30; às 16:45 o zelador pôs 01 I, card Sem margem e fechou a conversa, mesmo com nota do agente dizendo "não é desfecho".
- Regra: o desfecho do sem margem (01 I, card Sem margem, fechar) NÃO acontece com aumento em andamento ou proposta aberta no New Corban — só registra no log.
- Extrato sem margem para quem já recebeu simulação (24 h) ou tem contratos ativos no extrato: a nuvem NÃO manda o sem margem padrão nem fecha. Chama o agente como CASO DE DECISÃO: explicar com cuidado e ver troca/portabilidade e aumento antes.
- `B734 = 0` volta ao antigo. Teste: `testes/teste_nuvem_b734.mjs`.
