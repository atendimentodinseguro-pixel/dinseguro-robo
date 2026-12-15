# INSS6B — OBJEÇÃO DE JUROS, PRAZO MENOR E QUITAÇÃO (Stefany 05/12/2026 08:08–08:28)

> Vale para o agente (Botmaker e Zap). Substitui o /inss6 (texto do manual) nessas situações. O PDF /inss6a continua indo junto, sempre. Robô 16.02: no Botmaker o robô não responde mais sozinho o "prazo menor"; chama o agente.

## Quando usar

Cliente que acha os juros altos, que vai "pagar o dobro", que quer prazo menor / menos parcelas, ou que pergunta como quitar antes.

**Também a objeção que fica guardada (Stefany 05/12 10:30 "pode ligar"):**
- "vou pensar", "vou ver com meu filho/marido", "depois te falo" → INSS6B com a mensagem 1 começando por "Fica à vontade 🙏 Só te deixo uma informação que ajuda a decidir:" (no lugar de "entendo a sua preocupação com os juros").
- "tá caro", "108 vezes?", "é muito tempo" → INSS6B normal.
- [B539, 14/12] quer a troca / o refin em **24x, 36x ou outro prazo curto** → não existe (troca e refin da troca são 108x no banco). Responder na hora: "em 24x o banco não faz, só em 108x" + quitação antecipada (fica com o valor que precisa e adianta o resto, sem multa e com desconto nos juros) + SIM. Nunca prometer retorno da responsável.
- quer baixar o valor ("quero só 5 mil") → na tentativa de manter o valor maior, use o argumento "pega o maior e, se sobrar, adianta: você não paga juros do que adiantar" e mande o INSS6B do valor MAIOR.
- **CONCORRÊNCIA** ("fiz / assinei / vou receber com outra financeira", "lá a taxa é menor", "lá libera mais") — Stefany 07/12 19:32: é a nossa EXCLUSIVIDADE para gerar valor. Depois da 1ª mensagem de contorno (margem, nosso valor, quanto ficou lá), mande o manual (/inss6a) + as 3 mensagens com os números do valor que ELE quer (se só quer R$ 15 mil, a linha de R$ 15 mil). Mensagem 1 começa por "{Nome}, aí em cima está o nosso manual exclusivo com dicas pra economizar 📘 Isso é coisa da Dinseguro: a gente te mostra como pagar em menos tempo e gastar bem menos 🙏" e a última linha da mensagem 3 vira "Vamos fazer os seus R$ {valor} com a gente? 😊". Caso de 07/12 (Zap): feito assim às 19:33.
- silêncio (simulação sem resposta / link sem assinar): a nuvem (Zap) e o robô já mandam sozinhos, no toque do dia seguinte, uma linha com a economia de adiantar parcelas. Se o cliente responder perguntando, mande o INSS6B completo.

- **Precisa ter simulação ou proposta com valor e prazo.** Sem CPF consultado não existe número dele [B455]: mande só a mensagem 1 e peça o CPF.
- **Nunca faça conta.** Os números vêm da tabela, pela linha do valor mais próximo da simulação/proposta do cliente:
  - 108x (o normal): `INSS6B-TABELA-108x.md`
  - 96x, 84x, 72x, 60x, 48x (clientes de 72 a 76 anos): `INSS6B-TABELA-96x.md` … `INSS6B-TABELA-48x.md`
  - Prazo diferente desses → a tabela do prazo mais próximo.
- Acima de R$ 150 mil: não tem tabela (quase nunca acontece) → mande só as mensagens 1 e 3, sem a 2.
- Taxa da tabela: 1,85% ao mês (teto do INSS). Diferença pequena entre bancos não importa: tudo é "cerca de". Se o teto mudar, a Stefany avisa e a tabela é gerada de novo (`python3 tools/gera-inss6b.py`).

## O manual e as 3 mensagens (troque só o que está entre chaves)

**Primeiro:** o PDF /inss6a, sozinho (Stefany 05/12 09:35: o manual vai primeiro; a mensagem 1 aponta para ele).

**Mensagem 1**
```
{Nome}, aí em cima está o nosso manual com dicas pra economizar 📘

Entendo a sua preocupação com os juros 🙏 Pensa assim: *juro é como aluguel do dinheiro*. Você paga pelo tempo que fica com ele.

Se você adiantar, o banco é obrigado a tirar os juros do tempo que sobrou, *sem multa* 😊
```

**Mensagem 2** — um bloco por coluna "Terminar em N anos" da linha da tabela, na ordem da tabela (2 anos primeiro). A quantidade de vezes é anos × 12:
```
📅 *Se quiser terminar antes:*

*Em {2} anos ({24}x)*
💵 parcela de {R$ 1.381} por mês
💰 economiza cerca de {R$ 28 mil}

*Em {3} anos ({36}x)*
💵 parcela de {R$ 1.017} por mês
💰 economiza cerca de {R$ 25 mil}

*Em {4} anos ({48}x)*
💵 parcela de {R$ 840} por mês
💰 economiza cerca de {R$ 21 mil}

*Em {6} anos ({72}x)*
💵 parcela de {R$ 671} por mês
💰 economiza cerca de {R$ 13 mil}

_* Cálculo aproximado. O valor exato quem informa é o banco na hora de adiantar._
```

**Mensagem 3**
```
📉 *As últimas parcelas saem baratinhas*
Uma parcela de {R$ 570} do final, adiantada, pode sair por *menos de {R$ 100}* 😮

🎁 Usando o seu *13º* pra adiantar todo ano, você pode terminar bem antes.

Você escolhe: pode pagar só a parcela normal e adiantar quando der 🤝

Seu dinheiro já está aprovado. Vamos seguir? 😊
```
(Cliente com proposta já assinada: troque a última linha por "Qualquer dúvida, é só me chamar 😊".)
(Cliente que já aceitou e espera o link: troque a última linha por "Sua proposta de R$ {valor} já está sendo preparada 😊". Stefany 07/12/2026 21:52: pergunta de antecipar/quitar SEMPRE recebe este padrão completo, nunca frase solta.)

**Ordem de envio:** manual (/inss6a) → mensagem 1 → mensagem 2 → mensagem 3 (a chamada para ação fica por último).

## Como mandar

- **Botmaker:** `const r = await F.dinsInss6bMsgs(h)` monta as 3 mensagens sozinho (valor, prazo e nome do pedido do cliente, linha certa da tabela; opcional `{ valor, prazo, nome, assinou }`). Confira `r.linha` e o texto, e mande com `await F.dinsEnviaInss6b(h, r.msgs)` — põe o /inss6a na fila, espera o PDF sair (até 2 min) e manda a 1, a 2 e a 3. Não use `dinsBmEnviar` para estas mensagens (as travas de tamanho recusam).
- **Zap:** primeiro `chat_send` action `quick_reply` com a INSS6A; depois `chat_send` action `message` com m1, m2 e m3, uma de cada vez, na ordem.
- Antes de mandar, releia a conversa: se o INSS6B já saiu para esse cliente hoje, não repita; responda a dúvida nova em 1 linha.
- Nunca ofereça nem simule prazo menor por causa disso: o caminho é adiantar parcelas (regra 27 continua).
