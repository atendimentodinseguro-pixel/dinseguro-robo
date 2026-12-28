# B1174 — conferência dos avisos acha o "Dia N" entregue há mais de 60 mensagens

**Estado:** pronta e testada, NÃO publicada. Falta o OK da Stefany.

**O defeito.** Rodada das 16h de 28/12 (calada): 37 previstos, 36 receberam, 1 apontado (final 6304), que era alarme falso. O "Dia 1 de 5" saiu em 24/12 10:05 pelo Zap e o banco mudou a data depois. A B1151 (parte 2) procura esse Dia nas mensagens antigas, mas a `f2ConvZapPag` lê no máximo 6 páginas de 10, e a mensagem estava mais para trás.

**O que muda.** 2 trechos: a função ganha um 4º parâmetro (páginas; sem ele continua em 6) e só essa busca usa 30 (300 mensagens), para no máximo 6 clientes por rodada. Só leitura; nada vai a cliente.

**Chave:** `B1174` = 0 volta a 60 mensagens.

**Para publicar (só com o OK dela):**
1. `git pull --rebase`
2. `cp tools/deploy/reserva/b1174/gera_b1174.py tools/deploy/ && cp tools/deploy/reserva/b1174/teste_b1174.mjs nuvem/`
3. `python3 tools/deploy/gera_b1174.py` (2 trechos)
4. `node --check` numa cópia .mjs · `TZ=UTC node --no-warnings nuvem/teste_b1174.mjs` (9 certos) · `teste_b1151` (38) · `teste_b1126` (48)
5. `git rm -r tools/deploy/reserva/b1174` · 1 commit · push · conferir "ar igual ao enviado: true · configurações iguais: true"

**Soltar a conferência** (o resumo passa a ir ao WhatsApp da Stefany às 11h e 16h): kv `b1151_solta` = 1 (ou variável `B1151_SOLTA` = 1). Também só com o OK dela. A rodada das 16h de 28/12 já foi conferida com cliente de verdade: 4 de 4 pelo Zap (Dia 1, 2, 3 e 4 das 10h) e os 16 "Dia N" do WhatsApp Web com entrega na tabela `lt`.
