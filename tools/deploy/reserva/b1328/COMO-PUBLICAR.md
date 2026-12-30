# B1328 — pelo número web o vídeo vai como vídeo, não como link

Pedido da Stefany em 30/12/2026:
- 07:38: "Agora dá para mandar o vídeo no lugar de link nos disparo… porque os números estão na plataforma".
- 09:36, com a foto do aviso "amanhã é o dia" que saiu às 09:35 pelo Atendimento 8: "Disparos ainda chegando com o vídeo em link."

## O que muda

- Só a saída pelo número web (Atendimento 8, 11 e 12, B1277). O Zap oficial já manda vídeo como vídeo (B1199, B1202, B1217).
- A mensagem da fila que leva o link de um vídeo (`.mp4`) sai em partes, pelo mesmo número: o texto de antes, o vídeo como arquivo, o texto de depois (com o rodapé).
- O arquivo falhou 2 vezes → o link em texto, como era.
- As partes contam como um envio só na cautela. O registro (`lt`, "já recebeu") guarda o texto inteiro, com o link.
- Saiu pela metade → a mensagem segue reservada; depois de 10 min a `duvida1277` manda o que faltou e fecha.
- Link que não é arquivo de vídeo (YouTube da senha do gov.br, `wa.me`) continua no texto.
- Chave: `B1328 = 0` volta a mensagem única com o link.
- Contadores: `b1328_video`, `b1328_link`, `b1328_resto`.

## Onde mexe

- Funções novas, antes da `envia1277`: `b1328On`, `VID1328`, `partes1328`, `ehVid1328`, `parte1328`, `resto1328`.
- `roda1277`: só a linha do envio.
- `duvida1277`: compara com a 1ª parte e manda o que faltou.

## Como publicar (só com o OK da Stefany)

1. `git pull`
2. `python3 tools/deploy/reserva/b1328/gera_b1328.py --json --publicar` (aplica em `nuvem/worker.js` e grava `tools/deploy/publicar/b1328.json`)
3. `git mv tools/deploy/reserva/b1328/teste_b1328.mjs nuvem/teste_b1328.mjs` e `git mv tools/deploy/reserva/b1328/gera_b1328.py tools/deploy/gera_b1328.py`
4. `TZ=UTC node --no-warnings nuvem/teste_b1328.mjs` → 34 ok
5. commit + push. Conferir na Action: "ar igual ao enviado: true · configurações iguais: true".

## Testes (30/12/2026)

- `teste_b1328.mjs`: 34 ok no código novo; o código de antes erra 19.
- `teste_b1277.mjs`: 93 ok antes e depois.
- Vizinhos (`teste_b1199`, `teste_b1202`, `teste_b1217`, `teste_b1116`, `teste_b1117`, `teste_b1286`, `teste_b1291`): iguais antes e depois.
- Bateria inteira: ver o registro no fim de `claude/ERROS-RONDA.md`.

## Ainda não visto com cliente de verdade

- O número web aceitar `type: video` pela API que a nuvem usa. À mão, pelo conector, o arquivo foi aceito no Atendimento 8 em 30/12 07:39.
- O vídeo de 14 MB chegar no celular do cliente como vídeo.
