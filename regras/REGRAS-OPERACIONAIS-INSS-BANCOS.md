# REGRAS OPERACIONAIS INSS — ConsiGo / Cia do Crédito (Stefany 09/12/2026 13:05)

> Stefany mandou 6 PDFs com o título "REGRAS OPERACIONAIS INSS": Analfabetos (27.11.26), SRCC e NMP (01.12.26), Portabilidade – Regras e Acordos (pág. 1 de 01.12.26, pág. 2 de 31.08.26, pág. 3 sem data), Limites Operacionais idade × prazo × valor (03.12.26), Invalidez espécie 32 (01.12.26) e Refinanciamento (26.11.26).
> Os nomes dos bancos estão em logo nos PDFs; foram lidos pela imagem de cada página.
> O material avisa que pode mudar sem aviso. Comissão: sempre conferir no TechApi / gerente comercial.
> ⚠ **Cartão RMC e RCC: operações suspensas** (capa dos Limites Operacionais, 03.12.26).

Bancos que a Dinseguro usa: **C6, Daycoval, FACTA, Happy, Qualibank, Quero Mais** (seção 1 de cada tema). Os outros ficam em resumo.

---

## 0. O que MUDOU em relação ao que já estava no projeto (portabilidade)
Comparado com `PORTABILIDADE-ACORDOS-ENTRE-BANCOS-CONSIGO-12-11.md` e `PADRAO-PORTABILIDADE-REGRAS-BANCOS-08-12.md` (versão 12.11.26 da tabela):

| Banco | Antes (12.11) | Agora (01.12) |
|---|---|---|
| **Qualibank** | Port pura Sim · saldo R$ 2 mil (port+refin) / R$ 8 mil (pura) · Unifica Não · Agrega Não | **Port pura SUSPENSA** · ~~saldo mínimo a partir de R$ 6 mil (port + refin)~~ → **vale R$ 2 mil** (Stefany 10/12/2026 16:07: as tabelas da Quali de 10/12 têm faixa de saldo de 2 mil a 5.999,99) · parcela mín. R$ 50 · troco 2% do endividamento ou R$ 100 · **Unifica Sim · Agrega Sim** · margem negativa e zerada Sim · reduz parcela Sim. Lista de "não porta" e 360 dias (PAN, Daycoval, Facta, C6) iguais. |
| **Daycoval** | Não porta Alfa, Safra, C6, **Master**, Inbursa · FACTA 24, **NBC 24**, Agibank 15, PAN 12, QI só "QUA" 12, BRB 12 | Não porta **C6, Safra, Alfa e Inbursa** (Master saiu) · FACTA 24 · Agibank 15 · PAN 12 · **Itaú 12** · **Pine 6** · BRB 12 · **QI Tech 12** (sem a restrição "QUA") · NBC não aparece mais |
| **Paraná Banco** | Porta todos da CIP · C6 acima de 25 | **Não porta QI** · Agibank e Inbursa acima de 13 · **demais: mínimo 1 paga** (a regra do C6 acima de 25 sumiu) |
| **Happy** | Troco mín. R$ 100 | **Troco mín. 5% sobre a dívida agregada** (pág. de 31.08). ⚠ Os Limites Operacionais (03.12) dizem **2%** → conferir no banco. |
| **Acredito** | Saldo port+refin R$ 4 mil | Saldo port+refin **R$ 3 mil** · port pura **R$ 6 mil** |
| **Diga / Consig360** | Port pura Sim · saldo R$ 2 mil · PAN 36 | **Port pura Não** · mínimo financiado R$ 2 mil · margem zerada Não · Não porta Ficsa, C6, Facta, Financeira Facta, Safra, Alfa, BNP Paribas, QI Tech, PicPay, Inbursa · **12 pagas: Santander, Daycoval, PAN, Agibank, Mercantil, Paraná, Parati/Meu Tudo** |
| **Easy Cred** | Facta 12 · port pura R$ 10 mil | Saldo mín. R$ 1 mil · bruto mín. R$ 3 mil (saldo + troco) · troco 2% até 24 pagas / 3% de 25 a 40 / 5% acima de 40 · 12 pagas só Agibank e PAN · demais 1 paga |
| **PagBank** (novo na tabela) | — | Port pura Sim · saldo mín. portado R$ 500 · parcela mín. R$ 30 · troco R$ 100 · unifica e agrega no refin da port pura · **porta todos os bancos** |

Sem mudança: C6, FACTA, Quero Mais, Nossa Fintech, iCred, Digio, Banrisul, Consig360/BRB, RedConsig/BRB, Red Bank.

⚠ **A lista do Daycoval ficou igual à do Quero Mais** (menos o Master). Pode ser cópia na arte da ConsiGo — vale confirmar com o gerente antes de portar Itaú/Pine/Master no Daycoval.

---

## 1. PORTABILIDADE — bancos que usamos (versão 01.12.26)

### Tabela rápida (parcelas pagas mínimas no contrato de origem; ❌ = não compra)
| Contrato está no… | C6 | Daycoval | FACTA | Happy | Qualibank | Quero Mais |
|---|---|---|---|---|---|---|
| PAN | 37 | 12 | 30 | acima de 12 | 360 dias | 12 |
| C6 | (próprio) | ❌ | 12 | acima de 12 | 360 dias | ❌ |
| FACTA | regra geral C6* | 24 | (próprio) | acima de 12 | 360 dias | 24 |
| Daycoval | ❌ | (próprio) | 24 | 0 | 360 dias | ❌ (mesmo grupo) |
| Agibank | ❌ | 15 | 15 | 0 | 0 (30 dias) | 15 |
| Inbursa | ❌ | ❌ | ❌ | ❌ | ❌ | ❌ |
| BRB | ❌ | 12 | 0 (se não cedido pela Facta) | 0 | 0 (30 dias) | 12 |
| Paraná Banco | regra geral C6* | ? | 15 | ❌ | ❌ | ? |
| QI Tech | regra geral C6* | 12 | 12 | ❌ | ❌ | 12 (só "QUA") |
| Pine | regra geral C6* | 6 | ❌ | ❌ | ❌ | 6 |
| Itaú | regra geral C6* | 12 | 0 | 0 | 0 (30 dias) | 12 |
| Paulista | regra geral C6* | ? | ❌ (se originado Facta) | ❌ | ❌ | ? |
| Safra | ❌ | ❌ | 0 | 0 | 0 (30 dias) | ❌ |
| Alfa | regra geral C6* | ❌ | 0 | 0 | ❌ | ❌ |
| Master | regra geral C6* | ? (saiu do "não porta") | 0 | 0 | ❌ | ❌ |
| BMG | regra geral C6* | ? | 12 | 0 | 0 (30 dias) | ? |
| Santander / Olé | regra geral C6* | ? | 12 | 0 | 0 (30 dias) | ? |
| NBC | regra geral C6* | ? (saiu da tabela) | ❌ | 0 | 0 (30 dias) | ? |
| Caixa, BB, Bradesco, Mercantil, Inter, demais | regra geral C6* | ? | 0 | 0 | 0 (30 dias)** | ? |

\* **Regra geral C6:** originação própria = 0 pagas; originação canal Corban = 12 pagas ou 360 dias.
\*\* Qualibank não compra os códigos da lista abaixo.
"?" = a tabela não diz → perguntar à Stefany (regra 5 do PADRAO-PORTABILIDADE-REGRAS-BANCOS-08-12).

### Condições de cada banco
- **C6 Consig:** Port pura Sim · saldo mín. R$ 2.000 · ticket e parcela mín. Não · troco mín. refin R$ 50 · Unifica Não · Agrega Sim, no refin · reduz parcela Sim · margem negativa Sim (enquadra na port) · margem zerada Sim. Não porta: Daycoval, Agibank, Inbursa, BRB, Safra. Segue autorregulação.
- **Daycoval:** Port pura **Não** · saldo mín. Não · parcela mín. R$ 20 · troco mín. 2% ou R$ 100 (o maior) · unifica no refin até 3 contratos · agrega no refin · redução de margem e margem negativa: Sim, na port. Segue autorregulação.
- **FACTA:** Port pura Sim · troco mín. R$ 100 · parcela mín. refin da port R$ 50 · Unifica Não · Agrega Sim, no refin · margem negativa Sim · reduz parcela Sim · margem zerada Sim. Não porta: Paulista e Zema (originados pela Facta), Inbursa, BRB originado pela Facta, Pine, Socicred e NBC. Agibank 15 · BMG 12 · C6 12 · QI 12 · Daycoval 24 · PAN 30 · Paraná 15 · BRB 0 (se não for cedido Facta) · Santander/Olé 12 · demais 0.
- **Happy:** Port pura Sim · saldo mín. port + refin R$ 3.000 · parcela mín. Não · troco mín. 5% da dívida agregada (Limites dizem 2%) · Unifica Não · Agrega Não · margem negativa e zerada Sim. Não porta: QI Tech, Pine, Inbursa, Paraná, Paulista. **Não participa da autorregulação.**
- **Qualibank:** ver quadro de mudanças acima. Não porta: Inbursa (012), Pine (643), QI SCD (329), Bradesco Financiamentos (394), Alfa (025), Zema (359), Banco do Sergipe / Est. de SE (047), Bradescard (063), Topázio (082), Original (212), Master (243), ABC Brasil (246), CCB Brasil (320), Bari (330), AL5 (349), Crediare (429), Digimais (654), Paraná Banco (254), Senff (276), Industrial do Brasil (604), Paulista (611). PAN, Daycoval, Facta e C6: 360 dias da data do contrato · demais 0 pagas com mínimo de 30 dias do contrato de origem.
- **Quero + Crédito:** Port pura **Não** · saldo mín. Não · parcela mín. R$ 20 · troco 2% ou R$ 100 (o maior) · unifica no refin até 3 contratos · agrega no refin · redução de margem e margem negativa: Sim, na port. Não porta: C6, Safra, Alfa, Master, Inbursa. FACTA 24 · Agibank 15 · PAN, Itaú, QI (só contratos "QUA") e BRB 12 · Pine 6.

### Outros bancos da tabela (resumo)
- **Acredito:** port pura Sim (R$ 6 mil) · port + refin R$ 3 mil · troco 5% da dívida agregada · não porta QI Tech, Pine, Inbursa, Paraná, Paulista · C6, Facta, PAN acima de 12 · demais 0 · fora da autorregulação.
- **Banrisul:** port pura Sim · saldo R$ 5 mil · parcela R$ 8 · troco R$ 100 · unifica e agrega Sim · não porta BRB · demais 36 pagas (desde 24/09/26).
- **Consig360 / BRB:** port pura Não · saldo R$ 5 mil · troco R$ 100 · parcela R$ 25 · não porta BRB, PicPay, Agibank, C6, Inbursa · bancos de rede, Daycoval, QI, Inter, Mercantil: 1 paga · Paraná via Corban 12 (originação direta 1) · demais 12.
- **Digio (31.08):** port pura Não · ticket R$ 4.500 · parcela R$ 70 · troco R$ 250 · não porta Bradesco, Banrisul, BB · bancos de rede 1 paga · demais CIP 360 dias (12 pagas).
- **iCred (31.08):** port pura Não · mín. financiado R$ 3 mil · troco R$ 100 · não porta QI, Pine, Inbursa, Paraná · PAN, C6, Facta 12 · demais 0 (30 dias de originação).
- **Nossa Fintech (31.08):** port pura Sim · saldo R$ 2.900 · troco 2% · não porta QI, Pine, Paraná, Inbursa · PAN, C6, Facta 12 · demais CIP 1 paga.
- **RedConsig / BRB:** port pura Não · saldo R$ 5 mil · troco R$ 100 · parcela R$ 25 · não porta C6, Agibank, PicPay · 1 paga: BB, Itaú, Caixa, Bradesco, Sicoob, Alfa, Nu, Inter, QI, Mercantil, Digimais, Santander (contratos 20/30/40) · demais 12 pagas e 360 dias (inclusive Inbursa).
- **Red Bank / RedConsig:** port pura Não · saldo R$ 5.000,01 · troco R$ 100 · parcela R$ 110 · não porta Agibank, BRB, C6, Daycoval, Inbursa, Safra · 1 paga: Pine, Facta, Paraná e bancos de rede · PAN 37 · demais 12.
- Diga, Easy Cred, Paraná Banco e PagBank: ver quadro de mudanças.

### Atalhos (atualizados)
- **Contrato no Inbursa:** nenhum dos nossos compra (Paraná Banco acima de 13 e RedConsig com 12 pagas/360 dias).
- **Contrato no C6:** Daycoval e Quero Mais não → FACTA (12), Happy (acima de 12), Qualibank (360 dias).
- **Contrato no Daycoval:** C6 e Quero Mais não → Happy (0), FACTA (24), Qualibank (360 dias).
- **Contrato no Agibank:** C6 não → Happy (0), Qualibank (0 com 30 dias), Daycoval / FACTA / Quero Mais (15).
- **Port pura (sem troco):** Daycoval, Quero Mais e agora **Qualibank (suspensa)** não fazem → C6, FACTA ou Happy.
- **Juntar contratos:** Daycoval e Quero Mais (até 3, no refin); Qualibank agora também unifica.
- **Saldo pequeno no Qualibank:** o mínimo na port + refin é **R$ 2 mil** (Stefany 10/12/2026 16:07). O PDF da ConsiGo de 01.12 diz R$ 6 mil, mas as tabelas da Quali de 10/12 têm faixa de saldo de 2 mil a 5.999,99, e é isso que vale. A nuvem já simula com R$ 2 mil.

---

## 2. LIMITES OPERACIONAIS — idade × prazo × valor (03.12.26)

### Bancos que usamos
**C6 (novo, refin, port e refin da port)**
- Mín. novo R$ 1.000 · mín. liberado refin R$ 700 ou 5% do financiado · mín. financiado port R$ 2.000 · troco mín. R$ 50.

| Idade | Novo (margem livre) | Refin | Port | Refin da port |
|---|---|---|---|---|
| 21–71 | 108x, pela margem | 108x, pela margem | 108x, pela margem | 108x, pela margem |
| 72 | 96x, pela margem | 108x | 108x | 108x |
| 73 | 84x, pela margem | 108x | 108x | 108x |
| 74 | 72x · R$ 35 mil | 96x · R$ 35 mil | 96x · R$ 35 mil | **não opera** |
| 75 | 60x · R$ 20 mil | 84x · R$ 20 mil | 84x · R$ 20 mil | não opera |
| 76 | 48x · R$ 15 mil | 48x · R$ 15 mil | 48x · R$ 15 mil | não opera |
| 77 | 36x · R$ 10 mil | 36x · R$ 10 mil | 36x · R$ 10 mil | não opera |
| 78 | 24x · R$ 8 mil | 24x · R$ 8 mil | 24x · R$ 8 mil | não opera |
| 79 | 12x · R$ 5 mil | 12x · R$ 5 mil | 12x · R$ 5 mil | não opera |

**Daycoval e Quero Mais (mesma tabela)**
- Novo / híbrido (margem + refin): 21 a 69a11m29d → até R$ 400 mil · 70 a 72a11m29d → R$ 350 mil · 73 a 80a11m29d → R$ 300 mil.
- Port: 21 a 62a11m29d → R$ 400 mil · 63 a 65a11m29d → R$ 350 mil · 66 a 72a11m29d → R$ 300 mil.
- Port e refin da port por idade na contratação: até 71a11m29d → 108x · até 72a11m29d → 96x · até 73a11m29d → 84x · idade no fim do contrato até 80a11m29d.
- Prazo máx. 108x · parcela mín. R$ 20 · troco mín. refin e refin da port R$ 100.
- Saque complementar RMC/RCC (Daycoval e Quero Mais) existe na tabela, mas o cartão está suspenso.

**FACTA (novo, port, refin)**
| Idade na assinatura | Valor máx. | Prazo máx. |
|---|---|---|
| 21 a 71a11m29d | R$ 150 mil | 108x |
| 72 a 72a11m29d | R$ 150 mil | 96x |
| 73 a 73a11m29d | R$ 150 mil | 84x |
| 74 a 74a11m29d | R$ 50 mil | 72x |
| 75 a 75a11m29d | R$ 30 mil | 60x |
- Parcela mín. contrato novo R$ 23 · parcela mín. refin da port R$ 50.

**Happy (novo, port, refin)**
- 21 a 69a11m29d: até R$ 85 mil, 108x.
- Prazo × idade (iniciar até): 108x 69a11m29d · 96x 70a11m29d · 84x 71a11m29d · 72x 72a11m29d · 60x 73a11m29d.
- Idade no fim do contrato não pode chegar a 78a11m29d · ticket mín. novo R$ 1.000 · troco mín. port+refin 2% da dívida agregada · saldo mín. port+refin: 96x R$ 4 mil, 108x R$ 3 mil.

**Qualibank (novo, port, refin)**
- Início de 18 a 80 anos e 9 meses: até R$ 150 mil, 108x · idade máx. no fim do contrato 80 anos e 9 meses · parcela mín. novo R$ 20.

### Outros bancos (resumo)
- **Acredito:** até 69a11m 108x / R$ 100 mil · 70→96x · 71→84x · 72→72x · 73→60x · fim do contrato antes de 78a11m29d · ticket mín. margem livre R$ 1 mil.
- **Ágil (novo):** parcela mín. R$ 15 · 22 a 70a6m 108x com carência de 90 dias · 70a9m 108x · 71a9m 96x · 72a9m 84x · 73a9m 72x · 74a9m 60x · 75a9m 48x · 76a9m 36x · 77a9m 24x · 78a9m 12x.
- **Alfa (novo e refin):** 26 a 76a11m29d (idade + prazo não passa disso) · valor mín. R$ 400 · 108x.
- **Amigoz (refin e saque):** 96x · até 70 anos R$ 50 mil · 71–75 R$ 20 mil · 76–77 R$ 8 mil.
- **Banco do Brasil:** 18–75 anos · novo mín. R$ 100 · até R$ 100 mil · 108x · correntista ou não.
- **Banrisul:** última parcela 1 mês antes dos 78 anos · refin mín. R$ 100 · novo mín. R$ 700 · parcela mín. R$ 8 · 18–65 R$ 70 mil · 66–69 R$ 50 mil · 70–73 R$ 40 mil · 74–75 R$ 15 mil.
- **BMG:** 21 a 71 anos · 96x ou 108x pela margem.
- **Consig360:** novo mín. R$ 2 mil · parcela R$ 25. BRB: 18–72 108x R$ 150 mil · 73 96x R$ 50 mil · 74 60x R$ 50 mil · 75 48x R$ 35 mil · 76 36x R$ 25 mil · 77 24x R$ 15 mil · 78 13x R$ 8 mil. Diga: 22–68 108x · 70 84x · 71 72x · 72 60x · 73 48x · 74 36x · 75 24x · 76 12x (fim até 77). Caixa: 18–71 108x · LOAS até 79 96x · terminar antes dos 80. PagBank: 21–70a11m R$ 200 mil · 71–73a11m R$ 130 mil.
- **Digio:** 18–60 R$ 120 mil · 61–65 R$ 100 mil · 66–71 R$ 85 mil (108x) · 72→96x · 73→84x · 74→72x · 75→60x · 76→48x · 77→36x · 78→24x · 79→12x · troco mín. refin R$ 250.
- **Easycred:** mín. 21 anos · parcela R$ 25 · até R$ 125 mil sem seguro · 71a8m 108x · 72a8m 96x · 73a8m 84x.
- **Hub (novo):** 21–71 108x R$ 150 mil · 72 96x · 73 84x · 74 72x R$ 50 mil · 75 60x R$ 30 mil · parcela mín. R$ 50.
- **iCred:** novo mín. R$ 1.200 · refin R$ 800 · refin da port R$ 3 mil · troco R$ 100 · 18–61 R$ 100 mil (cai R$ 10 mil por ano até 68 = R$ 30 mil; 69 R$ 25 mil) · 108x até 69 · 70 96x · 71 84x · 72 72x · 73 60x (R$ 25 mil).
- **Mercantil (novo):** R$ 300 a R$ 180 mil · 22–66 108x · 67 96x · 68 84x · 69 72x · 70 60x · 71 48x · 72 36x · 73 24x.
- **NBC (novo):** R$ 3 mil a R$ 65 mil · 66 108x · 67 96x · 68 84x · 69 72x · 70 60x · 71 48x · 72 36x.
- **Nossa Fintech:** 18 anos · fim até 80a9m · saldo mín. port R$ 2.900 · 108x até 71a11m · 96x 72a11m · 84x 73a11m · 72x 74a11m · 60x 75a11m.
- **PAN:** ticket R$ 1.500 · saldo port R$ 5 mil · 22–70 R$ 180 mil 108x · 71 R$ 170 mil 96x · 72 R$ 160 mil 84x · 73 R$ 150 mil 72x · 74 R$ 130 mil 60x · 75 R$ 110 mil 48x · 76 R$ 90 mil 36x · 77 R$ 70 mil 24x · 78 R$ 40 mil 12x · 79+ não faz.
- **Paraná Banco:** 18 a 77a11m29d · parcela mín. novo R$ 60, refin R$ 15, port R$ 120 · troco refin R$ 100 · até 68 108x R$ 100 mil · 69 96x · 70–71 72x · 72 60x R$ 25 mil · 73–74 36x R$ 10 mil.
- **Presença (novo):** até R$ 48 mil · 22–70 108x · 71 96x · 72 84x · 73 72x · 74 60x.
- **RedConsig:** 21 a 70a11m29d no início · 18–72 108x R$ 150 mil · 73 96x R$ 50 mil · 74 60x R$ 50 mil · 75 48x R$ 35 mil · 77 24x R$ 15 mil · 78 13x R$ 8 mil · port: parcela R$ 110, saldo R$ 5 mil a R$ 125 mil por contrato, mín. 12 pagas.

---

## 3. INVALIDEZ — espécie 32 (01.12.26)

### Bancos que usamos
- **C6:** novo, refin e port · 60+ sem restrição · **abaixo de 55: última perícia pelo menos em jan/2017** · 55–59: com mais de 15 anos de benefício não verifica data; com menos de 15, última perícia ao menos em jan/2017 · tabelas Invalidez na digitação (só novo e port).
- **Daycoval:** novo, refin e port · **40 a 52 anos: tabela específica** · 53 a 59a11m: mais de 13 anos de benefício · 60+ sem restrição.
- **Quero Mais:** igual ao Daycoval (40–52 tabela específica · 53–59a11m mais de 13 anos · 60+ livre).
- **FACTA:** novo, refin e port · 55–59: benefício há pelo menos 15 anos · 60+ sem restrição · sem tabela específica.
- **Happy:** ⛔ **SUSPENSO** (regra era mín. 55; 55–59 com 15 anos de benefício).
- **Qualibank:** ⛔ **SUSPENSO** (só contrato novo; 55–57 com 15 anos; 58+ sem regra; tabela invalidez).

### Outros bancos
- Acredito: **suspenso**.
- BB: sem regras (política normal de idade e valor).
- Bem Promotora: novo, refin, port · 55–59a11m mais de 15 anos · 60+ livre.
- BMG: novo e refin · 55–59 com 15 anos · 60+ livre · tabela invalidez.
- Caixa / Consig360: acima de 18 anos, política normal de valor.
- Crefisa (crédito pessoal): a partir de 18 anos.
- Easy Cred: só novo · acima de 58 · tabela invalidez.
- iCred: novo, refin, port · 55–59a11m mais de 15 anos · 60+ livre · tabela normal/diferenciada.
- Mercantil: novo · 22 a 72 anos.
- NBC: novo · a partir de 55 com 15 anos · a partir de 60 com mais de 5 anos · tabela invalidez.
- Nossa Fintech: novo e port · 55–57 com 15 anos · 58+ sem regra · tabela invalidez.
- PAN: novo e refin · 22 a 70 anos sem olhar data de concessão · tabela invalidez.
- Paraná Banco: novo, refin, port · 55–57 com 15 anos · 58+ sem regra · fora da regra mas com Comunicação de Decisão ("Aposentadoria por invalidez", "Pedido de acréscimo (25%)" ou "Aposentadoria por incapacidade permanente" + "Deferimento do pedido") → atende · tabela BN 32/92.
- Presença: novo · 55–59 com 15 anos · 60+ livre · tabela Invalidez.
- **Só acima de 60 anos:** Amigoz, RedConsig/BRB, Consig360/BRB, Diga/Consig360, Digio, Hub.

> Confere com a régua de invalidez que já usamos (40–52 Daycoval/Quero Mais · 53–57 C6 · 58–59 Qualibank quando tiver tabela · FACTA só 60+ ou mais de 15 anos de DDB). Qualibank segue suspenso.

---

## 4. REFINANCIAMENTO (26.11.26)

### Bancos que usamos
- **C6:** mínimo liberado e troco = o menor entre R$ 700 ou 5% do valor financiado · margem negativa Sim · contrato de origem com **mínimo 12 pagas** · reduzir e aumentar parcela Sim · unificar Sim.
- **Daycoval:** troco mín. R$ 100 · a partir de 1 paga · agregar margem Sim · margem negativa Sim · unificar Sim · reduzir parcela **Não**.
- **Quero Mais:** igual ao Daycoval (troco R$ 100 · 1 paga · agrega · margem negativa · unifica · não reduz parcela).
- **FACTA:** troco mín. R$ 100 · unificar Sim · reduzir parcela só com margem negativa · parcelas pagas: sem mínimo para carteira cedida · agregar margem: mínimo R$ 6.
- Happy e Qualibank não aparecem na tabela de refin.

### Outros bancos
- Alfa: sem mínimo liberado nem troco · 3 pagas · junção 1 para 1 · agrega Sim.
- Amigoz: valor mín. R$ 315 · oferta calculada pelo histórico do cliente no banco.
- BB: mín. liberado e troco R$ 100 · 0 pagas · agrega e margem negativa Sim.
- Banrisul: mín. R$ 100 · 10 pagas (ou 5 com financiamento a partir de R$ 5 mil) · agrega se houver 1 linha livre · junta até 5 contratos.
- BMG: mínimo conforme tabela · 5 pagas (108x permite menos) · agrega e margem negativa Sim · não unifica · troco R$ 50.
- Consig360 / PagBank: pelo menos 15% pagas · parcela R$ 30 · troco R$ 100 · margem negativa, unifica e agrega Sim.
- Digio: troco R$ 250 · não reduz, sem margem negativa, não unifica · 108x com 0 paga; prazo menor com 8 pagas.
- iCred: mín. R$ 800 · 1 paga ou agregada · reduz só com margem negativa · não aumenta, não unifica.
- PAN: troco R$ 50 · operação mín. R$ 1.000 a R$ 1.500 (pela tabela) · unifica · 9 pagas · agrega · margem negativa até 10% da parcela.
- Paraná Banco: parcela R$ 15 · operação R$ 100 · troco R$ 1 · 0 pagas · margem negativa, unifica, agrega e reduz Sim.
- RedConsig / BRB: parcela R$ 25 · troco R$ 50 · agrega (tabela de taxa específica) · margem negativa e unifica Sim.

---

## 5. SRCC e NÃO ME PERTURBE (01.12.26)
Quem consulta o Não Me Perturbe (NMP) e o SRCC:

| Banco | NMP (como consulta) | SRCC |
|---|---|---|
| **C6** | Sim (telefone e CPF) | Sim |
| **Daycoval** | Sim (telefone e CPF) | Sim |
| **Quero Mais** | Sim (telefone e CPF) | Sim |
| **FACTA** | Sim (CPF), exceto CLT | Sim |
| **Happy** | **Não** | **Não** |
| **Qualibank** | **Não** | **Não** |

→ Cliente com Não Perturbe: **Qualibank ou Happy** não consultam (Happy só onde a Dinseguro já opera com ele).

Outros que **não consultam** nada: Ágil, Aki Capital, BTW Bank, Crefaz, Crefisa, Easycred, Futuro, HCred, iCred, Kard Bank, Kev, Larca, Lótus, Meu Cashcard, Neo Crédito, Nossa Fintech, Novo Saque, Pay People, PHTech, Presença, Sabemi, V8 Digital.
Consultam os dois: Alfa (CPF), Acredto (tel), Amigoz (tel), BV (tel), BB (tel), Banrisul (tel), BMG (CPF), Caixa/Consig360 (CPF), CDC Bank (CPF), Digio (CPF), Hub exceto CLT (CPF), Mercantil exceto CP (CPF), NBC (tel e CPF), PAN (tel e CPF), Paraná (tel e CPF), Red Consig/BRB (CPF), Red Bank (CPF), Santander (tel e CPF).
Só NMP: Consig360/BRB (tel). Só SRCC: Diga/Consig360, PagBank/Consig360.

---

## 6. ANALFABETO / impossibilitado de assinar (27.11.26)
> ⛔ **Regra da Dinseguro (Stefany 10/12/2026, B479):** só operamos analfabeto **sem benefício de invalidez** e **até 73 anos**, dentro da regra de idade do banco. Fora disso não operamos, mesmo que o banco aceite.

**Demais instituições não operam com o público.** Entre os nossos bancos: **C6, Happy e FACTA** operam; **Daycoval, Quero Mais e Qualibank não**.

- **C6:** novo, refin e port · analfabeto, incapaz de assinar, deficiente físico ou visual · formalização Web Plus com captura biométrica do cliente + assinatura do rogado e das testemunhas + digital do cliente · rogado parente de 1º grau (pai, mãe, filhos, irmãos, netos ou cônjuge) + 2 testemunhas (não podem ser o rogado) · documento de todos; rogado cônjuge leva certidão de casamento ou união estável.
- **Happy:** novo, port e port + refin · rogado parente de 1º grau (pai, mãe, filhos, cônjuge, irmãos) + 2 testemunhas sem parentesco · aceite da IN100 pelo rogado, selfie do cliente, assinatura física do rogado e testemunhas, digital do cliente · documento de todos; cônjuge com certidão de casamento.
- **FACTA:** **só novo** · rogado com parentesco comprovado de 1º ou 2º grau, com documento de identificação + selfie obrigatórios · cliente segue o fluxo normal (assinatura/digital + documento + selfie).
- Outros: Acredito (igual à Happy) · Amigoz (refin e saque; 1º grau sem irmãos; IN100 e proposta pelo rogado) · BMG (novo e refin; rogado 21–75 anos, 1º grau ou irmãos; testemunhas não podem ser o digitador) · Consig360/BRB (novo e port/refin; rogado pai, mãe ou filhos; páginas rubricadas e digital em todas as vias) · PAN (novo e refin; figital; rogado 1º grau, irmãos, neto ou cônjuge).

---

## Falta / a decidir com a Stefany
- Passar as mudanças da seção 0 para `regras/portabilidade-bancos.json` no GitHub (robô e agente leem de lá) — hoje o JSON está na versão 12.11.
- Confirmar com o gerente a lista nova do Daycoval (igual à do Quero Mais) e o troco da Happy (5% ou 2%).
