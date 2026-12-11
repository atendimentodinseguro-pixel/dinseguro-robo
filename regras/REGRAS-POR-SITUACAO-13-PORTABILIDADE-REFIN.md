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

