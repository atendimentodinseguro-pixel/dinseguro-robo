# PASSAGEM — chat "IA DE ATENDIMENTO" (conta 1), segunda 14/12 a quinta 17/12/2026 09:2x

Versão pública (sem CPF e sem telefone de cliente). A versão completa está no projeto IA DE ATENDIMENTO da conta 1: `claude/PASSAGEM-CHAT-IA-ATENDIMENTO-14-a-17-12.md`.
O estado da NUVEM (o que está no ar, B-números, chaves) continua sendo registrado em `regras/PASSAGEM-ATUAL.md` — ler as entradas de 14/12 em diante ANTES de mexer. Muita coisa foi publicada por outras sessões da conta 1 depois do que está aqui (B595–B621, robô 17.41/17.42, migração do Botmaker para o Zap B613c, 30 departamentos novos no Zap).

## 0. Regras que valem a partir de agora (Stefany)
1. **ABAS (14/12 09:34):** o Chrome do atendimento é compartilhado. Cada chat só abre a SUA aba de trabalho (portal do banco), dentro do próprio grupo, e fecha no fim. **Nunca abrir:** Botmaker (nenhuma aba, nem robots.txt), WhatsApp Web, Zap Responder, Tarefas agendadas, C6 Autorizador, Daycoval, Multicorban, FullConsig, Quali, New Corban Propostas. Dado de cliente → New Corban pela API (conector), sem tela. (Erro meu de 14/12 09:19: abri todas essas abas; não repetir.) A aba do painel da Cloudflare não está na lista: pode abrir uma própria para publicar e fecha no fim.
2. **INSS sem benefício passa pelo CLT antes do 07 (15/12 20:33):** CPF que existe mas não é de aposentado/pensionista → consulta CLT pela API antes de etiquetar 07. Tem CLT → atendimento CLT normal. Não tem → mensagem padrão do 07 + etiqueta 07 + fecha. (No ar desde 15/12 20:55; B602 de 16/12 ligou para todos.)
3. **Sem vínculo de carteira não recebe a selfie do C6 (15/12 20:39):** FACTA respondeu "não possui vínculo empregatício ativo" → não manda o link do C6, vai direto para o final. Chave `CLT_SEMVINC = 0` volta ao antigo.
4. **Login do C6 por cliente no CLT:** a autorização (selfie) fica presa ao LOGIN. Trocou de login = o cliente faz a selfie de novo. O link do C6 vale 30 min. O aceite do Presença vale ~45 dias.

## 1. O que foi feito, dia a dia

### Segunda 14/12
- **Fluxo CLT pelo CPF** (pedido 16:20): documento `claude/FLUXO-CLT-SO-CPF-14-12.md` no projeto IA DE ATENDIMENTO (passo 0 ficha sem perguntar → passo 1 consulta silenciosa → um link de autorização por vez → oferta → próximo banco → 07). Aprendido nos testes: C6 e Presença exigem nome, nascimento e telefone; FACTA exige o nascimento e tem consulta offline (`employment_source: offline`) sem autorização; oferta CLT muda no mesmo dia; FACTA recusa telefone repetido.
- **Login novo do C6 no New Corban: 09926971660_005279** (o antigo é 02267367688_005279). Teste CLT com o login novo gerou link de selfie novo (não aproveita a selfie do login antigo); o link venceu sem selfie.
- **Botão clicável no Zap (21:52):** pela API/MCP a mensagem comum não tem botão; botão só por modelo (template) aprovado — que está proibido para cliente — ou etapa "menu" de um bot do Zap (aparência no WhatsApp só testando). Ficou sem decisão.
- Cliente do C6 que fez a selfie e precisava mandar o RG estava no Botmaker (não no Zap) → passado para o chat do atendimento.

### Terça 15/12
- **Cliente CLT no Botmaker:** CLT no Botmaker segue a regra antiga B135 (sem simulação: link do consignado privado + 07 + fecha). Houve uma consulta CLT pela API às 18:53 (usuário "Elizete" = a API) para um CPF desse horário: Presença matrícula inativa, FACTA política de crédito, C6 esperando selfie no login antigo.
- **Regra nova INSS → CLT antes do 07 PUBLICADA às 20:55** (commit `bcf98fb`; pares `nuvem/pairs-inss-clt.json` no branch deploy-tag-aum; publicado por cima do ar que já tinha o B574; 4.916 linhas, 45 bindings + `INSS_CLT_FONES`). Funções `inssCltLigado`, `cltDoInss` (no f1Roda, antes do desfecho do não localizado) e o ramo `C.inss` no `cltSemMargem` (sem crédito → F1_SEM_BEN + etiqueta 07 + card "07 Não identificado" + fecha, sem oferta do FGTS). Chaves: `INSS_CLT` (0 desliga), `INSS_CLT_07` (0 volta ao texto do CLT), `CLT_SEMVINC` (0 volta a mandar o C6). Testes: teste_clt 115/0 (9 novos SV/IC); teste_f2 sem falha nova (S36 roda com INSS_CLT=0).
- **Caso de teste (cliente do Zap, 15/12):** CPF sem benefício do INSS; FACTA "sem vínculo empregatício ativo", Presença "matrícula não encontrada". Como a nota "PEDIDO À NUVEM" só é lida até 20 min depois de uma chamada do agente, o teste não rodou sozinho → encerramento feito à mão às 21:01 (mensagem padrão do 07, etiqueta 07, card 07, conversa fechada).

### Quarta 16/12
- **C6 Autorizador caindo no Chrome (10:52):** o login do Autorizador guardado na nuvem (`C6_LOGIN`/`C6_SENHA`) só é usado no teste manual de portabilidade (pedido `c6port_pedido` no KV) — não fica tentando entrar; dá para desligar com `C6WEB = 0` sem perder nada. **Causa provável da queda:** a API do New Corban entra no C6 com o usuário **02267367688_005279** (`F2_LOGINS.c6` e `CLT_LOGIN.c6` no worker) o dia todo (16/12: 16 clientes, lote da madrugada + manhã; no CLT, consulta de minuto em minuto por 30 min). Se o Chrome usa o mesmo usuário, cada entrada da API derruba a tela. Saída: separar usuários (Chrome com um, nuvem/New Corban com o outro — 09926971660_005279). **PENDENTE:** a Stefany dizer qual usuário aparece no topo do Autorizador do Chrome. Nada foi mudado.
- **PDF da conversa a partir da exportação do Zap (22:47):** a Stefany mandou a exportação em texto do Zap ("ZT-23 romulo conversas 2026-06 a 2026-12", 7 arquivos .txt por mês, 6.265 conversas). Gerei 3 PDFs de teste no modelo do PDF da conversa (cabeçalho, telefone completo, nosso número, balões, separador por dia, SEM nota interna, links clicáveis). Gerador: `tools/zr_pdf_exportacao.py` (`python3 tools/zr_pdf_exportacao.py <pasta dos .txt> <id1,id2> <pasta de saída>`; precisa de reportlab). Limites: disparos vêm sem texto na exportação ("[Mensagem template sem conteúdo exportável]"); fotos/PDFs do cliente entram só como link porque o host s3.zapresponder.com.br é bloqueado no ambiente do Claude (liberar em Configurações → Capacidades para embutir); emojis são tirados. **PENDENTE:** a Stefany aprovar o modelo e dizer se gera de todas as conversas ou só das com proposta.

## 2. Pendências (para o Claude 2 continuar)
1. **C6 Autorizador:** perguntar qual usuário está no Chrome. Se for 02267367688 → separar (trocar `F2_LOGINS.c6`/`CLT_LOGIN.c6` para 09926971660_005279 na nuvem, ou o Chrome passa a usar o novo). Atenção: no CLT a autorização é por login (quem fez selfie no antigo refaz). Mudança de código só com o OK dela.
2. **PDF da exportação do Zap:** esperar a aprovação dos 3 PDFs; depois gerar em lote (pasta por cliente) e, se ela liberar o host do S3, embutir imagens e documentos.
3. **Fluxo CLT — decisões em aberto** (doc FLUXO-CLT-SO-CPF-14-12): ordem dos bancos; login do C6 para cliente novo. O nascimento provisório já é usado pela nuvem (`CLT_NASC_PAD` 2000-01-01).
4. **CLT no Botmaker** (regra B135 antiga): a Stefany ainda não disse se o CLT do Botmaker também deve ser simulado. Com a migração do Botmaker para o Zap (B613c, 16/12 23:52) isso pode perder o sentido — conferir.
5. **Botão no Zap:** sem decisão (template proibido para cliente; bot "menu" só com teste no número de teste).
6. **Histórico do GitHub:** um CPF de teste ficou no histórico de versões do repositório público (passagem CLT de 13/12). Apagar exige reescrever o histórico — só com OK da Stefany e fora do horário de publicação.

## 3. Como trabalhar (o que já é combinado)
- Responder sempre em português, curto, sem termo técnico.
- Publicar a nuvem: baixar o que está no AR, aplicar só a mudança (pares/hunks), conferir que as chaves das outras sessões continuam, OK da Stefany antes de Implantar, conferir depois (linhas, bindings, AG_CONTA). O ar muda entre a preparação e o "sim" — refazer em cima da versão nova se mudou (aconteceu em 15/12).
- Registrar cada publicação em `regras/PASSAGEM-ATUAL.md`.
- Nunca digitar senha; nunca mandar modelo (template) para cliente; nunca abrir as abas proibidas.
