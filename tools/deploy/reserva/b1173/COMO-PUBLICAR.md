# B1173 — lembretes da anuência da PORTABILIDADE no Zap com o texto da troca

**Estado:** pronta e testada, NÃO publicada. Falta o OK da Stefany ao texto e à publicação.

**O defeito.** A B1148 (28/12 11:14) acertou só a 1ª mensagem. Os 4 lembretes da régua da fase final (`RFF_TX.anuencia`: 30 min, 1h30, 3h30 e dia seguinte às 8h) seguem falando em "empréstimo" e "pro dinheiro cair" quando o que falta é a anuência da portabilidade, com a troca ainda em AG SALDO + ANUENCIA. Visto em 28/12 na final 9146: 11:31, 12:31 e 14:30.

**O que muda.** Se a mensagem que abriu a régua (até 10 min do vídeo) é a da troca, os lembretes falam da troca. Horários, quantidade e paradas iguais. Empréstimo novo e refin da portabilidade: texto de sempre.

| Quando | Hoje | Com a B1173 |
|---|---|---|
| 30 min | conseguiu confirmar o empréstimo no Meu INSS? | conseguiu confirmar a troca no Meu INSS? |
| 1h30 | já apareceu o contrato pra confirmar no Meu INSS? | já apareceu o pedido da troca pra confirmar no Meu INSS? |
| 3h30 | falta só a sua confirmação no Meu INSS pro dinheiro cair | falta só a sua confirmação no Meu INSS pro banco seguir com a troca |
| dia seguinte | O seu empréstimo está só esperando a sua confirmação | A troca do seu contrato está só esperando a sua confirmação |

**Chave:** `B1173` = 0 volta ao de antes. **Contador:** `b1173_port`.

**Para publicar (só com o OK dela):**
1. `git pull --rebase`
2. `cp tools/deploy/reserva/b1173/gera_b1173.py tools/deploy/ && cp tools/deploy/reserva/b1173/teste_b1173.mjs nuvem/`
3. `python3 tools/deploy/gera_b1173.py` (2 trechos; se um não casar, alguém mexeu na linha: refazer em cima)
4. `node --check` numa cópia .mjs · `TZ=UTC node --no-warnings nuvem/teste_b1173.mjs` (13 certos) · `teste_b907`, `teste_rff_noite`, `teste_b1148`, `teste_eng2312b`
5. `git rm -r tools/deploy/reserva/b1173` · 1 commit · push · conferir no log "ar igual ao enviado: true · configurações iguais: true"

**Falta ver com cliente de verdade:** o 1º lembrete de uma troca depois de publicada (contador `b1173_port` e a conversa).
