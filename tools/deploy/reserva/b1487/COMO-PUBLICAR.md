# B1487, B1489 e B1488 + robô 18.23 — RESERVA (chat de relatórios, 01/01/2027)
**Só publica com o OK da Stefany.** Preparadas com o OK dela das 15:36.

| | O que muda | Desligar | Contadores |
|---|---|---|---|
| **B1487** | (a) pedido de ANEXAR escrito pelo agente na conversa do WhatsApp Web que a B1277 esconde passa a ser feito; (b) Quali assinado, parado em "Documentos não encontrados" há mais de 1 h, com arquivo do cliente e sem ordem na fila: chama o agente, 1 vez por dia, no máximo 2 | `B1487 = 0` | b1487_web, b1487_outro, b1487_chama |
| **B1489** | troca de cliente de 60 anos ou mais com celular de AP, PB, RR ou TO não entra no C6: vai no Quali; o que ele não faz, na FACTA | `B1489 = 0` | o motivo aparece nas recusas da troca |
| **B1488 + robô 18.23** | C6 em AJUSTAR DADOS BANCÁRIOS: o robô põe a conta do extrato do INSS (lido em até 48 h) e aprova; outro banco só depois de o agente confirmar com o cliente. A primeira ordem é ensaio | `B1488 = 0` · GM `v1823_off = 1` | b1488_ordem, b1488_ensaio, b1488_ok, b1488_erro, b1488_agente, b1488_pedido |

**Ordem:** copiar cada `bNNNN.json` para `tools/deploy/publicar/` (um commit por vez: B1487, B1489, B1488), aplicar o mesmo `gera_*.py` no `nuvem/worker.js`, e por último o robô (`python3 tools/deploy/reserva/r1823/gera_r1823.py`, que muda o `dinseguro-core.js`: entra no ar no push). Cada uma entra sozinha; sem o robô 18.23 a B1488 não manda nada.

**Testes:** teste_b1487 26·0 · teste_b1489 17·0 · teste_b1488 32·0 · teste_robo_1823 30·0. O código de antes erra 8 na b1487 e 9 na b1489. Bateria de 737 de cada lado, com as três juntas: os 11 antigos e o `pronto_b914_teste`, iguais; o `teste_b933` contava 8 lugares que usam a trava e agora são 9 (teste ajustado). `teste_robo_1814` falha igual no robô que está no ar nesta máquina.

**Ninguém viu ainda:** o que o C6 responde depois do Aprova nessa tela; o INSS aceitar a conta nova; a conversa web de um cliente real lida pela B1487.
**Limites:** cartão magnético, agência com mais de 4 números e conta com mais de 9 ficam com o agente. Pedido que não seja de anexar, escrito na conversa web escondida, só é contado. A B1489 não mexe na renovação do C6 nem no empréstimo novo (que já tem a B1013).
