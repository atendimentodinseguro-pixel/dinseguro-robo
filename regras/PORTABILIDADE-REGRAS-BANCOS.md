# PORTABILIDADE INSS — padrão da Dinseguro (Stefany 08/12/2026 19:47)

Fonte: tabela "PORTABILIDADE INSS | REGRAS E ACORDOS" da ConsiGo Negócios (pág. 1 de 12.11.26, pág. 2 de 31.08.26, pág. 3 sem data). Os dados de cada banco, para o sistema ler, estão em `regras/portabilidade-bancos.json`. Este arquivo diz como usar.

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
| **C6** | Daycoval, **Agibank**, Inbursa, BRB, Safra | PAN 37 · Paraná 12 · originação por correspondente 12 pagas ou 360 dias · originação própria 0 | saldo R$ 2.000 · troco do refin R$ 50 · agrega margem no refin |
| **Quali** | Inbursa, Alfa, Sergipe, Bradescard, Topázio, Original, Master, ABC, **Paraná**, Senff, CCB, QI, Bari, ALS, Zema, Bradesco Fin., Crediare, Industrial, Paulista, **Pine**, Digimais | PAN, Daycoval, Facta e C6: **360 dias** do contrato · demais 0 pagas com 30 dias | saldo port+refin R$ 2.000 (port pura R$ 8.000) · parcela R$ 50 · troco 2% ou R$ 100 |
| **Daycoval** | Alfa, Safra, C6, Master, Inbursa | FACTA 24 · NBC 24 · Agibank 15 · PAN 12 · QI ("QUA") 12 · BRB 12 · demais: a tabela não diz | sem port pura · parcela R$ 20 · troco 2% ou R$ 100 · unifica até 3 contratos no refin |
| **Quero Mais** | C6, Safra, Alfa, Master, Inbursa | iguais ao Daycoval + Itaú 12 · Pine 6 | iguais ao Daycoval |
| **Happy** | QI Tech, Pine, Inbursa, Paraná, Paulista | C6, Facta, PAN acima de 12 · demais 0 | saldo port+refin R$ 3.000 · troco R$ 100 |
| **Paraná Banco** | contratos do próprio Paraná (porta os demais da CIP) | Agibank e Inbursa acima de 13 · C6 acima de 25 · demais 0 | parcela R$ 120 · troco R$ 100 |

Os outros bancos da tabela (Acredito, Banrisul, Consig360 BRB, Diga, Digio, Easy Cred, iCred, Nossa Fintech, RedConsig BRB, Red Bank) estão no JSON.

## 4. Lições do caso de 08/12
- Contrato do Agibank levado ao C6: **o C6 não porta Agibank** e reprovou logo depois de gravar. Conferir a lista "não porta" antes evita proposta reprovada.
- O banco do contrato pode vir diferente no FullConsig e no Multicorban. Quando divergir, conferir no extrato de empréstimos antes de escolher o banco.
