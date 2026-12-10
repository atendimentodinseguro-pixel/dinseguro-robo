# PADRÃO — CÁLCULO DO SALDO DA PORTABILIDADE (Stefany, definido com o Claude 1; passado à conta 2 em 10/12/2026 16:34)

O saldo que vai na simulação e na digitação da portabilidade **não é o "saldo de quitação" que o FullConsig mostra**. É calculado assim:

**Saldo = valor presente das parcelas que faltam, na taxa do contrato, com a primeira parcela vencendo agora.**

```
VP    = parcela × (1 − (1 + i)^−n) / i
Saldo = VP × (1 + i)
```

`i` = taxa mensal em decimal (1,80% → 0,018) · `n` = parcelas que faltam · `parcela` = a mensal.
No Excel: `=-VP(i; n; parcela; 0; 1)` (o `1` no fim coloca a 1ª parcela vencendo agora).

## Os 4 passos
1. **Taxa pelo FullConsig, com prova.** A conta reversa (valor presente da parcela no prazo TOTAL, naquela taxa) tem que dar o valor do contrato que o FullConsig mostra. Diferença de até 2% = bate.
2. **Não bateu → taxa pelo Multicorban**, tirada do valor emprestado + parcela + prazo. Se o Multicorban informa a taxa, as duas têm que ficar dentro de 0,1 ponto. **Nenhuma bate → não calcula e avisa a Stefany.**
3. **Prazo = o do Multicorban** (B476, Stefany 07/12 23:36: o FullConsig erra por um). Sem Multicorban → restantes do FullConsig **+ 1**.
4. **Calibrar com o saldo real da CIP** quando ele chegar.

## Dois pontos para não voltar atrás
- **Não tem margem de segurança.** A 1ª versão multiplicava por 1,025; o teste real mostrou que inflava e a Stefany mandou tirar. Hoje é só × (1 + i).
- **Caso que calibrou a fórmula (07/12):** no FullConsig o valor do contrato a 1,66% não bateu com a conta reversa → pelo Multicorban (valor emprestado em 86x) a taxa é 1,80% → 73 parcelas dão R$ 63.825,89, contra R$ 63.674,26 reais devolvidos pela CIP. Erro de 0,24%.

## Onde isso vale
- Agente, robô e nuvem: toda simulação e digitação de portabilidade (com ou sem refin), em qualquer banco.
- Nuvem (`nuvem/port.js`): ver `regras/PORTABILIDADE-REGRAS-BANCOS.md`, seção 5.
- Erro de 10/12 (conta 2): a simulação da nuvem e as feitas à mão usaram o "saldo de quitação" do FullConsig com as parcelas restantes dele (sem o + 1). No caso acima isso deu um saldo R$ 2,7 mil maior que o real e, por isso, um troco menor.
