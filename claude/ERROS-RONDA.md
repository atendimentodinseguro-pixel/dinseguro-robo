# ERROS DA RONDA — pontos que ficaram maiores que o previsto

## 13/12 01:34 — Botmaker 6VKJLK: agente chamado de novo e de novo para cliente já encerrado
- Falha 397 (f2): "6VKJLK agente ENCERROU o caso … a nuvem não tinha pedido parado deste cliente". Em 12–13/12 o agente encerrou o MESMO caso ~17 vezes (15:29, 16:13… 01:08).
- Cliente recusou depois do contorno, sem CPF. Nada a fazer com o cliente.
- Causa provável: a marca do /ag/enc (`enc:<hash>`) só barra a chamada do robô em `/chama` com motivo de PEDIDO PARADO (`ENC_RE`, worker.js ~1709/4213). A chamada que acorda o agente para esta conversa do Botmaker vem por outro caminho (último "Não" do cliente fica sem resposta nossa de propósito → conversa volta como pendente). Não achei o caminho exato sem a tela do Botmaker.
- Falta: achar qual chamada acorda o agente para o hash 6VKJLK e fazer ela respeitar a marca de encerramento quando não há mensagem NOVA do cliente depois do encerramento. Sem regra nova: é a mesma regra do F2_ENC.
- 13/12 05:10 (falha 398, mesma causa): caminho achado — `bmSemRespVarre` (rede "cliente sem resposta" do Botmaker) chamava o agente a cada "Não" do cliente depois do encerramento. Corrigido com `bmEncRecusa` (BM_ENC_NAO, mesma regra do F2_ENC). teste_f2_hora igual ao main (1530/12, os 12 já existiam). FALTA PUBLICAR A NUVEM (sem Chrome nesta rodada).
- 13/12 15:00 (falha 431, mesma causa, ainda de meia em meia hora depois do BM_ENC_VAZIO): o ramo PROMESSA de `bmSemRespVarre` não olhava a marca do encerramento (despedida/toque nosso depois do ENCERRAR podia virar 'promessa não cumprida'). Corrigido com BM_ENC_PROM (mesma regra do F2_ENC). Causa provável, não confirmada pelo log (sem Chrome). FALTA PUBLICAR A NUVEM. Se 6VKJLK voltar depois de publicado: ler o log 'bm'/'fire' do hash para achar outro caminho.

## 14/12 11:35 — ENGENHEIRO (nuvem, sem Chrome)
- Falhas 529/531/534: "agente ENCERROU o caso" entrava na lista de falhas porque o motivo do agente tinha "recusou"/"pendente" (FALHA_RE). Corrigido em `falhaGrava` (worker.js): linha de encerramento não vira falha. Commit no ramo claude/confident-heisenberg-pr04j9.
- PAREI AQUI: `node nuvem/teste_f2_hora.mjs` dá 12 errados JÁ no main (desde 3ac4a51 ou antes; mesmo número com e sem a minha mudança): S18, S21, S27, S30, S31, S45, S58, LKM. Pela regra (0 errados) não mandei ao main nem publiquei a nuvem.
