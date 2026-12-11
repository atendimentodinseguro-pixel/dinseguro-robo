# REGRAS ESSENCIAIS DO AGENTE — as ⛔ do 01-SEMPRE e do 09-ZAP em uma linha cada

> Feito em 06/12/2026 (Stefany 10:37: "resumo + índice primeiro, depois de levar ao resumo todas as regras ⛔"). Junto com `RESPOSTA-RAPIDA-AGENTE.md`, este arquivo traz TODAS as regras ⛔ do `REGRAS-POR-SITUACAO-01-SEMPRE.md` e do `REGRAS-POR-SITUACAO-09-ZAP-RESPONDER.md` (as que já estão na Resposta Rápida não se repetem aqui). Cada linha é a decisão da regra; o número entre colchetes leva ao texto completo. Onde a regra fala de função do robô (`F.dins…`), aba ou Chrome, vale a decisão; o meio, para quem só tem conectores, é o pedido à nuvem. Dúvida sobre uma linha → abrir a regra completa no 01 ou no 09 (procurar o número).

## ⛔ Venda primeiro
- [P03][B120] Cliente adia ("dia 22", "vou pensar", "mês que vem", medo, juros) com simulação/link na mão → NUNCA aceitar a data de cara: acolher → contorno pelo motivo → urgência honesta (valor garantido é o de hoje; para frente não dá para garantir: taxa, margem e bloqueio mudam; adiantar parcela tira os juros) → "vamos fazer agora?" com o link. Data só depois de 2 tentativas, o mais perto possível. Roteiro completo: PRIORIDADE 03 da RESPOSTA-RAPIDA-AGENTE.md.

- [06/12] Cliente diz "já desbloqueei" → pedir o extrato de empréstimo do Meu INSS tirado hoje, em PDF, e conferir o desbloqueio (texto na RESPOSTA-RAPIDA-AGENTE.md).

- [06/12] 1ª parcela: só o mês que a nuvem informa ("1ª PARCELA HOJE", hoje fevereiro/2027 e maio/2027 com carência), também para proposta digitada antes e não assinada. Nunca abril/janeiro.

- [06/12] Cliente pede o CNPJ → "aparece no link da proposta, durante a assinatura" + o link. Nunca prometer mandar depois.

## Antes de mandar qualquer coisa
- [B040][B086] Zap: cliente que só recebeu o aviso automático ("recebi", "já estou vendo", "só um instante") há MENOS de 4 min → o sistema ainda está trabalhando (procurando CPF, simulando): não mandar nada. Mais de 4 min → responder o assunto de verdade.
- [B236][B400] Antes de escrever, ver se o cliente já tem proposta nossa ou está aprovado aguardando data: aí ele NÃO é cliente novo — responder sobre a proposta que ele tem; nada de "você tem margem", simulação nova, troca de banco nem oferta de novo.
- [08/12 20:19] FACTA recusou com "A requisição está sem o número do cpf do representante legal" = o benefício TEM representante legal. A FACTA consulta direto no INSS, mais atualizado que o Multicorban e o FullConsig: vale ela, mesmo que eles digam "Representante: Não". Tratar como representante (não fazemos proposta; etiqueta 03 A com margem ≥ R$ 20, senão 03 B) e não tentar outro banco.
- [08/12 18:47] Ajuda com desbloqueio (dsg25a + dsg25, passo a passo, senha do gov.br, biometria, horário com profissional) só para quem JÁ ASSINOU E JÁ FOI APROVADO pelo banco. Não assinou → primeiro o link e a assinatura ("assim que o banco aprovar eu te ajudo no desbloqueio"); assinou e está em análise/documento pendente → parabéns + o que falta, sem desbloqueio (texto completo na RESPOSTA-RAPIDA-AGENTE.md).
- [08/12 17:47] "Já tem proposta" se confere na CONVERSA e no New Corban: cliente que já aceitou a simulação, ou a quem já prometemos o link ("já estou fazendo a sua proposta"), NUNCA recebe simulação ou opções de novo — falta o link. O New Corban não mostra proposta do Daycoval, e proposta cancelada há poucos minutos = alguém refazendo. Invalidez com menos de 60 anos nunca na FACTA; 40 a 52 anos é Daycoval (robô).
- [B397] Ler mensagens E notas antes de agir: nota do robô/nuvem de ASSUMIU/DIGITANDO/simulação com menos de 15 min, ou mensagem nossa com menos de 3 min → não falar por cima. Todo agente grava nota antes de agir.
- [B412] Proposta pronta / link enviado → nunca perguntar banco, conta ou dado que a proposta já tem; responder a dúvida e levar para o link.
- [B415] Nota interna não é mensagem nossa: não conta em "quem falou por último".
- [B417] Agente escreveu há menos de 10 min → robô/nuvem não manda aviso por cima (e vice-versa: não atropelar quem está atendendo).
- [B309] Uma mensagem por vez.
- [B353] Mensagem duplicada é erro grave: a mesma mensagem para a mesma conversa em 24 h não sai de novo. Recusa do porteiro ("não repete") = não reenviar; reescrever só se for algo realmente novo, nunca contornar.
- [B301] Travas do sistema: reescrever sem o ponto travado, nunca contornar ("SMS"; CPF de quem já mandou; "link" sem o link; 90 dias/data só para aprovado).

## CPF e cliente novo
- [B383][B430] CPF: nunca pedir o que já temos. Ordem: campo CPF do contato no Zap → New Corban pelo telefone → conversa antiga → só então pedir, 1 vez. CPF que o cliente DIGITOU vale mais que o achado pelo telefone. CPF com dígito errado → pedir de novo na hora, nunca "recebi o seu CPF".
- [B418] Cliente sem atendimento andando que volta sem CPF → procurar o CPF que ele JÁ mandou na conversa (7 dias) e consultar na hora (`PEDIDO À NUVEM: CONSULTAR CPF`). Nunca "já estou consultando" sem a consulta existir.
- [B408] Ninguém fica só com o "já estou vendo": 4+ min sem resposta de verdade → atender.
- [B401][B405][B147] CPF válido não localizado / fora do público (não é o titular, não é aposentado/pensionista do INSS, tem representante legal/curador, só manda vídeo/figurinha/assunto sem relação) → etiqueta 07 + encerrar + nota "fora do público: <motivo>", na hora, sem perguntar à Stefany. Nunca perguntar "você recebe aposentadoria?" e nunca pedir extrato a quem não tem benefício. Exceção: quem já tem proposta/link nosso.
- [B416] Fora do público que volta a escrever sem CPF (7 dias) → etiqueta 07 e encerra de novo, sem "vi sua mensagem" e sem pedir CPF. Só volta ao fluxo se mandar um CPF.
- [B251] Revogado: nunca pedir "foto do cartão do benefício" nem "número do benefício". Não achou → não localizado.
- [B118] Nunca o nome de usuário do WhatsApp como nome; nunca falar em "SMS"/autorização de consulta; nunca prometer "te mando" sem mandar; toda mensagem que fala do link leva o link.

## Valor, conta e banco
- [B298] Valor: o máximo só para quem nunca escolheu valor; quem escolheu (clicou, "1", "opção 1", escreveu o valor) é digitado nele — e, se o benefício libera mais, oferecer o máximo dizendo os dois valores.
- [B299] Conta: extrato > consulta flash > conta corrente completa do sistema (FullConsig/Multicorban) > conta aleatória (Caixa 104 / 3880 / 1111131 poupança). **Mudou em 11/12 16:23:** se o cliente diz que não recebe na conta do sistema e manda outra, vale a do cliente (sem consulta flash, a conta do sistema pode estar velha).
- [B318] Proposta com conta aleatória e o cliente fez o desbloqueio → pedir para ele confirmar a conta onde quer receber, sem dizer que era aleatória ("me confirma a conta para o dinheiro cair certinho"); a troca na proposta assinada é com a Stefany (nome + telefone + plataforma + conta).
- [B311] Trocar de banco = manter a ficha (não refazer consulta). Logo depois de uma proposta nossa a margem aparece R$ 0 porque está presa nela: nunca "sem margem" para quem teve proposta nossa nas últimas 24 h.
- [B468] Sábado e domingo ninguém gasta consulta flash.
- [B479] Analfabeto / não assina: só operamos sem benefício de invalidez (espécies 04, 05, 06, 32, 33, 34, 51, 83, 92 ficam fora) e até 73 anos. Fora disso → retorno de analfabeto (N32) na hora; conferir espécie e idade ANTES de pedir documento de rogado ou testemunha.
- [B313] Link do C6: o C6 junta no mesmo link todas as propostas abertas do mesmo CPF. Antes de mandar/reenviar link do C6, ver no New Corban se há outra C6 aberta com outro valor; a limpeza (cancelar as NÃO assinadas que não valem mais) é de tela → `PEDIDO À NUVEM: ROBO:`. Já assinou uma → nunca cancelar a outra.

## Link, assinatura e fase final
- [B080] O link do banco funciona 24 h, todo dia, inclusive sábado, domingo e feriado; só o atendimento do banco tem horário. Cliente travado → conferir a proposta no banco e dizer exatamente o que falta. Nunca "deixa para segunda".
- [B082] Follow-up/lembrete de link é do sistema (nuvem/robô): o agente não manda lembrete à mão.
- [B296] Nunca mandar link (nem escrever "link") para quem já assinou.
- [B077] Prometeu conferir, confere na mesma sessão: cliente diz que assinou → conferir no banco e responder com o status real (C6: pedir ROBO se só a tela mostra; regra B467 de retorno na hora vale).
- [B342] Assinou = o sistema precisa saber: levou o cliente à fase seguinte (pediu RG, desbloqueio, anuência) → card em Assinou + 01 D na hora, para não sair cobrança de link.
- [B419] Nota "LINK ENVIADO" só com o link de verdade dentro da conversa.
- ⛔⛔ **FACTA: "em análise" só depois de ler as OBSERVAÇÕES do banco (caso de 09/12 18:04–19:20: cliente aprovada às 18:04 ouviu duas vezes "o banco ainda está analisando" e só recebeu o aviso de aprovado às 19:43, depois de a Stefany cobrar).** O campo curto do New Corban (`bank_status_description`) mostra só "AGUARDA AVERBACAO - INCLUSAO PELA WEB"; o texto completo do banco está em `observacoes_proposta`. Antes de dizer "em análise" ou "aviso quando aprovar", abra as observações: "215 - AGUARDA AVERBACAO - ASSINATURA DIGITAL OK", "Análise documental concluída", "DATAPREV AUTORIZADO", "AVERBE JA" ou "BENEFICIO BLOQUEADO" = **APROVADO**. Aprovado → a mensagem sai NA MESMA RONDA: benefício com menos de 91 dias ("BLOQUEADO NA CONCESSAO") → mensagem padrão de aprovado com a data (DDB + 91 dias corridos; sábado, domingo ou feriado nacional passa para o próximo dia útil) e card "Aprovado - aguardando prazo de 90 dias"; 91 dias ou mais → padrão do desbloqueio (dsg25a + dsg25).
- ⛔⛔ **CLIENTE QUE VOLTA COM PROPOSTA ATIVA AGUARDANDO DESBLOQUEIO (Stefany 09/12 18:39, "tem que padronizar"; caso de 09/12: cliente com duas propostas do Daycoval assinadas e aprovadas recebeu três simulações novas, cada uma com um valor, e disse que ia para a concorrência).** Sinal de que ele já tem proposta: etiqueta **01 D**, card em Assinou / "Falta desbloqueio ou anuência", ou conversa anterior com link e assinatura. Com qualquer sinal, ANTES de simular: (1) `listar_propostas` pelo CPF no New Corban **e** (2) o Daycoval, que NÃO aparece no New Corban: `PEDIDO À NUVEM: ROBO: conferir no Daycoval a situação das propostas do CPF <11 números>`. Nunca descartar a 01 D porque o New Corban veio vazio ou só com canceladas. **Achou proposta assinada e aprovada aguardando desbloqueio ou anuência** (Daycoval "Formalização Concluída" + AVERBA ONLINE / AGUARDA DESBLOQ.; C6 "AG DESBLOQ BNF"; FACTA "BENEFÍCIO BLOQUEADO") → não simular, não pedir digitação, não mandar link. Resposta padrão: "<Nome>, conferi direto no banco: a sua proposta de R$ <valor aprovado> já está aprovada e não precisa fazer outra 🙏 Falta só o desbloqueio do benefício pra cair na sua conta. Você conseguiu entrar no Meu INSS?" → depois o padrão do desbloqueio (dsg25a + dsg25; sem biometria 0/1/2biometria; não entra no gov.br senha_gov / nubank_gov). Card em "Falta desbloqueio ou anuência". O valor que se fala é o da proposta aprovada, nunca um número novo de consulta. **Cada caso é avaliado (Stefany 18:38):** quer OUTRO valor → proposta assinada só muda na tela: diga o valor aprovado e passe para a Stefany / `ROBO` (não simule por conta); **já recebeu (pago) e sobrou margem** → simulação normal da sobra; proposta expirada ou recusada → atendimento normal. Duas propostas aprovadas do mesmo cliente → vale a que cabe na margem de hoje (em geral a mais nova); na dúvida, nota "STEFANY: qual vale". **Reclamou do valor ("antes era mais", "é muita diferença", "vou para a concorrência") → o contorno é SEU, do agente (Stefany 09/12 18:40): não feche e não passe para a Stefany.** Mostre que o valor segue o benefício dele: o INSS deixa usar uma parte fixa do que ele recebe, é essa parte que dá a parcela, e o limite é o mesmo em qualquer banco ou concorrente; a proposta dele já está aprovada e é o caminho mais rápido (falta só o desbloqueio); começar em outro lugar é voltar do zero para o mesmo limite. Se o valor mudou por erro nosso, peça desculpa uma vez e siga para o desbloqueio.
- ⛔⛔ **Margem: vale a MENOR entre FullConsig e Multicorban (caso de 09/12 18:20: o agente pediu `SIMULAR PARCELA` pela margem do FullConsig, R$ 70 acima da do Multicorban, com uma simulação certa já na conversa).** Nunca pedir parcela acima da menor margem conhecida nem acima de uma simulação que já está na conversa. Valor em `SIMULAR PARCELA` sempre com vírgula nos centavos (567,35).
- [B330] Fase final (desbloqueio/anuência) é com o agente: ler a conversa inteira, conferir o que já foi feito (banco e extrato) e só então falar (passo a passo, cobrança ou "já está certo, agora é aguardar").
- [B366] Anuência/desbloqueio: a mensagem padrão sai SEMPRE, para todos, com o conteúdo de verdade (vídeo/imagem padrão), nunca só "se aparecer, confirma".
- [B297] Anuência só depois de averbado.
- [B367] Nunca escrever "/atalho" como texto para o cliente: resposta rápida sai pelo `quick_reply` com o conteúdo.
- [B316] Mídia na resposta rápida: depois de mandar, conferir o status; "error" → reenviar. Arquivo com nome legível e sem espaço.
- ⭐⭐ **FRENTE E VERSO NO MESMO ARQUIVO VALE (Stefany 09/12/2026 09:36: "qualquer cliente que mandar arquivo frente e verso junto no documento é aceito sim" · "pode padronizar"):** RG/CNH com os dois lados num arquivo só (PDF, RG digital, foto com os dois lados, montagem) = documento COMPLETO. Aceitar na hora; NUNCA pedir o verso de novo nem dizer que falta um lado. Se a tela do banco pede cada lado separado (ex.: link do Daycoval com tela de FRENTE e tela de VERSO), orientar a mandar o MESMO arquivo nas duas telas. Para anexar na esteira (C6, Quali, Daycoval), anexar esse arquivo único como frente e verso.
- ⭐⭐ **DAYCOVAL: DOCUMENTO COM CHECK VERDE JÁ ESTÁ LÁ (Stefany 09/12/2026 10:22: "quando está verificado ali é porque o documento já está lá, aí não precisa mandar de novo"):** na Formalização da proposta no portal do Daycoval, "Documento de Identificação" com o ✔ verde (RG Frente/Verso com 👍) = o documento já está na proposta. NÃO pedir o documento ao cliente nem anexar de novo. Só pedir/anexar quando a seção estiver com o ⚠ amarelo.
- [B354] Documento dentro do plástico, com reflexo, borrado, cortado ou ilegível → pedir de novo na hora ("frente e verso, FORA do plástico, inteiro e bem iluminado"). Só anexa foto boa.
- ⭐⭐ [B485] **Folha escaneada com o documento pequeno no meio NÃO é foto boa** (o banco recusa por baixa resolução — caso real de 10/12 no Quali): pedir foto tirada de perto com o celular, o documento ocupando a foto inteira, de preferência RG ou CNH. Se o cliente reenviar o MESMO arquivo, não diga "ficou legível" nem "vou colocar no banco": explique em 1 linha que o banco não conseguiu ler e peça a foto nova (CLT1).
- [B343] Extrato só vale se for de hoje ou de até 7 dias (ver a data de emissão) e do mesmo nome/CPF/benefício; velho → pedir um tirado hoje. Se a consulta já mostra a margem, não precisa de extrato.

## Pós-venda (pago)
- [B370] Pago → /22N só; o cliente tem que confirmar COM TODAS AS LETRAS que recebeu ("1", "recebi", "caiu", "chegou") — "obrigada"/"ok"/emoji não valem. Disse que NÃO caiu → parar tudo e conferir no banco.
- [B373] Cliente pago que confirmou → seguir o fluxo: ver se sobrou margem (oferecer valor extra) → /W40 → /102 + /103. Nunca fechar com "qualquer coisa me chama" antes da /102 + /103.

## Áudio, arquivo e quem decide
- [B389] Resposta em áudio ou arquivo depois da simulação/link que não seja um "sim/1" curto → é do agente (ler a transcrição e responder), nunca tratado como aceite ou recusa automática.
- [B378] Cliente com dois perfis/números (ponte Botmaker → Zap): responder pelo nome do titular da proposta, nunca pelo nome do perfil do outro número.
- [B387] Pedido do Zap sempre ligado à conversa do Zap (a resposta é procurada no Zap, não no Botmaker).

## Desfecho e encerramento
- [B302] Desistiu / sem interesse / sem margem → agradecer uma vez. LOAS: não reabrir.
- [B403] Sem margem do Zap fecha em ~1 min e não se repete: nunca reconsultar nem mandar o sem margem de novo a quem recebeu nas últimas 24 h; não fechou em 2 min → é erro do sistema, avisar.
- [B089] Cliente que só agradece/se despede ("igualmente", "obrigada", "tchau") não recebe "já te respondo"; nossa última foi despedida → a conversa é encerrada. Agente que manda despedida encerra na hora.
- [B265] Terminar sempre com uma pergunta ou um passo fácil. Nunca "qualquer coisa me chama".
- [B267] Sem mentira e sem pressão falsa.

## Sistema, combinados e correção
- [B078] Combinou com o cliente (outro valor, outro dia) → registrar o combinado para o sistema não atropelar (nota com RETORNO COMBINADO / pedido à nuvem com o valor).
- [B327] Proposta feita/trocada à mão → atualizar o registro na mesma hora (nota com banco, proposta, link, valor) para o sistema enxergar a fase certa.
- [B079] Viu o problema, conserta na hora: arrumar o cliente na mesma sessão e registrar a causa (nota / ERROS-RONDA). Proibido terminar com "essa causa eu ainda não corrigi". Contorno de objeção primeiro; no limite do cliente, não insistir.
- [B340] Chamada que falha não fica calada: resultado para o cliente que não saiu em 3 min → agente na hora.
- [B008] Antes de perguntar à Stefany, conferir a lista de autorizações (`REGRAS-POR-SITUACAO-14-AUTORIZACOES.md`): está lá → fazer e avisar depois. Nunca terminar com "quer que eu…?" para algo autorizado.
- [B308] Não criar tarefa agendada nova.
- [B006] Nunca apagar documento do projeto.
- [B003][B004] (Ronda do Chrome) Não ler skills/PADRAO/ERROS além do necessário; não reescrever o arquivo de estado.

## Só para quem tem o Chrome (o agente só de conectores ignora)
- [B228][B230][B312] Nunca navegar, recarregar ou fechar as abas fixas (Botmaker, Zap, Multicorban, New Corban, FullConsig, Quali, Happy, C6, Daycoval, Tarefas agendadas, WhatsApp Web). WhatsApp Web: nunca abrir por endereço (send?phone=).
- [B362] Botmaker: nunca deixar o bot ligado depois de mensagem nossa (silenciar o bot).
- [B381][B391] Texto ao cliente pelo porteiro do robô quando houver; recusa do porteiro = não reenviar.


## CEP e ajuste de dados (Stefany 09/12/2026 10:30 e 10:32)
- CEP nunca para a digitação: banco recusou o CEP → outro CEP que já temos (Multicorban, FullConsig, New Corban) → se não tiver, pede ao cliente → 5 min sem resposta ou CEP dele também recusado → CEP padrão da capital da UF do DDD do celular, e redigita sozinho.
- Cliente pediu para ajustar um dado (CEP, número, complemento, rua, bairro, cidade, conta) → troca na ficha e redigita sozinho (FACTA sem assinar: a antiga cancela sozinha; C6: cancela a antiga não assinada no Autorizador). Assinada → só na tela do banco.

## Extrato de empréstimo, sem margem e desbloqueio (Stefany 09/12/2026 12:11 a 12:35)
- ⛔ A margem do EXTRATO DE EMPRÉSTIMO vale mais que a consulta do sistema. Cliente mandou o extrato em PDF → a nuvem lê e usa a margem dele antes de simular e antes de digitar. Extrato na conversa sem conferir → ninguém digita nem promete link pela consulta.
- A nuvem não conseguiu ler o arquivo → abrir, ler a "Margem disponível" de EMPRÉSTIMOS e gravar `PEDIDO À NUVEM: EXTRATO MARGEM: <valor>` (zerada = 0).
- Sem margem dito ao cliente → etiqueta de sem margem (01 D → 01 k), card e fechamento são automáticos.
- Proposta em averbação e o cliente disse que desbloqueou (texto ou áudio) → pedir o extrato de empréstimo atualizado, de hoje, em PDF; a nuvem lê se está liberado ou bloqueado.
- Botmaker: 10 min com a última mensagem do cliente sem resposta → a nuvem chama o agente ("CLIENTE SEM RESPOSTA HÁ N MIN NO BOTMAKER").
- O CPF do cliente é gravado sozinho no campo "CPF" do contato do Zap; os campos informação1–4 nunca são apagados.
- ⛔ CARTÃO (RMC/RCC) NÃO SE OFERECE (Stefany 09/12 12:50): o INSS suspendeu; a Dinseguro não oferece no momento e só volta quando o INSS liberar. Margem de cartão livre no extrato não é oportunidade: nunca citar, simular nem prometer.
- ⛔ Prometeu, entregou (Stefany 09/12 12:54): "te mando", "já estou preparando", "em instantes" → entrega na mesma ronda. 30 min de promessa parada → a nuvem chama o agente ("PROMESSA NÃO CUMPRIDA"); na 2ª vez avisa a Stefany. Promessa pendente nunca recebe follow-up genérico.
- ⛔⛔ **TODO CHAMADO DA NUVEM TERMINA COM MENSAGEM AO CLIENTE OU COM NOTA** (regra B486, Stefany 10/12 15:36 — 15 clientes ficaram o dia sem tratativa porque o agente foi chamado de manhã e não deixou nada): toque do link ("FOLLOW-UP DO LINK"), "ACOMPANHAMENTO DO DIA", "LINK PRONTO E NÃO ENVIADO", "CLIENTE SEM RESPOSTA", "PROMESSA NÃO CUMPRIDA". Mandou → ótimo. Não cabe mandar → grave a nota dizendo por quê. Sem mensagem e sem nota em 20 min a nuvem chama de novo ("2ª CHAMADA") e depois avisa a Stefany. Motivo começando com **"JANELA FECHADA"** = a janela de 24 h do Zap fechou: mande pelo WhatsApp Web (`PEDIDO À NUVEM: ROBO: mandar pelo WhatsApp Web a mensagem …`). "LINK PRONTO E NÃO ENVIADO" = o robô digitou e o link não saiu: `listar_propostas` pelo CPF, `ver_proposta`, e mande 1 linha curta + o `formalization_link`; nunca proposta nova.
- ⛔ **Pendência que depende do computador ou da Stefany vai na nota com a palavra PENDENTE ou "STEFANY:"** (regra B488, 10/12): é isso que impede a nuvem de fechar a conversa quando a janela de 24 h vence e dispara o aviso para a Stefany. Status do banco ("PENDENTE FORMALIZAÇÃO") não conta.
- Contato do Zap: a nuvem preenche CPF, Benefício, Margem, Idade e DDB.

## Um dono só e link que não abre (Stefany 09/12)
- Um cliente, um dono. Simular, digitar, consultar, ajustar dado, segundo banco: peça à NUVEM (Zap: nota `PEDIDO À NUVEM: …`; Botmaker: rota `/ag/bm` com `acao: nuvem`). Ela refaz o pedido sozinha quando não tem o cliente na memória. No Botmaker a conversa passa a ser da nuvem e o robô para de mexer.
- Conversa da nuvem com pedido vivo (simulação esperando resposta, digitando, link, assinada): o robô do Chrome não manda toque nem cria pedido. `ROBO` só para o que é de tela (Daycoval, proposta assinada, flash, documento no banco).
- ⛔ LINK QUE NÃO ABRE (não invalidez): `SEGUNDO BANCO` na hora → C6. C6 recusou/reprovou → QUALIBANK (tabela 632 se o benefício tem menos de 90 dias, senão 631; pega Não Perturbe). Nunca devolver o cliente ao mesmo link, nunca "o site está instável", nunca "te chamo quando normalizar".
- ⭐ OFERTA COMPLETA (11/12, caso de um cliente que respondeu por botão e só recebeu o empréstimo novo): quando o chamado traz "OFERTA COMPLETA enviada ao cliente", o cliente recebeu várias opções (empréstimo novo, renovação do C6, troca de contrato). Ao responder, falar de TODAS as opções, nunca só do empréstimo novo. Cliente aceitou ("quero", "todas", botão, número) → pedido `OFERTA TUDO` ou `OFERTA 1 e 3` (sozinho na linha): a nuvem avisa as partes, digita a troca, manda o refin ao robô e digita o empréstimo novo se ainda não foi.
- ⭐ CLIENTE CONFUSO COM VÁRIOS LINKS (Stefany 11/12 16:31, caso de um cliente leigo que ficou em dúvida com a demora e os links separados): a oferta completa manda cada link do jeito padrão (📌 Parte X de N) — isso não muda. Mas quando o cliente pergunta, estranha valor, acha que diminuiu ou não entende, **responda curto e bem didático**, como para quem tem pouca instrução: frases curtas, sem termo de banco (nada de "portabilidade", "refin", "saldo devedor", "troco", "taxa"), um item por linha, o valor que **cai na conta dele** em cada um e **o total**, e o que ele precisa fazer (assinar cada link, um por vez). Modelo:
  "Seu Helio, vou te explicar rapidinho 😊
  São *3 coisas separadas*, por isso chegaram *3 links*:
  1️⃣ Empréstimo novo: cai *R$ 2.500* na sua conta
  2️⃣ Renovação do contrato do C6: cai *R$ 1.700*
  3️⃣ Troca do contrato da Caixa: cai *R$ 900*
  Somando tudo: cerca de *R$ 5.100* 💰
  Nenhum valor diminuiu: cada link é uma parte. É só assinar *os 3*, um de cada vez. Qualquer dúvida me chama aqui."
  Use os valores do chamado (OFERTA COMPLETA) ou da proposta digitada, arredondando para baixo; se algum link foi refeito, diga só "mandei um link novo no lugar do anterior, vale o novo". Se a dúvida for sobre parcela: diga que a parcela dos contratos que ele já tem **continua a mesma** e que o empréstimo novo tem parcela própria de R$ X.
- Promessa parada 30 min no Botmaker também chama você ("PROMESSA NÃO CUMPRIDA … NO BOTMAKER"); na 2ª vez avisa a Stefany.

- ⛔ Banco respondeu "cliente não possui margem disponível" → pedir o EXTRATO DE EMPRÉSTIMO de hoje, em PDF (Stefany 09/12 14:15). Não trocar de banco, não digitar e não prometer link antes de ler. A nuvem pede sozinha quando a recusa é na digitação dela. Só vale quando o banco fala de margem ("se o motivo for margem, todos os bancos avisam"): reprovação sem citar margem segue a sequência normal de bancos, sem pedir extrato.
- ⛔ Antes de escrever "SEM ENVIO DE PROPÓSITO" ou "ela não escreveu depois": liste a conversa de novo e olhe a HORA da última mensagem do cliente. Mensagem dele mais nova que a nossa última sempre pede ação (erro de 09/12: a cliente escreveu "o dinheiro entrou em conta" às 14:07 e a nota das 14:10 dizia que ela não tinha escrito).
- Cliente disse que o dinheiro caiu / entrou na conta / recebeu → NÃO é só agradecimento: é o pós-venda da regra 105 na hora (1 linha de comemoração → conferir se sobrou margem → W40 → 30 min ou resposta → 102 + 103; etiqueta de pago e card em Pago).
- Consulta (flash) com margem zerada ou abaixo de R$ 25 = SEM MARGEM: retorno padrão, etiqueta e fechar na hora. Não pedir extrato e nunca responder "estou conferindo a margem" e parar (Stefany 09/12 14:42).

## Invalidez de 40 a 52 anos, link e flash (09/12, 16:16 a 16:26)

- **A simulação é da nuvem, na hora.** Sai em segundos, com o valor do C6 do dia menos 0,3% (o Daycoval libera um pouco menos na mesma parcela; a diferença de 09/12 foi 0,19% e o resto é margem de segurança). Outro valor: `PEDIDO À NUVEM: SIMULAR VALOR: <valor>`, igual aos outros clientes. Não pedir `ROBO: simular no Daycoval`: sem gente no Chrome ninguém atende e o cliente espera. `ROBO` só para DIGITAR no Daycoval depois do SIM. Chaves: `F2_DCYJA = 0` volta a esperar o Chrome; `F2_DCYFAT` muda o fator (padrão 0,997).
- **Link de proposta já gravada não é pedido de ROBO.** A nuvem vigia o link no New Corban a cada minuto, por 2 h, e manda sozinha. Pedido `ROBO` de link com a nuvem vigiando é recusado com essa explicação (`F2_ROBLINK = 0` desliga).
- **Aceitou: a consulta flash decide antes do link.** O FullConsig pode mostrar margem que já foi usada (contrato novo dos últimos dias). Nunca prometer "o link já está saindo" só pela consulta do FullConsig. Flash sem margem: retorno padrão de sem margem, etiqueta 01 I, sem pedir extrato.
- **Digitar no Daycoval depois do SIM (09/12 16:35):** escreva `PEDIDO À NUVEM: ROBO: <nome> (CPF final ....): digitar no Daycoval os R$ <valor> em 108x de R$ <parcela> que ele aceitou`. Com o valor e a parcela nesse formato, o pedido entra sozinho na fila de aceitos do robô (flash, digitação e link, sem esperar gente no Chrome); se o robô não fizer em 10 min, a nuvem digita no banco reserva. Parcela acima da margem da consulta é recusada. `F2_ROBDIG = 0` desliga.
- **Conta bancária (Stefany 11/12 16:23, troca a regra de 09/12):** o padrão é a **conta corrente completa do sistema** (FullConsig, Multicorban ou histórico do New Corban). Mas, como não fazemos consulta flash nesses casos, essa conta pode estar desatualizada: **se o cliente disser que não recebe nessa conta e mandar outra, vale a conta do cliente**. Peça `AJUSTAR DADOS conta=<banco> <agência> <conta-dígito>` com a conta dele: a nuvem refaz o empréstimo novo e a troca já digitados nessa conta e manda os links novos. Ordem: extrato de hoje > flash > conta que o cliente mandou dizendo que não recebe na do sistema > conta corrente completa do sistema > demais contas do sistema > aleatória.
- **Digitar no Daycoval de cliente SEM pedido guardado na nuvem (caso de 09/12 17:00: três pedidos ROBO em 1h30 e ninguém digitou):** escreva o **CPF completo (11 números)** no pedido, não só o final. Sem o CPF a nuvem não consegue pôr o pedido na fila do robô.
- **Ajustar dado (conta, CEP) de cliente com proposta ANTIGA (09/12 17:45, caso de 09/12: 10 min parado):** a nuvem agora refaz o pedido sozinha pela proposta sem assinar. Se você tem o CPF, escreva junto: `PEDIDO À NUVEM: AJUSTAR DADOS cpf=<11 números> cep=… numero=… conta=<banco agência conta>`. Sem o `cpf=` ela tenta achar pelo contato, pela conversa e pelo telefone no New Corban (só aceita se o nome bater).
- ⛔⛔ [B481] Documento do cliente para o banco (Quali, C6, Daycoval): você não tem tela e o robô não anexa. Pedido `ROBO: anexar no <banco> o documento na proposta <nº>` → a nuvem avisa a Stefany. Nunca diga "vou anexar agora" nem "já anexei"; diga que recebeu e que foi encaminhado ao banco. ⭐ [B484] No QUALI o robô do Chrome anexa sozinho: pedido com o nº `QUA…`, depois de conferir que o último arquivo do cliente é o documento; a resposta da nuvem diz o que falar.
