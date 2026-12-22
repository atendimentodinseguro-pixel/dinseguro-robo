#!/usr/bin/env python3
# Gera tools/deploy/publicar/b762.json e aplica em nuvem/worker.js
# B762: proposta SUBSTITUÍDA (link de valor errado / refeita na margem certa) nunca gera "APROVADA + data" nem tarefa de retorno;
#       chave por proposta "semdata762_<id>" (kv do D1) cala o aviso automático com a data (cliente que já ouviu data errada).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "async function acRetData(env, p, det, tf) {",
  """/* B762 (Stefany 22/12 13:36, cliente final 5757: a FACTA errada — parcela acima da margem, já trocada por um link certo — foi assinada e autorizada; às 13:24 a nuvem mandou "APROVADA… cai a partir de 22/01" dessa proposta errada, e às 13:25 saiu o link certo pedindo para desconsiderar a outra: duas mensagens se contradizendo. "Não fale mais com ela data agora sem ela perguntar… corrija tudo na nuvem e agente"):
   (1) proposta SUBSTITUÍDA = existe outra do mesmo CPF, MESMO banco e MESMO produto, criada de 10 min a 3 dias DEPOIS dela, ainda viva (sem assinar, em andamento ou paga) e com parcela MENOR → é a errada que vai cancelar sozinha: não gera aviso de aprovado, nem data, nem tarefa de "assinou e ninguém deu retorno";
   (2) kv 'semdata762_<id da proposta>' → a nuvem não manda a data sozinha para essa proposta (cliente que já ouviu data errada: só se ele perguntar). B762 = 0 desliga as duas. */
async function sub762(env, p) { try { if (String(env.B762 || '1') === '0' || !p) return false; const cpf = String(((p.customer || {}).cpf) || '').replace(/\\D/g, ''); if (!/^\\d{11}$/.test(cpf)) return false; const pr = p.proposal || {}; const bk = ((pr.bank || {}).id), pd = ((pr.product || {}).id), pa = +pr.installment_amount || 0; if (!bk || !pd || !(pa > 0)) return false; const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; const t0 = dt((p.dates || {}).created_at); if (!t0) return false; const r = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=30'); return (((r && r.data) || [])).some(x => { if (!x || x.id === p.id || !/^(awaiting_formalization|in_progress|paid)$/.test(String(x.stage || ''))) return false; const q = x.proposal || {}; if (((q.bank || {}).id) !== bk || ((q.product || {}).id) !== pd) return false; const d9 = dt((x.dates || {}).created_at) - t0; const xa = +q.installment_amount || 0; return d9 >= 10 * 60000 && d9 <= 3 * 864e5 && xa > 0 && xa < pa - 0.01; }); } catch (e) { return false; } }
async function semData762(env, id) { try { if (String(env.B762 || '1') === '0' || !env.DB || !id) return false; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('semdata762_' + id).first(); return !!r; } catch (e) { return false; } }
async function acRetData(env, p, det, tf) {"""
])
T.append([
  "if (String(env.AC_DATA || '1') === '0') return null; if (!acAprovado(p, det)) return null;",
  "if (String(env.AC_DATA || '1') === '0') return null; if (!acAprovado(p, det)) return null; if (await semData762(env, p && p.id)) return null; if (await sub762(env, p)) return null;   /* B762 */"
])
T.append([
  "      const ret = await acRetData(env, p, det, tf); if (soAprov && !ret)",
  "      if (String(env.B762 || '1') !== '0' && (await sub762(env, p) || await semData762(env, p.id))) { await kp(kv9, 'B762: substituida ou sem data', 7 * 86400000); await kp(kvAp, 'B762', 7 * 86400000); await log(env, 'f2', f13t.slice(-4) + ' B762: proposta ' + num + ' substituída por outra (ou sem data pedida) → sem aviso de aprovado/data e sem tarefa de retorno'); continue; }   /* B762 */\n      const ret = await acRetData(env, p, det, tf); if (soAprov && !ret)"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b762.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'sub762' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
