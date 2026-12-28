# REGRAS POR SITUAÇÃO — RETORNO COMBINADO, HORÁRIO, NÃO MEXER, DESISTIU

> **Quando ler:** Combinou outro dia/hora, cliente desistiu ou pediu para parar, espera do cliente.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 18 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B058] 20. ⭐ **Encerramento sem resposta (Stefany 28/11 18:10):** CPF pedido e não veio, simulação sem resposta, "ficou dúvida?" sem resposta → **NÃO encerrar no mesmo dia**. No **dia seguinte, a partir das 8h**, uma mensagem avisando que encerrou mas **deixando a porta aberta**, e **NÃO fechar a conversa** (só a tag, ex.: 01 C). O robô 13.22 faz sozinho no Botmaker. Janela de 24 h vencida → varredura.

[B077] 38. ⛔ **PROMETEU CONFERIR, CONFERE (29/11 13:08, caso Tatiana "Fiz": o agente disse "vou conferir e já te aviso" e marcou esperaCli — ninguém ia conferir):** cliente diz que assinou/fez → conferir no banco NA MESMA RONDA (C6 Autorizador, FACTA andamento, New Corban) — ⭐ **o Autorizador do C6 pode ser acessado SEMPRE que precisar** (Stefany 29/11 13:16 "já falei isso"): deslogado → clique REAL em Entrar (dados salvos), Esteira → Aprovação/Consulta → Nr. Proposta → Pesquisar; o New Corban atrasa dias, o C6 mostra na hora e responder com o status real. O robô 13.57 transforma "vou conferir/já te aviso" num retorno em 5 min e chama o agente de volta; nunca `F.dinsEsperaCliente` depois de prometer conferir.

[B078] 39. ⛔ **COMBINOU COM O CLIENTE, O ROBÔ NÃO ATROPELA (29/11 14:45, caso cliente [telefone removido] Zap: combinou R$ 10 mil para amanhã à tarde e às 13:37 o robô mandou de novo a simulação de R$ 43 mil):** o robô 13.61 não manda simulação, toque de simulação nem digita sozinho quando o agente conversou com o cliente 10 min+ depois de o pedido ser criado, ou quando tem retorno combinado. Cliente pediu outro valor → `F.dinsAutoMudar(h,{valorPedidoCli:<valor>})`; combinou outro dia → `F.dinsRetorno(h,'<data>','<motivo>')`. Para o robô seguir com um pedido novo, crie o pedido (`dinsAutoCpf`) DEPOIS de conversar.

[B083] 44. ⭐ **ECONOMIA DE TOKEN (Stefany 30/11 11:21: "em poucos minutos consumiu 2% do limite semanal"):** das 11:08 às 11:21 o agente foi acionado 22 vezes e 15 (68%) saíram sem fazer nada ("ocupado"/"vazio"). A nuvem (versão cb1c2cbb) agora aciona **no máximo 1 agente a cada 2,5 min**; esse agente atende TODOS que esperam. Agente chamado e sem trabalho: sai em poucos passos, sem ler documento.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B109] - **Combinar horário:** sempre DUAS sugestões (mesmo dia: +2 h e +3 h; outro dia: 10h ou 11h) e registrar com `F.dinsRetorno` (PADRAO-AGENDAR-HORARIO-DUAS-OPCOES-22-11).


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B168] - **Horário combinado** (quando ele insistir de novo em deixar para depois): firmar o horário ("deixo o seu link ativo até lá e te chamo nessa hora"), registrar o retorno, não mandar /132 por cima do combinado e não deixar o link cair antes da hora (PADRAO-LEVAR-A-ASSINATURA-E-HORARIO-COMBINADO).

[B184] - **Pediu para cancelar** ("3 - Cancelar" no /132) → **/n13**, nunca texto livre dizendo que vamos cancelar; "2 - Não desejo" → linha cordial + /n13. Proposta não assinada cancela sozinha (regra 19 acima) (PADRAO-REGRAS-10-11-2026).


## (origem) ⭐⭐⭐ CLIENTE NUNCA SEM RESPOSTA + JEITO HUMANO — 27/11 22:10 (Stefany) — ver PADRAO-NUNCA-DEIXAR-SEM-RESPOSTA-E-ATENDIMENTO-HUMANO-13-03-27-11

[B225] - Sempre dar retorno do que está acontecendo; nunca deixar no silêncio. Não sabe agora → "recebi, já te respondo" e resolve.


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B255] 19. **Desistiu e pediu cancelamento:** não insistir; proposta não assinada cancela sozinha, sem desconto; se mudar de ideia a gente reativa.


## (origem) 2. Entrada e saída

[B274] 3. Javascript com vários `await`: `(async()=>{… window.__o=…})()`, devolver 'ok' e ler `window.__o` depois (limite 45 s). Tirar URLs do texto devolvido. Horários da API em UTC (−3 h).


## (origem) 6. Regras que nunca falham

[B302] - ⛔ Desistiu / sem interesse / sem margem: agradecer uma vez. LOAS: não reabrir.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B327] 67. ⛔ **PROPOSTA FEITA À MÃO → ATUALIZA O PEDIDO DO ROBÔ NA HORA (30/11 18:10, caso cliente [telefone removido] Zap: o chat principal fez as propostas FACTA à mão, deixou o pedido do robô no C6 antigo e marcado "não mexer" — ela mandou o extrato e perguntou "falta alguma coisa?" e ninguém respondeu):** quem digitar/trocar proposta à mão grava no pedido do robô na mesma hora: `F.dinsAutoMudar(h,{estado:'feito',banco,bancoStefany,proposta,link,liberado,parcela,prazo:'108',erro:''})` (estado 'feito', não 'link_enviado' — senão a 7.01 transforma em erro) e tira o "não mexer" (`F.dinsNaoMexer(h,false)`) assim que o problema que motivou acabar. Conferir com `F.dinsFaseLink1323(link,h)` que o robô enxerga a fase certa.

[B348] 88. ⛔⛔ **"ESPERANDO O CLIENTE" SÓ SE A ÚLTIMA MENSAGEM É NOSSA (robô 14.55, Stefany 30/11 23:11, caso Isabel Botmaker 5I5XQA4O51GMOBUV3TF7: escreveu "Boa tarde" às 15:46 e as rondas de 22:25, 22:57 e 23:02 marcaram `esperaCli` sem responder — 7 h sem resposta, e o robô seguiu chamando às 23:03/23:08/23:10):** chamado do robô = **responder o cliente**. `F.dinsEsperaCliente(h)`/`esperaCli` é só DEPOIS de mandar a nossa mensagem. Agora o robô confere: se a última mensagem da conversa é do cliente, desfaz o `esperaCli` na hora, anota "14.55: esperaCli recusado" e continua chamando (testado 23:20 na Isabel).

[B376] 111. **"NÃO MEXER" NÃO BARRA O PÓS-VENDA (Stefany 01/12 12:35 "corrija o sistema no atendimento do Fernando"; caso cliente [telefone removido] Zap: respondeu "1" (recebi) às 12:21, o agente respondeu "Que alegria…" e parou, e a /W40 do robô foi barrada por um "não mexer" que estava na conversa):** robô 14.74 — cliente PAGO que confirmou o recebimento recebe o pós-venda (/W40, /102, /103) mesmo com "não mexer". Fernando: "não mexer" tirado, /W40 saiu 12:36; /102 + /103 em 30 min ou quando ele responder.

[B404] 139. ⭐⭐ **COMBINOU COM O CLIENTE = FICA PROGRAMADO NO ROBÔ (Stefany 01/12 19:40, cliente [telefone removido] Zap, FACTA [número removido]: achou a taxa alta, disse que outra empresa oferece menos e combinou mandar amanhã a parcela; nada ficou programado e às 19:38 o robô gravou uma nota errada "LINK ENVIADO 19:01 — 40 min às 19:41"):** robô 15.18 — (a) mensagem do agente pelo `F.dinsZrEnviar` que combina **amanhã** ("combinado", "me manda", "te chamo"…) vira **retorno programado** (amanhã 10:00, ou a hora citada) + nota "🧠 AGENTE — combinado… PROGRAMADO: retorno …"; com retorno combinado o robô NÃO manda simulação nova (13.61), nem cobrança/toque do link (15.16/15.18), e na hora chama o agente; (b) a nota "LINK ENVIADO … PROGRAMADO" só sai para link NOVO na conversa (o toque que reenvia o mesmo link não gera nota). **Agente:** combinou outro horário/dia e mandou pelo conector → registrar à mão: `F.dinsRetorno(h,'<data ISO>','<motivo>')` + nota `chat_send` "note": "🧠 AGENTE HH:MM — combinado …; PROGRAMADO: …". Rogaciano: retorno 02/12 10:00 registrado e nota de correção gravada.


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B437] - "facta não tem limite de proposta igual c6; as que não assina cancela automática com o tempo e não atrapalha as outras."

[B439] - ⛔ REVOGADO (Stefany 22/12 12:53: "não tem limite de propostas mais e faz tudo no mesmo link para port e refin"; já valia na nuvem desde a B552 de 15/12) — o C6 NÃO tem mais limite de 2 propostas abertas por CPF. Não adiar troca, não mandar para outro banco e não cancelar por causa disso. Texto antigo, só histórico: C6 continua com limite (regra 53).


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B448] 177. ⛔ **ROBÔ 15.70 — RETORNO NEGATIVO BARRADO NÃO CONTA COMO ENVIADO (02/12):** sem margem/LOAS/espécie fora que o porteiro ou a trava de repetida (14.60, 14.80, 15.65) barrou e que NÃO está na conversa do Zap → o pedido vai para erro "15.70 … agente confere a conversa e manda". Agente: ler a conversa e mandar o retorno que faltou. Lição do dia: nunca dizer à Stefany que um cliente foi atendido sem ver a mensagem DENTRO da conversa ("melhor avisar do que fingir que está tudo ok").

[B459] 188. ⛔⛔ **"NÃO CONSIGO AGORA" COM O LINK NA MÃO = RESPOSTA NA HORA + HORÁRIO MARCADO (Stefany 04/12 20:52, caso Ronaldo, Botmaker, FACTA 125042016: escreveu "Ok estou em trânsito não consigo fazer agora" às 17:40, ficou 3 h sem resposta e às 20:51 só recebeu o aviso "sua proposta será cancelada"):** cliente com link/proposta pronta que diz que agora não dá (trânsito, trabalho, "mais tarde", "depois eu faço", "tô sem tempo") → responder em minutos, nunca ficar calado. Texto padrão (1 mensagem, aplicar B120 + B109): "Tranquilo, {nome}, segurança primeiro! 🙏 Seu valor está garantido hoje e o link leva só uns 3 minutinhos: te chamo às {hora+2} ou às {hora+3}, qual fica melhor?" — depois das 19h as duas opções são 10h ou 11h do dia seguinte. Ele escolheu → registrar o retorno (Botmaker: `F.dinsRetorno(h,'<data hora>','<motivo>')`; Zap: nota `RETORNO COMBINADO <data hora>`), e na hora marcada mandar o link de novo com 1 linha. ⛔ O aviso automático "sua proposta será cancelada" NÃO substitui essa resposta e nunca vai sozinho para quem acabou de dizer que não consegue agora.
[B499] ⭐⭐ **"TE AVISO" DE ONTEM NÃO SEGURA O FOLLOW-UP DE HOJE; RETORNO MARCADO SAI NA HORA (Stefany 11/12 10:07 "por que ele não recebeu o follow-up da manhã"):** caso de 11/12 (Zap): ontem 20:18 a nossa última mensagem foi "Só te aviso com carinho que o valor de hoje… Te chamo amanhã às 10h ou às 11h, qual fica melhor?" e o cliente não respondeu. O "te aviso" fez o zelador achar que o agente ia voltar com resposta e ele não mandou o toque da manhã; e ninguém chamou o cliente às 10h. Agora: "vou ver / te aviso / aguarde" só segura o toque no mesmo dia; no dia seguinte vale a régua normal. Se a nossa última mensagem marcou "amanhã às X h", o toque espera até X h e sai nessa hora. Chave `ZEL_ONTEM_RE = 0` desliga. Ramo `fix-zel-1112`.

[B749] 00 T (TRAVA AUTOMAÇÃO) NÃO TRAVA QUEM VOLTOU (Rômulo 21/12 18:54): a etiqueta 00 T bloqueia mensagem automática para quem foi rejeitado/encerrado. Mas se o cliente voltou a falar nas últimas 24 h (ex.: clicou no disparo de Natal) e a nuvem fez simulação NOVA depois disso, o fluxo segue normal: follow-up, pedido de extrato, digitação aos 30 min e link. A etiqueta não é tirada (regra das tags). `B749 = 0` volta a travar.
[B928] **A 00 T VALE TAMBÉM NO FOLLOW-UP PELO WHATSAPP WEB (Stefany 25/12 11:50 "Resolva", em resposta a "o follow-up pelo WhatsApp Web deve respeitar a etiqueta 00 T, igual ao Zap?"; "Sim" às 13:49):** com a janela de 24 h fechada, o follow-up da manhã sai pelo WhatsApp Web (B828) e não olhava a 00 T: em 25/12, 5 dos 25 foram para contato com 00 T, um deles fechado de propósito. Agora contato com 00 T não recebe o toque por canal nenhum. Exceção igual à B749: voltou a falar e tem simulação NOVA depois disso. Na nuvem: no ar desde 25/12 13:54 (`B928_T = 0` desliga).

[B999] ⛔⛔ **CLIENTE PEDIU PARA CANCELAR PROPOSTA JÁ ASSINADA: NINGUÉM CANCELA E NÃO É TAREFA DA STEFANY (Stefany 26/12/2026 15:08 "Que loucura é essa de cancelar proposta assinada?" · 15:09 "Quem falou que temos que cancelar se o cliente não assinar?"):** a lista dela das 15:04 abria com "Cancelar no banco: o cliente pediu (13)", com prazo de 7 dias. Isso veio da B962 (26/12 09:32) e de uma linha posta na B952 em 25/12; não era regra dela. A regra dela é a de 28/11 (B102): proposta não se cancela; quem quer cancelar depois de aprovado fica com a pré-aprovação (carta de crédito), e ela cancela sozinha se ele não aprovar no Meu INSS. Sem assinatura, vence sozinha (B255, B184). FACTA ou Quali que não averba, o banco cancela sozinho (B590). A única que se cancela é a do C6, sem assinatura e com a conta errada (B503, B977).

⭐ **QUEM PEDIU CANCELAMENTO SEGUE RECEBENDO A CONTAGEM DOS 90 DIAS E O "CHEGOU O DIA" NORMALMENTE (Stefany 28/12/2026 08:14, à pergunta "Posso publicar na nuvem, uma de cada vez, com teste e chave de desligar: (1) quem pediu cancelamento não recebe a contagem nem o "chegou o dia" pelo WhatsApp Web; (2) a contagem dos 90 dias seguindo o arquivo; (3) as seis etiquetas de "já recebeu" com a trava contra mensagem repetida?": "Não, quem pediu cancelamento pode seguir recebendo normal. Porque às vezes a pessoa muda de ideia, isso aí não precisa mexer não. Os outros dois da contagem de 90 dias e as etiquetas com trava, beleza."):** a régua dos 5 dias úteis (B786) e o dia da liberação (D91/B716) **não** ganham trava de pedido de cancelamento. O pedido de cancelamento de proposta assinada continua sem cancelar nada e sem virar tarefa dela (B999). Não é defeito e ninguém "corrige": o chat da auditoria tinha anotado isso como defeito às 08:09 e tinha segurado à mão a régua de 1 cliente; a trava foi desfeita às 08:17, antes de a régua rodar. O que já existia e esta decisão não mexeu: a etiqueta 00 K no Zap (B773) e o pedido de parar escrito pelo próprio cliente (B1037). (A regra inteira está no arquivo 07, junto da B786.)
- **Agente:** etiqueta 00 K e tentar converter (B773: entender o motivo, gerar valor, sem pressão). Não converteu → dizer, em 1 mensagem curta, que a proposta fica como pré-aprovação e cancela sozinha se ele não aprovar no Meu INSS; agradecer uma vez e não insistir. **Nunca prometer cancelamento, protocolo, comprovante nem data; nunca dizer "pedido registrado" nem "estamos cobrando o banco"; não falar em 7 dias; não escrever `STEFANY: PENDENTE — cancelar…`.**
- **Vai para ela só o que já era dela (B952):** golpe, "não reconheço", Procon, reclamação séria, cliente que quer uma pessoa (`STEFANY: PENDENTE — LIGAR …`) e banco que já pagou (`STEFANY: PENDENTE URGENTE — LIGAR: o banco já pagou e o cliente quer devolver`).
- **Nuvem:** o pedido não entra na lista dela, não tem prazo e não vai para o agente nem para o engenheiro. A tarefa fica guardada; o automático segue calado para esse cliente; se o banco cancelar, a nuvem chama o agente para avisar ("CANCELAMENTO FEITO"). Desligar: `B999 = 0` (volta tudo como era). Contador `b999_fora`. Teste: `nuvem/teste_b999.mjs`.
