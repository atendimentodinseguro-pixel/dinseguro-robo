# ERROS DA RONDA — pontos que ficaram maiores que o previsto

## 13/12 01:34 — Botmaker 6VKJLK: agente chamado de novo e de novo para cliente já encerrado
- Falha 397 (f2): "6VKJLK agente ENCERROU o caso … a nuvem não tinha pedido parado deste cliente". Em 12–13/12 o agente encerrou o MESMO caso ~17 vezes (15:29, 16:13… 01:08).
- Cliente recusou depois do contorno, sem CPF. Nada a fazer com o cliente.
- Causa provável: a marca do /ag/enc (`enc:<hash>`) só barra a chamada do robô em `/chama` com motivo de PEDIDO PARADO (`ENC_RE`, worker.js ~1709/4213). A chamada que acorda o agente para esta conversa do Botmaker vem por outro caminho (último "Não" do cliente fica sem resposta nossa de propósito → conversa volta como pendente). Não achei o caminho exato sem a tela do Botmaker.
- Falta: achar qual chamada acorda o agente para o hash 6VKJLK e fazer ela respeitar a marca de encerramento quando não há mensagem NOVA do cliente depois do encerramento. Sem regra nova: é a mesma regra do F2_ENC.
- 13/12 05:10 (falha 398, mesma causa): caminho achado — `bmSemRespVarre` (rede "cliente sem resposta" do Botmaker) chamava o agente a cada "Não" do cliente depois do encerramento. Corrigido com `bmEncRecusa` (BM_ENC_NAO, mesma regra do F2_ENC). teste_f2_hora igual ao main (1530/12, os 12 já existiam). FALTA PUBLICAR A NUVEM (sem Chrome nesta rodada).
- 13/12 15:00 (falha 431, mesma causa, ainda de meia em meia hora depois do BM_ENC_VAZIO): o ramo PROMESSA de `bmSemRespVarre` não olhava a marca do encerramento (despedida/toque nosso depois do ENCERRAR podia virar 'promessa não cumprida'). Corrigido com BM_ENC_PROM (mesma regra do F2_ENC). Causa provável, não confirmada pelo log (sem Chrome). FALTA PUBLICAR A NUVEM. Se 6VKJLK voltar depois de publicado: ler o log 'bm'/'fire' do hash para achar outro caminho.
- 14/12 12:32 (falha 541, Botmaker 9IUJ2G): MESMO padrão do 6VKJLK. O agente encerrou o mesmo caso 9 vezes (13/12 19:39, 20:14, 21:40, 22:41; 14/12 09:22, 09:54, 10:03, 11:31, 12:32), cliente recusou depois do contorno (vai na Caixa) e se despediu 13/12 19:38, sem CPF, sem resposta nossa de propósito. Nada a fazer com o cliente. BM_ENC_NAO/BM_ENC_VAZIO/BM_ENC_PROM já estão no main, então o agente é acordado por OUTRO caminho que não olha a marca `enc:<hash>`. Rodada sem Chrome = sem log: não deu para achar qual. Falta: ler o log 'fire'/'bm' do hash 9IUJ2G no D1 (pelo Chrome) para ver o motivo da chamada e fazer esse caminho respeitar a marca (mesma regra do F2_ENC, sem regra nova).
- 14/12 16:35 (falhas 557, 563, 564): continua. 9IUJ2G encerrado mais 2x (13:32, 13:34; 11 no total) e SCS69Q encerrado de novo às 13:21 (cliente recusou o aumento, só agradeceu). Nada a fazer com os clientes. Rodada sem Chrome: o caminho que acorda o agente ainda não foi achado (não há rota /ag/ para ler o log). Falta o mesmo de antes: ler o log fire/bm desses 2 hashes pelo Chrome.
- 14/12 14:45 (falhas 571/579, 9IUJ2G e SCS69Q de novo): caminho provável achado — `encVale` (marca do /ag/enc no /chama) lê o chat do Botmaker para ver se o cliente escreveu depois; com a leitura falhando (401, falha 575) voltava "na dúvida, chama" → agente chamado, também sem ler (401), e encerrava de novo. Corrigido com ENC_BM_FALHA: leitura falhou → a marca vale e a volta seguinte confere de novo. Testes iguais ao main (12 errados que já existiam, de horário). FALTA PUBLICAR A NUVEM (sem Chrome).
- 14/12 15:40 (falha 594, 9IUJ2G encerrado de novo às 15:34, depois da publicação das 15:29 que já levava o ENC_BM_FALHA): ainda há um caminho que chama o agente sem olhar a marca — não dá para ver qual só pela rota /ag/falhas (o log 'fire'/'bm' não chega lá). Feito AG_QUEM: todo chamado do agente guarda hora+motivo por cliente e, quando o agente encerra um caso já encerrado, a linha da falha diz 'JÁ estava encerrado desde HH:MM; último chamado: HH:MM "motivo"'. Na próxima repetição o engenheiro vê o caminho e corrige. Obs.: a linha ENCERROU só vira falha porque contém 'recusou' (FALHA_RE). Testes iguais ao main (12 errados que já existiam). FALTA PUBLICAR A NUVEM (sem Chrome).
- 14/12 16:38 (falhas 605-610): 609 = 9IUJ2G encerrado de novo às 16:34, e a linha NÃO traz o sufixo do AG_QUEM ('JÁ estava encerrado desde…') → a nuvem publicada ainda não tem o commit 264f12e. Nada a fazer com o cliente. Falta: PUBLICAR A NUVEM (main atual) pelo Chrome; na próxima repetição a linha mostra o caminho. 606/610 (Valmir, Botmaker B1L7Z1) = pedido do agente direto para a Stefany (não é falha técnica). 607/608 = nuvem já agiu (agente avisado; pedido de documento C6 enviado). 605 = aviso do documento Quali QUA…806 sem ler a conversa (401), já tratado pelo B535 (78cea3a), também depende da publicação.
- 14/12 17:39 (falhas 618-621): depois da publicação (9791420) 9IUJ2G e SCS69Q não voltaram (último 16:34/16:39) → loop do ENCERROU parece resolvido. 618 = PIR0Z2 encerrado de novo, agora COM o sufixo do AG_QUEM: chamado às 17:06 por "escreveu depois do pedido" (worker.js ~3131, cliente mandou mensagem nova não-cortesia) → caminho certo pela regra F2_ENC (cliente escreveu depois = agente olha), não é loop. Só o motivo leva o f2Mot antigo ("simulação de R$ 0,00 … 108"), confuso mas inofensivo. 619 (Newton, ELBYSW), 620/621 (Maria, QKMZ01) = pedidos do agente direto para a Stefany (não é falha técnica); Maria já é a 5ª vez desde 15:33. Sem mudança de código.

## 14/12 19:45 — falha 624: anuência do final 5881 não saiu (régua parou em 3 h)
- Proposta FACTA em "224 - AGUARDANDO ANUÊNCIA" desde 15:51; o benefício estava bloqueado de manhã e foi desbloqueado. Conversa só no Botmaker.
- Causa provável: a checagem de "anuência já mandada" era larga demais. A ordem ao robô (`semNossaRe: 'Meu INSS|anuência|6QPZA'`) casava com a cobrança do DESBLOQUEIO do mesmo dia ou com o pedido do extrato (ambos dizem "no Meu INSS") → robô pulou como "já pedido nas últimas 24 h"; e `anuAutoBm` contava "aplicativo MEU INSS" como anuência já enviada. O conteúdo padrão não saiu e a régua parou.
- Corrigido (ANU_SKIP): só a frase da anuência ("confirmação no Meu INSS" / "confirmação do empréstimo"), "anuência", 6QPZA ou KDRIR contam como já mandada. Testes iguais ao main (12 errados que já existiam, de horário). FALTA PUBLICAR A NUVEM (sem Chrome).
- Cliente: sem o hash do Botmaker o engenheiro não consegue mandar nem pedir ao robô → Stefany avisada para mandar o conteúdo de anuência.

## 15/12 20:35 — engenheiro (nuvem, sem Chrome): falhas 1210–1289
- **Agente chamado para caso já encerrado** (9876 4x, 0070 3x, Y1UK75 2x, 4YNQIQ): mesma causa da B566 AG_ENC_AUTO (b0803cc) — rede "NINGUÉM RESPONDEU"/"CLIENTE SEM RESPOSTA"/"VIGIA DO AGENTE" sem olhar a marca do /ag/enc. Correção já no main, **FALTA PUBLICAR A NUVEM**. Obs.: o VIGIA DO AGENTE (B561, agVigia) também chamou Y1UK75 encerrado — conferir se a B566 cobre o agVigia; se não, mesma regra.
- **Aviso à Stefany com 400** (1216/1220/1223/1229): B569 (61923ea) já no main, FALTA PUBLICAR.
- **3103 "simulação de R$ 0,00"** (1222): B573 (a92a034) já no main, FALTA PUBLICAR. Cliente com o agente.
- **Botmaker HTTP 401** (1232 PAGO C6 5332, 1286 PAGO C6 6912, 1247/1258 anuência 6912): B555b já tenta 2x; continua dando 401 para essas conversas. Falta: conferir no Chrome o token/canal do Botmaker dessas 2 conversas. Aviso de pago de 5332 e 6912 NÃO saiu.
- **C6 sem link 6997** (1266/1289): mesma cliente teve 2 propostas C6 de R$ 2.749,99: 980599731 (19:57, link existe, PENDENTE) e 980599946 (20:25, duplicada, conta de outro banco, sem link). Caso já está em PENDENTE STEFANY (1282). Não mandei link nem cancelei nada — Stefany decide qual vale.
- **7880 Qualibank 76 anos em 96x** (1211/1236): oferta completa mandou a margem no Quali com prazo 96 (para 76 anos o máximo é 48). f2Q5 barra 74+, então veio pelo caminho da oferta completa/combo (margemTok), que não aplica o prazo pela idade. Falta: aplicar o prazo máximo pela idade na margem da oferta completa (regra já existe: fim do contrato até 80a9m). Cliente com o agente.
- **9610 Nelson** (1277): robô do Chrome não digitou a FACTA (abas do Zap e Multicorban caídas, 1279/1280). Já existe FACTA 125177505 aberta (pendente formalização, 11/12) → não digitei outra. Agente já anotou na conversa (20:28) que passa para a Stefany.
- **1561 régua anuência parou** (1271): conversa não está no Zap (Botmaker) → sem Chrome não dá. Stefany manda o conteúdo da anuência.
- **Abas do Chrome caídas** (1279 Multicorban, 1280 Zap Responder): computador do atendimento — Stefany.
- **PENDENTE STEFANY** (Delma, Cristiano, Rosa, Francisco/Elias, Marlene, Maria Izabel, Airla, João Antonio, Ismeraldino, Pedro): pedidos do agente para a Stefany, não é falha técnica.
- **⚠ Marcar como vista NÃO grava no ar**: POST /ag/falhas com {"vistas":[…]} responde "marcadas: 80", mas 60 s depois as mesmas falhas continuam com visto=0 (testado 2x, também com 2 ids). O main (agFalhas, worker.js:187) faz o UPDATE certo → o código no ar deve ser outro, ou o D1 não está gravando. Falta: conferir no painel D1 (Chrome) `SELECT visto FROM falhas WHERE id = 1289` e o código no ar. Enquanto isso, toda rodada do engenheiro vê as mesmas falhas.

## 16/12 00:00 UTC (21:00) — engenheiro (nuvem, sem Chrome): falhas 1290–1298
- **Agente chamado de novo para caso já encerrado** (1294 9876 "CLIENTE SEM RESPOSTA HÁ 562 MIN", 1297 6533 "NINGUÉM RESPONDEU", 1293 6533): mesma causa da B566 AG_ENC_AUTO (b0803cc), que continua só no main. **FALTA PUBLICAR A NUVEM** (B566 + B569 + B573). 1298 (4YNQIQ, "Ok" depois do encerramento) = cliente escreveu depois → chamada certa pela F2_ENC, não é loop.
- **PENDENTE STEFANY** (1290 Rosa, 1292 Elias/Francisco, 1295 Donizete, 1296 Cristiano): pedidos do agente para a Stefany, não é falha técnica. Repetem a cada ~30 min enquanto ela não resolve.
- **1291 zelador 5656**: toque aceito pela API do Zap mas não apareceu na conversa em 4 s (caso único). Busca pelo final no Zap não acha a conversa; já passou das 21h → nada proativo. Sem mudança de código.
- Sem mudança de código nesta rodada. Marcadas como vistas.

## 16/12 00:30 UTC (21:30) — engenheiro (nuvem, sem Chrome): falhas 1304–1313
- **Agente chamado de novo para caso já encerrado** (1309 9876 pela 5ª vez, 1305 5620 — os dois por "NINGUÉM RESPONDEU" da rede): mesma causa da B566 AG_ENC_AUTO (b0803cc). O código do main já olha a marca do /ag/enc na rede (encDepois 'REDE DE SEGURANÇA') → o que está no ar não tem a B566. **FALTA PUBLICAR A NUVEM** (B566 + B569 + B573 + B577).
- **1310 Q056QB RETORNO_COMBINADO** (Botmaker): "prometeu conferir e avisar" às 13:57, chamado ao robô 3x sem resultado → a ronda parou de abrir. Sem Chrome/Botmaker não dá para responder, e já passou das 21h → Stefany vê amanhã cedo.
- **PENDENTE STEFANY** (1304 Irismar, 1306 Elias/Francisco, 1307 Cristiano, 1308 ZR0000…, 1311 Valderi, 1312 Alessandra, 1313 Marlene): pedidos do agente para a Stefany, não é falha técnica.
- Marcar como vista agora grava (1290–1298 aparecem com visto=1). Sem mudança de código nesta rodada.

## 16/12 01:01 UTC (22:01) — engenheiro (nuvem, sem Chrome): falhas 1314–1326
- **Agente chamado de novo para caso já encerrado** (1318/1322 0070 por "CLIENTE SEM RESPOSTA HÁ 363 MIN" e "NINGUÉM RESPONDEU"; 1324 9876 por "CLIENTE SEM RESPOSTA HÁ 627 MIN"; 1314 YQPWQR): mesma causa da B566 AG_ENC_AUTO (b0803cc). O main já olha a marca do /ag/enc nos 3 caminhos (rede, zelador, semresp do Zap); a B577/B578 foram publicadas como pedaços sobre a base no ar, **sem a B566** → loop continua. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573, lista em PASSAGEM-ATUAL).
- **PENDENTE STEFANY** (1315/1317 Valderi, 1316/1320 Cristiano, 1319/1321/1325/1326 Marlene, 1323 Elias/Francisco): pedidos do agente para a Stefany, não é falha técnica. Atenção: a Marlene (TCKNOV) agora repete a cada 3–7 min (21:28→21:55, 5x), não mais a cada ~30 min — o agente está sendo chamado de novo para a mesma conversa e regrava o pedido. Sem log de quem chama (o /ag/falhas só traz o começo da linha) → ver no painel amanhã junto com a publicação.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas.

## 16/12 01:32 UTC (22:32) — engenheiro (nuvem, sem Chrome): falhas 1327–1338
- **Agente chamado de novo para caso já encerrado** (1328/1330 0070 por "CLIENTE SEM RESPOSTA HÁ 396 MIN" e "NINGUÉM RESPONDEU"; 1335 6533 por "NINGUÉM RESPONDEU"): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573). 1329 MW4NAK = encerramento normal (retorno combinado 16/12 cedo: links das 2 trocas do Mercantil, PENDENTE STEFANY).
- **PENDENTE STEFANY** (1327 Cristiano, 1331/1336/1337 Elias/Francisco, 1332 Maria Zelia, 1333/1334 Rosa, 1338 Carlos): pedidos do agente para a Stefany, não é falha técnica.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas (conferido: 0 não vistas).

## 16/12 02:03 UTC (23:03) — engenheiro (nuvem, sem Chrome): falhas 1339–1347
- **Agente chamado de novo para caso já encerrado** (1341/1346 0070, 1347 9876 "CLIENTE SEM RESPOSTA HÁ 693 MIN", 1345 6533): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).
- **1344 C6 AUTORIZADOR DESLOGADO** (ronda parou depois de 3x): só tela — 1 clique real em Entrar na aba Autorizador Web do Chrome do atendimento. Stefany amanhã cedo.
- **PENDENTE STEFANY** (1339 Carlos, 1340 Irismar, 1342 Rosa, 1343 Francisco/Elias): pedidos do agente para a Stefany, não é falha técnica.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas.

## 16/12 02:33 UTC (23:33) — engenheiro (nuvem, sem Chrome): falhas 1348–1349
- **Agente chamado de novo para caso já encerrado** (1348 0070 "CLIENTE SEM RESPOSTA HÁ 460 MIN", 1349 6533 "NINGUÉM RESPONDEU"): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas.

## 16/12 03:04 UTC (00:04) — engenheiro (nuvem, sem Chrome): falhas 1350–1359
- **Agente chamado de novo para caso já encerrado** (1354/1357 0070 "CLIENTE SEM RESPOSTA HÁ 493 MIN" e "NINGUÉM RESPONDEU"; 1358 5620 e 1359 6533 "NINGUÉM RESPONDEU"): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).
- **PENDENTE STEFANY** (1350/1351/1352 TJYBGT, 1353/1355/1356 XDACCC Rudinei): pedidos do agente para a Stefany e avisos no WhatsApp dela, não é falha técnica.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas.

## 16/12 03:34 UTC (00:34) — engenheiro (nuvem, sem Chrome): falhas 1361–1364
- **Agente chamado de novo para caso já encerrado** (1363/1364 0070 "CLIENTE SEM RESPOSTA HÁ 525 MIN" e "NINGUÉM RESPONDEU"): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).
- **PENDENTE STEFANY** (1361/1362 TJYBGT): aviso no WhatsApp dela, não é falha técnica.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas.

## 16/12 04:05 UTC (01:05) — engenheiro (nuvem, sem Chrome): falhas 1365–1367
- **PENDENTE STEFANY** (1365/1366/1367 XDACCC Rudinei): pedido do agente para a Stefany e aviso no WhatsApp dela (200), não é falha técnica.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 04:36 UTC (01:36) — engenheiro (nuvem, sem Chrome): falha 1368
- **Agente chamado de novo para caso já encerrado** (1368 0070 "NINGUÉM RESPONDEU" 01:29): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. C6 aguardando, nada pendente com o cliente.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcada como vista. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 05:07 UTC (02:07) — engenheiro (nuvem, sem Chrome): falha 1369
- **Agente chamado de novo para caso já encerrado** (1369 6533 "NINGUÉM RESPONDEU" 01:39): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. Cancelamento FACTA segue PENDENTE STEFANY (agente não cancela); nada a responder à cliente.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcada como vista. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 05:38 UTC (02:38) — engenheiro (nuvem, sem Chrome): falhas 1370–1371
- **Agente chamado de novo para caso já encerrado** (1370 6533 "NINGUÉM RESPONDEU" 02:12; 1371 0070 "CLIENTE SEM RESPOSTA HÁ 654 MIN" 02:28): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. Nada a responder aos clientes (só agradecimento); cancelamento FACTA da 6533 segue PENDENTE STEFANY.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 06:09 UTC (03:09) — engenheiro (nuvem, sem Chrome): falhas 1372–1381
- **Agente chamado de novo para caso já encerrado** (1377 0070 "CLIENTE SEM RESPOSTA HÁ 688 MIN", 7º chamado): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. C6 aguardando desbloqueio, nada a responder (só agradecimento).
- **PENDENTE STEFANY** (1372/1374/1375 JX1333 Ismeraldino, 1373/1378/1379 MW4NAK Cristiano, 1376/1380/1381 OXXM2N João): pedidos do agente para a Stefany, não é falha técnica.
- **Aviso no WhatsApp da Stefany deu 400** nos 3 (1374/1378/1380; já tinha dado 400 em 1351, e 200 em 1355/1361/1366): o aviso dela não chegou de madrugada. Provável janela de 24 h do WhatsApp fechada no número dela (sem modelo = sem mensagem). Sem regra para mudar o canal → nada mudado; os pedidos seguem na fila para ela ver cedo.
- Sem mudança de código. Depois das 21h → nada a cliente. Marcadas como vistas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 06:40 UTC (03:40) — engenheiro (nuvem, sem Chrome): falha 1382
- **Agente chamado de novo para caso já encerrado** (1382 6533 "NINGUÉM RESPONDEU" 03:17): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. Cancelamento FACTA segue PENDENTE STEFANY (agente não cancela); nada a responder à cliente (só agradecimento).
- Sem mudança de código. Depois das 21h → nada a cliente. Marcada como vista. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 07:10 UTC (04:10) — engenheiro (nuvem, sem Chrome): falhas 1383-1384
- **Agente chamado de novo para caso já encerrado** (1383 0070 "NINGUÉM RESPONDEU" 03:40; 1384 6533 "CLIENTE SEM RESPOSTA" 03:42): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. 0070: C6 aprovada aguardando data, nada pendente. 6533: cancelamento FACTA segue PENDENTE STEFANY (agente não cancela). Nos dois a última é só agradecimento → nada a responder.
- Sem mudança de código. Antes das 8h → nada a cliente. Marcadas como vistas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 07:41 UTC (04:41) — engenheiro (nuvem, sem Chrome): falha 1385
- **Agente chamado de novo para caso já encerrado** (1385 6533 "NINGUÉM RESPONDEU" 04:21): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. Cancelamento FACTA segue PENDENTE STEFANY (agente não cancela); última da cliente é só agradecimento → nada a responder.
- Sem mudança de código. Antes das 8h → nada a cliente. Marcada como vista. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 08:12 UTC (05:12) — engenheiro (nuvem, sem Chrome): falhas 1386–1389
- **Agente chamado de novo para caso já encerrado** (1387 6533 "NINGUÉM RESPONDEU" 04:56): mesma causa da B566 AG_ENC_AUTO (b0803cc), ainda fora do ar. Cancelamento FACTA segue PENDENTE STEFANY (agente não cancela); última da cliente é só agradecimento → nada a responder.
- **PENDENTE STEFANY** (1386/1388/1389 LZ4D4K Maria): pedido do agente para a Stefany e aviso no WhatsApp dela (200), não é falha técnica.
- Sem mudança de código. Antes das 8h → nada a cliente. Marcadas como vistas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 08:43 UTC (05:43) — engenheiro (nuvem, sem Chrome): falhas 1390–1414
- **PENDENTE STEFANY** (1391–1414: NK48X8 Rosa, WJMC7M Zelia, CNV9RH Maria, PVTYP0 Marilda, 6KNMOP Iris, LZ4D4K Maria): pedidos do agente para a Stefany e avisos no WhatsApp dela (maioria 400 = não chegou; LZ4D4K 200). Não é falha técnica. LZ4D4K e 6KNMOP se repetem a cada ~5–30 min.
- **1390 — 1345 (Botmaker) SEM MARGEM**: extrato lido antes de digitar deu margem R$ 0,00 (simulação era parcela R$ 35,80); o aviso ao cliente NÃO saiu. Antes das 8h → nada a cliente. **Deixada NÃO vista** para a rodada depois das 8h avisar o cliente pela regra de sem margem.
- Sem mudança de código. Marcadas como vistas (79, menos a 1390). Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 09:10 UTC (06:10) — engenheiro (nuvem, sem Chrome): falhas 1415–1417
- **1415 — 6533 chamado de novo para caso já encerrado** ("NINGUÉM RESPONDEU" 06:01): mesma causa da B566 AG_ENC_AUTO, ainda fora do ar. Cancelamento FACTA segue PENDENTE STEFANY; nada a responder à cliente.
- **1416 — 7178 FACTA recusou 108x**: o próprio fluxo já simulou de novo em 84x (resolvido sozinho).
- **1417 — PENDENTE STEFANY** (LZ4D4K Maria): pedido do agente para a Stefany, não é falha técnica.
- **1390 (1345 sem margem)** continua NÃO vista: antes das 8h → nada a cliente; rodada depois das 8h avisa.
- Sem mudança de código. Marcadas como vistas 1415–1417. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 09:46 UTC (06:46) — engenheiro (nuvem, sem Chrome): falha 1420
- **1420 — 6533 chamado de novo para caso já encerrado** ("CLIENTE SEM RESPOSTA HÁ 699 MIN" 06:27, rede semresp do Zap): mesma causa da B566 AG_ENC_AUTO (já no código, ainda fora do ar). Cancelamento FACTA segue PENDENTE STEFANY; nada a responder à cliente (última msg "Obgada"); antes das 8h → nada a cliente.
- Sem mudança de código. Marcada como vista 1420. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 10:47 UTC (07:47) — engenheiro (nuvem, sem Chrome): falhas 1425–1433
- **PENDENTE STEFANY** (1425, 1427–1433: 4YNQIQ Donizete, UCVZYY Jurandir): são pedidos do agente para a Stefany. Os avisos no WhatsApp dela deram 400 (não chegaram) — a correção B569, que manda de novo mais curto, ainda está fora do ar. Não é falha nova.
- **1426 — 1881 (Botmaker) C6 nº # gravada (R$ 1.344,22), mas sem link da API**: a nuvem continua olhando por 2 h e manda sozinha. Antes das 8h → nada a cliente. **Deixada NÃO vista**: se o link não aparecer, a rodada depois das 8h faz o pedido ao robô (tela do C6).
- **1390 (1345 sem margem)** continua NÃO vista (aviso ao cliente depois das 8h).
- Sem mudança de código. Marcadas como vistas 1425, 1427–1433. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 11:18 UTC (08:18) — engenheiro (nuvem, sem Chrome): falhas 1426, 1434–1471
- **Botmaker 401 por conversa (causa principal)**: desde ~05:20 o agente passou ~20 clientes do Botmaker para PENDENTE STEFANY ("Botmaker deu HTTP 401" depois de 3 tentativas; 1441 anuência também 401). Conferido às 08:18 pelo /ag/bm ler 24 h: a maioria já lê, mas **8 conversas voltam SEM mensagens** mesmo com cliente escrevendo hoje (DBJRJV Roberta, DKHLVJ Fernando, F21YWA Patrícia 04:52, GXZ6YV Lavínia, J2QXRG Soraia, NFG41E Ivan, SZL99B Levi, T1KJLC Airton 08:04) → 401 só no /messages dessas conversas (mesmo padrão de 1232/1286). Só tela/token do Botmaker resolve; sem Chrome. Nada mudado no código.
- **Avisos no WhatsApp da Stefany**: a maioria deu 400 (não chegou); B569 (reenvio curto) ainda fora do ar.
- Clientes esperando resposta humana agora (já pedido à Stefany pelo agente): 4YNQIQ Donizete (pergunta do dinheiro após desbloqueio), O999LS Maria (mandou extratos, quer troco/port), JX1333 Ismeraldino, X0YRBP Adriana e WJZK0V Antônio (mandaram arquivo), 5NHQN6 Noeli, LZ4D4K Rose.
- **1426 (1881 UCVZYY Jurandir) C6 sem link**: resolvido sozinho — link saiu às 07:31/08:12.
- **1437/1438 aumento não saiu**: agente já chamado pelo fluxo. **1450 0070** encerrado de novo: B566, fora do ar.
- Marcadas como vistas todas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 11:48 UTC (08:48) — engenheiro (nuvem, sem Chrome): falhas 1522–1601
- **Botmaker HTTP 4xx (mesma causa de 08:18, piorou)**: entre 08:25 e 08:45 o agente passou ~20 conversas para PENDENTE STEFANY ("Botmaker deu HTTP 4xx"). O agente manda só o "já estou vendo, só um instante" e não consegue seguir. Conferido às 08:48 pelo /ag/bm ler 4 h: **7 conversas voltam SEM mensagens** (283AX9 Patricia, 6KNMOP Irismar, H15IOM, TZH9J6 Maria Zelia, HFSKPJ Valderi, 22XZ62 Norberto, R4MHLB Maria) → 401 no /messages. Só tela/token do Botmaker resolve; sem Chrome. Nada mudado no código.
- **Clientes esperando resposta agora**: S8CRQW (mandou extrato pelo link do Acrobat 08:37), F60WRS Valentina (oferta enviada, espera sobrinha mandar PDF), WJT5I8 Laudicer, OXXM2N Joao (link FACTA, está no ônibus), D4GNN5 Graziele ("qual essa a proposta"), X0YRBP Adriana (arquivo 06:54), YL8VP8 Márcia (quer mais valor), R75C88 Julio ("sim"), 4YNQIQ Donizete (desbloqueou, pergunta do dinheiro 07:12), B1L7Z1 Val, JX1333 Ismeraldino ("pagar boletos"), LEYE4R Rose ("sim").
- **Avisos no WhatsApp da Stefany (B551)**: vários deram 400 (não chegaram); B569 ainda fora do ar.
- 1553 (8524, segundo banco Quali sem link FACTA): trava funcionou como manda a regra. 1595 (3136, cliente recusou aumento): encerrado pelo agente, ok. 1527 (3255 "Oi" após oferta): agente chamado pelo fluxo.
- Marcadas como vistas todas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 12:10 UTC (09:10) — engenheiro (nuvem, sem Chrome): falhas 1602–1672
- **Botmaker HTTP 4xx (mesma causa de 05:20/08:18/08:48, continua)**: 08:48–09:09 o agente passou mais ~18 conversas para PENDENTE STEFANY ("Botmaker deu HTTP 4xx"): LZX138, LEYE4R, YL8VP8, F60WRS Valentina, TJYBGT Elias, WJT5I8, OXXM2N Joao, NDNG87, R75C88, CLK9D9 Paulo, 8CFMBQ Rosemeire, 9UM6F3 Vandir, 6KJPN3 Edson, KJ20B4 Edinilson (1822, "Preciso de menos"), 3U7OLS, B1L7Z1 Valmir, 283AX9 Patricia, YSF5SB. Conferido 09:10 pelo /ag/bm ler: KJ20B4 e OXXM2N leem; **3U7OLS volta SEM mensagens** (401 no /messages). Só tela/token do Botmaker resolve; sem Chrome. Nada mudado no código.
- **Avisos à Stefany que NÃO chegaram (modelo deu 400)**: 3U7OLS, 8CFMBQ, B1L7Z1, F60WRS, YL8VP8, OXXM2N, D4GNN5, WJT5I8 — B569 (corte em 280) segue sem publicar.
- 1611 (3136): encerrado pelo agente, ok.
- Marcadas como vistas todas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 12:20 UTC (09:20) — engenheiro (nuvem, sem Chrome): falhas 1625–1704
- **Botmaker HTTP 4xx (mesma causa, continua)**: 09:10–09:19 mais conversas em PENDENTE STEFANY: KJ20B4 Edinilson (de novo), F60WRS, S8CRQW (nova), NK48X8 (nova), YL8VP8 Marcia, X0YRBP (nova), YSF5SB JOAO. Só tela/token do Botmaker resolve; sem Chrome. Nada mudado no código.
- 1625–1672 ainda apareciam como não vistas (marcação da rodada 09:10 não pegou); marcadas agora todas e conferido `visto:1`.
- Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 12:50 UTC (09:50) — engenheiro (nuvem, sem Chrome): falhas 1696–1777
- **Botmaker HTTP 4xx (mesma causa desde 05:20, continua)**: 09:20–09:49 mais ~45 pedidos do agente em PENDENTE STEFANY ("Botmaker deu HTTP 4xx / 401 / segue"): NRAGEV Val, B1L7Z1 Valmir, CEHIFF Sandra, R75C88 Julio, TD07BT, O999LS, GJK3CA Cristiane, JLZBPN Esequiel, B5FLHT Alvaro, KJ20B4 Edinilson, LEYE4R Rosana, NDNG87 Jurandir, ZIEIOS, SMXTU0, NK48X8, YL8VP8 Marcia, OXXM2N Joao, 4YNQIQ Donizete, YSF5SB Joao, FCLDUI Maria, TJYBGT, PGDI9A Marilene, PVV643, T356HN Cátia, S8CRQW, WJT5I8 Laudicer, JX1333 Ismeraldino, XDACCC Rudinei. Só tela/token do Botmaker resolve; sem Chrome. Nada mudado no código.
- **1718/1719 (7676) REFIN C6 pela API**: "Esta operação já foi enviada com dados diferentes" (mesma idempotency_key de uma digitação anterior) → nuvem mandou aviso neutro ao cliente. Pode já existir proposta desse refin no C6: conferir no New Corban antes de refazer (não achei a conversa no Zap pelo final 7676; deve ser Botmaker). Nada digitado.
- A rota publicada ainda lista também as já vistas (B567 sem publicar) — marcação funciona (conferido `visto:1`). Marcadas todas.
- Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573).

## 16/12 13:20 UTC (10:20) — engenheiro (nuvem, sem Chrome): falhas 1808–1887
- **Botmaker HTTP 4xx/429 (mesma causa desde 05:20, continua)**: 09:55–10:13 mais pedidos do agente em PENDENTE STEFANY (O999LS Maria, KJ20B4 Edinilson, B1L7Z1 Valmir URGENTE, F2MIA8 Suvanei, S8CRQW, OBRBXF Antônio, MW4NAK Cristiano, 4YNQIQ Donizete, TJYBGT Elias, NDNG87 Jurandir, LEYE4R, B5FLHT Alvaro, FCLDUI, JLZBPN Esequiel, 9UM6F3, F60WRS, JSMYOY, YSF5SB Joao, OXXM2N). Correção já no código (B582: 429 com 3 tentativas; agente espera 60 s e repete até 3x — c1ca4f7), **nuvem ainda não publicada**. Sem Chrome. Nada mudado no código.
- **Avisos à Stefany**: vários 400 / "web não saiu → modelo" (Y7JBGZ, 1EYOAE, 9UM6F3, FCLDUI, NRAGEV) — B569 sem publicar.
- **1876/1884 (1822 Botmaker) C6 nº # gravada (R$ 8.521,21) sem link da API** (antes deu 429 no New Corban): nuvem olha por 2 h e manda sozinha; se não sair, link pela tela do C6 (agente/robô).
- **1883 (9610 Nelson) pedido ao robô "digitar na FACTA"**: robô pegou e não respondeu em 22 min → bola voltou ao agente pelo fluxo. Sem Chrome aqui.
- 1872/1877/1879 (1035 segundo banco Quali sem link FACTA): trava certa pela regra. 1866–1881 (9125 sem margem, extrato 07:42): só informativo. 1820/1828/1854 (1737), 1886 (0070), 1887 (9876): encerrados pelo agente, B566 fora do ar.
- Marcadas como vistas todas. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573 + B582).

## 16/12 13:50 UTC (10:50) — engenheiro (nuvem, sem Chrome): falhas 1888–1903
- **Botmaker HTTP 4xx/429 (mesma causa desde 05:20, continua)**: 10:26–10:48 mais pedidos do agente em PENDENTE STEFANY (OXXM2N Joao, F2MIA8 Suvanei, TJYBGT Francisco Elias 2x, ZIEIOS Maria). Correção no código (B582), **nuvem ainda não publicada**. Sem Chrome. Nada mudado no código.
- **Robô do Chrome parado ~20 min em pedidos do agente**: 1896 (1921 Willian, "digitar no D") e 1898 (5055 Elizangela, refin C6 + port). Bola voltou ao agente pelo fluxo. Sem Chrome aqui: conferir a aba do robô.
- 1892/1894 (1921 segundo banco Quali sem link FACTA): trava certa pela regra. 1899/1901 (9125/1221 sem margem): só informativo. 1888 (3783 FACTA 108x→96x): nuvem já refez. 1889/1893 (1737), 1890 (0070): encerrados pelo agente.
- 1900 (6533): cliente pediu cancelamento da FACTA # → **PENDENTE STEFANY** (engenheiro nunca cancela).
- Marcadas como vistas 1888–1903. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573 + B582).

## 16/12 14:21 UTC (11:21) — engenheiro (nuvem, sem Chrome): falhas 1904–1922
- Nuvem já publicada (B581/B582 às 10:54–10:56); nada novo de código nesta rodada.
- **Pedidos do agente em PENDENTE STEFANY** (10 linhas, 10:51–11:20): T356HN Cátia 2x, MW4NAK Cristiano 3x, ZIEIOS Maria, F2MIA8 Suvanei, B1L7Z1 Valmir URGENTE, 8PP24D Elizangela, QC7JP9 Elza. Linha cortada, não diz o motivo; são pedidos do agente à Stefany (não falha técnica nova).
- **1907 (1561) PAGO Quali Banking: aviso de pago NÃO saiu** (Botmaker 401 na conversa) — mesma causa de 1232/1286; só tela/token do Botmaker. Sem Chrome.
- 1919 (9181) flash pela nuvem não lido (http 200, code 0, sem resposta do banco) — mesmo cliente parou em 1915 (mandou e-mail em vez de responder a simulação) → agente.
- 1909 (3341) cliente perguntou "é portabilidade?" → agente. 1914 (3365) link FACTA # não enviado → nuvem manda sozinha (REP_LINK).
- 1916/1918 (1035/3810) segundo banco Quali sem link FACTA: trava certa pela regra. 1906/1910 (1737): encerrado pelo agente.
- Marcadas como vistas 1904–1922.

## 16/12 14:51 UTC (11:51) — engenheiro (nuvem, sem Chrome): falhas 1923–1943
- Nada novo de código publicado nesta rodada (sem Chrome = sem publicar).
- **Pedidos do agente em PENDENTE STEFANY** (9 linhas, 11:22–11:45): T356HN Cátia 3x, MW4NAK Cristiano, 8PP24D Elizangela, NK48X8 Rosa, ZIEIOS Maria, B1L7Z1 Valmir, NL0GXC Maria Izabel. Pedidos à Stefany, não falha técnica.
- **1941 (7880) Qualibank recusou: 76 anos com prazo 96x (máx. 48x; contrato tem que acabar antes dos 81).** f2Prazo(76) já dá 48, mas a digitação na Quali foi em 96x (tabela de 96x da Quali não olha a idade). Caso já foi ao agente (PAROU). **Falta:** na digitação/simulação da Quali, limitar o prazo por f2Prazo(idade) como na FACTA (sem regra nova: é a regra do próprio banco). 1928/1939 do mesmo cliente: oferta só da margem e resposta "Eu estou achando" → agente.
- 1929/1928 (8579/7880) "vão para )": só o registro cortado em 80 letras (worker.js:1180); o aviso inteiro é "vão para a troca". Cosmético.
- **Agente acordado de novo depois de ENCERRAR**: 1737 (1924, 1932: "CLIENTE SEM RESPOSTA"/"NINGUÉM RESPONDEU" às 11:26 e 11:32) e 7252 (1935/1936: "FOLLOW-UP DA MANHÃ" às 11:37 com caso encerrado desde 15/12 18:08). Mesmo padrão de 9IUJ2G/SCS69Q (14/12): o caminho do sem-resposta e do follow-up da manhã não olha a marca de encerrado. Nada a fazer com os clientes (recusaram; 7252 pediu para não receber mais mensagens). **Falta:** fazer semresp/follow-up da manhã respeitar o encerrado do agente.
- 1943 (GEE4UY) encerrado: concorrência, recusou. 1938/1927 (6196) aumento sem assinar / "maior valor fica em quanto" → agente. 1926 (9181) link C6 # não enviado → nuvem manda sozinha (REP_LINK).
- Marcadas como vistas 1923–1943.

## 16/12 15:10 UTC (12:10) — engenheiro (nuvem, sem Chrome): falhas 1944–1947
- **1945/1946 (1737) agente acordado de novo depois de ENCERRAR** ("CLIENTE SEM RESPOSTA HÁ 128 MIN" 11:58, "NINGUÉM RESPONDEU" 12:04): o código do main já barra isso (encDepois no semRespVarre/rede — B566 AG_ENC_AUTO), mas **não está no ar**: a publicação de 10:54 levou só os pedaços da B581/B582 (hunks), e a rota /ag/falhas no ar ainda devolve as já vistas (`visto:1`) = B567 também fora. Ou seja, **B564 + B566 + B567 + B569 + B573 seguem SEM PUBLICAR** (a nota de 11:21 "nuvem já publicada" valia só para B581/B582). Cliente recusou ("agora não é o momento"): nada a mandar.
- 1944 (7451 Botmaker): cliente sem resposta à simulação C6; a nuvem achou proposta C6 # paga no New Corban e não digitou (certo) → agente confere.
- 1947 (NK48X8 Rosa Maria): pedido do agente à Stefany (PENDENTE STEFANY), não falha técnica.
- Sem mudança de código. Marcadas como vistas 1944–1947. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 15:53 UTC (12:53) — engenheiro (nuvem, sem Chrome): falhas 1908–1987
- **A lista voltou com 1908–1947 ainda `visto:0`** (as rodadas de 11:21/11:51/12:10 disseram que marcaram). Marquei 1908–1988 agora: a marca funciona (79 de 80 passaram a `visto:1`), mas a rota no ar ainda devolve as já vistas → B567 continua fora do ar.
- **Agente acordado de novo depois de ENCERRAR** (continua): 1737 (1962 às 12:32 "CLIENTE SEM RESPOSTA HÁ 162 MIN", 1969 às 12:38 "NINGUÉM RESPONDEU"), 0070 (1957, 12:25), 6533 (1965, 12:36 "SEM RESPOSTA HÁ 1068 MIN"). Mesma causa B566 AG_ENC_AUTO: o código do main barra, **falta publicar a nuvem** (B564 + B566 + B567 + B569 + B573). Nada a mandar aos clientes (recusaram / só agradeceram; 6533 cancelamento FACTA segue PENDENTE STEFANY).
- **Pedidos do agente em PENDENTE STEFANY** (12:10–12:52): NK48X8 Rosa, T356HN Cátia, MW4NAK Cristiano, F2FSUY (retorno combinado), NL0GXC Maria Izabel, ZIEIOS Maria (2x). A nuvem já avisou no WhatsApp da Stefany (B551). Não é falha técnica.
- 1982 (3638) AJUSTAR DADOS não feito: consulta de agora sem margem → agente responde pela regra. 1956/1984 (0304) segundo banco Quali sem link FACTA: trava certa. 1978 (1683) extrato antigo (regra 83) → agente pede novo.
- **Quali 96x para 76 anos (1941, 7880)** segue sem correção no código: precisa limitar o prazo da Quali por f2Prazo(idade) na digitação; não mexi (sem Chrome para publicar e testar).

## 16/12 16:24 UTC (13:24) — engenheiro (nuvem, sem Chrome): falhas 1989–2016
- **Pedidos do agente em PENDENTE STEFANY** (12:52–13:05): XG342T Silvia Ines (nova), MW4NAK Cristiano, T356HN Cátia, ZIEIOS Maria/Angela, NL0GXC Maria Izabel. B551 avisou no WhatsApp da Stefany, mas o aviso web não confirmou em 7 min e o modelo deu **400** em XG342T, MW4NAK (2x, duplicado) e T356HN — esses avisos provavelmente NÃO chegaram. Mesma causa B569 (sem publicar).
- **2003 (9528 Botmaker) C6 nº # gravada (R$ 6.272,78) sem link no Zap** → nuvem manda sozinha (REP_LINK, olha por 2 h); se não sair, link pela tela do C6 (agente/robô). Sem Chrome aqui.
- **1998 (1737) agente acordado de novo depois de ENCERRAR** (13:02 "SEM RESPOSTA HÁ 192 MIN"): B566 continua fora do ar. Cliente recusou: nada a mandar.
- Sem mudança de código. Marcadas como vistas 1989–2016. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 16:54 UTC (13:54) — engenheiro (nuvem, sem Chrome): falhas 2017–2028
- **Marcação de vistas da rodada 13:24 não tinha pegado**: 1949–2016 ainda vinham com visto=0. Marquei 1949–2028 de novo e conferi (0 não vistas).
- **Pedidos do agente em PENDENTE STEFANY** (13:27–13:37): T356HN Cátia, ZIEIOS (CPF ***), MW4NAK Cristiano, NL0GXC Maria Izabel (2x), 6KNMOP Irismar (nova), GIMNID Jorge Adriano (novo). B551 avisa a Stefany; o aviso por modelo segue dando 400 (B569 sem publicar).
- **2023/2027 (1737)** agente acordado de novo depois de ENCERRAR: B566 fora do ar. Cliente recusou: nada a mandar.
- **2017 (6196)** segundo banco sem link FACTA: trava certa. **2024 (9BU1W8)** mensagem saiu. **2028 (5573 Botmaker)** cliente perguntou a taxa de juros depois da oferta → com o agente da API.
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 17:25 UTC (14:25) — engenheiro (nuvem, sem Chrome): falhas 2029–2044
- **Pedidos do agente em PENDENTE STEFANY** (13:56–14:14): QC7JP9 Elza Laurinda (nova), 6B0ACN Valter Luiz (novo, 2x), T356HN Cátia (2x), GIMNID Jorge Adriano, F2FSUY Helio, MW4NAK Cristiano. B551 avisou no WhatsApp da Stefany (web ✓ em T356HN e NL0GXC). Não é falha técnica.
- **2038 (1737)** agente acordado de novo depois de ENCERRAR (14:07 "SEM RESPOSTA HÁ 257 MIN"): B566 fora do ar. Cliente recusou: nada a mandar.
- Sem código novo. Marcadas como vistas (80 ids até 2044; conferido visto=1, mas a rota no ar ainda devolve as vistas = B567 fora). Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 17:55 UTC (14:55) — engenheiro (nuvem, sem Chrome): falhas 2045–2070
- **Pedidos do agente em PENDENTE STEFANY** (14:36–14:53): TJYBGT Francisco (2x; aviso web sem confirmação → modelo 200), BLNQV8 Celio, KM2R3K Francisca, T356HN Cátia, 6B0ACN Valter Luiz, MW4NAK Cristiano (URGENTE). B551 avisou no WhatsApp da Stefany. Não é falha técnica.
- **2050/2061 (6533)** e **2053 (1737)** agente acordado de novo depois de ENCERRAR: B566 fora do ar. 6533 = cancelamento FACTA pendente com a Stefany; 1737 recusou. Nada a mandar.
- **2045 (1776), 2065 (2870), 2066 (5615)** Botmaker PAROU depois da oferta ("3", "5000.00", "consigo um valor maior") → com o agente da API.
- **2064 (5353)** flash pela nuvem não lido (http 200, code 0): pontual, mesmo padrão da 1919.
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 18:10 UTC (15:10) — engenheiro (nuvem, sem Chrome): falhas 2071–2092
- **Aviso da Stefany pelo modelo deu 400** (2072, 2074, 2076, 2083, 2087, 2089 — BLNQV8, KM2R3K, T356HN, TJYBGT, 6B0ACN, MW4NAK): o web não confirmou em 7 min e o modelo voltou 400. Não aparece a linha "curto …" → a nova tentativa com 280 (B569) ainda NÃO está no ar. Causa já corrigida no código; **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.
- **PENDENTE STEFANY parados** (2077–2080, 2084, 2090, 2091): 6B0ACN Valter Luiz, MW4NAK Cristiano (URGENTE), 3U7OLS Clenoir. Pedidos do agente para a Stefany; não é falha técnica.
- **2081 (5615)** FACTA cancelou: prazo maior que a extinção do benefício → regra B446 (pedir extrato de empréstimo para saber a data de extinção) — com o agente da API.
- **2085 (8579)** "Mas como faco pra receber" depois da simulação → com o agente da API.
- **2092** documento Quali QUA0003559819: Botmaker não leu a conversa; a nuvem tenta de novo a cada 2 min (aviso).
- Sem código novo.

## 16/12 18:25 UTC (15:25) — engenheiro (nuvem, sem Chrome): falhas 2093–2128
- **Aviso da Stefany pelo modelo deu 400 de novo** (2100/2101 3U7OLS, 2115/2118 6B0ACN): mesma causa da rodada 15:10 — B569 ainda NÃO está no ar. **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.
- **PENDENTE STEFANY parados / pedidos do agente** (2093, 2095–2098, 2102–2105, 2108–2112, 2116–2117, 2119–2122, 2124–2128): T356HN Cátia, ZIEIOS, BPLUCY Valdeci (agente pediu DESCONSIDERAR em 2106), C1N06C Michelle Senna, KM2R3K Francisca, 6B0ACN, XG342T. B551 avisou no WhatsApp da Stefany. Não é falha técnica.
- **2094/2107 (1737), 2113 (BPLUCY), 2114 (GEE4UY)** agente acordado depois de ENCERRAR: B566 fora do ar. Nada a mandar.
- **2099 (8929)** "Oiiiiiiii" depois da simulação e **2123 (5353)** C6 nº # gravada sem link da API (a nuvem olha por 2 h) → com o agente da API.
- Sem código novo.

## 16/12 18:55 UTC (15:55) — engenheiro (nuvem, sem Chrome): falhas 2129–2171
- **2169 MULTICORBAN: aba fixa fechada ou deslogada** (chamado repetido 3x em 12 h; a Ronda parou de abrir para ele). Só existe em tela → precisa reabrir/logar a aba fixa do Multicorban no Chrome do atendimento.
- **Aviso da Stefany pelo modelo deu 400** (2129/2130 T356HN): B569 ainda fora do ar.
- **PENDENTE STEFANY parados / pedidos do agente** (2132–2167 menos os itens abaixo): KM2R3K Francisca, C1N06C Michelle Senna, XVO6RG Mateus (2x + complemento), TJYBGT Francisco Elias, F2FSUY Helio, BPLUCY, XG342T, ZIEIOS. B551 avisou no WhatsApp da Stefany (web ✓ na maioria). Não é falha técnica.
- **2168/2170 (1737)** agente acordado de novo depois de ENCERRAR ("SEM RESPOSTA HÁ 353 MIN" 15:43, "NINGUÉM RESPONDEU" 15:49): B566 fora do ar. Cliente recusou: nada a mandar.
- **2140 (5221)** aceitou FACTA R$ 3.009,12 mas o New Corban diz sem margem; **2145 (8579)** 76 anos, máx 48x, sem oferta (Stefany avisada B588); **2156 (2314)** perguntou a taxa de juros depois da oferta → com o agente da API (Botmaker; sem conector aqui).
- **2131 (0304)** régua fase final: conteúdo padrão não saiu em 3 h → pontual, régua parou certo.
- **2171** documento Quali QUA0003559819: robô falhou → agente chamado (segue da 2092).
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.

## 16/12 19:26 UTC (16:26) — engenheiro (nuvem, sem Chrome): falhas 2172–2190
- **PENDENTE STEFANY / pedidos do agente** (2173, 2176–2182, 2187, 2189, 2190): XVO6RG Mateus (2x), O999LS Maria Cabral (4x, uma URGENTE), F2FSUY Helio, 6KNMOP Irismar, H15IOM Aldereno, ZIEIOS Maria, 6R4NTS Blani Mota. Pedidos do agente para a Stefany; não é falha técnica.
- **2175/2184/2188 (9125)** UM DONO SÓ: não refez o pedido porque o extrato de hoje mostra margem R$ 0 → trava certa; nada a digitar.
- **2174/2185/2186 (7676)** agente pediu SEGUNDO BANCO sem link FACTA sem assinar → trava certa (mesmo caso da 6196).
- **2183 (1737)** agente acordado de novo depois de ENCERRAR: B566 fora do ar. Cliente recusou: nada a mandar.
- **2172 (8929)** C6 gravada sem link da API (a nuvem olha por 2 h) → com o agente da API.
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) e reabrir a aba fixa do Multicorban — precisam do Chrome do atendimento.

## 16/12 19:56 UTC (16:56) — engenheiro (nuvem, sem Chrome): falhas 2191–2205
- **PENDENTE STEFANY / pedidos do agente** (2191–2196, 2199, 2200, 2202, 2203): C1N06C Michelle, BLNQV8 Celio, 6B0ACN Valter, O999LS Maria Cabral, 6R4NTS Blani (2x), XVO6RG Mateus (2x). B551 avisou a Stefany (web ✓ O999LS). Não é falha técnica.
- **2204/2205 (6KNMOP, PVV643)** marca de ENCERRADO: leitura do Botmaker deu 401 → não chamou o agente; a volta seguinte confere de novo. Mesmo 401 por conversa já conhecido (só tela/token do Botmaker).
- **2201 (1737)** agente acordado de novo depois de ENCERRAR: B566 fora do ar. Cliente recusou: nada a mandar.
- **2197 (6548)** "Esse valor entra quando?" depois da oferta → com o agente da API. **2198 (5JR4FX)** enviada ok.
- Marcadas como vistas também 2126–2190 (já tratadas nas rodadas 15:25/15:55/16:26).
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) e reabrir a aba fixa do Multicorban — precisam do Chrome do atendimento.

## 16/12 20:27 UTC (17:27) — engenheiro (nuvem, sem Chrome): falhas 2206–2224
- **PENDENTE STEFANY / pedidos do agente** (2206, 2207, 2209–2216, 2221): 6B0ACN Valter (2x), 6R4NTS Blani, O999LS Maria Cabral (3x + complemento), ZIEIOS Maria Angela (2x), TJYBGT Francisco. B551 avisou a Stefany (O999LS na fila). Não é falha técnica.
- **2223/2224 (O999LS)** aviso web sem confirmação em 7 min → modelo deu 400: B569 ainda fora do ar.
- **2219/2220/2222 (PVV643, 6KNMOP)** marca de ENCERRADO: leitura do Botmaker 401 → não chamou; mesmo 401 já conhecido.
- **2218 (1737)** agente acordado de novo depois de ENCERRAR: B566 fora do ar. Cliente recusou: nada a mandar.
- **2208 (9125)** UM DONO SÓ: margem R$ 0 no extrato de hoje → trava certa.
- **2217 (3835 Mabel)** pedido ao robô (conferir na FACTA) pego mas sem resultado em 22 min → bola voltou ao agente. Só tela (Chrome do atendimento; aba fixa do Multicorban segue fechada desde 2169).
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) e reabrir a aba fixa do Multicorban — precisam do Chrome do atendimento.

## 16/12 21:59 UTC (18:59) — engenheiro (nuvem, sem Chrome): falhas 2323–2379
- **EXTRATO sem leitura do Botmaker** (2323, 2326, 2331, 2346, 2348, 2355, 2356, 2360, 2364, 2366, 2367, 2371, 2373, 2374, 2377 — finais 1776, 3375 e 8595): leitura da conversa deu erro nas 3 tentativas, a cada ~4 min desde 18:23 → a digitação NÃO segue sem conferir o extrato (B549, certo). Mesmo 401 por conversa já conhecido (2347: poll 401 3x às 18:35, depois voltou). Só tela/token do Botmaker; 1776 e 3375 seguem travados até a leitura voltar.
- **PENDENTE STEFANY / B551** (2324, 2325, 2327, 2328, 2330, 2332–2345, 2349–2354, 2357, 2358, 2361–2363, 2368–2370, 2372, 2375, 2376, 2378, 2379): ZIEIOS Maria Angela, 9JZHRT Enir, M9DWA3 Beatriz Helena, BLNQV8, BPLUCY, LWOEOK. Avisos à Stefany; não é falha técnica. LWOEOK 4x às 18:33 já corrigido pela FILA 4b (de7890a). Modelo 400 = B569 fora do ar.
- **2359 (0304)** SEGUNDO BANCO QUALIBANK recusado (sem link da FACTA aberto) → regra certa. **2329 (8595)** aumento sem oferta → agente chamado. **2365 (LWOEOK)** agente encerrou (margem 0) → ok.
- Sem código novo. Segue **FALTA PUBLICAR A NUVEM** (B564 + B566 + B567 + B569 + B573) — precisa do Chrome do atendimento.
- **16/12 19:02–19:58 (falhas 2380–2436, 56 vistas — engenheiro da nuvem, sem Chrome)**: EXTRATO sem leitura do Botmaker (finais 1776 e 3375, a cada ~4 min) e documento Quali QUA0003557094 sem leitura da conversa → Botmaker respondeu **HTTP 401** (mesma causa já conhecida; o B603 em c5899c1 já avisa a Stefany por conversa após 10 min). Só tela/token do Botmaker resolve; nada mudado no código. PENDENTE STEFANY BLNQV8 (Celio) e ZIEIOS (Maria/Angela) já avisados no WhatsApp dela. Ronda "aba do Zap travada" parou sozinha (só tela/F5). Nenhum cliente mexido.
- **16/12 20:30–21:01 (falhas 2468–2514, 47 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: EXTRATO sem leitura (finais 1776, 3375, 2065), documento Quali QUA0003557094 sem leitura, marca de ENCERRADO M9DWA3 sem conferir, e às 20:55 a LISTA do Botmaker de novo 401 (o B607 leu só 12 de 88 conversas). 2065: proposta C6 gravada sem link (a nuvem olha por 2 h). PENDENTE STEFANY (BLNQV8, O999LS, 6BW65Q, WJT5I8, ZIEIOS, TJYBGT) já avisados no WhatsApp dela. 2478 já encerrado. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **16/12 21:02–21:10 (falhas 2515–2527, 13 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: EXTRATO sem leitura (final 1776) e documento Quali QUA0003557094 sem leitura. PENDENTE STEFANY (ZIEIOS Maria Angela, TJYBGT, X0YRBP Adriana) = pedidos do agente, B551 já avisou no WhatsApp dela. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **16/12 21:11–21:30 (falhas 2528–2556, 29 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: EXTRATO sem leitura (final 1776), documento Quali QUA0003557094 sem leitura, LISTA do Botmaker 401 às 21:27 (B607 leu 12 de 87). PENDENTE STEFANY (O999LS Maria, BLNQV8, ZIEIOS Maria Angela, X0YRBP Adriana, KM2R3K Francisca, X5WJOK Eliel, SW37U3 Edimilson, ZBA82N Davi final 0291) = pedidos do agente, B551 já avisou no WhatsApp dela. 2553 (final 3317): simulação não saiu (Botmaker) e a nota dizia "R$ 0,00 em 108x de R$ 0,00" → B610: esse aviso usa o f2SimTx (oferta completa sem valor único). Testes 1714/16 (base 1713/17, só os de horário). FALTA PUBLICAR A NUVEM (sem Chrome). Nenhum cliente mexido (depois das 21h).
- **16/12 21:32–22:01 (falhas 2557–2591, 35 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: documento Quali QUA0003557094 sem leitura (a cada 2 min), EXTRATO sem leitura (final 6242), LISTA do Botmaker 401 às 22:01 (B607 leu 12 de 89). 2586 (final 6242): simulação R$ 61.740,96 em 108x de R$ 1.397,63 calculada mas NÃO saiu (401, não é janela de 24 h) → fica para a manhã/Stefany. PENDENTE STEFANY (ZT7YBK Andrea, SW37U3 Edimilson, O999LS Maria, ZIEIOS Maria/Angela, 5J9FM1 Juareis, X0YRBP, TJYBGT, WJT5I8, 6BW65Q) = pedidos do agente, B551 já avisou no WhatsApp dela. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **16/12 22:03–22:32 (falhas 2592–2613, 22 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: documento Quali QUA0003557094 sem leitura (a cada 2 min) e documento C6 980603223 sem leitura (2593: C6 pede DOC E SELFIE → agente chamado; fica para a manhã/Stefany). PENDENTE STEFANY (Y7JBGZ para as 8h, ZIEIOS, O999LS, SW37U3, MVYK0S Maria Luziara, KF4VCE Raquel, ETK4FS) = pedidos do agente, B551 já avisou no WhatsApp dela. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **17/12 02:0x (falhas 2614–2658, 45 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: documento Quali QUA0003557094 sem leitura (a cada 2 min até 23:02), LISTA do Botmaker 401 às 22:34 (B607 leu 12 de 90, 0 novas). PENDENTE STEFANY (W5WUVO Antonio Luiz, O999LS Maria, ZIEIOS, ETK4FS Andreia, KF4VCE, 3JRR7X, 6BW65Q; PENDENTE M9DWA3 Beatriz final 3187, VSDX6N Deise final 5791) = pedidos do agente; B551 já avisou no WhatsApp dela (web sem confirmação → modelo para a Stefany: 400 e depois curto 200 = chegou). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **17/12 02:3x (falhas 2659–2709, 51 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: documento Quali QUA0003557094 sem leitura (a cada 2 min até 23:32), LISTA do Botmaker 401 às 23:05 (B607 leu 12 de 90, 0 novas), ANUÊNCIA automática sem leitura (2701, 401). PENDENTE STEFANY (SW37U3 Edimilson, KF4VCE Raquel, O999LS Maria, 3JRR7X José, MVYK0S Maria Luziara, ZT7YBK Andrea, ZIEIOS Maria/Angela, TJYBGT Francisco/Elias, W5WUVO Antonio, ETK4FS; 5D64CW Ander para as 8h) = pedidos do agente; B551 já avisou no WhatsApp dela (web sem confirmação → modelo para a Stefany: 400 e depois curto 200 = chegou). 6B0ACN já encerrado (cliente assinou às 18:46). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **17/12 03:05 UTC (falhas 2710–2727, 18 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: LISTA do Botmaker 401 às 23:38 (B607 leu 12 de 90, 0 novas) e leitura 401 3x às 23:53; documento Quali QUA0003557094 sem leitura (a cada 2 min até 23:41). KF4VCE: agente encerrou, pendência para a Stefany (aviso dela saiu pelo modelo, 200 = chegou). PENDENTE STEFANY (ZIEIOS Maria/Angela, 5D64CW Anderson para a manhã, TJYBGT Francisco, MVYK0S Maria Luziara, YGWBEO Antonio Luiz, O999LS Maria, BLNQV8 Celio, 76Q6E8 José Batista) = pedidos do agente; B551 já avisa no WhatsApp dela. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **17/12 03:10 UTC (falhas 2728–2732, 5 vistas — engenheiro da nuvem, sem Chrome)**: PENDENTE STEFANY (SW37U3 Edimilson, KF4VCE Raquel 2x, YGWBEO Antonio Luiz, para as 8h) = pedidos do agente; B551 já avisa no WhatsApp dela. **2731 (6298)** UM DONO SÓ: consulta de agora sem margem → trava certa, nada a digitar; resposta ao cliente fica com o agente da API depois das 8h (nada proativo à noite). Nada mudado no código; nenhum cliente mexido.
- **17/12 03:35 UTC (falhas 2733–2750, 18 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401** na LISTA às 00:11 (B607 leu 12 de 90, 0 novas). PENDENTE STEFANY (ZIEIOS, 6BW65Q, YGWBEO) = pedidos do agente; B551 já avisou no WhatsApp dela (web sem confirmação → modelo 400 → curto 200 = chegou). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (depois das 21h).
- **17/12 04:1x UTC (falhas 2751–2755, 5 vistas — engenheiro da nuvem, sem Chrome)**: (1) **2754/2755 (2434, Célio, C6) REFIN C6 pela API**: o C6 recusou "Esta operação já foi enviada (com dados diferentes)". Causa: a chave do refin puro do C6 (`dins-refc6-`) não tinha dia nem conta → repetiu a chave do refin de 16/12 12:47 (proposta 980610443, REPROVADA). No New Corban não há proposta aberta desse CPF (3 do C6 de 16/12, todas reprovadas/canceladas); nada digitado. A correção já tinha sido feita por outra sessão (B618 chave com a hora do pedido, B619 aviso neutro só 8h–21h, main 60d096d); a minha cópia (ramo claude/confident-heisenberg-tftjvc, 30ab961) NÃO foi para o main. Obs.: teste_f2/teste_f2_hora quebram no S77 (linha 1279) também em 476b099 — conferir. Cliente fica para a Stefany de manhã (C6 já reprovou o refin ontem). A nuvem abriu conversa nova no Zap às 01:06 com o aviso neutro (madrugada). (2) 2751/2752: Botmaker **HTTP 401** de novo (lista B607 12 de 90, extrato 9226 sem leitura) — só tela/token. (3) 2753: PENDENTE STEFANY (Clenoir) = pedido do agente. Nenhum cliente mexido.
- **17/12 05:07 UTC (falhas 2762–2767, 6 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: leitura 401 3x às 01:38 e LISTA 401 às 01:45 (B607 leu 12 de 88, 0 novas). PENDENTE STEFANY (TJYBGT, Y4SCHW) = pedidos do agente; B551 já avisou no WhatsApp dela (200 = chegou). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 02:17–02:36 (falhas 2768–2771, 4 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: a LISTA do Botmaker de novo 401 (B607 leu 12 de 88 conversas, 0 com mensagem nova); o agente pediu PENDENTE STEFANY em Y4SCHW (Botmaker HTTP 4xx) e o B551 já avisou no WhatsApp da Stefany (200). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 06:08 UTC (falhas 2772–2773, 2 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: leitura 401 3x às 02:44 e LISTA 401 às 02:51 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 06:38 UTC (falhas 2774–2775, 2 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2774: mesma causa — Botmaker **HTTP 401** na LISTA às 03:23 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve. (2) 2775 (1239): FC_RETENTA só aviso — alguém já tinha respondido o cliente, a nuvem não reconsultou (comportamento certo). Nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 07:10 UTC (falha 2776, 1 vista — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401** na LISTA às 03:54 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 07:40 UTC (falha 2777, 1 vista — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401** na LISTA às 04:24 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 08:10 UTC (falha 2778, 1 vista — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401** na LISTA às 04:55 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 08:40 UTC (falhas 2779–2780, 2 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: LISTA 401 às 05:27 (B607 leu 12 de 88, 0 novas) e leitura 401 3x às 05:28. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 09:10 UTC (falhas 2781–2782, 2 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: leitura 401 3x às 05:41 e LISTA 401 às 06:00 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (madrugada).
- **17/12 09:32 UTC (falha 2783, 1 vista — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401** na LISTA às 06:31 (B607 leu 12 de 88, 0 novas). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (antes das 8h).
- **17/12 10:03 UTC (falha 2784, 1 vista — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: leitura 401 3x às 06:40. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (antes das 8h).
- **17/12 10:34 UTC (falhas 2785–2786, 2 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401**: LISTA 401 às 07:05 (B607 leu 12 de 87, 0 novas) e leitura 401 3x às 07:30. Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido (antes das 8h).
- **17/12 12:05 UTC (falhas 2842–2863, 22 vistas — engenheiro da nuvem, sem Chrome)**: (1) causa principal continua — Botmaker **HTTP 401**: LISTA 401 às 08:44 (B607 leu 12 de 84, 0 novas), anuência automática de 2672 sem ler a conversa (08:40–08:58), pedidos do agente em PENDENTE STEFANY (ZBA82N, SU8FGA, 9JZHRT, SW37U3, 6KJPN3 "HTTP 4xx"); o B551 já avisou no WhatsApp da Stefany (200). Agora é horário comercial e o 401 continua → só tela/token do Botmaker resolve. (2) 2843/2859/2862 FC_RETENTA (5189, 5184, 9920): só aviso — alguém já respondeu, a nuvem não reconsultou (certo). (3) 2858 Meta LeadSubmitted HTTP 400 "Invalid parameter" (5184, 08:49): provavelmente o WABA do Atendimento 7 (0800 191), que só entrou no CAPI_WABA no B622 (09:00) → conferir se repete depois de publicar o B622. Nada mudado no código; nenhum cliente mexido.
- **17/12 12:10 UTC (falhas 2864–2869, 6 vistas — engenheiro da nuvem, sem Chrome)**: mesma causa — Botmaker **HTTP 401/4xx**: pedidos do agente em PENDENTE STEFANY (QC7JP9 Elza "Botmaker HTTP 4xx", 9UM6F3 Vandir) e 6KJPN3 + QC7JP9 parados 5 min → B551 já avisou no WhatsApp da Stefany. Leitura pela rota /ag/bm volta sem mensagens (401). Só tela/token do Botmaker resolve; nada mudado no código; nenhum cliente mexido.
- **17/12 13:40 UTC (falhas 2899–2905, 7 vistas — engenheiro da nuvem, sem Chrome)**: (1) Botmaker **HTTP 401** continua (LISTA 401 às 10:16, B607 leu 12 de 77, 0 novas) → só tela/token do Botmaker resolve. (2) 2902/2904 FC_RETENTA (3638, 4132): só aviso. (3) 2901 (6196, aumento FACTA "Não consegui") e 2905 (8595, troca sem oferta): agente da nuvem já assumiu e respondeu (notas 10:31 e 10:34). (4) 2899 Meta LeadSubmitted HTTP 400 "Invalid parameter" de novo (1377, Atendimento 6 0800686, 10:08) — **repete com o B622 no ar e em outro WABA**, então a causa não é o WABA do 0800 191; falta ver o detalhe no Gerenciador de Eventos da Meta (tela). (5) 2900 contato do anúncio HTTP 400 (8763): sem conversa aberta; o único contato com final 8763 é antigo (set/26) → provável telefone já cadastrado (duplicado), o B622 diz "criei" mesmo com 400. Nada mudado no código; nenhum cliente mexido.
- **17/12 14:40 UTC (falhas 2912–2921, 10 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2916/2917/2921 contato do anúncio **HTTP 400** (3004, 8476, 6909 — Atendimento 7): NÃO era duplicado (busca pelo telefone vazia); o mesmo cadastro pelo conector deu certo → criei os 3 contatos com o campo Anúncio e deixei nota (6909 já encerrada, sem nota). **B628**: o worker só diz "criei" quando dá certo; com 400 tenta de novo só nome+telefone (nome sem emoji) e põe o anúncio pelo PUT; o log traz o motivo do Zap. (2) 2918/2920 Meta LeadSubmitted **HTTP 400 Invalid parameter** (8476, 3004) continua → B628 passa a registrar subcódigo e mensagem detalhada da Meta. (3) 2915 Botmaker **HTTP 401** na LISTA (B607 leu 12 de 76, 0 novas) → só tela/token. (4) 2912–2914 PENDENTE STEFANY (ZBA82N) e 2919 pedido do agente (QC7JP9 Elza) → B551 já avisou no WhatsApp da Stefany; dependem do Botmaker (401). teste_b628 7/0, teste_b622 7/0, f2_hora igual à base (14 falhas antigas, para no S77). **Falta publicar a nuvem** (sem Chrome).
- **17/12 15:10 UTC (falhas 2922–2931, 10 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2925/2931 contato do anúncio **HTTP 400 "Missing phone"** (7508 Maria Cleses, 6798 Waguinho — Atendimento 7): o B628 mostrou o motivo → **B633**: o POST /v2/contacts manda também `phone` (texto) além de `phones`. Criei os 2 contatos pelo conector (nome+telefone; campo Anúncio vazio, id do anúncio não disponível) e deixei nota. (2) 2922/2928/2929 Meta **400**: o token da CAPI não tem permissão na conta do WhatsApp 1189027640334158 (GET /dataset 403 "#200 no permission") → cai no conjunto fixo, que não é ligado ao WhatsApp → Purchase/Lead recusados. Não é código: falta dar ao usuário do sistema/token acesso a essa conta do WhatsApp (whatsapp_business_management) no Gerenciador de Negócios — Stefany (tela). (3) 2924 Botmaker **HTTP 401** na LISTA (B607 leu 12 de 75, 0 novas) → só tela/token. (4) 2927 (6909 aumento sem oferta) e 2926 (2672 régua anuência) → agente da nuvem já está nas conversas (notas 12:18 e 11:56). (5) 2923 FC_RETENTA e 2930 flash não lida: só aviso. teste_b628 8/0, teste_b622 7/0, f2_hora para no S77 igual à base. **Falta publicar a nuvem** (sem Chrome).
- **17/12 17:45 UTC (falhas 2977–2980, 4 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2977/2979/2980 contato do anúncio **HTTP 400 "Missing phone" continua com o B633 no ar** (nas 2 tentativas, mandando `phone` + `phones`) → o formato do POST /v2/contacts da API pública ainda não está certo; o conector do Zap cria normal com `phones:["55…"]` (12 dígitos). Sem acesso à API do Zap daqui (host bloqueado) para descobrir o campo certo → código NÃO mudado (sem chute). Criei pelo conector: 4318 Suziane (Atend. 6) e 7676 Flavio (Atend. 7), com nota; 2290 sem conversa aberta nem contato → nada a fazer. Atenção: a criação na 4ª tentativa do B641 usa o mesmo corpo e deve falhar igual. FALTA: ver na doc/tela da API do Zap o campo de telefone do POST /v2/contacts. (2) 2978 Botmaker **HTTP 401** na LISTA (B607 leu 12 de 69, 0 novas) → só tela/token do Botmaker.
- **17/12 18:10 UTC (falhas 2981–2986, 6 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2981/2982 criação de contato **HTTP 400 "Missing phone" continua** (anúncio 4526 Lynna; B641 1864 Francisco na 6ª tentativa) → criei os 2 pelo conector (nome + telefone) e deixei nota. A causa no código continua aberta: falta o formato certo do POST /v2/contacts (sem chute). (2) 2983 agente da API → Zap (B613/B640) **"conversa sem departamento"** (5WC1A1 Eliana, mensagem de insistência): a B640 não manda de propósito; não há conversa aberta no Zap com esse nome nem hash completo → nada a fazer. (3) 2984 Botmaker **HTTP 401** na LISTA (B607 leu 12 de 69, 0 novas) → só tela/token. (4) 2985/2986 só aviso (o agente parou os chamados; o pedido segue em andamento). Código não mudado.
- **17/12 18:45 UTC (falhas 2987–3000, 14 vistas — engenheiro da nuvem, sem Chrome)**: (1) 2987/2991/2995 contato do anúncio **HTTP 400 "Missing phone" continua** → criei pelo conector 8303 Luiz Carlos e 1492 Jurema (Atend. 6), com nota; 6726 sem conversa aberta nem contato → nada a fazer. Causa no código segue aberta (formato do POST /v2/contacts; sem chute). (2) 2988/2989/2990 Meta **400 sub 2804132** (3004, 1492) → mesma causa conhecida (conjunto sem conta do WhatsApp ligada; depende da Meta/Zap, tela). (3) 2997 Botmaker **HTTP 401** na LISTA (B607 leu 12 de 69, 0 novas) → só tela/token. (4) 2998–3000 (1771 C6 DOCUMENTOS PENDENTES) e 2992–2994 (régua da port parou) → agente da nuvem já está na conversa (nota 16:06). (5) 2996 (5930 Genevaldo, régua desbloqueio parou) → já PENDENTE STEFANY (ligar e fazer o desbloqueio junto, FACTA 125342320). Código não mudado.
