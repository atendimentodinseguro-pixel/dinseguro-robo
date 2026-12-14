# PASSAGEM COMPLETA — chat "CLT + FGTS na nuvem / aumento / tabelas" (conta 2, 12–14/12/2026)

> Escrita em 14/12 09:10 a pedido da Stefany, porque este chat ficou sem token. Quem pegar daqui continua EXATAMENTE do mesmo jeito: mesmas regras, mesmo método de publicar, mesmas chaves. Nada de mudar o jeito de trabalhar.

---

## 0. PROMPT PARA COLAR NA CONTA NOVA (primeira mensagem do chat novo)

```
Você é o Claude da Dinseguro (projeto NUVEM DINSEGURO). Responda sempre em português, curto e direto (a Stefany escreve por voz, com erros de digitação).
Antes de qualquer coisa:
1) Clone o repositório atendimentodinseguro-pixel/dinseguro-robo (use add_repo se não estiver na sessão) e leia, nesta ordem:
   regras/PASSAGEM-CHAT-CLT-13-12.md (esta passagem), regras/PASSAGEM-ATUAL.md (fim do arquivo = o mais novo),
   regras/CLT-FGTS-FLUXO-NUVEM.md, regras/RESPOSTA-RAPIDA-AGENTE.md e regras/REGRAS-ESSENCIAIS-AGENTE.md.
2) Siga o método de publicar da seção 3 desta passagem à risca (sempre aplicar os seus trechos sobre o que está NO AR, conferir SHA antes e depois).
3) Nunca publique sem o OK da Stefany (o modo automático bloqueia o "Implantar" sem o OK dela).
Diga "pronto, li a passagem" e o que está pendente (seção 6).
```

Para logar: abrir o claude.ai na conta 2, entrar no projeto **NUVEM DINSEGURO**, abrir chat novo e colar o prompt acima. Conectores que precisam estar ligados no chat: **New Corban** (MCP), **Zap Responder** (MCP), **Claude in Chrome** (para o painel da Cloudflare e o D1), GitHub (repositório acima). O Chrome precisa estar logado na Cloudflare da conta atendimento.dinseguro (conta Cloudflare `2bd988c6cefd8274e2ef48653df97911`).

---

## 1. Regras que não mudam (segurança)

- Nunca digitar/mostrar senha, token, chave do Botmaker ou o caminho secreto do worker. Se o Botmaker der 401 que não passa sozinho → avisar a Stefany para gerar chave nova (não mexer em chave).
- Repositório é PÚBLICO: nada de nome, telefone, CPF, conta ou % de comissão de cliente nos arquivos. CPF de cliente nunca em comando de shell nem em arquivo. No chat com a Stefany pode escrever o CPF inteiro.
- Nunca cancelar proposta assinada. Mensagem proativa só das 8h às 21h. Mensagem fora do padrão para cliente → OK dela.
- Toda mudança no worker: **chave para desligar (env) + teste**. Publicar só com OK dela.
- A flash da Multicorban é paga: não ampliar o uso.
- Outras sessões também publicam o worker. **Nunca publicar um commit antigo por cima do que está no ar**: sempre baixar o que está no ar e aplicar só os seus trechos (seção 3).

---

## 2. Onde fica tudo

| O quê | Onde |
|---|---|
| Worker (a nuvem) | Cloudflare, worker `dinseguro-zap`, arquivo único `nuvem/worker.js` no repo |
| Testes (de mentira, sem envio) | `nuvem/teste_clt.mjs` (CLT/FGTS), `nuvem/teste_aum.mjs`, `nuvem/teste_aumdep.mjs`, `nuvem/teste_f2.mjs` (INSS) — rodar com `node --no-warnings nuvem/<teste>.mjs` |
| Base de referência dos testes (14/12) | teste_clt **106 certos · 0 errados**; teste_aum **54 · 2** (D04/D05 já erravam antes); teste_aumdep **7 · 0**; teste_f2 ~17 FALHOU já existentes (os DOCRB variam com o horário) — o que vale é **não aparecer falha NOVA** (comparar a lista de FALHOU com e sem a sua mudança: `git stash` → roda → `git stash pop` → roda → `diff`) |
| `nuvem/port.js` | cópia idêntica de um bloco do worker (portabilidade). Mudou o bloco no worker → mudar igual no port.js (o teste_f2 confere) |
| Banco D1 | `dinseguro-kv` (id `72191519-6a9e-4aa0-867f-52413c3a9c0c`). Tabelas: `clt (fone, st, t, v JSON)` = fluxo CLT por telefone; `f2` = pedidos INSS; `falhas (id, t, cat, linha)`; `env` (trava de mensagem repetida no dia); `kv` |
| Consultar o D1 | Chrome → `dash.cloudflare.com/<conta>/workers/d1/databases/<id>/console` → `find "Console textbox for SQL queries"` → clicar → digitar o SQL → Enter → `get_page_text`. (A API do D1 pelo fetch do painel dá 403; só pelo console.) |
| Regras do agente | `regras/RESPOSTA-RAPIDA-AGENTE.md` (cópia também no projeto em `claude/RESPOSTA-RAPIDA-AGENTE.md` — atualizada em 13/12 18:40) |
| Passagem geral | `regras/PASSAGEM-ATUAL.md` — escrever lá uma entrada a cada publicação |

---

## 3. COMO PUBLICAR (método que funciona — seguir à risca)

A API de publicar dá 403; publica-se pelo editor da Cloudflare no Chrome.

1. Commit da mudança no `main` (testes rodados). Gerar os **pares de troca** (trecho antigo → trecho novo) do seu commit com `difflib` (linhas inteiras; para inserção, pegar 1 linha de contexto antes) e salvar como JSON num commit do branch `deploy-tag-aum` (ex.: `nuvem/pairs-<nome>.json`). Anotar o SHA do commit.
2. Abrir `https://dash.cloudflare.com/2bd988c6cefd8274e2ef48653df97911/workers/services/edit/dinseguro-zap/production`.
3. No `javascript_tool` da aba:
   - baixar o que está NO AR: `fetch('/api/v4/accounts/<conta>/workers/scripts/dinseguro-zap/content/v2', {headers:{'x-cross-site-security':'dash'}})`, pegar o corpo entre o primeiro `\r\n\r\n` e o último `\r\n--` → `window.__liveN`;
   - baixar os pares do GitHub raw pelo SHA e aplicar um a um: **cada trecho antigo tem que aparecer EXATAMENTE 1 vez** (resultado `[1,1,1…]`); se der 0 ou 2, parar e ver o que mudou no ar;
   - conferir que o código novo carrega: `await import(URL.createObjectURL(new Blob([s],{type:'text/javascript'})))` → `default.fetch` é function;
   - conferir que as chaves das outras sessões continuam no código (`CLT_CPFRE`, `CLT_TOQAG`, `CLT_LIVRE`, `C.ex.c6s`, `so_tag_aumento`, `CAD_PADRAO`…);
   - `window.__novo = s` e criar um botão amarelo "COPIAR" (`position:fixed;top:5px;left:600px`) cujo clique faz `navigator.clipboard.writeText(window.__novo)` e muda o texto para "COPIADO".
4. Esperar o editor carregar (às vezes 1–2 min, "Carregando painel…"). Clicar no COPIAR (636, 24) e **conferir pelo JS que o botão diz "COPIADO"** (uma vez a cópia falhou e colou a área de transferência dela).
5. Clicar no editor (600, 360) → `ctrl+a` → `ctrl+v`. O editor CONGELA (tela cinza, erro de CDP timeout) — normal. Esperar 1–2 min e tirar print: tem que aparecer o arquivo com a **última linha = número de linhas do `__novo`**.
6. Antes de implantar, conferir de novo se o ar não mudou (`body === window.__liveN`). Mudou → refazer o passo 3 em cima do novo (aconteceu 2× em 13/12).
7. Clicar **Implantar** (1458, 79). Esperar 15 s.
8. Conferir: baixar o conteúdo no ar de novo → `body === window.__novo` (SHA-256 igual), nº de linhas, `/settings` com **44 bindings**, `CLT_DIG = teste`, `const TESTE = ` aparece 1 vez.
9. Escrever a entrada na `regras/PASSAGEM-ATUAL.md` (SHA, linhas, o que entrou) e dar push. Fechar a aba.

⚠ O modo automático bloqueia o clique em Implantar se a Stefany não deu o OK explícito para aquela publicação.

---

## 4. O que está NO AR (último conferido: 13/12 18:40, SHA `e256f6f0…`, 4433 linhas, 44 bindings)

Depois disso outras sessões publicaram mais coisa (refin pela nota, B514–B516, texto do aumento — ver fim da PASSAGEM-ATUAL). Antes de mexer, baixar o que está no ar e conferir que as chaves abaixo continuam no código.

### CLT / FGTS (crédito do trabalhador) — tudo deste chat
| Chave (env) | Padrão | O que faz |
|---|---|---|
| `CLT_DIG` | `teste` | a nuvem digita a FACTA sozinha (fase 2) só nos números de teste. `1` = todos (só com OK da Stefany depois do teste com oferta FACTA) |
| `CLT_MODELO` | ligado | oferta no **modelo do concorrente, 2 mensagens separadas**: "Encontramos um valor disponível 😀 / Operação: Margem Livre / Valor liberado / Valor parcela / Prazo / Banco / 1ª parcela / Parcelas descontadas direto do contracheque" + "Para prosseguir com a operação, envie os seguintes dados: Endereço completo… Dados bancários…". FGTS: "Antecipação do FGTS", sem parcela |
| (toques) | — | sem resposta: **1 h** depois → "{nome}, conseguiu ver a simulação…"; **8h10 do dia seguinte** → "Bom dia, {nome}! Ficou alguma dúvida…"; **+2 h** → mensagem de encerramento (F2_TENC) e fecha. Só 8h–21h; mais de 23 h sem o cliente escrever → fecha sem mensagem |
| `CLT_TOQAG` | ligado | dúvida do cliente depois da oferta vai ao agente, mas o cliente **continua nos toques** (contam da última mensagem dele). Antes ia para 'agente' e os toques paravam (Stefany 13/12 17:22) |
| `CLT_CPFRE` | ligado | CPF de novo depois da oferta (o bot do Botmaker recomeça e pede CPF): mesmo CPF com oferta < 12 h → **reenvia as 2 mensagens**, sem agente; CPF diferente/oferta velha → consulta nova |
| `CLT_LIVRE` | ligado | oferta, pedido dos dados, toques e reenvio do CLT passam pela trava de "mensagem repetida no mesmo dia" |
| `CLT_C6_SONDA` | ligado | a consulta pergunta também ao **C6 sem selfie** (`skip_authorization`). Já autorizado com oferta → entra na escolha (ordem C6 → FACTA → Presença); sem autorização → segue igual (selfie só se FACTA e Presença não aprovarem). Espera o C6 até 90 s. Se o C6 devolver link mesmo assim, NÃO manda e grava "ATENÇÃO" no histórico — conferir no 1º caso real |
| (reenvio do modelo) | — | "oi"/cumprimento ou mensagem de outro canal com oferta aberta → reenvia o modelo (até 2×) |
| (parcela Presença) | — | a Presença devolve `installment` (não `installment_amount`); tabela "available_not_enabled" → oferta sem parcela vai ao agente com "⚠ TABELA NÃO HABILITADA" |
| conta | — | pedir conta com o texto da resposta rápida **08** (sem PIX, igual INSS). Sem pedido de documento CLT1 |
| reinício | — | CPF novo depois do fluxo encerrado → consulta nova; agente não é chamado de novo em menos de 2 min (debounce) |
| `CLT_8H` | — | consulta das 7h30 segura o resultado até 8h |

### Aumento de salário (INSS)
- `AUM_TAG_AG` (ligado): quando o cliente **assina** a pré-proposta do aumento → Botmaker recebe a intenção **`so_tag_aumento`** (tag `Aumento_sal_aguarda_desbloqueio`) e o Zap a etiqueta **`Aumento_sal_aguarda_desbloq`** (id `6b1ea7722d532a3a48919cf8`, junto com "05 D"). Com essa tag a nuvem nunca manda sem margem / n30 / oferta nova.
- `AUM_DEPOIS_CONFERE` (ligado): antes de oferecer o aumento "depois", confere no New Corban se há proposta criada desde então (caso Sanger 13/12: assinou e recebeu "sem margem" por engano).

### Padrão de cadastro — TODOS os produtos (`AG_CADPAD`, ligado)
Nunca pedir ao cliente nome da mãe, número da casa, bairro, cidade, UF. Mãe → **NAO INFORMADO**; número → **00**; bairro/cidade que o CEP não trouxer → **NAO INFORMADO**. Só CEP e conta. Vai no fim de todo texto ao agente (antes da linha "Sessão:") e nas digitações da própria nuvem (INSS, portabilidade, refin, CLT FACTA). Regra escrita em `RESPOSTA-RAPIDA-AGENTE.md`.

---

## 5. New Corban — tabelas (13/12)

- CLT Presença cadastradas: **11967** (36x), **11970** (36x Especial), **11968** (24x), **11969** (24x Especial) — banco 3299, produto 13, convênio 54451. Já existiam: Presença **12726** (48x Prime) e FACTA **71978** (CLT NOVO PREMIUM SB).
- C6 **800015/800016/800017** e PAN **577007** (Crédito do Trabalhador): estavam ocultas e no produto Margem Livre → exibidas e passadas para o produto 13.
- Stefany pediu "sim e ative": **todas as 73 tabelas ocultas de INSS foram exibidas** (0 de 197 ocultas) e ligado o coeficiente online na FACTA 69400 e 66141. Lista de ids para desfazer está na PASSAGEM-ATUAL (13/12 19:55). Acompanhar se tabela antiga (invalidez/carência) começar a aparecer nas ofertas.
- **FGTS: nenhuma tabela cadastrada** (FACTA produto 7/convênio 100000, C6). Cadastrar o código que aparecer na 1ª simulação com "TABELA NÃO HABILITADA".
- Nenhuma regra de comissão nas tabelas de CLT (a tabela cadastrada basta para liberar; comissão só se a Stefany passar os %).

---

## 6. PENDENTE (continuar daqui)

1. **Teste da fase 2** (a nuvem digitando FACTA sozinha) com um CPF que tenha oferta FACTA no número de teste → depois `CLT_DIG=1`, só com OK da Stefany.
2. Confirmar no **1º caso real do C6 sem selfie** que não saiu link (procurar "ATENÇÃO" no histórico da tabela `clt`).
3. Confirmar na 1ª simulação aprovada da Presença que as tabelas 11967… saem **sem** "TABELA NÃO HABILITADA".
4. FGTS: cadastrar as tabelas quando aparecerem; conferir a tabela/produto do C6 CLT na 1ª oferta real do C6.
5. Intenções de encerramento do CLT no Botmaker (fechar_04_n etc.) — ainda não feitas.
6. Atualizar o doc do projeto `claude/CLT-FGTS-FLUXO-NUVEM.md` com: modelo do concorrente, toques, CLT_TOQAG, CLT_CPFRE, CLT_LIVRE, C6 sem selfie, padrão de cadastro (o `regras/CLT-FGTS-FLUXO-NUVEM.md` do repo também).
7. A palavra **ZERAR** no celular de teste não limpa a tabela `clt` — para zerar um CPF de teste no CLT: `delete from clt where fone = '<fone>'` no console do D1 (feito em 13/12 13:22 a pedido dela). Oferecido incluir no ZERAR; ela não respondeu.
8. Caso de teste número de teste da Stefany / CPF (CPF de teste da Stefany): a Presença passou a recusar ("política de crédito") às 18:48 — nada a digitar.
9. Tags erradas de sem margem no chat da Sanger (Botmaker) — só tirar se ela pedir.
10. Branches velhos `deploy-clt-fase2`, `deploy-clt-08`, `deploy-clt-parcela` podem ser apagados (daqui não dá).

---

## 7. Commits deste chat (todos no main)

`307c71e` reinício depois de encerrado · `15ec296` debounce do agente · `7c2aef4` aumento confere New Corban · `ae7c9c7` modelo do concorrente + toques · `679b9dd` parcela da Presença · `a53546e` reenvio do modelo · `045e42f` guarda da tag do aumento · `49b7c19` tag na assinatura (so_tag_aumento) · `ba6d355` C6 sem selfie · `10f740c` CLT_LIVRE · `3c087cf` CLT_CPFRE · `d529500` CLT_TOQAG · `75a6cba` AG_CADPAD (padrão de cadastro). Pares de deploy no branch `deploy-tag-aum` (`nuvem/pairs-*.json`).

## 8. Armadilhas que já aconteceram

- Outra sessão publicou por cima e **apagou o CLT_CPFRE** (13/12 ~17h) → sempre aplicar sobre o que está no ar e conferir as chaves.
- Editor da Cloudflare congela depois do ctrl+v: esperar; não navegar (abre o "Sair do site?" e trava). Se travar de vez: fechar a aba e abrir de novo.
- Botão COPIAR: sempre conferir "COPIADO" antes do ctrl+v.
- Teste no Botmaker: o bot do Botmaker refaz a pergunta de emprego e pede o CPF de novo — a nuvem agora trata (CLT_CPFRE).
- Trava de mensagem repetida no mesmo dia (`env`) segura texto igual já enviado no dia — no CLT ela é liberada (CLT_LIVRE); nos outros fluxos continua.
