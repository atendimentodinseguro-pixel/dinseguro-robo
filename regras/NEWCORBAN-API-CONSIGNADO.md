# API do New Corban — consignado (integrações bancárias)

**Consultar ANTES de simular ou digitar portabilidade/refin por API.** Estudado em 11/12/2026 a pedido da Stefany ("quando tiver dúvidas pode consultar essa documentação").

Documentação oficial (fonte): https://developers.newcorban.com.br/referencia/area/consignado--integracoes-bancarias
- Quali: …/area/consignado--integracoes-bancarias--qualibank
- C6: …/area/consignado--integracoes-bancarias--c6
- Happy: …/area/consignado--integracoes-bancarias--happy-consig
- Facta: …/area/consignado--integracoes-bancarias--facta
- Todos os bancos: …/area/consignado--integracoes-bancarias--todos-os-bancos
- Cada operação: `https://developers.newcorban.com.br/referencia/<slug>` (ex.: `simulate-portability-refin-qualibank`, `send-combo-qualibank`, `send-portability-refin-c-6`).

Se a documentação e a prática divergirem, vale o que o banco respondeu na prática (está marcado abaixo como **[prática]**).

---

## 1. Regras que valem para todos

- Simular e digitar são **assíncronos**: a resposta é 202 com `execution_id` (simulação) ou `operation_id` (digitação). Acompanhar em `GET /v1/integrations/executions/{id}` e `GET /v1/integrations/operations/{id}` até `completed` ou `failed`.
- `offer_token`: vem da simulação, **uso único, validade limitada**. Digitação que falhou → simular de novo e usar o token novo.
- `idempotency_key`: obrigatória na digitação; reenviar com a mesma chave devolve o 1º resultado sem duplicar.
- `proposal_id` na digitação **sobrepõe** uma proposta pré-cadastrada (sem ele, cria nova).
- `address` ausente (ou sem CEP, cidade e UF) → o New Corban manda endereço padrão; `document` ausente → RG/SSP padrão. O cadastro do cliente não muda.
  - **[prática] C6:** a UF do endereço tem de bater com o DDD do telefone, senão "DDD Residencial inválido para a UF". Cliente sem endereço → endereço padrão pela capital do DDD do celular.
- **Logins (credenciais):** `GET /v1/integrations/{bank}/credentials` lista só os logins que **o usuário da API** pode usar; `enabled_for_typing = false` → só simula.
  - **[prática]** "Credencial não encontrada para essa empresa/banco/usuário" (403, `auth.credential_not_found`) = o login existe mas não está liberado para o usuário da API. Caso Happy 11/12: o login tem de ser o **usuário de API** do banco; aguardando o banco liberar.

## 2. Quali (Qualibank)

**Simular port + refin** — `POST /v1/integrations/qualibank/simulate-portability-refin`
- Obrigatórios: `bank_username`, `client` (`tax_id`, `name`, `birth_date` Y-m-d, `enrollment`), `table_id`, `term` (1–120, prazo do crédito novo), `contract`, `refinancing.installment_amount` (parcela do crédito novo; normalmente a mesma parcela do contrato).
- `contract`: `bank_code`, `contract_number`, `installment_amount`, `outstanding_balance`, `open_installments`, `installments_total`, **`rate` obrigatória** (taxa do contrato de origem — o banco usa para o troco).
- `dataprev_contract_number`: o número **igual ao extrato do INSS** (zeros, traços, barras, letras). É o que o banco usa para pedir a autorização da portabilidade. Sem ele vale `contract_number`.
  - ⚠️ **28/12/2026 [B1178]: esse campo só existe no Quali.** Na FACTA e no C6 só há `contract_number`, e ele também vai **igual ao extrato** (zeros, traços, barras, letras). Na FACTA, mesmo indo certo, o campo interno "Nro. Contrato Portado" pode ficar só com os números; com barra ou letra o INSS não acha o contrato (`VO`) e o número é trocado à mão em "Alterar Consignação de Ataque" (Stefany).
- **[prática] `contract_date` é obrigatória na prática**: sem ela o Quali recusa com "Data do contrato de origem inválida" (11/12). Tirar do extrato (data de inclusão).
- Uma chamada devolve o par (port + refin) num `offer_token` só, e o `metadata.simulation_id` da sessão.
- `bank_options` só aceita `benefit_payment_method` (1 cartão magnético, 2 conta). Outra chave → erro de validação.

**Digitar 1 contrato** — `POST /v1/integrations/qualibank/send-portability-refin`
- Obrigatórios: `bank_username`, `idempotency_key`, `offer_token`, `client`, `phone` (`area_code`, `number`), `benefit` (`species` inteiro, `state` UF), `bank_account` (`bank_code`, `agency_number`, `account_number`, `account_digit`; `account_type` CC/CP).
- `bank_options.formalization_provider`: `confia` (padrão) ou `qisign`.

**Digitar VÁRIOS contratos numa proposta só (COMBO)** — `POST /v1/integrations/qualibank/send-combo`
- `offers`: lista de `offer_token`, **mínimo 2**, um por contrato, na ordem em que entram.
- **Todas as ofertas têm de sair da MESMA sessão de simulação do MESMO cliente** (simular em sequência, sem intervalo longo). Sessões diferentes → `bank.offer_scope_mismatch`.
- `bank_account` obrigatória quando alguma oferta libera dinheiro (port + refin libera).
- **Gera UM link de formalização para todos os contratos.** Envio unitário gera um link por contrato.
- Cada port + refin entra como 1 oferta, mas gera 2 propostas (port e refin).

## 3. C6

**Simular port + refin** — `simulate-portability-refin-c-6`
- Obrigatórios: `bank_username`, `client` (`tax_id`, `birth_date`, `enrollment`, **`income_amount`** — sem renda o C6 calcula limite 0 e recusa **[prática]**), `contract`, `refinancing` (objeto).
- `table_id` = tabela da **portabilidade** (nunca a do refin). Ausente → a 1ª que o C6 não recusar. Com `benefit.benefit_species`, a tabela de invalidez não é escolhida para outra espécie.
- `table_codes` = tabelas do **refin**, de 1 a 10 (acima de 10 → 422).
- `refinancing.term`: só **96 ou 108** (ausente = 108).
- `result.flag`: `success` · `partial_success` (algumas tabelas recusadas, com `rejection_reason`) · `pending_table_unlock` (nenhuma habilitada → ver `result.metadata.blocked_tables[]` e habilitar no módulo de Tabelas).
- `system.integration_misconfigured`: o login não usa a tela do WebAutorizador.

**Digitar port + refin** — `send-portability-refin-c-6`
- Obrigatórios: `bank_username`, `idempotency_key`, `offer_token`, `covenant_id` (INSS 7000), `client.tax_id`, `bank_account`, `phone`.
- `product_id`, se vier, tem de ser **10** (Port com Refin); o refin sai no **9**.
- Um envio cria **duas propostas**: `bank_external_id` = portabilidade; `result.metadata.refin_proposal_number` = refin. **[prática] o link de assinatura sai na proposta do REFIN**, uns 10–12 min depois.
- `partial_success` = só uma proposta apareceu no C6: **NÃO digitar de novo** (duplica). Conferir a que faltou na esteira do C6.
- Espécie na digitação: `benefit.species` (texto). `benefit.benefit_species` é só da simulação.
- Sem `gender` vai Masculino; sem `marital_status` vai Solteiro → mandar o certo (cliente mulher!).
- PIX não é aceito: sempre `bank_account`. Conta que o C6 não libera → 422.
- CPF diferente do simulado → 422 (`client.tax_id`).
- **[prática] invalidez:** port na tabela INVAL e refin **nunca Esp** (o C6 pede "ajustar tabela"); Flex funciona; Normal a testar. Ver `C6-MANUAL-OPERACIONAL-INSS.md`.
- **C6 não tem combo:** cada contrato é uma digitação (e um link).
- **Refin do C6 pela API: só CLT (conferido 11/12).** O `simulate-refin` do C6 tem `covenant_group` com uma opção só, `clt` ("Neste banco, apenas contratos de Crédito do Trabalhador"). **Refin de contrato INSS do C6 não existe na API — e não vai ter (Stefany 11/12 12:18: "não tem")** → a SIMULAÇÃO para mandar ao cliente sai pela conta da ponderada, sem entrar no C6 (regra 13, oferta completa); a DIGITAÇÃO continua pelo robô no C6 Autorizador (`dinsC6Refin`). Refin INSS pela API existe no Quali e na FACTA (produto `refin`).

## 4. Happy Consig

- Operações: margem, **portabilidade** (simular/digitar) e CLT. A documentação não lista port + refin separado (o esquema de simulação aceita `refinancing` opcional).
- Portabilidade pura exige `contract.rate`.
- Hoje (11/12) **sem credencial liberada para o usuário da API** — aguardando o banco, **vai demorar** (Stefany 11/12 12:18). Até lá o Happy fica fora da portabilidade e da oferta completa.

## 5. Bancos com combo no New Corban (vários contratos numa proposta)

Quali, Finanto e FB Financeira têm o produto `combo` (só digitação). C6, FACTA, Happy, Presença: não.
