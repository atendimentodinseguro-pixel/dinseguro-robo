# PASSAGEM DE ATENDIMENTO — CONTA 2 → CLAUDE 1 (07/12/2026, 09:15)

> Passagem antiga, guardada como histórico. A passagem em vigor é `regras/PASSAGEM-ATUAL.md`. Em 09/12/2026 os nomes, telefones e números de proposta de clientes foram trocados por marcações, porque este repositório é aberto.

Leia este arquivo inteiro antes de agir. Depois, só o que o caso pedir.

## Onde está tudo
- Repositório: `atendimentodinseguro-pixel/dinseguro-robo` (branch `main`).
  - `regras/RESPOSTA-RAPIDA-AGENTE.md` e `regras/REGRAS-ESSENCIAIS-AGENTE.md`: o que o agente lê primeiro. Prioridades 01, 01b, 02 e 03 no topo.
  - `regras/REGRAS-POR-SITUACAO-*.md`: regras completas por situação.
  - `nuvem/worker.js`: a nuvem (Cloudflare, worker `dinseguro-zap`). Testes: `node --no-warnings nuvem/teste_f2_hora.mjs` (hoje **837 certos · 0 errados**).
  - `dinseguro-core.js`: o robô (Tampermonkey), versão **16.24**.
- Publicar a nuvem: aba própria em dash.cloudflare.com → Workers → dinseguro-zap → editar → colar o `worker.js` do commit → Implantar → "Version saved". Robô novo: F5 nas abas do Botmaker e do C6.

## Regras de segurança (sempre)
- Nunca digitar nem imprimir senha, token, chave ou o caminho secreto do worker. Login só clicando Entrar/Conectar com os dados salvos.
- Nunca cancelar proposta. Modelo (template) do Zap proibido para cliente. Sem mensagem proativa das 21h às 8h.
- Não navegar, recarregar nem fechar as abas fixas; trabalhar em aba própria e fechar no fim.
- Proposta de verdade em teste só com o OK da Stefany na hora. CPF de cliente em teste só com OK. No chat com a Stefany o CPF vai inteiro, sem máscara (corrigido por ela em 10/12 12:40); no repositório aberto continua proibido.
- Regra nova nenhuma inventada: copiar do robô/regras; faltou → perguntar à Stefany em 1 linha.
- **Não abrir aba nova do Botmaker**: o robô marca na hora como [ATENDIMENTO]/[FOLLOW-UP]/[ROBO] e pode atrapalhar. Para ler uma conversa do Botmaker, pedir à Stefany para abrir na aba [ATENDIMENTO].
- Antes de responder cliente, ler as últimas mensagens e notas: o agente da nuvem também atende e pode já ter respondido.

## O que mudou em 06/12 (já publicado)
1. **Prioridade 03 — negociação final, fechar hoje** (caso cliente): acolher → contorno pelo motivo → urgência honesta (o valor garantido é o de hoje; taxa, margem e bloqueio podem mudar; adiantar parcela tira os juros) → "vamos fazer agora?" com o link. Data só depois de 2 tentativas.
2. **01b — "aprovado" só com status de aprovado NO BANCO** (caso cliente): assinou ≠ aprovado. C6: AGUARDA DESBLOQ / ENTRANTE / AVERBE; FACTA: DATAPREV AUTORIZADO / averbação. Documento pendente → pedir o documento (CLT1). A nuvem já faz assim.
3. **C6 aprovou depois de assinar → a nuvem avisa** (com a data, se benefício novo), uma vez. O agente vê o status real do C6 pelo New Corban (`bank_status_description`).
4. **Robô 16.24**: lê TODAS as páginas da esteira do C6 (lia só a 1ª); Autorizador deslogado → clica Entrar; não manda link de proposta parada quando outra do mesmo CPF (C6) já foi assinada; meses da 1ª parcela vêm da nuvem.
5. **1ª parcela = o mês que a nuvem informa** (hoje **fevereiro/2027** normal e **maio/2027** com carência), também para proposta digitada antes e não assinada. Nunca abril/janeiro. Toda chamada do agente traz "1ª PARCELA HOJE".
6. **CNPJ**: cliente pediu → "o CNPJ aparece no próprio link da proposta, durante a assinatura" + o link. Nunca prometer mandar depois.
7. **"Já desbloqueei"** → pedir o *extrato de empréstimo* do Meu INSS tirado hoje, **em PDF**, e conferir.
8. **Agente que fica esperando cliente**: fecha com 10 clientes; de dia fica aberto até 2 h sem cliente, à noite fecha com 15 min; teto 3 h; outra sessão só abre se o cliente esperar 90 s na fila (variáveis AG_MAXN, AG_OCIO_DIA_MIN, AG_OCIO_NOITE_MIN, AG_VIDA_MIN, AG_NOVA_S).

## Webhook do New Corban (07/12, já no ar)
- Webhook #115 no New Corban → `https://dinseguro-zap.dinseguro.workers.dev/nc/webhook` (todos os eventos, todas as origens, todas as credenciais).
- O aviso só acorda a nuvem: em proposal.* ela roda o acompanhamento de assinatura/aprovação na hora (relê pela API, não confia no aviso). Conferência de sempre continua como reserva.
- Segredo em NC_WH_SECRET (Cloudflare, colado pela Stefany; ninguém vê). Assinatura conferida (padrão whsec_): ping de teste chegou com assinatura ok.
- Ver os últimos avisos (sem dado de cliente): abrir o mesmo endereço no navegador (GET). NC_WH=0 desliga; NC_WH_EXIGE=1 recusa aviso sem assinatura válida.
- Falta conferir: se mudança de status no banco (FACTA 266, aprovação C6) gera proposal.status_changed.

## Pendências (em ordem)
1. **cliente** (Botmaker, C6 [número removido], R$ 20.048,42): APROVADA no C6 (aguarda desbloqueio entrante) desde 06/12 19:27 e recebeu "em análise". Benefício novo → a nuvem deve mandar hoje a partir das 8h o aviso de aprovado com a data **14/12/2026**. Conferir se saiu; se não, mandar o texto padrão de APROVADO (RESPOSTA-RAPIDA).
2. **cliente** (Zap, C6 [número removido], R$ 29.657,37): desistiu por causa da data 26/01; mandamos correção (não estava aprovado) + contorno + CLT1. C6 em PENDENTE DOCUMENTOS. Chegou documento → conferir e anexar no C6 na hora. Não cancelar.
3. **cliente** (Botmaker, C6 [número removido], R$ 24.890,62): assinou; IN100 da Quali deu "benefício bloqueado devido à transferência de benefício". Pedido o extrato de empréstimo em PDF. Conferir quando chegar.
4. **cliente** (Zap, FACTA [número removido], R$ 36.139,06): FACTA devolveu "266 – benefício bloqueado para empréstimo pelo beneficiário" (05/12 17:36 e 06/12 06:39); janela do Zap fechou 06/12 15:36. Stefany liga: [telefone removido]. Proposta à Stefany (sem resposta ainda): nuvem ler o "266 – benefício bloqueado" da FACTA e mandar na hora a explicação + vídeo do desbloqueio.
5. **cliente** (Zap): agente prometeu o CNPJ "com a simulação de abril" e não voltou → responder com a regra do CNPJ e o mês de maio.
6. **cliente** (Zap, FACTA [número removido]): ouviu "1ª parcela só em abril" → corrigir para maio.
7. **cliente** (Botmaker, FACTA [número removido], R$ 10.093,50): mandada a negociação da Prioridade 03 em 06/12 13:10; retorno combinado 22/12 10h. Proposta com conta aleatória.
8. **Bot da Sara no Botmaker** ainda mostra janeiro/abril na simulação → trocar no fluxo do Botmaker (fora do nosso código).
9. Perguntar à Stefany o **dia do corte** do mês da 1ª parcela (F2_CORTE_DIA) para a virada ficar automática.
10. Lembrete automático de link do robô (o que sai sem o cliente escrever) ainda não confere C6 assinado do mesmo CPF.
11. **Daycoval**: hoje pediu token de validação no login (app do celular da Stefany).
12. **Segunda 08/12 após 11h**: terminar com a Stefany o estudo de portabilidade/refin (FACTA refin com contrato antigo, port múltipla FACTA, Quali, C6, usuário C6 dedicado à nuvem) — `claude/ESTUDO-PORTABILIDADE-REFIN-NUVEM.md` no projeto da conta 2.

13. **cliente** (Zap, contato salvo com outro nome, C6 [número removido] + FACTA [número removido]): disse que assinou 07/12 10:25 pelo celular do esposo, mas às 11h o C6 seguia AGUARDA FORM DIG WEB e a FACTA pendente. Pedido print da última tela + reenviado link C6 (11h). Benefício novo: sem desbloqueio; não prometer dinheiro hoje.
14. **cliente** (Botmaker, tel. [telefone removido], C6 [número removido], R$ 24.890,62, digitada 07/12 09:37): Stefany quer saber de onde veio o CPF. Não está no Zap; no New Corban ela só passou a existir com a proposta. Ver na conversa do Botmaker (aba [ATENDIMENTO]). Busca por telefone no FullConsig pelo navegador foi barrada pelo filtro — não contornar.

## Quem assinou (06/12)
cliente (FACTA [número removido], R$ 12.357,54) · cliente (C6 [número removido], R$ 24.890,62) · cliente (C6 [número removido], R$ 29.657,37, documento pendente) · cliente (C6 [número removido], R$ 20.048,42, aprovada).
