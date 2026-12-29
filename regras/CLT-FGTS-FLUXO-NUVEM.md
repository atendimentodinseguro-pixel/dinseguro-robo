# CRÉDITO DO TRABALHADOR (CLT) + FGTS NA NUVEM (Stefany 12/12/2026 20:30–21:05)

"Pode implantar para rodar para o cliente na nuvem" (Stefany 12/12 21:05). Código: bloco CLT do `nuvem/worker.js` (`cltTrata`, `cltVolta`, `cltRelogio`), teste `nuvem/teste_clt.mjs`. Regras de cada banco: `regras/CLT-ROTEIROS-BANCOS.md`. API: `regras/NEWCORBAN-API-CONSIGNADO.md`.
Chave `CLT_ON`: sem valor = só números de teste · `1` = todos · `0` = desliga. Estado na tabela D1 `clt`. Contadores `clt_novo`, `clt_consulta`, `clt_sem`, `clt_c6`, `clt_oferta`, `clt_of_fgts`, `clt_fim`.

## Quem entra
- **Botmaker** (é por onde os clientes CLT entram primeiro — Stefany 12/12 22:22): conversa com a tag **`clt_fila_atendimento`** (o bot do Botmaker põe). A nuvem pega na volta de 1 min, mesmo sem mensagem nova. No Botmaker não há etiqueta/card CLT: os encerramentos saem pela intenção `fechar_so`.
- **Zap Responder**: conversa com a etiqueta **`clt_fila_atendimento`** (a antiga "CLT", renomeada em 12/12 22:22; mesmo id).
- Aposentado/pensionista do INSS não passa pela consulta CLT (segue o fluxo INSS).
- Enquanto o cliente está nos passos automáticos do CLT, o fluxo do INSS, o zelador e a rede de segurança (sem resposta) não mexem nele.

## Passo a passo da nuvem
1. **CPF**: sem CPF na mensagem → pede o CPF (só os números). Cliente escreveu outra coisa → agente responde e pede o CPF. CPF não veio em 2 h → a nuvem sai do fluxo (zelador segue).
2. **Consulta**: "Recebi! Já estou consultando…" e simula pela API do New Corban na **Presença** (aceite do termo automático) e na **FACTA com autorização** (pedido no WhatsApp do cliente). Nascimento/nome desconhecidos vão como 01/01/2000 e "NAO INFORMADO" (os bancos aceitam e devolvem os verdadeiros). A **FACTA offline nunca decide** (pode mostrar emprego antigo).
3. **Decisão** (ordem de preferência **C6 → FACTA → Presença**, Stefany 12/12 20:52):
   - algum banco **aprovou** → etiqueta `04 A`, etapa "Simulação enviada" e o **agente** apresenta e digita (produto 13 "Crédito do Trabalhador", convênio 54451; FGTS: produto 7, convênio 100000);
   - **sem margem**, **sem carteira na Dataprev** ou **reprovado na triagem** (C6: 3+ meses de casa e 21 a 60 anos) → mensagem padrão da Stefany (abaixo), etiqueta `04 I`, etapa "Oferta FGTS enviada";
   - **tem margem e passa no C6**, mas FACTA e Presença recusaram → **link de selfie do C6** (30 min). Aprovou → agente. Não aprovou / não fez a selfie → mensagem padrão do FGTS.
   - FACTA pediu autorização e ninguém mostrou a margem ainda → espera até 10 min (pede de novo a cada 2 min) antes do C6.
4. **FGTS**: respondeu FGTS (ou "sim/quero") → imagem do passo a passo (`midia/fgts-autorizacao.jpg`) + texto com os nomes para pesquisar no app: **Facta Financeira** e **CDC Sociedade de Crédito** (Presença). A nuvem consulta o FGTS na FACTA e na Presença a cada 3 min (e na hora quando ele diz que autorizou).
   - Com saldo → `04 A` e agente digita. Sem saldo → mensagem curta, `04 F`, etapa "FGTS sem saldo", encerra. Falta a adesão ao saque-aniversário → avisa 1 vez.
   - ⚠ Caixa: quem aderiu ao saque-aniversário a partir de 01/11/2025 só autoriza banco 90 dias depois da adesão.

## Dataprev fecha à noite (Stefany 12/12 22:55)
- A consulta CLT depende do Dataprev, que só responde até as 22h e volta por volta das 6h. CPF recebido das 22h às 6h: a nuvem avisa que consulta cedo ("Recebi seu CPF! O sistema do governo… fica fechado à noite. Logo cedo eu faço a consulta…") e consulta às 7h30. Chave `CLT_NOITE = 0` desliga.

## Tempos (Stefany 12/12 20:52: "30 minutos")
- Oferta do FGTS sem resposta em 30 min → `04 N`, etapa "FGTS não respondeu", encerra.
- Quis o FGTS e não autorizou em 30 min → 1 cobrança (só das 8h às 21h); mais 30 min → `04 R`, etapa "FGTS não autorizou", encerra.
- Link de selfie do C6: vence em 30 min.

## Mensagem padrão (texto EXATO da Stefany, 12/12 20:52)
> Verificamos a possibilidade de liberação, mas neste momento seu crédito não foi aprovado.
>
> Mas não se preocupe! Vamos manter seu contato em nosso sistema e, assim que houver alguma novidade ou liberação de valores, entraremos em contato com você.
>
> 💰 Oportunidade: Se estiver com saldo disponível, podemos simular o valor do seu FGTS.
>
> Se quiser simular, responda FGTS

## Etiquetas e funil (criados no Zap em 12/12 20:57)
Etiquetas: `CLT` (gatilho) · `04 A - CLT com margem` · `04 I - CLT sem margem` · `04 D - CLT fechou negócio` · `04 F - FGTS sem saldo` · `04 N - FGTS não respondeu` · `04 R - FGTS não autorizou`.
Funil **"Vendas CLT e FGTS"**: Chegou CLT → Consultando CPF → Selfie C6 enviada → Simulação enviada → Link enviado → Assinou - em análise no banco → Oferta FGTS enviada → Aguardando autorização FGTS → Pago · encerramentos: CLT sem margem, FGTS sem saldo, FGTS não respondeu, FGTS não autorizou. Os ids estão no bloco CLT do worker (`CLT_ET*`, `CLT_ST`).

## Fase 2: a nuvem digita sozinha na FACTA (no ar; CLT_DIG = teste desde 12/12 23:45)
- Só quando a oferta é da **FACTA** (CLT ou FGTS). Textos aprovados pela Stefany (12/12 23:35).
- Passos: oferta curta (sem nome de banco) → cliente responde **SIM** → a nuvem pede a conta com o texto da resposta rápida **08** (Stefany 23:34: "Pix não dá, tem que ser igual INSS"; 13/12 00:11: texto da 08; foto ou print → agente lê e digita) → lê banco, agência e conta como no INSS (último dígito = dígito da conta; Caixa sem "corrente" = poupança) → digita (CLT: produto 13, convênio 54451; FGTS: produto 7, convênio 100000) → manda o link → o agente acompanha a assinatura (assinou → 04 D).
- Vai para o agente: oferta de outro banco (C6, Presença); outra resposta à oferta; conta que a nuvem não conseguiu ler; banco que a FACTA não aceita (PagBank, Mercado Pago, iti, XP, Pefisa, Superdigital, Sofisa, Neon, Stone, Votorantim, Next, Digimais, Caixa ag. 3880); valor caiu mais de 2% numa nova simulação; o banco recusou; 30 min sem resposta (só das 8h às 21h).
- **Sem pedir documento** (resposta rápida CLT1): a nuvem só pede a conta antes de digitar (Stefany 13/12 00:02: "Não").
- Chave `CLT_DIG`: vazio = só anota; `teste` = números de teste (**atual**); `1` = todos; `0` = nem anota.
- Consulta das 7h30 (CPF da noite): o resultado só vai ao cliente a partir das 8h (`CLT_8H = 0` desliga).
- Cliente que manda o CPF já de manhã, antes das 8h, e está na conversa (escreveu nos últimos 30 min): o resultado sai na hora (B494). Se o agente já mandou a oferta do FGTS à mão, a nuvem segue da etapa do FGTS, sem repetir a oferta nem mandar o 07 (`B965 = 0` desliga).

## O agente com cliente CLT
- O chamado começa com "CLIENTE CLT (consignado do trabalhador / FGTS — NÃO é INSS)". Não falar de benefício, desbloqueio, anuência nem oferecer INSS.
- Oferta: apresentar (regra 33), pedir a conta do titular (conferir se o banco aceita: lista em CLT-ROTEIROS-BANCOS), simular de novo pelo conector para pegar o `offer_token` e digitar. Presença pede endereço completo, nome da mãe e sexo. Mandar o link. Assinou → etiqueta `04 D - CLT fechou negócio`.
- Na FACTA o telefone fica preso ao primeiro CPF em que foi usado; a FACTA manda 1 pedido de autorização por vez por CPF.

## 22/12 18:08 — Encerramento automático do CLT (Stefany) — B781 (publicado 22/12 18:16 com o "sim" dela)
- CLT é ticket baixo e muito volume: a nuvem faz tudo (consulta, simulação, oferta) sem acionar o agente; agente só em caso específico.
- Sem retorno em 30 min → a nuvem manda o aviso padrão de encerramento (o mesmo do INSS: "vou encerrar o seu atendimento por aqui… a porta continua aberta") e FECHA a conversa:
  - sem crédito CLT (mensagem padrão + oferta do FGTS) e cliente calado 30 min → aviso + fecha (etiqueta 04 N);
  - pediu o CPF e não mandou em 30 min → aviso + fecha (antes: saía do fluxo em 2 h e ficava aberto);
  - quis o FGTS e não autorizou os bancos: cobrança aos 30 min, aviso + fecha aos 60 min (etiqueta R);
  - FGTS sem saldo: mensagem própria e fecha (já era assim).
- Fora das 8h–21h o aviso e o fechamento ficam para as 8h05; com a janela de 24 h vencida, fecha sem aviso.
- Oferta aprovada sem resposta continua com os toques do INSS novo (1 h, manhã seguinte, +2 h encerra com aviso).
- Chave B781 = 0 volta ao antigo. Teste: nuvem/teste_b781.mjs.

## 22/12 18:17 — A NUVEM atende o CLT, não o agente (Stefany) — B782 (publicado 22/12 18:21 com o "sim" dela)
- "Estamos gastando muito atendimento com o pessoal do CLT… é a nuvem que tem que atender." Agente só onde tem venda: oferta aprovada com dúvida/objeção, cliente mandou os dados/foto da conta, proposta digitada.
- Nas etapas sem venda a nuvem responde com texto padrão (limite por etapa; passou disso fica calada e o encerramento do B781 fecha):
  - pediu o CPF e veio outra coisa → "Para eu fazer a sua consulta, preciso só do seu *CPF* (só os números) 🙏 Assim que você mandar, eu já consulto nos bancos." (1x)
  - noite → mensagem padrão da noite (1x) · consultando → "Recebi! Já estou consultando…" ou o link da selfie do C6 (2x, a cada 10 min)
  - sem crédito / oferta do FGTS, outra coisa → "Se quiser que eu simule o seu *FGTS*, é só responder *FGTS* 👍" (1x)
  - autorizando o FGTS no app → passo a passo de novo e depois a cobrança (2x, a cada 10 min)
  - digitando → "Seu contrato já está sendo preparado! Em instantes eu te mando aqui o link para assinar pelo celular 🙏" (2x, a cada 5 min)
  - voltou depois do encerramento sem oferta → sem CPF: pede o CPF; com CPF: reenvia a mensagem padrão com o FGTS (1x em 12 h). CPF novo → consulta nova.
- A conferência de "cliente sem resposta" não chama mais o agente para cliente CLT sem oferta.
- Chave B782 = 0 volta ao antigo. Teste: nuvem/teste_b782.mjs (e teste_clt R2 roda com B782 = 0).

## B784 — INSS sem benefício, mas com carteira assinada (Stefany 22/12 18:23, OK 18:35)
- Cliente que entrou pelo INSS, não tem benefício e a consulta CLT ACHOU emprego (sem margem, margem abaixo da mínima ou reprovado) é cliente CLT: a nuvem manda o "sem crédito CLT + oferta do FGTS", etiqueta 04 I, etapa fgts_of; sem resposta em 30 min → encerramento do B781.
- O 07 (retorno padrão + fecha) fica só para quem NÃO tem carteira assinada (sem vínculo, matrícula não encontrada, fora da Dataprev).
- Chave B784 = 0 volta ao antigo.

## 28/12 10:20 — Prazo dito ao cliente: até 60 minutos (Stefany) — B1141
- Stefany: "O prazo nosso de liberação CLT é 60 minutos […] é um produto muito rápido, CLT, FGTS, a aprovação é muito rápida mesmo."
- O pedido de dados da nuvem (2ª mensagem do modelo da oferta) terminava com "em até 24 horas"; passa a terminar com **"✅ O valor será creditado em sua conta em até 60 minutos!"**. Chave `B1141 = 0` volta ao texto antigo.
- O agente responde "quando cai?" no CLT e no FGTS com até 60 minutos depois de assinar, nunca 24 horas, e não defende o prazo antigo. Regra em `RESPOSTA-RAPIDA-AGENTE.md`, bloco "CLIENTE CLT".
- Conferido em 28/12 no código da nuvem: esse era o único texto com prazo no fluxo CLT/FGTS. Oferta, link, toques, selfie do C6 e passo a passo do FGTS não falam de prazo. Nenhuma resposta rápida do Zap fala em 24 horas.

- ⛔ **CLT NO C6 E LOGIN DA PRESENÇA: JÁ PEDIDO, NÃO REPETIR** [B1219] (Stefany 29/12 10:48: "já foi pedido, agora tem que ir aguardando, não adianta ficar repetindo… tá aguardando o gerente comercial liberar o produto"): não escreva `STEFANY: PENDENTE` nem `ENGENHEIRO:` por liberação do CLT no C6, "Corban não autorizado", erro 404 do CLT ou login da Presença bloqueado. Ao cliente: o produto está em liberação e você avisa assim que abrir; não prometa data.
