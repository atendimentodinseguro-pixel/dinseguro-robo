#!/usr/bin/env python3
# Gera tools/deploy/hunks-b948.json (ou publicar/b948.json com --publicar) e aplica em nuvem/worker.js
# B948 — O C6 PEDE O DÍGITO DA AGÊNCIA (conta do BRB)
#
# De onde veio: Stefany 25/12/2026 19:33, sobre a lista de tarefas: "mandar para mim resolver coisa de dígito, verificador obrigatório, coisa
# que é básica… já deveria estar sendo resolvido". Duas trocas do C6 pararam em "O conteúdo do campo Dv: é de preenchimento obrigatório"
# (23/12 e 25/12). As duas com conta do BRB (070). A conta estava completa, com dígito: o que faltava é o dígito da AGÊNCIA. O New Corban tem
# o campo (agency_digit, opcional) e a nuvem nunca mandava. A agência do BRB não tem dígito; o C6 só exige o campo preenchido.
#
# O que faz:
# (1) Conta do BRB no C6 (troca, renovação e empréstimo novo): vai com o dígito da agência = 0 desde a primeira vez.
# (2) Conta de outro banco em que o C6 responda a mesma coisa: a nuvem repete a troca sozinha no minuto seguinte, uma vez, com o dígito 0
#     (simula de novo, porque a oferta do banco é de uso único, e com outra chave de envio). Repetiu e deu erro de novo: segue como hoje.
# (3) Troca que já tinha parado nesse erro há menos de 36 h, sem nenhuma proposta gravada: a nuvem refaz sozinha, uma vez.
# Nenhum texto novo a cliente. Chave B948 = 0 desliga. Contadores: b948_dv (contas enviadas com o 0) e b948_refaz.
# AINDA NÃO VISTO com cliente real: se o C6 aceita o 0. Se não aceitar, o erro continua o mesmo de hoje e nada é gravado.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B948 (25/12/2026, Stefany 19:33 'mandar para mim resolver coisa de dígito, verificador obrigatório… já deveria estar sendo resolvido'; trocas de 23/12 e 25/12 paradas em 'O conteúdo do campo Dv: é de preenchimento obrigatório'): o C6 exige o dígito da AGÊNCIA quando a conta é do BRB (070), a agência do BRB não tem dígito e a nuvem nunca mandava o campo (agency_digit). Agora vai 0 no BRB, desde a 1ª vez, na troca, na renovação e no empréstimo novo do C6. Outro banco com a mesma resposta → a nuvem repete a troca uma vez com o 0 (simula de novo: a oferta é de uso único). Troca parada nesse erro há menos de 36 h e sem proposta gravada → refaz uma vez. B948 = 0 desliga */
const b948On = env => String((env && env.B948) || '1') !== '0', DV948 = /\bcampo\s+Dv\b/i;
const dvPrecisa948 = c => !!c && !String(c.agency_digit || '').trim() && /^0*70$/.test(String(c.bank_code || '').replace(/\D/g, ''));
const dvAg948 = (c, forca) => c && !String(c.agency_digit || '').trim() && (forca || dvPrecisa948(c)) ? Object.assign({}, c, { agency_digit: '0' }) : c;
const dvPoe948 = (env, c) => { if (b948On(env) && dvPrecisa948(c)) c.agency_digit = '0'; return c; };
/* a troca que só parou no campo Dv volta para a fila, uma vez, com o dígito 0; 1 = voltou */
function dvRefaz948(job, ag) { if (!job || job.dvAg948 || job.estado !== 'erro' || !Array.isArray(job.ops) || !job.ops.length || !job.ops.every(o => o && o.erro && !(o.propostas || []).length && !o.pendente) || !job.ops.some(o => /C6/i.test(String(o.banco || '')) && DV948.test(String(o.erro)))) return 0; job.dvAg948 = 1; job.estado = 'extrato'; job.extratoOk = 1; job.soExtrato = 0; job.tExtrato = ag; job.ops = []; delete job.erro; return 1; }
async function dvVolta948(env) { if (!b948On(env) || !env.DB) return 0; const ag = Date.now(); const r = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'portjob:%' AND (exp = 0 OR exp > ?1) AND v LIKE '%campo Dv%' AND json_extract(v, '$.estado') = 'erro' AND json_extract(v, '$.dvAg948') IS NULL LIMIT 3").bind(ag).all(); let n = 0; for (const x of (r && r.results) || []) { let j = null; try { j = JSON.parse(x.v); } catch (e) { continue; } if (ag - (+j.tDig || 0) > 36 * 3600000 || !dvRefaz948(j, ag)) continue; const w = await env.DB.prepare('UPDATE kv SET v = ?2, exp = ?3 WHERE k = ?1 AND v = ?4').bind(x.k, JSON.stringify(j).slice(0, 60000), ag + 3 * 864e5, x.v).run(); if (!(w && w.meta && +w.meta.changes)) continue; n++; try { await cntMais(env, 'b948_refaz'); } catch (e) {} try { await log(env, 'f2', String(j.foneP || j.fone || '').slice(-4) + ' B948: a troca tinha parado no campo Dv do C6 → refaço com o dígito da agência = 0'); } catch (e) {} } return n; }
"""

T = [
  ["function portCorpo(D, banco, L, X, idem) {", BLOCO + "function portCorpo(D, banco, L, X, idem) {"],
  ["benefit: { species: String(X.esp), state: end.state }, address: end, phone, bank_account: X.conta } };",
   "benefit: { species: String(X.esp), state: end.state }, address: end, phone, bank_account: D.dvAg ? D.dvAg(X.conta, X.dvAg948) : X.conta } };   /* B948 */"],
  ["(job && job.refaz && X.conta ? '-r' + String(X.conta.bank_code) + String(X.conta.account_number || '').slice(-4) : '');",
   "(job && job.refaz && X.conta ? '-r' + String(X.conta.bank_code) + String(X.conta.account_number || '').slice(-4) : '') + (banco === 'C6' && D.dvAg && (D.dvAg(X.conta, X.dvAg948) || {}).agency_digit ? '-d0' : '');   /* B948: chave própria, senão volta a resposta do envio que falhou */"],
  ["const X = portDadosCli(D, R, job.fone); if (X.erro) {", "const X = portDadosCli(D, R, job.fone); X.dvAg948 = job.dvAg948 ? 1 : 0; if (X.erro) {"],
  ["if (job.estado === 'erro') job.erro = job.ops.map(o => o.banco + ': ' + o.erro).join(' | ').slice(0, 300); job.tDig = D.agora(); return job; }",
   "if (job.estado === 'erro') job.erro = job.ops.map(o => o.banco + ': ' + o.erro).join(' | ').slice(0, 300); job.tDig = D.agora(); if (D.dvAg && dvRefaz948(job, D.agora())) { try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': B948 o C6 pediu o dígito da agência → repete no próximo minuto com o 0'); } catch (e) {} if (D.conta948) { try { await D.conta948('b948_refaz'); } catch (e) {} } } return job; }"],
  ["    log: l => log(env, 'port', l), avisa: (t, x) => avisaNtfy(env, t, x),", "    dvAg: b948On(env) ? dvAg948 : null, conta948: k => cntMais(env, k), log: l => log(env, 'port', l), avisa: (t, x) => avisaNtfy(env, t, x),"],
  ["account_digit: U.dv };\n  const corpo = { bank_username: F2_LOGINS.c6, idempotency_key: 'dins-refc6-' + cpf", "account_digit: U.dv }; dvPoe948(env, conta);   /* B948 */\n  const corpo = { bank_username: F2_LOGINS.c6, idempotency_key: 'dins-refc6-' + cpf"],
  ["const conta = { account_type: U.tipo, bank_code: bc, agency_number: ag, account_number: String(ct).replace(/^0+(?=\\d)/, ''), account_digit: dv };", "const conta = { account_type: U.tipo, bank_code: bc, agency_number: ag, account_number: String(ct).replace(/^0+(?=\\d)/, ''), account_digit: dv }; if (c6) dvPoe948(env, conta);   /* B948 */"],
  ["  { const D = portDeps(env); if (D.digita !== false) { const rs = String(env.PORT_FILA_SQL", "  try { n += await dvVolta948(env); } catch (e) {}   /* B948 */\n  { const D = portDeps(env); if (D.digita !== false) { const rs = String(env.PORT_FILA_SQL"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'dvAg948' not in s, 'o worker já tem a B948 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b948.json' if '--publicar' in sys.argv else 'hunks-b948.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
