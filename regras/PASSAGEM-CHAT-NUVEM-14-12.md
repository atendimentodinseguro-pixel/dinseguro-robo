# PASSAGEM COMPLETA — CHAT DA NUVEM (aumento, refin, tabelas, robô) → PRÓXIMA CONTA DO CLAUDE (14/12/2026 09:10)

Leia este arquivo INTEIRO antes de agir. Ele substitui o chat antigo, que acabou o limite de uso.
Junto com ele valem: `regras/PASSAGEM-ATUAL.md` (o diário técnico de tudo que foi publicado, o mais novo no fim), `regras/RESPOSTA-RAPIDA-AGENTE.md`, `regras/REGRAS-ESSENCIAIS-AGENTE.md` e as `regras/REGRAS-POR-SITUACAO-*.md`. A regra mais nova vale sobre a mais antiga.

Quem fala no chat: **Rômulo** (repassa as decisões da **Stefany**, que é quem decide). Responder sempre em **português do Brasil, informal e curto**. Quando ela disser "me fala e segue": contar o que achou/fez e continuar trabalhando na hora, sem parar.

---

## 1. Onde está tudo

| O quê | Onde |
|---|---|
| Nuvem (Cloudflare, worker `dinseguro-zap`) | `nuvem/worker.js` no GitHub `atendimentodinseguro-pixel/dinseguro-robo` (main). Cópia do módulo de portabilidade em `nuvem/port.js` (tem que ficar IGUAL ao trecho dentro do worker — o teste confere) |
| Robô (Tampermonkey nas abas do Chrome) | `dinseguro-core.js` (mesmo repositório). Versão no ar hoje: **17.38** (outra sessão publicou 17.37/17.38 por cima da minha 17.36) |
| Testes | `node --no-warnings nuvem/teste_aum.mjs` · `teste_aumdep.mjs` · `teste_clt.mjs` · `teste_f2.mjs` · `teste_f2_hora.mjs`. Hoje o f2 tem ~18 erros antigos (de outras mudanças) — comparar SEMPRE com a base (`git stash` → roda → `git stash pop` → `diff`) e só aceitar se a lista de ✗ for a mesma |
| Comissões | repositório `atendimentodinseguro-pixel/dinseguro-docs`, pasta `comissoes/` (COMISSOES-*-ATUAL*.md). Script `comissoes/scripts/gera_com_nuvem.py` gera `comissoes/nuvem/com_port.json` (seções `port`, `refinPort` e, desde 13/12, `refin`) |
| Banco de dados da nuvem | Cloudflare D1, id `72191519-6a9e-4aa0-867f-52413c3a9c0c` (tabelas kv, f2, aum, clt, bm, falhas, env…) |
| Logs da nuvem | KV namespace `dinseguro_zap`, chaves `log:f2`, `log:bm`, `log:erro`, `log:port`… |
| Conta Cloudflare | `2bd988c6cefd8274e2ef48653df97911` (painel logado no Chrome do atendimento) |
| Docs do projeto NUVEM DINSEGURO | `claude/AUMENTO-SALARIO-PRE-PROPOSTA.md` (aumento completo), `claude/CLT-FGTS-FLUXO-NUVEM.md`, `claude/DEMANDAS-ABERTAS.md` etc. |
| Chrome do atendimento | perfil atendimento.dinseguro@gmail.com, deviceId **029ef019-7b2c-42a9-8448-4c76c276b785** (no Claude in Chrome aparece como "Browser 1"). Nunca usar outro Chrome |
| Conectores | New Corban (MCP), Zap Responder (MCP), Claude in Chrome |

## 2. Como trabalhar (o jeito que funcionou)

### 2.1 Ler o banco D1 e os logs (pelo painel da Cloudflare, numa aba própria)
Abrir `https://dash.cloudflare.com/2bd988c6cefd8274e2ef48653df97911/workers/d1/databases/72191519-6a9e-4aa0-867f-52413c3a9c0c/console`, esperar ~15 s e rodar no javascript da aba:
```js
const Q=async sql=>{const r=await fetch('/api/v4/accounts/2bd988c6cefd8274e2ef48653df97911/d1/database/72191519-6a9e-4aa0-867f-52413c3a9c0c/query',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sql})});const j=await r.json();return j.result?j.result[0].results:j.errors};
JSON.stringify(await Q("SELECT strftime('%H:%M:%S','now','-3 hours') agora,(SELECT strftime('%H:%M:%S',v/1000-10800,'unixepoch') FROM kv WHERE k='batida_viva') batida,(SELECT count(*) FROM falhas WHERE t>(strftime('%s','now')-300)*1000) f5"))
```
- `batida_viva` é o sinal de vida do **robô do Botmaker** (não da nuvem). Parado = robô parado. O cron da nuvem se vê por `evo_t` / `qdoc_t`.
- Logs: `/api/v4/accounts/<conta>/storage/kv/namespaces/<id do dinseguro_zap>/values/log%3Af2` (achar o id listando `/storage/kv/namespaces`).
- Mascarar CPF em tudo que mostrar.

### 2.2 Publicar a nuvem (a API de PUT dá 403 → é pelo editor do painel)
1. Fazer a mudança no `nuvem/worker.js` (e no `nuvem/port.js` se mexer no módulo de portabilidade), testar, commitar e dar push no main.
2. **Outras sessões publicam o tempo todo e o código no ar ≠ main.** Nunca colar o main inteiro. Publicar só o SEU trecho por cima do código vivo:
   - Gerar um arquivo de pares `[[âncora_antiga, texto_novo], ...]` (cada âncora tem que aparecer 1 vez só) em `tools/deploy/hunks-<nome>.json`, commitar e dar push.
   - Abrir `https://dash.cloudflare.com/2bd988c6cefd8274e2ef48653df97911/workers/services/edit/dinseguro-zap/production` e rodar:
```js
await (async()=>{const P=await (await fetch('https://raw.githubusercontent.com/atendimentodinseguro-pixel/dinseguro-robo/<COMMIT>/tools/deploy/hunks-<nome>.json')).json(); const A='/api/v4/accounts/2bd988c6cefd8274e2ef48653df97911/workers/scripts/dinseguro-zap';const t=await (await fetch(A+'/content/v2')).text();const bd=t.slice(0,t.indexOf('\r\n'));const i=t.indexOf('\r\n\r\n')+4;const j=t.indexOf('\r\n'+bd,i);let js=t.slice(i,j);window.__base=js.length; const res=[]; for (const [a,b] of P) { const n=js.split(a).length-1; res.push(n); if(n!==1) continue; js=js.replace(a,()=>b); } if(res.some(n=>n!==1)) return 'ancoras '+JSON.stringify(res); new Function(js.replace('export default {','const __W9 = {')); window.__novo=js; return 'ok base '+window.__base+' novo '+js.length+' linhas '+js.split('\n').length})()
```
3. Esperar o editor carregar (~20 s, ver a contagem de linhas no rodapé). Num lote só: clicar no cabeçalho (700,28) → `navigator.clipboard.writeText(window.__novo)` → clicar no editor (500,300) → Ctrl+A. Depois, **sozinho**, Ctrl+V (o colar demora; se der timeout do teclado, só esperar 40–60 s).
4. Conferir no rodapé que o número de linhas é o do `__novo` (se aparecer 1 linha ou texto estranho, outra sessão mexeu na área de transferência: NÃO implantar, colar de novo). Se aparecer "o arquivo é mais novo", Ctrl+S → Overwrite (só se o editor estiver com o vivo+patch).
5. Conferir que o vivo ainda tem o mesmo tamanho da base (`window.__base`) → `find` "Implantar button" → clicar → esperar 15 s → conferir `js===window.__novo` em `/content/v2` e a data do último deploy em `/deployments`.
6. Conferir a batida e as falhas no D1. Fechar a aba.
- Se a aba do editor congelar (tela cinza por mais de 1 min), fechar e abrir outra.

### 2.3 Funções do robô dentro da aba do Botmaker (para ler/agir sem abrir aba nova)
Na aba [ATENDIMENTO], achar o frame do robô:
```js
const W=[window,...Array.from(window.frames)]; let F=null; for(const w of W){try{if(typeof w.dinsCtx==='function'){F=w;break}}catch(e){}}
```
- `F.dinsVersao()` — versão do robô · `F.dinsPapel()` — papel da aba e abas vivas (atendimento/followup/vigia) · `F.dinsPapel('atendimento')` fixa o papel.
- `F.dinsCtx(hashDoChat)` — resumo da conversa (propostas no New Corban, nossa última, o que o cliente disse depois).
- `F.dinsBmGet('/messages?chat-id=<hash>&from=<ISO>')` — mensagens da conversa (ler de 10 em 10, a saída do javascript corta em ~1.000 caracteres).
- `F.dinsBmEnviar(hash, texto, true)` — manda mensagem pela API do Botmaker (passa pelo porteiro; ele recusa se a última mensagem já for nossa há pouco — aí ler antes de insistir).
- `F.dinsFcBeneficios(cpf)` e `F.dinsFcFicha(cpf)` — consulta no FullConsig pela aba do robô (nome, nascimento, mãe, benefícios, conta de pagamento; `outros` = demais benefícios).
- **Não digitar na caixa de mensagem do Botmaker na mão**: o robô troca de conversa no meio e a mensagem pode ir para o cliente errado (aconteceu em 13/12 e foi apagado antes de enviar). Se precisar, usar o `dinsBmEnviar` ou conferir a conversa por javascript imediatamente antes de clicar em enviar.

### 2.4 Contratos do cliente no FullConsig (rápido, 3 s)
Numa aba própria em `https://sistema.fullconsig.com.br/robots.txt`:
```js
fetch('/consulta/validaConsultaOffline',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded; charset=UTF-8','X-Requested-With':'XMLHttpRequest'},body:new URLSearchParams({valor:'<NÚMERO DO BENEFÍCIO>',nb:'true',id_data_campanha:''}).toString(),credentials:'include'})
```
A resposta `consulta` é HTML; as linhas `<tr>` trazem banco, nº do contrato, parcela, pagas/total e saldo. Fechar a aba no fim.

### 2.5 New Corban
- Pelo conector (MCP) funciona: listar/ver propostas, cliente, simular (FACTA refin, margem…), criar tabelas, consultar execução.
- **Refin INSS do C6 pelo conector NÃO funciona**: o conector sempre manda `await_authorization` e o C6 recusa. A nuvem faz pela API dela (REFIN_API, digita sozinha). Para fazer à mão, o caminho que funcionou em 13/12 (com autorização expressa do Rômulo, porque usa a sessão logada do New Corban no Chrome): aba em `romulorochadesouza.newcorban.com.br/ng/dashboard`, token em `localStorage.jwt_token`, chamar `https://apiv2.newcorban.com.br/api/v2/integrations/c6/simulate-refin` (contrato pelo número, `contracts:[{contract_number}]`, `simulation_basis:'by_installment_amount'`) e `/integrations/c6/send-refin`; acompanhar em `/integrations/executions/<id>` e `/integrations/operations/<id>`. O modo automático do Claude bloqueia esse uso de token sem autorização — **pedir a autorização no chat antes** ("Quer que eu use a sessão do New Corban do Chrome para…?").
- Tabela com cadeado/ausente: cadastrar você mesmo (`criar_tabelas`) — e agora a nuvem também cadastra sozinha (ver 3.6).

### 2.6 Abas do Chrome do atendimento — responsabilidade do Claude (Stefany 13/12: "quem deve abrir todas as abas é vc")
Lista oficial (regra 89): **Botmaker [ATENDIMENTO], [FOLLOW-UP] e [VIGIA]**, Zap Responder, Tarefas agendadas (claude.ai), WhatsApp Web, Multicorban, New Corban, FullConsig, Quali, C6 Autorizador, Daycoval. Happy só quando for usar.
- Ver quem está vivo: `F.dinsPapel()` (abas do Botmaker), `F.dinsZrFila().t` (Zap Responder), `F.dinsChamaVer().t` (Tarefas agendadas), `F.dinsConsultaViva()` (Multicorban), um `F.dinsFcBeneficios` de teste (FullConsig), `window.dinsQualiDocVer()` na aba do Quali (fila de anexar documento).
- Abrir Botmaker com papel: aba nova → `https://go.botmaker.com/robots.txt` → `sessionStorage.setItem('dins_papel','followup')` (ou `atendimento`/`vigia`) → `https://go.botmaker.com/#/chats` → ~25 s.
- **Cuidado com duplicata**: C6 Autorizador derruba a outra sessão ("Sua sessão foi encerrada por outra estação") — se já existe uma aba do C6 logada, NÃO abrir outra. WhatsApp Web: abrir uma segunda derruba a primeira — só abrir se tiver certeza de que não existe.
- Login: só clicar em Entrar com os dados já preenchidos pelo Chrome. Nunca digitar senha, nunca resolver reCAPTCHA. Token do Daycoval é da Stefany (só no 1º login da manhã).
- Em 13/12 as abas do Botmaker [ATENDIMENTO]/[FOLLOW-UP], Zap Responder, Quali e New Corban tinham morrido às 10:09 (robô parado, 18 clientes esperando, ordens paradas). Foram reabertas pelo Claude no grupo de abas dele — se elas sumirem, reabrir.

## 3. O que está NO AR (13/12 — tudo conferido no código vivo às 22:00 e 22:37)

### 3.1 Aumento de salário INSS (doc completo: `claude/AUMENTO-SALARIO-PRE-PROPOSTA.md` no projeto)
- Sem margem (consulta, extrato ou flash) → simula na Qualibank (tabela 617, margem de aumento) e manda a oferta com valor/parcela do banco. **Não põe 01 I e não encerra** a conversa. Com margem: oferta depois do pago (AUM_DEPOIS/AUM_JUNTO/bônus B509 — outra sessão).
- SIM → digita sozinha → link → etiqueta `05 A - Aumento link enviado`; assinou → `05 D - Aguardando aumento`.
- Fora: LOAS (87/88), invalidez e pensão < 45 (B508 — a Quali não faz pensão < 45, confirmado 13/12), **acima de 73 anos** (`AUM_IDADE_MAX`, padrão 73), teto do INSS.
- Só Qualibank até a FACTA soltar tabela de aumento (`AUM_FACTA = 1` traz a FACTA de volta).
- **Documento no Quali**: a pré-proposta do aumento no Quali sai com "documentos enviados pelo próprio cliente" ligado (`AUM_QDOC`, padrão ligado) — o cliente tira a foto do documento no próprio link. Nas outras propostas do Quali, nós anexamos (robô na aba do Quali; ordem `rb` da nuvem). A outra sessão acrescentou B515 (documento por nós para quem não consegue anexar no link).
- **Texto novo da oferta (Stefany 13/12 22:34, "a anterior poucas pessoas assinaram")** — sem "em 2027" e sem a linha "o dinheiro cai… entre janeiro e fevereiro"; o mesmo vale para o bônus e a oferta completa. A data só aparece depois do SIM (link, assinou, "quando cai?").
- Chaves: `AUM_ON`, `AUM_COM`, `AUM_FACTA`, `AUM_IDADE_MAX`, `AUM_QDOC`.

### 3.2 Robô 17.36 (hoje 17.38 com coisas de outra sessão)
- Pedido do agente sobre proposta que JÁ existe (número, assinou, averbou, quando cai, conferir no…) não abre consulta nova.
- O porteiro não manda link/oferta sozinho quando o cliente tem outra proposta assinada/andando ou 2+ propostas abertas de bancos diferentes (caso Luciana Chagas: link FACTA antigo de R$ 75 mil para quem já tinha assinado a C6). Desliga: GM `v1736_off = 1`.

### 3.3 Refin pela NOTA (Stefany 13/12 21:44: "conta da comissão + 20% do troco… para todos refin")
- Refin C6 pela API, e refin C6/FACTA dentro da portabilidade: tabela = **maior nota (comissão em R$ + 20% do troco)** entre TODAS, com ou sem carência. Sem comissão no arquivo → regra antiga (maior troco, sem carência).
- Comissão do refin no D1 (`kv` `com_port`, seção `refin`, carregada 13/12 21:50). O `gera_com_nuvem.py` agora grava a seção `refin` — nas próximas coletas ela vai junto.
- Chaves: `REFIN_NOTA = 0` volta à regra antiga; `REFIN_PESO_TROCO` troca o peso (0,2).
- Na **portabilidade** continua: entre bancos pela nota; dentro do mesmo banco pela maior comissão (regra da Stefany de 11/12). Ficou a pergunta se ela quer a nota também dentro do banco — **sem resposta**.
- O refin do C6 aceito pelo cliente é digitado pela API do New Corban desde 13/12 13:49 (`REFIN_API`, padrão ligado); o robô no Autorizador só se `REFIN_API = 0`.

### 3.4 Tabela não liberada → a nuvem cadastra sozinha (NC_AUTO_CAD)
- Toda simulação da nuvem pela API (refin, margem/novo, CLT, FGTS, qualquer banco) que volta com tabela `available_not_enabled`/ausente do New Corban → cadastra na hora, 1 vez por tabela (kv `nccad_…`), log + aviso ntfy. Fora: portabilidade (regra 51 já faz), aumento (módulo próprio), tabelas de RETENÇÃO. `NC_AUTO_CAD = 0` desliga.
- Cadastradas à mão em 13/12: C6 Refin 1 e Refin 2 (220056/72/74/76, 220058/78/80/82).

## 4. Casos de clientes de 13/12 (para conferir)
- **Aparecida de Fatima Barbosa** (CPF final 2618, benefício 1852722212): refin C6 **980545489** digitado 13/12 21:31 (Refin 3 sem carência, troco R$ 9.884,45, parcela R$ 385, 108x, telefone genérico 31 99999-9992 a pedido do Rômulo). Link: https://web.c6consig.com.br/YqWkYLwO4FMZ5bKY — o Rômulo encaminha à cliente. Acompanhar assinatura. (Pela nota, a melhor seria a Refin 3 90d; a proposta ficou como está.)
- **Vera Schirley Ewald** (CPF final 4953): FACTA refin só tem troco de R$ 153,76 (contrato 93169444) — não vale oferecer. Nada digitado.
- **Sanger Gismonti Dias** (aumento Quali QUA0003516287) e **Roque Valmor Poles** (Quali QUA0003516158, empréstimo novo): documentos anexados no Quali 13/12 11:13/11:14. Acompanhar.
- **Luciana Chagas** (Botmaker LK1X0M…): C6 980413815 aprovada, benefício novo, cai a partir de 14/12. A FACTA 125109149 de R$ 75.911,57 ficou aberta (vence sozinha; NÃO cancelar). O agente já pediu desculpas pelo link errado.
- Cliente de 78 anos (final 2768) recebeu oferta de aumento indevida em 13/12 09:39; registro dela posto em 'fim'. Se ela responder SIM, não digita.

## 5. Pendências
1. Conferir na 1ª pré-proposta Quali do aumento depois de 13/12 10:38 se o link pediu a foto do documento ao cliente.
2. Acompanhar se o texto novo da oferta do aumento (13/12 22:37) aumenta as assinaturas (contar SIM/assinou por dia na tabela `aum`).
3. Pergunta aberta à Stefany: nota (comissão + 20% do troco) também para escolher a tabela DENTRO do mesmo banco na portabilidade?
4. Pergunta aberta: tirar a data (janeiro/fevereiro) também das mensagens depois do SIM? (hoje fica no link, assinou e "quando cai?").
5. WhatsApp Web: em 13/12 não deu para saber se a aba estava viva; abrir só se confirmar que não existe.
6. Parâmetros do aumento: trocar quando saírem o mínimo oficial (fim de dezembro) e o INPC (janeiro).
7. FACTA soltar tabela de aumento → `AUM_FACTA = 1`.
8. Robô (aba do C6 Autorizador, caminho reserva do refin) ainda escolhe a tabela pela maior comissão, não pela nota — só importa se `REFIN_API = 0`.

## 6. Regras e permissões permanentes da Stefany (resumo)
- Sempre permitido: abrir arquivos que os clientes mandam; login nos sistemas clicando Entrar com os dados salvos; manter o login do C6 Autorizador (responsabilidade do Claude); Daycoval: token só de manhã (ela), depois o Claude entra sozinho.
- C6 pedindo documento e o cliente já mandou: conferir a foto e anexar no C6 na hora (foto ruim → pedir de novo).
- Todo caso que ela traz tem que ser levado até o fim (lista em `claude/DEMANDAS-ABERTAS.md`).
- Tabela com cadeado/nova no New Corban: o Claude cadastra sozinho.
- Trava/rede nova que age sozinha sobre cliente: 1 dia em "só anota" antes de ligar (B491). Publicação normal 1 vez por dia às 21h; de dia em ramo próprio; exceção para emergência com cliente parado ou pedido direto dela/Rômulo (B492).
- Digitação: sem endereço → FullConsig/Multicorban; banco recusou CEP/DDD → endereço padrão pelo DDD do celular; só o banco na ficha → conta padrão; nunca pedir ao cliente nome da mãe, número da casa ou bairro (mãe sem → NAO INFORMADO, número sem → 00, bairro/cidade pelo CEP ou NAO INFORMADO).
- Limite das 21h só para follow-up; responder quem está esperando pode depois das 21h. Sem mensagem proativa das 21h às 8h.
- Portabilidade: não perguntar comissão caso a caso — usar a nota. Refin C6 aceito: digitar sem esperar ordem.
- Proposta não assinada com conta errada: cancelar só no C6 e redigitar (B503). FACTA travada: o banco recusa sozinho — não perguntar a ela. Fora isso, **nunca cancelar proposta**.
- Nunca: digitar/imprimir senha, token ou segredo; resolver reCAPTCHA; mandar template do Zap para cliente; mostrar CPF sem máscara; inventar regra (faltou → perguntar à Stefany em 1 linha).
- Fechar as abas próprias no fim (exceto as abas fixas que o Claude reabriu e que estão rodando o robô).

## 7. Mensagem para começar o chat novo
Colar no chat novo (projeto NUVEM DINSEGURO, ou o projeto do atendimento da conta que for usar):

> Você está continuando o trabalho da nuvem da Dinseguro (worker dinseguro-zap na Cloudflare, robô no Chrome do atendimento). Antes de qualquer coisa, leia no GitHub `atendimentodinseguro-pixel/dinseguro-robo` (main) os arquivos `regras/PASSAGEM-CHAT-NUVEM-14-12.md` (inteiro) e o fim de `regras/PASSAGEM-ATUAL.md`; no projeto, `claude/AUMENTO-SALARIO-PRE-PROPOSTA.md`. Use só o Chrome do atendimento (deviceId 029ef019…). Responda em português, curto, e siga trabalhando sem parar quando eu disser "me fala e segue". Primeiro confira se as abas do robô estão vivas (seção 2.6) e me diga em 3 linhas o estado.
