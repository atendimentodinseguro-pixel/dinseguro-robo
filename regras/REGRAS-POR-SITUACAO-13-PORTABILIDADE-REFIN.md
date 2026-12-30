# REGRAS POR SITUAÇÃO — PORTABILIDADE E REFINANCIAMENTO

> **Quando ler:** Portabilidade, refin, portabilidade de saída (hoje suspensa no atendimento — ver a regra).
> Cópia PALAVRA POR PALAVRA de `claude/ESTADO-RONDA-AGORA.md` (a fonte continua sendo ele; nada foi resumido nem cortado). Gerado em 01/12/2026 pelo script `regras_por_situacao.py`. Em caso de dúvida vale o documento completo; regra mais nova vale sobre a mais antiga.
> 7 trechos nesta situação. O código [Bnnn] é a posição do trecho no documento completo.


## (origem) ✅✅✅ AUTORIZAÇÕES PERMANENTES — FAZER SEM PERGUNTAR (Stefany 01/12 09:22–09:26: "como resolve uma vez por todas… nunca mais ficar me reperguntando"; "pega as atualizações todas que eu já passei e coloca aí, eu já passei a autorização")

[B034] - Clicar "Gravar Proposta" no Happy (24/11). Simular refin no C6 pelo robô, sem gravar (regra 84).


## (origem) ⭐⭐⭐ REGRAS DE 28/11 TARDE (Stefany 15:52–16:05) — robô 13.15 / 13.16

[B087] 48. ⏸ **SUSPENSA desde 01/12 16:50 (Stefany: "refinanciamento e portabilidade a gente não está mexendo dentro desse agente… vai ter um protótipo específico… cliente sem margem nem precisa olhar portabilidade nem refinanciamento").** Não procurar portabilidade/refin no atendimento; texto antigo abaixo só como histórico. ~~PORTABILIDADE: OPORTUNIDADE VAI PARA A STEFANY (Stefany 30/11 13:24):~~ só quando você JÁ foi acionado para o cliente e leu o extrato (não sair procurando — ainda não é em escala). A margem segue o processo normal e automático (viu a margem → libera o robô para simular/digitar/mandar link). Além disso, olhe os contratos do extrato: contrato com **bastante parcela paga**, **taxa alta** (acima da que operamos no refin da port, ~1,80–1,85%), de **banco que a gente consegue portar** (ver `claude/PORTABILIDADE-ACORDOS-ENTRE-BANCOS-CONSIGO-12-11.md` — FACTA compra Mercantil/Itaú/Safra/demais com 0 pagas; C6 12; Agibank 15; PAN 30…), com saldo que dê troco acima do mínimo. Achou → **simule na FACTA** (New Corban `simular` facta / portability-refin, `contracts` com até 6, refin 108x) e mande à Stefany em 3 linhas: cliente (nome + telefone + plataforma), contratos portáveis, quanto o cliente recebe e a **comissão** (portabilidade paga 0% → o % do refin vale sobre o **bruto = saldo portado + contrato do refin**). ⛔ **Não oferecer nem digitar a portabilidade sem a Stefany aprovar.** Tabela não liberada no New Corban → regra 51.


## (origem) ⭐⭐ REGRAS DE ATENDIMENTO ANTIGAS QUE CONTINUAM VALENDO (resumo feito em 29/11 a pedido da Stefany: "não quero perder as instruções antigas")

[B114] - **Portabilidade de consignado CLT** → não fazemos: informar, mandar o link do privado e fechar.


## (origem) ⭐⭐ REGRAS ANTIGAS — 3ª PARTE (auditoria 29/11, documentos de 7 a 19/11 e guias, lidos um a um; origem entre parênteses)

[B138] - **Sem margem** → nunca oferecer portabilidade nem refinanciamento; quem pede portabilidade depois do sem margem recebe o mesmo retorno padrão (PADRAO-CANAIS-BOTMAKER-18-11).


## (origem) 3. A FILA (nesta ordem)

[B279] - **Portabilidade de saída** → a Dinseguro é correspondente; é entre os bancos; ajudar a achar o banco pelo extrato. ⛔ Não prometer liberar.


## (origem) REGRAS 53 EM DIANTE (30/11 e 01/12/2026)

[B341] 81. ⭐ **RÉGUA DA PORTABILIDADE PELO WHATSAPP WEB (robô 14.44, Stefany 30/11 20:55; caso cliente [telefone removido], C6 [número removido], origem Caixa):** a régua de 5 dias úteis (`PADRAO-PORTABILIDADE-REGUA-5-DIAS-24-11`) sai pelo WhatsApp Web deste Chrome (sem custo). Israel: D1 enviado à mão 30/11 20:57; D2 01/12, D3 02/12, D4 03/12, D5 04/12 às 10h pelo robô. Novo cliente: `F.dinsReguaPort('<55+DDD+número>', '<primeiro nome>', '<banco de origem pelo NOME>', '<AAAA-MM-DD do D1>')` (D1 é mandado na hora, à mão, no WhatsApp Web). Ver: `F.dinsReguaPortVer()`. ⛔ Cliente respondeu com oferta do banco de origem, desistiu ou a portabilidade foi paga → `F.dinsReguaPortParar('<fone>')` e responder (oferta → pedir para comparar e avisar a Stefany). ⚠️ As respostas do cliente chegam no WhatsApp Business do celular/WhatsApp Web — a ronda não lê o WhatsApp Web sozinha: quem pegar o celular responde.
[B341b] 81b. ⭐ **MARCAÇÃO DO DIA E DO PRAZO NA RÉGUA (Stefany 11/12 12:26, robô 17.12 e nuvem):** toda mensagem da régua (Dias 2 a 5 no robô; 1 a 5 na nuvem) começa com `📅 *Dia X de 5* · a/o {banco} tem até *dd/mm* para liberar o seu contrato` — a data é o 5º dia útil (o último dia do prazo do banco). No Dia 5: `📅 *Dia 5 de 5* · hoje termina o prazo da/do {banco}`. O Dia 3 diz que está tudo andando, que agora é só o banco atual liberar o contrato, e que daqui a 3 meses vem a primeira revisão. Objetivo: o cliente saber em que ponto está e até quando o banco atual pode segurar, sem ansiedade. Desliga: robô GM `v1712_off = 1`; nuvem `F2_RPT_DIA = 0`.

[B344] 84. ⭐ **SIMULAÇÃO DE REFIN NO C6 = ROBÔ (robô 14.51, ~35 s, Stefany 30/11 21:30 "em breve vai ter uma demanda alta para isso"; teste Cláudia [número removido]):** não fazer à mão. Na aba do **Autorizador do C6 logada** (aba própria): `dinsC6Refin('<CPF>')` → em ~1–2 min `dinsC6RefinVer('<CPF>')` (vale em qualquer aba). Ele faz Refinanciamento → 0002 Refinanciamento de Carteira → INSS → Digital → CPF → código do cliente → Data Contra Cheque 01/2000 + Obter Margem → Atualizar Lista de Contratos → marca os contratos → parcela = soma das parcelas → Calcular (todas as tabelas, com e sem carência) → escolhe a de **maior comissão** (cadastrada em `dinsC6RefinCom`) ou, sem comissão cadastrada, a de **maior taxa** → lê os Dados da Operação (Valor Cliente = troco). **NUNCA grava** — gravar só com o OK da Stefany. `trocoBaixo: true` (troco < R$ 300, Stefany 30/11 21:44) → não oferecer. Contrato com poucas parcelas pagas quase não dá troco (Cláudia: 0 pagas → R$ 81,70). Detalhes: `PADRAO-C6-AUTORIZADOR-REFIN-30-11`.

## (origem) 07/12/2026 — previsão e saldo maior

[B473] ⭐⭐ **PREVISÃO DA PORTABILIDADE — RESPOSTA PADRÃO (Stefany 07/12/2026 21:24, caso cliente da Caixa perguntando "tem previsão?"):** o banco de origem tem **até 5 dias úteis** para liberar. O prazo **começa a contar no dia útil seguinte ao de amanhã** (ex.: pergunta na segunda 07/12 → conta de quarta 09/12 → até terça 15/12). Sempre dar a **data final por extenso** (o cliente quer se organizar). Dizer: o banco **pode liberar antes, mas geralmente usa o prazo todo**; **nós já pedimos a liberação**; **se o banco de origem ligar ou mandar mensagem, o cliente pede para LIBERAR a portabilidade e não aceita proposta para ficar** (isso agiliza). Fechar com "assim que liberar, o dinheiro cai na conta e eu te aviso aqui". Nunca dizer que "talvez não dê certo".

[B474] ⭐ **SALDO DEVEDOR SUBIU → TROCO MENOR (Stefany 07/12/2026 21:18):** quando o saldo informado pelo banco de origem vem maior que o da simulação, explicar ao cliente sem rodeio: o saldo era ~R$ X e veio R$ Y; o banco novo paga mais para quitar, então o valor na conta fica um pouco menor (dar o novo valor) e **a parcela continua a mesma**. Tranquilizar: **a Dinseguro revisa o contrato sempre (não é igual ao banco de origem) e de tempos em tempos o cliente volta a receber troco** enquanto cuidamos do contrato dele. Pedir o SIM para seguir. Não destacar taxa.

## (origem) 07/12/2026 — carência de 30 dias e prazo da CIP

[B475] ⭐⭐ **REFIN COM "+30d Car" = BENEFÍCIO A MAIS PARA O CLIENTE (Stefany 07/12/2026 23:49–23:52):** quando a tabela de refin da portabilidade tem **"(+30d Car)"** no nome (ex.: C6 240250 "Esp Tx1,85~1,55 (+30d Car) Web-RfnP"), o 1º vencimento do contrato novo vai **um mês para frente** (ex.: março em vez de fevereiro) → o cliente fica **mais um mês recebendo o benefício integral**. Ler a data em "Data 1º Vencimento" (Dados da Operação) — não supor.
- **Clientes novos:** isso entra **na simulação completa, antes do aceite**, como vantagem.
- **Quem já recebeu a simulação:** só **citar como benefício** na mensagem do link ("1ª parcela só em março — um mês a mais com o benefício integral"). O robô (16.51) já coloca na mensagem do link.

[B476] ⭐ **PRAZO RESTANTE = O DO MULTICORBAN (Stefany 07/12/2026 23:36–23:45):** a CIP devolveu o saldo com **73 parcelas** (Multicorban "Prazos 73 / 86"); o FullConsig mostrava 72 (erra por 1 a menos). Na digitação da portabilidade (Qtd. Parc. a Vencer e prazo da simulação) e no cálculo do saldo usar o prazo do **Multicorban** (sem Multicorban: restantes do FullConsig + 1).

[B477] ⭐⭐ **MENSAGENS PADRÃO DA PORTABILIDADE COM "GERAÇÃO DE VALOR" (Stefany 07–08/12/2026 23:58–00:02):** os meses sem desconto entre o último desconto do banco antigo e o **1º vencimento do contrato novo** (data lida na tela do banco — no C6 "+30d Car" empurra 1 mês; outros bancos podem ter outra carência) viram valor: **parcela × meses = "mais R$ … no seu bolso"**. Sem a data → não fala em carência. Robô 16.53: `dinsTextoSimPort(ordem)` e a mensagem do link.
- **Simulação (antes do aceite):** "{Nome}, fiz a simulação da sua portabilidade 👇 / 💰 Troco na sua conta: *R$ {troco}* / 📄 A parcela continua *R$ {parcela}*, não aumenta nada / 🗓️ A 1ª parcela do contrato novo só vence em *{mês}*: {meses} sem desconto = *mais R$ {extra} no seu bolso* / ✅ No total, você fica com *R$ {troco+extra}* / Posso seguir com a sua proposta? Responde *SIM* 👇"
- **Link:** "{Nome}, sua portabilidade no C6 está pronta ✅ (ou: seu link foi atualizado ✅) Troco de R$ {troco} na sua conta, e a 1ª parcela só vence em {mês}: {meses} você não paga, são mais R$ {extra} no seu bolso. Para assinar: {link}"
- ⭐⭐ **[10/12/2026 20:21] PADRÃO DA MENSAGEM DE COMPROMISSO CONTRA A RETENÇÃO (Stefany 20:19 pediu, 20:21 "aprovo"):** o banco antigo costuma ligar ou mandar mensagem com uma oferta para segurar o contrato; se o cliente aceita, a nossa portabilidade é cancelada. A mensagem avisa antes, mostra o que ele deixa de receber (troco + meses sem desconto), dá a frase pronta para ele pedir a liberação do saldo e pede a confirmação dele.
  **Quando mandar:** logo depois que o cliente ASSINA (é daí em diante que o banco antigo é avisado e tenta segurar).
  "{Nome}, sua proposta está andando ✅ Agora tem um passo importante, e eu preciso de você nele. / 📞 Nos próximos dias o {banco antigo, pelo NOME} pode te ligar ou mandar mensagem oferecendo alguma coisa para você não sair de lá. Isso é normal: eles não querem perder o seu contrato. / Se você aceitar a oferta deles, a nossa proposta é cancelada e você deixa de receber: / 💰 *R$ {troco}* na sua conta / 🗓️ O benefício *sem esse desconto* em {meses}: mais *R$ {parcela × meses}* no seu bolso / ✅ No total: *R$ {troco + extra}* / Se ligarem, é só dizer: *"Não tenho interesse. Quero seguir com a minha portabilidade, pode liberar o meu saldo."* Quanto antes eles liberarem, antes o dinheiro cai na sua conta. / 🤝 E você continua com a gente: a Dinseguro revisa o seu contrato de tempos em tempos e, sempre que der para liberar um novo valor sem aumentar a parcela, eu te aviso. / Posso contar com você? Responde *COMBINADO* que eu sigo acompanhando tudo por aqui."
  - Uma linha em branco entre os blocos. Sem a data do 1º vencimento → tirar a linha dos meses e o total. A resposta "COMBINADO" é o compromisso do cliente e fica registrada na conversa.
  - Cuidados do texto: "sempre que der para liberar um novo valor" (nunca prometer troco garantido); não falar mal da oferta do banco antigo, só mostrar o que o cliente deixa de receber aqui.
  - Passa nas travas do robô (sem 👇, sem promessa de envio, sem a palavra link). O robô e a nuvem ainda NÃO mandam esta mensagem sozinhos: automatizar é mudança de código, entra na publicação das 21h com o OK da Stefany.
- ⭐⭐ **[10/12/2026 19:25–19:46] PADRÃO DA SIMULAÇÃO DA PORTABILIDADE, PARA TODOS (Stefany: "padroniza para todos"; enviado a uma cliente pelo Botmaker às 19:46 com a linha final B):**
  "{Nome}, tenho uma ótima notícia pra você! 🎉 / Consegui simular a liberação de *R$ {troco}* na sua conta *sem aumentar em nada* o desconto do seu benefício 💰 / Veja como fica: / ✅ Sua parcela continua a mesma: *R$ {parcela}* / ✅ O {banco novo} quita o seu contrato {do banco antigo, pelo NOME} — você não precisa ir ao banco nem pagar nada / ✅ O dinheiro cai direto na conta onde você recebe o benefício / ✅ Contrato novo em *{prazo}x*, com a 1ª parcela só em *{mês/ano do 1º vencimento}* / ✅ {meses} sem desconto: *mais R$ {parcela × meses} no seu bolso* / É dinheiro livre pra usar como quiser, e o seu orçamento do mês continua igualzinho 🙌 / 🔒 A Dinseguro não cobra nada adiantado e nada é feito sem a sua confirmação. Você acompanha tudo por aqui, do começo ao fim. / {LINHA FINAL}"
  - **Linha final B (sem proposta gravada ou sem mandar o link agora — escolhida pela Stefany 19:43):** "Quer garantir esse valor? Responde *SIM* que eu sigo com a sua proposta ✅"
  - **Linha final A (o link já existe e vai junto):** "Quer garantir esse valor? É só assinar pelo celular neste link: {link}"
  - Uma linha em branco entre os blocos; negrito nos valores, no prazo, no mês e no SIM. O mês da 1ª parcela é o `first_due_date` que o banco devolve; os meses sem desconto seguem a conta do robô (do mês seguinte ao atual até o mês anterior ao 1º vencimento). "Consegui simular a liberação" no lugar de "Conseguimos liberar": o troco só fica certo quando o banco de origem informa o saldo.
  - **Por que a linha final não é mais "Responde SIM que eu já te mando o link … 👇":** o robô barra no envio pelo Botmaker — trava 13.39 ("já te mando"/👇 sem o conteúdo), trava 11.00 (mensagem que fala de link sem trazer o link) e trava 12.60 (não mandar por cima de mensagem nossa com menos de 5 min).
  - O robô ainda monta o texto antigo (`dinsTextoSimPort`, B477): trocar é mudança de código, entra na publicação das 21h com o OK da Stefany.
- ⭐⭐ **[11/12/2026 11:37–11:41] PADRÃO DA SIMULAÇÃO DO REFINANCIAMENTO DO C6 (contrato do próprio C6; Stefany 11:37 pediu, 11:41 "sim"):**
  "{Nome}, tenho uma ótima notícia pra você! 🎉 / Consegui simular a liberação de *R$ {troco}* na sua conta *sem aumentar em nada* o desconto do seu benefício 💰 / Veja como fica: / ✅ Sua parcela continua a mesma: *R$ {parcela}* / ✅ É uma renovação do seu contrato com o *C6*: o banco aproveita o que você já pagou e libera esse valor pra você / ✅ Você não precisa ir ao banco nem pagar nada / ✅ O dinheiro cai direto na conta onde você recebe o benefício / ✅ Contrato renovado em *{prazo}x*, com a 1ª parcela só em *{mês/ano do 1º vencimento}* / ✅ {meses} sem desconto: *mais R$ {parcela × meses} no seu bolso* / É dinheiro livre na sua mão, e o desconto no benefício continua igualzinho 🙌 / 🔒 A Dinseguro não cobra nada adiantado. Você acompanha tudo com a gente, do começo ao fim. / {LINHA FINAL A ou B, as mesmas da portabilidade}"
  - **{troco} = o valor que cai na conta do cliente** (linha "LIBERAÇÃO REFIN" da planilha do C6), NÃO o "Vlr. Liberado" do topo: esse inclui a quitação do contrato antigo no próprio C6 (Vlr. Liberado = quitação + troco do cliente).
  - Meses sem desconto: mesma conta da portabilidade (do mês seguinte ao atual até o mês anterior ao 1º vencimento; ex.: simulado em dezembro, 1ª parcela em fevereiro → 1 mês). Sem o 1º vencimento → tirar a linha.
  - "Contrato renovado" deixa claro que o prazo recomeça. Sem a mensagem de compromisso contra a retenção (não tem banco de origem para reter).

## (origem) 10/12/2026 — a Dataprev confere a portabilidade na averbação

[10/12 17:59] ⛔⛔ **A DATAPREV CONFERE: CONFIRA ANTES DE ENVIAR (comunicado Fintech do Corban / Cia do Crédito / Easy Cred de 10/12/2026, com os de 09/12; Stefany 10/12 17:59).** ⚠ **É comunicado de UM banco específico (Stefany 10/12 18:13):** a ideia geral vale para todos (a Dataprev compara a operação com o que o cliente autorizou; conferir saldo, prazo e taxa antes de enviar), mas **os limites em número (±15%, ±15%, ±3 parcelas) e os códigos CT podem ser só desse banco** — não tratar como regra de todos os bancos sem confirmar com o comercial de cada um. Na averbação, a Dataprev compara a operação com o que o cliente **autorizou no Meu INSS**. Taxa, saldo e prazo só podem variar até um limite, para mais ou para menos. **Um item fora do limite e a portabilidade não é paga.**
- **Taxa mensal: ±15% da taxa autorizada** (autorizou 1,50% → aceita de 1,275% a 1,725%).
- **Saldo portado: ±15% do valor autorizado** (autorizou R$ 10.000 → aceita de R$ 8.500 a R$ 11.500).
- **Prazo: ±3 parcelas do prazo autorizado** (autorizou 60x → aceita de 57x a 63x).
- **Ficou fora? O caminho depende do saldo:**
  - **Enquadrar** (saldo dentro, taxa ou prazo fora): reenviar o aceite com a condição sugerida na resposta (**CT000205**). Paga na hora.
  - **Nova anuência** (saldo fora dos 15%): o cliente recebe uma nova confirmação no Meu INSS (**CT000202** e **CT000204**). Paga depois que o cliente confirmar.
- Dúvida → falar com o comercial antes de enviar a proposta.
- **Como isso casa com o que já temos:** é por isso que saldo, prazo e taxa têm de sair certos antes de digitar — saldo pelo padrão (`regras/PADRAO-SALDO-PORTABILIDADE-FORMULA.md`; no caso que calibrou a fórmula o erro foi de 0,24%, e o "saldo de quitação" do FullConsig estava 4,3% acima do real), prazo do Multicorban (B476; o FullConsig erra por 1) e taxa do contrato com prova. Os códigos CT são os mesmos das respostas da Quali (ex.: CT000201 = taxa do refin acima da máxima). A nuvem só simula; quando a digitação voltar com CT000205, CT000202 ou CT000204, quem trata é o agente, pelo caminho acima.

## (origem) 11/12/2026 — vários contratos do mesmo cliente: UMA digitação, UM link (Stefany 10:33)

- **Regra:** quando, dentro das nossas regras, o mesmo cliente tiver **2 ou mais contratos** para digitar **no mesmo banco**, digitar **todos de uma vez**, numa proposta só, para o cliente receber **um link só** com todos os contratos. Não mandar vários links.
- **Quali:** simular cada contrato em sequência (mesma sessão, sem intervalo longo) e digitar pelo **combo** (`send-combo`), com a lista das ofertas. Ofertas de sessões diferentes o banco recusa (`bank.offer_scope_mismatch`) → simular todos de novo, juntos. Detalhes em `NEWCORBAN-API-CONSIGNADO.md`.
- **Bancos sem combo (C6, FACTA, Happy, Presença):** não dá para juntar; cada contrato sai com o próprio link. Avisar a Stefany antes de mandar mais de um link ao cliente.
- Contrato que não cabe (saldo abaixo do mínimo, comissão < R$ 30, banco não compra) fica fora do lote — dizer qual ficou fora e por quê.
- ⭐⭐ **[11/12/2026 12:03–12:12] OFERTA COMPLETA — MARGEM + REFIN + PORTABILIDADE EM MENSAGENS SEPARADAS E UM RESUMO (Stefany 12:03 "oferecer tudo que ele tem"; 12:11 "fazer em mais mensagens, depois um resumo para ele aceitar tudo ou parcial"; 12:12 "assim ficou legal"):**
  - Cliente com mais de uma opção (margem livre, refin de contrato do próprio banco, portabilidade de contrato de outro banco) recebe **uma mensagem por opção, numerada**, e no fim **um resumo** para escolher. Só a 1ª mensagem abre com a saudação.
  - **Msg 1 (abre):** "{Nome}, tenho uma ótima notícia pra você! 🎉 Olhei o seu benefício e você tem *{N} opções* de dinheiro liberado. Vou te mostrar uma por uma 👍 / *1️⃣ Empréstimo novo* / Você tem margem livre no benefício, e dá pra liberar *a partir de R$ {valor}* na sua conta 💰 / ✅ Parcela de *R$ {margem}*, que usa só a margem que está livre / ✅ Contrato em *{prazo}x* / ✅ O dinheiro cai direto na conta onde você recebe o benefício"
  - **Refin:** "*{n}️⃣ Renovação do seu contrato com o {banco}* / Liberação *a partir de R$ {troco}* na sua conta, *sem aumentar em nada* o desconto do seu benefício 💰 / ✅ Sua parcela continua a mesma: *R$ {parcela}* / ✅ O {banco} aproveita o que você já pagou e libera esse valor pra você / ✅ Contrato renovado em *{prazo}x*"
  - **Portabilidade:** "*{n}️⃣ Troca do seu contrato {do banco antigo}* / Liberação *a partir de R$ {troco}* na sua conta, *sem aumentar em nada* o desconto do seu benefício 💰 / ✅ Sua parcela continua a mesma: *R$ {parcela}* / ✅ O banco novo quita o seu contrato {do banco antigo}, e você não precisa ir ao banco nem pagar nada / ✅ Contrato novo em *{prazo}x*"
  - **Resumo (última):** "*Resumindo, {Nome}:* 📋 / {n}️⃣ {opção}: *a partir de R$ {valor}* (uma linha por opção) / 💰 *Fazendo as {N}: a partir de R$ {soma}* / O valor certinho eu fecho com os bancos assim que você confirmar 😉 / 🔒 A Dinseguro não cobra nada adiantado e nada é feito sem a sua confirmação. / Responde *TUDO* para fazer as {N}, ou o número das que você quer (ex.: *1 e 3*) ✅"
  - Valores "a partir de" **arredondados para baixo** (centena) — o menor provável. A opção que AUMENTA o desconto (empréstimo novo) diz a parcela nova; refin e portabilidade dizem "sem aumentar em nada".
  - ⛔ REVOGADO (Stefany 22/12 12:53: "não tem limite de propostas mais e faz tudo no mesmo link para port e refin"; já valia na nuvem desde a B552 de 15/12) — o C6 NÃO tem mais limite de 2 propostas abertas por CPF. Não adiar troca, não mandar para outro banco e não cancelar por causa disso. Texto antigo, só histórico: Antes de montar: **C6 aceita no máximo 2 propostas abertas por CPF** (a 3ª é cancelada) — refin + portabilidade no C6 passam do limite (port + refin da port já são 2): mandar a portabilidade ou a margem para outro banco.
  - Resposta "TUDO" ou números ("1 e 3") = o aceite de cada opção. Sem mensagem de compromisso contra a retenção para o refin; para a portabilidade, a de sempre depois da assinatura.


## (origem) 11/12/2026 13:00–13:55 — OFERTA COMPLETA LIGADA PARA TODOS E TUDO AUTOMÁTICO (Stefany 13:02 "sim para todos clientes", 13:08 "liga tudo", 13:48 "refin segue a comissão mínima de R$ 30")
- **Refin primeiro:** contrato que cabe refin (C6) vai para o refin; não dando troco no refin, aí sim a portabilidade.
- **Oferta completa** (margem + refin + troca) para todos os clientes com contrato; chave `PORT_OFERTA` (0 desliga).
- **Partes:** cliente escolheu 2 ou mais → aviso "vão chegar N links separados, cada um mostra só o valor daquela parte" (Parte 1, 2, 3 com o valor e a soma); cada link sai com "📌 *Parte X de N* · {opção}" (margem pela nuvem ou pelo robô 17.16, troca e refin pela nuvem).
- **Troca (portabilidade):** digitação de verdade para todos (`PORT_DIGITA` padrão 1); só os contratos que o cliente escolheu; conta pela **mesma regra da margem** (dados do sistema: FullConsig → outro benefício → cartão magnético → aleatória), **sem pedir conta ao cliente** (Stefany 11/12 14:08; o pedido de conta das 13:32 foi erro); se o cliente mandar uma conta no chat, ela vale; link sai sozinho pelo Zap das 8h às 21h (`PORT_MANDA` = 0 volta a só avisar). No Botmaker o link também sai sozinho (pela API do Botmaker, desde 11/12 16:10).
- **Refin do C6 sem ordem da Stefany:** aceite → ordem ao robô (fila `refin`) → a aba do **C6 Autorizador** simula e GRAVA sozinha (robô 17.16; tabela de maior comissão; **nunca abaixo de R$ 30 de comissão** nem do troco mínimo) → link das Observações volta à nuvem (`/refin_ok`) → a nuvem manda ao cliente o padrão do refin (linha final A) com "Parte X de N". 2 h parado → aviso. Chaves: nuvem `REFIN_AUTO` = 0, robô GM `v1716_off` = 1.
- **Link do aceite no Zap numa mensagem só** (robô 17.13).

## Combo do Quali: empréstimo novo + troca num link só (Stefany 11/12 16:58)
- Quando o cliente escolhe o **empréstimo novo no Quali** e a **troca**, os dois viram **uma parte só** ("Empréstimo novo + troca do seu contrato …") e vão numa proposta só do Quali (send-combo), com **um link só**. O refin do C6 continua com link separado.
- O empréstimo novo não é digitado sozinho: o job da troca simula o empréstimo novo no Quali na hora e manda as duas ofertas juntas (a do empréstimo novo primeiro). O texto do link começa com "Neste link vão 2 coisas juntas" e o valor do empréstimo novo.
- Se a troca não sair no Quali, se o Quali não der oferta do empréstimo novo ou se recusar o combo, o empréstimo novo segue sozinho, como antes, e a troca vai sozinha.
- O banco exige nome da mãe no combo; sem ele vai "NAO INFORMADO" (o Quali aceita).
- Chave para desligar: `PORT_COMBO_MARGEM = 0`.

## ⭐ Quali sempre junto: aumento e/ou empréstimo novo + troca/refin num link só (regra B514, Stefany 13/12 21:04)
- **Toda vez** que o cliente escolher no Quali mais de uma operação (aumento de salário, empréstimo novo, troca, renovação), elas vão **digitadas juntas** numa proposta só do Quali (send-combo), com **um link só** para o cliente assinar tudo. O Quali aceita multicontratos.
- O **aumento** escolhido junto com a troca **não é digitado sozinho**: fica esperando o job da troca, que simula o aumento na hora e manda as ofertas juntas (aumento/empréstimo novo primeiro, depois os contratos da troca). A parte vira "Pré-proposta do aumento + troca do seu contrato …" e o texto do link começa com "Neste link vão N coisas juntas", com o valor de cada uma.
- Se o combo não sair (o Quali recusa, sem oferta do aumento), o aumento segue sozinho e a troca sozinha, como antes — melhor dois links do que nenhum.
- **Redigitar junto** quando já saiu separado: a ação `digitar` da nuvem aceita o aumento (com `refaz`), simula de novo e manda um combo só. As propostas antigas separadas ficam (Quali cancela sozinho a que não for assinada); não cancelar.
- Chave para desligar: `AUM_COMBO = 0` (o aumento volta a ir sozinho). O combo do empréstimo novo continua na `PORT_COMBO_MARGEM`.

## Proposta antiga sem assinar (Stefany 11/12 18:13)
- **Quali e FACTA:** proposta que o cliente não assinou cancela sozinha com o tempo e não atrapalha a nova. Não pedir cancelamento à Stefany; só usar o link novo.
- ⛔ REVOGADO (Stefany 22/12 12:53: "não tem limite de propostas mais e faz tudo no mesmo link para port e refin"; já valia na nuvem desde a B552 de 15/12) — o C6 NÃO tem mais limite de 2 propostas abertas por CPF. Não adiar troca, não mandar para outro banco e não cancelar por causa disso. Texto antigo, só histórico: **C6:** é o único que exige cuidado — no máximo 2 propostas abertas por CPF, então a antiga precisa ser cancelada no Autorizador antes de digitar outra.

[B504] ⛔⛔ **13 EMPRÉSTIMOS ATIVOS = LIMITE ATINGIDO → SÓ REFIN OU PORTABILIDADE (Stefany 12/12 17:21):** "quando o cliente mandar o extrato de empréstimo e lá aparecer que tem 13 empréstimos ativos… não conta o cartão, conta os empréstimos… é sinal que ele atingiu a quantidade máxima de empréstimos que pode ter ativos. Então, mesmo que ele tenha margem, ele só pode fazer refinanciamento ou portabilidade." Na prática: (1) contar no EXTRATO DE EMPRÉSTIMO do cliente só os contratos de EMPRÉSTIMO ATIVOS (cartão RMC/RCC não conta); (2) 13 ou mais → NÃO oferecer nem digitar empréstimo NOVO, mesmo com margem livre; oferecer só refinanciamento ou portabilidade dos contratos que ele já tem; (3) FullConsig, Multicorban e outros sistemas podem errar a contagem — vale o extrato que o cliente mandou.

[B511] ⛔⛔ **TROCA QUE FALHOU NO BANCO → AVISA E OFERECE O AUMENTO NA HORA (Stefany 13/12 07:25, cliente final 3568):** "não precisava ter esperado para avisar ela e simular o aumento". Caso: a cliente disse SIM à troca às 02:29, nenhum banco deu oferta às 02:48 e o aumento ficou para as 8h, sem aviso. Na prática: (1) troca que não saiu no banco → a nuvem avisa a cliente ("o banco não aprovou a troca do seu contrato agora 🙏 Mas tenho outra opção pra você 👇") e já manda a oferta do aumento; (2) se a cliente escreveu nas últimas 3 horas, isso sai NA HORA, a qualquer hora (é resposta a quem está esperando, regra B494); fora disso, das 8h às 21h; (3) se ela não entra no aumento, o agente é chamado para avisar com carinho que a troca não saiu e encerrar — ninguém fica esperando link.

[B518] ⛔⛔ **MARGEM NEGATIVA OU EXTRAPOLADA NA TROCA (PORTABILIDADE) — Stefany 14/12 09:33** (caso real, cliente CPF final 5434, Botmaker: a oferta mandou 3 trocas do Itaú dizendo "sua parcela continua a mesma" a um cliente com margem negativa): *"clientes que estão com margem negativa ou extrapolada mesmo no extrato de empréstimo, se na portabilidade não der para reduzir a parcela ajustando o negativo para caber na margem, o INSS não libera."*
- Vale a margem do **extrato de empréstimo** quando o cliente mandou (extrato com margem vale mais que o sistema — B512); sem extrato, vale a margem do sistema.
- Margem negativa de R$ X → **cada troca oferecida tem de baixar a parcela em R$ X** (parcela nova = parcela atual − X) no **refin da port**; a parcela da portabilidade fica a do contrato (B519). O cliente pode escolher qualquer troca, então cada uma absorve o negativo sozinha.
- **Não dá para reduzir** (sobra parcela menor que R$ 20, o troco com a parcela menor fica abaixo do mínimo ou o banco não baixa a parcela) → essa troca **não é oferecida nem digitada**: o INSS não libera.
- **Renovação (refin) com a mesma parcela** também não é liberada com margem negativa → não entra na oferta.
- Texto ao cliente: a troca sai dizendo que a parcela **diminui** ("de R$ A para R$ B"), nunca "continua a mesma".
- Nuvem: `portNeg` / `portPrevia` / `portSimula` (B518). Chave `PORT_NEG_TRAVA = 0` volta ao antigo (só o maior contrato reduz e o resto só avisa).
- Agente: antes de oferecer ou confirmar troca/renovação a cliente com margem negativa, confira se a parcela nova baixou o negativo. Não baixou → não ofereça; siga para aumento ou desfecho de sempre.

[B519] ⛔⛔ **NA PORTABILIDADE A PARCELA DA PORT NÃO MUDA — SÓ O REFIN DA PORT (Stefany 14/12 10:51)** (caso real CPF final 6844): *"no C6, na verdade todos os bancos, na portabilidade você não pode reduzir a parcela; a parcela tem que ser a mesma que já veio. Você só pode fazer mudanças no refin da port, para enquadramento."*
- A perna da portabilidade vai sempre com a parcela do contrato de origem. No C6 isso exige mandar `requested_installment_amount` = parcela original (sem ele, o C6 usa a parcela do refin também na portabilidade).
- Ajuste (margem negativa B518, enquadramento) só na parcela do **refin da port**.
- C6 respondeu "Portabilidade: Valor da taxa X está fora dos limites" → a taxa da portabilidade não tem como ser enquadrada (a parcela dela não muda) → sem troca nesse banco; a recusa explica. Taxa abaixo do mínimo (refin pela ponderada) também não tem jeito.
- O enquadramento antigo da Flex que baixava a parcela da portabilidade ficou desligado. Chave `PORT_PARC_FIXA = 0` volta ao antigo.


[B644] ⛔⛔ **TROCA/PORTABILIDADE SEMPRE PELA API DA NUVEM, NUNCA PELO ROBÔ (Stefany 17/12 15:00: "já era para ter trocado tudo que dá para API; no computador nada que possa ficar na API e na nuvem"; caso cliente final 2299, Zap: troca do Itaú, 2º item da oferta, combinada para depois do pagamento do 1º; pago o 1º, o agente pediu ROBO, o robô estava parado e o cliente ficou esperando):** agente pede `PEDIDO À NUVEM: TROCA` (ou `TROCA <contrato>`); ROBO que fala de simular/digitar troca é desviado para a API; quando o 1º item da oferta é PAGO e a troca escolhida ainda não andou, a nuvem põe a troca sozinha. A nuvem simula (FullConsig/New Corban), digita no banco pela nota (comissão + 20% do troco), manda o texto padrão com o(s) link(s) e faz os toques. Troca já feita ou andando não é refeita. Chave `TROCA_API = 0` desliga. Teste: `nuvem/teste_b644.mjs`.

## (origem) 21/12/2026 — anuência da portabilidade entra na cobrança diária (B723)

- ⭐ **ANUÊNCIA DA PORTABILIDADE (Stefany 21/12 11:10–11:24 "tem que padronizar isso e mandar para todo mundo"; "ok" ao texto):**
  - **C6:** o refin da port fica em **"AG SALDO + ANUENCIA"** → o cliente tem **5 dias corridos** para confirmar no Meu INSS, senão a proposta vence. "AG SALDO" / "AGUARDA SLDO PORT" sozinhos = só espera da CIP, nada a pedir ao cliente.
  - **C6, o cliente confirmou** [B1197] (OK da Stefany 29/12 08:36): quando ele confirma no Meu INSS, "AG SALDO + ANUENCIA" vira **"AG SALDO"**. Daí em diante falta só o banco antigo: **não peça a confirmação de novo**. A nuvem encerra a fase da anuência sozinha, o radar das 9h não cobra e os lembretes do Zap param. Se o banco voltar a escrever "+ ANUENCIA", é pedido novo e vale tudo de novo.
  - **Quali:** tem a fase **"Anuência da Portabilidade"**. Com o benefício bloqueado aparece "Anuência da Portabilidade – Benefício bloqueado pelo beneficiário" → primeiro o **desbloqueio padrão**, depois a anuência (caso real 21/12 10:19).
  - **Cobrança:** a portabilidade agora entra na cobrança de anuência e na etiqueta 01 S (antes ficava de fora, B694): **1 por dia, até 5 dias**, pelo Zap (janela aberta e cliente calado há 3 h) ou pelo WhatsApp Web, com imagem/vídeo. Texto: "{Nome}, a troca do seu contrato já está andando no banco 🎉 Agora falta só a *sua confirmação no Meu INSS* para o banco seguir com a troca. Olha aqui como fazer 👇 (vídeo) Se travar em alguma parte, me manda um print que eu te ajudo 🙏". Chaves: PORT_ANU_RAD (0 volta ao antigo), PORT_ANU_DIAS (5), ANU_AGFORM (inclui port do C6 que o New Corban deixa em "aguardando formalização"). ⛔ **Desde 29/12 (B1203): todo dia, sem limite de dias, enquanto o banco pede.**

## ⛔ Daycoval e Quero Mais: sem portabilidade (Stefany 28/12/2026 10:13 e 13:45)
- "Do Daycoval a gente só faz empréstimo novo, a gente não faz portabilidade lá não."
- O Daycoval não é banco de destino de troca. Bancos da troca: C6, FACTA e Quali.
- Não perguntar a ela se o Daycoval porta um contrato; não prometer ao cliente "a resposta do Daycoval" para uma troca.
- Nenhum banco da troca faz → retorno ao cliente no mesmo dia, com clareza (padrão de 28/12 09:03), e oferta só do que cabe (empréstimo novo ou aumento, se houver margem).
- ⛔ **Quero Mais também não (Stefany 28/12/2026 13:45): "Não usamos nem Daycoval, nem Quero Mais para fazer troca."** Resposta dela à pergunta do chat da auditoria sobre um contrato do Pine que a tabela de compra dá como aceito no Quero Mais com 6 pagas. Os bancos da troca são só C6, FACTA e Quali. Tabela de compra dizendo que o Daycoval ou o Quero Mais aceita o contrato não muda isso. Não perguntar de novo.

## ⭐⭐ Retenção do banco antigo → pede o extrato, espera 30 minutos e refaz a troca (Stefany 29/12 13:21 — B1234)
- **Palavras dela:** "padroniza na nuvem, legal pedir o extrato de empréstimo atualizado para rever se teve mudança; se não mandar em 30 minutos digita com o que temos". **Muda a B1176 abaixo, que refazia na hora sem pedir nada.** No ar desde 29/12 13:41.
- Das 8h às 20h, quando a régua lê a retenção, a nuvem faz SOZINHA:
  1. manda ao cliente a pergunta (o banco antigo ligou, ofereceu ou depositou?) com o pedido do **extrato de empréstimos atualizado** (texto da B776). Quem já recebeu a pergunta há menos de 7 dias recebe só o pedido do extrato;
  2. **o extrato chegou** → confere se o contrato continua nele e refaz com a taxa e o saldo do extrato. **Contrato que sumiu do extrato não é refeito**: o agente recebe o motivo;
  3. **30 minutos sem o extrato** (contados de quando a mensagem saiu) → refaz com o que temos;
  4. manda o link novo, sem repetir a pergunta.
- Não refaz, e o agente recebe o motivo: o cliente escreveu que aceitou a oferta, que recebeu depósito ou que desistiu; a nota do agente manda não digitar; nenhum banco deu oferta; o banco antigo segurou de novo depois de refeita.
- **Agente:** com a nota "RETENÇÃO DO BANCO ANTIGO … a nuvem pediu ao cliente … o extrato", **não digitar, não pedir TROCA e não repetir a pergunta**. Responder o cliente, ajudar com o extrato no Meu INSS e deixar a nuvem refazer. Se ele contar que ACEITOU ou recebeu depósito → escrever a ordem para a nuvem não digitar a troca, com o motivo. Nunca orientar a aceitar a retenção.
- Visto com cliente real em 29/12: pedido às 13:45, troca digitada às 14:21 e link novo às 14:33.
- Extrato de hoje com o contrato já lido → não pede de novo, refaz na hora. Contrato vendido a outro banco (B1215) → refaz direto com quem comprou, sem pedir. Extrato que chega depois da troca refeita → vale a regra de sempre (B947).
- `B1234 = 0` volta a refazer na hora; `B1234_MIN` = minutos da espera (30). Contadores: b1234_pede, b1234_ext, b1234_30, b1234_outra. Pelo console: `ret1176_pede` = {"id": NC} pede o extrato primeiro; `"direto": 1` refaz sem pedir.

## ⭐ Retenção do banco antigo → a nuvem refaz a troca (Stefany 28/12 18:03 — B1176; desde 29/12 com o extrato e a espera da B1234, acima)
- **No ar desde 28/12 18:04.** Quando a régua lê a retenção (C6: "Proposta Retida pela Núclea" ou "Status Atual: Contrato Retido"; Quali: "Retenção do Cliente" ou "Contrato retido pelo banco de origem"), das 8h às 20h, a nuvem digita a mesma troca de novo **sem pedir extrato** e manda ao cliente a pergunta (o banco antigo ligou, ofereceu ou depositou?) junto com o link novo. Vai pelo Zap ou, sem janela de 24 h, pelo WhatsApp Web.
- Cada contrato é refeito sozinho **uma vez**. Não refaz, e segue a B776 (pergunta + agente com o motivo), quando: já existe outra troca viva do mesmo contrato; a nota do agente manda não digitar; o cliente contou que aceitou a oferta ou desistiu; nenhum banco deu oferta; ou o banco antigo segurou de novo. Com a etiqueta 00 K nem a pergunta vai.
- "Retenção do contrato … Valor" da FACTA é desconto de atraso: **não é** retenção do banco antigo.
- Agente: com a nota "TROCA REFEITA DEPOIS DA RETENÇÃO" na conversa, não digitar outra nem repetir a pergunta. Não teve oferta → confirmar pelo link novo. Aceitou ou recebeu depósito → não cobrar o link e pedir o extrato atualizado.
- B1176 = 0 volta à B776. Contadores: b1176_refaz, b1176_link, b1176_volta.
- **O que mudou na noite de 28/12 (B1177, B1184, B1187, B1188 e B1191, todas com o OK da Stefany e vistas com cliente real):**
  - A troca refeita usa o saldo e a taxa da proposta retida. Extrato mais novo do cliente (até 7 dias) vale mais.
  - **O Quali diz que o pedido antigo ainda está na CIP** → a nuvem leva a troca para os outros bancos, uma vez.
  - **"Esta operação já foi enviada com dados diferentes" não é recusa do banco:** é a trava do New Corban contra dois envios do mesmo contrato no mesmo dia. A nuvem confere que o envio anterior morreu e que não há portabilidade viva do contrato e manda de novo sozinha. Vale para qualquer troca. Agente: não dizer ao cliente que o banco recusou; o pedido TROCA pode ser repetido no mesmo dia.
  - **"Cep … não Encontrado" também não é recusa:** a nuvem digita de novo sozinha, até 2 vezes, com outro endereço do estado do DDD. Agente: só pedir o CEP ao cliente se a nota disser que a troca parou depois disso (aí vale AJUSTAR DADOS cep=, B1168).
  - **Cliente com a conversa do Zap fechada também tem a régua da portabilidade** (mensagens dos dias, volta do saldo, nova retenção), pelo WhatsApp Web.
  - Link que fica pronto depois das 20h, sem janela no Zap, sai a partir das 8h pelo WhatsApp Web, com o computador do atendimento ligado.

## ⭐ Contrato vendido a outro banco (motivo 013) → a nuvem refaz com quem comprou (Stefany 29/12 10:48 — B1215)
- **Como o banco escreve (C6, texto real):** "Status Atual: Contrato Retido · Motivo: 013 - CONTRATO CEDIDO SEM COOBRIGAÇÃO"; "Proposta Retida pela CIP. Motivo: 013 - Contrato cedido sem coobrigação · Cod.Banco : 753 · Descr.Banco : NBC BANK B"; e a da Núclea, que manda reenviar o pedido "ao banco informado a seguir, visto que tal operação foi objeto de cessão". **É regra da câmara, não é retenção:** o banco antigo não é mais o dono do contrato.
- **O que a nuvem faz:** guarda quem comprou (por contrato, 400 dias) e refaz a troca na hora com esse banco, das 8h às 20h, sem perguntar se o banco antigo ligou. O cliente recebe uma mensagem só, com a explicação e o link novo. Daí em diante toda oferta, simulação e digitação daquele contrato sai com o banco que comprou, enquanto o sistema ainda mostrar o antigo. O número do contrato continua o do extrato do INSS.
- **Quem compra:** o contrato segue a regra de compra do banco NOVO (ex.: contrato do NBC: C6 pela regra geral, Quali com 30 dias, FACTA não).
- **Não refaz sozinha** (agente + pendência da Stefany com o motivo): a observação veio sem o código do banco; o pedido já tinha ido ao banco que comprou; já existe outra troca viva do contrato; o cliente desistiu; nenhum banco fez; ou voltou de novo pelo mesmo motivo. Cada contrato é refeito uma vez.
- **New Corban atrasado:** o C6 reprova de manhã e o New Corban pode levar horas para mostrar. Nesse intervalo a régua não manda nada ao cliente. Quem viu o motivo no C6 pode pedir na hora pelo console: `ret1176_pede` = {"id": <NC>, "ced": <código do banco>, "ver": 1} confere; sem o "ver", refaz.
- **Texto do link desde 29/12 15:05 (B1222, OK da Stefany 15:04):** não diz mais "da sua parte está tudo certo" (a primeira cliente leu isso e perguntou o que tinha que fazer). Diz qual banco comprou, com o nome que aparece no extrato entre parênteses, e "Agora falta só você assinar de novo, igual da outra vez: toca no link, aceita e tira a selfie". Agente: se o cliente perguntar, a resposta é a mesma, falta assinar o link novo.
- `B1215 = 0` desliga. Contadores: b1215_refaz, b1215_usa, b1215_agente.

## Portabilidade recusada → refazer (B724, 21/12; para a retenção vale a B1176 acima)
- Sinal: no histórico do New Corban aparece **"Status: Portabilidade Recusada"** e uma perna do par (Port com Refin ou Refin da Port) fica **cancelada/reprovada**. Port e refin andam juntas: caiu uma, cai a outra.
- O que fazer: **refazer a mesma proposta** (mesmo contrato de origem, mesmo prazo) e mandar ao cliente o texto aprovado, com o link novo:
  > {Nome}, tudo bem? O banco cancelou a troca do seu contrato do *{banco de origem}*, aquele de parcela de *R$ {parcela}*, que ia te liberar *R$ {troco}* 😕 Aconteceu alguma coisa? O banco onde está esse empréstimo te ligou ou te ofereceu alguma proposta? Você aceitou?
  > Se ainda quiser seguir com essa troca, já refiz ela pra você. É só assinar de novo por esse link 👇
  > {link}
- Sem troco (port sem refin): sai a parte "que ia te liberar". Mais de um contrato no mesmo dia: uma mensagem só, um contrato por linha.
- Antes de refazer: se já há outra port do **mesmo contrato** andando, não refaz. Não precisa cancelar a antiga.
- **Invalidez no C6: o refin da port só em tabela Flex** (com a Esp o C6 devolve "AJUSTAR REFIN").
- Nuvem: a B724 (só leitura) saiu de cena em 28/12: quem refaz é a B1176.

## ⭐ REGRA DA STEFANY 22/12/2026 11:48 — REFIN DA PORTABILIDADE EM AVERBAÇÃO = DESBLOQUEIO DE NOVO (B757)
- Quando o banco paga o **saldo da portabilidade**, o **refinanciamento da portabilidade** (o troco) vai para averbação e o cliente **tem que desbloquear o benefício de novo**.
- Status que dizem isso (C6): **"EM AVERBACAO"** e **"Averbação não realizada. Será realizada uma nova tentativa…"** no refin da port → mandar o **desbloqueio padrão** (linha + passo a passo + vídeo) e cobrar todo dia até o banco mudar o status.
- Depois segue o procedimento normal: desbloqueio → averbação → **anuência** → o cliente recebe o troco.
- Vale para **todos os clientes**. Cliente com **várias propostas** = **vários desbloqueios**: um para cada saldo que o banco pagar (cada refin é uma proposta).
- Na nuvem: B757 (a evolução e o radar tratam o refin da port nesses status como fase de desbloqueio). B757 = 0 desliga.

## ⭐⭐ CADA TROCA TEM O SEU DESBLOQUEIO E A SUA ANUÊNCIA, UMA DE CADA VEZ [B1202] (Stefany 29/12/2026 09:34)
Palavras dela, no caso de uma cliente com 3 portabilidades em que os 3 saldos foram pagos: "Nas averbações de refim de portabilidade, o cliente deve desbloquear o benefício a cada operação […] desbloqueia, faz a anuência de uma operação. Desbloqueou de novo, vai averbar, vai fazer a anuência da outra operação. Depois tem que desbloquear de novo. Se a gente fazer 13 portabilidade, o cliente tem que fazer 13 desbloqueios e 13 anuência. Então tem que ficar atento a isso aí, orientar ela lá certinho, padronizar isso aí na nuvem, na gente, para poder os próximos aí ficar ok."

- **Conta certa:** 1 troca = 1 desbloqueio + 1 anuência do refin. 3 trocas = 3 + 3. 13 trocas = 13 + 13. O desbloqueio de uma **não vale** para a outra: depois de cada averbação o INSS bloqueia o benefício de novo.
- **Ordem, uma troca por vez:** (1) desbloquear → (2) o banco averba → (3) confirmar a anuência dessa troca → (4) desbloquear de novo para a próxima → e assim até a última.
- **O que cada status pede no refin da port (C6):** "EM AVERBACAO" ou "Averbação não realizada… benefício bloqueado" = falta desbloquear · "AGUARDA ANUENCIA" = falta confirmar (o desbloqueio dessa já foi usado; o prazo do banco é de 5 dias corridos) · "AGUARDA AVERB PORT" / "AGUARDA SLDO PORT" = ainda não é a vez dela, nada a pedir.
- **Duas trocas pedindo coisa ao mesmo tempo** (uma em AGUARDA ANUENCIA e outra em EM AVERBACAO): primeiro a anuência, depois o desbloqueio de novo. Diga as duas coisas na mesma mensagem, nessa ordem.
- **O cliente com mais de uma troca precisa saber disso desde a primeira mensagem:** diga quantas são, qual é a vez agora, o que já foi feito e o que vem depois, com o nome do banco antigo e o valor de cada uma.
- ⛔ Nunca diga "já está desbloqueado, é só aguardar" para quem ainda tem outra troca esperando.
- **"Já desbloqueei" / "já confirmei"** de cliente com mais de uma troca: confira no banco de qual troca ele está falando. Agradeça, diga que aquela foi feita e que falta a da próxima (banco e valor), e mande o vídeo do passo que falta.
- Texto base: "Para *cada troca* são 2 passos no Meu INSS: *desbloquear* o benefício e *confirmar* a autorização. Depois de cada uma o INSS *bloqueia o benefício de novo*, por segurança, por isso é um desbloqueio para cada troca."
- **Na nuvem: B1202, no ar desde 29/12 10:01** (texto aprovado pela Stefany 29/12 10:00). Quem tem 2 trocas ou mais, com pelo menos uma portabilidade já paga, recebe **uma mensagem só** com a situação de cada troca (a vez de agora, o que vem depois, o que ainda está no banco, o que já foi pago) e o vídeo do passo. Ela sai quando o banco pede a anuência ou o desbloqueio, quando a portabilidade é paga, quando o troco de uma é pago, e uma vez por dia enquanto falta. No Zap com a janela aberta o vídeo vai como vídeo; com a janela fechada vai pelo WhatsApp Web.
- A anuência e o desbloqueio da própria portabilidade (antes de o saldo ser pago) e quem tem uma troca só continuam como eram. Troca de outro benefício não entra na conta: o bloqueio é por benefício.
- `B1202 = 0` desliga. Contadores `b1202_msg`, `b1202_ja`, `b1202_link`. Registro: "TROCAS UMA DE CADA VEZ".

## ⭐ TODAS AS OPORTUNIDADES, SEMPRE (Stefany 22/12 12:55, cliente final 2590)
- "Não quero nenhum cliente que a gente deixe passar a oportunidade. Todos os clientes têm que fazer todas as oportunidades." O C6 não tem limite de propostas e junta port + refin no mesmo link (ver REGRAS-ESSENCIAIS-AGENTE, regra do C6 sem limite).
- **Pacote da troca (B758, chave `PORT_TODAS`):** o C6 conta como 1 link; não existe mais corte por "link a mais"; todos os contratos que cabem entram (até 26).
- **Reanálise depois do pago (B759, chave `REV_OPORT`):** a nuvem revê as oportunidades do cliente que teve proposta paga (prévia de novo, 1 vez a cada 30 dias) e deixa nota na conversa com o que ainda dá para fazer. Começa em `anota` (só nota); `1` também chama o agente para oferecer.
- Agente: sempre que rever um cliente (voltou, pago, acompanhamento), conferir se ficou contrato sem troca ou renovação e oferecer; aceitou → `PEDIDO À NUVEM: TROCA <contratos>`.

- ⭐ (Stefany 22/12 14:10–14:14 — B766) **RÉGUA DA PORTABILIDADE (1 a 5 dias) CHEGA A TODOS:** cliente sem conversa no Zap ou sem janela de 24 h (antigo Botmaker) recebe a mensagem do dia pela fila do WhatsApp Web (8h–20h, até 12 por volta). Antes ficava "Dia X NÃO saiu".

- ⭐ (Stefany 22/12 14:25 — B769) **OFERTA COMPLETA SEM RESPOSTA EM 30 MIN → A NUVEM DIGITA TUDO**, igual à simulação simples (8h–21h): todas as opções (renovação, trocas, aumento, empréstimo novo) e manda os links. Cliente respondeu antes → agente responde pela escolha dele. Escolha já registrada (OFERTA TUDO / OFERTA 1 e 3) → não digita de novo.
  - **Exceção (B1302, engenheiro 30/12, falha 5635):** nota do agente "⛔ NUVEM: não digitar por falta de resposta", das últimas 24 h, segura a digitação dos 30 min, mesmo escrita antes da simulação; na oferta completa, qualquer "não digitar" escrito depois da simulação também segura. Libera: PEDIDO À NUVEM de DIGITAR ou OFERTA em nota mais nova.

- ⛔⛔ (Stefany 22/12 14:31 "esses casos o agente já sabe resolver" — B770) **TROCA ACEITA E CARD: O AGENTE RESOLVE, NÃO MANDA PARA A STEFANY.** Cliente aceitou a troca de contrato(s) → `PEDIDO À NUVEM: TROCA <números dos contratos como estão no extrato, com o traço>` (pode pôr o CPF junto). A nuvem acha o CPF sozinha (pedido, telefone ou New Corban) e não corta mais o número no traço. Se o pedido voltar recusado, leia o motivo e corrija o pedido; "PENDENTE URGENTE" para a Stefany só quando nenhum pedido resolve. Mover o card (Pago, Assinou, etc.) é tarefa do agente: mova você mesmo.

## FACTA: só o link da portabilidade (Stefany 22/12 14:50 — B771)
A FACTA devolve 2 links (portabilidade e refin). Ao cliente vai **só o link da portabilidade**: o do refin não abre no começo e vai junto. A nuvem já manda assim (B771; B771 = 0 volta a mandar os 2).

## C6: um link só para tudo (Stefany 22/12 14:55 — B772)
O C6 junta port, refin e novo no mesmo link. A nuvem espera todas as trocas ficarem prontas e manda uma mensagem só por link (link igual = junta; link diferente = separado). A troca que não passou (sem oferta ou erro do banco) é contada ao cliente na mesma mensagem ("❌ Não passou no banco agora: parte X…"). B772 = 0 volta ao antigo.
A CONFERIR: se o empréstimo novo do C6 digitado junto com port + refin sai no mesmo link (Stefany acha que sim).

## FACTA no invalidez também na TROCA (Stefany 22/12 15:05 "erro grave" — B774, OK 15:08)
A regra B442 (FACTA no invalidez só com 60 anos ou mais OU mais de 15 anos de DDB) vale também para a portabilidade + refin. Caso: cliente de 32 anos, invalidez, DDB 2024, troca digitada na FACTA. Agora a nuvem recusa a FACTA nesse caso e a troca vai para o próximo banco da régua. Sem DDB conhecida e abaixo de 60 anos → não vai para a FACTA. B774 = 0 desliga.

## FACTA recalcula o refin depois da digitação (22/12, casos finais 5972 e 8200)
O valor liberado do refin da FACTA cai ~1 min depois da digitação (ex.: R$ 1.858,60 → R$ 571,69). Antes de dizer valor ao cliente, conferir o valor liberado do refin no New Corban DEPOIS da digitação. Nunca repetir o valor da simulação.

## FACTA: a mensagem do link sai com o valor REAL do refin (B775, OK da Stefany 22/12 15:13)
A nuvem espera 3 min depois da digitação na FACTA, relê no New Corban o valor liberado do refin e monta a mensagem com o valor real (a FACTA recalcula ~1 min depois). New Corban fora → sai com o da simulação, como antes. B775 = 0 desliga. O agente continua conferindo o valor no New Corban antes de falar valor ao cliente.

## Follow-up pós-retenção / portabilidade frustrada (Stefany 22/12 15:26 — B776)
_Desde 28/12, na retenção a nuvem refaz a troca antes (B1176; desde 29/12 com o pedido do extrato e a espera de 30 minutos, B1234, acima). O que está aqui vale para a "portabilidade já finalizada" e para a retenção que ela não conseguiu refazer._
A régua da portabilidade não para mais calada quando a troca é reprovada por retenção ou por "portabilidade já finalizada": manda ao cliente (Zap ou WhatsApp Web, 8h–21h; fora disso espera) a pergunta se o banco antigo ligou/ofereceu/depositou valor e, se não, pede o extrato de empréstimos atualizado para refazer; chama o agente. Uma vez por cliente em 7 dias. Outros cancelamentos (substituída, desistência) seguem como antes. B776 = 0 volta ao antigo.

## Régua: uma mensagem por passo por cliente (Stefany 22/12 15:40 'sim' — B777)
Cliente com várias trocas recebe UMA mensagem de cada passo da régua no dia (antes saía uma por proposta: caso Veronice, 4 "Dia 0" iguais). B777 = 0 volta ao antigo.

## Funil "Portabilidade INSS" no CRM do Zap (Stefany 23/12 14:19 — B832)
Fala dela: "criar também a parte da portabilidade que não tem lá… assinou, aguardando CIP, enviado para CIP, primeiro dia… quinto dia, porque aí a gente consegue controlar o fluxo dos clientes por ali… saber quem a gente tem que abordar para não perder o saldo no dia… e ensinar certinho o agente e o robô a classificar correto o cliente."

Depois que a troca é ASSINADA, o card do cliente sai do funil "Vendas INSS" e passa a andar no funil **"Portabilidade INSS"**. Quem move é a NUVEM, sozinha, a cada 10 minutos, pelo status do banco (as duas pernas: portabilidade e refin) e pela linha do tempo da proposta. Cliente com várias trocas fica na coluna da troca MAIS URGENTE.

| Coluna | O que quer dizer | Quem age |
|---|---|---|
| Assinou - banco analisando | Assinou; o banco novo analisa crédito e documentos, ainda sem pedir o saldo | banco |
| Falta documento | O banco pediu documento | cliente manda; nós anexamos |
| Falta desbloqueio | Benefício bloqueado para empréstimo (antes do saldo, ou depois do saldo pago, para o troco sair) | cliente (Meu INSS / 135) |
| Falta anuência da portabilidade | O cliente precisa confirmar a portabilidade no Meu INSS; tem data limite e, vencendo, a troca cai | cliente |
| CIP - aguardando envio | Aprovada, o pedido do saldo ainda não saiu (ou saiu hoje) | banco |
| CIP - 1º ao 5º dia útil | Dias ÚTEIS contados do pedido do saldo, os mesmos da régua ("Dia X de 5") | banco antigo; nós cuidamos do cliente |
| Prazo vencido - cobrar o banco | Passaram os 5 dias úteis sem o saldo, ou a anuência venceu | nós |
| Saldo voltou - ajustar refin | O saldo voltou diferente do previsto: ajustar o refin | nós |
| Saldo pago - refin averbando | O banco novo quitou o contrato antigo; falta o refin averbar para o troco sair | banco |
| Risco - banco antigo ofereceu | O cliente falou de oferta do banco antigo ou de desistir | agente, HOJE |
| Troco pago | Troca concluída | fim |
| Banco antigo segurou | Retenção | fim (follow-up B776) |
| Reprovada ou cancelada | O banco reprovou ou a proposta foi cancelada | fim |

Para o agente:
- ⛔ **Não mova à mão o card que está no funil "Portabilidade INSS".** A nuvem recoloca pela situação do banco na volta seguinte. Se a coluna parecer errada, escreva na nota `ENGENHEIRO: card da portabilidade na coluna errada — <o que você viu no banco>`.
- **Use a coluna para saber o que falar**: "Falta desbloqueio", "Falta anuência" e "Falta documento" = o cliente tem uma tarefa → mande o padrão daquela fase (dsg25a + dsg25 · /anuencia + /anuencia2 · CLT1) se ainda não saiu hoje. "CIP - 4º dia" e "5º dia" = o banco antigo costuma ligar → reforçar a regra da retenção [B551]: responder NÃO ao banco antigo.
- **"Risco - banco antigo ofereceu" é venda em perigo**: PRIORIDADE 00 e B551 — pedir a proposta do banco antigo para comparar, mostrar o que ele perde (troco + meses sem desconto) e pedir para responder NÃO. Nunca orientar a aceitar.
- Enquanto o card está numa coluna ativa da portabilidade, simulação nova, link ou "sem margem" NÃO tiram o card de lá: é de propósito (a troca em andamento é o que mais vale). O atendimento do outro produto segue normal na conversa.
- Um card por cliente: quem tem empréstimo novo E troca em andamento aparece só no funil da portabilidade até o troco sair.
- Na nuvem: B832 (chaves B832, PF_GUARDA, PF_MIN, PF_MAX; kv `pf_modo` = `ver` ou `liga`, `pf_max`).

## Régua olha o status a cada 2 h; saldo que voltou é avisado no mesmo dia e a régua para (Stefany 24/12 11:39 "Sim" — B898)
Antes a régua só lia o status quando mandava a mensagem do dia (uma vez por dia útil): saldo devolvido de manhã, reprovação ou fala do cliente depois das 10h só eram vistos no dia útil seguinte (no feriado, 4 dias depois), e o cliente ainda recebia "Dia X" / "hoje termina o prazo" com o saldo já de volta.

- **A cada 2 horas (8h–21h, todos os dias)** a nuvem acorda cada troca em andamento e olha: status no New Corban, esteira do C6, falas do cliente, desbloqueio. As mensagens de Dia continuam só no dia útil e na hora delas.
- **O saldo voltou e a troca seguiu** (a portabilidade saiu de "esperando o saldo" para averbação/pagamento; no C6 também vale o refin sair de AGUARDA SLDO PORT para averbação): a NUVEM manda ao cliente, uma vez, no mesmo dia — *"{Nome}, boa notícia 🙏 {O banco antigo} liberou o saldo da sua portabilidade e ela já está na fase final no {C6 / banco novo}. Assim que concluir, eu te aviso aqui."* — pelo Zap com a janela aberta ou, sem janela, pela fila do WhatsApp Web (8h–20h). Depois disso a régua encerra: nenhuma mensagem de Dia depois do saldo. Cliente com duas trocas do mesmo banco de origem recebe um aviso só no dia.
- **O saldo voltou pedindo AJUSTAR REFIN:** a nuvem NÃO fala com o cliente (o valor pode mudar). O agente é chamado como sempre ("o status mudou…") e a régua encerra.
- **Portabilidade que já está depois do saldo sem a nuvem ter visto a passagem:** a régua encerra sem mandar mensagem de Dia.

Para o agente:
- Não repita o aviso do saldo: quando ele sai, você não é chamado para isso.
- ⛔ Nessa hora **nunca diga que foi pago nem que o valor caiu ou vai cair na conta**: saldo pago ao banco antigo não é dinheiro do cliente (regra de 15/12) — o troco é o refin. Quando a portabilidade constar PAGA, a nuvem manda o padrão de sempre (comemoração + pedido de desbloqueio com o vídeo, B561).
- ⭐ **Toda troca tem DUAS anuências: a da portabilidade (antes do saldo) e a do refin (depois que a portabilidade é paga). Uma não vale pela outra (Stefany 25/12 17:08 "Sim" — B934).** Caso de 24/12: a portabilidade foi paga às 13:40, o banco pediu a anuência do refin às 14:50, a nuvem mandou o pedido às 14:59 e no dia seguinte ninguém cobrou, porque a nuvem contava portabilidade paga como "o cliente já recebeu". Agora o radar cobra o desbloqueio e a anuência do refin todo dia (9h–19h) até o troco sair.
  - Perguntaram se o cliente fez a anuência, ou ele disse que "já autorizou"? Veja de QUAL proposta é: confirmada na portabilidade e "AGUARDA ANUENCIA" no refin = ainda falta a do refin → /anuencia + /anuencia2.
  - Refin com nota velha de "bloqueado" e a portabilidade com "Anuência confirmada" depois dela: ele já desbloqueou; não pedir de novo enquanto a portabilidade não for paga. Depois de paga, se o banco voltar a dizer bloqueado, aí sim pedir.
  - "Sobra de quem já recebeu" (sem cobrança, B756) é só a MESMA operação já paga: mesmo produto, mesmo benefício e, na troca, a mesma parcela. Empréstimo novo, refinanciamento ou outra troca paga não tira esta da cobrança.
  - Na nuvem: B934 (chave B934 = 0 volta ao de antes; contadores `b934_viva` e `b934_irma`).
- Status que pede ação (desbloqueio, documento, anuência, ajuste) continua chamando você.
- Na nuvem: B898 (chaves B898, B898_ACORDA, B898_SALDO, B898_AVISO; B898_H = horas entre as leituras; B898_LOTE = trocas acordadas por volta).
- **Fala já vista não vira chamado novo (Stefany 25/12 14:43 "Sim" — B900):** fala comum do cliente que já tem nota do agente ("AGENTE NUVEM") 15 s ou mais depois dela só é marcada como lida; a régua não abre outro chamado, nem um por troca. Continua chamando: fala sem nota do agente depois dela (nota da nuvem e nota apagada não contam), oferta do banco antigo/desistência (B893), COMBINADO e SIM (resposta padrão) e mudança de status. Chave B900 = 0 volta ao de antes; contador `b900_javisto`.

## Troca do C6 parada por centavos e troca recusada na tela do link (Stefany 25/12 14:22, 14:41 e 15:23 — B931, robô 17.96)

**1. O C6 parou em "AJUSTAR MARGEM" porque a parcela passa centavos do máximo.** Caso: duas trocas assinadas em 23/12 ficaram dois dias paradas porque a parcela passava R$ 0,01 do máximo do INSS (consignável + RMC + RCC, arredondados, somam 1 centavo a mais que os 45% da base; o extrato mostra margem 0,00). Stefany 14:22: "assim que você conseguir, dando tudo certo, a gente padroniza pro robô também fazer esses casos sozinho" e "a parcela a gente só abaixa no refin… a parcela da port fica igual".
- O robô do C6 baixa SÓ a parcela do refin até o valor máximo que o próprio banco escreveu nas Observações, com a mesma tabela, o mesmo prazo e a mesma conta. A parcela da portabilidade não muda.
- Sozinho ele só faz refinanciamento, com diferença de até R$ 1,00 e com o troco caindo no máximo R$ 30. Fora disso não grava nada e avisa a Stefany. Empréstimo novo acima da margem segue a regra de 22/12: refazer na margem certa.
- Na digitação da troca, a nuvem já tira esse centavo do refin quando o extrato mostra que ele vai faltar.

⛔ **2. Alterar proposta no C6 abre "NOVA FORMALIZACAO": a assinatura antiga NÃO vale mais.** O cliente confirma de novo por um link NOVO, um só para todas as propostas abertas dele no C6. O link que está no New Corban fica velho. Nunca diga que ele "já assinou tudo" e nunca mande o link antigo. A nuvem manda o link novo com os valores (texto aprovado pela Stefany em 25/12 14:41) e chama você se ele não assinar (40 minutos, dia seguinte e mais um dia).

⛔⛔ **3. O cliente recusou na tela do link → REFAZER E MANDAR O LINK, SEM PERGUNTAR** (Stefany 25/12 15:23: "Já tem que refazer nem precisa perguntar refaz e manda o link"). Caso: o cliente assinou uma troca e recusou a outra na mesma tela, um minuto antes de reclamar da demora. No C6 isso aparece como REP · REPROVADA · CANCELADO e, nas Observações, "Proposta cancelada por solicitação do cliente durante o aceite".
- A nuvem refaz sozinha só aquela troca, uma vez, e manda o link novo. Você não pede TROCA nem digita outra: a nota dela diz "REFAZENDO".
- Recusou de novo a mesma troca → a nuvem não insiste e chama você: descubra o que travou (valor, medo do link, parcela) antes de oferecer de novo.
- Proposta que não é troca → você refaz na hora, com a mesma opção, e manda o link dizendo em 1 linha que ela ficou como recusada na tela.
- Só não refaça se ele disse claramente que não quer. O que ele já assinou não se mexe.

**4. Cliente com troca em andamento que pergunta do dinheiro está falando da TROCA, não do aumento** (caso de 25/12 14:58: a resposta automática "só em janeiro ou fevereiro" quase fez o cliente desistir da troca). A nuvem não manda mais essa resposta quando há troca viva; quem responde é você.

Na nuvem: B931. Chaves: `B931` = 0 desliga tudo; `B931_ENS` = 1 o robô vai até o fim e não grava; `B931_MSG` = 0 não manda ao cliente (chama o agente com o link); `B931_CENT`, `B931_AUM` e `B931_REFAZ` = 0 desligam a prevenção do centavo, a regra 4 e a regra 3. No robô: `v1796_off` = 1 desliga; `mg1796_lim` (R$ 1,00) e `mg1796_troco` (R$ 30) são os limites.

## ⭐⭐ O EXTRATO MANDA NA TROCA, CHEGUE QUANDO CHEGAR (Stefany 25/12 19:29 — B944 e B947)

Palavras dela: *"quando o cliente manda o extrato, essa simulação deve ser refeita considerando o extrato do cliente, a taxa real… mandar para ele a nova simulação já com o link das propostas… e ajustar para a gente também a melhor condição comercial, desde que cabe na ponderada… o extrato de empréstimo é prioridade comparado ao que está no sistema"*.

**O que estava errado.** A nuvem não lia todos os contratos do extrato (Mercantil, PAN, QI, Banrisul, Banco Seguro e os suspensos). Sem o contrato, usava a taxa padrão do sistema (1,50%), a ponderada ficava baixa e o C6 só dava Flex 4 ou 5, ou recusava a troca que o cliente já tinha aceitado. E o extrato que chegava depois do link não mudava nada.

**Como fica (a nuvem faz sozinha):**
- **Extrato antes da oferta:** o valor já sai pela taxa dele.
- **Extrato depois do link, sem assinatura:** refaz a conta. Melhorou → o robô cancela a antiga no C6, a nuvem digita a nova na melhor tabela e manda o link novo com o texto aprovado por ela em 25/12 22:17 ("refiz a sua troca com o extrato que você me mandou… O link anterior não vale mais"). Não melhorou → o link antigo continua.
- **Extrato até 3 dias depois de "nenhum banco fez":** refaz a conta; coube → digita e manda o link.
- **Recusa só pela taxa em pelo menos um banco e sem extrato:** pede o extrato e espera até 3 h antes de desistir (vale para invalidez, em que Quali e FACTA recusam por regra).
- **Contrato que o extrato não mostra mais:** não vai para a oferta nem é digitado.
- **Extrato já mandado vale 7 dias para a troca (B968, no ar 26/12 09:14; OK da Stefany 09:11):** a nuvem guarda os contratos de cada extrato que lê, por benefício. Sem extrato das últimas 36 h, usa o guardado, com a taxa e as parcelas dele. Outro PDF depois do extrato, um extrato velho ou o extrato do outro benefício não apagam. Se todos os contratos da troca já foram lidos, ela não pede o extrato de novo. Quando pede, espera os 30 min antes de digitar. A margem de empréstimo novo não muda. Caso de 26/12: extrato à 01:25, PDF de um contrato à 01:33 e, na troca pedida às 08:11, a nuvem pediu o extrato 2 vezes e simulou a 1,50% dois contratos de 1,85%.
- **Todo PDF que chega é lido, e a conta da troca também vem do extrato de até 7 dias (B1306, engenheiro 30/12, falhas 5840 e 5844):** PDF sem legenda mandado com a oferta do aumento aberta (ou no meio de outro fluxo) não era lido; dois dias depois a troca pediu o extrato de novo e saiu com a conta do sistema. Agora ele é lido e guardado, sem mensagem ao cliente. Na troca, a conta corrente desse extrato, se for do mesmo benefício, vem antes da conta do sistema; a que o cliente mandou no pedido continua na frente. `B1306 = 0` desliga.

**O que não mexe:** proposta assinada, troca digitada junto com empréstimo novo, cliente com 00 K e conversa com a nota `⛔ NUVEM: não digitar a troca`.

**O que é com você (agente):**
- Chegou o PDF → 1 linha ("recebi o extrato, já te retorno") e espere a nota da nuvem. ⛔ Não peça TROCA, não digite outra, não cobre o link antigo e não fale valor enquanto ela confere.
- *"O link que ele já recebeu continua valendo"* → diga que conferiu e que pode assinar.
- *"O VALOR DA TROCA CAI"* (mais de 10%) → explique com jeito o valor certo, com a mesma parcela, e pergunte se pode seguir. SIM → `POST /ag/port` com `{"acao":"extrato","cpf":"…","queda":1}`.
- *"NENHUM BANCO OFERECE"* ou *"O CONTRATO DA TROCA NÃO ESTÁ MAIS NO EXTRATO"* → não cobre mais aquele link; dê o retorno sem falar de comissão e ofereça outro contrato ou o que couber.
- `saldoReal` só para contrato que a nuvem disser que não leu (foto, print, PDF que não abriu).

Chaves: `B944` = 0 (leitura completa) · `B968` = 0 (extrato de até 7 dias; `B968_DIAS` muda o prazo) · `B947` = 0 (tudo) · `B947_REFAZ` = 0 (só o refazer) · `B947_PEDE` = 0 (só o pedido do extrato antes de desistir) · `B947_COM`, `B947_TROCO`, `B947_QUEDA` (R$ 20, R$ 50 e 10%).

## Renovação reprovada pelo C6 não volta na oferta por 30 dias (B1101, engenheiro 27/12, falha 4783)
Não é regra nova: é a regra da Stefany de 08/12 ("banco reprovou → não simula de novo 30 dias"), que só valia no empréstimo novo. Agora a oferta de renovação do C6 também olha as propostas do CPF. A renovação mais nova no C6 foi reprovada há menos de 30 dias → a nuvem não oferece nem simula, e o contrato tenta a troca (igual à recusa na simulação).
Não contam: proposta cancelada por desistência, perna da portabilidade e recusa por "propostas em andamento" (B821). Se a leitura do New Corban falhar, fica como antes. Chave: `B1101` = 0.
**Na FACTA também (B1301, engenheiro 30/12, falha 5836):** a FACTA grava a recusa como CANCELADA e o motivo fica nos retornos do banco (ex.: "CANCELADO - POLITICA INTERNA - Ação Judicial"). A renovação mais nova na FACTA foi recusada pelo banco há menos de 30 dias → a nuvem não simula nem oferece, e os contratos tentam a troca. As mesmas exceções acima. Chave: `B1301` = 0.

## ⭐⭐ SALDO VOLTOU E NÃO ENQUADROU → EXPLICAR AO CLIENTE COM CLAREZA (Stefany 30/12/2026 16:44)

Palavras dela: *"quando o cliente vir questionando que não pagou o saldo e a gente saber que é em virtude de taxa, coisa de enquadramento, isso aí tem que ser claro, explicado para o cliente, mostrar para ele por que não pode ser feito."*

- **O que explicar:** a portabilidade é uma tentativa e depende de vários fatores; o banco antigo só informa o saldo devedor depois da digitação, e antes disso a conta é uma estimativa (a não ser que o cliente peça o saldo ao banco dele); o saldo voltou diferente e não enquadrou, por isso o banco não fez a compra daquele contrato. Se há outra tentativa em andamento, dizer que é outra.
- **Não dizer** "está em ajuste", "falta a nossa equipe abrir a etapa" ou "avançou" quando já se sabe que não enquadrou.
- **Antes de afirmar que não enquadrou,** conferir as duas pernas (portabilidade e refin) e a nota do chat principal na conversa.

## ⭐⭐ ORDEM DOS DADOS NA TROCA: saldo que voltou → extrato do cliente → sistema (Stefany 30/12/2026 14:59 e 15:33 — B1363)

Palavras dela (14:59): *"a redigitação de porte que estão sendo feita, quando redigita, considera o saldo devedor que voltou, e se não tiver o saldo devedor, utiliza […] o extrato de empréstimo do cliente como prioridade, tanto na digitação quanto na redigitação, extrato de empréstimo. Mas se não tiver, a informação do sistema, é isso."* Às 15:33, à pergunta "na redigitação, extrato com mais de 7 dias ainda vale mais que o sistema?": *"sim"*.

- **A ordem, na digitação e na redigitação:** 1º o saldo devedor que voltou da câmara; 2º o extrato de empréstimo do cliente; 3º, só sem os dois, o sistema.
- **O que a nuvem faz sozinha (B1363, no ar desde 30/12 16:54):** quando o saldo volta numa portabilidade do C6, ela lê no New Corban o que o banco escreveu (saldo, parcelas a vencer, valor da parcela) e guarda por contrato. Por 30 dias, toda oferta, simulação, digitação e redigitação desse contrato usa esses números. No resultado da simulação a origem do saldo aparece como "CIP: saldo que a câmara devolveu em dd/mm".
- **O agente não precisa mais informar o saldo à mão** quando ele já está guardado. Se informar (`saldoReal` no pedido), vale o informado.
- **Limites:** (1) só o C6 escreve esses números; FACTA e Quali seguem pelo extrato e pelo sistema. (2) O C6 nem sempre escreve o retorno no New Corban; aí não há o que ler, e vale o `saldoReal` informado pelo agente ou lido pelo robô na tela. (3) Contrato que sumiu do extrato do cliente continua fora. (4) Números que não fecham com a parcela do contrato não entram, e a simulação avisa.
- **Extrato com mais de 7 dias na redigitação (B1364):** ainda NÃO está no ar. Hoje o extrato lido vale 7 dias.
- **Ainda NÃO visto com cliente de verdade:** uma redigitação usando o saldo guardado.

## ⭐⭐ SALDO VOLTOU E O C6 PEDE "AJUSTAR TABELA" → O ROBÔ AJUSTA E APROVA SOZINHO (Stefany 29/12/2026 08:57 — B1200, robô 18.07)

- **Palavras dela:** "Então pode programar para você mesmo fazer isso aí […] se já conseguir programar para o robô fazer, ótimo. Assim que vir um saldo, né, ele vê lá a melhor condição pra gente e já aprova. Nesse caso eu só tinha Flex 5, aprovar e seguir."
- **O que acontece:** o saldo do banco antigo volta diferente do previsto, o refin sai da faixa da tabela e o C6 para em PEN · AJUSTAR TABELA. O prazo é **até as 16h do mesmo dia**; sem o ajuste o banco cancela a troca à noite (2 casos em 28/12).
- **Como se faz na tela (visto em 29/12, dois clientes):** link da atividade AJUSTAR TABELA (abre em ~1 min) → *Atualizar Lista de Contratos* no refin → **Valor Solicitado = saldo que voltou + troco que o cliente assinou** → *Calcular* → marcar a tabela → *Gravar* (o Gravar já é a aprovação). ⚠️ Só clicar em Calcular, com o Valor Solicitado zerado, usa a taxa cheia de cada tabela e parece que nenhuma cabe; com o valor preenchido o C6 acha a taxa dentro da faixa.
- **30/12, robô 18.16: o ajuste usa o saldo, o prazo, a parcela e a taxa que a CIP devolveu**, e a portabilidade vem antes do refin. Taxa de entrada acima da Flex 1 → portabilidade na Normal (Stefany 30/12 08:56, comissão maior). Não coube → esses mesmos números vão para a simulação da FACTA e do Quali (Stefany 30/12 08:33). Detalhes no arquivo 10.
- **30/12, robô 18.14:** uma sessão da tela por ajuste, nunca grava com o Valor Solicitado zerado, tenta de novo quando o C6 abre a proposta errada ou recusa, e solta a trava que ele mesmo deixou. Detalhes no arquivo 10. **AJUSTAR TAXA PORT** é outra atividade (a taxa da portabilidade): por enquanto o robô só lê a tela; o prazo é o mesmo, 16h do dia.
- **30/12, nuvem B1304 (Stefany 07:50 "Esse processo precisa ficar autônomo", OK às 09:03):**
  - Tropeço do robô (tela, sessão, sem resposta) vira outra ordem na esteira seguinte: até 4 no dia, até as 15h30. Enquanto há tentativa, ninguém é chamado.
  - **Não coube → o agente recebe os números da CIP** (saldo, prazo, parcela e taxa) e simula a FACTA e o Quali com eles, nunca com os do sistema. Depois segue a regra logo abaixo.
  - Parcela da CIP bem diferente da assinada, ou o banco devolvendo **AJUSTAR TAXA PORT** → tarefa para a Stefany, com o limite de taxa. O robô não muda a parcela da portabilidade.
  - **O ajuste entrou (pelo robô ou por alguém na tela) → o cliente recebe o aviso padrão do saldo.** Antes não saía: depois do ajuste a linha da portabilidade continua escrita AJUSTAR REFIN, e quem mostra que entrou é o refin em AGUARDA AVERB PORT.
  - O par da troca é o número mais perto do mesmo CPF (pode haver outro cliente no meio). O maior troco vai na frente.
  - Alguém já resolveu na tela e o cliente já teve o retorno → pôr o nº do refin em `b1304_fora` (kv, lista) para o robô não refazer. `B1304 = 0` desliga; `B1304_MAX` muda as 4 tentativas.
- **O que o robô faz sozinho:** mantém o troco e a parcela que o cliente assinou; entre as tabelas que o banco aceitar, marca a de **maior comissão**; respeita o par com a tabela da portabilidade (seção "C6 — qual tabela de portabilidade vai com qual tabela de refin"); não ajusta com taxa de entrada abaixo de 1,35%; confere conta, prazo, parcela e portabilidade antes de gravar; espera a análise do banco. Não precisa de assinatura nova. Nunca cancela.
- **Deu certo:** nota na conversa e o aviso padrão "o saldo voltou" sai sozinho. Ninguém é chamado.
- **Só cabe com troco menor:** o robô NÃO grava. O agente explica e pede o SIM (regra da Stefany de 07/12, B474). Com o SIM: `POST /ag/port` com `{"acao":"ajuste","num":"<nº do refin>","troco":<valor aceito>}`; o robô grava e a nuvem chama de volta. Vale até as 15h30.
- **Não coube em nenhuma tabela:** vale a regra logo abaixo (FACTA e Quali com o saldo certo).
- **O robô não conseguiu (tela, prazo):** a Stefany recebe a tarefa com o motivo, a tempo de fazer na tela até as 16h.
- **A tabela mudou no banco → a planilha de comissão tem de mudar junto (Stefany 29/12 09:01).** O New Corban continua mostrando a tabela antiga. Cada ajuste do robô fica guardado na nuvem (`tbaj:<nº do refin>`: tabela de antes, tabela de agora, saldo e troco); ajuste feito na mão entra na lista do dinseguro-docs (`comissoes/nuvem/tabelas_trocadas.json`). O relatório de comissão usa a tabela de agora.
- Chaves: nuvem `B1200` = 0 desliga; `B1200_ENS` = 1 o robô vai até o fim e não grava. Robô: `v1807_off` = 1. Contadores `b1200_*`.

## ⭐ Saldo voltou e o refin NÃO coube na ponderada do C6 → tentar FACTA e Quali com os dados certos; não coube em nenhum → avisar o cliente (Stefany 28/12/2026 09:03)
- **Palavras dela (resposta à pergunta das 08:57 do chat da auditoria):** "Pode publicar na nuvem essa parte da etiqueta que você falou, levando a 01A, trocar para 08, da renovação para [09], isso aí ok. Essa parte do lembrete explicando 2 horas depois para a lista da facta, quem não mandou sim, tá aí ok. Agora, qual é o sentido? Nunca vai fazer isso. Portabilidade com refino, só digitar com a taxa do contrato confirmada? Claro que não. Claro que não. Não tem isso aí, não cria isso aí, nunca pedi isso. Não mesmo. E outra coisa, nesses casos do [cliente], como a gente não tem um banco que pega uma ponderada dessa com essa taxa, tem que tentar em outro banco, mas eu creio que não vai ter. Acho que a gente digitou já não tem. Mas assim, pegou um contrato que não coube no C6, o padrão é o seguinte, a gente vê nos outros que a gente tem, vê se cabe redigitação, né? E já com os dados do saldo correto, né? O saldo, o prazo certo, né? As parcelas pagas a vencer certinho, e já simular em outro banco. No nosso caso, aí, os outros bancos disponíveis acho que são Facta e Quali, e ver se a gente consegue enquadrar esse contrato em outro banco. Se não enquadrar, já vou mandar para ele, infelizmente, né? Em virtude da taxa dele, que a taxa do contrato dele foi muito baixa, o banco não conseguiu finalizar o pagamento do saldo. E futuramente, quando ele tiver mais parcelas pagas, a gente vai entrar em contato e tal. Mas no momento ele não consegue enquadrar."
- **Caso que originou (28/12, cliente do Zap, C6):** o saldo voltou da CIP R$ 693,96 acima do digitado. A taxa de verdade do contrato era 1,3758% e não o 1,50% usado na conta (o saldo digitado veio da consulta do New Corban, que não sabia a taxa e usou a taxa padrão dele). Com 79 parcelas em aberto o teto da ponderada do C6 caiu de 1,59% para 1,5032%, abaixo do mínimo do refin (1,55%). Nenhuma tabela de refin do C6 aceitou.
- **Padrão:** (1) contrato que não coube no C6 → olhar os outros bancos que temos (hoje FACTA e Quali) e simular de novo **com os dados certos**: o saldo que a CIP devolveu, o prazo certo e as parcelas pagas e a vencer certas. (2) Coube em outro banco → redigitar lá (a proposta do C6 ninguém cancela; o banco encerra a dele). (3) **Não coube em nenhum → avisar o cliente**, na linha dela: infelizmente, por causa da taxa do contrato dele, que é muito baixa, o banco não conseguiu concluir o pagamento do saldo; no momento não enquadra; quando ele tiver mais parcelas pagas a gente entra em contato.
- **Como simular com o saldo certo (nuvem, só simula, não digita):** pedido de simulação da troca com `saldoReal` (contrato → saldo da CIP), `bancos` (FACTA e QUALIBANK) e `so` (o contrato). Ver `regras/PORTABILIDADE-REGRAS-BANCOS.md`, "Como pedir".
- ⛔ **NÃO EXISTE a regra "portabilidade com refin só digita com a taxa do contrato confirmada / pede o extrato antes".** O chat da auditoria propôs em 28/12 e ela recusou: "Claro que não. […] Não tem isso aí, não cria isso aí, nunca pedi isso." A nuvem segue digitando com a melhor taxa que tiver (extrato do cliente quando houver, depois os sistemas). Ninguém propõe isso de novo.
- **Ainda NÃO visto com cliente de verdade:** uma redigitação em outro banco depois de o C6 não aceitar o refin por causa do saldo que voltou.

## ⛔ NUNCA consulta flash para TROCA · o padrão do extrato na troca vale para TODOS os bancos (Stefany 28/12/2026 09:09)
- **Palavras dela (resposta à pergunta de 4 itens do chat da auditoria, 09:06):** "Sim, a etiqueta certa da oferta pode publicar. O lembrete explicado da lista da facta pelo WhatsApp Web. Beleza. Portabilidade com refino C6 só com taxa do contrato confirmada. Taxa padrão, pede o extrato antes. Não entendi isso aqui, mas a gente já tem um padrão disso. Isso aí já foi falado antes. A gente simula com a taxa do sistema. Se o cliente aceitar, a gente pede o extrato. O cliente mandou o extrato, a gente altera a simulação com base no extrato do cliente. Passou 30 minutos e não recebemos o extrato, a gente faz com a taxa do sistema. Isso aí é padrão para todos os bancos, não é só o C6. Aí tá aqui, a oferta de troca usar contratos da consulta flash ou do extrato […]. Não, nunca fazer consulta flash para troca, nunca, é muito caro, não compensa. E não, isso é 4, não tem nada a ver. […] nada a ver essa 4 com nada."
- ⛔ **NUNCA fazer consulta flash para troca (portabilidade, refin, renovação): "é muito caro, não compensa".** A oferta de troca usa os contratos que a consulta normal mostra. Contrato novo que só a flash mostraria fica de fora até aparecer na consulta ou no extrato que o cliente mandar. Ninguém propõe de novo "usar a flash na troca".
- **O padrão do extrato na troca (reafirmado por ela; vale para todos os bancos, não só o C6):** (1) simula com a taxa do sistema; (2) o cliente aceitou → pede o extrato; (3) o cliente mandou → a simulação é refeita com base no extrato; (4) passaram 30 minutos sem o extrato → faz com a taxa do sistema. Nada disso muda.
- ⛔ Segue recusada a ideia "só digitar com a taxa confirmada" (seção de cima, 09:03).

## ⭐ Extrato mudou o valor da oferta → dizer que foi refeito pelo extrato e REENVIAR A SIMULAÇÃO INTEIRA, não um resumo (Stefany 28/12/2026 09:07)
- **Palavras dela:** "Outra coisa que eu vi aqui na [cliente], por exemplo, ela recebeu uma simulação padrão com base na taxa de sistema da portabilidade. Depois que manda o extrato, a gente tem que deixar mais claro para o cliente que a gente reanalisou o extrato, a simulação, se tiver alteração, né? Não é muito provável que tenha, mas se tiver alteração a gente tem que informar o cliente. Com base no extrato, a gente refez um cálculo, fez o cálculo e o [troco] é esse, tal, remandar a simulação novamente. Não só um resuminho, igual foi no caso [dela]."
- **Caso que originou (27/12, cliente do Zap):** recebeu a oferta padrão da troca pela taxa do sistema ("a partir de R$ 500"); mandou o extrato; a conta pelo extrato caiu para "a partir de R$ 100". O agente respondeu com 5 linhas ("conferi por ele e o valor da troca mudou. Fica assim: 1… 2… 3…"). Ela chamou de "resuminho": o cliente não recebeu a simulação de novo.
- **Regra:** quando o extrato muda o valor (para mais ou para menos) e o cliente ainda não escolheu nem assinou: (1) dizer com clareza que **refizemos o cálculo com base no extrato que ele mandou** e que o valor ficou outro; (2) **reenviar a simulação inteira, no modelo padrão da oferta** — uma mensagem por opção, com o valor novo, a parcela que continua a mesma, o banco que quita o contrato e o prazo, e no fim o resumo numerado com a pergunta da escolha; (3) não usar resumo curto no lugar. Extrato que não muda nada: 1 linha ("conferi pelo seu extrato e os valores continuam os mesmos") e segue.
- **Quem faz hoje:** o agente, à mão, copiando o modelo padrão da oferta que já está na conversa e trocando só os valores. Pedido aberto para a nuvem fazer sozinha (aguarda o OK da Stefany para publicar).
- Continua valendo o resto da seção "O EXTRATO MANDA NA TROCA" (25/12): extrato depois do link refaz e manda o link novo; queda de mais de 10% pede o SIM antes de seguir.

## Troca com oferta → digitar na linha da maior comissão e mandar a oferta e o link, sem perguntar de novo (Stefany 28/12/2026 10:56: "Sim sempre")

- **Pergunta do chat da auditoria (28/12 10:52):** "Posso digitar no C6 os 3 contratos da [cliente, final 7178] na linha da maior comissão e mandar o agente enviar a oferta e o link para ela hoje, pelo Zap?" **Resposta dela (10:56): "Sim sempre".**
- **O que ela já tinha dito hoje sobre o mesmo caso:** 08:59 "a gente pode oferecer para ela a portabilidade desses contratos … Eles estão com taxa alta, mesmo que não tenha parcela paga, a gente consegue portar e fazer um refim, liberando troco para ela com a taxa menor. Porta na taxa convencional e faz um refim com taxa menor para ela, liberando troco. … E a gente já padroniza para os demais." · 09:19 "tem que fazer um de cada vez … tentar fazer uma tabela flex, portar e fazer uma flex … Portar aí na tabela flex 1, por exemplo, ou flex 2, não faz sentido não caber não … E dá uma olhada direito no facta também, contrato por contrato. Ver quem vai ficar com a melhor comissão pra gente e digita e manda pra ela."
- **Como fica, daqui para frente (sem perguntar a ela caso a caso):**
  1. Contrato com taxa alta, mesmo com 0 parcelas pagas → simular a troca **um contrato por vez**, em todos os bancos que temos. Nunca a "múltipla" da FACTA (ela já tinha proibido).
  2. No C6, tentar as tabelas Flex no REFIN, com a portabilidade na tabela Normal (é assim que o banco devolve). ⚠️ Com a portabilidade Normal, refin até a Flex 3; a Flex 4 e a Flex 5 o banco barra (28/12, seção seguinte). Portar na Flex 1 só quando a taxa da portabilidade não cabe na Normal. Ver a seção seguinte ("qual tabela de portabilidade vai com qual tabela de refin"), corrigida pela Stefany às 11:13.
  3. Escolher a linha de **maior comissão** ("a melhor comissão pra gente") que respeita os mínimos do banco. No caso de 28/12 a conta combinada em 11/12 (nota = comissão + 20% do troco) deu a mesma linha.
  4. **Digitar e mandar a oferta e o link ao cliente.**
- **A regra 2b de `PORTABILIDADE-REGRAS-BANCOS.md` ("portabilidade e refin da MESMA família") deixa de barrar:** a linha aprovada mistura portabilidade Normal com refin Flex, como o banco devolveu. ⚠️ Correção de 28/12 11:50: a análise do banco barrou Normal + Flex 5 (seção seguinte).
- **O que NÃO muda:** saldo pelo PADRÃO (taxa tirada do valor emprestado + parcela + prazo); o extrato do cliente manda quando chega; nunca consulta flash para troca; não prometer data de pagamento; mensagem proativa só das 8h às 21h; proposta assinada não se cancela.
- **Avisos que seguem valendo como aviso, não como trava:** pela regra de compra, o C6 só porta contrato com 0 pagas e menos de 360 dias se ele foi feito no próprio banco de origem (a consulta não diz quem fez); e nada averba enquanto o benefício estiver bloqueado.
- **Troco fino:** quando a linha de maior comissão deixa pouco troco, um saldo devolvido pela CIP um pouco maior pede troca da tabela do refin (o banco mostra "AJUSTAR REFIN"). Aí se ajusta para a tabela de taxa menor que ainda caiba; não é o caso de "nenhum banco enquadra".
- **Na nuvem:** ela ainda não faz esta troca sozinha quando o contrato é novo e não está na ficha do FullConsig (o `port_pedido` só lê a ficha). Em 28/12 foi feita pelo conector do New Corban, contrato por contrato. Mudar a nuvem é publicação: só com o OK da Stefany.
- **Feito em 28/12 (final 7178), das 11:02 às 11:10:** os 3 contratos digitados no C6 pelo conector do New Corban, um por vez, com oferta nova na hora de cada digitação. Portabilidade Normal + refin Flex 3 nos dois maiores (trocos de R$ 268,90 e R$ 72,35); portabilidade Normal + refin Flex 5 no menor (troco de R$ 130,24: na Flex 3 o troco ficava abaixo de R$ 50, e a Flex 5 dá comissão um pouco maior que a Flex 4). Troco total da cliente: R$ 471,49, mesma parcela. Conta de liberação conferida: igual à da proposta que o próprio banco aprovou no mesmo dia. Às 11:11 os links de assinatura ainda não tinham aparecido no New Corban; às 11:12 o agente foi chamado (nota na conversa + fila) para mandar a oferta e o link, sem prometer data. **Visto das 11:11 às 11:45:** as duas trocas com Flex 3 ficaram com link (um link só para as duas); a do contrato menor (Flex 5) foi barrada pelo banco e ficou em AJUSTAR TABELA; a nuvem mandou o link às 11:12 e o agente explicou a troca às 11:13; sem resposta nem assinatura até 11:45. **12:16 a 12:56:** a proposta barrada foi ajustada na tela para a Flex 3 e o banco reprovou por troco abaixo do mínimo (R$ 34,84); refeita às 12:39 com portabilidade Normal + Flex 4 (R$ 81,81): barrada às 12:41; refeita às 12:56 com portabilidade Flex 1 + Flex 3 (R$ 61,25): aprovada às 12:58, no mesmo link das outras duas; troco total da cliente R$ 402,50. **Ainda NÃO visto:** assinatura, saldo devolvido pela CIP e o banco aceitando contrato com 0 pagas.

## C6 — qual tabela de portabilidade vai com qual tabela de refin (Stefany 28/12/2026 11:13 + testes no banco das 09:30 às 11:22)

- ⚠️ **CORREÇÃO DE 28/12 11:50 — O QUE O BANCO FEZ DEPOIS DE GRAVAR (vale mais que o simulador).** Das 3 trocas digitadas às 11:02–11:10 com portabilidade Normal (final 7178):
  - as duas com refin **Flex 3** passaram pela análise do banco e ficaram em "AGUARDA FORM DIG WEB", com link (11:11 e 11:16);
  - a terceira, com refin **Flex 5**, o banco barrou 2 minutos depois de gravar. Observação do banco: "Essa tabela nao pode ser utilizada. Por favor, utilize as tabelas correspondentes a tabela da portabilidade conforme comunicado." → refin em **PENDENTE / AJUSTAR TABELA**, portabilidade em **AJUSTAR REFIN**, sem link.
  - **Lição: o simulador e a digitação aceitam pares de tabela que a análise do banco recusa.** O banco tem uma lista de "tabelas correspondentes" (um comunicado dele, que não está no repositório).
  - **Pares já vistos na análise do banco:** Normal + Flex 3 ✓ (28/12, 2 propostas) · **Flex 1 + Flex 3 ✓ (28/12 12:58)** · Flex 1 + Flex 5 ✓ (troca de 16/12 que foi até a CIP) · Normal + Flex 5 ✗ (28/12 11:12) · **Normal + Flex 4 ✗ (28/12 12:41, a mesma mensagem)** · Invalidez + Especial ✗ (10, 16 e 21/12, com a mesma mensagem).
  - **Ainda NÃO vistos na análise do banco:** Normal + Flex 1 ou Flex 2 · Flex 1 + Flex 4.
  - **Com a portabilidade Normal, NÃO digitar refin Flex 4 nem Flex 5: o banco barrou as duas (28/12 11:12 e 12:41).** Quando só a Flex 4 ou a Flex 5 dá troco, a portabilidade vai na Flex 1 + refin Flex, que é o que a nuvem já faz.
  - Proposta que cair em AJUSTAR TABELA: avisar a Stefany (regra B186) e não confirmar ao cliente o valor dela. Ninguém cancela: das 3 propostas antigas com essa mensagem, 2 acabaram reprovadas pelo próprio banco 8 dias depois de criadas e 1 seguia pendente.
  - Conferido no simulador às 11:46, mesmo contrato barrado (parcela R$ 50): com a portabilidade na Flex 1 (parcela da portabilidade R$ 47,88, taxa 1,6707%) o banco devolve refin Flex 3 com troco de R$ 61,25, Flex 4 com R$ 81,81 e Flex 5 com R$ 130,24 (os mesmos trocos da Flex 4 e da Flex 5 com a portabilidade Normal).
  - Pergunta feita à Stefany em 28/12, perto das 12h: o que fazer com o contrato barrado. A pergunta de publicar esta regra na nuvem (11:26) foi retirada.
  - ⭐ **STEFANY, 28/12 12:25 — a regra, nas palavras dela:** "normal, a port[abilidade] normal pode usar qualquer ref[in], sempre visando nossa rentabilidade, né? Nosso máximo de rentabilidade. E quando vai usar a tabela flex, também se enquadrar dentro da ponderada, você pode utilizar qualquer tabela de ref[in], menos a especial nos dois casos."
  - **O que o banco deixou e não deixou no mesmo dia (a escolha da tabela respeita os dois):**
    - **Troco mínimo:** a proposta barrada com a Flex 5 foi ajustada na tela para a Flex 3 às 12:16 e o banco reprovou às 12:17: "Valor de liberacao ao cliente inferior ao valor minimo permitido" (o troco tinha caído para R$ 34,84; o mínimo do manual é R$ 50).
    - **Portabilidade Normal + refin Flex 4:** digitada às 12:39 (troco de R$ 81,81) e barrada às 12:41 com a mesma mensagem da Flex 5 ("utilize as tabelas correspondentes a tabela da portabilidade") → AJUSTAR TABELA.
    - **Portabilidade Flex 1 + refin Flex 3:** digitada às 12:56 para o mesmo contrato (parcela da portabilidade baixada para a taxa caber na Flex 1; troco de R$ 61,25). **O banco aprovou às 12:58 e pôs no mesmo link das outras duas (13:06, "AGUARDA FORM DIG WEB").**
  - **Como fica, juntando a regra dela com o que o banco deixa:**
    1. Sempre a tabela de refin de **MAIOR COMISSÃO** que caiba na ponderada, que deixe o troco no mínimo do banco (R$ 50 no C6) e que o banco aceite com a tabela da portabilidade. Especial nunca (só com Especial).
    2. **Portabilidade Normal:** o banco aceitou o refin até a **Flex 3**. Flex 4 e Flex 5 ele barra.
    3. **Quando só a Flex 4 ou a Flex 5 dá troco, ou quando o troco da Flex 3 fica abaixo de R$ 50:** a portabilidade vai na **Flex 1** (parcela da portabilidade baixada até a taxa ficar de 1,35% a 1,679%) e o refin na Flex de maior comissão que couber na ponderada.
    4. Proposta que cair em AJUSTAR TABELA: refazer na tabela seguinte da lista acima; ninguém cancela a parada (o banco reprova sozinho).

- **Palavras dela (11:13):** "eu acho que eu expliquei errado anteriormente sobre as questões das flex … eu consigo portar na taxa normal, só especial, só posso usar com especial, isso aí já não tem jeito. Mas eu consigo portar na taxa normal e depois fazer refinanciamento para taxas de flex. Eu não consigo portar numa taxa flex e depois querer enquadrar num refinanciamento que não se enquadre na ponderada, né? Tem que ponderar a taxa. Então faz até esses testes para mim aí, pra gente poder configurar essa regra certinho."
- **Testes (simulações no C6 pelo conector do New Corban, sempre o mesmo contrato: 108 de 108 parcelas em aberto, parcela R$ 417,35, saldo pelo padrão R$ 19.658,67; dois testes mais cedo usaram o saldo de R$ 20.166,18):**

  | Portabilidade pedida | Taxa da portabilidade (teto) | O que o banco respondeu |
  |---|---|---|
  | Normal, parcela cheia | 1,7795% | Aceita. Refin Normal ✗ ("Taxa mínima do convênio (1,7800% a.m.) superior à taxa ponderada teto calculada (1,7795% a.m.)") · Flex 1 e Flex 2 ✗ (cabem na ponderada, mas não sobra troco) · **Flex 3 ✓ troco R$ 268,90** (1,699%) · Flex 4 ✓ R$ 660,88 · Flex 5 ✓ R$ 1.065,15 |
  | Normal, parcela da portabilidade baixada para R$ 405,80 | 1,7068% | Aceita. Refin Normal e Flex 1 ✗ (ponderada) · **Flex 2 ✓ troco R$ 208,84, à taxa de 1,7068%** · Flex 3 ✓ R$ 268,90 · Flex 4 ✓ R$ 660,88 · Flex 5 ✓ R$ 1.065,15 |
  | Normal, parcela da portabilidade baixada para R$ 399,70 | 1,6680% | ✗ "Portabilidade: Valor da taxa 1,6680 está fora dos limites do parâmetro" |
  | Flex 1, parcela cheia (saldo R$ 20.166,18) | 1,7134% | ✗ "Portabilidade: Valor da taxa 1,7134 está fora dos limites do parâmetro" |
  | Flex 1, parcela baixada para R$ 399,70 | 1,6680% | Aceita. Refin Normal, Flex 1 e Flex 2: sem oferta (não cabem no teto) · Flex 3 ✓ R$ 510,51 (à taxa de 1,668%, que é o teto) · Flex 4 ✓ R$ 660,88 · Flex 5 ✓ R$ 1.065,15 |
  | Flex 1, parcela baixada para R$ 410,00 (saldo R$ 20.166,18) | 1,6679% | Refin Normal ✗ "Taxa mínima do convênio (1,7800% a.m.) superior à taxa ponderada teto calculada (1,6679% a.m.)" · Flex 1 ✗ (mínimo 1,74%) · Flex 2 ✗ (mínimo 1,70%) · Flex 3 ✗ (troco abaixo de R$ 20) · Flex 4 ✓ R$ 169,25 · Flex 5 ✓ R$ 573,54 |
  | Especial, parcela cheia (contrato do Itaú) | 1,7795% | O SIMULADOR aceita a portabilidade Especial e devolve as mesmas ofertas de refin Flex 3, 4 e 5 |

  E na digitação de verdade: em 28/12 o banco gravou 3 propostas com portabilidade Normal e refin Flex ("Portabilidade e refinanciamento digitados com sucesso") — **mas gravar não é passar**: a de refin Flex 5 foi barrada 2 minutos depois (correção no alto desta seção).
- **A regra, como os testes mostram:**
  1. **A tabela da portabilidade é decidida pela TAXA da portabilidade** (a que o banco tira do saldo, da parcela da portabilidade e das parcelas em aberto): de 1,68% a 1,85% → Normal; de 1,35% a 1,679% → Flex 1. Fora da faixa da tabela pedida o banco recusa.
  2. **O refin tem de passar em DUAS coisas: (a) a taxa MÍNIMA da tabela cabe no teto da ponderada; (b) a tabela é uma das que o banco aceita junto com a tabela da portabilidade** (correção no alto: com a portabilidade Normal, a Flex 3 passou e a Flex 4 e a Flex 5 foram barradas; o simulador só confere a parte a). A taxa do refin sai no menor valor entre a taxa cheia da tabela e o teto.
  3. **Teto da ponderada** = (parcelas em aberto × taxa da portabilidade + (108 − em aberto) × 1,85) ÷ 108. Com 108 em aberto o teto é a própria taxa da portabilidade.
  4. **Portar na Flex 1 não abre opção nenhuma:** só baixa o teto e tira as tabelas de refin de taxa maior (é o "não consigo portar numa taxa flex e depois querer enquadrar num refinanciamento que não se enquadre na ponderada").
  5. **Baixar um pouco a parcela da portabilidade, ainda dentro da faixa da Normal,** baixa o teto e faz uma tabela de refin de taxa maior passar a liberar troco (no teste, a Flex 2 só deu troco assim).
  6. **Especial só com Especial, e só para contrato da FACTA, Pine e QI** (regra dela de 12/12 e de hoje: "só posso usar com especial, isso aí já não tem jeito"). O simulador NÃO barra a mistura; não usar oferta que misture Especial com outra tabela.
  7. A regra 2b de 08/12 ("o refin decide e a portabilidade é da MESMA família") e o "Flex vai com Flex" de 10/12 **não valem como estavam escritos** (Normal + Flex 3 passou no banco), **mas o banco tem a própria lista de pares** (correção no alto). A mesma família continua sendo um par que o banco aceita.
- **Na nuvem, hoje (ainda NÃO mudado):** a conta de antes do banco e a escolha da oferta ainda exigem a mesma família. Quando só o refin Flex dá troco, a nuvem pede a portabilidade Flex 1 e baixa a parcela da portabilidade para caber nela, o que paga menos comissão na portabilidade. Mudar é publicação: só com o OK da Stefany. A pergunta feita às 11:26 foi **retirada perto das 12h**: antes é preciso saber a lista de pares do banco.
- **Ainda NÃO visto com cliente de verdade:** portabilidade Normal + refin Flex 3 e portabilidade Flex 1 + refin Flex 3 depois da assinatura (saldo devolvido, averbação).

## ⭐ Saldo voltou e a TAXA DE ENTRADA da portabilidade ficou abaixo de 1,35% → o C6 não faz, nem digitar lá; ver outro banco, redigitar, mandar o link e explicar (Stefany 28/12/2026 12:28 e 12:49)

- **Palavras dela (12:28):** "… está pedindo ajuste … Você tem que entrar lá no autorizador, vai aparecer para você que a taxa que veio está 1,3490. E a taxa mínima que a gente aceita na porta[bilidade] do C6 é 1,35. Com isso a gente já tem que ter outro banco para poder fazer. … A gente tem que ver no Fact[a], no [Quali], um banco que esteja com melhor rentabilidade para a gente. … aí nesses casos assim, a gente já redigita e já manda para o cliente link, explica o que aconteceu, né? A hora de retorno do saldo e tal, o banco não enquadrou … a gente já refez pelo outro banco … se foi Banco [Pine], o Facta tem uma restrição, não sei se o Quali faz [Pine] também."
- **Palavras dela (12:49):** "… no C6 não tem como fazer com a taxa de entrada da portabilidade, independente de ponderado ou não. A taxa [mínima] da portabilidade é 1,35 e veio 1,349 … Pouca coisa, mas o C6 não aceita. Ele não aceita entrar uma taxa … menor do que 1,35. Então a gente já perdeu aí, não tem como refazer no C6 … Isso é uma regra, se ele já está no sistema, tem que estar. Se tiver uma taxa dessa na entrada da portabilidade, nem precisa digitar lá."
- **Como fica:**
  1. **Taxa de entrada da portabilidade no C6** (a que o banco calcula com o saldo, a parcela e as parcelas em aberto) **abaixo de 1,35% → o C6 não faz**, caiba ou não na ponderada. **Não digitar no C6** e não tentar ajuste.
  2. Quando isso só aparece depois que o saldo volta (no Autorizador a proposta pede ajuste e mostra a taxa que veio): ver os outros bancos (FACTA, Quali), o de **melhor rentabilidade**, respeitando o que cada banco não porta (`portabilidade-bancos.json`).
  3. Coube em outro banco → **redigitar com os dados certos, mandar o link e explicar ao cliente** o que aconteceu: o saldo voltou, o banco não enquadrou, refizemos por outro banco. Não coube em nenhum → retorno ao cliente pelo padrão das 09:03 (seção "Saldo voltou e o refin NÃO coube na ponderada do C6").
  4. **Não mexer no número de parcelas para a taxa caber.** Em 28/12 o chat da auditoria sugeriu à Stefany pôr 46 parcelas no lugar de 45 (no simulador a taxa subia para 1,42%). Errado: o extrato do cliente mostra 45 em aberto; 46 seria informar prazo maior que o do contrato. Retirado.
- **Caso de 28/12 (final 8476, contrato do Pine):** digitado em 17/12 com saldo de R$ 8.221 e 45 parcelas, portabilidade na tabela Normal (taxa de entrada 1,73%). O saldo devolvido foi de ≈ R$ 8.966 (tirado da taxa de 1,3490% que a Stefany viu na tela; o simulador do C6 confirma: com R$ 8.965,30 e 45 parcelas ele recusa com "taxa 1,3493 está fora dos limites do parâmetro"). FACTA e Quali não portam Pine (regra dos dois; todas as trocas de Pine feitas pela nuvem foram no C6). O simulador da FACTA devolve oferta para contrato do Pine: **não vale como prova**, ele não confere o banco de origem.
- **Por que a digitação de 17/12 saiu errada (pergunta dela):** a nuvem tirou a taxa do contrato da conta "valor emprestado + parcela + prazo" (passo 2 do padrão do saldo) e deu 1,92%. Esse contrato é "migrado" e nessa conta a taxa sai alta; a consulta do New Corban mostra 1,4987%. Com 1,92% o saldo saiu R$ 745 abaixo do real e a portabilidade foi para a tabela Normal. O extrato da cliente tinha chegado antes da simulação, mas a taxa dele ainda não era usada (isso mudou em 25/12, B944 e B947: o extrato manda na troca).
- **O que ainda NÃO está resolvido:** com a taxa certa (1,45% a 1,50%), a conta da nuvem daria uma taxa de entrada entre 1,34% e 1,38%, em cima do limite de 1,35%. Não dá para garantir que ela teria barrado o C6 antes de digitar. Falta uma folga perto do mínimo (mudança na nuvem: só com o OK da Stefany). E a régua que termina pelo "Dia 5" precisa seguir olhando o saldo (falha 5017, do chat principal).

## ⛔⛔ O NÚMERO DO CONTRATO DA TROCA VAI AO BANCO IDÊNTICO AO DO EXTRATO DO INSS [B1178] (Stefany 28/12/2026 18:17)

- **Palavras dela:** "O número do contrato tem que estar exatamente, letras, tracinho, o que tiver tem que ficar idêntico ao que está no INSS, não pode ter nenhuma diferença do que já está no INSS. … esse procedimento tem que ser feito muito corretamente. Qualquer dígito errado a gente perde um envio de saldo."
- **A regra, para nuvem, agente, engenheiro e quem digitar pelo conector ou na tela:** o número vai com tudo o que está no extrato de empréstimo do INSS: zeros na frente, tracinho, barra, sublinhado e letras (exemplo inventado: `50-1234567/21A`, nunca `50123456721`). Não copiar do FullConsig, do Multicorban nem do print quando houver extrato. Número que não está no extrato → não digitar; conferir antes.
- **O que aconteceu (3 trocas de um cliente, contratos com tracinho, barra e letra no fim):** o pedido saiu daqui com o número certo, e a própria FACTA escreveu o número certo na proposta no dia da assinatura. Mas o campo que ela usa para pedir a autorização ao INSS ("Nro. Contrato Portado") ficou **só com os números**. O INSS respondeu `VO - Contrato não encontrado ou não corresponde à IF cedente` e depois `HZ`, e as trocas ficaram paradas de 24/12 a 28/12 sem ninguém ser avisado. A Stefany trocou o número à mão em **"Alterar Consignação de Ataque"** e o INSS aceitou os três pedidos em minutos.
- **O tamanho do problema:** só na FACTA. Contrato só com números: nunca deu esse erro. Com tracinho: erro na 1ª tentativa e certo na 2ª (3 de 3 vistos, de 8 minutos a 2 horas). Com barra e letra: não passa sozinho, precisa da troca do número à mão.
- **Como fica na nuvem (B1178):**
  1. Com o extrato lido, C6, FACTA e Quali recebem o número do extrato, letra por letra, mesmo quando o sistema mostra sem o tracinho ou sem a letra.
  2. Extrato lido inteiro e o número do sistema não está nele → não digita. A recusa diz qual contrato do extrato tem a mesma parcela. (Se o agente informou o saldo daquele contrato lendo o extrato, vale o que ele informou.)
  3. A FACTA escreveu que o INSS não achou o contrato → tarefa para a Stefany, com o número certo para pôr em "Alterar Consignação de Ataque". Com letra ou barra: na hora. Só com tracinho ou só números: depois de 1 hora, porque costuma passar sozinho. Quando o INSS aceita, a tarefa sai da lista sozinha.
- **O agente não mexe nisso:** a troca do número dentro da FACTA é da Stefany. Para o cliente, se ele perguntar: a proposta está andando e o banco está pedindo a autorização ao INSS. Nada de falar em erro.

## FACTA: o pedido da troca ENTROU no INSS → é a hora de o cliente confirmar no Meu INSS [B1179] (28/12/2026; OK da Stefany 28/12 19:16)

- **Como ler o que a FACTA escreve na portabilidade:**
  | O que aparece | O que quer dizer | Para o cliente |
  |---|---|---|
  | `284 - ENVIAR PEDIDO DE ANUÊNCIA` (com ou sem erro VO/HZ) | o banco ainda está tentando pedir a autorização ao INSS | nada: no Meu INSS ainda não aparece |
  | `120 - AGUARDA RETORNO CIP - SF - Solicitação de autorização de portabilidade incluída com sucesso` | o pedido **já está no Meu INSS** e espera o cliente | mensagem padrão da troca + vídeo, na hora |
  | `… Autorização/anuência de portabilidade realizada pelo cliente` | o cliente confirmou | acabou a cobrança |
- **O que estava errado:** a segunda frase não tem a palavra "anuência" e a nuvem não a conhecia. Antes, o passo a passo saía cedo, no 284, e o cliente abria o Meu INSS e não achava nada. Em 28/12 a B1137 parou esse envio adiantado e ninguém mais avisava: 4 clientes ficaram esperando sem saber (um deles ouviu do agente que era só aguardar a data do banco antigo).
- **Na nuvem:** a frase "incluída com sucesso" virou a fase da anuência. Sai a mensagem padrão da troca com o vídeo (Zap com a janela aberta, senão WhatsApp Web), a cobrança diária segue até ele confirmar e o card vai para "Falta anuência". Mensagem de anuência mandada antes de o pedido existir não conta como já mandada. `B1179 = 0` desliga.
- **Nota do agente segura:** com `⛔ NUVEM: não mandar … até a ligação` na nota mais nova (até 36 h), nada sai. Depois da ligação, escreva uma nota nova sem essa ordem e a mensagem sai na volta seguinte.
- **Um vídeo só por cliente [B1186]** (OK da Stefany 28/12 23:02): quem tem mais de uma troca na fase da confirmação recebe a mensagem e o vídeo uma vez, e não um por proposta. Troca e empréstimo novo têm textos diferentes e continuam saindo os dois.

## Troca presa na digitação: a nuvem solta e chama o agente [B1180] (plantão do engenheiro 28/12/2026; OK da Stefany 28/12 19:16)

- **O defeito:** a tarefa que digita a troca às vezes é cortada no meio (6 vezes em 28/12). O pedido ficava em "digitando" para sempre, o cliente não recebia o link, ninguém era avisado e o `PEDIDO À NUVEM: TROCA` respondia "já está na troca em andamento".
- **Agora:** com 20 minutos em "digitando", a nuvem solta o pedido e chama o agente. Ela não digita de novo sozinha, porque a proposta pode ter entrado no banco antes do corte e sairia em dobro.
- **O que o agente faz no chamado:** (1) confere no New Corban, pelo CPF, se já existe portabilidade daqueles contratos; (2) existe sem assinatura → manda o link dela; já assinada → nada a mandar; (3) não existe e o cliente ainda quer → `PEDIDO À NUVEM: TROCA` com os contratos do chamado; (4) desistiu na conversa → não pede.
- **Se ninguém olhar (complemento, 28/12):** o chamado sai com a marca TROCA PROMETIDA, para não cair na trava da despedida (cliente cuja última fala foi "Certo" ou "Obrigada"). Dez minutos depois, sem nota nova do agente na conversa, a nuvem chama mais uma vez. Por isso, ao tratar o chamado, deixe sempre a sua nota.
- `B1180 = 0` desliga. Contadores `b1180_presa` e `b1180_volta`.

## Troca reprovada, com outra troca nossa no Quali, volta a ser refeita [B1193] (28/12/2026; OK da Stefany 28/12 23:02)

- No Quali o pedido guarda só o número da portabilidade. O refinanciamento do mesmo par tem outro número e era lido como "outra troca em andamento": a nuvem recusava o `PEDIDO À NUVEM: TROCA` do contrato reprovado.
- Agora o par de uma troca que a nuvem conhece não segura o pedido. Troca viva que a nuvem não conhece continua segurando: confira no New Corban antes de refazer.
- `B1193 = 0` desliga. Contador `b1193_par`.

## Vídeo da portabilidade depois da anuência [B1217] (Stefany 29/12/2026 10:32)
- Palavras dela: "o momento ideal é naquela mensagem que a gente já manda com a aprovação dele, do prazo, que é posterior a ele fazer a anuência da portabilidade, que é onde ele já manda o saldo para a CIP […] vai ser de extrema importância para aumentar a retenção".
- **Assinou** → mensagem curta: assinada, o pedido está indo, o próximo passo é a confirmação no Meu INSS. Benefício bloqueado → direto a do desbloqueio.
- **Fez a anuência da portabilidade** (C6: AG SALDO sem "+ ANUENCIA"; FACTA: "realizada pelo cliente"; Quali: "confirmada") → prazo em data, vídeo `midia/portabilidade-aguardando.mp4` e "Responde COMBINADO". Uma vez por troca, uma por dia para quem tem várias. Sem notícia da anuência → 1 dia útil depois do envio.
- **Anuência pendente** → nenhuma mensagem de Dia; só a cobrança diária da anuência. A contagem começa na anuência.
- `B1217 = 0` volta ao de antes; contadores `b1217_ini`, `b1217_video`, `b1217_espera`, `b1217_link`.

## Pensão que acaba antes das 108 parcelas: FACTA, no maior prazo que cabe [B1333] (Stefany 30/12/2026 10:23 "pode padronizar na nuvem esses casos")

- A pensão por morte pode ter data para acabar (a **extinção da cota**). O INSS não aceita contrato que passe dela.
- **De onde vem a data:** da consulta do benefício no C6 (observações da proposta no New Corban, "Data extinção cota") ou do extrato de empréstimo do Meu INSS (B446). A nuvem guarda por benefício.
- **Data conhecida → oferta, simulação e digitação da troca vão direto na FACTA**, no maior prazo que termina antes: 96x, 84x, 72x, 60x ou 48x. Conta: os meses que faltam até a data, menos 3.
- **Contrato que a FACTA não faz (Pine, por exemplo) → C6 em 96x**, quando as 96x cabem: o C6 só tem tabela de 108x e de 96x. O Quali fica de fora.
- **AGENTE: não pare para perguntar à Stefany.** A troca já saiu num prazo que passa da data:
  1. sem assinatura, ou assinada e parada esperando documento → refaça na FACTA no prazo que cabe (conector, `portability-refin`, tabela de maior comissão que couber), com os mesmos dados e a mesma conta. Mande só o link da PORTABILIDADE, contando a data da pensão e o prazo novo. A antiga fica parada: não cancelar, não anexar documento nela e não reenviar o link dela.
  2. já andando no banco (CIP, saldo ou averbação) → não digitar outra e não cancelar. STEFANY: PENDENTE, com a data, o prazo e a fase.
  3. nenhum prazo cabe, ou a FACTA não faz este contrato e já há uma troca dele parada no C6 → STEFANY: PENDENTE, com o motivo.
- Isto substitui, só nesses casos, o "assinada → perguntar à Stefany" da B1214. Cancelar proposta assinada continua só com o OK dela.
- Empréstimo novo e renovação não mudaram: segue a B446. `B1333 = 0` desliga; contadores `b1333_data`, `b1333_prazo` e `b1333_aviso`.
- 1º caso: final 1878 (30/12). C6 em 108x assinada e parada desde 29/12 → FACTA em 96x, link enviado às 10:32.

## Troca de quem tem 72 anos ou mais: FACTA no maior prazo da idade [B1211] (Stefany 29/12/2026 10:18)
- C6 e Quali seguem como estavam (o C6 faz a troca em 108x até 73 anos). Quando nem o C6 nem o Quali fazem (origem, taxa ou idade), a FACTA entra em prazo menor: **96x com 72 anos, 84x com 73, 72x com 74, 60x com 75, 48x com 76**. De 77 em diante, como antes.
- "Não foram encontradas tabelas para os dados informados" = o prazo não serve para a idade, não é recusa do cliente. A nuvem tenta o prazo de baixo uma vez; quem tem 71 anos vai em 108x e, sem tabela, em 96x.
- A oferta sai com a simulação de verdade da FACTA, no prazo certo. `B1211 = 0` desliga; contador `b1211_prazo`.

## Régua da troca de quem veio do Botmaker (chat principal; OK da Stefany 29/12/2026 11:53 — B1221)

- O Botmaker está desligado. A régua de quem nasceu lá lia a conversa no Botmaker, recebia erro e adiava 10 minutos para sempre: as mensagens de Dia não saíam. Visto em 2 clientes na conferência das 11h de 29/12 (finais 2824 e 5615).
- **Agora:** a régua passa para a conversa do cliente no Zap, aberta ou fechada, e manda pelo Zap (janela aberta) ou pelo WhatsApp Web. Sem conversa nenhuma no Zap, tenta 3 vezes (30 minutos) e segue só pelo WhatsApp Web.
- **Troca nova:** nasce na conversa do Zap, mesmo fechada. O Botmaker só é lembrado quando não há conversa nenhuma no Zap.
- Mensagem de Dia atrasada não se acumula: sai só a do dia. Com a B1217 no ar, quem ainda não recebeu o vídeo recebe primeiro o prazo com o vídeo, uma vez.
- `B1221 = 0` desliga · contador `b1221_zap`.

## A CIP pediu para refazer (ECTC0225) → refaz e avisa [B1251] (Stefany 29/12/2026 14:35 e 14:38)

Fala dela: "Tem que redigitar e mandar, porque é um erro que dá às vezes no sistema lá da CIP, que pede para refazer a proposta. Pode refazer com os mesmos dados… sempre que cai nessa fase é só refazer e avisar o cliente." E: "Isso aí pode estar acontecendo em outros bancos… sempre acontecer isso aí, a gente tem que refazer." Cuidado que ela pediu: o CPF do cliente certinho no campo do documento.

- **Como aparece:** observação da portabilidade "Proposta recusada pela Núclea. Crítica(s): ECTC0225 - Conteúdo na evidência não corresponde ao informado". No C6 o refin vira REPROVADA minutos depois e a portabilidade fica sendo reenviada pelo banco por até 5 dias, sempre com a mesma recusa, até cancelar.
- **Não é** recusa do cliente, nem retenção do banco antigo, nem falta de dado dele. Não perguntar se o banco antigo ligou. Nunca dizer recusada, negada ou cancelada.
- **Quem refaz é a nuvem**, na hora em que vê a crítica (8h às 20h), com os mesmos contratos e o mesmo saldo da proposta que caiu (mesmo que tenha chegado extrato novo, B1251b), e manda o link novo com o aviso. O cliente só confirma no link.
- **Fica com o agente** quando a nuvem não puder refazer (nota do agente que proíbe, cliente que desistiu, outra troca viva do contrato, 3 tentativas): o chamado diz o motivo. Cliente com a etiqueta 00 K: ninguém refaz sem a Stefany mandar.
- ⭐⭐ **MUDOU (Stefany 29/12/2026 19:12): PRIMEIRO OUTRO BANCO; NÃO COUBE, AVISA E TENTA DE NOVO EM OUTRO DIA [B1279].** Fala dela: "pode ser um erro do banco. Se couber em outro banco a digitação, vamos tentar passar para outro banco… Se não, avisa o cliente que está tendo um erro com a própria CIP, que é a parte lá que faz portabilidade dos bancos, que a gente vai tentar amanhã. Aí programa para tentar em outros dias… essa recusa específica é passível de redigitação."
  1. A CIP recusou no C6 → ver se a troca cabe na FACTA ou no Quali (idade, espécie, parcelas pagas, banco de origem). Coube → digita lá e manda o link.
  2. Não coube em nenhum → dizer ao cliente que a central que liga os bancos (a CIP) está com um erro, que não é nada com ele, que o contrato continua igual e que amanhã a gente tenta de novo.
  3. No próximo dia útil, refazer no C6 com os mesmos dados e mandar o link novo. Recusou de novo → repete os passos em outro dia.
  - **Na nuvem [B1279], só para o C6:** a troca recusada vai para a fila fora do C6; coube → link novo, dizendo que foi por outro banco; não coube → o cliente é avisado e às 9h do próximo dia útil ela refaz no C6 e manda o link. Repete em até 5 dias diferentes; depois chama o agente. A troca refeita que cai depois do envio à CIP, sem motivo escrito, conta como a mesma recusa. Desligar: `B1279 = 0`.
  - Por quê: em 29/12, 5 de 5 trocas refeitas no C6 no mesmo dia voltaram com a mesma recusa. Refazer na mesma hora não resolve.
  - Agente: nesse caso não escreva "NUVEM: não digitar a troca"; isso trava a tentativa do dia seguinte.
- **O que ainda não sabemos:** se o CPF no campo do documento acaba com essa recusa. Antes ia vazio e muitas trocas passaram assim mesmo.


## [B1262, 29/12/2026] TROCA DO C6 QUE PEDE O DOCUMENTO ANTES DO LINK
- O C6 pode ir direto para DOCUMENTOS PENDENTES ("CLIENTE - DADOS DIVERGENTE") sem passar por AGUARDA FORM DIG WEB. O campo do link fica vazio no New Corban, mas o link está nas observações do banco e funciona: a selfie entra por ele.
- A nuvem lê o link nas observações e manda a mensagem de sempre. O pedido da foto do documento vem depois (B1259).
- **Trava da régua escrita em lista ou com condição (B1307, engenheiro 30/12, falha 5858, cliente que pediu sigilo):** a nota "⛔ NUVEM: não mandar cobrança, vídeo, link nem régua… até ela escrever" agora segura a régua da portabilidade no Zap e no WhatsApp Web (antes só valia a frase curta). "Até ela escrever" vale por até 10 dias enquanto o cliente não escrever; sem isso, 3 dias; "hoje" ou com hora, só no dia. Nota mais nova com ⛔ sem a frase solta. Para ENCERRAR de vez: "⛔ NUVEM: não mandar régua". `B1307 = 0` desliga.
- **PDF com espaço no nome (B1317, engenheiro 30/12, falha 5888):** o endereço do arquivo era cortado no espaço e o extrato ("… 1.pdf") não era lido. Agora vale o endereço inteiro. `B1317 = 0` desliga.
