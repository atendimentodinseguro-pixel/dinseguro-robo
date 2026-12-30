# B1354 — a conferência dos avisos da portabilidade volta a enxergar a entrega pelo número web

**Estado: PUBLICADA em 30/12/2026 15:05** (chat principal, conta 2; OK da Stefany 14:58): "publicado: 2 trecho(s) · ar igual ao enviado: true · configurações iguais: true". Esta pasta fica só como registro.

## O defeito (erro nosso)
Desde a B1277 (29/12 19:24) a fila do número web sai pelo Zap e a linha do tempo (`lt`) guarda o `de` como `WhatsApp Web do robô · nuvem_<código> · Atendimento 8`. A `conf1126Faz` pegava o código como "o que vem depois do último ·", ou seja, `Atendimento 8`. Nenhuma entrega pelo número web valia mais como prova. Em 30/12 a rodada das 11h foi à Stefany com "57 previstos, 38 receberam, 19 não"; os 10 conferidos na conversa e na `lt` tinham recebido.

## O que muda (2 trechos, só na conferência)
- Função nova `cod1354`: o código é o pedaço que começa com `nuvem_`, esteja onde estiver; sem esse pedaço vale a leitura antiga.
- Linha marcada `NÃO SAIU` deixa de contar como aviso entregue (antes contava).
- `B1354 = 0` volta à leitura antiga. Não manda nada a cliente; muda só o resumo que vai à Stefany.

## Testes (30/12 14:10, sobre o código das 14:05)
- `teste_b1354.mjs`: 22 certos · 0 errados (no código do ar: 8 certos · 9 errados; o caso das 11h de hoje aponta os 19).
- `teste_b1126` 48, `teste_b1151` 38, `teste_b1174` 9, `teste_b1220` 18, `teste_b1257` 5: iguais antes e depois.
- Bateria inteira (635 arquivos de `nuvem/`): os 17 que acusam erro têm a mesma saída antes e depois.

## Como publicar (só com o OK dela)
1. `git pull` e conferir que não há troca em "digitando" há menos de 5 minutos (`portjob:%`).
2. Na raiz do repositório: `python3 tools/deploy/reserva/b1354/gera_b1354.py nuvem/worker.js nuvem/worker.js tools/deploy/publicar/b1354.json` (para se algum trecho não aparecer exatamente 1 vez).
3. `cp tools/deploy/reserva/b1354/teste_b1354.mjs nuvem/` e rodar `TZ=UTC node --no-warnings nuvem/teste_b1354.mjs` (22 certos).
4. Commit de `nuvem/worker.js`, `nuvem/teste_b1354.mjs` e `tools/deploy/publicar/b1354.json`; push na main. A Action `publicar-nuvem` tem de dizer "ar igual ao enviado: true · configurações iguais: true".
5. Conferir a rodada seguinte da conferência (11h ou 16h) em `conf1126:<dia>:<hora>`: `n.zap` deve cair e `n.ok` subir sem abrir conversa.
