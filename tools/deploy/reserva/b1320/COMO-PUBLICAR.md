# B1320 — empréstimo novo no C6: a conta que paga o benefício vai separada da conta do crédito

**Refeita em 30/12/2026 pelo chat da auditoria da conta 2.** A versão da conta 1 (registro de 30/12 10:25) ficou só na sessão dela e nunca chegou ao GitHub. Esta usa o mesmo número, que estava reservado para este conserto. Se a conta 1 voltar com a versão dela: não publicar por cima (os trechos não casam com o código que estiver no ar).

## O defeito

No empréstimo novo do C6 o New Corban pede duas contas: `payment_benefit` (a que PAGA o benefício) e `liberation_account` (a do CRÉDITO). A nuvem mandava a conta do crédito nas duas. Quando o cliente pede o crédito em banco diferente do que paga o benefício, o INSS responde "OF - O CBC da IF pagadora está inválido" na averbação e o C6 para em AJUSTAR DADOS BANCÁRIOS, depois da assinatura. Em 30/12 havia 4 propostas paradas assim.

## O que muda

- Só no empréstimo novo do C6 (`f2Digita`). A conta do crédito não muda.
- Quando a conta do crédito **não é a do sistema** (conta que o cliente informou no chat, conta escolhida pela Stefany, conta de outro benefício do cliente), a conta do benefício vai com a conta em que o INSS paga **este** benefício (`P.conta`, que vem do FullConsig ou do extrato):
  - conta corrente completa → banco, agência, conta e dígito;
  - cartão magnético (banco e agência, sem conta) → banco e agência, com a agência no lugar da conta, como a `f2ContaUso` já faz.
- Fica como antes: conta do próprio sistema, conta aleatória, banco do benefício desconhecido, cartão com agência 0001 ou vazia, e quando a conta informada é a mesma do INSS.
- No registro da digitação (`log:f2`): "… · B1320: conta do benefício no <banco>, crédito no <banco>". Contador `b1320_sep`.
- Chave: `B1320 = 0` volta ao de antes.

## Onde mexe (4 trechos)

1. Funções novas antes da `f2ContaSis`: `b1320On`, `inss1320`, `pagBen1320`.
2. Na `f2Digita`, logo depois de montar a conta do crédito: calcula `pb1320`.
3. No corpo que vai ao New Corban: `payment_benefit: pb1320`.
4. Na linha do registro "digitação enviada".

## Como publicar (só com o OK da Stefany)

1. `git pull`
2. `python3 tools/deploy/reserva/b1320/gera_b1320.py --json --publicar`
3. `git mv tools/deploy/reserva/b1320/teste_b1320.mjs nuvem/teste_b1320.mjs` e `git mv tools/deploy/reserva/b1320/gera_b1320.py tools/deploy/gera_b1320.py`
4. `TZ=UTC node --no-warnings nuvem/teste_b1320.mjs` → 28 certos (no código de antes: 7 certos, 6 errados)
5. Antes do push: nenhuma troca sendo digitada (`portjob` em "digitando" recente).
6. commit + push. Conferir na Action: "ar igual ao enviado: true · configurações iguais: true".

## Ainda não visto com cliente de verdade

- O C6 e o INSS aceitarem as duas contas separadas (é o que o formulário do New Corban pede; nenhuma proposta nossa saiu assim ainda).
- No cartão magnético, o C6 aceitar a agência no lugar da conta do benefício.
- 1ª conferência: a linha "B1320: conta do benefício no …" no `log:f2` e o contador `b1320_sep`; depois, a proposta averbar sem "CBC da IF pagadora".

## Fora desta mudança

- Proposta já parada em AJUSTAR DADOS BANCÁRIOS (é a B1321 com o robô 18.17 da conta 1, também sem código no GitHub). Depois do ajuste nessa tela o C6 paga na conta do benefício (regra B687): com cliente que pediu outro banco, não ajustar sem confirmar com ele.
- Renovação, troca e aumento: não mudam.
