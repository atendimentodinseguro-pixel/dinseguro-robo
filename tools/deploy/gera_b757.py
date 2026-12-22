#!/usr/bin/env python3
# Gera tools/deploy/publicar/b757.json e aplica em nuvem/worker.js (B757: refin da portabilidade em averbação = pedir o desbloqueio de novo).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "const f = semMarg654(env, top.tx) ? null : evoFase755(env, top.tx);",
  "const f = semMarg654(env, top.tx) ? null : evoFase757(env, top.tx, d);   /* B757 */"
])
T.append([
  "(evoFase755(env, r.tx) && !(fase === 'desbloqueio' && flip755(env, R9, r)))",
  "(evoFase757(env, r.tx, p) && !(fase === 'desbloqueio' && flip755(env, R9, r)))"
])
T.append([
  "? null : evoFase755(env, diz9.tx);   /* B755 */",
  "? null : evoFase757(env, diz9.tx, p);   /* B755 · B757 */"
])
T.append([
  "sit9 = desbWaPode((det && det.data) || det || {}, R9, ag);",
  "sit9 = desbWaPode757(env, (det && det.data) || det || {}, R9, ag);   /* B757 */"
])
T.append([
  "function pago756(env, p, PG) {",
  """/* B757 (Stefany 22/12 11:48, cliente C6 da troca: "o banco fez o pagamento do saldo da portabilidade; agora, na parte do refinanciamento da portabilidade, ela tem que voltar a desbloquear o benefício. Quando está nesse status, em averbação, você tem que mandar o cliente fazer o desbloqueio — desbloqueio, vai averbar, depois a anuência, até receber o troco. Isso tem que ser feito para todos os clientes; com várias propostas são vários desbloqueios, um para cada saldo pago. Padronize na nuvem"): o REFIN DA PORTABILIDADE (produto 'Refin da Port') parado em 'EM AVERBACAO' ou 'Averbação não realizada. Será realizada uma nova tentativa…' quer dizer que o saldo foi pago e o benefício está bloqueado de novo → passa a ser fase DESBLOQUEIO: a evolução grava a fase e manda o desbloqueio padrão (agente), e o radar cobra todo dia (Zap ou WhatsApp Web) até o banco mudar o status; depois seguem a averbação e a anuência como sempre. Cada refin é uma proposta, então o cliente com várias trocas recebe o desbloqueio de cada uma quando o saldo dela for pago (a fila do WhatsApp Web junta as do mesmo dia numa mensagem só). B757 = 0 desliga. */
const B757_RE = /^\\s*(AND\\s*·\\s*)?EM\\s+AVERBA[CÇ][AÃ]O\\b|AVERBA[CÇ][AÃ]O\\s+N[AÃ]O\\s+REALIZADA/i;
function refinPort757(d) { return /REFIN\\s+DA\\s+PORT/i.test(String((((d || {}).proposal || {}).product || {}).name || '')); }
function evoFase757(env, tx, d) { const f = evoFase755(env, tx); if (f || String((env && env.B757) || '1') === '0') return f; if (refinPort757(d) && B757_RE.test(String(tx || ''))) return EVO_FASES.find(x => x[0] === 'desbloqueio') || null; return null; }
function desbWaPode757(env, d9, R9, ag) { if (String((env && env.B757) || '1') !== '0' && refinPort757(d9)) { const tx = (R9 || []).map(r => String((r && r.tx) || '')); const ult = tx.find(t => B757_RE.test(t) || evoFase(t)) || ''; if (B757_RE.test(ult) && !/ENTRANTE|CONCESS[AÃ]O|TRANSFER[EÊ]NCIA\\s+DE\\s+BENEF/i.test(tx.join(' | '))) return ''; } return desbWaPode(d9, R9, ag); }
function pago756(env, p, PG) {"""
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b757.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'function evoFase757' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
