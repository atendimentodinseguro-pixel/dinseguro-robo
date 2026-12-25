#!/usr/bin/env python3
# Gera tools/deploy/publicar/b934.json (ou outro destino passado em argv[1]) e aplica no nuvem/worker.js.
# B934 (25/12, chat principal; veio da pergunta da Stefany às 15:47 "pediram para o cliente fazer a anuência?"):
#  PORTABILIDADE PAGA NÃO É DINHEIRO NA CONTA DO CLIENTE (regra dela de 15/12, B561).
#  Caso real de 24/12: o C6 quitou o contrato antigo (portabilidade paga 13:40) e pediu a anuência do refin da mesma troca às
#  14:50. A nuvem mandou o pedido 1 vez (14:59) e no dia seguinte não cobrou: a B756 ("proposta que sobrou de quem já recebeu")
#  tomou a portabilidade paga como "o cliente já recebeu" e tirou o refin da cobrança diária. Em TODA troca a portabilidade é
#  paga antes do refin, então a cobrança parava justo na hora do desbloqueio e da anuência que liberam o troco.
#  Conferido em 25/12 com as 819 propostas de 35 dias: a B756 marcava 30; 7 eram sobra mesmo (o MESMO produto já pago) e 23 eram
#  trocas vivas de 4 clientes (portabilidade paga, ou um empréstimo novo/refinanciamento pago no mesmo banco).
#  1. sobra só quando o que foi pago é a MESMA operação: mesmo produto, mesmo benefício e, na troca, também a mesma parcela
#     (a troca digitada de novo). O resto continua sendo cobrado. O registro conta 1 vez por proposta ("continua viva").
#  2. refin da troca com nota velha de "bloqueado": se a portabilidade irmã (mesma parcela) já teve a anuência CONFIRMADA depois
#     dessa nota, o benefício estava desbloqueado → não cobra o desbloqueio enquanto a portabilidade não for paga. Sem isso, o
#     item 1 voltaria a cobrar o desbloqueio de quem já fez tudo. Observações ilegíveis → olha de novo em 20 min (B837).
#  3. a reanálise depois do pago (B759, "o cliente já recebeu… parabenize") não conta portabilidade paga: espera o refin.
#  Chave B934 = 0 volta ao de antes. Nenhum texto novo a cliente.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
P = []

# ---- 1. sobra = a mesma operação ----
V1 = "function pago756(env, p, PG) { try {"
P.append((V1, "function pago756(env, p, PG, antes) { try {"))
V2 = "(Date.parse(String((x.dates || {}).payment_date || '').replace(' ', 'T') + '-03:00') || 0) >= d0); if (!q) return ''; const pd = String((q.dates || {}).payment_date || '');"
P.append((V2, "(Date.parse(String((x.dates || {}).payment_date || '').replace(' ', 'T') + '-03:00') || 0) >= d0 && (antes || mesma934(env, p, x))); if (!q) return ''; const pd = String((q.dates || {}).payment_date || '');"))
V3 = "\nasync function anuWaVarre(env) {"
N3 = r"""
/* B934 (25/12, da pergunta da Stefany 'pediram para ele fazer a anuência?'): PORTABILIDADE PAGA NÃO É DINHEIRO NA CONTA DO CLIENTE (regra dela de 15/12, B561). A B756 tomava a portabilidade paga — e também um empréstimo novo ou refinanciamento pago no mesmo banco — como 'o cliente já recebeu' e tirava da cobrança diária o refin da troca, justo na hora do desbloqueio e da anuência que liberam o troco (caso real de 24/12, C6: anuência pedida 1 vez e nenhuma cobrança no dia seguinte). Agora só é sobra quando o que foi pago é a MESMA operação: mesmo produto, mesmo benefício e, na troca, a mesma parcela (a troca digitada de novo). B934 = 0 volta ao de antes. */
function b934On(env) { return String((env && env.B934) || '1') !== '0'; }
function prod934(p) { return String((((p || {}).proposal || {}).product || {}).name || '').replace(/\s+/g, ' ').trim().toLowerCase(); }
function parc934(p) { return Math.round((+(((p || {}).proposal || {}).installment_amount) || 0) * 100); }
function mesma934(env, p, x) { if (!b934On(env)) return true; if (prod934(p) !== prod934(x)) return false; const nb = y => String(((y || {}).benefit || {}).registration_number || '').replace(/\D/g, '').replace(/^0+/, ''); if (nb(p) && nb(x) && nb(p) !== nb(x)) return false; return !/port/.test(prod934(p)) || (parc934(p) > 0 && Math.abs(parc934(p) - parc934(x)) <= 1); }
/* B934: a portabilidade irmã deste refin (mesmo CPF, banco e parcela; a digitada junto) ainda em andamento já teve a anuência CONFIRMADA depois de t0? devolve a hora; senão 0. Observações ilegíveis → o erro sobe e o radar olha de novo em 20 min */
async function irma934(env, p, L, t0) { const cpf = String(((p || {}).customer || {}).cpf || '').replace(/\D/g, ''); const bid = (((p.proposal || {}).bank) || {}).id; if (!cpf || !bid || !(parc934(p) > 0)) return 0; const ir = (L || []).filter(x => x && x.id !== p.id && /^port/.test(prod934(x)) && String((x.customer || {}).cpf || '').replace(/\D/g, '') === cpf && (((x.proposal || {}).bank) || {}).id === bid && Math.abs(parc934(x) - parc934(p)) <= 1).sort((a, b) => Math.abs(a.id - p.id) - Math.abs(b.id - p.id))[0]; if (!ir) return 0; const o = await ncReq2(env, 'GET', '/proposals/' + ir.id + '/observations?per_page=50'); const dada = tx => ANU_DADA_RE.test(tx) || B814_OK.test(tx); const r = ((o && o.data) || []).filter(z => z && z.text && z.source === 'API').map(z => ({ t: Date.parse(String(z.created_at || '')) || 0, tx: String(z.text) })).sort((a, b) => b.t - a.t).find(z => dada(z.tx) || /BLOQUE|ANU[EÊ]NCIA/i.test(z.tx)); return r && dada(r.tx) && r.t > (+t0 || 0) ? r.t : 0; }
async function anuWaVarre(env) {"""
P.append((V3, N3))
V4 = "→ esta proposta é sobra, sem cobrança de ' + fase); } continue; } } const ehP693 ="
N4 = ("→ esta proposta é sobra, sem cobrança de ' + fase); } continue; } }"
      " { const v934 = pago756(env, p, L.pg756, 1); if (v934 && !(await kq('pg934_' + p.id))) { await kp('pg934_' + p.id, String(ag), 20 * 864e5); try { await cntMais(env, 'b934_viva'); await log(env, 'f2', 'B934 ' + String((p.bank_reference || {}).proposal_number || p.id) + ': o que foi pago (' + v934 + ') não é esta operação → a proposta continua viva e a cobrança de ' + fase + ' segue'); } catch (e934) {} } }   /* B934 */"
      " const ehP693 =")
P.append((V4, N4))

# ---- 2. refin da troca: a portabilidade irmã já teve a anuência confirmada ----
V5 = "if (!sit9 && fase === 'desbloqueio' && String(env.DESB_WA_ESTRITO || '1') !== '0') sit9 = desbWaPode757(env, (det && det.data) || det || {}, R9, ag);   /* B757 */"
N5 = (V5 + " if (!sit9 && fase === 'desbloqueio' && b934On(env) && refinPort757(p)) { try { const t934 = await irma934(env, p, L, diz9 ? diz9.t : 0); if (t934) { sit9 = 'a portabilidade desta troca já teve a anuência confirmada em ' + diaCnt(t934).split('-').reverse().slice(0, 2).join('/') + ' às ' + hm2(t934) + ' (o benefício estava desbloqueado) → não cobra o desbloqueio enquanto ela não for paga (B934)'; await cntMais(env, 'b934_irma'); } } catch (e934) { so837r = 1; } }   /* B934 */")
P.append((V5, N5))

# ---- 3. reanálise depois do pago: portabilidade paga não conta ----
V6 = "const porCpf = {}; for (const d of L) { if (!d || d.stage !== 'paid') continue; const tp = "
N6 = "const porCpf = {}; for (const d of L) { if (!d || d.stage !== 'paid') continue; if (String(env.B934 || '1') !== '0' && /^\\s*port/i.test(String((((d.proposal || {}).product) || {}).name || ''))) continue;   /* B934: portabilidade paga não é dinheiro na conta — a reanálise ('o cliente já recebeu… parabenize') espera o refin da troca ser pago */ const tp = "
P.append((V6, N6))

if 'function mesma934' in s:
    print('worker.js já tem a B934: só gero o arquivo de trechos')
else:
    for i, (v, n) in enumerate(P, 1):
        c = s.count(v)
        assert c == 1, f'trecho {i}: aparece {c} vez(es)'
        s = s.replace(v, n)
    arq.write_text(s, encoding='utf-8')
out = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else raiz / 'tools' / 'deploy' / 'publicar' / 'b934.json'
out.write_text(json.dumps([[v, n] for v, n in P], ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(P), 'trechos ·', out)
