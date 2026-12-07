# Regras do atendimento (cópia sem dados de clientes)

Cópia dos documentos `REGRAS-POR-SITUACAO-…` do projeto, feita em 03/12/2026 para o agente do Zap que roda só com conectores.

- O texto das regras é o mesmo. Foram trocados por `[telefone removido]`, `[CPF removido]` e `[número removido]` os telefones, CPFs e números de proposta de clientes, e os nomes colados ao telefone viraram "cliente".
- Os números de teste da equipe e o número do atendimento foram mantidos.
- O original continua no projeto. Regra nova é escrita lá E AQUI (ver abaixo).
- Comece pelo `REGRAS-POR-SITUACAO-00-INDICE.md`.

## ⛔ REGRA DE SALVAR (Stefany 07/12/2026: "tem como resolver esses casos para sempre subir")

As duas contas do Claude (Claude 1 e conta 2) NÃO dividem memória, conversas nem documentos de projeto. O que as duas veem é este repositório (GitHub), a nuvem (Cloudflare) e os sistemas (Zap, Botmaker, New Corban).

Por isso, toda vez que a Stefany disser "salva isso", "anota", "regra nova", "nunca mais erre isso" ou corrigir um procedimento:
1. Gravar a regra AQUI, em `regras/`, na mesma sessão: na regra do assunto (procurar o número `[Bxxx]` com grep) ou como linha nova no arquivo da situação, com data, caso e as palavras dela. Se muda o que o agente faz na hora de responder, pôr 1 linha também na `RESPOSTA-RAPIDA-AGENTE.md`.
2. Commit + push no `main` na mesma hora (sem dado de cliente: telefone e CPF viram `[telefone removido]` / `[CPF removido]`).
3. Pode gravar também na memória e no projeto da conta, mas só isso não basta: a outra conta não vê.
5. ⛔ ESTE REPOSITÓRIO É ABERTO PARA A INTERNET (Stefany 07/12: "para qualquer pessoa não quero aberto"). O que não é regra de atendimento sem dado de cliente (tabelas de comissão, relatórios, funil, decisões de negócio, estado da nuvem) vai para o repositório FECHADO `atendimentodinseguro-pixel/dinseguro-docs` (criado em 07/12/2026; as duas contas do Claude enxergam), nunca para cá.
4. Sem permissão de gravar no GitHub nesta sessão → pedir o acesso ao repositório (add_repo com push) e, se não der, avisar a Stefany na hora que a regra ficou só nesta conta.
