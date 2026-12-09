# ERROS-RONDA — pontos em aberto do agente engenheiro

## 09/12 20:30 — rodada do engenheiro na nuvem (sem Chrome, sem Zap Responder logado)
Parei aqui: 31 falhas não vistas; nenhuma marcada como vista (nenhum cliente foi resolvido).
1. **Botmaker "a simulação não aparece na conversa → não digitei (13.11)"** — 9 casos desde 16:38 (0775 3x, 7176 2x, 5140, 5175, 5297, 8355). Origem: `nuvem/worker.js` f2Trinta (linha ~1068), conversa lida por f2Conversa → bmMsgs. Hipóteses a conferir com uma conversa real (`/ag/bm` acao=ler pelo hash): (a) o envio da simulação pelo Botmaker não saiu de verdade (igual ao 1068, janela de 24 h); (b) a mensagem saiu num formato cujo texto não vem em `content.text`. Sem o hash na linha da falha não deu para abrir. Sugestão: pôr o hash (6 letras) na linha do f2Gente quando a conversa é do Botmaker.
2. **Daycoval invalidez 40-52 "UM DONO SÓ: não deu para refazer o pedido → PEDIDO À ROBO"** — 6984, 1312, 4325, 8355: precisam da tela do Daycoval (robô).
3. **Pedido do agente ao robô sem resultado em 22 min** — 5297 (consultar a Jane), 8099 (anexar CNH).
4. **Cliente respondeu à simulação → agente** — 8171 (2x), 8943; 1068 mensagem não saiu (janela 24 h).
5. **RONDA chamado sem telefone 3x** — ELEONORA, SONIA, LUCIANA, VERUSKA, MAX, ALINE, DAYCOVAL deslogado (precisa de 1 clique em ENTRAR no Chrome), ⏰ Q056QB.
6. Outros: 4179 régua fase final desbloqueio parada; 1821 sem margem; 55 pendente para a Stefany.
