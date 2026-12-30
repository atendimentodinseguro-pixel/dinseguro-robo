# B1365 — "não mandar" escrito na nota vale, mesmo com a conversa fechada e quando quem escreveu foi um chat

**Estado: PRONTA, NÃO PUBLICADA.** Espera o OK da Stefany (pedido em 30/12/2026, chat de relatórios, conta 2).

## O caso (final 8979, 30/12 13:16)
Desistiu por enquanto em 28/12 e bloqueou o Atendimento 8 em 30/12. A cobrança diária do desbloqueio saiu mesmo com duas notas de "não mandar". Em 29/12 a nota tinha segurado (marca "nota do agente (B978)").

## As duas causas
1. A nota "⛔ NUVEM: não mandar" só valia assinada por "AGENTE NUVEM" ou "ENGENHEIRO". A dos chats da Stefany ("🧑‍💻 CHAT …") era ignorada.
2. A nota do agente ficou na conversa que fechou em 29/12, e a `radar978` só lia as abertas.

## O que muda
- Nota "🧑‍💻 CHAT …" vale igual à do agente na cobrança diária (`radar978`) e nas réguas (`segura1278`, `reguaNota1005`).
- A cobrança diária lê também até 3 conversas fechadas (`guard1266` + `hist1266`). A nota de lá só vale se o cliente não escreveu depois.
- "Não mandar mais nada" segura a cobrança, sem dizer qual, e vale nos dias seguintes (até 5 dias, a janela da B978).
- Não muda: contagem dos 90 dias e "chegou o dia" para quem pediu cancelamento (Stefany 28/12 08:14), nem a etiqueta 00 K.
- Parar tudo de vez continua sendo a 00 N (B1305): quem escreve "não mandar mais nada" põe a 00 N junto.

`B1365 = 0` desliga. Contadores `b1365_chat` e `b1365_fechada`.

## Provas
`teste_b1365.mjs` 33 certos; 15 defeitos plantados, todos pegos; bateria de 646 testes com só os 11 antigos falhando.
Publicar: mover o teste para `nuvem/`, `gera_b1365.py --json --publicar --aplica`, conferir as âncoras no código do dia.
