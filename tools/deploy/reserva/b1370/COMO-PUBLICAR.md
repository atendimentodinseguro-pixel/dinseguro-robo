# B1370 — a nota da consulta IN100 não segura mais a régua da portabilidade
**Estado: PUBLICADA em 31/12/2026 09:15 (OK da Stefany 08:59), commit `72f785af`.** Chat principal (conta 2), 30/12/2026.

- **Erro:** fora do C6, a `anu1217` lê o retorno mais novo do banco para saber se a anuência foi feita. A nota "IN100 (…): situação do benefício Bloqueado pelo beneficiário → Desbloqueado" casava com "benefício bloqueado" e virava "falta a anuência", por cima do "Anuência confirmada pelo beneficiário". Caso real: final 6304, régua parada desde 29/12 12:07.
- **Conserto:** a linha que começa com "IN100" é pulada; decide o retorno do banco. Só a `anu1217` muda (1 trecho).
- **Conferido nos dados do ar (30/12 17:15):** de 23 réguas vivas fora do C6, só as 2 do final 6304 mudam (de "falta" para "ok").
- **Efeito ao publicar:** a régua dele volta a andar: sai a mensagem do prazo (04/01) com o vídeo, entre 8h e 21h.
- **Desligar:** `B1370 = 0`.
- **Testes:** `teste_b1370` 12 · 0 (12 · 0 também no código de antes, com o esperado de antes); `teste_b1217` 37 · 0; bateria de 651: os mesmos 17 de sempre falham.
- **Publicar:** `git pull --rebase`; `python3 tools/deploy/reserva/b1370/gera_b1370.py nuvem/worker.js nuvem/worker.js tools/deploy/publicar/b1370.json`; copiar o teste para `nuvem/` e rodar; commit e push; a Action tem de dizer "ar igual ao enviado: true".
