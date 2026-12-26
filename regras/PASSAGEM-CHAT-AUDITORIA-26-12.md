# PASSAGEM DO CHAT DA AUDITORIA — CONTA 1 → CONTA 2 (Claude 2) · 26/12/2026

Pedido da Stefany (26/12 09:57): "vamos passar toda a evolução que teve nesse chat dos últimos 7 dias para o Claude 2… para ele poder continuar o trabalho de lá, entender tudo que teve mudança e seguir exatamente como isso que já está fazendo".

Leia primeiro `regras/PASSAGEM-SEMANAL-26-12.md` (a semana de todos os chats). Este arquivo cobre só o que ESTE chat fez. O detalhe de cada mudança (causa, chave, teste, contador) está em `regras/PASSAGEM-ATUAL.md`, nas entradas "chat da auditoria (conta 1)" e, em 22/12, "conta 1 (este chat)" e "chat do engenheiro".

Este repositório é aberto. Os clientes em aberto e os atalhos do D1 estão no repositório fechado: `dinseguro-docs/PASSAGEM-CHAT-AUDITORIA-CLIENTES-26-12.md`.

A conta 1 pegou o trabalho em 21/12 19:45. Antes disso (19 a 21/12) ele estava com a conta 2.

## 1. O que este chat faz

1. **O robô do Chrome** (`dinseguro-core.js`, carregador `dinseguro.user.js`, WhatsApp `dinseguro-wa.js`) **e as abas dele**: Zap, WhatsApp Web, C6, Quali, Daycoval, New Corban, FullConsig e Multicorban. É o chat que abre as abas.
2. **Os defeitos que aparecem com cliente real**: achar a causa, consertar na nuvem ou no robô, publicar com o OK dela, conferir com cliente real depois.
3. **A lista única de tarefas da Stefany no WhatsApp** (B936, B946, B952, B960, B962): só chega nela o que é dela.
4. **Tela de banco que é do engenheiro**: documento no C6 e no Quali (botão Aprova), cancelar no C6 proposta SEM assinatura com a conta errada, ajuste de centavos no refin do C6, averbar.
5. **As conferências**: follow-up da manhã, radar do desbloqueio e da anuência, fila do WhatsApp Web, o que já foi visto e o que não foi visto com cliente real.

Não é deste chat: trocas, régua da portabilidade e comissão da troca (chat principal); relatórios e documentos; comissões; Meta Ads. O plantão do engenheiro roda sozinho e também publica conserto de defeito.

## 2. Como trabalhar com ela neste chat

- Português sempre, curto, sem termo técnico. Ela lê no celular.
- **"Sempre quando eu te pedir alguma coisa, você faz até o final. Senão, por feito, você tem que comunicar. E por quê? Mas o ideal é entregar tudo pronto."** (22/12 17:03)
- **"O seu objetivo aqui é resolver o sistema… O sistema funcionar sozinho, independente."** (23/12 07:53)
- **"Muitas coisas dá para ser feito pelo próprio agente, pelo próprio engenheiro… coisa que é básica… não deveria estar chegando como um problema para mim."** (25/12 19:33). Esta frase manda na ordem do trabalho.
- Publicar na nuvem ou no robô: só com o OK dela, mudança por mudança. O "Sim" dela vale para a última pergunta feita, e só para ela.
- Pergunta de aprovação: uma só, sozinha no fim, com a ação e o alvo em palavras simples. O cartão de pergunta funciona bem no celular.
- Dizer sempre o que ainda não foi visto com cliente real.
- Cliente citado para ela = nome + telefone + se é Zap ou WhatsApp Web.
- Se a trava automática barrar uma ação, não fazer por outro caminho: dizer e pedir o OK.
- Regra que ela manda salvar vai na hora para `regras/` (procedimento em `regras/LEIA.md`).

## 3. O que mudou, por assunto

"Visto" = aconteceu com cliente real depois de publicado, pelos contadores da nuvem (conferidos em 26/12 às 11:05). "Sem registro" = não há contador que prove: conferir com um caso. Toda mudança da nuvem desliga com `BNNN = 0`.

### 3.1 Assinatura, conta errada e cancelamento no C6

| Quando | Mudança | O que faz | Visto? |
|---|---|---|---|
| 22/12 | B802 | `AJUSTAR DADOS conta=` na TROCA sem assinatura: cancela as antigas do C6 e digita de novo na conta certa | sim, 4 vezes |
| 23/12 | B805, B807 | A nuvem tira a conta corrente do extrato do INSS (`conta=extrato`): ninguém digita número de conta | sim, 24 vezes |
| 23/12 | B824 | Conta igual à da proposta não é conta errada: não cancela | defeito visto; o conserto ainda não disparou |
| 23/12 | B847 | Conta de proposta JÁ ASSINADA é com a Stefany, à mão, no banco | sem registro |
| 23/12 | B848 | A assinatura do C6 é lida pela esteira do Autorizador | sim, 6 vezes |
| 23/12 | Robô 17.89 + B853 | Cancelamento automático no C6 de proposta SEM assinatura, com a assinatura e o nome conferidos na hora | sim, 1 vez certa (26/12 09:45). Outras não saíram: em 23/12 pela tela do C6; em 26/12 porque o nome era o do contato (a B977 conserta) |
| 25/12 | B948 | O C6 pede o dígito da AGÊNCIA na conta do BRB: vai `0` | 1 troca voltou; falta ver o C6 aceitar |
| 26/12 | B962 | Cliente que pede para cancelar proposta assinada abre a lista dela, com o prazo dos 7 dias; o banco cancelou → o agente confirma ao cliente | sim, 10 marcados; a confirmação ao cliente ainda não |
| 26/12 | **B977** | Pedido do agente para cancelar no C6 a proposta SEM assinatura e com a conta errada chega ao robô (seção 4) | não |

### 3.2 Documento e abas (robô 17.74 → 17.99, carregador 3.59, WhatsApp 1.21)

| Quando | Versão | O que faz | Visto? |
|---|---|---|---|
| 22/12 | 17.75 + B765, B808 e 17.82 | Daycoval aceito: o robô digita no portal (a nuvem busca a ficha e marca o telefone como conferido) | não; o portal está fora desde 25/12 |
| 23/12 | 17.78 | Quali com filtro ligado: limpa e pesquisa | sem registro |
| 23/12 | 17.79 e 17.81 | Aba parada: abre uma reserva que se fecha quando a original volta; WhatsApp Web clica em "Usar nesta janela" | em parte |
| 23/12 | 17.85 | C6 não congela ao abrir a documentação (47 min de silêncio na proposta) | a aba não congelou mais |
| 23/12 | B815, B816, B849 | Documento: a nuvem lê a conversa inteira e manda para todas as propostas abertas do cliente | sim |
| 24/12 | 17.91 + B868 a B870 | Aba do C6 parada fora da esteira sai pelo Voltar; aviso se ficar 30 min sem ler | a conferência roda; a saída e o aviso, não |
| 24/12 | 17.92 | C6 não recebe o mesmo arquivo duas vezes | o erro não voltou a aparecer |
| 25/12 | 17.96 + B931 | Troca do C6 parada em AJUSTAR MARGEM por centavos: baixa SÓ a parcela do refin e manda o link novo | feito à mão deu certo; no automático, 2 ordens e as 2 recusadas |
| 25/12 | 17.97 + carregador 3.59 | Um robô só na aba do C6 (rodavam duas cópias juntas e travavam os documentos) | sim |
| 25/12 | 17.98 | Volta a ler todas as páginas da esteira | sim |
| 25/12 | 17.99 | C6 respondeu "arquivos estão com erro": tenta mais uma vez e não clica em Aprova; segunda aba do C6 fica parada | a trava da segunda aba, sim; a foto recusada, não |

### 3.3 Lista da Stefany e avisos

| Quando | Mudança | O que faz | Visto? |
|---|---|---|---|
| 23/12 | B820 | Na hora só vai o que é dela; o resto vira resumo | sim |
| 25/12 | B936 | Lista única no WhatsApp: cada aviso traz tudo o que está em aberto, por tipo; o que se resolve sai sozinho | sim |
| 25/12 | B946 | Varre as notas dos agentes: recado "STEFANY: PENDENTE" que ficou só na conversa entra na lista | sim, 72 recados |
| 25/12 | B952 | Só chega nela o que é dela: o do agente volta para ele (2 vezes); defeito vira falha para o engenheiro | sim, 36 e 13 vezes |
| 25/12 | B945 | Documento que o C6 já aceitou não vira tarefa | sim, 1 vez |
| 26/12 | B960 | Documento que só entra pelo link do cliente e Quali já anexado saem da lista | sim, 2 itens saíram |

### 3.4 Follow-up, retorno e cliente sem resposta

| Quando | Mudança | O que faz | Visto? |
|---|---|---|---|
| 22/12 | B783, B803 | Cliente no bot espera 3 min; quem já mandou CPF ou extrato não fica preso no bot | sim |
| 22/12 | B797 | Assinou parte da oferta: o agente oferece o resto | sim, 8 vezes |
| 23/12 | B825 | Extrato novo no meio do atendimento refaz a conta | sim, 21 vezes |
| 24/12 | B899 | Follow-up da manhã sai antes de a janela de 24 h fechar | sim, 111 |
| 25/12 | B927 | Follow-up que falhava calado (404): usa o departamento do último contato | sim: 20 em 26/12, nenhum 404 (em 25/12 foram 7) |
| 25/12 | B928 | Quem já fechou fica fora do follow-up; 00 T vale também no WhatsApp Web | sim, 17 |
| 25/12 | B943 | A despedida do cliente não segura fato novo do banco | sim, 9 |
| 25/12 | B953 | "Bem-vindo de volta" do bot não conta como resposta nossa | sim, 2 |
| 26/12 | B959 | `RETORNO COMBINADO: dd/mm às hh:mm` na nota: a nuvem chama o agente na hora | sim: 1º chamado às 10:45 de 26/12, na hora marcada; mais 19 marcados |

### 3.5 Desbloqueio, anuência e aprovado com menos de 90 dias

| Quando | Mudança | O que faz | Visto? |
|---|---|---|---|
| 22/12 | B801 | No dia real dos 90 dias: mensagem e vídeo às 6h e Averbe Já de 1 em 1 min | sem registro |
| 23/12 | B819 | O radar diário não desiste no meio do dia | sim |
| 23/12 | B844 | "AGUARDA DESBLOQ BNF" na esteira do C6 vira fase desbloqueio | sim |
| 24/12 | B892, B894 | "Averbadora" não é "averbado"; vídeo dos 90 dias sempre junto da mensagem de aprovado | B892 sim; B894 sem registro |
| 24/12 | B904, B905 | Anuência não passa batido para cliente sem conversa aberta; a marca do dia é por fase (`_d` e `_a`) | B904 sim, 1 vez; B905 não |
| 25/12 | B929 | "Bloqueado para empréstimo: Não" encerra a cobrança do desbloqueio | sim, 9 |

### 3.6 Ordem do agente, recusa e refazer

| Quando | Mudança | O que faz | Visto? |
|---|---|---|---|
| 23/12 | B817 | Troca reprovada: o agente é chamado para refazer em outro banco | sim, 15 |
| 24/12 | B908, B916 | Recusa depois da assinatura: refaz no próximo banco, nunca no que já recusou | B908 sim, 1 vez; B916 não |
| 25/12 | B931 (parte 2) | Cliente recusou na tela do link: refaz e manda o link, sem perguntar | não no automático |
| 25/12 | B949 | A mensagem que o agente pede pelo WhatsApp Web sai de verdade | sim, 25. **Causou repetição em 26/12** (ver a seção 6); o conserto é a B976, do chat principal, no ar desde 10:10 |
| 25/12 | B950 | `⛔ NUVEM: não digitar / não mandar link` vale para tudo | sim, 1 vez |
| 25/12 | B951 | Recusa feita pelo CLIENTE na tela do C6 não é reprovação do banco | sim, 1 vez |
| 25/12 | B954 | Troca de pensionista com menos de 45 anos não vai para o Qualibank | não |
| 25/12 | B939 | Dois benefícios do MESMO código: vale só o ativo mais recente com margem. Códigos diferentes: os dois | não |
| 26/12 | B958 | `TROCA <contrato> LINK VENCIDO`: digita de novo e manda o link novo; a antiga vence sozinha | não |

### 3.7 Funil, cadastro, conversões, pós-venda e New Corban

- **B850 e B852:** funil da portabilidade com um card por cliente. **B854 a B862:** cadastro do contato dividido por produto (Novo, Aumento, Portabilidade, Refin, CLT, FGTS e Total). Vistos (896 contatos gravados).
- **B836:** toda Compra enviada à Meta leva o Lead antes (158 vezes). **B787:** Compra também para CLT e FGTS.
- **B760, B842, B846:** pós-venda (autorização do vídeo, vídeo do Quali sem esperar a vez, recado contra golpe). Sem registro que prove o uso.
- **B818, B822, B823:** limite de leituras do New Corban: a nuvem espera e tenta de novo, nunca segue como se nada tivesse mudado.

## 4. B977 — cancelar no C6 a proposta sem assinatura e com a conta errada

**NO AR desde 26/12 11:05, com o "Sim" da Stefany de 11:02.** Commit 2c37889: "publicado: 12 trecho(s) · tamanho 2766428 → 2778314 · ar igual ao enviado: true · configurações iguais: true". Ainda não vista com cliente real. Desligar: `B977 = 0`. Contadores: `b977_nome`, `b977_ordem`, `b977_fim`, `b977_nao`, `b977_volta`.

- **De onde veio:** o agente digitou no C6 antes de o cliente dizer a conta, refez na certa e pediu ao robô o cancelamento da errada. Esse pedido não tinha quem fizesse, e o C6 junta as duas no mesmo link: o cliente esperou 8 h pelo link. As quatro erradas saíram em 26/12 entre 09:45 e 09:54 (uma pelo robô, três na tela), a troca foi refeita às 10:10 e o link certo saiu às 10:25.
- **O que faz:**
  - (a) a ordem de cancelar leva o nome do New Corban, não o do contato do WhatsApp (o robô recusava);
  - (b) comando do agente: `PEDIDO À NUVEM: CANCELAR C6 <nº> CONTA ERRADA`. A nuvem confere que é do C6, do mesmo cliente e SEM assinatura, manda ao robô e chama o agente quando terminar. Assinada, de outro banco ou sem "conta errada": devolve com o motivo;
  - (c) pedido desses não some mais da lista como "vence sozinha" (erro da B962, visto em 26/12);
  - (d) na lista dela, C6 sem a data da assinatura mostra o prazo contado da digitação;
  - (e) a troca refeita vai para o mesmo benefício, com a mesma margem negativa e fora do C6 se ele já reprovou (o saldo conferido vai pela B979, do engenheiro).
- **Arquivos:** `tools/deploy/gera_b977.py`, `nuvem/teste_b977.mjs` (71·0) e `nuvem/teste_b853.mjs` (89·0). 36 defeitos plantados, todos pegos. Bateria inteira: só as 11 falhas antigas.
- **O que olhar:** a primeira ordem (`b977_ordem`) e se o robô cancela. Se ele devolver "o nome na tela do C6 não é o do cliente", o nome do New Corban está diferente do banco: ver o caso.
- **Limite que continua:** o robô não repete ordem de proposta que ele já respondeu (item 6 da seção 5).

## 5. Pendências, em ordem

1. **Cancelamentos que os clientes pediram** (10, proposta assinada): são da Stefany, nos bancos. Prazos de 28 a 31/12; quatro já venceram. A nuvem confere a cada 5 min; quando o banco cancela, chama o agente para confirmar ao cliente (`b962_conf`, ainda não visto). Lista no repositório fechado.
2. **RETORNO COMBINADO** (B959): conferir se quem foi chamado na hora recebeu a mensagem do agente. Os próximos estão em `ret959:` (campo `t`).
3. **Cobrança errada de desbloqueio:** 3 clientes seguradas em 26, 27 e 28/12 com o OK dela (marca `anuwa_<id>_<dia>_d` = "segurada…"). Depois de 28/12 quem segura é a nota do agente (B978 e B979). Conferir em 29/12 se as notas valem.
4. **28/12 às 07:30: Daycoval.** Última tentativa da aba do portal, fora desde 25/12. Só se responder: 1 clique em ENTRAR com os dados salvos e conferir a proposta de uma cliente (final 6217, 108x). Se pedir token, parar e avisar. O lembrete está no chat da conta 1: crie o seu e escreva no diário "Daycoval 28/12: é da conta 2"; o da conta 1 lê o diário antes e não faz nada.
5. **Olhar os primeiros casos** do que está como "não" na seção 3 (e a B977).
6. **Robô 18.00 (ideia, nada escrito):** hoje o robô ignora por até 2 dias a ordem de cancelar uma proposta que já teve resposta; tem de aceitar a ordem nova quando ela é mais nova que a resposta guardada.
7. **Consertos achados e não feitos** (cada um com teste, chave e OK):
   - o motivo da recusa do documento no C6 só aparece na tela (clicar na SITUAÇÃO da linha abre as observações, só consulta): o robô pode ler isso depois do Aprova e devolver à nuvem. Um caso ficou 8 dias mandando a mesma foto;
   - responder "ok 3" à lista pelo WhatsApp (robô + WhatsApp 1.22 + carregador 3.60 + `B936_OK = 1`);
   - proposta refeita que leva a conta da proposta CANCELADA;
   - conta escolhida quando o benefício está trocando de banco (TBM);
   - aviso de dívida na FACTA → próximo banco;
   - C6 que vai e volta entre CONSULTA MARGEM e AGUARDA DESBLOQ BNF chama o agente à toa;
   - vídeo do Quali primeiro no pós-venda; card do funil para conversa encerrada;
   - `SIMULAR VALOR` com proposta aberta de outro banco devolve o máximo (`F2_MAXJA`);
   - aumento respeitando o limite de contratos do benefício (B504);
   - texto de follow-up para quem já ouviu "não"; B532 segurando a troca boa por 3 h junto da ruim;
   - os 11 testes antigos que falham, e a cópia do repositório que não é igual ao ar.

## 6. Cuidados que custaram caro nesta semana

- **Mensagem repetida (26/12, erro da B949, deste chat).** Quando o computador voltou, a nuvem criou a 2ª cópia de mensagens com a 1ª ainda na fila: 7 clientes receberam o texto duas vezes. Lição: prazo de repetição só conta com o computador ligado e depois que o robô pegou a mensagem. A prova de entrega é o registro do próprio WhatsApp Web.
- **B962 tirou da lista um pedido que precisava ser feito** (conta errada sem assinatura). Lição: antes de "sair da lista", perguntar quem vai fazer.
- **Repescagem em lote (23/12):** mensagem errada a 2 clientes. Dado que faz a nuvem falar com cliente se mexe um cliente por vez, conferindo antes e olhando o registro depois.
- **A mesma foto mandada 5 vezes ao C6 (18 a 26/12).** A nuvem dizia "o banco continua pedindo", ninguém viu o motivo na tela. Lição: 2ª recusa = ver o motivo ou pedir foto nova. Regra gravada (essenciais e arquivo 06).
- **B961 foi retirada:** a causa estava errada. Antes de consertar, achar o caso real e repetir o defeito no teste.
- **Aba do C6:** ele aceita uma sessão só. Abrir uma segunda derruba ou estaciona a outra. O mesmo vale para o WhatsApp Web e o Daycoval.
- **Nunca** ler, imprimir ou copiar o endereço da aba do C6 (leva o código da sessão), nem mexer em senha, token ou chave.
- **C6 e New Corban:** o New Corban leva de 5 a 15 min para mostrar um cancelamento do C6. Cancelar a portabilidade cancela o refin do par.
- **Escape em gerador Python:** `\b` sem barra dupla vira caractere de controle dentro da regra (achado na B977). O gerador novo já barra isso; copie a trava.
- **Módulo do WhatsApp:** mexeu em `dinseguro-wa.js` → levar a cópia para dentro do carregador (função `embutido`) e subir as versões; o teste `testes/teste_wa_embutido.cjs` confere.
- **Push no main publica o robô.** Só commitar mudança no `dinseguro-core.js` com o OK dela.
- **Nunca** testar o Chrome da área de trabalho contra site de verdade, nem rodar roteiro de defeito plantado em cima do `nuvem/worker.js` do repositório.

## 7. As abas do robô

- Chrome do atendimento: deviceId `029ef019-7b2c-42a9-8448-4c76c276b785`. Nunca o do Rômulo.
- As oito abas estão abertas desde 26/12 09:24, no grupo do chat da conta 1. Elas trabalham sozinhas: não precisa reabrir. **Conferir pelo D1** antes de pensar em abrir: kv `pecas` (minutos sem pulso de cada aba) e `batida_viva`.
- Se o computador cair e voltar: abrir de uma vez só as que faltam, num grupo de um chat só: Zap (`/dashboard/chat/all`), WhatsApp Web, Multicorban (`/search/form/inss`), New Corban (`?p=propostas`), FullConsig (`/home/home`), Quali (`/loans`), C6 (Autorizador, esteira) e Daycoval (`/app/proposta-pesquisa`).
- Login: 1 clique em "Entrar" ou "Conectar" com os dados já salvos. Pediu código ou token → parar e avisar a Stefany.
- Nas abas do robô só se olha. Não navegar.
- **Se as abas passam para a conta 2, quem decide é a Stefany.** Enquanto as da conta 1 estiverem vivas, não abrir outras.

## 8. Conferências que este chat faz todo dia

| Hora | O que olhar | Onde |
|---|---|---|
| 6h | Mensagem do dia dos 90 dias e Averbe Já | `log:f2`, contadores do dia |
| 8h | Fila guardada da noite saiu, sem repetir | `wa_ord`, `wa949:`, tabela `lt` (`wa|`) |
| 8h às 10h30 | Follow-up da manhã: total, quem ficou de fora e por quê | kv `fupm:<dia>` |
| 9h em diante | Radar do desbloqueio e da anuência | marcas `anuwa_<id>_<dia>_d` e `_a` |
| o dia todo | Lista dela, falhas novas, documentos parados, cancelamentos | `pst`, `falhas` (depois de `plantao_ult`), `doc_pend`, `canc_ord`, `c962_` |

Outra conta pode estar mexendo na mesma hora: `git pull` antes de tudo e olhar a "Próximo número livre" no topo do diário. Em 26/12 às 11:10: **B983** · robô 18.00 · carregador 3.60.

## 9. Decisões que esperam a Stefany

- C6 no CLT: suspender até o banco liberar o usuário novo.
- Presença: desbloquear o login no New Corban (parado desde 25/12 06:05).
- Renovação do C6 para quem tem 60 anos ou mais: aceita assinatura digital?
- Quantos dias esperar para oferecer de novo uma troca que o cliente recusou.
- Quali: aumento em 108x para 72 anos ou mais.
- Benefício trocando de banco (TBM) com proposta aprovada: o que dizer além de ligar no 135.
- Sete propostas do C6 em CLIENTE UF - ALTERAR: acertar na tela ou refazer.
- `B841_TODOS`: simular na FACTA também o contrato pequeno que a nuvem hoje deixa de fora.
- Mandar o vídeo dos 90 dias por link quando a janela do Zap está fechada.
- Mesmas decisões dos outros chats: ver as passagens deles.
