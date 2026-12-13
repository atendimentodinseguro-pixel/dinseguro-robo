# ERROS DA RONDA — pontos que ficaram maiores que o previsto

## 13/12 01:34 — Botmaker 6VKJLK: agente chamado de novo e de novo para cliente já encerrado
- Falha 397 (f2): "6VKJLK agente ENCERROU o caso … a nuvem não tinha pedido parado deste cliente". Em 12–13/12 o agente encerrou o MESMO caso ~17 vezes (15:29, 16:13… 01:08).
- Cliente recusou depois do contorno, sem CPF. Nada a fazer com o cliente.
- Causa provável: a marca do /ag/enc (`enc:<hash>`) só barra a chamada do robô em `/chama` com motivo de PEDIDO PARADO (`ENC_RE`, worker.js ~1709/4213). A chamada que acorda o agente para esta conversa do Botmaker vem por outro caminho (último "Não" do cliente fica sem resposta nossa de propósito → conversa volta como pendente). Não achei o caminho exato sem a tela do Botmaker.
- Falta: achar qual chamada acorda o agente para o hash 6VKJLK e fazer ela respeitar a marca de encerramento quando não há mensagem NOVA do cliente depois do encerramento. Sem regra nova: é a mesma regra do F2_ENC.
