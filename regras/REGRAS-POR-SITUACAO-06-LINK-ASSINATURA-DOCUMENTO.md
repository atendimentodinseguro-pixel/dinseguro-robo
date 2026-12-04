# REGRAS POR SITUAÇÃO — LINK ENVIADO, ASSINATURA E DOCUMENTO

> **Quando ler:** Link enviado, follow-up do link, cliente diz que assinou ou que o link não abre, banco pede documento.
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 68 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) INSTRUÇÃO DA RONDA — LEIA SÓ ESTE ARQUIVO (26/11 15:00; regras de 27/11 acrescentadas às 10:30, 11:55 e 21:25; regras de 28/11 às 11:45, 12:42, 14:50 e 16:10)

[B006] > ⛔ **Nunca apagar documento do projeto** (Stefany 26/11: "não posso perder nada que eu já instruí").


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B010] - Abrir/reabrir **de uma vez** todas as abas que faltarem (regra 89: [ATENDIMENTO], [FOLLOW-UP], [VIGIA], [VARREDURA] quando usada, Zap Responder, Tarefas agendadas, WhatsApp Web, Multicorban `app.multicorban.com`, New Corban, FullConsig, Quali, C6 Autorizador, Daycoval) e ligar o robô; Chrome caiu/reconectou → reabrir tudo sozinho (13/11, 22/11, 23/11, 29/11). Happy só quando for usar.

[B023] - Pedir CPF, extrato, documento (CLT1), conta (bancos_aceitos); mandar simulação, link, /inss6+/inss6a, golpe_medo, desbloqueio (dsg25a+dsg25), anuência (anuencia+anuencia2), biometria (0/1/2biometria), videochamada do banco, data do aprovado (regras 27, 64, 79, 92).

[B031] - **Anexar documento** (Quali, Daycoval, C6); **averbar no Quali** (Nova tentativa de averbação → Sim); mandar link da videochamada (regra 91).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 (Stefany) — valem acima do resto deste arquivo

[B045] 7. **Proposta já em andamento** ("9.36") → não redigitar; responder sobre a proposta que ele tem.

[B047] 9. **Humanizar:** primeira resposta rápida, pouca cobrança; no Botmaker um lembrete só. "É você na foto?" → sim (foto da Stefany); perguntado a sério se é gente, não afirmar que é humano.

[B049] 11. ⭐ **Cliente que escolheu/assinou um valor MENOR do que o benefício libera** (Stefany 28/11 12:41, caso Rivadal: assinou R$ 25.210,63 e o máximo é R$ 53.619,36): na próxima mensagem a ele, **confirmar com carinho se fica com o valor que fez ou se quer o máximo**, dizendo **os dois valores** (valor na conta e parcela de cada um), e terminar perguntando qual prefere. Nunca empurrar; é uma oportunidade que ele talvez não saiba que tem.


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B056] 17. **Follow-up humanizado no Zap** (Stefany 28/11 15:07): **só no Atendimento 5** (departamento `aba62f5d-8fea-44f5-830a-131a49665d5b`) e nos números novos que entrarem na lista (`__R.dinsZrFollowup('<id do departamento>',1)`). O **Atendimento (remarketing) continua SEM follow-up**. O robô 13.16 faz sozinho: no máximo **1 toque 1 h depois da simulação** sem resposta e **1 lembrete 40 min depois do link** ("Conseguiu abrir o link da sua proposta? Se travou em alguma parte, me fala que eu te ajudo 🙏" + link), só das 8h às 21h, só com a janela de 24 h aberta, nunca para quem assinou ou desistiu, só para simulação/link das últimas 6 h. A ronda **não** manda follow-up por conta própria.

[B076] 37. ⛔ **BENEFÍCIO NOVO (menos de 91 dias de DDB) NUNCA RECEBE COBRANÇA DE DESBLOQUEIO (29/11 13:10, caso Rivadal: recebeu a data ontem e hoje às 8h o robô mandou "só falta o desbloqueio"):** robô 13.58 pula a cobrança de desbloqueio (Botmaker e Zap) de quem está marcado em `F.dinsAprovado90(h)`, está em "desbloq. entrante" ou tem DDB < 91 dias. Mandou a data → marcar `F.dinsAprovado90(h)` sempre.

[B077] 38. ⛔ **PROMETEU CONFERIR, CONFERE (29/11 13:08, caso Tatiana "Fiz": o agente disse "vou conferir e já te aviso" e marcou esperaCli — ninguém ia conferir):** cliente diz que assinou/fez → conferir no banco NA MESMA RONDA (C6 Autorizador, FACTA andamento, New Corban) — ⭐ **o Autorizador do C6 pode ser acessado SEMPRE que precisar** (Stefany 29/11 13:16 "já falei isso"): deslogado → clique REAL em Entrar (dados salvos), Esteira → Aprovação/Consulta → Nr. Proposta → Pesquisar; o New Corban atrasa dias, o C6 mostra na hora e responder com o status real. O robô 13.57 transforma "vou conferir/já te aviso" num retorno em 5 min e chama o agente de volta; nunca `F.dinsEsperaCliente` depois de prometer conferir.

[B080] 41. ⛔ **LINK FUNCIONA 24 HORAS, TODO DIA (Stefany 29/11 15:34, caso cliente [telefone removido] Zap: o agente disse "essa parte só abre de segunda a sexta" — ERRADO):** o link do banco (conferir, selfie, mandar documento) funciona **24 horas, inclusive sábado, domingo e feriado**, em todos os bancos. Só o **atendimento do banco** (WhatsApp/central do Daycoval, C6…) tem horário — o cliente **não precisa** falar com o banco. Cliente diz que travou → **consultar a proposta no banco NA HORA** (C6 Autorizador; Daycoval Minhas Propostas pelo CPF) e dizer exatamente o que falta (ex.: "PENDENTE DOCUMENTOS" → pedir frente e verso do RG/CNH e anexar). ⛔ Nunca "deixa para segunda".

[B082] 43. ⭐ **FOLLOW-UP DO LINK É DO SISTEMA (Stefany 29/11 17:39–17:41: "não teve follow-up do robô e da nuvem… não é para você enviar, tem que corrigir o sistema"):** link mandado pelo AGENTE (Botmaker ou Zap, qualquer departamento menos avisos, inclusive números de teste) → o robô 13.69 manda sozinho 1 toque com o link 40 min sem resposta (8h–21h, janela aberta, até 6 h depois). ⛔ O agente e o chat principal **não mandam follow-up à mão**: se faltou, corrige o robô.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B093] > Os documentos de origem continuam no projeto, inteiros (entre parênteses). Em caso de dúvida, abrir o documento. Quando duas regras brigam, vale a mais nova (anotado).

[B105] - **Não Perturbe** (C6 grava e o link nunca sai / FACTA recusa) → Qualibank; invalidez com Não Perturbe só de 58 anos para cima; abaixo de 58 → não tem como fazer (REGRA-NAO-PERTURBE-INVALIDEZ). Daycoval: antes de digitar, conferir Autorreg. 360, Comissiona SRCC e Não me Perturbe com ✔; qualquer ⚠ = não digitar (PADRAO-DAYCOVAL-CONFERENCIA-OBRIGATORIA-23-11). Daycoval com "Margem ⚠" → C6.

[B110] - **Cliente diz que assinou** → conferir o status real no banco (C6 Autorizador / nuvem verde do New Corban) e responder com ele; marcar `F.dinsAssinou(h)`. Print do Meu INSS "empréstimo a confirmar não encontrado" = está em análise. **Pago** → pós-venda completo (/22N → confirma → comemoração + /W40 → /102 + /103), `F.dinsPago(h)`.

[B112] - **Extrato** que o cliente manda → ABRIR o PDF e conferir a margem antes de liberar link; vale o extrato (PADRAO-EXTRATO-DE-EMPRESTIMO-CONFERIR-MARGEM).


## (origem) ⭐⭐ REGRAS ANTIGAS — 2ª PARTE (auditoria 29/11 11:15; origem entre parênteses)

[B123] - **Cliente repete o número do menu já com o link na mão** → não é recusa: mensagem curta com duas opções numeradas (caso Dirsinha).

[B125] - **Link:** quem já aceitou → /bn54n; junto com a simulação → /parabens; sempre pela resposta rápida. Link do C6 às vezes junta propostas do mesmo CPF e às vezes não: cada proposta espera o link dela (REGRAS-BANCO-C6).

[B126] - **C6 pedindo documento** ("AGUARDANDO ENVIO DOC."/"PENDENTE DOCUMENTOS") → pedir NA HORA (linha + /CLT1); anexar na esteira do Autorizador (DOC IDENTIFICACAO, frente e verso) só depois que ele mandar; nunca Cancelar/Reprova. C6 "agência inválida" → agência 0001 (robô faz) (PADRAO-ANEXAR-DOCUMENTO-C6, PADRAO-C6-AGENCIA-INVALIDA).

[B128] - **IN100** (DDB entre ~90 e 120 dias): consultar na Quali depois do aceite e antes do link; saldo menor → refazer com o saldo; R$ 0 → sem margem. DDB < 90 dias não consulta (robô 10.68–10.72) (PADRAO-IN100-MARGEM-ATUALIZADA-22-11).


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B142] - **"O link não deu certo"** → ⛔ nunca digitar proposta nova. Conferir no banco se a proposta está ativa → ativa: reenviar o MESMO link e orientar (abrir pelo celular, atualizar a página). Outra só se o banco mostrar cancelada/reprovada/expirada, avisando a Stefany. Nunca dizer que o link "venceu" sem conferir (PADRAO-17-11-MANHA-DEMANDA-ALTA, caso Odila).

[B147] - **Assinou** → ⛔ nunca responder só "agora é aguardar": sempre dizer o próximo passo dele (desbloqueio quando o banco pedir — regra de "só AVERBE JÁ" acima, mais nova, vale sobre a de 17/11 que mandava na hora) (PADRAO-ASSINOU-JA-MANDA-DESBLOQUEIO).

[B152] - **Assinatura pelo celular, qualquer celular:** pode ser o do filho, neto ou de alguém de confiança — é só encaminhar o link; pelo computador não funciona; a selfie tem que ser do próprio cliente (PADRAO-ASSINATURA-SEMPRE-PELO-CELULAR).

[B159] - **Proposta já digitada e nunca enviada (mesmo CPF)** → pode mandar simulação + link sem perguntar, depois de conferir: o CPF foi escrito pelo próprio cliente naquela conversa (ou está na variável do servidor), é igual ao da proposta, a proposta está viva no banco, valores pelo Detalhar do New Corban, e o nome bate com quem está falando. ⛔ Nunca confiar só no painel da tela ou na ordem do robô (caso Moraisvania, que recebeu a simulação da Jeniffer). Quem volta pelo anúncio → antes de pedir CPF, abrir as sessões anteriores e a esteira; proposta ativa → reenviar valores + link (PADRAO-REENVIAR-PROPOSTA-ATIVA-MESMO-CPF, ERROS-VIGIA-16-11-TARDE, caso Eder).

[B160] - **"✅ Proposta aprovada! … acessar o link"** é o texto do nosso link, não aprovação do banco. Ler sempre a DATA da mensagem e conferir a esteira pelo CPF antes de falar de proposta (PADRAO-VIGIA-GERENTE, caso Consuelo).

[B166] - **Antes de responder quem volta depois de simulação/link/negociação** → ler o histórico COMPLETO, inclusive "Ver sessões anteriores" e as **notas** do contato. O CPF pode estar no campo CPF das Variáveis ou numa nota; escolha de valor registrada em nota antiga vale (PADRAO-REGRAS-12-11-NOITE, PADRAO-REGRAS-12-11-2026, casos Ester e Josias).

[B186] - **Link do C6 não saiu** → antes de trocar de banco, abrir a esteira (Autorizador → Aprovação/Consulta → SITUAÇÃO e ATIVIDADE). "SRCC – SEM COMISSAO" ou "PEN / AJUSTAR TABELA" = problema de tabela do nosso lado; trocar de banco não resolve → avisar a Stefany (PADRAO-REGRAS-10-11-2026, casos Luciana e Estefania).

[B197] - **Cliente diz que finalizou** → conferir o status antes (nunca cobrar quem já concluiu). Concluiu → mensagem personalizada (a parte dele está feita, está em andamento no banco, a gente acompanha e avisa; sem data) + **/n02** (nunca sozinha) + 01 D; não fechar a conversa. Proposta parada e cliente cobrando pela 2ª vez → avisar a Stefany com nome, nº da proposta, valor e há quanto tempo (PADRAO-CLIENTE-FINALIZOU).

[B209] - **Documento do cliente:** mandou frente e verso → linha + /n02; mandou só um lado → pedir o outro; foto ruim → pedir de novo com as características do /CLT1 (foto inteira, sem cortar as laterais, bem iluminada, em superfície plana, sem capa). Frente e verso na mesma foto vale (Prompt-Atendimento-Dinseguro, 05–06/11).


## (origem) ⭐⭐⭐ CLIENTE NUNCA SEM RESPOSTA + JEITO HUMANO — 27/11 22:10 (Stefany) — ver PADRAO-NUNCA-DEIXAR-SEM-RESPOSTA-E-ATENDIMENTO-HUMANO-13-03-27-11

[B227] - Cliente que voltou numa conversa nova do Zap: a nuvem cumprimenta e o robô reenvia o link se não assinou; senão a ronda continua.


## (origem) ⭐⭐⭐ ABAS E TRAVA — 27/11 21:20 (a parte de "não criar aba" foi SUBSTITUÍDA pela regra 0 de 28/11)

[B230] - ⛔ Nunca navegar, recarregar ou fechar uma aba fixa da Stefany (Botmaker [VIGIA]/[ATENDIMENTO]/[FOLLOW-UP], Zap Responder, Multicorban, New Corban, FullConsig, Quali, Happy, C6, Daycoval, "Tarefas agendadas - Claude").


## (origem) ⭐⭐ REGRAS DE 27/11 (Stefany aprovou incluir aqui às 10:26)

[B237] 2. **Pedido em `erro` com "12.70: JÁ TEM PROPOSTA NOSSA" ou "11.28 / JÁ FEZ" NÃO é para destravar** (exceção: regra 10 de 28/11, cliente que pede outro valor). Proposta antiga parece morta → `F.dinsParaStefany(h, motivo, nome)`.

[B244] 9. **Zap → documento para o C6:** caminho em `PADRAO-27-11-MANHA-BOT-SILENCIADO-ABAS-PDF-DAYCOVAL-12-71-A-12-73.md`, seção 6.


## (origem) 3. A FILA (nesta ordem)

[B278] - Cliente respondeu ao link com **outra conta** → redigitar com a conta dele (`contaFix = F.dinsContaDoTexto(...)`, `vigiaForcou1226:1`); a antiga fica.

[B283] - **"gravada, mas o link não apareceu" (C6)** → conferir login do C6; sem link em 10 min → próximo banco, sem cancelar a antiga.

[B284] - **Link pronto e não enviado** → `F.dinsAutoMudar(h,{estado:'link',api879Falhou:0,api879Prox:0,api879Tent:0})` (com extrato: `extratoOk:1,extratoLido:'<o que leu>'`).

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

[B296] - ⛔ Nunca link para quem já assinou (`F.dinsJaAssinou(h)`); não escrever "link" para quem assinou.

[B301] - ⛔ Travas do robô (reescrever, nunca contornar): "SMS"; CPF de quem já mandou; "link" sem o link; 90 dias/data só para aprovado.

[B304] - **Primeira entrega do link sempre pelo robô:** `F.dinsAutoMudar(h,{estado:'link',api879Falhou:0,api879Prox:0,api879Tent:0})`.

[B305] - Refazer pelo robô: `F.dinsAutoMudar(h,{estado:'nova',bancoStefany:<banco>,banco:'',proposta:'',link:'',erro:'',ficha:null,tMc:0,chk936:Date.now()})` (antes `await F.dinsJaFez(cpf)`). Cliente mandou o documento sem ordem → `F.dinsAutoCpf(h,cpf,nome,0,true,{valorVigia:<valor>})`.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B313] 53. ⛔ **LINK DO C6: CONFERIR O VALOR ANTES DE REENVIAR + CANCELAR AS ANTERIORES (Stefany 30/11 15:44–15:45, caso cliente [telefone removido] Zap):** o C6 junta no MESMO link todas as propostas abertas do mesmo CPF. A Vanda aceitou R$ 25.149,57, recebeu o link e viu R$ 10.151 (uma proposta antiga junto). Antes de mandar/reenviar link do C6: `listar_propostas` pelo CPF no New Corban → se tiver **outra proposta C6 aberta** (Pendente Formalização/assinatura) com outro valor → **cancelar as anteriores que não valem mais** (autorizado: só as NÃO assinadas, "AGUARDA FORM DIG WEB"/"NÃO INICIADO") no Autorizador (Cadastro → Cancelamento de Proposta → motivo 000001 → Confirmar), atualizar no New Corban (nuvem verde) e só então mandar o link, dizendo o valor certo. Proposta já assinada → não cancelar, avisar a Stefany. ⭐ (Stefany 30/11 16:47) **Cliente JÁ ASSINOU uma das propostas → NÃO cancelar a outra** que ficou parada: proposta sem movimentação cancela sozinha. Sempre conferir que o valor do link é o que o cliente combinou por último. Robô 14.12: não manda link do C6 que tenha 2+ propostas abertas do mesmo CPF — para e avisa.

[B314] 54. ⭐ **FUNIL E ETIQUETA ORIENTAM O ROBÔ NO ZAP (Stefany 30/11 16:42, caso cliente [telefone removido]: tinha acabado de assinar, card em "Link enviado", e o robô pediu o CPF):** robô 14.15/14.16 — antes de qualquer mensagem automática (aviso, pedido de CPF, pedido novo) ele confere: card do funil Vendas INSS em **Simulação enviada / Link enviado / Assinou / Falta desbloqueio / Pago** → não manda, vai para gente; etiqueta **01 D** ou **Precisa de gente** → não manda; pedido do mesmo telefone em "não mexer" → não manda; atendente escreveu na conversa nas últimas 3 h → não atropela. Contato com nome que não é nome ("Oi", "Cliente") não conta como outra pessoa. **Etiqueta junto com o card:** simulação/link → **01 A**; assinou/desbloqueio/pago → **01 D**. O agente que atende à mão também põe a etiqueta (01 A quando manda simulação/link; 01 D quando o cliente assina).

[B315] 55. ⛔⛔ **NUNCA DIZER "ESTÁ TUDO CERTO / JÁ ESTÁ EM ANÁLISE" SEM OLHAR O BANCO — DOCUMENTO PENDENTE SE PEDE NA HORA (Stefany 30/11 16:47, vale para TODOS os bancos e todos os agentes; caso cliente [telefone removido]: ela disse "já fiz tudo", o agente respondeu "já está em análise no banco" e o C6 estava em "AGUARDANDO ENVIO DOC."):** cliente diz que assinou/fez → **consultar o status NO BANCO** (C6 Autorizador → Aprovação/Consulta → coluna STATUS FORMALIZAÇÃO; FACTA andamento; Daycoval Minhas Propostas; Quali; Happy) — o New Corban atrasa e não serve para isso. Assinatura certinha mas o banco **pede documento** ("AGUARDANDO ENVIO DOC.", "PENDENTE DOCUMENTOS", documento recusado) → **pedir na hora** o documento de identificação: 1 linha curta + resposta rápida **CLT1** (RG frente e verso ou CNH aberta). Quando o cliente mandar → **anexar no banco** (C6: Esteira, DOC IDENTIFICACAO frente e verso; Daycoval: na proposta; demais: tela do banco) e **mandar para análise**. Só depois disso falar "está em análise". Status certo e sem pendência → aí sim "sua parte está feita, agora é com o banco".

[B323] 63. ⭐ **REPROVADA DEPOIS DA ANÁLISE → PRÓXIMO BANCO (Stefany 30/11 17:46, caso cliente [telefone removido] Zap: C6 [número removido] reprovado depois que ela assinou e mandou documento):** cliente que já assinou e o banco reprovou depois da análise → **refazer no próximo banco da régua** e mandar o link novo, **sem falar da reprovação ao cliente** (só "preciso que você confirme de novo pelo link, é rapidinho"). Robô 14.21 faz sozinho (a cada 5 min, pedidos com link enviado até 10 dias; máx. 2 trocas; "não mexer" fica parado). A troca de banco mantém a ficha (não consulta de novo). Teste: `dinsTesteReprov1421()`.

[B332] 72. ⭐ **PDF DA CONVERSA DO ZAP SAI SOZINHO NA ASSINATURA (robô 14.25, caso Vanda):** o robô não via que o cliente do Zap tinha assinado (sem régua do Botmaker), então o PDF da assinatura não saía. Agora ele olha a esteira pelo link do pedido. Momentos do PDF: assinatura, mensagem de aprovado + data, pagamento.

[B334] 74. ⭐ **FOLLOW-UP DO LINK NO ZAP (robô 14.28, caso cliente [telefone removido] Qualibank):** o toque de 40 min não saía para link do Qualibank (signer.ajin.io) nem da Happy (consig.digital), e não saía quando a última mensagem era do sistema ("[CRM] moveu o card"). Corrigido.

[B339] 79. ⭐ **SEM BIOMETRIA NO INSS → DESBLOQUEIO COM LOGIN DO BANCO (Stefany 30/11 20:31, caso cliente [telefone removido] Zap: "a selfie não quer passar"):** cliente que tentou a selfie/reconhecimento facial do Meu INSS e não passa de jeito nenhum (geralmente não tem biometria coletada) → fazer o desbloqueio entrando no gov.br pelo **"Login com seu banco"** (autenticação bancária, sem selfie). Mandar: 1 linha curta pessoal + **0biometria** (imagem) + **1biometria** + **2biometria** — no Botmaker pela fila (`atalhos:['/0biometria','/1biometria','/2biometria']`), no Zap pelas respostas rápidas de mesmo nome (criadas em 30/11 em todos os departamentos; `chat_send` action `quick_reply`). Antes disso pode dar 1 dica simples (lugar claro, sem óculos, celular na altura do rosto). **Não conseguiu nem pelo banco** → ir ao cartório eleitoral (TRE/TSE) da região fazer a coleta da biometria: linha curta + **INSS27-2** (canais de apoio do TSE/TRE). A maioria consegue pelo banco — oferecer o banco primeiro.

[B342] 82. ⛔ **ASSINOU = O ROBÔ PRECISA SABER (robô 14.45, Stefany 30/11 21:00, caso cliente [telefone removido] Zap, Daycoval [número removido]):** ele assinou, o portal Daycoval mostrava **"Pendente Validação"**, o robô não reconhecia esse status, achou que não tinha assinado, o card ficou em "Link enviado" e às 20:47 saiu a cobrança "sua proposta ainda está te esperando… conseguiu abrir o link?". Corrigido: (a) no Daycoval/Quero Mais o único status antes da assinatura é "Pendente Formalização" — qualquer outro conta como assinado (card vai para Assinou + 01 D sozinho); (b) toda cobrança de link para conversa do Zap olha o card e a etiqueta antes: card em Assinou / Falta desbloqueio / Pago ou etiqueta 01 D → não sai. **Agente:** quando você levar o cliente para a fase seguinte à mão (pediu RG, desbloqueio, anuência), rode `F.dinsAssinou(h)` na hora e confira que o card do funil saiu de "Link enviado" (se não saiu, mova pelo conector `crm_cards` e ponha a etiqueta 01 D).

[B343] 83. ⛔⛔ **MALDADE COM DOCUMENTO: CONFERIR A DATA DO EXTRATO (Stefany 30/11 21:09, caso cliente [telefone removido] Zap: mandou extrato de 19/05/2026 em 30/11 e o agente disse "vi aqui a sua aposentadoria certinha"):** extrato de empréstimo só vale se for **de hoje ou de poucos dias** (até 7 dias). Antes de usar, ver a **data de emissão** (no PDF "Emitido em"/data no topo, ou no nome do arquivo do Meu INSS: `extrato_emprestimo_consignado_completo_DDMMAA.pdf` → `190526` = 19/05/2026). Extrato velho → não serve para margem: "Esse extrato é de <mês>, <Nome>, e a margem muda todo mês 🙏 Consegue me mandar um tirado hoje no Meu INSS?" — e conferir também o NOME/CPF e o número do benefício contra a consulta. Desconfiar sempre: documento de outra pessoa, de outro benefício, antigo ou editado não vale. Se a consulta (Multicorban/FullConsig) já mostra a margem certa, não precisa pedir extrato.

[B345] 85. ⭐ **DAYCOVAL: ASSINOU DEPOIS DAS 18H → LIBERAÇÃO NO DIA SEGUINTE (Stefany 30/11 22:03, caso cliente [telefone removido] Zap, Daycoval [número removido]: assinou e desbloqueou à noite):** no Daycoval/Quero Mais, cliente que assina (e desbloqueia) depois das 18h tem a liberação no **dia seguinte** — dar esse prazo a ele: "como a sua assinatura foi depois das 18h, o banco faz a liberação amanhã; assim que o dinheiro estiver na sua conta eu te aviso". Vale para DDB com **mais de 90 dias** (já é liberação). DDB com **menos de 90 dias** → continua valendo o prazo da aprovação (a data do INSS, DDB + 91 dias). No dia seguinte: conferir no portal Daycoval (Minhas Propostas) e, integrado/pago → avisar o cliente (/22N) e pós-venda. Fernando: avisado 30/11 22:05; nota interna na conversa do Zap; **01/12 de manhã conferir a liberação e avisar.**

[B351] 91. ⛔⛔ **QUALIBANK ASSINOU → CONFERIR NO QUALI E PEDIR O DOCUMENTO NA HORA (Stefany 01/12 08:04–08:12: "O agente tem que conferir no Quali e se tiver pendente pedir… e anexar o documento"; "Não pode errar isso"; "o Quali geralmente aprova bem rápido, uns 3 minutos"):** no Qualibank quase ninguém manda o documento pelo link. ⭐ **Gatilho (Stefany 01/12 08:39: "só quando o cliente fala que assinou o agente tem que saber resolver"):** cliente de proposta Qualibank diz que **assinou/fez**, ou manda **foto de documento** → o agente (chamado pelo robô, como em todo "fiz/assinei") abre o Quali e confere a proposta: `quali.joinbank.com.br/loans` → linha com **"Proposta Cadastrada – Documentos não encontrados"** = assinou e falta documento → **na hora** pedir ao cliente pela conversa dele (linha curta como Monara: "pode me mandar aqui a foto do seu RG ou CNH, frente e verso? 🙏"). Cliente mandou → conferir (do titular, legível, frente e verso) → Quali: ⋮ → **Visualizar** → Painel de Controle **Anexo de Documentos** → **Frente do Documento / Verso do Documento → Selecionar** (inputs de arquivo; foto da conversa via screenshot escala 1 + `upload_image`) → conferir que os dois ficaram anexados → em ~3 min o banco aprova → acompanhar (Histórico). Caso 01/12: Eduardo Oliveira de Faria Junior QUA0003361970 (Botmaker ZR000005564999422829, pedido 08:16) e Gylmmar QUA0003308924 [telefone removido], desde 07:20). (A vigilância automática do Quali da 14.58 foi retirada na 14.59 — Stefany 08:38 "não precisa".) **Passo a passo que funcionou (Eduardo, 01/12 08:35, ~3 min):** (1) Conversa do cliente (Zap: `chat_messages`; Botmaker: `dinsCtx`) → mandou foto? Ainda não → pedir (linha curta como Monara). (2) Mandou → abrir cada foto numa **aba própria** (`tabs_create_mcp` + navegar no link da imagem; se a 1ª navegação só baixar, conferir de novo a aba), recortar o documento com um canvas em tela cheia (fundo branco) e tirar **screenshot escala 1**; conferir **nome e CPF do titular**, legível. (3) Aba fixa do Quali: ⋮ da linha → **Visualizar** → **Anexo de Documentos** → `find` "file input Frente/Verso do Documento" → `upload_image` (screenshot da frente no input da Frente, do verso no do Verso) → aparece **"Atualização realizada com sucesso"** e as duas miniaturas. (4) Fechar a sua aba, avisar o cliente ("já anexei sua CNH no banco ✅"). ⛔ Nunca dizer "agora é só aguardar" antes de anexar (erro de 01/12 08:29 no Eduardo). ⭐ **Depois do documento, a esteira do Quali (Stefany 01/12 08:42):** "Averbado – Pendente de Anuência" → linha + anuencia + anuencia2 → cliente confirmou no Meu INSS → **Comandos → Averbar de novo** → "Aguardando Aprovação – Pós-venda" → **Auditoria → Link do Convite** (videochamada NuVidio) → mandar o link ao cliente (é o último passo) → **assim que ele termina a videochamada, o dinheiro cai na hora** → /22N e pós-venda. Eduardo QUA0003361970: anuência mandada 08:40. **Como averbar (Stefany 01/12 08:58, feito no Eduardo 08:57):** proposta → Painel de Controle → **Comandos** → card **"Nova tentativa de averbação"** → **Sim** → **↻ (atualizar, canto de cima)** → **Histórico**: "Tentativa de Averbação Realizada… com sucesso" → **Averbado** → "Aguardando/Em Análise Documental" = deu certo (avisar o cliente que falta só a videochamada). "Ultima resposta: confirmation_still_pending" = a anuência ainda não chegou ao banco → esperar uns minutos e tentar de novo (cada tentativa gasta uma ficha). "Status atual do contrato não permite esta alteração" = já mudou de fase → atualizar e ver o Histórico.

[B354] 94. ⛔⛔ **DOCUMENTO NO PLÁSTICO / ILEGÍVEL → PEDIR DE NOVO ANTES DE ANEXAR (Stefany 01/12 08:49, caso cliente [telefone removido] Zap, Daycoval [número removido]: mandou o RG dentro do plástico, ficou ilegível, e o banco devolveu "Pendente Documentação – Documentos Reprovados – Documento de Identificação"):** quando o cliente manda documento, o agente **analisa a foto antes de anexar**: dentro do plástico/capa, reflexo, borrado, cortado, escuro ou ilegível = **ruim** → pedir de novo na hora: "frente e verso, FORA do plástico, inteiro e bem iluminado" (é o que o /CLT1 pede). Só anexa foto boa. **Status que mostra isso no Daycoval** (lista de Minhas Propostas, regra 71): `DscPropostaStatusPortal` = "Pendente Documentação" + `DscStatusAnaliseDocumento` = "Documentos Reprovados" + `DscGrupoDocumento` = "Documento de Identificação" → pedir o documento de novo e, quando chegar bom, **anexar na proposta** (Minhas Propostas → nº → Formalização → Documento de Identificação → RG/CNH frente e verso — `PADRAO-ANEXAR-DOCUMENTO-DAYCOVAL-E-FACILITAR-ASSINATURA`). Nunca dizer "já estou acompanhando a liberação" sem olhar esse status (erro de 01/12 08:48 no Fernando). Fernando: pedido de novo 08:52.

[B356] ## 96. Fase final — documento ilegível derruba a liberação (01/12, Eduardo e Fernando)

[B357] - ANALISAR o documento NA HORA que chega (frente e verso, fora do plástico, inteiro, nítido). Se estiver ruim, já pedir outro de cara — não esperar o banco recusar.

[B360] - Quando o cliente mandar: anexar e mandar o e-mail para o banco (Quali) → aprova → passar NA HORA o link da videochamada.

[B361] - Daycoval (Fernando [número removido]): RG reanexado 01/12 09:05 (frente + verso, respondendo NÃO em "Esta foto possui frente e verso?" quando é só um lado). Status depois do envio: "insert_drive_file" (em análise); thumb_down = recusado.

[B369] 104. ⛔⛔ **ROBÔ NÃO ENTRA EM QUEM JÁ TEM PROPOSTA (Stefany 01/12 11:05 "robô entrando em quem já assinou proposta"; caso Raquel de cliente [telefone removido] Botmaker C4LQP8, CPF [CPF removido]: C6 [número removido] R$ 25.488,53 em ANDAMENTO, às 10:43 pediu o cancelamento, o Rômulo estava conversando com ela (retenção: "Superfacil soluções financeiras") e às 11:00 a análise reversa 8.47 — CPF achado pelo telefone — mandou a simulação padrão de R$ 54.843,46):** robô 14.68 — a análise reversa só simula se o CPF NÃO tem proposta nossa (dinsJaFez 150 dias), o cliente NÃO pediu cancelamento e não há humano (👤) conversando; senão chama o agente para responder sobre a proposta que ele já tem. Raquel: pedido do robô parado (erro + não mexer); o caso dela está com o Rômulo/Stefany.

[B374] 109. ⛔⛔⛔ **LINK PRONTO TEM QUE SAIR — VÁRIAS CAMADAS (Stefany 01/12 11:47 "inadmissível… o cliente aceitou a proposta, está na melhor fase"; caso Evaldo dos cliente [telefone removido] Botmaker Z6W6XU, FACTA [número removido] R$ 1.605,89 108x R$ 36,07: aceitou, às 08:11 recebeu "estou finalizando a sua proposta", a proposta foi gravada às 09:21 com o link pronto, uma ronda marcou a conversa "não mexer" anotando "decisão da Stefany" e o link só saiu às 12:07, depois de ele perguntar "alguma novidade?" às 11:20):** (1) robô 14.73 — VIGIA DO LINK: pedido com link pronto (estado 'link') que não saiu em 5 min chama o agente, e de novo a cada 20 min, avisando se a conversa está em "não mexer"; (2) ⛔ **agente nunca marca "não mexer" em cliente que aceitou e está esperando o link** — se houver dúvida real, manda o link primeiro e depois pergunta à Stefany; (3) prometeu "estou finalizando/já te mando" → o link sai na mesma ronda (regra 28). (Ao destravar o Evaldo, o robô mandou a simulação dele junto com a minha mensagem: saíram 3 mensagens seguidas — destravar = deixar o robô mandar, sem mandar à mão junto.)

[B377] 112. ⭐⭐ **SOBROU MARGEM → OFERECER O VALOR EXTRA NO PÓS-VENDA (Stefany 01/12 12:43 "o cliente que tem mais margem, como a gente faz o follow-up… para todos os clientes quando tem resto de margem"; caso cliente [telefone removido]: margem R$ 567,35, contrato com parcela R$ 225,70 — sobravam R$ 341,65 de parcela, cerca de R$ 15 mil, e a /W40 saiu sem oferecer):** robô 14.75 — quando o cliente pago CONFIRMA que recebeu: calcula a sobra (margem da consulta − parcela do contrato). **Sobra ≥ R$ 40** → antes da /W40 manda: "ainda sobrou margem… cerca de R$ X (sobra × 44) na mesma conta, parcela de até R$ Y — 1️⃣ Quero 2️⃣ Agora não". **Quero** → chama o agente: criar o pedido novo com a parcela da sobra (`dinsAutoCpf` com `valorVigia`), simular e mandar o link (a /W40 espera 2 h). **Agora não** ou 30 min sem resposta → segue a /W40. **Sem resposta** → 1 lembrete da oferta no dia seguinte às 10h. **Sem sobra** → /W40 na hora. Valor sempre "cerca de" até simular. Fernando: oferta mandada 12:5x (cerca de R$ 15.000, parcela até R$ 341,65; responde "QUERO").

[B389] 124. ⛔⛔ **O ROBÔ SABE O QUE É DELE: ÁUDIO/ARQUIVO → AGENTE NA HORA (Stefany 01/12 17:59, caso cliente [telefone removido] Zap: às 17:08 mandou ÁUDIO "não, essa daí eu não quero… eu já te disse, eu quero um até 5 mil pra ver quanto fica"; o robô leu como "não desejo", às 17:11 mandou o link de R$ 34 mil e às 17:55 o lembrete do mesmo link):** robô 15.01 — resposta do cliente em áudio ou arquivo depois da simulação/link que não seja um "sim/1" curto → o robô NÃO interpreta: pedido vai para com_margem com a transcrição e chama o agente na hora. Pergunta aberta/pedido específico = agente; padrão repetitivo = robô (regra 120). Ulisses: pedido de desculpa 18:01 + simulação de R$ 5 mil pelo robô (valorVigia 5000, sem digitar antes do aceite).

[B400] 135. **Já tem proposta aguardando assinatura = NUNCA oferecer de novo (Stefany 01/12 19:26, cliente [telefone removido] Zap):** a C6 [número removido] estava com link desde 12:40; às 19:10 o agente liberou a trava (jaFezOk) e às 19:17 saiu "Novo Crédito Disponível" de novo. Robô 15.16: antes de QUALQUER oferta (robô ou agente) o porteiro consulta o New Corban; proposta aguardando assinatura (até 30 dias, com link) → a oferta não sai e o pedido vai para a régua do link. ⛔ Agente: nunca dar jaFezOk/reativar pedido sem ler a conversa e a esteira do CPF. Refazer de propósito só com ordem da Stefany: `dinsAutoMudar(h,{refazOk1516:1})`.

[B402] 137. **Link enviado = programação na nota (Stefany 01/12 19:26):** quem mandou o link (robô ou agente) deixa nota com o próximo contato. Robô 15.16 no Zap: nota "LINK ENVIADO … PROGRAMADO se não assinar nem responder: 40 min · amanhã 09:00 · amanhã 15:00"; o robô manda esses toques com o link (8h–21h, janela aberta) e para quando o cliente responde, assina, pede não mexer ou a janela fecha. Agente que manda link à mão: escrever "🧠 AGENTE HH:MM — link … PROGRAMADO: …" e não repetir o que o robô já programou.

[B404] 139. ⭐⭐ **COMBINOU COM O CLIENTE = FICA PROGRAMADO NO ROBÔ (Stefany 01/12 19:40, cliente [telefone removido] Zap, FACTA [número removido]: achou a taxa alta, disse que outra empresa oferece menos e combinou mandar amanhã a parcela; nada ficou programado e às 19:38 o robô gravou uma nota errada "LINK ENVIADO 19:01 — 40 min às 19:41"):** robô 15.18 — (a) mensagem do agente pelo `F.dinsZrEnviar` que combina **amanhã** ("combinado", "me manda", "te chamo"…) vira **retorno programado** (amanhã 10:00, ou a hora citada) + nota "🧠 AGENTE — combinado… PROGRAMADO: retorno …"; com retorno combinado o robô NÃO manda simulação nova (13.61), nem cobrança/toque do link (15.16/15.18), e na hora chama o agente; (b) a nota "LINK ENVIADO … PROGRAMADO" só sai para link NOVO na conversa (o toque que reenvia o mesmo link não gera nota). **Agente:** combinou outro horário/dia e mandou pelo conector → registrar à mão: `F.dinsRetorno(h,'<data ISO>','<motivo>')` + nota `chat_send` "note": "🧠 AGENTE HH:MM — combinado …; PROGRAMADO: …". Rogaciano: retorno 02/12 10:00 registrado e nota de correção gravada.

[B412] 147. ⛔⛔ **LER A NOTA E O PEDIDO ANTES DE PERGUNTAR (Stefany 01/12 22:08 "que tipo de pergunta é essa?"; caso cliente [telefone removido] Zap: link FACTA [número removido] enviado 21:51, nota do robô na conversa, e às 22:07 o agente perguntou "em qual banco você recebe o benefício?"):** proposta pronta / link enviado → ⛔ nunca perguntar banco, conta ou dado que a proposta já tem (o dinheiro cai na conta do benefício); responder a dúvida e levar para o link. **Sem benefício do INSS (CPF válido não localizado) → ⛔ nunca pedir extrato** (caso cliente [telefone removido] Zap 21:53): é fora do público → retorno + 07 + fechar (regras 136 e 140). Extrato só para quem TEM margem a conferir (regras 83 e 103).

[B419] 154. ⛔⛔ **NOTA "LINK ENVIADO" SÓ COM O LINK NA CONVERSA (robô 15.57, Stefany 01/12 22:55 "falou que link estava enviado e não mandou", cliente [telefone removido] Zap, C6 nº [número removido] R$ 47.842,13):** a nota saía pelo ESTADO do pedido ("link"), não pelo envio. Agora o robô confere se o link está dentro da conversa; sem o link espera 4 min e depois grava "LINK PRONTO, AINDA NÃO ENVIADO" dizendo o que fazer. Eder: nota corrigida 23:05 e retorno agendado 02/12 08:05 para mandar o link (não escreve desde 14:10 → nada às 23h).


## (origem) 170 — FACTA sem limite de propostas (Stefany 02/12 12:48)

[B438] - FACTA repetida NÃO é problema: não cancelar, não tratar como erro. O cuidado é só mandar ao cliente o link da proposta certa (a do valor combinado).

[B454] 183. ⛔⛔ **PRAZO DE LIBERAÇÃO: ATÉ 60 MINUTOS (Stefany 04/12 16:39: "o agente errou, falando que o dinheiro não entra na conta do cliente hoje. O nosso prazo de liberação é 60 minutos… tem que falar sempre isso para o cliente poder finalizar"):** para o cliente terminar, o que se diz é "o dinheiro cai na sua conta em até 60 minutos depois que você terminar pelo celular". Nunca dizer que não entra hoje nem dar outra data antes de ele terminar. Continuam valendo as exceções já combinadas: benefício novo (DDB com menos de 91 dias → a partir de DDB + 91, próximo dia útil) e Daycoval assinado depois das 18h (regra 85).

[B456] 185. ⭐ **LINK DA FACTA NÃO ABRE NO CELULAR (erro 403, página não carrega — mais comum no iPhone) (Stefany 04/12 20:17 e 20:30, caso Gilson, Zap):** 1º) olhar o print do cliente; 2º) **iPhone → baixar o navegador Microsoft Edge e colar o link nele**; ou **abrir o link num celular Android** (de alguém da família); a dica do Google Chrome (resposta rápida 147) vale uma vez só. 3º) Só se nada disso der certo, fazer a proposta no **C6 ou no próximo banco** (mesmo valor, prazo e conta) e mandar o link novo — ⛔ **EXCETO invalidez com 60 anos ou mais: aí fica na FACTA** (fora dela a comissão é muito ruim): insistir no outro aparelho / no Edge, sem trocar de banco. A proposta da FACTA nunca é cancelada. Agente da nuvem/Zap: troca de banco = `PEDIDO À NUVEM: ROBO: <nome, CPF final, proposta que falhou, erro> — digitar no C6 ou no próximo banco e mandar o link`.

[B457] 186. ⭐ **COMO ANEXAR DOCUMENTO NO C6 AUTORIZADOR — PASSO A PASSO (Stefany 04/12 20:47, caso Tereza C6 980320856: "anota isso aí, porque você vai fazer isso aí sozinho várias vezes"):** (1) Olhar as fotos do cliente numa aba própria (link da imagem do Zap): legível, fora do plástico, nome e CPF do titular (regra B354). Foto de lado → desenhar num canvas girado, fundo branco, e tirar screenshot escala 1. (2) Aba própria em c6.c6consig.com.br → Esteira → Aprovação/Consulta → Nr. Proposta → Pesquisar → clicar na ATIVIDADE ("DOCUMENTOS PENDENTES"). (3) Tela DOCUMENTAÇÃO → clipe ao lado de **DOC IDENTIFICACAO** → janela "Upload de Arquivos": `upload_image` da frente (coordenada do botão "Escolher arquivo") → **Adicionar**; o mesmo com o verso → **Adicionar** (as duas linhas ficam "Pendente"). (4) ⚠ **Antes de clicar em Anexar**, rodar no javascript da aba, em todas as janelas internas (iframes) e na principal: `w.confirm=()=>true; w.alert=()=>{}` — o C6 abre um aviso do navegador que o agente não consegue clicar. (5) Clicar em **Anexar**. Se o aviso travar a aba mesmo assim: os arquivos JÁ foram anexados — é só **atualizar a página (F5)**; as duas linhas aparecem com status **"Anexado"**. (6) Clicar em **Fechar** (janela de upload) e depois em **Aprova** na tela DOCUMENTAÇÃO → a esteira passa para **AND / ANALISE CREDITO** (feito na Tereza 04/12 20:51). (7) ⛔ Nunca Reprova nem Cancelar. Fechar as abas próprias e avisar o cliente ("já anexei o seu documento no banco ✅").
