# Regras do atendimento (cópia sem dados de clientes)

Cópia dos documentos `REGRAS-POR-SITUACAO-…` do projeto, feita em 03/12/2026 para o agente do Zap que roda só com conectores.

- O texto das regras é o mesmo. Foram trocados por `[telefone removido]`, `[CPF removido]` e `[número removido]` os telefones, CPFs e números de proposta de clientes, e os nomes colados ao telefone viraram "cliente".
- Os números de teste da equipe e o número do atendimento foram mantidos.
- O original continua no projeto. Regra nova é escrita lá E AQUI (ver abaixo).
- Comece pelo `REGRAS-POR-SITUACAO-00-INDICE.md`.

## Regras dos bancos (ConsiGo / Cia do Crédito)

- `CLT-FGTS-FLUXO-NUVEM.md` e `CLT-ROTEIROS-BANCOS.md` (Stefany 12/12/2026): **crédito do trabalhador (CLT) e FGTS** — fluxo da nuvem (etiqueta CLT, consulta Presença/FACTA/C6, oferta do FGTS, tempos de 30 min) e regras de cada banco (tempo de casa, idade, contas aceitas).
- `NEWCORBAN-API-CONSIGNADO.md` (Stefany 11/12/2026): **consultar antes de simular/digitar por API** — campos obrigatórios e armadilhas da API do New Corban (Quali, C6, Happy), combo do Quali (vários contratos, um link), credenciais por usuário de API.
- `REGRAS-OPERACIONAIS-INSS-BANCOS.md` (Stefany 09/12/2026): limites de idade × prazo × valor, portabilidade (versão 01.12.26), refinanciamento, invalidez (espécie 32), SRCC e Não Me Perturbe, e analfabeto, de todos os bancos. A seção 0 lista o que mudou na portabilidade em relação à versão de 12.11. O `portabilidade-bancos.json` foi atualizado para essa versão em 10/12/2026.
- `C6-MANUAL-OPERACIONAL-INSS.md` (Stefany 10/12/2026 22:30): manual do próprio C6 (jul/2026) — idade × prazo × valor, espécies autorizadas e não autorizadas, invalidez, contas não aceitas, anuência em 5 dias, cancelamento em 10 dias sem atuação, port pura, refin da port em até 45 dias, ajuste de tabela até 16h, retornos do INSS e calendário da Dataprev.
- `QUALIBANK-RESUMO-OPERACIONAL.md` (Stefany 10/12/2026 22:22): documento do próprio Qualibank (v. 30/11/2026) — saldo de R$ 2 a 6 mil só com 12 pagas, troco mínimo por parcelas restantes, espécies atendidas (pensões só 45+), não opera analfabeto nem representante legal, contas não aceitas.

## ⛔ REGRA DE SALVAR (Stefany 07/12/2026: "tem como resolver esses casos para sempre subir")

As duas contas do Claude (Claude 1 e conta 2) NÃO dividem memória, conversas nem documentos de projeto. O que as duas veem é este repositório (GitHub), a nuvem (Cloudflare) e os sistemas (Zap, Botmaker, New Corban).

Por isso, toda vez que a Stefany disser "salva isso", "anota", "regra nova", "nunca mais erre isso" ou corrigir um procedimento:
1. Gravar a regra AQUI, em `regras/`, na mesma sessão: na regra do assunto (procurar o número `[Bxxx]` com grep) ou como linha nova no arquivo da situação, com data, caso e as palavras dela. Se muda o que o agente faz na hora de responder, pôr 1 linha também na `RESPOSTA-RAPIDA-AGENTE.md`.
2. Commit + push no `main` na mesma hora (sem dado de cliente: telefone e CPF viram `[telefone removido]` / `[CPF removido]`).
3. Pode gravar também na memória e no projeto da conta, mas só isso não basta: a outra conta não vê.
5. ⛔ ESTE REPOSITÓRIO É ABERTO PARA A INTERNET (Stefany 07/12: "para qualquer pessoa não quero aberto"). O que não é regra de atendimento sem dado de cliente (tabelas de comissão, relatórios, funil, decisões de negócio, estado da nuvem) vai para o repositório FECHADO `atendimentodinseguro-pixel/dinseguro-docs` (criado em 07/12/2026; as duas contas do Claude enxergam), nunca para cá.
4. Sem permissão de gravar no GitHub nesta sessão → pedir o acesso ao repositório (add_repo com push) e, se não der, avisar a Stefany na hora que a regra ficou só nesta conta.

## PASSAGEM SEMANAL ENTRE AS CONTAS (Stefany 09/12/2026 21:03)

As duas contas do Claude se revezam no projeto toda semana, por causa do limite de tokens. Quem entrega reescreve `regras/PASSAGEM-ATUAL.md` (sem dado de cliente), faz commit + push e dá à Stefany o texto de abertura do chat novo, com os clientes em aberto. Quem recebe lê esse arquivo inteiro antes de agir e, se for assumir o agente da nuvem, troca a variável `AG_CONTA` na Cloudflare (1 = Claude 1, 2 = conta 2). Desde 28/12/2026, se o limite da conta escolhida acabar, a outra assume sozinha em 3 a 4 minutos (B1172, arquivo 10).
