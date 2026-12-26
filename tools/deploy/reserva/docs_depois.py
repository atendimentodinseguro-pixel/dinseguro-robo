# roda DEPOIS de publicar B958, B961, B960, B959 e B962 (uso: python3 docs_depois.py HH:MM)
import sys
R='/home/claude/dinseguro-robo/'; HR=sys.argv[1]
def sub(p,a,b,n=1):
    s=open(R+p,encoding='utf-8').read(); assert s.count(a)==n,(p,a[:70],s.count(a)); open(R+p,'w',encoding='utf-8').write(s.replace(a,b))
M='nuvem/agente-zap-so-conectores.md'
a='- **Segurar a troca (PORT_NOTA, 23/12):**'
novo='''- ⭐ **Link da troca venceu, "expirou" ou não abre mais (B958):** `PEDIDO À NUVEM: TROCA <número do contrato> LINK VENCIDO`. A nuvem confere no banco se ninguém assinou, digita a mesma troca de novo e manda o link novo com o aviso de que o antigo não vale; a antiga vence sozinha (não cancele). Ela devolve, com o motivo, quando: já está assinada (siga a fase final), é do C6 (lá o link é o mesmo: reenvie), saiu junto com empréstimo novo ou aumento (digite as duas pelo conector) ou já foi refeita há menos de 20 h. `TROCA` sozinha, com a proposta viva e com link, agora volta para você com o motivo, em vez de não fazer nada.
- ⭐ **Link da troca com a janela do Zap fechada (B961):** sai sozinho pelo WhatsApp Web, das 8h às 21h (de noite espera as 8h). Não mande de novo: a nota diz quando entrou na fila.
- ⭐⭐ **RETORNO COMBINADO: a nuvem chama você na hora (B959).** Combinou dia e hora com o cliente → escreva na nota, numa linha: `RETORNO COMBINADO: 26/12 às 10h — mandar o link e guiar pela selfie`. Entende também: amanhã às 9h, segunda às 14h, de manhã (9h), à tarde (14h), à noite (18:30); das 7h às 21h, até 20 dias. Vale a nota mais nova. Conversa encerrada: `POST /ag/ret` com `{"fone":"TELEFONE_DO_CHAMADO","nome":"PRIMEIRO_NOME","quando":"26/12 às 10h","motivo":"O QUE FAZER"}` (para conferir: `{"fone":"…","ver":1}`), do mesmo jeito da rota `/ag/wa`. Ligação que é da Stefany continua em `STEFANY: PENDENTE — LIGAR …`.
- ⛔⛔ **CLIENTE PEDIU PARA CANCELAR PROPOSTA JÁ ASSINADA (B962):** etiqueta 00 K, nada de oferta, e uma nota só: `STEFANY: PENDENTE URGENTE — cancelar no <banco> a <nº>, assinada em dd/mm`. Vai para o topo da lista dela, com o prazo, e não sai de lá com a conversa encerrada nem com outra nota sua: não repita a cada passada. Enquanto estiver aberto, nada automático vai para esse cliente; você pode dar notícia pelo WhatsApp Web. Quando o banco cancelar, a nuvem chama você ("CANCELAMENTO FEITO") para confirmar a ele por escrito. Ele voltou atrás → tire a 00 K e escreva `STEFANY: RESOLVIDO — desistiu do cancelamento`.
'''
s=open(R+M,encoding='utf-8').read(); assert s.count(a)==1; open(R+M,'w',encoding='utf-8').write(s.replace(a,novo+a))
Q='regras/RESPOSTA-RAPIDA-AGENTE.md'
sub(Q,'- **Cliente quer cancelar** → pôr a etiqueta **00 K - Quer cancelar**','- **Link da troca venceu** → `PEDIDO À NUVEM: TROCA <contrato> LINK VENCIDO`: a nuvem refaz e manda o novo (B958). **Combinou dia e hora** → na nota, `RETORNO COMBINADO: 26/12 às 10h — o que fazer`: a nuvem chama você na hora (B959).\n- **Quer cancelar proposta já ASSINADA** → 00 K + uma nota `STEFANY: PENDENTE URGENTE — cancelar no <banco> a <nº>, assinada em dd/mm` (B962). O banco cancelou → a nuvem chama você para confirmar a ele por escrito.\n- **Cliente quer cancelar** → pôr a etiqueta **00 K - Quer cancelar**')
I='regras/REGRAS-POR-SITUACAO-00-INDICE.md'
s=open(R+I,encoding='utf-8').read(); i=s.index('- B952 (regra da Stefany de 25/12 19:33;'); 
s=s[:i]+'''- B958 a B962 (na nuvem desde '''+HR+'''): `TROCA <contrato> LINK VENCIDO` refaz a troca e manda o link novo · `RETORNO COMBINADO: 26/12 às 10h — …` faz a nuvem chamar o agente na hora · documento que só entra pelo link do cliente sai da lista · link da troca com a janela fechada sai pelo WhatsApp Web · cancelamento de proposta ASSINADA abre a lista da Stefany, com o prazo, e o agente confirma ao cliente quando o banco cancela. Como usar: `nuvem/agente-zap-so-conectores.md`.
'''+s[i:]; open(R+I,'w',encoding='utf-8').write(s)
print('ok')
