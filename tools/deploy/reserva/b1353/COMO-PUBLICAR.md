# B1353 — o dia do desbloqueio é o dia 91, mesmo em feriado ou fim de semana

Pedido da Stefany: 30/12/2026 07:27, 07:33 e 14:54 ("Resolva de forma completa… tem que funcionar na nuvem"). **Só publica com o OK dela.**
**Prazo: antes das 6h de 01/01/2027** (o final 3017 completa nesse dia e já foi avisado).

1. `git pull`; `cp tools/deploy/reserva/b1353/teste_b1353.mjs nuvem/`
2. `python3 tools/deploy/reserva/b1353/gera_b1353.py --json --publicar` (13 trechos; aplica em `nuvem/worker.js` e grava `tools/deploy/publicar/b1353.json`)
3. `node --no-warnings nuvem/teste_b1353.mjs` → 48 certos; `teste_b1116`, `teste_b1199` e `teste_b1286` continuam sem erro
4. commit e push: a Action `publicar-nuvem` publica. Conferir "ar igual ao enviado: true · configurações iguais: true"

O que muda: `d91Data` (sem empurrar), `pre90Faltam`, data guardada `d91_<id>` acertada no dia, textos da contagem, "chegou o dia", aviso de aprovado, fase "bloqueado na concessão" no dia 91 desde cedo, e o recado ao agente quando o cliente desbloqueia em dia sem banco. Em feriado, sábado, domingo e 31/12 nenhum texto diz quando o dinheiro cai (Stefany 30/12 15:01); saem as linhas da B1286 com 04/01.
Desligar: `B1353 = 0`. Contadores: `b1353_acerta`, `b1353_dia`.
