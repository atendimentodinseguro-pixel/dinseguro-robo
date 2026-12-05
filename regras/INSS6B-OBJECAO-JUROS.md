# INSS6B — OBJEÇÃO DE JUROS, PRAZO MENOR E QUITAÇÃO (Stefany 05/12/2026 08:08–08:28)

> Vale para o agente (Botmaker e Zap). Substitui o /inss6 (texto do manual) nessas situações. O PDF /inss6a continua indo junto, sempre. Robô 16.02: no Botmaker o robô não responde mais sozinho o "prazo menor"; chama o agente.

## Quando usar

Cliente que acha os juros altos, que vai "pagar o dobro", que quer prazo menor / menos parcelas, ou que pergunta como quitar antes.

- **Precisa ter simulação ou proposta com valor e prazo.** Sem CPF consultado não existe número dele [B455]: mande só a mensagem 1 e peça o CPF.
- **Nunca faça conta.** Os números vêm da tabela, pela linha do valor mais próximo da simulação/proposta do cliente:
  - 108x (o normal): `INSS6B-TABELA-108x.md`
  - 96x, 84x, 72x, 60x, 48x (clientes de 72 a 76 anos): `INSS6B-TABELA-96x.md` … `INSS6B-TABELA-48x.md`
  - Prazo diferente desses → a tabela do prazo mais próximo.
- Acima de R$ 150 mil: não tem tabela (quase nunca acontece) → mande só as mensagens 1 e 3, sem a 2.
- Taxa da tabela: 1,85% ao mês (teto do INSS). Diferença pequena entre bancos não importa: tudo é "cerca de". Se o teto mudar, a Stefany avisa e a tabela é gerada de novo (`python3 tools/gera-inss6b.py`).

## As 3 mensagens (troque só o que está entre chaves)

**Mensagem 1**
```
{Nome}, entendo a sua preocupação com os juros 🙏

Pensa assim: *juro é como aluguel do dinheiro*. Você paga pelo tempo que fica com ele.

Se você adiantar, o banco é obrigado a tirar os juros do tempo que sobrou, *sem multa* 😊
```

**Mensagem 2** — um bloco por coluna "Terminar em N anos" da linha da tabela (na ordem da tabela, do mais leve ao mais pesado):
```
📅 *Se quiser terminar antes* (valores aproximados):

*Em {6} anos*
💵 uns {R$ 671} por mês
💰 economiza cerca de {R$ 13 mil}

*Em {4} anos*
💵 uns {R$ 840} por mês
💰 economiza cerca de {R$ 21 mil}

*Em {3} anos*
💵 uns {R$ 1.017} por mês
💰 economiza cerca de {R$ 25 mil}

*Em {2} anos*
💵 uns {R$ 1.381} por mês
💰 economiza cerca de {R$ 28 mil}
```

**Mensagem 3**
```
📉 *As últimas parcelas saem baratinhas*
Uma parcela de {R$ 570} do final, adiantada, pode sair por *menos de {R$ 100}* 😮

🎁 Usando o seu *13º* pra adiantar todo ano, você pode terminar bem antes.

Você escolhe: pode pagar só a parcela normal e adiantar quando der. O valor exato quem informa é o banco na hora 🤝

Seu dinheiro já está aprovado. Vamos seguir? 😊
```
(Cliente com proposta já assinada: troque a última linha por "Qualquer dúvida, é só me chamar 😊".)

**Depois:** o PDF /inss6a, com a linha "Te mando também um manual com mais dicas pra economizar 👇".

## Como mandar

- **Botmaker:** `const r = await F.dinsInss6bMsgs(h)` monta as 3 mensagens sozinho (valor, prazo e nome do pedido do cliente, linha certa da tabela; opcional `{ valor, prazo, nome, assinou }`). Confira `r.linha` e o texto, e mande com `await F.dinsEnviaInss6b(h, r.msgs)` — manda as 3 com uns segundos entre elas e põe o /inss6a na fila. Não use `dinsBmEnviar` para estas mensagens (as travas de tamanho recusam).
- **Zap:** `chat_send` action `message` com m1, m2 e m3 (uma de cada vez, na ordem) e depois `chat_send` action `quick_reply` com a INSS6A.
- Antes de mandar, releia a conversa: se o INSS6B já saiu para esse cliente hoje, não repita; responda a dúvida nova em 1 linha.
- Nunca ofereça nem simule prazo menor por causa disso: o caminho é adiantar parcelas (regra 27 continua).
