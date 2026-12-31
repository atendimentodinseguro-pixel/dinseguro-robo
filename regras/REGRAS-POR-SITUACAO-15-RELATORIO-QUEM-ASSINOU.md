# REGRAS POR SITUAÇÃO — 15 — RELATÓRIO "QUEM ASSINOU" (padrão final)

> **Quando ler:** sempre que a Stefany pedir o relatório de quem assinou, os assinados, o relatório das vendas, ou um período (ex.: "de 08/12 até hoje").
> Padrão fechado pela Stefany em 17/12/2026, das 22:21 às 22:45 ("manda o relatório completo final, as análises completas finais, separados por abas, todas abas juntas… padronize para sempre sair assim").
> Gerador: `tools/relatorio_quem_assinou.py` (lê um JSON com as assinaturas e monta tudo). Nada de cliente vai para este repositório: os arquivos com dados ficam só na pasta de trabalho e são mandados no chat.

## B655 — O que mandar, sempre

1. **Só vendas nas listas.** Não entram duplicada, cancelada/reprovada nem travada por margem (status do banco com "margem consignável excedida" da Dataprev e ainda não paga). Quantas ficaram de fora aparece só na aba Análises.
   - **Duplicada é pelo NÚMERO DO CONTRATO** (Stefany 17/12 22:52). Na portabilidade e no refin da port, é o contrato portado (`contracts[].number` na ficha da proposta no New Corban). Nos outros serviços, é o número da proposta no banco. Mesmo contrato e mesmo serviço = duplicada. **Mesmo cliente, mesmo serviço e MESMO VALOR também é duplicada** (Stefany 17/12 22:58: a port e o refin têm valores diferentes; duas propostas com valor igual = digitada repetida, ex.: C6 novo 980595220 e 980596691 de R$ 6.003,07).
   - ⛔ A marca "duplicada" do New Corban NÃO vale. Ela marca cada contrato da portabilidade, e o refin dele, como duplicado do primeiro (caso Ernesto: 6 contratos portados, 12 propostas, todas são venda).
   - **Portabilidade: Valor = saldo portado** (Valor bruto), não o troco. Refin da port: Valor = liberado.
2. **Um arquivo completo** `Quem assinou - <período> - completo.xlsx`, com as abas nesta ordem:
   - **Resumo:** uma linha por dia com Vendas, Valor, Comissão a receber, e para cada produto (Novo, Aumento, Port + refin, Refin, CLT) a quantidade, o R$ e a comissão. Também Com carência 90d e Sem carência. Linha Total.
   - **Análises:** por serviço, por banco, por status, carência, banco × serviço, origem (com anúncio ou sem referral), o que ficou de fora (duplicadas, canceladas, sem margem, com a lista das sem margem) e os dados que faltaram (sem %, sem DDB, sem telefone, sem referral).
   - **Todas:** todas as vendas do período numa aba só.
   - **Uma aba por dia** (`Dia DD-MM`).
3. **Um arquivo por dia** `Quem assinou - DD.MM.AAAA.xlsx`, com a lista do dia.
4. **No chat, junto com os arquivos, a tabela de resumo:** Dia · Vendas · Valor · Novo · Aumento · Port + refin · Refin · CLT · Carência 90d / sem · Comissão. Em cada produto vai `qtd · valor · com. comissão`. Depois vem a tabelinha por serviço (Vendas, Valor, Comissão).

## Colunas da lista (todas as abas de lista e os arquivos do dia)

Data assinatura · Proposta CPF Nome · DDB · CPF · Referral ID · Referral URL · Banco · **Serviço** · Valor · % comissão · Telefone · Status · Status detalhado · Valor bruto · Comissão a receber · Carência 90d

- **Serviço:** Novo, Aumento, Portabilidade, Refin da port, Refin ou CLT. É sempre preenchido.
- **Comissão a receber:** `=ROUND(Valor bruto × % comissão; 2)`, pelas tabelas do TechApi (dinseguro-docs/comissoes).
- Formato: Arial, Tabela do Excel, primeira linha congelada, linha Total, CPF e telefone como texto. Campo que não deu para pegar fica vazio, com comentário na célula dizendo por quê. Nunca se inventa um valor.

## De onde vem cada assinatura

- **FACTA e Quali:** New Corban, pela data de formalização.
- **C6:** leitura do C6 Autorizador (tabela `lt` da nuvem, "formalização concluída"), porque o C6 não aparece formalizado no New Corban. A hora é a da leitura.
- **Daycoval:** portal, em Minhas Propostas.
- **CLT (Crédito do Trabalhador):** New Corban (convênio Crédito do Trabalhador) ou portal do banco. Sem venda no período, a coluna aparece vazia.

## B656 — De onde vem o anúncio (Referral ID / Referral URL) — sempre preencher (Stefany 18/12 09:36)

Para cada venda, procurar o anúncio pelo telefone do cliente, nesta ordem:
1. **Zap:** tabela `anuncio` da nuvem (D1). A nuvem grava ali o anúncio de quem chega pelo Zap: `source_id` = Referral ID, `source_url` = Referral URL, `headline` = título do anúncio. O título vai no comentário da célula. Compare pelos 8 últimos dígitos do telefone, por causa do 9 a mais ou a menos.
2. **Botmaker:** variáveis Referral ID e Referral URL do chat.
3. Sem nenhum dos dois, a célula fica vazia, com comentário dizendo por quê.

A nuvem só grava o anúncio do Zap desde **17/12/2026 00:43**. Clientes do Zap que chegaram de 13 a 16/12 (depois que o Botmaker passou para o Zap) não têm o anúncio gravado em lugar nenhum.

## B686 — Comissão de portabilidade + refin da port (Stefany 18/12/2026 14:26)
- No **refin da port "Líquido + Bruto"**: a parte do **bruto é sobre o saldo portado** e a parte do **líquido é sobre o troco**. (Confirma a regra de PORTABILIDADE-REGRAS-BANCOS; não é sobre o financiado do refin.)
- A divisão (quanto no líquido e quanto no bruto) vem do arquivo de comissões (dinseguro-docs/comissoes).
- Proposta **sem tabela no New Corban**: a tabela sai pela faixa da taxa (a faixa está no nome da tabela, ex.: "TX 1,739 A 1,700"). ⚠️ As faixas do C6 se sobrepõem (a ESP vai de 1,850 a 1,500 e as Flex ficam dentro dela): a taxa sozinha não decide. Marcar "tabela a confirmar" e perguntar à Stefany (caso de 18/12 16:57: port + refin do C6 sem tabela eram ESP, não Flex).
- **No relatório (Stefany 18/12 14:30, "ela fica na port"):** a linha da **Portabilidade** leva a comissão da tabela de port **+ a parte do bruto do refin da port** (as duas sobre o saldo portado); a linha do **Refin da port** leva só a parte do líquido (sobre o troco). O total do cliente não muda. Se a port não estiver na lista de assinadas, a parte do bruto fica no refin (comentário avisa).

## Auditoria de comissão (Stefany 18/12/2026 16:59: "deve ter mais erros")
- O % de comissão sai do arquivo de comissões (dinseguro-docs/comissoes, com_port) pelo **código da tabela + prazo**, nunca por % fixo escrito à mão pelo nome da tabela (o C6 mudou os % na coleta de 11/12 e o % fixo ficou velho).
- Antes de entregar relatório com comissão: conferir cada linha contra o arquivo (código + prazo). Diferença aceita só no par port + refin "Líquido + Bruto" (port = % da port + parte do bruto; refin = parte do líquido). Tabela que não está no arquivo vai como "sem %" e é avisada.

## Quali — portabilidade + refin da port (Stefany 19/12/2026 10:38)
- A Quali paga a comissão **sobre as duas operações**, com o **mesmo %** da tabela do combo (ex.: 676 PORT + REFIN): a linha da **Portabilidade** leva o % sobre o **saldo portado**, e a linha do **Refin da port** leva o mesmo % sobre o **bruto do refin**. Nenhuma das duas pode sair sem comissão.
- O gerador sempre baixa a coleta mais nova do TechApi (dinseguro-docs) antes de montar o relatório (caso de 19/12: tabela FACTA 73792 entrou às 17:52 de 18/12 e o relatório saiu sem comissão).

## Complemento de 23 a 26/12/2026 (chat relatórios e documentos)
- **FACTA e Quali, portabilidade + refin da port com comissão no bruto** (Stefany 23 e 24/12): a portabilidade recebe a mesma % do refin, sobre o saldo dela. O C6 continua como está acima (refin da port sobre o troco).
- **C6, o que conta como assinada:** formalização CONCLUÍDO, ou PENDENTE DOCUMENTOS (assinou e falta o banco aceitar o documento). **Não conta:** NÃO INICIADO, AGUARDA SELFIE, AGUARDANDO ENVIO DOC., PENDENTE DOC E SELFIE e atividade AGUARDA FORM DIG WEB (o documento só entra pelo link do cliente).
- **C6, onde confirmar:** na tela do Autorizador. O status guardado na tabela `lt` atrasa e já veio diferente da tela (25/12): serve para achar mudança, não para afirmar.
- **ANALISE CORBAN no C6** depois da assinatura = o robô aprovador aprova sozinho em até 3 min (28/12 21:44; portabilidade e refin de qualquer valor, empréstimo novo até R$ 30 mil). Avisar no alto da resposta só a que está nessa fase há mais de 20 min.
- **Período que ela pede agora:** de 18/12 até hoje, num arquivo completo, mais o arquivo do dia. "E agora" e "Atualiza" = conferir de novo e mandar só se mudou.
- **No chat, para cada um que entrou:** banco, serviço, valor, **anúncio e campanha**. Sem anúncio gravado, escrever isso.
- **Cliente com várias propostas:** conferir uma a uma pelo número. A cancelada, a repetida e a travada por margem ficam fora; a que vale fica.

## Complemento de 27 e 28/12/2026 (chat relatórios e documentos, conta 2)
- **Racional (Stefany 27/12 16:28 a 16:39):** todo relatório leva, para cada venda e nos totais, o valor racional e a comissão racional. Os percentuais por serviço e a escada do entrante estão no repositório fechado, `dinseguro-docs/relatorios/RACIONAL-RELATORIO-QUEM-ASSINOU.md`. **Bloqueio por TBM (Stefany 29/12 10:53):** entra na mesma escada do entrante, pelos dias que faltam; o bloqueio conta 60 dias desde o dia em que entrou, e a data que o cliente disser vale mais. No chat, a tabela final traz hoje e o período, com e sem o racional.
- **Pago não tem racional (Stefany, 30/12/2026 09:24):** venda paga conta inteira, valor e comissão, em qualquer serviço (portabilidade, refin da portabilidade e aumento também). Tabela de pagos traz só valor e comissão, sem coluna de racional. Vale para o Excel e para as tabelas do chat.
- **Duas propostas de aumento assinadas pelo mesmo cliente (28/12 09:17):** conta uma só; não cancelar, não avisar o cliente e não levar a ela.
- **Troca de conta de proposta assinada (28/12 09:17):** um aviso só, na hora do pagamento (B1138). Não repetir no relatório. Ela pode aprovar a análise Corban mesmo com a conta errada.
- **C6 com a esteira sem leitura:** a assinatura se acha nas observações do New Corban: depois de "AGUARDA FORM DIG WEB" vem "CONSULTA MARGEM" ou "ANALISE SELFIE", e em seguida "AG DESBLOQ BNF" ou "ANALISE CORBAN". Dizer a ela que a conferência não foi pela tela.
- **Portabilidade só está segura depois da Núclea:** ENVIO CIP não é sucesso. "Proposta recusada pela Núclea" com o refin REPROVADA = sai da lista, mesmo que o New Corban mostre a portabilidade em andamento.
- **Antes de dizer que algo depende dela:** ler o topo do `PASSAGEM-ATUAL.md`. Em 28/12 foi pedido a ela um ajuste que ela já tinha decidido não fazer, em outro chat.
- **Venda refeita não é produção nova (Stefany, 29/12/2026 16:42):** quando a proposta foi assinada, caiu e foi digitada de novo, a nova volta para o dia em que a venda foi digitada pela PRIMEIRA vez, não para o dia da nova assinatura. Se a 1ª digitação foi antes do período do relatório, a venda sai dele. Confirmado por ela em 29/12 17:14: proposta anterior que nunca foi assinada não faz da nova uma refeita; a venda conta no dia em que assinou e, se cair e for refeita, volta para esse mesmo dia. Margem nova do mesmo cliente, dias depois, é outra venda e conta no dia em que for feita. Vale também para as portabilidades que a nuvem redigita sozinha depois da recusa da Núclea.
- **Atendimentos 8, 11 e 12 = WhatsApp Web (Stefany 29/12/2026 17:38 e 18:39):** não são API oficial nem número de campanha; na origem, contam como disparo (remarketing). O 11 e o 12 são a reserva do 8.
- **ROAS das campanhas em todo relatório (Stefany 29/12/2026 18:49):** sempre mandar, no chat e no arquivo, cada campanha com gasto, retorno e ROAS de hoje e do acumulado, e dizer quais otimizar e quais abandonar. O relatório só recomenda: mexer em campanha é com o OK dela. Como calcular: repositório fechado, `dinseguro-docs/relatorios/RACIONAL-RELATORIO-QUEM-ASSINOU.md`.

## PENTE FINO ANTES DE CONTAR COMO VENDA (Stefany, 30/12/2026 16:52)
Pedido dela: "Tem que ter um formato aí, uma análise correta para trazer para a gente realmente atualizar o status da proposta. A proposta está lá parada, mas o cliente não tem mais para fazer. Já o atendimento já sabe disso, e na lista eu estou contando aqui como isso aí como venda."

**Por que acontecia:** o relatório usava o status geral do banco ("em andamento"). O banco deixa a proposta assim mesmo depois de recusar, e com o benefício bloqueado ele aprova sem ver a margem. O que diz a verdade está nas observações do banco e no atendimento.

**Toda proposta que ainda não pagou passa por estas leituras, em TODO relatório:**
1. **Observações do banco**, não o status geral (tabela `lt`, por número de proposta). "Margem consignável excedida" no empréstimo novo = fora. No aumento de salário é normal (a margem nasce com o aumento) e não tira.
2. **Extrato ou IN100 lido depois da assinatura** (tabela `notaq`) e a marca `mfrust:` no `kv`. Margem livre menor que a parcela = fora. Conferir se é o MESMO benefício e se a proposta já averbou: averbada, a própria parcela ocupa a margem e o extrato mostra zero (não é perda).
3. **Pedido de cancelamento:** conversas com a etiqueta 00 K (abertas E fechadas, a etiqueta fica na conversa e não no contato) e a lista `pst`. Serve para a aba "Acompanhar"; desde 31/12 10:29 não tira a venda da conta.
4. **Contrato suspenso** ocupando a margem.
5. **Troca do C6** em AJUSTAR REFIN ou AJUSTAR TABELA: ver no PASSAGEM-ATUAL se já foi fechada pela taxa.
6. **Última mensagem do cliente** (`zj.tCli`): serve para a aba "Acompanhar". Sozinha não tira a venda da conta.

**⭐ OU CONTA, OU NÃO CONTA (Stefany, 30/12/2026 21:01). Não existe mais "em risco".** Palavras dela: "Se o cliente assinou, tem a margem, tem que continuar." · "Ou tem a margem ou não tem. Não existe esse negócio de margem duvidosa." · "Esse negócio de falou em cancelar, a gente não tira não. Segue lá."

**Conta (paga ou em andamento), mesmo que:**
- o cliente tenha pedido para cancelar, **mesmo que tenha mantido o pedido** (Stefany 31/12/2026 10:29, à pergunta "ficam fora ou voltam a contar?": "Voltam"). Volta para o dia em que assinou e aparece na aba "Acompanhar" com o motivo "Pediu para cancelar". Só sai se o banco cancelar ou se cair num dos motivos de "Não conta";
- tenha parado de responder ou falte só o desbloqueio ou a anuência;
- o banco tenha recusado os dados (é só corrigir e refazer);
- a troca do C6 peça ajuste e **enquadre**: fazer a conta com o saldo que voltou (taxa de entrada de 1,35% ou mais). O prazo do dia vencido não tira; se o C6 cancelar, digita de novo;
- o celular do cliente tenha sido invadido.

**Não conta:**
- sem margem: o banco recusou por margem, ou o extrato mostra margem livre menor que a parcela. Contrato suspenso que ocupa a margem = sem margem;
- a troca não enquadra;
- falta o documento e o cliente não manda;
- o banco reprovou ou cancelou. Cancelada que dá para refazer volta para o dia da venda original quando o cliente assinar de novo.

**Margem:** com o benefício bloqueado, vale a margem da consulta de quando foi digitada. Cobriu a parcela = tem margem. Só vira "não tem" com prova: recusa do banco, extrato ou IN100 com o benefício liberado. IN100 zerada por bloqueio não prova nada.

**No arquivo:** aba "Situação" (o que conta, o que não conta, os motivos e as campanhas), aba "Nao contam" com a prova e a data, e aba "Acompanhar" com as que contam mas precisam de ação. Nas listas, as colunas O que falta, Último retorno do banco, Margem conferida depois da assinatura e Última mensagem do cliente.

**Dizer sempre:** quantos empréstimos novos valem mas ainda não tiveram a margem conferida, porque o benefício está bloqueado ou é novo.
