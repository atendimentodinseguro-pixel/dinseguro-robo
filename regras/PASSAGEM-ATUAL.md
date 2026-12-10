# PASSAGEM DE ATENDIMENTO — CLAUDE 1 → CONTA 2 (09/12/2026, 21:10)

Leia este arquivo inteiro antes de agir. Ele cobre tudo o que mudou de segunda 07/12 até quarta 09/12, enquanto o projeto esteve com o Claude 1.
Sem nome, telefone, CPF nem número de proposta de cliente: este repositório é aberto. Os clientes em aberto vão no texto que a Stefany cola no chat.

**Passagem semanal (Stefany 09/12 21:03):** toda semana as duas contas se revezam por causa do limite de tokens. Quem entrega reescreve ESTE arquivo (`regras/PASSAGEM-ATUAL.md`), faz commit + push e dá à Stefany o texto de abertura do chat novo. O histórico fica no git.

## 1. Onde está tudo
- Repositório `atendimentodinseguro-pixel/dinseguro-robo`, branch `main`. Detalhe de cada mudança: `git log --since=2026-12-07` (mais de 200 commits, um por mudança, com a hora e a frase da Stefany).
- `regras/LEIA.md`: regra de salvar (toda regra nova vai para `regras/` na hora). `regras/RESPOSTA-RAPIDA-AGENTE.md` e `regras/REGRAS-ESSENCIAIS-AGENTE.md`: o que o agente lê primeiro. `regras/REGRAS-POR-SITUACAO-*.md`: regras completas. `regras/PORTABILIDADE-REGRAS-BANCOS.md`: portabilidade por banco.
- `nuvem/worker.js`: a nuvem (Cloudflare, worker `dinseguro-zap`). `nuvem/agente-zap-so-conectores.md`: instrução do agente que a nuvem chama. `nuvem/agente-engenheiro.md`: agente que olha as falhas.
- `dinseguro-core.js`: o robô do Chrome. `dinseguro.user.js`: o carregador do Tampermonkey (traz embutido o módulo do WhatsApp Web). `dinseguro-wa.js`: cópia do módulo do WhatsApp Web (o WhatsApp bloqueia código baixado; vale SEMPRE a cópia embutida no carregador).
- Repositório fechado `atendimentodinseguro-pixel/dinseguro-docs`: comissões, relatórios e o que não é regra pública.

## 2. Versões no ar na hora da passagem
- Nuvem: commit `55114ad`, publicada 09/12 às 20:49. Batendo normal, sem falha nova.
- Robô: `16.95` no GitHub; as abas estavam na `16.94` às 20:55 (pegam a nova sozinhas em cerca de 10 min; conferir `localStorage.dins_versao` em cada aba).
- Carregador `3.55` com WhatsApp Web `1.15` (atualizado no Tampermonkey pela Stefany em 10/12 ~12:38; `localStorage.dins_wa_modulo` = "embutido 1.15"). Visto com caso real 10/12 12:41: aviso de teste do robô para a Stefany saiu em 11 s com a aba do WhatsApp escondida (registro "direto: ok"), sem abrir conversa na tela. Ainda não visto: aviso vindo da nuvem (mesma fila) e aviso para cliente pelo envio direto.
- Testes da nuvem: `cd nuvem && node --no-warnings teste_f2.mjs` → **920 certos · 18 errados**. Os 18 são antigos (S21, S27, S30, S31, S45, S48 e "simulação igual à do robô") e já falhavam antes de 07/12; mudança nova não pode aumentar esse número.

## 3. Como publicar
**Nuvem** (não existe publicação automática):
1. Commit + push. Guardar o hash e o SHA-256 do `nuvem/worker.js`.
2. Na aba da Cloudflare, abrir o editor do worker `dinseguro-zap` (produção) e esperar carregar.
3. Buscar o arquivo do commit no raw do GitHub por JavaScript na própria aba, conferir o SHA-256, copiar para a área de transferência, clicar dentro do editor, Ctrl+A, esperar 2 s, Ctrl+V, esperar 20 s, Ctrl+End.
4. CONFERIR que a última linha é `(linhas do arquivo) + 1`. Colagem dobrada mostra o dobro e erros "Cannot redeclare": nunca implantar assim, colar de novo. Os cerca de 107 avisos de TypeScript são normais.
5. Clicar em Implantar. Conferir em `/deployments` e `/content/v2`: diferença de tamanho de 251 caracteres é normal, o marcador novo tem que estar lá e `const TESTE = ` tem que aparecer 1 vez só.
6. Depois de 70 s, conferir `batida_viva` e a tabela `falhas` no D1.

**Robô:** commit + push; as abas carregam sozinhas. Mudança no CARREGADOR (inclui o WhatsApp Web) só entra quando o Tampermonkey atualiza: abrir numa aba o raw do `dinseguro.user.js` do commit, o Tampermonkey abre a aba "Atualização de Userscript" e a **Stefany clica em Atualizar** (o Claude não consegue clicar nessa tela). Depois recarregar a aba do WhatsApp Web.

## 4. Regras de segurança e de trabalho (valem sempre)
- Responder à Stefany sempre em português. Ela interrompe quando fica sem resposta: responder no chat primeiro e seguir trabalhando ("me fala aqui e segue"). "Resolva tudo" = resolver a causa no sistema, não o caso à mão.
- Nunca digitar nem mostrar senha, token ou chave. Nunca mostrar nem escrever o caminho secreto do worker. Login só clicando em Entrar com os dados salvos (o Claude clica, não pede a ela).
- Nunca cancelar proposta assinada. **No chat com a Stefany o CPF vai INTEIRO, sem máscara** (Stefany 10/12 12:40: "pode escrever cpf inteiro no chat, nunca pedi isso" — a máscara atrapalhou quando ela pediu o CPF de um cliente). CPF de cliente nunca em comando de shell nem em arquivo do repositório (teste usa o CPF de teste que já está em `teste_f2.mjs`).
- Repositório aberto: sem nome, telefone, conta, CPF de cliente nem % de comissão.
- Abas fixas do Botmaker: não navegar, não fechar, não abrir aba nova do Botmaker. **Exceção: o Chrome fechou ou as abas sumiram** → reabrir na hora as abas da regra 89 (B349), incluindo AS TRÊS do Botmaker — [ATENDIMENTO], [FOLLOW-UP] e [VIGIA] (a [VIGIA] abre como na B038: `robots.txt` → `sessionStorage dins_papel = vigia` → `#/chats`) — e conferir aba por aba contra a lista antes de dizer que abriu. Em 09/12 e 10/12 a conta 2 abriu só duas do Botmaker e a Stefany teve de cobrar a terceira ("não pode ter esses erros de coisas já padronizadas"). Daycoval: nunca navegar por URL nem dar F5 durante digitação; se cair no login, clicar em ENTRAR.
- Mensagem proativa só das 8h às 21h; depois das 21h responde normalmente quem está conversando. Mensagem a cliente fora do padrão pede o OK dela.
- Regra 33 nas mensagens ao cliente (2 frases curtas, 1 pergunta, sem palavras técnicas, sem nome de banco na simulação). Cartão (RMC/RCC) nunca é oferecido. Portabilidade: só simular; digitar só com ordem dela. Refin sempre 108x.
- Flash do Multicorban é pago: não ampliar o uso.
- Toda mudança tem chave de desligar (variável `= 0`) e teste novo em `teste_f2.mjs`. Testar antes de dar como feito e dizer o que NÃO foi visto com cliente real.

## 5. Troca da conta do agente da nuvem (o agente gasta tokens da conta escolhida)
- No cofre da Cloudflare: `AG_URL`/`AG_TOKEN` = tarefa do agente na **conta 2**; `AG_URL_1`/`AG_TOKEN_1` = tarefa na conta do **Claude 1**.
- Variável **`AG_CONTA`**: `1` chama primeiro a conta 1, `2` chama primeiro a conta 2. A outra só entra se a escolhida der erro.
- Na passagem estava em **1**. Para a conta 2 assumir: Cloudflare → worker `dinseguro-zap` → Configurações → Variáveis → `AG_CONTA = 2` → implantar. Conferir pela rota `ag_teste` (GET): tem que responder `conta: 2` e `primeira: 2`.
- Conferir também que a tarefa "Agente da nuvem" da conta 2 está ligada e lê `nuvem/agente-zap-so-conectores.md` deste repositório.

## 6. O que mudou de 07/12 a 09/12
**Agente e economia (07/12)**
- Fase final não chama o agente sem necessidade; rede de segurança não chama quando ninguém espera; agente não é chamado para "ok/obrigado" nem para o que já foi respondido. `AG_MAXN = 25`.
- Agente abre foto e PDF do cliente pela rota `/ag/arquivo`. Status real = descrição do status + observações do banco, vale o retorno mais novo.
- Evolução da proposta em todos os bancos a cada 5 min (`f2Evolucao`): anuência, desbloqueio, documento, aprovado, conta devolvida.
- Depois das 21h o agente simula e digita FACTA pelo New Corban. "Outro agente atendendo" vale só 10 min.

**Fase final, follow-up e zelador (07 a 09/12)**
- Desbloqueio e anuência saem pela API (mensagem padrão + vídeo), com régua de cobrança (`rffRoda`): desbloqueio 30 min, 90 min e manhã seguinte; anuência 30, 90, 210 min e manhã seguinte.
- Anuência com janela fechada no Zap e no Botmaker vai pelo WhatsApp Web, 1 por dia, até 3 dias. **Desde 09/12 a nuvem lê a proposta na hora antes de mandar** (`ANU_WA_CONF`).
- Zelador (`zelUm`): follow-up e fechamento das conversas do Zap pela própria nuvem, em fila (Cloudflare Queues, plano Workers Paid). 01 D nunca é fechado nem cobrado de assinatura. Toque do link na manhã seguinte com o link. Aprovado aguardando os 90 dias fecha sozinho com 2 h sem atividade. Tarefa atrasada sai até as 17h (antifrágil).
- 01 D automático na assinatura; link de proposta assinada nunca mais sai; 01 J / 01 k no pago.
- Promessa não cumprida (30 min) chama o agente; na 2ª vez avisa a Stefany.

**Margem, extrato e conta (08 e 09/12)**
- Extrato de empréstimo em PDF vale mais que a consulta (a nuvem lê o PDF). Extrato com mais de 5 dias não vale. Banco respondeu sem margem → pede o extrato; reprovação sem citar margem segue a sequência de bancos.
- Vale a MENOR margem entre FullConsig e Multicorban. Flash com margem abaixo de R$ 25 = sem margem.
- Conta corrente completa do sistema vence a conta que o cliente mandou. Sem conta em fonte nenhuma → Caixa aleatória. Conta errada em proposta assinada não refaz: nota interna e a Stefany ajusta.
- CEP nunca para a digitação (outro CEP → pede ao cliente → 5 min → padrão do DDD). Ajuste de dado pedido pelo cliente redigita sozinho.
- Régua de bancos em tabela única no `kv` (rota `regua`), lida por nuvem, robô e agente.

**Portabilidade (07 e 08/12)**
- C6 bloqueia a Cloudflare; portabilidade + refin do C6 roda pelo robô no Autorizador (`dinsC6PortPedir`), com cadastro manual de cliente novo. Daycoval pelo robô (`dinsDcPortPedir`). Régua da portabilidade (Dia 0 a 5) na nuvem. Regras por banco em `regras/PORTABILIDADE-REGRAS-BANCOS.md`.

**Um dono só e Botmaker (09/12)**
- A nuvem fala com o cliente; o robô só faz tela. Pedido do agente é refeito pela nuvem. Simulação que não fecha não volta para o robô: tenta o banco substituto ou chama o agente com o valor pedido.
- O Botmaker sai de uso em cerca de 25 dias: não investir nele além do necessário.

**Quarta 09/12 à noite (última sessão)**
- Cliente que volta com proposta assinada e ativa no Daycoval não recebe simulação nova; o agente avalia (`F2_DCYATIVA`). O robô manda à nuvem a lista de propostas assinadas do Daycoval e lê o portal em 3 ritmos: 5 dias a cada 10 min, 30 dias por hora, 90 dias 1 vez ao dia (em janelas de 30 dias, limite do portal).
- Pedido nascido no Botmaker acompanha o cliente quando ele passa a falar no Zap (`F2_SEGUECONV`, `BM_ZAPVIVO`).
- Pergunta do bot com "sem margem" não é desfecho; desfecho já dado chama o agente em vez de calar (`F1_DESF_AG`).
- Aviso de aprovado com data também para proposta nascida na nuvem (`AC_NUVEM_AP`, `AC_APROV_TODOS`); texto do banco vai na chamada do agente (`NC_OBS_AG`). Data = DDB + 91 dias, pulando fim de semana e feriado nacional.
- A nuvem lê todas as conversas com agente a cada volta, com freio só de tempo (`AG_LOTE`). Registro guarda 200 linhas. Pedido achado pelo telefone com 12 ou 13 dígitos (`F2_FONE9`).
- Zelador não fecha quem tem janela aberta pelo aviso do Zap (`ZEL_ZJ`) nem quem tem pedido parado com agente, robô ou digitação (`ZEL_PEDIDO`); quem informou CPF não recebe "não informou CPF".
- Sem margem não etiqueta nem fecha quem tem proposta ativa no Daycoval (`F2_DESF_ATIVA`, `ZEL_SEMATIVA`).
- Boas-vindas repetida não conta como promessa (`ZEL_PROM_ACOLHE`). Robô 16.94: simulação e pedido de CPF da nuvem contam como resposta (antes o robô "assumia" 15 min depois e mandava outra boas-vindas a todo cliente calado do Zap).
- Régua da fase final encerra sem alarme quando é benefício novo com aprovado enviado, quando o conteúdo foi pelo WhatsApp Web ou quando o cliente já foi acompanhado na outra conversa (`RFF_QUIETO`). "Benefício bloqueado durante o processo de concessão" = benefício novo, não pedido de desbloqueio.
- Robô 16.95: pedido que a nuvem simulou em valor menor que o máximo é digitado nesse valor (antes ia no máximo da margem). A nuvem manda o prazo da simulação.
- WhatsApp Web 1.14: contato salvo que aparece só pelo nome é aberto; a conferência do envio vale pelo último balão novo. Antes o robô mandava e registrava "não saiu".
- **WhatsApp Web 1.15 (10/12): o AVISO sai pelo envio direto do WhatsApp Web, sem a tela.** Causa achada: a aba do WhatsApp fica atrás das outras e, escondida, a tela não desenha (resultado da busca com texto vazio, clique não abre a conversa) e o Chrome freia as esperas (1 por minuto) → "número não apareceu na busca" ou aviso com 9 min de atraso; aí a nuvem mandava o modelo pago (e às vezes chegavam os dois). Testado com a aba escondida: saiu em menos de 1 s. Chave de desligar: `dinsWaDireto(0)` no console da aba do WhatsApp. Teste: `node tools/teste_wa_115.mjs`. A varredura (não-aviso) continua pela tela e **só funciona com a aba do WhatsApp na frente**.
- **Robô 16.99 (10/12 13:05): toque do link no Botmaker não morre mais calado.** A reserva do toque (10.62) era gravada antes do envio; quando a 1ª tentativa não enviava (adiada pela 10.27, reserva entre abas, erro da API engolido, tela ocupada), a tentativa seguinte achava a própria reserva e fechava o toque como "já foi mandado por outra aba". Agora: reserva encontrada → espera 3 min e tenta de novo; tentativa que não envia solta a reserva; erro da API fica escrito no toque, tenta 3x e fica vermelho; envio barrado pelo porteiro 14.80 não é mais registrado como "enviado". Chave: GM `fu1699_off` = 1. Teste: `node tools/teste_robo_1699.mjs dinseguro-core.js` (roda a função real; no robô 16.98 reproduz o erro).
- **Robô 17.00 (10/12 13:15):** o quadro não marca "Follow-up ATRASADO" em conversa do Botmaker que é da nuvem (lista `bmNuvem`); mostra "conversa da NUVEM — o follow-up é dela". Chave: GM `fu1700_off` = 1.
- **10/12 15:10 — robô 17.06 + nuvem: o robô CONFERE o que o banco disse do documento.** Visto às 15:00: o New Corban mostrava `ANDAMENTO` para a proposta do Quali que o banco tinha recusado por "baixa qualidade de imagem" → a conferência pelo New Corban encerrou a pendência calada. Agora, 15 min depois de anexar (`DOC_VER_MIN`), a nuvem manda uma ordem de só conferir (`ver: 1`, id `void` em `doc_pend`); o robô abre o contrato, não anexa nada e devolve o status. Recusou (ou campo vazio) → 1 aviso à Stefany + agente chamado para pedir foto nova (`rb: 5`, `rec: 1`); banco ainda analisando → confere de novo em 15 min (até 3); satisfeito → encerra calado; robô não respondeu em 10 min → vale o New Corban como antes. Chave `DOC_VER = 0`. Também: a aba do Quali espera 6 min antes de se recarregar em versão nova (às 14:31 recarregou na hora, pegou a 17.04 guardada pelo GitHub e ficou nela). **Não visto com caso real:** a ordem de conferir nascendo sozinha 15 min depois de um anexo.
- **10/12 14:35 — pendências abertas desta rodada:** (1) a Stefany ainda não respondeu se o toque do link pode sair pelo WhatsApp Web para quem está com a janela de 24 h fechada (5 clientes em 10/12; texto proposto: "Oi, <nome>! 😊 Aqui é da *Dinseguro*. A sua proposta de *R$ X* continua pronta, só falta você confirmar pelo celular. É rapidinho 👇 <link>") — sem o sim dela NÃO implementar; (2) no Quali há 2 propostas antigas assinadas paradas em "Documentos não encontrados" (uma assinada em 23/11, outra em 08/12): ninguém pediu o anexo, então nada disparou — falta uma varredura; a Stefany foi avisada e não mexi; (3) ensinar o robô a TROCAR documento já anexado quando o banco recusou e o arquivo é novo (menu ⋮ do campo tem Selecionar / Limpar / Baixar); (4) C6 Autorizador e Daycoval: anexar pelo robô, um de cada vez, com proposta real; (5) frase do diário do robô diz "documento ANEXADO" também quando ele só achou que já estava — arrumar na próxima versão do robô; (6) ficou um ramo de ensaio `ensaio-1703` no GitHub (mesmo código do main daquela hora; a exclusão pelo proxy falhou 2 vezes) — pode apagar; (7) conferências agendadas: 10/12 14:58 (17.05 nas abas, Quali recarregando sozinho, item do Clenoir) e 11/12 08:25 (1º giro das 8h do toque pelo pedido).
- **10/12 14:45 — 1º caso real de ponta a ponta no Quali (14:22) e o que ele ensinou (regra B485, robô 17.05):** o agente pediu, a nuvem achou o arquivo, a ordem chegou à aba do Quali em segundos e o robô respondeu em 1 min ("já estava, não troquei") — a cadeia funciona. Mas o banco tinha RECUSADO o documento anexado às 13:41 (baixa resolução: folha A4 escaneada com a carteira pequena) e o cliente reenviou o MESMO arquivo. Corrigido: robô 17.05 devolve o status do banco; nuvem guarda a impressão digital dos arquivos por proposta (kv `doch:<nº>`), reconhece arquivo repetido (`rep`), marca `rb: 5` quando o banco recusou o que está lá, avisa a Stefany e chama o agente para pedir foto nova. **Ainda NÃO feito:** o robô trocar documento já anexado por um novo (hoje vai aviso à Stefany para trocar na tela) e anexar em campo vazio com caso real nascido do agente. Robô 17.04: a aba do Quali se recarrega sozinha em versão nova e confere o nº do contrato indo ao painel Proposta.
- **10/12 14:40 — DOCUMENTO NO QUALI: etapa 2 FEITA para o Quali (regra B484, robô 17.03 + nuvem).** Caminho: agente pede `ROBO: anexar … QUA…` → nuvem `docAviso` acha o arquivo do cliente (`docArqs`) e marca `rb: 1` em `doc_pend` → `/fila` devolve `doc` → aba do Zap põe em GM `doc_fila` → aba do Quali (`qualiDoc`) anexa → GM `doc_res` → aba do Zap manda a `/doc_res` → `rb: 2` (anexou) ou `rb: 3` (não deu: aviso). Arquivo servido por `/doc_arq` só para ordem viva. Contadores: `doc_robo_ok`, `doc_robo_erro`. **Ainda NÃO visto com caso real de ponta a ponta** (ordem nascida do agente → robô anexando): só o ensaio na tela real e a anexação à mão das 13:41. **Falta:** C6 Autorizador e Daycoval (cada um com proposta real). Achado no Quali em 10/12: 2 propostas antigas ASSINADAS paradas em "Documentos não encontrados" (uma de 23/11 e uma de 08/12) — ninguém pediu o anexo, então nada disparou; falta uma varredura que ache essas sozinha.
- **10/12 14:20 — toque da manhã pelo PEDIDO (regra B482, nuvem `linkManha`):** a Stefany viu gente sem o toque da manhã. Causa medida: o zelador só olha conversa ABERTA do Zap (6 de 13 pedidos com link de ontem estavam com a conversa fechada) e ninguém mandava nas conversas do Botmaker que são da nuvem. Agora a nuvem manda pelo pedido (Zap ou Botmaker, janela aberta, 8h–17h; véspera 18h–21h). 1º giro real (14:00–14:06): de 12 pedidos olhados, 2 já tinham o toque do zelador, 5 com a janela fechada e 5 "hoje não" — ninguém recebeu por aqui hoje porque às 14h as janelas já tinham fechado; o ganho é a partir das 8h de amanhã, quando o toque sai com a janela ainda aberta. Corrigido às 14:10: a última mensagem do cliente passa a vir também da vigia da janela (`zj.tCli`) e do pedido (`cliT`), porque o Zap só devolve as 10 últimas mensagens. Janela fechada não recebe nada: falta a Stefany decidir se manda pelo WhatsApp Web (texto novo precisa do OK dela). Chave `LINK_MANHA = 0`. Contadores no D1 `cnt`: `lkm_toque`, `lkm_janela`. Marcas no pedido (f2): `tqM` (hora do toque; -1 proposta andou, -4 janela fechada, -5 falhou 3x), `tqMv` (por onde/por quê), `tqMd` (dia em que não era para mandar), `tqMo` (última olhada).
- **Mapa do follow-up de quem recebeu link e não assinou (conferido em 10/12):** ZAP → a nuvem faz (zelador: toque do link na manhã seguinte; sem o link na nuvem, chama o agente). BOTMAKER → só o robô: lembrete 40 min depois do link e /132 2 h depois (13.06/13.86); **desde o robô 17.02 (10/12, regra B480, Stefany "sim") existe o toque da manhã seguinte no Botmaker**, com o mesmo texto do Zap e sem o valor; link de ontem em régua antiga ganha o toque no dia. Teste: `node tools/teste_robo_1702.mjs dinseguro-core.js`. Pedido `repassado` na nuvem = o Chrome fez a proposta e a nuvem não mexe mais.
- **ANEXAR DOCUMENTO NO BANCO NÃO TEM DONO (achado 10/12 13:20, caso Quali QUA0003489635):** o agente da nuvem não tem tela; ele pede "ROBO: anexar no Quali/C6/Daycoval", o robô não sabe anexar e devolve como "chamado da Ronda" para o mesmo agente sem tela (e pula o 2º pedido como "já pedido nas últimas 24 h"). Combinado com a Stefany: (1) a nuvem avisa a Stefany no WhatsApp quando houver pedido de anexar e repete até o banco sair de documento pendente, e o agente não promete "vou colocar agora"; (2) ensinar o robô a anexar sozinho (Quali, depois C6 e Daycoval). **Etapa 1 feita em 10/12 (regra B481, chave `DOC_AVISO`, kv D1 `doc_pend`, testes "DOC" no `teste_f2.mjs`); etapa 2 (robô anexar sozinho) NÃO começada.**
- Nuvem 10/12: o aviso "a aba ROBO do Botmaker está fechada" saía de hora em hora com tudo funcionando — a nuvem cobrava o papel `tudo`, que não existe no padrão (ATENDIMENTO + FOLLOW-UP + VIGIA). Agora só cobra ATENDIMENTO e FOLLOW-UP (a ROBO substitui as duas).

## 7. Em aberto (sistema)
1. Nada do que foi publicado em 09/12 depois das 20h foi visto com cliente real: só passou nos testes. Acompanhar o primeiro cliente em cada trava e conferir o registro (`log:zel`, `log:f2`).
2. Conferir que todas as abas pegaram o robô 16.95. Ele não tem teste automático.
3. WhatsApp Web 1.14: conferir o primeiro envio (a tabela `lt` só registra o que o robô marcou como não enviado).
4. Aviso para a Stefany chega dentro do modelo de "Parabéns" do Atendimento 4. Ela vai criar na Meta um modelo só de aviso; quando disser o nome, trocar `template_name` em `avisaNtfy` e publicar.
5. A nota da nuvem pela API do Zap responde 401; as notas saem pela fila do robô do Chrome e chegam com atraso.
6. Régua da fase final: dois casos antigos de "não saiu em 3 h" (07 e 08/12) não foram conferidos.
7. Plano dos 1.000 atendimentos: painel de saúde feito como foto (fica na conta do Claude 1, a conta 2 não vê); ficha única do cliente e "tirar do Chrome o que já tem API" não começaram.
8. Intenção `fechar_sem_margem` do Botmaker: falta permissão para editar.
9. Limpar do histórico público o que entrou com dado de cliente (a Stefany disse que não precisa reescrever o histórico).
- **10/12 15:00 — C6 NA SIMULAÇÃO DE PORTABILIDADE DA NUVEM (conta 2, Stefany 14:31 "sim").** O banco liberou a portabilidade no login do New Corban (14:25). Feito: (1) no New Corban, cadastradas as tabelas do C6 — portabilidade 230092 (Esp) e 230048 (Normal) no produto 10; refin da port 240250 (Esp) e 240178 (Normal) no produto 9. Flex não (B106). (2) `nuvem/port.js`: C6 como 3º banco (`portC6`), duas pernas e duas comissões, nunca Flex, chave `PORT_C6 = 0`. (3) `dinseguro-docs`: `gera_com_nuvem.py` passou a incluir o C6 (refin + seção `port`). **No ar desde 10/12 15:06** (publicado dentro do `main` `e3b82b0`; a Stefany deu o sim às 15:33) e o `com_port.json` com o C6 entrou na nuvem às 15:37 (99 tabelas). Teste pela nuvem às 15:38: o caminho até o C6 funciona; o banco recusou o cliente de teste (proposta aberta no C6). Digitação de teste no C6 NÃO foi feita (oferta vencida e o banco recusa simulação nova). Detalhes em `regras/PORTABILIDADE-REGRAS-BANCOS.md`, seção 5. Atenção: o cliente de teste tem port + refin de 08/12 abertas no C6 e por isso o banco recusa simulação nova dele. Ponto de atenção antigo, não mexido: o `worker.js` (repositório aberto) tem percentuais de comissão do C6 escritos no código (`C6W_COM_PORT` / `C6W_COM_REFIN`, de 07/12), usados pela simulação do Autorizador.

- **10/12 16:20 — pessoas de ontem sem chamado da manhã e sem tratativa (regra B486, nuvem, zelador):** causas medidas:
  sessões do agente das 08:03, 08:32 e 08:33 (5 clientes cada) nunca deram sinal e a rede de segurança não rechama chamado
  proativo; pedido "repassado" ao robô sem dono no Zap; nota "link pronto, ainda não enviado" de noite sem envio de manhã;
  promessa terminada em "tá?". Correção: `S.pc` no zelador (2ª chamada em 20 min, aviso à Stefany em mais 20), `ZEL_LPRONTO`,
  `ZEL_SEMRESP` (cliente falou por último há 30 min, qualquer estado do pedido), `ZEL_PROM_TA`, `ZEL_PROM_J`. Chaves:
  `ZEL_AGMUDO`, `ZEL_LPRONTO`, `ZEL_SEMRESP`, `ZEL_PROM_TA`, `ZEL_PROM_J` (= 0 desliga). Contadores `zel_agmudo`,
  `zel_agmudo_av`, `zel_lpronto`, `zel_semresp`, `zel_semresp_av`. O chamado leva só 400 letras do motivo: o que importa vai
  na frente. **Não visto com cliente real até a publicação.** Fora: Botmaker; toque do link pela proposta do New Corban sem
  depender do agente; por que as sessões das 08:0x morreram (não apurado).

- **10/12 16:25 — regra B487 (nuvem, zelador):** `ncLinkAberto` (proposta única aguardando assinatura no New Corban), `ZEL_PAG`
  (lê páginas quando a 1ª só tem nota), `ZEL_D01CONF` (01 D conferida no banco, 1 vez por dia: tira a etiqueta e volta o card),
  `ZEL_LINKNC` (toque do link pela proposta quando o pedido não tem link). Caso que mostrou: final 0825 (C6, R$ 24,9 mil,
  01 D posta pelo robô sem assinatura + 10 notas repetidas). Pendente no ROBÔ: por que pôs a 01 D e por que repete as notas.
  Pendente: final 8099 (Qualibank, documento prometido em 09/12 e conversa fechada pela janela em 10/12 15:41).

- **10/12 16:35 — regra B488 (nuvem, `zjRelogio`, chave `ZJ_PEND`):** janela vencida com nota PENDENTE/"STEFANY:" depois da última
  mensagem do cliente → não fecha, avisa a Stefany 1 vez, aberta até 48 h. Visto com cliente real em 10/12 (B486/B487): 2ª
  chamada do agente (finais 6179 e 5297 → agente agiu em 2 min), cliente sem resposta (0027), promessa com "tá?" (5707),
  01 D errada + toque pela proposta do New Corban (0825, 16:04). NÃO visto com cliente real: aviso "Sem tratativa" à Stefany,
  aviso "Cliente sem resposta", `ZJ_PEND`, link pronto não enviado.

- **10/12 16:15 — regra B489 (`f2NcSimulaPac`, chave `F2_SIM_PAC`) e nuvem ATIVA = commit cf46ff9 (2980 linhas), 4 publicações
  no dia depois das 15:50 (d241c97, b29dc9d, 63a92c8, cf46ff9).** Pendências abertas desta rodada (finais): 8099 (documento
  recebido em 09/12 14:48 para proposta digitada à mão por atendente — banco não identificado; conversa fechada pela janela);
  0329 (fechada pela janela em 10/12 15:42 sem toque da manhã — só WhatsApp Web); 5707 (duas C6 duplicadas de 02/12, o robô não
  tratou); 5246 (troca de conta pendente no computador); 0027 (simulação prometida 15:56 — conferir se saiu depois da B489).
  Botmaker: quadro com 3 vermelhos e 2 atrasados às 16:15, não tratados nesta rodada. Depois disto: voltar ao "robô trocar
  documento no Quali" (pedido das 15:34).

- **10/12 16:45 — regra B490 (nuvem `repLink`, chaves `REP_LINK`, `REP_LINK_MIN`; kv `rlk_<8 do fone>` usado pelo porteiro do
  Botmaker):** link de proposta digitada pelo robô que não saiu em 5 min → a nuvem manda. Caso: final 2135 (C6, R$ 51 mil,
  status "ANALISE DOCUMENTAL · AGUARDA SELFIE"). Pendente no ROBÔ: `dinseguro-core.js` linhas ~1453 e ~1700 exigem
  `/PENDENTE FORMALIZA/` no status para aceitar o link do New Corban.

- **10/12 16:42 — ajuste da B486:** nota da nuvem "FOLLOW-UP da nuvem / LINK ENVIADO" conta como tratativa (cliente com duas
  conversas abertas: o toque saiu numa e o zelador lia a outra → 2ª chamada à toa; caso final 2361). Teste no bloco SEMTRAT.
- **10/12 17:12 — PORTABILIDADE NA NUVEM: RENDA DO C6 + SALDO PADRÃO, NO AR (conta 2).** (1) O C6 recusava todo cliente porque a simulação ia sem a renda (`income_amount`); não eram propostas abertas. Corrigido. (2) Saldo da portabilidade passou a ser o do padrão (`regras/PADRAO-SALDO-PORTABILIDADE-FORMULA.md`: VP das parcelas que faltam × (1 + i), taxa com prova, prazo do Multicorban ou FullConsig + 1, sem margem), não o "saldo de quitação" do FullConsig; chave `PORT_SALDO = 0`. As duas mudanças entraram no ar às 16:41, dentro do `main` `5a48130` publicado pela outra sessão (versão `70a505d6`); a Stefany deu o SIM às 17:08 e conferi que o implantado é igual ao `main`. Teste pela nuvem às 17:10, cliente de teste, com os dados do Multicorban no pedido (`mc`): saldo 63.825,89 em 73 parcelas, C6 Esp 240250 com oferta (1ª oferta do C6 pela nuvem) e Quali 676 a 1,83% (com a taxa certa do contrato o banco aceitou mais que 1,78%). **Pendente:** a nuvem ainda não lê o empréstimo dentro do Multicorban; sem isso, contrato cuja taxa do FullConsig não fecha com o valor não é simulado ("saldo não calculado"). ⚠ **Para as sessões da conta 2:** o que sobe para o `main` vai ao ar na próxima publicação de qualquer sessão. Mudança que ainda espera o OK da Stefany fica em ramo próprio, fora do `main`, até ela aprovar (hoje três mudanças minhas foram ao ar antes do OK por esse caminho).

- **10/12 17:25 — ERRO MEU e correção (`ncNaoAssinou`):** `ZEL_D01CONF` confiava no New Corban para o C6 e tirou a 01 D certa
  do final 0666 às 16:37 (card voltou para Link enviado; nenhuma mensagem saiu). Corrigido: FACTA pelo New Corban; C6 só pelo
  Autorizador (kv `c6_esteira`, até 90 min); outros bancos não. Etiqueta e card do 0666 devolvidos à mão.
- **10/12 17:55 — PORTABILIDADE NA NUVEM LÊ OS EMPRÉSTIMOS DO MULTICORBAN, NO AR (conta 2; Stefany 17:17 "pode fazer", 17:24 e 17:42 "sim").** Publicado às 17:44 (versão `1f0ebc70` = `main` `60427e9`; cliquei em Implantar e conferi o conteúdo). Teste pela nuvem sem passar dado nenhum: cliente de teste → 73 parcelas, 13 pagas, taxa 1,80%, saldo R$ 63.825,89, com oferta na Quali (676) e no C6 (Esp). Segundo CPF (6 contratos): só 1 teve saldo calculado; nos outros 5 a taxa não fecha nem no FullConsig nem no Multicorban (contrato de refin: o "valor emprestado" do Multicorban é só o troco) → não simula e avisa. **Decisão pendente da Stefany:** o que fazer com esses contratos. **Em ramo, aguardando o OK dela (`claude/port-credfranco`):** conferências do comunicado da Credfranco (parcela simulada maior que a original, aviso de margem negativa, número do contrato escrito diferente). Teto de taxa: registrado na seção 2 de `regras/PORTABILIDADE-REGRAS-BANCOS.md` que a Quali usa a taxa da PORTABILIDADE na fórmula; o ponto de partida da nuvem não mudou (motivo lá).

- **10/12 18:55 — regras B491 ("só anota" 1 dia) e B492 (publicação às 21h), aceitas pela Stefany 18:47.** Para as 21h de hoje:
  (1) robô 17.07 está no ramo `robo-1707` (régua da portabilidade pode recomeçar; teste `tools/teste_robo_1707.mjs`) → juntar ao
  `main`, conferir a versão nas abas e recomeçar a régua do cliente da Caixa (final 5332) com início 2026-12-09 (D3 em 11/12,
  D4 em 14/12, D5 em 15/12; o D2 de 10/12 não sai mais). (2) Ainda por fazer: relatório automático das 08:30 (quem devia
  receber follow-up, quem recebeu, quem não e por quê) — nasce em "só anota"; robô trocar documento no Quali (pedido das 15:34).
- **10/12 19:10 — portabilidade no C6: ramo `claude/port-credfranco` pronto, AGUARDA O OK da Stefany para entrar na publicação das 21h (B492).** Não está no `main` nem na nuvem. O que tem nele:
  (a) conferências do comunicado da Credfranco (parcela simulada maior que a original não vira oferta; avisos de margem negativa e de número de contrato escrito diferente);
  (b) C6 com portabilidade e refin da MESMA tabela (Normal com Normal, Esp com Esp, Flex com Flex — na Flex o número não precisa ser igual, Stefany 18:48);
  (c) se só couber a Flex, usa a Flex, com aviso de comissão menor (Stefany 18:48; `PORT_FLEX = 0` desliga);
  (d) conta da taxa ponderada do C6 ANTES de ir ao banco (Stefany 18:23; `PORT_POND = 0` desliga): fórmula conferida em 3 simulações — (em aberto × taxa da portabilidade + (108 − em aberto) × 1,85) ÷ 108.
  Testes no ramo: 1279 certos · 11 errados (os 11 são os antigos: S18, S21, S45×3, S31, S30×3, S27, LKM). Não visto em produção: nada disso rodou na nuvem ainda.
  New Corban em 10/12: todas as tabelas de port + refin do C6 que o banco oferece ao nosso login estão liberadas (Normal, Esp e Flex1 a 5; portabilidade Normal, Esp, Flex1 e Invalidez). A portabilidade cadastrada no produto "Portabilidade" (3) também vale para a port com refin. Stefany 18:41: tabela nova com cadeado, o Claude cadastra sozinho.
  FACTA: recusou os 3 testes de port + refin com "taxa ponderada superior a 1,85%" (critério dela desconhecido; falta o comunicado/manual).
- **10/12 19:14 — 1ª digitação de portabilidade + refin no C6 pela API do New Corban (ordem da Stefany 18:57), gravada com sucesso** (portabilidade Flex1 + refin Flex5; as duas propostas nascem juntas, a do refin vem em `metadata.refin_proposal_number`). Lições:
  (1) cadastro do cliente sem endereço → a integração manda um endereço padrão e o C6 recusa "DDD Residencial inválido para a UF informada no endereço". **Regra da Stefany (19:12, a mesma do "CEP nunca para a digitação"): endereço padrão pelo DDD do celular** — CEP da capital da UF do DDD (`F2_CEP_CAP`), RUA PRINCIPAL, SN, CENTRO — e redigita. Vale também quando o endereço real é de outra UF que não a do DDD do WhatsApp;
  (2) a digitação GRAVA no cadastro do cliente o endereço enviado; no cadastro os campos são `postal_code`, `street_number` e `address_complement` (não `zip_code`/`number`/`complement`);
  (3) o `offer_token` é de uso único: digitação que falha pede simulação nova;
  (4) o link de assinatura não sai na hora (5 min depois ainda "CADASTRO DE PROPOSTA"): consultar a proposta de novo;
  (5) a nuvem ainda NÃO faz nada disso sozinha na portabilidade (só simula).
- **10/12 19:36 — port + refin do C6 pela API: onde fica o link e as travas do robô.** (1) O link de assinatura aparece na proposta do **REFIN** (produto "Refin da Port", status "PENDENTE FORMALIZACAO"), não na da portabilidade (que fica "ANDAMENTO / AGUARDA REFIN" sem link): procurar pela lista de propostas do CPF. Saiu 12 min depois de gravar. (2) Ordem de mensagem da nuvem ao robô do Botmaker (tabela `bm`): o texto não pode ter "já te mando", "vou te mandar" nem 👇 sem trazer o link (trava 13.39), e o robô não envia quando a última mensagem da conversa já é nossa (trava 12.60) — o motivo volta no registro `log:erro`. O modelo novo da simulação (regra 13, 19:21) termina com "já te mando o link … 👇": por ordem da nuvem ele é barrado; falta a Stefany decidir a última linha do padrão.
- **10/12 19:46 — padrão novo da mensagem de simulação da portabilidade (regra 13) e 1º envio por ordem da nuvem ao robô.** A Stefany mandou padronizar para todos; texto e as duas linhas finais (B = pede o SIM; A = já com o link) estão na regra 13. Enviado a 1 cliente pelo Botmaker por ordem na tabela `bm` (robô → ok). ⚠ Essa proposta foi digitada pela API, fora do fluxo do robô: quando a cliente responder SIM, o robô NÃO manda o link sozinho — o atendimento responde com o link, que está na proposta do refin no New Corban. Pendente: trocar o texto do robô (`dinsTextoSimPort`) pelo padrão novo, na publicação das 21h, com o OK da Stefany.
- **10/12 20:21 — padrão novo: mensagem de compromisso contra a retenção do banco antigo (regra 13), aprovado pela Stefany.** Vai logo depois que o cliente assina a portabilidade; ele responde COMBINADO. Ainda é envio à mão (ou por ordem da nuvem ao robô); automatizar entra numa publicação das 21h com o OK dela. Regras novas do dia que estão só no ramo `claude/port-credfranco` (aguardando o OK para publicar): comissão mínima de R$ 30 por contrato, QI só correspondente, Flex quando for a única, ponderada antes do banco.
