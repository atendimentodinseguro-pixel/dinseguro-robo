# REGRAS POR SITUAÇÃO — SIMULAÇÃO, VALOR, PRAZO E OBJEÇÕES

> **Quando ler:** Mandar simulação, cliente pede outro valor ou prazo, tem medo de golpe, quer adiar, compara com concorrente.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 62 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B022] - Responder direto, mensagem curta dentro das regras, inclusive sem modelo (pedido de CPF, valor acima da margem, dúvida simples, cliente que voltou) (21/11, 10/11 "o que está no roteiro, fazer direto").

[B023] - Pedir CPF, extrato, documento (CLT1), conta (bancos_aceitos); mandar simulação, link, /inss6+/inss6a, golpe_medo, desbloqueio (dsg25a+dsg25), anuência (anuencia+anuencia2), biometria (0/1/2biometria), videochamada do banco, data do aprovado (regras 27, 64, 79, 92).

[B024] - Cliente pediu outro valor com proposta não assinada → fazer a nova nesse valor (a antiga fica) (28/11). Ordem dela "telefone + banco + valor" autoriza todos os passos daquela digitação (24/11).

[B025] - Contorno de objeção, retenção, carta de crédito, "fechou com outro" → negociar (22/11, 23/11, 24/11).

[B033] - **Cancelar** só nas exceções: Daycoval não assinada com valor diferente (regra 42); C6 não assinadas que não valem mais, antes de mandar o link novo (regra 53, 23/11); conta provisória não assinada (24/11).

[B034] - Clicar "Gravar Proposta" no Happy (24/11). Simular refin no C6 pelo robô, sem gravar (regra 84).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 (Stefany) — valem acima do resto deste arquivo

[B043] 5. **Cliente que respondeu "1", "N 1", "opção 1" à nossa simulação ACEITOU aquele valor** → proposta naquele valor e link na hora. Não mandar a do máximo por cima (caso Rivadal).

[B044] 6. **Valor que o cliente pediu vale exato** (`valorVigia`). Bom senso de margem: quem ganha 1 salário mínimo e já fez proposta da margem toda não tem margem para outra (caso Consuelo).

[B048] 10. **Cliente com proposta NÃO assinada que pede outro valor** → fazer a nova no valor pedido sem perguntar à Stefany (autorizado 28/11 11:58): `F.dinsAutoMudar(h,{estado:'nova',bancoStefany:<banco>,banco:'',proposta:'',link:'',erro:'',ficha:null,tMc:0,chk936:Date.now(),valorVigia:<v>,valorBot:<v>,jaFezOk:1,aceite:true,aceitouSim:1,adotada887:0})`. A antiga fica, sem cancelar. Conferir 30 s depois que não voltou para a antiga.

[B049] 11. ⭐ **Cliente que escolheu/assinou um valor MENOR do que o benefício libera** (Stefany 28/11 12:41, caso Rivadal: assinou R$ 25.210,63 e o máximo é R$ 53.619,36): na próxima mensagem a ele, **confirmar com carinho se fica com o valor que fez ou se quer o máximo**, dizendo **os dois valores** (valor na conta e parcela de cada um), e terminar perguntando qual prefere. Nunca empurrar; é uma oportunidade que ele talvez não saiba que tem.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B062] 23. ⭐ **Nunca fez empréstimo = margem do salário mínimo (Stefany 28/11 21:47, caso Andre 55 [telefone removido]):** cliente **sem nenhum empréstimo no Multicorban e no FullConsig** e com margem menor que R$ 567,35 → o salário do Multicorban está errado: **considerar a MAIOR margem, a do salário mínimo 2026 (R$ 1.621 → parcela R$ 567,34, 108x)**. ⛔ **Não citar isso para o cliente.** Fora: LOAS, auxílio-acidente (94/36), representante, 2+ benefícios. O robô 13.31 faz sozinho na consulta; caso que passou → refazer com `valorVigia`/parcela 567,34.

[B066] 27. ⛔⛔ **CLIENTE PEDE MENOS PARCELAS / PRAZO MENOR (12x, 24x, 36x, 48x, 60x, 72x, 84x, "menos vezes") — Stefany 21/11 e 25/11, reforçado 29/11 10:25 (teste Tatiana: a ronda ofereceu 84/72/60x e depois aceitou 24x — ERRADO):** ⛔ **nunca oferecer, simular nem calcular prazo menor, e nunca perguntar "em quantas vezes".** Prazo = o máximo da idade (108x). Resposta padrão, nesta ordem: (1) linha curta — fazemos no prazo máximo porque garante o maior valor hoje, mas ele não fica preso: pode adiantar parcelas ou quitar antes com desconto dos juros (direito por lei); (2) **/inss6**; (3) **/inss6a**. Pelo robô: `F.dinsFilaVigia({hash, acao:'fase_msg', quem:'robo', permitido:true, forcar:true, linha:'<linha>', atalhos:['/inss6','/inss6a|1']})`. Não dizer "não dá". Detalhes: `claude/PADRAO-PRAZO-MENOR-CONVENCER-MAXIMO-21-11.md`.

[B074] 35. ⛔⛔ **RESPOSTA RÁPIDA NUNCA COMO TEXTO (Stefany 29/11 12:37, caso Tatiana: saiu "/golpe_medo" escrito — "não cometa mais esses erros"):** atalho (/golpe_medo, /inss6, /bn54n…) só sai pela **fila**: `F.dinsFilaVigia({hash, acao:'fase_msg', quem:'vigia', linha:'<1 linha>', atalhos:['/golpe_medo'], forcar:true, permitido:true})` — nunca em `dinsBmEnviar`, nunca no `texto`, nunca no Zap (no Zap não existe atalho: mande o conteúdo de verdade). O robô 13.52 recusa texto que é só um atalho. Depois de mandar, confira na conversa que saiu o CONTEÚDO (não o "/atalho"); se saiu escrito, avise a Stefany na hora (a aba fixa [VIGIA] pode estar com robô velho → ela aperta F5).

[B078] 39. ⛔ **COMBINOU COM O CLIENTE, O ROBÔ NÃO ATROPELA (29/11 14:45, caso cliente [telefone removido] Zap: combinou R$ 10 mil para amanhã à tarde e às 13:37 o robô mandou de novo a simulação de R$ 43 mil):** o robô 13.61 não manda simulação, toque de simulação nem digita sozinho quando o agente conversou com o cliente 10 min+ depois de o pedido ser criado, ou quando tem retorno combinado. Cliente pediu outro valor → `F.dinsAutoMudar(h,{valorPedidoCli:<valor>})`; combinou outro dia → `F.dinsRetorno(h,'<data>','<motivo>')`. Para o robô seguir com um pedido novo, crie o pedido (`dinsAutoCpf`) DEPOIS de conversar.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B094] - **Prazo menor / quitação / juros altos** → ⭐ **INSS6B (Stefany 05/12 08:28): as 3 mensagens com os números do cliente (tabela por prazo) + /inss6a — ver INSS6B-OBJECAO-JUROS.md; o /inss6 sai dessa situação** (regra 27 acima continua); nunca oferecer prazo menor (PADRAO-PRAZO-MENOR-CONVENCER-MAXIMO-21-11, PADRAO-QUITACAO-ANTECIPADA). **Invalidez abaixo de 60 anos: só 108x**; valor pequeno → tentar no mínimo R$ 5 mil, ideal R$ 10 mil+ (PADRAO-INVALIDEZ-60-108X-VALOR-MINIMO-25-11).

[B095] - **Pergunta da 1ª parcela (antes de assinar)** → duas simulações: 1ª parcela em janeiro e 1ª parcela em abril. ⛔ Nunca a palavra "carência". **Opção 2 escolhida = digitar COM carência** (PADRAO-SIMULACAO-DUAS-OPCOES-CARENCIA, PADRAO-CARENCIA-NUNCA-SEM-CARENCIA-23-11).

[B096] - **Aceite do bot** (clicou "1️⃣ R$ X") = aceite: digitar direto nessa parcela/prazo, sem simular de novo. **Banco liberou mais com a mesma parcela** → linha curta ("mantivemos a parcela e aumentamos o valor") + link como APROVADO (/bn54n), sem reconfirmar (PADRAO-ACEITE-DO-BOT-DIGITA-DIRETO-22-11).

[B097] - **Medo de golpe / onde fica o escritório** → **/golpe_medo** (tem o link do endereço; nunca inventar endereço) + fluxo **⚡ "Vídeo de avaliação"** (PADRAO-GOLPE-E-ESCRITORIO).
[B478] - ⭐ **CLIENTE PEDE O ENDEREÇO / ONDE FICA A EMPRESA / "É DE ONDE?" (Stefany 08/12 09:26: "pode padronizar para o agente enviar quando o cliente pedir o endereço, pode personalizar")** → mandar a mensagem padrão do endereço, com o nome oficial do cliente: "Claro, {nome}! 😊\n\n✅ *Empresa séria e confiável:* a Dinseguro tem *avaliações máximas no Google*, feitas por clientes reais que confiaram no nosso trabalho. No link abaixo você vê essas avaliações e o *endereço da nossa matriz*, em Belo Horizonte (MG):\n\n📍 https://g.co/kgs/xymmbjo\n\nAtendemos todo o Brasil de forma virtual, e você *não paga nada antecipado* em nenhum momento 🤝". O link (Google: avaliações + endereço da matriz) é a única fonte do endereço — nunca digitar endereço de cabeça. Pedido junto com medo de golpe → depois da mensagem, seguir o B097 (/golpe_medo + vídeo de avaliação). Uma vez por conversa; se pedir de novo, só o link.

[B098] - **Oferta de concorrente** ("parcela reduz depois", "cartão consignado aprovado") → alertar sem falar mal da empresa: portabilidade futura não está no contrato; cartão RMC/RCC está suspenso pelo INSS; aqui tudo está no contrato; terminar chamando para finalizar (PADRAO-OFERTA-FALSA-CONCORRENTE, PADRAO-CONCORRENTE-PARCELA-QUE-REDUZ-27-11). **Diz que fechou com outro** → perguntar quanto ofereceram e tentar melhorar (valor maior / 1ª parcela em abril) antes de desistir.

[B099] - **Cartão consignado pedido** → está suspenso pelo INSS; avisamos quando liberar. ⛔ Nunca RMC/RCC (PADRAO-CARTAO-RMC-RCC-25-11).

[B100] - **Quer valor acima da margem** → oferecer somar com familiar e empréstimo com veículo em garantia, se tiver carro.

[B101] - **Valor:** vale o que o cliente pediu (regra 6, 28/11) e oferecer o máximo dizendo os dois valores (regra 11). ⛔ As regras antigas "faixa de 10 a 20 mil" (23/11) e "sem resposta em 30 min manda o máximo" (24/11) foram SUBSTITUÍDAS pelas de 28/11.

[B107] - **Conta:** o valor cai na MESMA conta em que ele recebe o INSS. "Essa conta não é minha"/conta provisória → achar a conta (extrato > flash), mandar a ele e refazer no mesmo banco (PADRAO-CONTA-PROVISORIA-FLASH-24-11). Documento digital (CNH/RG do celular, print, PDF) é aceito; analisar a foto antes de anexar.


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B120] - **Cliente quer deixar para depois** ("amanhã", "mês que vem", "vou pensar", "depois do dia 16", "quando desbloquear", "90 dias") → nunca "combinado, te aguardo". Nesta ordem: acolher o motivo dele → urgência honesta (o valor garantido é o de **hoje**; margem pode cair, taxa subir, benefício ser bloqueado; "vou tentar, mas não garanto") → a data certa só aparece no banco **depois de assinar** → fechar agora ("o seu link já está pronto, leva uns minutinhos; vamos?"). Horário (2 opções) só se ele insistir DE NOVO (PADRAO-ADIAR-URGENCIA-FECHAR-AGORA-22-11, PADRAO-CLIENTE-ADIA-DATA-VENDER-AGORA-26-11). ⚠ Exceção: no **Atendimento (remarketing) do Zap** não insistir nem fazer follow-up — responde e para (PADRAO-ZAP-RESPONDER-NAO-FORCAR-SEM-FOLLOWUP-26-11).

[B125] - **Link:** quem já aceitou → /bn54n; junto com a simulação → /parabens; sempre pela resposta rápida. Link do C6 às vezes junta propostas do mesmo CPF e às vezes não: cada proposta espera o link dela (REGRAS-BANCO-C6).

[B128] - **IN100** (DDB entre ~90 e 120 dias): consultar na Quali depois do aceite e antes do link; saldo menor → refazer com o saldo; R$ 0 → sem margem. DDB < 90 dias não consulta (robô 10.68–10.72) (PADRAO-IN100-MARGEM-ATUALIZADA-22-11).


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B134] - **Sem CPF, mas aceitou/respondeu a simulação** → procurar o CPF pelo telefone (New Corban e FullConsig) antes de pedir. Achou com margem → simulação real, sem pedir dado. Achou sem margem/LOAS/espécie fora → pedir o CPF mesmo assim, para confirmar (o telefone pode ser de outra pessoa). Não achou → pedir uma vez (PADRAO-FOLLOWUP-POS-BLOQUEIO-META-18-11, 00-REGRAS-VIGENTES).

[B143] - **"O contrato está de R$ 24 mil"** (proposta de R$ 10 mil) → é o **valor total a pagar** (as 108 parcelas somadas), que o banco é obrigado a mostrar; o que cai na conta é X. Antes, conferir no New Corban que só existe uma proposta. **Estranha o nome do banco no link** → a Dinseguro é a correspondente autorizada; quem libera é o banco parceiro. **Telefone errado no contrato** → perguntar o número certo (PADRAO-17-11-MANHA-DEMANDA-ALTA, caso Zilma).

[B145] - **Respondeu "3" (não desejo)** → nunca digitar; perguntar o motivo (valor, parcela, segurança) e oferecer outro valor (PADRAO-17-11-TARDE, PADRAO-SIMULACAO-ANTES-DA-DIGITACAO).

[B146] - **Não lembra de ter pedido nada / clicou "Encerrar agora"** → nenhum empréstimo foi feito no nome dele; a mensagem era só um aviso de crédito disponível; nada é feito sem o pedido dele; deixar a porta aberta ("é só mandar um Oi"). Quem mandou CPF/arquivo e depois clicou "Encerrar agora" não desistiu: consultar (PADRAO-17-11-MANHA-DEMANDA-ALTA).

[B166] - **Antes de responder quem volta depois de simulação/link/negociação** → ler o histórico COMPLETO, inclusive "Ver sessões anteriores" e as **notas** do contato. O CPF pode estar no campo CPF das Variáveis ou numa nota; escolha de valor registrada em nota antiga vale (PADRAO-REGRAS-12-11-NOITE, PADRAO-REGRAS-12-11-2026, casos Ester e Josias).

[B169] - **Nome:** nunca o nome de outro cliente na simulação — conferir que o nome da ficha é o da conversa antes de mandar (PADRAO-REGRAS-12-11-2026, erro 110 Fabiano/Josias).

[B175] - **Tabela:** sem pedido do cliente ou da Stefany, nunca tabela com carência ("90 DIAS", "+90d Car") nem ILETRADO; entre as que sobram, a que libera mais (PADRAO-REGRAS-11-11-2026).

[B194] - **Antes de simular, procurar a ÚLTIMA escolha de valor** lendo a conversa de trás para frente (os botões do bot ficam por último e escondem a escolha). "Outro valor"/"Simular outro valor" = ele recusou o valor que viu: nunca mandar o mesmo de novo. Clicou "Outro valor" e não disse qual → perguntar o valor ou a parcela (REGRA-VALOR-ESCOLHIDO-PELO-CLIENTE, caso Rosalda).

[B195] - **"Em que conta vai cair?" / "não pediram minha conta, é golpe?"** → desconfiança não é recusa: abrir a consulta do benefício ATIVO e passar os dados que vêm do INSS (banco, agência com 4 dígitos, conta); explicar que o dinheiro só pode cair na conta do benefício, por isso ninguém precisa pedir + /golpe_medo se preciso. ⛔ Não perguntar em que banco ele recebe quando o dado já está no sistema. Proposta com conta aleatória → não passar dado de banco. Consulta só com banco e agência (cartão magnético) e o cliente reclama da conta → pedir a numeração certa da conta do benefício e refazer. Trocar conta de proposta assinada/aprovada → Stefany (PADRAO-EM-QUE-CONTA-VAI-CAIR, casos Kerliane e Lu).

[B200] - **Risada, ironia ou deboche = desconfiança, não piada:** responder na hora, acolhendo, sem defensiva; linhas curtas de segurança (🔒); tirar a pressão; terminar com 1 seguir / 2 encerrar. Nunca discutir nem repetir a cobrança na mesma mensagem (DECISOES-STEFANY D1–D5, caso Carlos).

[B201] - **Juros:** taxa de 1,85% ao mês; nunca prometer taxa menor nem citar taxa de outro produto (DECISOES-STEFANY J4).

[B213] - **Parente que simula** (extrato ou CPF de outra pessoa) é normal: atender pelo CPF/extrato informado, sem estranhar; a confirmação do nome vai no link (robô 13.45) (guias/00-REGRAS-GERAIS 8.4 e 9.1).


## (origem) ⭐⭐ ZAP RESPONDER NA RONDA (27/11 11:51; atualizado 28/11)

[B251] 15. ⛔ **REVOGADO:** pedir "foto do cartão do benefício" ou "número do benefício". Não achou → desfecho `nao_localizado`.

[B256] 20. **Prazo depois de APROVADO:** conferir o DDB. Menos de 91 dias → regra do INSS + a data. 91 ou mais → até 60 minutos. (Antes de aprovado o robô trava data — trava 10.95 — e isso está certo.)


## (origem) 0. O OBJETIVO É VENDER (Stefany 26/11 14:22)

[B266] 6. **"Vou pensar / depois" NÃO é fim:** acolher, descobrir o motivo, dar o caminho (`RONDA-ROTEIROS-CASOS-DELICADOS.md`). Desistiu com todas as letras → agradecer uma vez e não insistir.

[B268] ⛔⛔ **PRAZO — ANTES da aprovação:** "assim que você concluir a assinatura pelo celular, a liberação sai em até 60 minutos; eu acompanho e te aviso". ⛔ Nunca "dias úteis", "alguns dias", 90 dias, DDB, bloqueio ou data. App bloqueado antes de assinar → "o app bloqueado não impede a sua proposta: você conclui a assinatura e, assim que o banco aprovar, eu te ajudo, tela por tela. A liberação sai em até 60 minutos. Vamos fazer agora?"


## (origem) 5. COMPLETA (10h, 14h, 18h — até 20 min)

[B293] - Todas as conversas com a janela aberta cruzadas com o caderno: sem resposta, mensagem errada, aceite sem digitação, link parado, oportunidade parada. Zap também (todas as abas). A lista quente inteira. Limpar `ESTADO-CLIENTES.md` (só clientes encerrados). Resumo curto à Stefany.


## (origem) 6. Regras que nunca falham

[B298] - ⛔ **Valor:** o máximo só para quem nunca mexeu em valor; quem escolheu (clicou, digitou "1"/"N 1"/"opção 1" ou escreveu o valor) é digitado nele — e, se o benefício libera mais, oferecer o máximo dizendo os dois valores (regra 11 de 28/11).

[B300] - ⛔ Cartão RMC/RCC nunca. Vídeo chamada só com ok da Stefany. Nunca pedir código. Nunca cancelar proposta. Nunca nome do banco na simulação.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B313] 53. ⛔ **LINK DO C6: CONFERIR O VALOR ANTES DE REENVIAR + CANCELAR AS ANTERIORES (Stefany 30/11 15:44–15:45, caso cliente [telefone removido] Zap):** o C6 junta no MESMO link todas as propostas abertas do mesmo CPF. A Vanda aceitou R$ 25.149,57, recebeu o link e viu R$ 10.151 (uma proposta antiga junto). Antes de mandar/reenviar link do C6: `listar_propostas` pelo CPF no New Corban → se tiver **outra proposta C6 aberta** (Pendente Formalização/assinatura) com outro valor → **cancelar as anteriores que não valem mais** (autorizado: só as NÃO assinadas, "AGUARDA FORM DIG WEB"/"NÃO INICIADO") no Autorizador (Cadastro → Cancelamento de Proposta → motivo 000001 → Confirmar), atualizar no New Corban (nuvem verde) e só então mandar o link, dizendo o valor certo. Proposta já assinada → não cancelar, avisar a Stefany. ⭐ (Stefany 30/11 16:47) **Cliente JÁ ASSINOU uma das propostas → NÃO cancelar a outra** que ficou parada: proposta sem movimentação cancela sozinha. Sempre conferir que o valor do link é o que o cliente combinou por último. Robô 14.12: não manda link do C6 que tenha 2+ propostas abertas do mesmo CPF — para e avisa.

[B319] 59. **"O BANCO VAI RETER ALGUM VALOR?" (Stefany 30/11 17:10, caso cliente [telefone removido] Zap):** resposta padrão: não, o banco não retém nada; o valor da proposta cai inteiro na conta dele. Curto e tranquilo, dizendo o valor.

[B329] 69. ⭐ **VALOR MUDOU → FALA TAMBÉM DA PARCELA (Stefany 30/11 18:13, caso cliente [telefone removido] Zap: de R$ 25.212,49 para R$ 22.060,81):** sempre que o valor mudar, dizer ao cliente quanto a parcela ficou e a diferença por mês (ex.: "antes R$ 567,34, agora cerca de R$ 496 — uns R$ 70 a menos todo mês"). Gerar valor para convencer: dinheiro já aprovado, parcela menor, só falta a selfie. Não sabe a parcela nova exata → calcula pela mesma taxa e fala "cerca de".

[B344] 84. ⭐ **SIMULAÇÃO DE REFIN NO C6 = ROBÔ (robô 14.51, ~35 s, Stefany 30/11 21:30 "em breve vai ter uma demanda alta para isso"; teste Cláudia [número removido]):** não fazer à mão. Na aba do **Autorizador do C6 logada** (aba própria): `dinsC6Refin('<CPF>')` → em ~1–2 min `dinsC6RefinVer('<CPF>')` (vale em qualquer aba). Ele faz Refinanciamento → 0002 Refinanciamento de Carteira → INSS → Digital → CPF → código do cliente → Data Contra Cheque 01/2000 + Obter Margem → Atualizar Lista de Contratos → marca os contratos → parcela = soma das parcelas → Calcular (todas as tabelas, com e sem carência) → escolhe a de **maior comissão** (cadastrada em `dinsC6RefinCom`) ou, sem comissão cadastrada, a de **maior taxa** → lê os Dados da Operação (Valor Cliente = troco). **NUNCA grava** — gravar só com o OK da Stefany. `trocoBaixo: true` (troco < R$ 300, Stefany 30/11 21:44) → não oferecer. Contrato com poucas parcelas pagas quase não dá troco (Cláudia: 0 pagas → R$ 81,70). Detalhes: `PADRAO-C6-AUTORIZADOR-REFIN-30-11`.

[B377] 112. ⭐⭐ **SOBROU MARGEM → OFERECER O VALOR EXTRA NO PÓS-VENDA (Stefany 01/12 12:43 "o cliente que tem mais margem, como a gente faz o follow-up… para todos os clientes quando tem resto de margem"; caso cliente [telefone removido]: margem R$ 567,35, contrato com parcela R$ 225,70 — sobravam R$ 341,65 de parcela, cerca de R$ 15 mil, e a /W40 saiu sem oferecer):** robô 14.75 — quando o cliente pago CONFIRMA que recebeu: calcula a sobra (margem da consulta − parcela do contrato). **Sobra ≥ R$ 40** → antes da /W40 manda: "ainda sobrou margem… cerca de R$ X (sobra × 44) na mesma conta, parcela de até R$ Y — 1️⃣ Quero 2️⃣ Agora não". **Quero** → chama o agente: criar o pedido novo com a parcela da sobra (`dinsAutoCpf` com `valorVigia`), simular e mandar o link (a /W40 espera 2 h). **Agora não** ou 30 min sem resposta → segue a /W40. **Sem resposta** → 1 lembrete da oferta no dia seguinte às 10h. **Sem sobra** → /W40 na hora. Valor sempre "cerca de" até simular. Fernando: oferta mandada 12:5x (cerca de R$ 15.000, parcela até R$ 341,65; responde "QUERO").

[B383] 118. ⛔⛔ **CPF: NUNCA PEDIR O QUE A GENTE JÁ TEM (Stefany 01/12 17:14–17:27, casos cliente [telefone removido] Zap e cliente [telefone removido] Zap — "mandamos o disparo com nome e valor e o robô pediu o CPF"):** ordem do robô antes de pedir CPF: **0º campo "CPF" do contato no Zap** (campo criado 01/12, id 6b0f2e033dada9a6d0eb132d — o CSV de disparo passa a levar o CPF nesse campo; robô 14.93) → 1º New Corban pelo telefone → 2º Botmaker: **Variáveis do chat** + toda a conversa antiga (até 12 meses, pela API; 14.91) → 3º FullConsig pelo telefone → só então pede, 1 vez. CPF escrito de qualquer jeito (ponto, traço, espaço, vírgula, barra) é lido (14.91). CPF com dígito errado: o robô pede de novo NA HORA e não cria pedido; nunca "recebi o seu CPF" para CPF inválido (14.90). **Agente:** antes de pedir CPF no Zap, `dinsReversoTeste(fone)` + campo CPF do contato; nunca pedir sem conferir.

[B385] 120. ⭐ **ROBÔ FAZ O PADRÃO, AGENTE SÓ O QUE FOGE DO PADRÃO (Stefany 01/12 17:14–17:27 "o robô está passando casos que a gente já tinha treinado… triagem, simulação, consulta pela API, digitar… meu objetivo é um sistema autônomo, dentro das regras; o erro é de procedimento, não de comando"):** pergunta aberta (ex.: "quero saber quantos anos" — Tereza) vai para o agente; tudo que é repetitivo (achar CPF, consultar, simular, mandar link depois de 30 min, sem margem, fechar/taguear) é do robô. Cada caso que chegar ao agente e for padrão = ERRO DE PROCEDIMENTO do robô → corrigir no código na hora (não só atender). Fim do dia 01/12: **análise completa do projeto** — tirar duplicados e contradições sem resumir demais e sem perder conteúdo.

[B387] 122. ⛔ **PEDIDO DO ZAP SEMPRE COM A MARCA DO ZAP (robô 14.96, 01/12 17:45, cliente [telefone removido] e cliente [telefone removido], Daycoval: simulação enviada e 2 h sem digitar):** pedido criado pelo agente com `dinsAutoCpf` no hash `ZR0…` ficava sem `zr1251` → o robô procurava a resposta no Botmaker, nunca dava "lido" e não digitava aos 30 min. 49 pedidos estavam assim. Agora o robô marca sozinho (no `dinsAutoCpf` e a cada 30 s).

[B404] 139. ⭐⭐ **COMBINOU COM O CLIENTE = FICA PROGRAMADO NO ROBÔ (Stefany 01/12 19:40, cliente [telefone removido] Zap, FACTA [número removido]: achou a taxa alta, disse que outra empresa oferece menos e combinou mandar amanhã a parcela; nada ficou programado e às 19:38 o robô gravou uma nota errada "LINK ENVIADO 19:01 — 40 min às 19:41"):** robô 15.18 — (a) mensagem do agente pelo `F.dinsZrEnviar` que combina **amanhã** ("combinado", "me manda", "te chamo"…) vira **retorno programado** (amanhã 10:00, ou a hora citada) + nota "🧠 AGENTE — combinado… PROGRAMADO: retorno …"; com retorno combinado o robô NÃO manda simulação nova (13.61), nem cobrança/toque do link (15.16/15.18), e na hora chama o agente; (b) a nota "LINK ENVIADO … PROGRAMADO" só sai para link NOVO na conversa (o toque que reenvia o mesmo link não gera nota). **Agente:** combinou outro horário/dia e mandou pelo conector → registrar à mão: `F.dinsRetorno(h,'<data ISO>','<motivo>')` + nota `chat_send` "note": "🧠 AGENTE HH:MM — combinado …; PROGRAMADO: …". Rogaciano: retorno 02/12 10:00 registrado e nota de correção gravada.

[B410] 145. ⛔⛔ **NUNCA DUAS RESPOSTAS NOSSAS SEGUIDAS — PORTEIRO DO ZAP (robô 15.44, Stefany 01/12 21:50 "CONSERTE"; caso cliente [telefone removido] Zap: agente respondeu 21:45, o chat principal 21:47 e o robô ia mandar a simulação 21:48):** texto ao cliente do Zap sai SEMPRE por `await F.dinsZrEnviar('<id da conversa ou 55DDDnúmero>', '<texto>')` (rodar na aba do Zap ou do Botmaker). Se depois da última mensagem do cliente já saiu mensagem nossa nos últimos 5 min, o robô recusa com "15.44 PORTEIRO… NÃO mande por cima" → **não reescrever, não mandar pelo conector**: esperar o cliente responder (ou os 5 min, se a mensagem anterior estava ERRADA e precisa de correção). O robô também espera 5 min depois que um agente respondeu. Conferir sem enviar: `await dinsZrPorteiroVer('<id da conversa>')`.

[B411] 146. ⛔⛔ **"JÁ ESTOU CONSULTANDO" = CRIAR O PEDIDO NA MESMA HORA (Stefany 01/12 21:44 "olha o que a demora causa"; caso José: mandou o CPF 15:25, o agente respondeu "já estou consultando" 15:35, NÃO criou o pedido e o cliente esperou 6 h, com medo de golpe):** agente que recebe CPF cria o pedido (`F.dinsAutoCpf(h, cpf, nome, 0, false)`) ANTES de dizer que está consultando — ou não diz nada e deixa o robô (que acolhe e consulta sozinho). Robô 15.43: nossa última mensagem "já estou consultando / vou consultar" sem nada depois em 4 min → o cliente volta para a fila do robô.

[B431] 165. ⭐ **FECHOU COM OUTRA EMPRESA = CONTORNO, NÃO DESPEDIDA (Stefany 02/12 10:23: "quem fechou com outra empresa temos que gerar valor para o cliente fazer com a gente"):** caso cliente [telefone removido] (Zap): disse "já assinei contrato, estou aguardando receber dia 10/12" e o agente respondeu "boa sorte / não vou mexer". Certo (com o CPF já consultado — sem CPF, ver regra 184/B455: pedir o CPF primeiro): mostrar o NOSSO valor (valor na conta + parcela) e perguntar quanto ofereceram lá, para tentar melhorar (valor maior, 1ª parcela em abril). Só parar se ele recusar de novo depois disso (limite da regra 40). Feito 10:24: reaberta a conversa e mandado "aqui o seu benefício libera R$ 25.274,65 na conta, em 108x de R$ 567,34. Quanto te ofereceram lá?". **Reforço 07/12 18:50–18:53 (o mesmo cliente voltou dizendo que espera receber dia 10; o agente desejou boa sorte e FECHOU — "erro grave"):** "a gente nunca pode aceitar perder para concorrência, por taxa, por objeção que for do cliente"; "não pode aceitar perder fácil assim, tem que tentar contornar, gerar valor para ele, de N maneiras". Argumentos: muito mais rápido (até 60 minutos depois de confirmar), mais seguro (cai na conta de sempre), suporte do começo ao fim, nada cobrado antecipado, tentar um valor maior, 1ª parcela em abril; margem ainda livre na consulta = o contrato de lá ainda não entrou no benefício; se ele só quer um valor menor, esse valor com parcela menor. Nunca fechar a conversa nem etiquetar como perdido por "fez com outra financeira".

[B433] 167. ⭐ **PEDIU CARTÃO DE CRÉDITO → MANDA A SIMULAÇÃO DO EMPRÉSTIMO (Stefany 02/12 11:24: "mesmo que peça cartão de crédito mandamos a simulação do empréstimo"):** caso [telefone removido] (Zap): mandou o CPF [CPF removido] em 01/12 19:44 e pediu "cartão de crédito"; o agente respondeu "já estou vendo, inclusive o cartão, te falo em poucos minutos" e NINGUÉM consultou (de novo a regra 146 quebrada). Pedido criado 02/12 11:25. Regra: cliente que pede cartão (de crédito, consignado, RMC/RCC) → consultar e mandar a simulação do empréstimo normal; se citar o cartão, 1 linha: o cartão pelo INSS está suspenso no momento, mas libera dinheiro na conta. ⛔ Nunca oferecer RMC/RCC.

[B434] 168. **JANELA DE 24 H FECHA SEM NINGUÉM AVISAR (Stefany 02/12 11:00–11:21, caso Eduardo de cliente [telefone removido] Zap, Qualibank QUA0003361970 R$ 5.018,39: aprovado, 1º desconto em janeiro, valor programado para cair hoje — a janela fechou 02/12 09:02 e ninguém mandou nada):** causas — (1) fase final não tem lembrete automático (o 15.16 para em Assinou/Desbloqueio/Pago) e o agente só é chamado às 9h; (2) das 21h às 8h40 as abas estavam fechadas; (3) os toques das 9h saem em fila (Rosalina recebeu 09:07). Além disso a aba do Zap travou entre ~10:15 e 11:05 (recarregada; robô 15.60 vigia a aba do Zap). **Proposta aguardando OK da Stefany:** vigia de "janela fechando" — toda conversa com próximo passo (link sem assinar, simulação sem resposta, fase final, aprovado) cuja janela fecha nas próximas 3 h recebe a mensagem da fase ANTES de fechar; janela que fecha de madrugada → até 20:30 da noite anterior; fase final → agente com prioridade e o horário da janela. Lugar certo: nuvem (fatia 4). Eduardo: sem caminho hoje (modelo proibido para cliente, WhatsApp Web parado desde 01/12 ~14h com 53 na fila) — texto pronto entregue à Stefany.


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B440] - Robô 15.64–15.69 (02/12): valorVigia passa direto (Neivoir); trava anti-repetição no Zap (CPF 1x/12h, mensagem igual 1x/4h — Dayane); simulação presa no Zap reenviada (13.11); digitação interrompida adota o link da própria operação New Corban; link pronto e não enviado → robô manda sozinho 8h–21h, só se a conversa não tiver outro link de banco.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B445] 174. ⭐ **CLIENTE QUE NÃO QUER O MÁXIMO → PERGUNTAR QUANTO QUER (Stefany 02/12 20:14, "ele não quer esse valor, tem que ver quanto ele quer"; caso Willian):** cliente que recusou o valor máximo → não digitar o máximo de novo em outro banco; esperar ou perguntar o valor/parcela que ele quer e simular ESSE valor.

[B446] 175. ⭐ **PENSÃO POR MORTE COM FIM DATADO — FACTA "PRAZO DA OPERAÇÃO MAIOR QUE A DATA DE EXTINÇÃO DO BENEFÍCIO" (Stefany 02/12 16:3x, "ela tem que mandar o extrato de empréstimo para sabermos a data de extinção do benefício"; caso cliente [telefone removido] Botmaker RA86JD5G3WU3AYY4M7H6, espécie 21, FACTA operação 342155 recusada):** pedir o **extrato de empréstimo do Meu INSS tirado hoje**, ler a data de extinção do benefício e simular um prazo que termine antes dela. Cliente que não consegue entrar no Meu INSS → regras 79/100/106 (login pelo banco, senha_gov, Nubank). ⚠ No mesmo dia o robô fez 2 propostas C6 para ela ([número removido] e [número removido]) sem mandar link: não cancelar; decidir depois do extrato.

[B455] 184. ⛔⛔ **SEM CPF NÃO EXISTE TETO (Stefany 04/12 19:11, caso José Marcos, Botmaker: o cliente disse que no Mercantil consegue mais e o agente respondeu "aqui o seu benefício libera R$ 24.843,80", copiando a simulação do disparo):** a simulação que sai no disparo/automática é **por alto**, sem o CPF — não é o teto do cliente. Cliente que diz que outro banco oferece mais, ou quer um valor maior do que o da simulação por alto → **pedir o CPF para ver o teto real dele e tentar melhorar** (1 linha: "pra eu tentar um valor melhor pra você, me passa o seu CPF?"). ⛔ Nunca dizer ao cliente quanto o benefício dele libera, nem "esse é o máximo", sem a consulta pelo CPF. Com o CPF consultado, aí sim vale a regra 165 (B431): mostrar o nosso valor e perguntar quanto ofereceram lá.

[B459] 188. ⛔⛔ **"NÃO CONSIGO AGORA" COM O LINK NA MÃO = RESPOSTA NA HORA + HORÁRIO MARCADO (Stefany 04/12 20:52, caso Ronaldo, Botmaker, FACTA 125042016: escreveu "Ok estou em trânsito não consigo fazer agora" às 17:40, ficou 3 h sem resposta e às 20:51 só recebeu o aviso "sua proposta será cancelada"):** cliente com link/proposta pronta que diz que agora não dá (trânsito, trabalho, "mais tarde", "depois eu faço", "tô sem tempo") → responder em minutos, nunca ficar calado. Texto padrão (1 mensagem, aplicar B120 + B109): "Tranquilo, {nome}, segurança primeiro! 🙏 Seu valor está garantido hoje e o link leva só uns 3 minutinhos: te chamo às {hora+2} ou às {hora+3}, qual fica melhor?" — depois das 19h as duas opções são 10h ou 11h do dia seguinte. Ele escolheu → registrar o retorno (Botmaker: `F.dinsRetorno(h,'<data hora>','<motivo>')`; Zap: nota `RETORNO COMBINADO <data hora>`), e na hora marcada mandar o link de novo com 1 linha. ⛔ O aviso automático "sua proposta será cancelada" NÃO substitui essa resposta e nunca vai sozinho para quem acabou de dizer que não consegue agora.

[B462] ⭐⭐ **PEDIU MAIS DO QUE PODE → MANDA O MÁXIMO NA HORA** (Stefany 05/12 11:47, caso Romulo/Roberto: pediu R$ 60 mil, o máximo era R$ 53.062,15, e ficou 1 h só com "já te mando"). Seja quem for: cliente pediu valor acima do que o benefício libera → responder na mesma hora com o máximo (valor e parcela), "não chega aos R$ X, mas é o valor mais alto possível agora" e o SIM. Nunca só "vou ver no banco e já te mando". Com proposta aberta sem assinar, a nuvem já manda o máximo sozinha; no SIM → ROBO para tratar a antiga e digitar o máximo.

[B465] 187. ⛔⛔ **PRIORIDADE 02 — SEMPRE TENTAR O MÁXIMO ANTES DO VALOR PEDIDO (Stefany 05/12 16:36, caso Flavio …3740 Zap: confirmou R$ 5 mil e o agente não tentou subir porque "a tentativa já foi feita em 03/12" — "tem que sempre tentar o follow-up do máximo, depois tem uma régua, depois se não der o valor que ele quer… prioridade total, isso aí que faz a receita do negócio"):** cliente que pede menos do que a margem dá → antes de simular/digitar o valor pedido, UMA tentativa de verdade de subir, com a diferença da parcela em reais: 1º o máximo (ou R$ 10 mil ou mais) → 2º a régua (R$ 5 mil para quem pediu menos que isso) → 3º o valor que ele pediu. A tentativa vale a cada novo pedido de valor menor em cada dia de atendimento; tentativa de outro dia não conta. Nunca oferecer menos do que ele pediu. Junto com a B464 (prazo de 60 min, data só depois de aprovado) é a regra de maior prioridade do atendimento.

[B470] ❌ **REVOGADA (Stefany 05/12 20:14: 'se tem um nome oficial lá, o nome oficial — tira essa regra'). Vale sempre o primeiro nome OFICIAL (ex.: Cleomarcia), nunca o do WhatsApp.** Texto antigo, sem efeito: ~~ **NOME NA SAUDAÇÃO (Stefany 05/12 18:49–19:09, caso Marcia Nunes Botmaker: o agente escreveu "Oi, Marcia" e a simulação saiu "Boa noite, Cleomarcia"):** o nome do WhatsApp que está DENTRO do nome oficial (Marcia em Cleomarcia, Carmo em Maria do Carmo) é como o cliente se chama → usar o do WhatsApp em tudo (agente, robô 16.17, nuvem). Nome do WhatsApp que não bate com o oficial (apelido, nome de parente, "Oi") → usar o primeiro nome oficial (B204).

[B470] 186. ⛔⛔ **PROPOSTA PARADA NA AVERBAÇÃO / "MARGEM EXCEDIDA" → IN100 NO QUALIBANK (Stefany 07/12 19:27, "tem que padronizar isso"):** FullConsig/Multicorban podem estar atrasados; a margem real sai da IN100 do Qualibank (Consultar IN100; robô: F.dinsIn100Pedir/F.dinsIn100Ver). Bloqueado pelo beneficiário → pedir o extrato de empréstimo (ele já fez empréstimo; ver se sobrou margem). Sem bloqueio com saldo disponível R$ 0,00 e empréstimo ativo que não é nosso → margem cedida a outro: corrigir o que foi dito, perguntar se fez empréstimo em outro lugar, pedir o extrato e contornar (regra 165). Saldo disponível > 0 → esse é o valor da margem livre.

[B489] ⭐ **BANCO AINDA SIMULANDO NÃO É RECUSA (10/12, caso final 0027, continuação da B486):** o agente pediu `SIMULAR PARCELA` para um cliente com pedido "repassado"; ao refazer o pedido a nuvem esperou só 8 s, o C6 ainda estava "running" e o pedido voltou ao agente como "simulação recusada: running" — o cliente, que já esperava desde a véspera, ficou com o "te mando em instantes" parado. Agora, ao refazer o pedido, simulação que não terminou no prazo curto ganha mais uma espera (até 20 s) antes de a nuvem desistir; só erro de verdade do banco volta ao agente. Chave de desligar (nuvem): `F2_SIM_PAC=0`. Testes: bloco "SIMPAC" do `nuvem/teste_f2.mjs`.
[B500] ⭐⭐ **CLIENTE PODE MUDAR DE IDEIA SOBRE O VALOR (Stefany 11/12 10:11 "regra pendente, pois o cliente pode mudar de ideia quanto ao valor"):** caso de 11/12: proposta FACTA esperando assinatura e o robô recusou digitar outra (trava 16.71: "já existe proposta deste CPF nos últimos 10 dias"). Agora (robô 17.09): a trava continua barrando quando já existe proposta assinada, em andamento ou do MESMO valor (diferença até 2% → manda o link da que existe). Se todas as propostas recentes só esperam assinatura e o cliente pediu outro valor (mais de 2% de diferença), o robô digita a nova; a antiga, não assinada, vence sozinha no banco (nunca cancelamos). Chave GM `v1709_off = 1` desliga. Ramo `fix-robo-1709`.

[B504] ⛔⛔ **13 EMPRÉSTIMOS ATIVOS = LIMITE ATINGIDO → SÓ REFIN OU PORTABILIDADE (Stefany 12/12 17:21):** "quando o cliente mandar o extrato de empréstimo e lá aparecer que tem 13 empréstimos ativos… não conta o cartão, conta os empréstimos… é sinal que ele atingiu a quantidade máxima de empréstimos que pode ter ativos. Então, mesmo que ele tenha margem, ele só pode fazer refinanciamento ou portabilidade." Na prática: (1) contar no EXTRATO DE EMPRÉSTIMO do cliente só os contratos de EMPRÉSTIMO ATIVOS (cartão RMC/RCC não conta); (2) 13 ou mais → NÃO oferecer nem digitar empréstimo NOVO, mesmo com margem livre; oferecer só refinanciamento ou portabilidade dos contratos que ele já tem; (3) FullConsig, Multicorban e outros sistemas podem errar a contagem — vale o extrato que o cliente mandou.

[B505] ⛔⛔ **SEM BUSCA DE CPF PELO TELEFONE PARA SIMULAR (Stefany 12/12 19:45, caso de um cliente do Botmaker: o CPF foi achado pelo telefone no FullConsig, o cliente nunca mandou, e recebeu simulação e depois "sem margem"):** "vamos tirar essa parte da simulação pelo telefone, tanto do Botmaker quanto do Zap Responder. Continuar pesquisando históricos, tanto históricos das duas plataformas". Na prática: (1) NÃO procurar o CPF pelo número do WhatsApp no New Corban nem no FullConsig para simular ou consultar margem; (2) VALE o CPF que o cliente mandou em qualquer conversa dele (histórico do Botmaker e do Zap Responder) e o CPF já guardado deste telefone porque o cliente mandou antes; (3) sem CPF no histórico → simulação padrão e pedir o CPF ao cliente. (4) VALE também o CPF que já vem no contato do Zap Responder pela base de disparo (Stefany 12/12 21:35: "sim", pode continuar sendo usado).

[B506] ⛔⛔ **EXTRATO COM MARGEM ABAIXO DE R$ 25 = NADA DE EMPRÉSTIMO NOVO, MESMO QUE A CONSULTA MOSTRE MARGEM (Stefany 12/12 21:39, cliente final 4281):** "ofereceu empréstimo para ele que mandou extrato com margem abaixo do mínimo, ele deveria receber oferta de aumento". Caso: às 14:49 o cliente mandou o extrato no Zap (R$ 8,41 livres). A nuvem não enxergou o arquivo e simulou empréstimo novo pela consulta (FullConsig R$ 45,51). O agente viu a diferença e confirmou mesmo assim. O cliente assinou e o banco travou em "margem excedida". Na prática: (1) a margem do EXTRATO vale mais que a da consulta, sempre; (2) extrato com margem de empréstimo disponível abaixo de R$ 25 → NÃO simular nem confirmar empréstimo novo; o caminho é refin/portabilidade e o **aumento de salário**; (3) o agente que ler o extrato manda na hora "PEDIDO À NUVEM: EXTRATO MARGEM: <valor>", **mesmo antes de o cliente mandar o CPF**: a nuvem guarda por 3 dias e usa quando o CPF chegar; (4) a nuvem agora acha o arquivo do extrato no Zap e anota em toda conversa sem margem se o cliente entra no aumento (banco e parcela estimada). A oferta automática do aumento ainda não está ligada: até lá o agente não promete valor do aumento.

[B507] ⭐⭐ **TEXTO PADRÃO DA OFERTA DO AUMENTO DE SALÁRIO (Stefany 12/12 22:28: "Direta sim")** — para quem está sem margem e entra no aumento (régua do doc AUMENTO-SALARIO-PRE-PROPOSTA: LOAS fora, teto fora, invalidez só com 60+ ou mais de 15 anos de benefício; Quali primeiro, FACTA no que não couber). Valor e parcela = os que o BANCO devolver na simulação (a calculadora só escolhe banco e parcela). Texto aprovado:
"{Nome}, conferi aqui: hoje a sua margem para empréstimo novo está toda usada 🙏
Mas tenho uma boa notícia: com o *aumento do salário do INSS*, abre um espaço novo no seu benefício. Dá para garantir *agora* uma pré-proposta:
💰 Valor: *cerca de R$ {valor}*
📆 Parcela: *R$ {parcela}*
🔒 Não cobramos nada adiantado.
Quer que eu garanta a sua? É só responder *SIM* 🤝"
Sem prometer dia. ⛔ Não falar o prazo (janeiro/fevereiro) na oferta nem no link: desanima a compra; só responder se o cliente PERGUNTAR (Stefany 13/12 22:34 e 14/12 23:22, B547). Follow-up só das 8h às 21h.

[B508] ⛔⛔ **AUMENTO DE SALÁRIO: POR ENQUANTO SÓ QUALIBANK (Stefany 12/12 22:36):** "no caso do Facta, a gente tem que esperar sair as tabelas. Por enquanto deixa só o Qualibank… invalidez a gente por enquanto não vai fazer. E pensão abaixo de 45 anos também. O Quali ainda não faz, a gente está operando só com ele por enquanto." Na prática: (1) aumento só na Qualibank; (2) **invalidez → não faz aumento por enquanto**; (3) **pensão abaixo de 45 anos → não faz aumento por enquanto**; (4) quando a FACTA soltar as tabelas de aumento, volta a régua com a FACTA (chave AUM_FACTA = 1 na nuvem). Na simulação de teste de 12/12 22:29 a FACTA devolveu só tabelas comuns ("INSS Novo"), nenhuma com "aumento" no nome — não cadastrar.

[B1090] ⭐⭐ **AUMENTO: QUAL BANCO FAZ (vale sobre a B508; Stefany 14/12 10:52 para a B520 e 27/12 18:37 "Sim" para os 72 anos):**
- **72 ou 73 anos (aposentado por idade ou por tempo, pensão) → FACTA**, tabela Smart, no maior prazo que ela dá pela idade: 96x com 72 anos, 84x com 73. O Quali só faz 108x e recusa pela idade.
- Invalidez com 60 anos ou mais → FACTA. Pensão abaixo de 45 anos → FACTA.
- O resto, até 71 anos → Qualibank, 108x.
- 74 anos ou mais, invalidez abaixo de 60 e LOAS → não faz aumento.
- **O cliente de 72 ou 73 anos aceitou uma oferta antiga do Quali (108x):** o valor muda um pouco. O agente avisa em 1 linha que vai conferir o valor certo e escreve `PEDIDO À NUVEM: OFERTA AUMENTO`. A nuvem simula na FACTA, manda a oferta e, com o SIM, digita. Não é pendência da Stefany.
- A FACTA recusou → não existe outro banco: avisar com honestidade e seguir com o resto da oferta.

[B509] ⭐⭐ **BÔNUS DO AUMENTO PARA QUEM TEM MARGEM (Stefany 12/12 22:58 e 23:11 "Sim"):** "agregar valor também para o cliente com margem… como bônus, oferta bônus… tanto quem está em simulação, quanto quem recebeu, quanto quem quer maior valor". Três momentos, textos aprovados:
1) **Aceitou a simulação normal** → junto do "já estou fazendo": "🎁 *E tem um bônus pra você, {Nome}:* com o aumento do salário do INSS em 2027, dá para garantir *também* mais *cerca de R$ {valor}* (parcela de R$ {parcela}), que cai entre janeiro e fevereiro. Quer garantir junto? Responde *SIM* 🤝"
2) **Recebeu a simulação e não fechou** (2 h a 3 dias, das 8h às 21h, 1 vez): "{Nome}, sua simulação de *R$ {valor normal}* continua disponível 😊 E agora tem um *bônus*: com o aumento do salário do INSS, dá para somar mais *cerca de R$ {valor aumento}*. Quer que eu garanta os dois? Responde *SIM* 🤝" — SIM = os dois.
3) **Pediu valor maior que o máximo**: "Hoje o máximo é *R$ {máximo}*, mas somando o *bônus do aumento de salário* dá para chegar a *cerca de R$ {total}* (o bônus cai entre janeiro e fevereiro). Quer garantir os dois? 🤝" — SIM = os dois.
Valor do bônus = o da Qualibank na simulação; régua do aumento de sempre (B508). Por enquanto só quando a proposta normal NÃO é na Qualibank (duas propostas no mesmo banco ainda não conferidas). 1 bônus por telefone a cada 7 dias.

[B512] ⛔⛔ **MARGEM NEGATIVA NO SISTEMA = SEM MARGEM PARA EMPRÉSTIMO NOVO (Stefany 13/12 07:43, substitui a regra das 00:30 que simulava pela parcela padrão):** "Margem negativa logo o cliente não tem margem para empréstimo novo. Pode ser falso negativo na maioria dos casos, mas ele vai estar com margem 0, mas não impede refinanciamento e portabilidade se tiver nas condições, e aumento. Nunca ofereça margem nova olhando no sistema o cliente com margem negativa, não faz sentido. Se após mandar o extrato tiver margem, aí é informação mais forte que o sistema e passa a valer o extrato." Na prática: (1) consulta com margem negativa → fluxo de SEM MARGEM (troca, renovação e aumento, se enquadrar) — NUNCA simulação de empréstimo novo pelo sistema; (2) o cliente manda o extrato e ele mostra margem de empréstimo disponível (R$ 25 ou mais) → vale o extrato: agente pede CONSULTAR CPF e a nuvem simula pela margem do extrato. Caso que gerou: cliente final 6070 recebeu oferta de R$ 25.000 com margem negativa (a nuvem simulava com a parcela fixa de R$ 567,34).

## ⭐ Cliente com vários contratos: cada um no seu lugar (regra B516, Stefany 13/12 22:12)
- **Parte de cada link:** na oferta completa com várias trocas, cada link sai com a parte do contrato que está nele ("📌 Parte 2 de 4 · Troca do seu contrato do BMG"). Antes todos saíam com a 1ª parte ("Parte 1 de 4 · …da Facta").
- **Sem margem nunca para quem está em andamento:** antes de mandar o sem margem (nuvem e robô), conferir se o cliente escolheu oferta (3 dias), tem aumento com link/assinado, troca em andamento ou proposta ativa no New Corban (30 dias). Tendo, NÃO manda o sem margem; a nuvem chama o agente. Chaves: nuvem `F1_SEMM_VIVO = 0`, robô GM `v1738_off = 1`.
- **Agente sabe o que falta:** todo chamado do agente traz a situação de cada proposta do cliente no New Corban (assinada, esperando assinatura, paga, cancelada). O agente usa isso para dizer qual link falta; não pede print ao cliente para descobrir. Chave `AG_PROPS = 0`.

## ⛔⛔ B523 — CLIENTE FALA EM 90 DIAS → OFERECER A CARÊNCIA (Stefany 14/12 11:51)
"O cliente citou 90 dias e o agente não ofereceu ele para fazer a primeira para 90 dias." Caso Zap 14/12 11:42: o cliente (FACTA sem carência aberta, não assinada) escreveu "a primeira só é descontada depois de 90 dias, março ou abril"; o agente respondeu só "a 1ª parcela vem em fevereiro/2027".
- Gatilho: 90 dias, carência, pagar só depois, 1ª parcela mais tarde, março/abril/maio para a 1ª parcela.
- Resposta: a opção com carência do MESMO banco (FACTA "… 90 DIAS", C6 "(+90d Car)", Quali "CARENCIA"; Daycoval não tem), mesma parcela, valor da simulação com carência, 1ª parcela no mês da carência que a nuvem informa (hoje maio/2027). Nunca só repetir o mês sem carência.
- Aceitou → digitar com carência e mandar o link novo; a proposta sem carência fica (nunca cancelar).
- Não confundir com data de liberação: antes de aprovar, continua sem data (Prioridade 01).
- Correção do caso: simulado na FACTA 73164 "Novo Smart 3 90 DIAS SB" (mesma parcela, R$ 1.390,89 a menos que a sem carência) e oferecido ao cliente às 11:56.
- Nuvem (14/12 12:17, versão 36e1ffba): pedido `PEDIDO À NUVEM: COM CARÊNCIA` → digita no mesmo banco a mesma parcela na tabela com carência e manda o link novo (FACTA: antiga fica; C6: Chrome cancela a antiga; assinada/Daycoval/digitando → devolve ao agente). Chave `F2_AGCAR = 0` desliga.

## ⭐ Valor escolhido no bot do Zap = aceite, quando cabe nas regras (regra B626, Stefany 17/12 10:14 "já era para estar" — mesma regra B096/B194 do robô)
- No bot do Zap o cliente escolhe a simulação ("Segue uma simulação personalizada… Receba R$ X") antes de mandar o CPF. Se esse valor cabe — até o máximo que o benefício libera, R$ 10 mil ou mais (ou perto do máximo quando a margem não chega a 10 mil) e acima do mínimo — a nuvem NÃO manda simulação de novo: avisa "Já estou fazendo a sua proposta" e digita direto nesse valor (opção 1, sem carência).
- Não cabe → simulação normal: valor acima do que a margem dá (o cliente NÃO aceitou um valor possível), "Outro valor" depois da escolha, abaixo de R$ 10 mil com margem para mais (escada de subir), oferta completa (troca/refin junto).
- Chave `F2_BOTVAL = 0` desliga.



[B646] ⭐⭐ **MEDO DE GOLPE → VÍDEO INSTITUCIONAL DA DINSEGURO (Stefany 17/12 18:16: "esse é o de apresentação para medo de golpe… enviar nas mensagens que já enviamos"):** `midia/apresentacao-dinseguro.mp4` (apresentadora + depoimentos de clientes + nota 4,9 no Google, 95 s). Zap: a resposta rápida **golpe_medo** agora manda o VÍDEO primeiro e depois o mesmo texto de sempre (Google, Instagram, Facebook, sem taxa antecipada). Continua a regra: cliente com medo de golpe / pergunta de onde é a empresa / desconfia → 1 linha pessoal mostrando que leu + **golpe_medo** (resposta rápida, vídeo como arquivo, nunca link). Botmaker: o atalho /golpe_medo de lá é do próprio Botmaker (não foi trocado; o Botmaker está saindo, B613).

[B675] ⛔⛔ **A OFERTA COMPLETA SEMPRE LEVA O AUMENTO DE SALÁRIO QUANDO O CLIENTE ENTRA NA RÉGUA (Stefany 18/12 12:18, cliente final 1854: aposentado, 71 anos, com margem e troca; a oferta saiu com empréstimo novo + troca e sem o aumento — "a nuvem não pode esquecer de oferecer o aumento").**
- **Causa:** o aumento só entrava junto na oferta completa de quem é SEM margem, e o bônus do aumento (B509) pula quem já tem oferta completa. Por isso, cliente COM margem e com troca ou refin nunca via o aumento.
- **Agora:** toda oferta completa leva também o item "Pré-proposta do aumento do INSS", pela régua de sempre (B508: Qualibank; espécie, idade, LOAS).
- **Exceção:** empréstimo novo na Qualibank, igual ao bônus.
- **Agente:** ao montar ou ajustar uma oferta, não esquecer o aumento (`PEDIDO À NUVEM: OFERTA AUMENTO`, B676; o `PEDIDO À NUVEM: AUMENTO` é para digitar o aumento já aceito).
- **Nuvem:** `aumNaOferta675`, chave AUM_OFERTA.

[B676] **PEDIDO DO AGENTE `PEDIDO À NUVEM: OFERTA AUMENTO` (Stefany 18/12 12:25).** A nuvem manda a oferta padrão do aumento a um cliente que ainda não recebeu:
- para quem tem margem, o texto começa com "mais uma boa notícia" e não diz que a margem está toda usada;
- a resposta SIM faz a nuvem digitar e mandar o link;
- quem tem margem não recebe os toques do sem margem, que encerram a conversa.

A nuvem não faz o pedido quando o cliente está fora da régua, quando o banco não deu oferta ou quando o aumento já foi oferecido nos últimos 30 dias (exceção B1090: cliente de 72 ou 73 anos com oferta antiga do Quali e sem proposta gravada pode receber a da FACTA). Chave: AG_AUMOF.
- **B1099 (Stefany 27/12 19:27, 21:52 e 22:03 "Sim manda amanhã a partir da 8h"):** os 10 clientes de 72 e 73 anos que aceitaram o aumento do Quali e foram recusados pela idade recebem, uma vez, a oferta da FACTA pelo WhatsApp Web, das 8h às 21h, de 28 a 30/12, com o valor simulado na hora. SIM → a nuvem digita na FACTA. Quem pediu para cancelar (final 8373) e quem pediu ligação (final 4324) ficaram fora. Quali × FACTA: o Quali só tem aumento em 108x (617 e 618), então com 72 anos ou mais não há prazo menor nele. Chave `B1099 = 0`.

[B748] ⭐ 30 MIN SEM RESPOSTA → LINK EM QUALQUER VALOR (Rômulo 21/12 18:54, cliente de R$ 3.164,94 ficou sem link): a regra antiga 7.67 ("abaixo de R$ 5.000 não digita sem confirmação") está REVOGADA. Simulação enviada e 30 min sem resposta (das 8h às 21h) → a nuvem digita e manda o link, seja qual for o valor. Continua valendo: cliente respondeu → agente; oferta de quem não tem margem → espera a escolha. `F2_MIN30` = piso em R$ se um dia quiserem de volta; `B748 = 0` volta aos R$ 5 mil.

[B750] CONVERSÃO DA META NAS CAMPANHAS FC (Rômulo 21/12 19:06): além da campanha do Público Aberto, as campanhas FC novas (Port Aporte, Refin C6, Rede Contrato Curto, Port Margem 0-30, Novo Margem 200+, Port Taxa 1,00-1,69 — versões "por idade" de 20-12 e "novo formato" de 21-12) convertem QUALQUER serviço que a nuvem reconhece, com as mesmas regras do Público Aberto: novo 70%, portabilidade 40% e refin 100% da comissão, sem o mínimo de R$ 100; a Compra sai na assinatura. A FC ENTRANTE DIB fica FORA (segue a regra geral). A lista fica no D1, chave `meta_camp` (muda sem publicar; a nuvem relê a cada 5 min). Anúncio NOVO criado depois de 21/12 19:10 numa dessas campanhas precisa ser incluído na lista.

## ⛔⛔⛔ RECUPERAR A VENDA DEPOIS DE ERRO NOSSO (Stefany 22/12 13:45–13:47: "fez a gente perder a venda por erro grave… convença ela… gere valor… não faça a gente perder venda novamente e treine o agente para essas situações")
Caso real 22/12 (FACTA, cliente final 5757): link de valor errado → a nuvem mandou "APROVADA" da proposta errada → o agente mandou "não assina o link novo ainda, vou confirmar com a responsável qual vale, pra você não ficar com dois" → a cliente esfriou: "Não, obrigada, vou esperar até janeiro".
**1. NUNCA criar a dúvida (é isso que perde a venda):**
- ⛔ Nunca mandar o cliente NÃO assinar / esperar um retorno interno. Dúvida interna se resolve por dentro (nota + aviso à Stefany) SEM falar com o cliente; ao cliente só vai a resposta certa.
- ⛔ Nunca expor o problema interno: "entrou no banco", "confirmar com a responsável", "qual vale", "ficar com dois", "deu erro no sistema", nem duas mensagens que se contradizem.
- ⛔ Nunca data antes de a proposta que vale ser aprovada (regra 01); cliente que já ouviu data errada → não falar mais de data, só se ele perguntar.
**2. Quando o erro já aconteceu — a mensagem de recuperação (uma só, completa):**
1) assumir em 1 linha ("quem te pede desculpa sou eu pela confusão") — sem explicar o erro;
2) segurança: "vale só UM contrato, o do link novo; o outro o banco cancela sozinho, você não fica com dois";
3) valor em lista curta: 💰 valor na conta · 📆 parcela "dentro da sua margem" · 🗓️ carência ("a 1ª parcela só vem em <mês/ano>: até lá você não paga nada") quando a tabela tiver carência;
4) urgência honesta: "fazendo agora você garante esse valor e essa condição; depois o banco pode mudar a taxa e o valor";
5) facilitar: "é só a selfie, leva 1 minutinho" + o link;
6) pergunta fechada: "quer que eu te ajude a fazer agora?".
**3. Cliente diz "vou esperar até janeiro / mês que vem / não, obrigada" depois do erro:**
- ⛔ Nunca "combinado, te aguardo" e nunca registrar "aceitar e esperar" no 1º nem no 2º não (B120 vale com MAIS força quando o erro foi nosso).
- 1º não → a mensagem de recuperação acima (se ainda não foi). 2º não → perguntar o motivo real com 2 opções ("foi a confusão dos links ou a parcela?") e resolver ESSE motivo (parcela → oferecer valor menor/outra parcela na hora; medo/confiança → Dinseguro há mais de 5 anos, matriz em BH, nunca pede dinheiro antecipado, só um contrato) + o link de novo. 3º não → no empréstimo novo de R$ 5 mil para cima, oferecer ligação ("posso pedir para a nossa equipe te ligar agora pra te explicar em 2 minutinhos?") e avisar a Stefany (📞 LIGAR); em aumento, troca e novo abaixo de R$ 5 mil **não há ligação** [B1219]: mais um contorno diferente, pelo chat. Só depois disso, se ele mantiver, combinar o dia do retorno (2 opções) e registrar.
- Cliente sem responder depois da mensagem de recuperação: 1 toque no mesmo dia (dentro do horário 8h–21h), curto, com o link; não encher.

- ⛔⛔ (Stefany 22/12 13:57–13:59 — B764) **AUMENTO / BÔNUS DO AUMENTO: NUNCA PELA RENDA ERRADA.** A parcela do aumento sai do valor REAL do benefício. Pensão em COTA tem base abaixo do salário mínimo: confira pela margem (margem consignável = 35% da base; cartão RMC = 5%), pela base de cálculo do extrato — nunca pela renda do cadastro do New Corban nem pelo "valor do benefício" de uma consulta só. Caso 22/12: margem 302,31 e RMC 43,19 → base ~R$ 863,80 → aumento R$ 22,38 (não R$ 42). Valor do benefício abaixo do mínimo sem base de cálculo, ou pensão no mínimo sem base → a nuvem NÃO calcula o aumento (pede o extrato). Chaves: B764 (tudo), B764_PEN (só a trava da pensão no mínimo).
- ⭐ (engenheiro 23/12, a partir do aviso da Stefany às 12:30 "faltou aumento" — B825) **O AUMENTO QUE FICOU DE FORA POR FALTA DA BASE VOLTA QUANDO O EXTRATO CHEGA.** Pensão no salário mínimo (ou benefício abaixo do mínimo) sem a base de cálculo → a nuvem não calcula o aumento (B764) e o caminho é o **extrato de empréstimo**. Extrato novo na conversa → a nuvem refaz a conta sozinha; se entra, grava a nota "o EXTRATO trouxe a base de cálculo…" e manda a oferta padrão do aumento no minuto seguinte (8h–21h). Agente: com essa nota, NÃO dar "sem margem", NÃO encerrar e NÃO repetir a oferta; SIM do cliente → a nuvem digita. O mesmo extrato também avisa a troca que estava esperando por ele: ela digita no próximo minuto, sem os 30 min. `PEDIDO À NUVEM: OFERTA AUMENTO` agora usa a base e a margem do extrato (o do atendimento ou a leitura guardada, até 36 h); se a nuvem responder "fora da régua do aumento: B764… pedir o extrato", é o extrato que falta. Cliente com troca ou oferta em andamento recebe o texto "mais uma boa notícia" (sem os toques do sem margem, que encerram a conversa). Chaves: B825 (tudo), B825_PORT (aviso à troca), B825_AUM (aumento).

- ⭐ (Stefany 22/12 14:25 — B769) **OFERTA COMPLETA SEM RESPOSTA EM 30 MIN → A NUVEM DIGITA TUDO**, igual à simulação simples (8h–21h): todas as opções (renovação, trocas, aumento, empréstimo novo) e manda os links. Cliente respondeu antes → agente responde pela escolha dele. Escolha já registrada (OFERTA TUDO / OFERTA 1 e 3) → não digita de novo.

## CESTA — cliente que já assinou um produto e tem mais na cesta (Stefany 22/12/2026 22:19)
> "Sempre que tiver um produto na cesta e o cliente já assinou um e tem mais produto, o agente tem que ser mais incisivo com ele, gerar valor e tentar converter… Não é porque ele falou uma vez que já não quer."
- Vale para todos (nuvem e agente), nos dois sentidos: fez o **aumento** e não fez a **troca/aporte** → oferecer a troca; fez a **troca/aporte** e não fez o **aumento** → voltar e oferecer o aumento. O mesmo para empréstimo novo e refin que ficaram de fora.
- Depois que ele ASSINA o primeiro: parabenizar curto, mostrar o que ainda está liberado e quanto (sempre "a partir de"), gerar valor (nas trocas a parcela continua a mesma; o aumento usa o espaço novo do benefício; mesmo atendimento, nada adiantado), urgência (oferta dos bancos de hoje) e pedir o SIM direto.
- Um "não" não é definitivo: tentar de novo com outro argumento. Até 3 tentativas, uma por dia, das 9h às 20h, com a janela do Zap aberta. Recusa firme 2 vezes na conversa → agradecer e parar.
- Caso que gerou a regra (22/12): cliente do Zap assinou as 2 trocas e não fez o aumento.
- Na nuvem: B797 (chave B797).

[Stefany 23/12 08:36] ⛔⛔⛔ **BENEFÍCIO NOVO (menos de 90 dias de DDB) — não tocar em "quando recebe" antes de assinar; carência recalculada como geração de valor.** Fala dela: "o ideal não seria nem tocar nesse assunto de quando o cliente vai receber antes de ele assinar. Foi isso que fez a gente perder essa cliente ontem. Mas como já foi feita [a besteira], ou o cliente que afirmar incessantemente: para geração de valor, a carência da parcela. Aí tem que fazer o recálculo: do dia que a pessoa vai receber, a parcela vai passar para outros meses. Por exemplo, se a gente der a carência até maio, se ela receber no mês que vem, seria para junho, e no outro mês [julho]. Tem que olhar isso. Estou pedindo encarecidamente para não atrapalhar as negociações avisando o cliente do prazo que ele vai receber, quem está com menos de 90 dias: vai desestimular a pessoa de fazer a contratação. Não pode fazer isso. Tem que [ter] geração de valor, gerar segurança, gerar conexão e estratégia de venda de escassez, as melhores estratégias de vendas… Uma última geração de valor seria de adiamento de parcela também. Aqui nossa aprovação é 60 minutos." Caso de origem: cliente final 5757 (Zap, FACTA), 22 e 23/12 — em 22/12 a mensagem automática de APROVADA com a data saiu para uma proposta de valor errado que ia ser trocada, e em 23/12 o agente confirmou "você tem razão, só libera depois desse prazo". Roteiro do agente: bloco "BENEFÍCIO NOVO" da RESPOSTA-RAPIDA-AGENTE.md. Na nuvem (a fazer, com teste e OK): (a) o aviso de aprovado com data não sai quando a proposta assinada tem parcela acima da margem / valor diferente do aceito (vai ser trocada); (b) a nuvem passa a informar ao agente o mês da 1ª parcela recalculado pela data de liberação para benefício novo.

[B829 — Stefany 23/12 13:53] ⛔⛔⛔ **O AGENTE É O VENDEDOR: NUNCA DESACONSELHA O CLIENTE.** Fala dela, com o print da conversa: "Tem lógica o agente fazer uma coisa dessa? Desaconselha o cliente de fazer o contrato. Resolva definitivamente."
- Caso de origem (23/12, Zap, cliente final 6904, troca para o C6): objeção de custo total → o agente deu razão, montou a comparação contra a venda, disse "não compensa aumentar a dívida: deixa o contrato como está", etiquetou como desistência e encerrou "sem contorno". O cliente voltou sozinho pedindo mais valor; com a taxa real do contrato a troca liberava quase o dobro. Mais tarde: "aqui não vamos fazer nada", "se quiser bloquear, pode bloquear", "não abra o link".
- Proibições, o que fazer em cada objeção e o que a nuvem faz: bloco PRIORIDADE 00 da `RESPOSTA-RAPIDA-AGENTE.md` (texto completo, é o que vale).
- O que continua valendo: sem mentira e sem pressão falsa [B267]; pergunta direta do cliente sobre total ou prazo tem resposta verdadeira, em uma linha, seguida do contorno; quem decide é o cliente.
- Na nuvem: B829 (chaves B829, B829_LEMBRETE, B829_CHAMA, B829_ENC). Contadores do dia: b829_grave, b829_custo, b829_saida, b829_chamou, b829_naoenc.

## O "Sim" que é da troca não vira aceite do aumento [B1181] (visto 28/12/2026; OK da Stefany 28/12 23:02)

- O cliente recusou o aumento ("do aumento não quero agora") e depois disse "Sim" para outra pergunta do agente, que não fala do aumento: o "Sim" é da outra pergunta e vai ao agente. A nuvem não digita o aumento.
- Também vale quando o agente anotou, depois da oferta, `⛔ NUVEM: não digitar o aumento (recusou)`. Escreva essa nota sempre que o cliente recusar o aumento e seguir na troca ou no empréstimo novo.
- Mudou de ideia e quer o aumento → pergunte de novo falando do aumento; o "Sim" a essa pergunta vale.
- `B1181 = 0` desliga. Contador `b1181_recusou`.

## (origem) 29/12/2026 — sem ligação em aumento, troca e novo abaixo de R$ 5 mil (B1219)

- ⛔⛔⛔ **SEM LIGAÇÃO EM AUMENTO, TROCA (PORTABILIDADE) E EMPRÉSTIMO NOVO ABAIXO DE R$ 5 MIL** [B1219] (Stefany 29/12 10:48: "para aumento e portabilidade a gente não faz essas ligações… Novo também, abaixo de 5.000… O atendimento é com você lá dentro do chatbot… já pode refazer, já mandar sem ligação e tentar convencer o cliente pelo chat mesmo"). Caso do dia: cliente de 73 anos, com duas trocas já aceitas, passou a manhã em casa esperando uma ligação que não ia acontecer.
  - Nesses casos **nunca** ofereça, combine ou prometa ligação ou chamada de vídeo da equipe, e não escreva `STEFANY: PENDENTE — LIGAR …`. Vale para tudo: vender, tirar dúvida, medo de golpe, conferir conta, assinatura, desbloqueio e anuência. Motivo pessoal ("não sei mexer", doença, pressa) não muda.
  - **Não diga ao cliente que a empresa não liga.** Pediu ligação → a equipe está sem disponibilidade para ligar agora, e aqui ele resolve melhor. Junte o próximo passo na mesma mensagem. Exemplo: *"{Nome}, agora a nossa equipe está sem disponibilidade para ligar, mas eu resolvo tudo com você por aqui mesmo 😊 Fica tudo escrito, você confere com calma e a gente termina em poucos minutos. Vamos?"* + o link, o vídeo ou a pergunta de 2 opções.
  - Só faltava a ligação para andar (ex.: confirmar a conta)? Use o que ele já mandou por escrito e **siga na hora**: peça a digitação e mande o link.
  - Ligação prometida antes desta regra → não deixe esperando: fale com ele agora e resolva pelo chat, um passo por vez, com o vídeo e o print da tela.
  - Ligação continua existindo só no empréstimo novo de R$ 5 mil para cima. Golpe, "não reconheço", Procon e reclamação séria continuam indo para a Stefany por escrito, **sem prometer ligação** ao cliente.

## (origem) 29/12/2026 — oferta sempre completa, com o aumento (B1216)

- ⛔⛔⛔ **OFERTA SEMPRE COMPLETA, COM O AUMENTO** [B1216] (Stefany 29/12 10:26: "Junto com as trocas, tem que mandar sempre as ofertas completas… Se tiver com novo também, tem que mandar um aumento com bônus, isso aí tem que ficar padronizado, não pode deixar dinheiro na mesa"): quem pode receber o aumento recebe as trocas **e** o aumento na mesma oferta; o empréstimo novo leva o aumento como bônus, junto do link. A nuvem mandou sem ele? → `PEDIDO À NUVEM: OFERTA AUMENTO` antes de encerrar. Fica de fora só quem a régua do aumento não faz (invalidez abaixo de 60 anos, LOAS, 74 anos ou mais) e quem já tem o aumento assinado.

## Bônus do aumento sempre, para todo cliente que pode [B1283] (Stefany 29/12/2026 19:38)

Fala dela: "Tem que oferecer sempre também, já falei, a proposta bônus, aumento salarial, proposta adicional para todos os clientes que tem. A gente tem que aproveitar todas as oportunidades." Caso do dia: cliente com proposta alta aprovada e nenhuma oferta do aumento; oferecido na hora, ele aceitou em 1 minuto.

- **Aprovou → 5 minutos depois a nuvem oferece o aumento sozinha** ("mais uma boa notícia…"), com o valor que o banco der. Vale para a aprovação avisada pela nuvem e pelo agente. SIM → a nuvem digita e manda o link.
- **Não sai:** cliente que quer cancelar (00 K), lista de não mexer, aumento já em andamento, quem recusou há menos de 30 dias, nota `⛔ NUVEM: não oferecer aumento`, fora da régua do aumento, janela fechada, das 21h às 8h. Cliente com pergunta sem resposta: a oferta espera a resposta.
- **O agente** atende quem terminou uma venda sem receber o bônus → `PEDIDO À NUVEM: OFERTA AUMENTO` antes de encerrar, e oferece também troca ou margem que sobrou, se houver.
- Desligar: `B1283 = 0`.
