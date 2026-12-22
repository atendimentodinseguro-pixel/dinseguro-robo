#!/usr/bin/env python3
# Gera tools/deploy/publicar/b756.json e aplica em nuvem/worker.js (B756: não cobrar desbloqueio/anuência de proposta velha de cliente que já recebeu).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "if (p && (p.stage === 'in_progress' || (p.stage === 'awaiting_formalization' && String(env.ANU_AGFORM || '1') !== '0'))) L.push(p); });",
  "if (p && (p.stage === 'in_progress' || (p.stage === 'awaiting_formalization' && String(env.ANU_AGFORM || '1') !== '0'))) L.push(p); else if (p && p.stage === 'paid') (L.pg756 = L.pg756 || []).push(p); });   /* B756 */"
])
T.append([
  "if (!fase) continue; const ehP693",
  "if (!fase) continue; { const pg756 = pago756(env, p, L.pg756); if (pg756) { if (!(await kq('pg756_' + p.id))) { await kp('pg756_' + p.id, String(ag), 20 * 864e5); await log(env, 'f2', 'B756 ' + String((p.bank_reference || {}).proposal_number || p.id) + ': o cliente já recebeu (' + pg756 + ') → esta proposta é sobra, sem cobrança de ' + fase); } continue; } } const ehP693"
])
T.append([
  "async function anuWaVarre(env) {",
  """/* B756 (Stefany 22/12 11:41, cliente da lista do LIGAR: "já até recebeu"): a FACTA deixou em andamento, com '266 benefício bloqueado', uma proposta de 30/11 que sobrou — o mesmo cliente recebeu outra proposta da FACTA no mesmo dia e mais uma em 17/12 — e o radar mandou a cobrança do desbloqueio por 4 dias para quem já tinha o dinheiro na conta. Agora, antes de cobrar, a nuvem olha as propostas PAGAS da mesma lista (mesmo CPF, mesmo banco, paga depois da assinatura desta): se houver, esta é sobra → sem cobrança e sem aviso LIGAR. B756 = 0 desliga. */
function pago756(env, p, PG) { try { if (String((env && env.B756) || '1') === '0' || !p || !PG || !PG.length) return ''; const cpf = String((p.customer || {}).cpf || '').replace(/\\D/g, ''); const bid = (((p.proposal || {}).bank) || {}).id; if (!cpf || !bid) return ''; const d0 = Date.parse(String(((p.dates || {}).formalization_date) || ((p.dates || {}).created_at) || '').replace(' ', 'T') + '-03:00') || 0; if (!d0) return ''; const q = PG.find(x => x && x.id !== p.id && String((x.customer || {}).cpf || '').replace(/\\D/g, '') === cpf && (((x.proposal || {}).bank) || {}).id === bid && (Date.parse(String((x.dates || {}).payment_date || '').replace(' ', 'T') + '-03:00') || 0) >= d0); if (!q) return ''; const pd = String((q.dates || {}).payment_date || ''); return 'nº ' + String((q.bank_reference || {}).proposal_number || q.id) + ' paga em ' + pd.slice(8, 10) + '/' + pd.slice(5, 7); } catch (e) { return ''; } }
async function anuWaVarre(env) {"""
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b756.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  velha = "if (p && p.stage === 'in_progress') L.push(p); });"
  if velha in s and T[0][0] not in s: s = s.replace(velha, T[0][0], 1)   # B723 (no ar, faltava no repositório)
  if 'function pago756' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
