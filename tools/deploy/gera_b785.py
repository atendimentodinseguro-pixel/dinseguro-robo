#!/usr/bin/env python3
# Gera tools/deploy/publicar/b785.json e aplica em nuvem/worker.js
# B785 (Stefany 22/12 18:38 'nos dias anteriores errou cobrando assinatura'): o radar de "não assinou" (B692) cobrou assinatura
# em 19, 20 e 21/12 de clientes JÁ APROVADOS esperando os 90 dias (C6 'AGUARDA DESBLOQ ENTRANTE', 'APROVADO', 'ANALISE DOCUMENTAL'),
# porque o New Corban continua com a etapa "aguardando formalização". Agora: descrição do banco OU uma das últimas observações
# do banco com aprovado/entrante/análise documental/averbação/bloqueado na concessão → não recebe lembrete de assinatura.
# Chave B785 = 0 volta ao antigo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
OLD = "async function nassBancoAss731(env, id) { if (String(env.NASS_BANCO_ASS || '1') === '0') return ''; try { const dt = await ncReq2(env, 'GET', '/proposals/' + id); const dd = (dt && dt.data) || dt || {}; return nassAssDesc731(((dd.bank_reference || {}).bank_status_description) || ''); } catch (e) { return ''; } }"
NEW = ("const NASS_APROV785 = /APROVAD|ENTRANTE|AN[AÁ]LISE\\s+(DOCUMENTAL|SELFIE|CR[EÉ]DITO)|BLOQUEAD\\w*\\s+NA\\s+CONCESS|AGUARD\\w*\\s+AVERBA|ASSINATURA\\s+DIGITAL\\s+OK|PROPOSTA\\s+ASSINADA/i;   /* B785 */\n"
       "function nassAprov785(tx) { const t = String(tx || ''); return NASS_APROV785.test(t) && !/AGUARDA FORM|FORM DIG|AGUARDANDO ASSINATURA|SEM ASSINATURA/i.test(t); }\n"
       "async function nassBancoAss731(env, id) { if (String(env.NASS_BANCO_ASS || '1') === '0') return ''; try { const dt = await ncReq2(env, 'GET', '/proposals/' + id); const dd = (dt && dt.data) || dt || {}; const ds = ((dd.bank_reference || {}).bank_status_description) || ''; const r = nassAssDesc731(ds); if (r) return r;\n"
       "    if (String(env.B785 || '1') !== '0') { if (nassAprov785(ds)) return 'o banco já mostra a proposta APROVADA/ASSINADA (' + String(ds).slice(0, 40) + ') — B785'; try { const ob = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=15'); const o7 = ((ob && ob.data) || []).filter(o => o && o.source === 'API' && o.text).find(o => nassAprov785(o.text)); if (o7) { try { await cntMais(env, 'b785_aprov'); } catch (e) {} return 'observação do banco mostra a proposta APROVADA/ASSINADA (' + String(o7.text).replace(/\\s+/g, ' ').slice(0, 40) + ') — B785'; } } catch (e) {} }   /* B785 (Stefany 22/12 18:38): o New Corban fica em 'aguardando formalização' com a proposta já aprovada esperando os 90 dias → lembrete de assinatura errado. B785 = 0 desliga */\n"
       "    return ''; } catch (e) { return ''; } }")
T = [[OLD, NEW]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b785.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'nassAprov785' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
