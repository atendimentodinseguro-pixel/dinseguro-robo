# PORTABILIDADE INSS — padrão da Dinseguro (Stefany 08/12/2026 19:47)

Fonte: tabela "PORTABILIDADE INSS | REGRAS E ACORDOS" da ConsiGo Negócios — versão nova aplicada em 10/12/2026 (pág. 1 de 01.12.26, pág. 2 de 31.08.26, pág. 3 sem data). O que mudou da versão de 12.11.26 está em `regras/REGRAS-OPERACIONAIS-INSS-BANCOS.md`, seção 0. Os dados de cada banco, para o sistema ler, estão em `regras/portabilidade-bancos.json`. Este arquivo diz como usar.

## 1. Antes de simular: o banco compra esse contrato?
Para cada contrato que o cliente quer portar, nesta ordem:
1. **Banco de origem na lista "não porta" do banco de destino** → esse banco não serve para esse contrato. Não simular.
2. **Parcelas pagas** do contrato abaixo do mínimo do banco para aquela origem → não serve. "Acima de 12" = 13 ou mais.
3. **Dias desde a data do contrato** abaixo do pedido (ex.: Quali: 360 dias para PAN, Daycoval, Facta e C6; 30 dias para os demais) → não serve.
4. ⛔ **O banco nunca porta contrato dele mesmo** (nem do mesmo grupo: Daycoval e Quero Mais). Contrato do próprio banco é refin no próprio banco, não portabilidade (Stefany 08/12 19:52).
5. Saldo, parcela e troco abaixo do mínimo do banco → não serve.
6. Origem que a tabela não cita para o banco e sem regra de "demais" (Daycoval e Quero Mais) → perguntar à Stefany.

Só então simular, e só nos bancos que passaram.

## 2. Refin da portabilidade
- **Prazo: 108x sempre**; menos só quando o banco não aceita pela idade (Stefany 08/12 19:08).
- **Taxa máxima do refin** (regra Bacen desde 07/12, comunicado de 08/12 19:16):
  `(parcelas portadas × taxa do contrato portado + (108 − parcelas portadas) × 2,35) ÷ 108`, 2 casas sem arredondar.
  Vale o menor entre o cálculo e **1,83%**. Contrato portado acima de 1,80% → teto **1,84%**.
- **Para que serve a taxa ponderada (Stefany 10/12/2026 17:52):** é o modelo que diz **até onde dá para subir a taxa do refin do cliente em função do contrato dele** — e, com isso, até onde o valor do cliente (troco) sobe ou desce. Não é modelo de saldo: o saldo tem o padrão próprio (`regras/PADRAO-SALDO-PORTABILIDADE-FORMULA.md`) e não muda por causa disto. Existe resolução do Banco Central sobre a ponderada do INSS; nem todo banco segue 100%. **Caso raríssimo:** contrato com taxa muito alta pode precisar de **parcela menor** para enquadrar na ponderada. A nuvem hoje sempre pede a mesma parcela e não tenta reduzir: nesse caso o banco recusa e o motivo dele aparece no resultado.
- **Qual taxa entra na conta (comunicado da Quali, Stefany 10/12/2026 17:32; ela ainda não confirmou se é o padrão do mercado):** é a **taxa da PORTABILIDADE com as casas decimais** (ex.: 1,4581 · 1,81864 · 1,414838) — a que o banco novo calcula para o contrato portado, a partir do saldo, da parcela, do prazo e da data da 1ª parcela — e **não** a taxa do contrato antigo. "Parcelas portadas" = parcelas em aberto do contrato portado. Exemplos da Quali: 79 parcelas a 1,4581 → 1,69% · 43 a 1,81864 → 1,84% (portabilidade acima de 1,80%) · 38 a 1,414838 → 1,83%.
  - Prova de 10/12: contrato com 72 parcelas; o C6 calculou a taxa da portabilidade em 1,5106% → a fórmula dá 1,79%, exatamente o máximo que a Quali respondeu. Com a taxa do contrato antigo (1,66%) a conta dava 1,83%.
  - **O C6 não usa essa conta:** nos dois casos de 10/12 o teto dele saiu mais baixo (1,7231% e 1,7534%, onde a fórmula daria 1,83%). FACTA: critério não conhecido (só responde "taxa ponderada superior a 1,85%").
  - A nuvem começa pela fórmula com a taxa do contrato (teto otimista) e desce pelo máximo que o banco responde. Não troquei o ponto de partida pela taxa da portabilidade estimada: se a estimativa sair baixa, a nuvem escolheria uma tabela de comissão menor sem nunca tentar a de cima; do jeito atual o custo é 1 ou 2 chamadas a mais e o resultado final é o teto real do banco.
- Escolher a tabela de refin **mais alta que cabe no teto** (maior comissão). Tabela acima do teto o banco recusa (Quali: "taxa do refinanciamento acima da máxima permitida"; FACTA: "taxa ponderada superior a 1,85%").

## 2b. Escolha da tabela: o REFIN decide, a port acompanha (Stefany 08/12 20:01–20:04)
1. Simular a port e abrir as tabelas do **refin da port**: ver quais liberam para o cliente (as que passam do teto de taxa vêm zeradas) e até qual taxa o refin foi.
2. Entre as que liberaram, escolher pela **melhor condição comercial**: comissão da port (bruto, sobre o saldo portado) + comissão do refin (líquido, sobre o troco), pela tabela de comissões atual.
3. **Voltar na port e selecionar a tabela da MESMA condição do refin** (mesmo número/nomenclatura). Daycoval e Quero Mais: port "INSS PORTAB N TABELAO DIG AOL" com refin "RFN - INSS N PORTAB DIG AOL" (N = 1, 2, 3, 4, 10K 5, 15K 6, 20K 7, 50K 8). Port e refin de números diferentes não pode.
4. Daycoval/Quero Mais no portal: Simulação de Ofertas → CPF → matrícula → Empréstimo Consignado → aba "Port + Refin de Port" → banco, contrato, parcelas em aberto, parcela, saldo → simular → Adicionar oferta → aviso "cadastrar refinanciamento de portabilidade" → refin 108x → Editar Tabela. Proposta só nasce em "Cadastrar proposta" (no Resumo).

## 3. Bancos que a Dinseguro usa (resumo)
| Banco | Não porta | Parcelas pagas mínimas | Outros mínimos |
|---|---|---|---|
| **FACTA** | Inbursa, Pine, Socicred, NBC; Paulista, Zema e BRB quando o contrato é originado pela Facta | Agibank 15 · BMG 12 · C6 12 · QI 12 · Daycoval 24 · PAN 30 · Paraná 15 · Santander/Olé 12 · BRB 0 · demais 0 | troco R$ 100 · parcela do refin R$ 50 · agrega margem no refin · margem negativa e zerada sim |
| **C6** | Daycoval, **Agibank**, Inbursa, BRB, Safra | PAN 37 · originação por correspondente 12 pagas ou 360 dias · originação própria 0 (Paraná saiu da regra própria em 01.12) | saldo R$ 2.000 · troco do refin R$ 50 · agrega margem no refin |
| **Quali** | Inbursa, Alfa, Sergipe, Bradescard, Topázio, Original, Master, ABC, **Paraná**, Senff, CCB, QI, Bari, ALS, Zema, Bradesco Fin., Crediare, Industrial, Paulista, **Pine**, Digimais | PAN, Daycoval, Facta e C6: **360 dias** do contrato · demais 0 pagas com 30 dias | saldo port+refin R$ 2.000 (a tabela nova diz R$ 6 mil; a Stefany manteve R$ 2 mil em 10/12) · **port pura suspensa** · parcela R$ 50 · troco 2% ou R$ 100 · agora unifica e agrega |
| **Daycoval** | Alfa, Safra, C6, Inbursa (Master saiu em 01.12) | FACTA 24 · Agibank 15 · PAN 12 · Itaú 12 · Pine 6 · BRB 12 · QI Tech 12 · demais: a tabela não diz (confirmar com o gerente: a lista ficou igual à do Quero Mais) | sem port pura · parcela R$ 20 · troco 2% ou R$ 100 · unifica até 3 contratos no refin |
| **Quero Mais** | C6, Safra, Alfa, Master, Inbursa | iguais ao Daycoval + Itaú 12 · Pine 6 | iguais ao Daycoval |
| **Happy** | QI Tech, Pine, Inbursa, Paraná, Paulista | C6, Facta, PAN acima de 12 · demais 0 | saldo port+refin R$ 3.000 · troco 5% da dívida agregada (Limites dizem 2%: conferir) |
| **Paraná Banco** | QI e contratos do próprio Paraná | Agibank e Inbursa acima de 13 · demais 1 paga | parcela R$ 120 · troco R$ 100 |

Os outros bancos da tabela (Acredito, Banrisul, Consig360 BRB, Diga, Digio, Easy Cred, iCred, Nossa Fintech, PagBank, RedConsig BRB, Red Bank) estão no JSON.

## 4. Lições do caso de 08/12
- Contrato do Agibank levado ao C6: **o C6 não porta Agibank** e reprovou logo depois de gravar. Conferir a lista "não porta" antes evita proposta reprovada.
- O banco do contrato pode vir diferente no FullConsig e no Multicorban. Quando divergir, conferir no extrato de empréstimos antes de escolher o banco.

## 5. Simulação pela nuvem, sem tabela fixa (Stefany 10/12/2026 13:13 "como vamos deixar o sistema antifrágil" · 13:14 "vai resolver")
Caso de 10/12: a Quali trocou os códigos das tabelas de port + refin (675 a 699, com faixas de taxa por tabela). As antigas ficaram "sem oferta", as novas não estavam no New Corban e o teto de taxa que o banco aceitou foi MENOR que o da fórmula da seção 2. Para isso não parar mais a simulação:
- **Quem faz:** a nuvem (`nuvem/port.js`, copiado dentro do `worker.js`). **Só simula; nunca digita.** Bancos: Qualibank, FACTA e **C6** pelo New Corban (o C6 entrou em 10/12 14:25, quando o banco liberou a portabilidade no login do New Corban; Stefany 14:31 "sim"). A simulação e a gravação do C6 pelo Autorizador (robô) continuam existindo.
- **De onde vêm os contratos:** consulta do FullConsig (banco, contrato, valor, parcela, pagas, restantes, taxa).
- **Saldo: o do PADRÃO, não o "saldo de quitação" do FullConsig** (`regras/PADRAO-SALDO-PORTABILIDADE-FORMULA.md`; Stefany 10/12 16:22–16:34). Valor presente das parcelas que faltam, na taxa do contrato, × (1 + i), sem margem de segurança. Taxa do FullConsig só com prova (fecha com o valor do contrato até 2%); senão a do Multicorban; prazo do Multicorban ou restantes do FullConsig + 1. **A nuvem lê sozinha os empréstimos na ficha offline do Multicorban** (tabela "Contratos de Empréstimos": restantes / total, parcela, valor emprestado, taxa; Stefany 10/12 17:17 "pode fazer"): daí saem o prazo (B476), as parcelas pagas (total − as que faltam) e a taxa do passo 2. Quando nem a taxa do FullConsig nem a do Multicorban fecham, o contrato NÃO é simulado e o resultado avisa ("saldo não calculado") — acontece em contrato de refin, porque no Multicorban o "valor emprestado" de um refin é só o troco. Multicorban fora do ar → avisa e segue com FullConsig + 1 e taxa só com prova. Chave `PORT_MC = 0`. Também dá para passar os dados no pedido: `mc: {"<contrato>": {"valor": …, "total": …, "restantes": …}}` e, quando a CIP já devolveu, `saldoReal: {"<contrato>": …}`. O resultado mostra o saldo usado, de onde veio e o do FullConsig. Chave `PORT_SALDO = 0` volta ao saldo do FullConsig.
- **Quem compra:** as regras da seção 1 são aplicadas antes de gastar simulação (próprio banco, "não porta", parcelas pagas, dias do contrato, saldo e parcela mínimos).
- **Tabelas:** vêm do catálogo do New Corban + do arquivo de comissões que a coleta do TechApi manda para a nuvem. Nenhum código de tabela fica no código da nuvem.
- **"MIN 6 MIL" / "MIN 8 MIL" / "SALDO DE 2MIL A 5.999,99" no nome da tabela = faixa de SALDO PORTADO**, não troco mínimo. Troco mínimo continua o da seção 3 (Quali: 2% do saldo ou R$ 100; FACTA: R$ 100).
- **Teto de taxa:** começa pela fórmula da seção 2 e é corrigido pelo banco: quando ele recusa dizendo o máximo, a nuvem lê o número e desce. Tabela até 0,01 acima do teto é tentada com a taxa pedida igual ao teto (faixa de taxa da tabela, mesma comissão).
- **Escolha:** entre as tabelas que o banco aceita, a de maior comissão em R$ (percentual do arquivo × base do arquivo). Tabela sem comissão no arquivo fica por último e a nuvem diz que a comissão não está no arquivo.
- **Tabela que o banco oferece e não está no New Corban:** a nuvem cadastra sozinha quando a comissão está no arquivo (regra 51) e avisa em 1 linha. Sem comissão no arquivo → não cadastra; vira decisão da Stefany.
- **Coleta de comissão:** cada coleta nova é conferida contra a anterior antes de valer (coleta pela metade, banco que some inteiro, comissão absurda ou coleta mais velha são recusadas e fica a anterior). Mudou tabela ou comissão da Quali/FACTA → 1 aviso com o que entrou, saiu e mudou. Comissão com mais de 36 h → o resultado avisa que pode estar velha.
- **Como pedir:** agente ou sessão com a chave de rede: `POST /ag/port` com `{"cpf":"…"}` (opções: `todas: 1` devolve todas as tabelas com oferta; `car: 1` carência; `bancos: ["QUALIBANK"]`). Sem a chave: pelo console do D1, `INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('port_pedido', '{"cpf":"…","todas":1}', 0)`; no minuto seguinte o resultado está em `kv` `port_res`. Coleta: `kv` `com_port_novo` (retorno em `com_res`).
- **C6 pelo New Corban — o que é diferente:**
  - São **duas pernas e duas tabelas**: a de portabilidade (o banco escolhe; no New Corban fica no produto 10, Port com Refin) e a de refin da port (produto 9, Refin da Port). Uma chamada por contrato devolve todas as tabelas de refin que o banco oferece.
  - **Duas comissões:** a da portabilidade (% sobre o saldo portado, do arquivo de Portabilidade) + a do refin (do arquivo de Refin da Portabilidade). Tabela "Líquido + Bruto": bruto = saldo portado, líquido = troco; a nuvem só calcula quando a divisão está no arquivo (hoje: a Normal 108x). Sem a divisão, diz que a comissão não está no arquivo e a tabela fica por último.
  - **Nunca Flex** (B106): tabela Flex com oferta é ignorada, mesmo com troco maior. Só Flex com oferta → sem oferta, com o motivo.
  - Todas as tabelas de refin da port do C6 têm **30 dias de carência** (não existe sem); por isso no C6 a nuvem não separa "com" e "sem" carência.
  - Regras de compra (seção 1): não porta Daycoval, Agibank, Inbursa, BRB e Safra · PAN 37 pagas · Paraná 12 · saldo mínimo R$ 2.000 · troco mínimo R$ 50. Contrato com menos de 12 pagas e menos de 360 dias passa **com aviso** (o C6 só porta se foi feito no próprio banco de origem, e a consulta não diz quem fez).
  - **A renda do cliente tem de ir no pedido (corrigido em 10/12 16:15).** Sem a renda o C6 calcula "limite disponível 0,00" e recusa QUALQUER cliente; a mensagem cita "soma das parcelas das propostas", o que em 10/12 fez parecer que a causa eram propostas abertas, e não era. A nuvem manda o valor do benefício (mínimo 1.621), como no Novo INSS. Com a renda real, cliente cuja parcela não cabe no limite que o C6 calcula pode ficar sem tabela de refin ("O C6 não ofertou nenhuma tabela de refinanciamento para esta portabilidade").
  - Cadastro automático: cadastra a perna que faltar (portabilidade no produto 10, refin no 9) quando as duas comissões estão no arquivo.
  - Visto em 10/12 16:12, à mão pela API e já com as tabelas cadastradas: oferta do C6 com a portabilidade na 230048 (Normal) e o refin na 240250 (Esp), as duas "habilitadas". Não visto pela nuvem: oferta do C6 de ponta a ponta depois da correção da renda, o cadastro automático das duas pernas e a tabela Normal de refin com oferta.
- **Chaves de desligar:** `PORT_SIM = 0` (tudo) · `PORT_C6 = 0` (só o C6) · `PORT_CAD = 0` (não cadastra tabela) · `COM_AV = 0` (não avisa diferença de coleta). Testes: bloco PORT/COM do `nuvem/teste_f2.mjs`. Depois de mexer no `port.js`: `node tools/copia-port.mjs`.
- **O que isso não resolve:** regra que o banco muda sem avisar só aparece na 1ª recusa; a comissão vale até a última coleta; digitar continua só com ordem da Stefany.

## 6. Orientações de digitação da portabilidade (comunicado da Credfranco, Stefany 10/12/2026 17:42)
Conferir ANTES de digitar, para evitar crítica e pendência:
1. **Cliente com margem negativa:** reduzir o valor da parcela na portabilidade E no refinanciamento, conforme o manual de digitação de cada banco.
2. **Parcela na simulação:** a parcela simulada na portabilidade não pode ficar maior que a original (acontece quando a simulação considera só o saldo devedor).
3. **Banco de origem:** aceito nas regras de bancos portáveis e com a quantidade mínima de parcelas pagas que o banco exige (seção 1).
4. **Número do contrato:** exatamente como consta no extrato do INSS, com todos os caracteres: hífens, letras, caracteres especiais e zeros à esquerda.

Na nuvem: o item 3 já é feito antes de simular (seção 5). Os itens 1, 2 e 4 estão programados no ramo `claude/port-credfranco` (aviso de margem negativa; parcela simulada maior que a original não vira oferta; aviso quando o número do contrato vem escrito diferente no FullConsig e no Multicorban) e entram no ar quando a Stefany der o OK. A nuvem manda ao banco o número do contrato como o FullConsig mostra, sem mexer. ⚠ O leitor do FullConsig da nuvem não lê contrato com letras no número (ex.: QI): esses contratos hoje não entram na simulação.

## 7. Como cada banco paga a comissão e as tabelas de portabilidade do C6 (Stefany 10/12/2026 17:57)
- **"Tem que ficar esperto":** cada banco paga de um jeito, e isso tem de ser conferido a cada banco novo que entrar. **Quali:** sempre no bruto do refin (a portabilidade pura está em 0%). **C6:** uma comissão para a portabilidade (sobre o saldo portado) + uma para o refin (sobre o troco, ou mista). **FACTA:** pode ter as duas formas; na coleta de 10/12 todas as tabelas de refin da port estavam "sobre o bruto" e as de portabilidade em 0%. A nuvem lê a base de cada tabela no arquivo de comissão (bruto, líquido ou misto) e soma a comissão da portabilidade quando a resposta do banco traz essa perna.
- **C6 tem 4 famílias de tabela de portabilidade** (Normal, Esp, Flex 1 e Invalidez; cada uma em Web e Web Plus = 8 códigos), mas a simulação pela API devolve só UMA: a primeira que o banco acha elegível. Pela regra 2b (o refin decide e a portabilidade é da MESMA família), quando o banco devolve a portabilidade de outra família a nuvem simula de novo pedindo a da família do refin; se o banco não der, fica a primeira oferta com aviso para conferir antes de digitar. (No ramo `claude/port-credfranco`, aguardando o OK da Stefany.)

