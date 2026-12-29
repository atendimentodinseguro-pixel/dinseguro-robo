# C6 CONSIG — Manual Operacional Único INSS (versão julho/2026)

Fonte: PDF "Manual Operacional Único – Crédito Consignado INSS" do C6 Consig (última atualização julho/2026), enviado pela Stefany em 10/12/2026 22:30.
É o documento do próprio banco: vale só para o C6. Onde a tabela da ConsiGo diz diferente, vale este, salvo comunicado mais novo do C6.

## 1. Idade × prazo × valor
| Idade | Margem livre | Refin | Portabilidade | Refin da port |
|---|---|---|---|---|
| 18 a 20 | não opera | não opera | não opera | não opera |
| 21 a 71 | 108x, pela margem | 108x | 108x | 108x |
| 72 | 96x | 108x | 108x | 108x |
| 73 | 84x | 108x | 108x | 108x |
| 74 | 72x · R$ 35 mil | 96x · R$ 35 mil | 96x · R$ 35 mil | não opera |
| 75 | 60x · R$ 20 mil | 84x · R$ 20 mil | 84x · R$ 20 mil | não opera |
| 76 | 48x · R$ 15 mil | 48x · R$ 15 mil | 48x · R$ 15 mil | não opera |
| 77 | 36x · R$ 10 mil | 36x · R$ 10 mil | 36x · R$ 10 mil | não opera |
| 78 | 24x · R$ 8 mil | 24x · R$ 8 mil | 24x · R$ 8 mil | não opera |
| 79 | 12x · R$ 5 mil | 12x · R$ 5 mil | 12x · R$ 5 mil | não opera |
Quem já completou a idade máxima na data da contratação não entra.

## 2. Margem livre (contrato novo)
- Mínimo R$ 1.000,00; máximo a margem. Até 108 meses. Carência de 30, 60 ou 90 dias.
- Não agrega margem, não unifica, não opera margem negativa. Liberação por TED ou PIX.
- ⚠ **Portabilidade em andamento no mesmo CPF → a proposta de margem livre é reprovada.**

## 3. Refinanciamento
- Contrato de origem com incremento mínimo de 12 parcelas pagas.
- Troco mínimo: o MENOR entre R$ 700,00 e 5% do valor financiado.
- Pode reduzir e aumentar parcela e unificar. Reduz no máximo 0,10% da taxa do contrato de origem. Carência de 30, 60 ou 90 dias.
- Margem negativa: o negativo sai da parcela do contrato refinanciado (ex.: parcela R$ 300, margem −R$ 50 → parcela máxima R$ 250).

## 4. Portabilidade e refin da portabilidade
- Valor mínimo financiado R$ 2.000,00. Troco mínimo do refin da port: R$ 50,00 (ex.: saldo R$ 1.950 + troco R$ 50). Em outra página o manual diz "menor entre R$ 50 ou 5% do financiado".
- **Permite portabilidade pura.** Permite reduzir a parcela na port; **não permite aumentar**.
- Margem negativa: o negativo sai da parcela do contrato portado.
- Refin da port: pode agregar toda a margem livre; **não unifica**; **um contrato de portabilidade por vez**.
- **O refin da port tem de ser concluído em até 45 dias**; depois disso vira refinanciamento normal de carteira.
- Port e refin da port digitados juntos: uma selfie só para as duas.
- **Se o refin da port for reprovado ou cancelado antes do pagamento do saldo, a portabilidade cai junto** (e vice-versa).
- Retorno do saldo pela CIP: o sistema recalcula. Taxa final ABAIXO da faixa da tabela → fica em "AJUSTAR TABELA" e **o ajuste tem de ser feito no MESMO DIA do retorno do saldo, até as 16h**. Dentro ou acima da faixa → recalcula sozinho (vale o menor entre a taxa da tabela e a taxa ponderada), mantendo parcela, prazo e troco.
  - **[prática 29/12/2026]** na tela do AJUSTAR TABELA, preencher o *Valor Solicitado* do refin com **saldo que voltou + troco assinado** e só então Calcular. Com ele zerado o C6 usa a taxa cheia de cada tabela e recusa todas. Quem faz é o robô 18.07 (B1200): arquivo 13, seção "SALDO VOLTOU E O C6 PEDE AJUSTAR TABELA".

## 5. Quem pode (espécies)
- **Autorizadas:** 1, 2, 3, 7, 8, 19, 20, 21, 24, 28, 37, 38, 40, 41, 42, 43, 44, 45, 46, 49, 52, 57, 58, 72, 78, 81, 82, 93, 12, e as de invalidez 4, 5, 6, 11, 30, 32, 33, 34, 51, 83, 92 (seguem a regra de invalidez).
- **LOAS suspenso:** 18, 87, 88.
- **Não autorizadas (lista do manual):** 9, 10, 13, 15, 16, 17, **22, 23**, 25, **26, 27, 29**, 31, 35, 36, 39, 47, 48, 50, 53, **54, 55, 56, 59**, 60 a 71, 73 a 77, 79, 80, 84, 85, 86, **89**, 90, 91, 94 a 99.
- Também não: pensão alimentícia, residente no exterior, assistenciais, benefício recebido por procurador, pago pelos Correios, por empresa conveniada ou por cooperativa sem contrato.

## 6. Invalidez
- Menos de 55 anos: última perícia pelo menos em JAN/2017.
- 55 a 59: benefício com mais de 15 anos não verifica; com menos de 15, última perícia pelo menos em JAN/2017.
- 60 ou mais: sem verificação.
- **Invalidez com refin da port (Stefany 11/12/2026, testado na prática):** portabilidade na tabela **INVAL**; refin **nunca na Esp** — com a Esp o C6 aceita a digitação e depois pede **"ajustar tabela"**; trocando para **Flex** ele libera o link (Flex1 a Flex5). A **Normal ainda não foi provada**: no caso de 11/12 ela só ficou de fora porque a taxa não coube no teto (mínimo 1,78) — testar no próximo caso em que ela couber. Na nuvem: refin Flex ou Normal, nunca Esp; chave PORT_INVAL_FLEX (ramo claude/port-credfranco, aguarda OK).

## 7. Conta de pagamento — bancos não aceitos
- Inter (077) · Stone (197) · Arbi (213) · BS2 (218) · PagSeguro (290) · Mercado Pago (323) · Safra (422) · Votorantim (655) · PicPay (079 e 380) · Santander com conta que começa com 77.
- Agências digitais: Caixa Tem (104, ag. 3880) · Next (237, ag. 3728, 3737, 3738, 3750, 3925, 3929, 6176, 7160, 7320, 7526, 7615, 7802) · Iti (341, ag. 0500) · Neon (655, ag. 0655).
- Formalização Digital Web Plus (figital): só banco de rede, nunca banco digital.

## 8. Formalização, anuência e esteira
- **Cliente com mais de 60 anos do Amapá, Paraíba, Roraima ou Tocantins → Formalização Plus** (assinatura física + documentos + selfie pelo link da observação). ⭐ **Decisão da Stefany em 26/12/2026 19:31 (B1011): esses clientes vão para o Qualibank**, em vez da Formalização Plus do C6.
- Documento ilegível, rasurado, cortado ou com código errado não é aceito.
- **Anuência no Meu INSS** (conta prata ou ouro), obrigatória desde 19/05/26 para margem livre, refin e refin da port: **até 5 dias corridos**; sem ela a margem volta e a proposta expira. Na esteira: "Aguarda Anuência", retorno BZ e código 18 (pendente). 0 ou 5 = confirmada; 19 (não confirmada) ou 20 (expirada) = cancelada.
- **Proposta com 10 dias sem atuação é cancelada pelo banco.** Pendências de ajuste (dados, margem, documentos) cancelam sozinhas em 10 dias.
- Agência, conta, UF ou nome errados podem ser ajustados e reenviados à Dataprev sem digitar de novo; parcela também, em caso de margem excedida.
- Reprovação: na observação, **AR = apto para redigitar**, **IR = inapto**. Política Interna 01, 02, 22, 23, 24, 40, 43 e 90 a 99 = pode redigitar; 11, 41, 42 e 60 a 69 = não opera com o cliente.

## 9. Retornos do INSS mais comuns (margem livre / refin)
- PEN (corrigir e reenviar): AM agência divergente · AN conta inválida · AY UF inválida · D5 agência no benefício · HW margem excedida · IA nome divergente · OF CBC inválido.
- REP (reprovado): AF assinatura digital · HN espécie não permite · HQ benefício PA · HS benefício não pertence ao banco · IB benefício suspenso/cessado · IR prazo maior que a extinção da cota · PL contrato em refinanciamento.
- Reenvio automático: AP, AV, AX, EP, H3, HT, IE (bloqueado pelo beneficiário), IF, IN, IT, OG, ON, OZ.
- APR: BD (inclusão com sucesso), HX (já cadastrado).

## 10. Calendário Dataprev 2026 (ciclo diário)
| | Jan | Fev | Mar | Abr | Mai | Jun | Jul | Ago | Set | Out | Nov | Dez |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Data limite de averbação | 5 | 3 | 3 | 2 | 5 | 2 | 2 | 4 | 2 | 2 | 4 | 2 |
| Processamento da folha | 17 | 14 | 14 | 11 | 16 | 13 | 18 | 15 | 12 | 17 | 14 | 12 |
| Dados atualizados com a folha | 18 | 15 | 15 | 12 | 17 | 14 | 19 | 16 | 13 | 18 | 15 | 13 |
