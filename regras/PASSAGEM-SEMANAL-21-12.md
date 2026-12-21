# PASSAGEM SEMANAL — CONTA 2 (chat NUVEM DINSEGURO) → CLAUDE 1 · 21/12/2026 19:45

Leia este arquivo inteiro antes de agir. O diário detalhado, com cada mudança, chave e teste, está em `regras/PASSAGEM-ATUAL.md` (entradas de 14/12 a 21/12). Este repositório é aberto: aqui os clientes aparecem só pelo final do telefone.

## 1. Como trabalhar (mudou nesta semana)

**Publicar a nuvem é só pelo GitHub. Nunca pelo editor do Cloudflare**, que apagou a B662 em 18/12.
- Salve os trechos em `tools/deploy/publicar/bNNN.json`, no formato `[[velho, novo], …]`, e faça um commit no `main`.
- A Action `publicar-nuvem.yml` aplica os trechos sobre o código do ar. Ela recusa se um trecho não aparecer exatamente 1 vez.
- Confira no log a linha `publicado: N trecho(s) · tamanho A → B · ar igual ao enviado: true · configurações iguais: true`.
- **Só um .json NOVO dispara a Action.** Para .json alterado, rodar à mão: `gh api -X POST repos/atendimentodinseguro-pixel/dinseguro-robo/actions/workflows/publicar-nuvem.yml/dispatches -f ref=main -f 'inputs[arquivo]=tools/deploy/publicar/bNNN.json'`.
- `git push … | tail -1 && break` engole o erro de non-fast-forward. Confira se o push entrou de verdade (`git fetch` e `git log origin/main`).
- **O `nuvem/worker.js` do repositório está ATRÁS do código no ar.** Algumas sessões só salvam o .json; por exemplo, a B722 (`tCli722`) não está no worker.js. Se um trecho "aparece 0 vez(es) no ar", é porque o ar mudou: encurte o trecho até casar.
- **Número B:** antes de escolher, faça grep no `main`, no `worker.js` e em `tools/deploy/publicar`. Várias sessões publicam ao mesmo tempo e os números colidem.
  - Já colidiram nesta semana: B664, B665, B667, B692–B699, B695 e B730.
  - O último usado é a B754.
  - O `b730.json` foi sobrescrito por outra sessão às 14:22 com o "B730 reentrega". A minha B730 ("conversa certa", item 2) está no ar desde 14:09. Confira se o "B730 reentrega" chegou a ser publicado, porque ele alterou um .json que já existia.
- Toda mudança precisa ter:
  - chave para desligar;
  - teste `nuvem/teste_bNNN.mjs`;
  - **OK da Stefany, mudança por mudança, antes de publicar**. "Resolva" sozinho não é OK para publicar.
- Nada de nome, telefone, CPF, número de proposta ou % de comissão no repositório. Use "cliente final XXXX" e dados de teste inventados ("MARIA TESTE").
- Nunca rode `copia-port.mjs`: ele sobrescreve mudanças de outras sessões na cópia da troca dentro do worker.

**Robô.** O Tampermonkey carrega o `dinseguro-core.js` do `main`, então **push no main = publicar o robô** e precisa do OK. A versão atual é a **17.73**.

**Abas.** Regra da Stefany de 18/12 10:17: as abas de tela do robô (Zap Responder, Quali, C6 Autorizador e Daycoval) ficam só no chat da nuvem. Os outros chats não abrem essas abas: pedem ao robô (`PEDIDO À NUVEM: ROBO …`) ou avisam a Stefany. **Pergunte à Stefany se, nesta semana, as abas passam para você.**

**D1.** Leia pelo console do painel: dash.cloudflare.com → Storage & databases → D1 → dinseguro-kv → Console.
- A API `/d1/…/query` devolve 403.
- Clique na caixa "Console" antes de digitar. Digitar sem foco aciona atalhos e o painel sai da página.
- Para ler resultado comprido, use `json_extract`/`json_each` e leia a última `<table>` com JS.

**Segurança (sempre):**
- Nunca digitar nem imprimir senha, token, chave ou o caminho secreto do worker. Login só pelo "Entrar" com dados salvos, feito pela Stefany.
- Nunca cancelar proposta.
- Sem mensagem por conta própria para o cliente das 21h às 8h. Sem modelo (template) do Zap para cliente.
- Mensagem a cliente só com OK explícito quando for pedido nosso, fora do fluxo.
- Trabalhe em aba própria e feche no fim. Não abra aba do Botmaker (o Botmaker foi desligado; a B720 diz que "o Botmaker não existe mais").

## 2. O que entrou de 14/12 a 21/12 (tudo no ar, salvo onde marcado)

**Atendimento e agente**
- 5 minutos antes da 1ª resposta, contados depois do bot (B653) e também com a conversa na fila ou no menu do bot (B666).
- Resposta pronta da nuvem, sem chamar o agente, para "quanto libera", link e parcela (B680).
- Agentes da nuvem abrem conforme a fila: teto de 10 ao mesmo tempo (B726, B727, B728). Cliente sem CPF guardado vai direto ao agente.
- Resgate de quem parou no bot: 25 por minuto, e conversa "online" conta como bot (B733–B737).
- Cadastro do contato preenchido pela nuvem: nome oficial e campos (B740, B741).
- Link aos 30 minutos sem resposta, em qualquer valor (B748).
- Bancos de tela sempre vão para o robô (B751). O agente pode criar etiqueta (B752). Pedido antigo do Daycoval vai para a fila do robô (B753).
- Cliente que volta: a nuvem busca o CPF no histórico antes de tratar como novo (B670).

**Oferta e simulação**
- O aumento vai sempre na oferta completa, e existe o pedido `OFERTA AUMENTO` (B675, B676). Aumento como bônus (B743, B745).
- **Cliente com 2 benefícios** (B690, B690b e B690c):
  - 1–3 minutos depois da oferta completa, a nuvem manda as opções do outro benefício, a qualquer hora.
  - Se o cliente quiser, o agente pede `PEDIDO À NUVEM: TROCA <contratos>` e a nuvem digita no benefício certo.
  - A renovação (refin) do 2º benefício ainda segue o caminho normal.
  - Chave `DOIS_BEN`: `anota` volta a só anotar; `0` desliga.
- Margem menor do Multicorban vale (B705 e B705b). Margem negativa não gera empréstimo novo (B738, B739). Margem de 567,35 só quando ninguém mostra contrato (B747).

**Troca e portabilidade**
- Régua da portabilidade:
  - conta os 5 dias úteis a partir do pedido do saldo na CIP (B654);
  - benefício bloqueado recebe como desbloquear (B663);
  - vai pelo Zap (B699, B718).
- A anuência entra na cobrança diária por 5 dias (B723).
- O pedido `TROCA` do agente pede o extrato e espera 30 minutos (B691).
- Portabilidade recusada vira "refazer", em modo leitura (B724).
- **Troca SEM LINK** (o banco não deu link em 6 h; B732, com a correção B754 ainda não publicada):
  - C6 reprovou → a nuvem refaz sozinha fora do C6.
  - C6 vivo mas sem link → não refaz (duas portabilidades do mesmo contrato dão conflito) e só deixa nota.
  - O link saiu depois → retoma o fluxo.
  - Sempre deixa nota na conversa, e o pedido `TROCA` volta a funcionar.
  - Chave `PORT_SEMLINK_REFAZ` (`0` só avisa).

**Fase final e radares (etiquetas)**
- 01 R "não desbloqueou": após 12 h, cobrança diária por 10 dias (B669).
- 01 S "falta anuência" (B694).
- 01 E "não assinou":
  - lembrete do 2º ao 10º dia (B692), no máximo 3 pelo WhatsApp Web (B695);
  - no 1º dia vai pelo Zap, 3 h depois do link (B701);
  - antes de cobrar, confere CPF, etiquetas e duplicadas (B708);
  - **lê o status no banco** (B731): proposta já assinada no banco não leva 01 E nem cobrança. Chave `NASS_BANCO_ASS`.
- **Margem frustrada** (B700): o extrato mostra que a margem acabou → explica ao cliente e para as cobranças de desbloqueio.
- Dia da liberação com texto novo (B716).

**WhatsApp Web e Zap**
- Fila do WhatsApp Web: avisos primeiro, no máximo 20 (B697). Rodapé com link de volta (B712, B713).
- Janela de 24 h lida em várias páginas (B722).
- **Cliente com 2 ou mais conversas abertas** (B730): os avisos vão para a conversa onde ele escreveu por último. Antes, iam pelo WhatsApp Web. Chave `NVCONV_MELHOR`.

**Documentos**
- Robô 17.46–17.73, documento no C6:
  - não perde o aviso "anexado com sucesso";
  - pausa de 47 minutos ao abrir a DOCUMENTAÇÃO;
  - retomada pelo número da proposta;
  - trava as outras rotinas da aba durante o anexo;
  - `dinsC6DocEstado()` e `dinsC6DocLibera(num)` no console.
- Quali com pendência: troca a foto, anexa e envia para análise (17.63). Anexa também na proposta-par (17.60).
- Vídeo do Quali lido na Auditoria e enviado de segunda a sexta, 9h–18h, e aos sábados, 8h–13h (B719, B721, B746).
- Documento que o robô não anexou: nova tentativa a cada 30 minutos (B662). Avisos agrupados (B698). Mais de 2 fotos (B711).

**Robô (Chrome)**
- O C6 entra sozinho com usuário e senha guardados só no Tampermonkey; após 3 falhas, para (17.53, 17.57).
- New Corban com sessão expirada clica em Entrar (17.67).
- Vigia das abas (17.55–17.66, 17.73): avisa na tela do Zap em vez de abrir aba repetida, com Web Lock contra aba dormindo.
- O Daycoval não recarrega sozinho, porque recarregar pede o token.

**Pós-venda, Meta e relatórios**
- Pós-pagamento:
  - só para pagos nas últimas 36 h (B744);
  - também para pedido da nuvem já fechado (B742);
  - pergunta "já caiu?" (B685);
  - `PEDIDO À NUVEM: AVALIACAO` (B707).
- Conversões da Meta:
  - por etapa (B631–B635);
  - campanha com Compra só na assinatura (B651);
  - mínimo de R$ 100 por campanha (B715);
  - Compra com a comissão certa (B725);
  - campanhas FC convertem qualquer serviço (B750).
- Relatório "quem assinou" no padrão final, com o anúncio (B655, B656).

## 3. Pendências, em ordem

1. **B754, pronta e NÃO publicada** (ramo `nuvem-b754`, teste 6·0).
   - A B732 refez as trocas dos finais 1854 e 2434 "fora do C6", mas elas caíram **no C6 de novo**: a B552 zera o `semC6` quando não há limite de propostas do C6. O C6 reprovou outra vez às 16:31 e nenhum cliente recebeu link.
   - A B754 cria a marca `foraC6`, que a digitação respeita, e refaz essas duas fora do C6 em minutos.
   - O `b754.json` e o worker.js com a B754 **já estão no main** (entraram junto com esta passagem), mas **não foram publicados**: o push só publica um .json novo no último commit.
   - **Antes de mexer, confira se a Stefany deu o OK no chat da nuvem** (`gh run list --workflow publicar-nuvem.yml`; procure a linha "== tools/deploy/publicar/b754.json"). Se não deu, peça. Com o OK, publique à mão: `gh api … dispatches -f 'inputs[arquivo]=tools/deploy/publicar/b754.json'`.
2. **Trocas sem link (B732):**
   - 9791, 5301 e 2065: C6 vivo sem link. Acompanhar até o link sair.
   - 8476: o link existe desde 17/12 e nunca foi ao cliente. A Stefany decide se manda.
   - 3136, 2824 e 9895: só ficaram com nota.
3. **2 benefícios:** conferir o contador `b690_mandou` (tabela `cnt` no D1) e se o agente usa a ordem TROCA quando o cliente quer incluir o 2º benefício. Em 21/12 havia só 1 caso em 35 ofertas (final 4415, 3 trocas no benefício por invalidez).
4. **Cliente final 6548:** tem 2 conversas abertas no Zap (Atendimento 5 e Atendimento 7). A B730 já escolhe a certa. Vale fechar a duplicada.
5. **Cliente final 6115:** a FACTA nova ficou sem margem ("margem consignável excedida" desde 10/12). A cliente foi avisada em 19/12 e a proposta não foi cancelada. A troca do C6 está em "AJUSTAR REFIN" desde 21/12 (saldo da CIP diferente do digitado). Acompanhar.
6. **`teste_f2` quebra no main** (TypeError perto da linha 1343). É antigo e não é de nenhuma mudança desta semana.
7. **Perguntas sem resposta da Stefany:**
   - anúncio do 2422: onde ela viu faltando;
   - trocas do C6 de um cliente e uma consulta pedida em 17/12 (os nomes estão na mensagem de passagem, fora do repositório);
   - Lead da campanha na troca e no refin;
   - itens 2 e 3 do plano de eficiência: fila por cliente e agente chamado direto pela API.

## 4. Onde olhar rápido

- **Contadores do dia** (D1): `select d, k, n from cnt where d = date('now','-3 hours') order by k;`. Os principais: `b680_*`, `b690_*`, `b691_pediu`, `b692_wa`, `b700_frust`, `b708_barrou`.
- **Troca de um CPF:** `select v from kv where k = 'portjob:<cpf com 11 dígitos>';`. O campo `estado` vale: `extrato` → `digitando` → `digitado` → `enviado`, ou `sem_link` / `erro`.
- **Radar de quem não assinou:** `select k, v from kv where k = 'nass_<id da proposta no New Corban>';`. O campo `sem` mostra o motivo de não cobrar.
- **Fila do WhatsApp Web:** `select v from kv where k = 'wa_ord';`.

## 5. Complemento do chat NUVEM DINSEGURO principal (conta 2, 21/12 19:5x)

Outra sessão escreveu as seções 1 a 4. Aqui vai só o que faltava.

**Tarefas agendadas da conta 2 que estão ligadas.** Tarefa agendada é de cada conta: a conta 1 não vê estas.
- Coleta de comissões TechApi: seg a sex, 7h50, 11h50 e 17h50.
- Relatórios + Remarketing + bases: todo dia, 8h53. O Botmaker está congelado desde 18/12.
- Foto da saúde do Painel Dinseguro: 8h31 a 20h31, de 2 em 2 h.
- Engenheiro da nuvem por API: de 3 em 3 h e quando a nuvem chama.
- Chamadas pela nuvem: "Agente do Zap por API 3 (só conectores)" e "Ronda imediata".
- Lembrete único: conferir as 13 campanhas novas da Meta, 22/12 às 8h30.

A Stefany decide se continuam na conta 2 ou se passam para a conta 1. Nunca as duas ao mesmo tempo, para não coletar nem mandar em dobro. O agente da nuvem segue o `AG_CONTA` (seção 5 do `PASSAGEM-ATUAL.md`), e a troca dele também é decisão dela.

**Chrome.** O Chrome do atendimento é o "Browser 2", deviceId `029ef019-7b2c-42a9-8448-4c76c276b785`. O "Browser 1" é o Chrome do Rômulo: não usar. As 7 abas do robô estão listadas na regra 01 ("ABAS DO ROBÔ PRIMEIRO").

**Relatório "quem assinou" e relatório das pagas.**
- Regra: `regras/REGRAS-POR-SITUACAO-15-RELATORIO-QUEM-ASSINOU.md`.
- Gerador: repositório fechado `dinseguro-docs/relatorios/quem-assinou/` (ler o LEIA-ME). O xlsx sai pelo `tools/relatorio_quem_assinou.py`.
- A % vem do arquivo de comissões, pelo código da tabela + prazo. Rodar o `audita.py` antes de entregar.
- Último entregue: 19 e 20/12.
- Lacuna: FACTA tabela 72427 sem % (2 propostas).

**"Averbadas que faltam pagar" no Quali.** Filtrar no portal pelos 4 status de averbado e incluir também "Pendente" depois da averbação. Em 21/12 uma cliente ficou de fora porque estava em "Pendente".

**Links com código (B712/B719).** São 4 links do 0800 191:
- DES: "Olá! Quero ajuda para desbloquear meu benefício (código DES)"
- ANU: "Olá! Quero ajuda para confirmar a autorização no Meu INSS (código ANU)"
- ASS: "Olá! Quero ajuda para assinar minha proposta (código ASS)"
- VID: "Olá! Quero ajuda com a videochamada do banco (código VID)"

A Stefany está configurando o bot do Zap para ficar calado quando a mensagem contém "código DES", "código ANU", "código ASS" ou "código VID". A regra 07 já tem as 4 frases.

**Extração das conversas do Botmaker (evidências).** O histórico está baixado até 02/12. Falta baixar de 02/12 em diante e remontar as conversas que continuaram depois. A Stefany vai pedir. Passo a passo no documento `claude/EXTRACAO-HISTORICO-BOTMAKER.md` do projeto: o robô está no localStorage de go.botmaker.com no Browser 2, chave `__bmTudoSrc`.
