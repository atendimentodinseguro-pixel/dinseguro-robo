# Gera tools/deploy/publicar/b957.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b957.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
H=r"""/* B957 (engenheiro 25/12, falhas 4256–4258): 'AJUSTAR MARGEM' de proposta que não precisa de nada virava tarefa ('refazer na margem certa') e, com a conversa aberta, mandava o agente digitar OUTRA. Antes de pedir, pergunta ao New Corban: a proposta já foi cancelada, ou é a repetida de outra JÁ PAGA (mesmo benefício, mesma parcela, até 10 dias entre as duas)? Então não pede nada a ninguém. E documento proibido na nota ('não anexar na <nº>', B933) não vira tarefa. Dúvida ou New Corban sem resposta = fica como era. Não cancela nada. B957 = 0 desliga; contador b957_morta */
const b957On = env => String((env && env.B957) || '1') !== '0';
async function morta957(env, num) { const n = String(num || ''); if (!b957On(env) || !env.DB || !env.NC_TOKEN || !/^\d{8,12}$/.test(n)) return ''; try { const ag = Date.now(), k = 'm957_' + n, g = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); if (g) return g.v === '-' ? '' : String(g.v);
  const nu = x => String((((x || {}).bank_reference) || {}).proposal_number || ''), r = await ncReq2(env, 'GET', '/proposals?search=' + encodeURIComponent(n) + '&search_type=bank_proposal_id&per_page=10'), p = ((r && r.data) || []).find(x => nu(x) === n); if (!p) return ''; let m = '';
  if (p.stage === 'canceled') m = 'cancelada no banco'; else { const cpf = String((p.customer || {}).cpf || '').replace(/\D/g, ''), bn = String((p.benefit || {}).registration_number || ''), pc = Math.round((+((p.proposal || {}).installment_amount) || 0) * 100), dt = x => Date.parse(String(((x || {}).dates || {}).created_at || '').replace(' ', 'T')) || 0; if (cpf.length === 11 && bn && pc > 0 && dt(p)) { const q = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=30'); if (!q || !Array.isArray(q.data)) return ''; const y = q.data.find(x => x && x.stage === 'paid' && nu(x) && nu(x) !== n && String((x.customer || {}).cpf || '').replace(/\D/g, '') === cpf && String((x.benefit || {}).registration_number || '') === bn && Math.round((+((x.proposal || {}).installment_amount) || 0) * 100) === pc && dt(x) && Math.abs(dt(x) - dt(p)) < 10 * 864e5); if (y) m = 'repetida da ' + nu(y) + ', já paga'; } }
  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, m || '-', ag + (m ? 30 * 864e5 : 3 * 3600000)).run(); if (m) { try { await cntMais(env, 'b957_morta'); } catch (e) {} await log(env, 'f2', 'B957: C6 ' + n + ' em AJUSTAR MARGEM é ' + m + ' → ninguém precisa refazer'); } return m; } catch (e) { return ''; } }
"""
A="async function mgSegue931(env) {"
B="if (it.r !== 'ok' || it.semLink) { it.ok931 = 1; mud = 1; const o = await mgDono931(env, it);"
C="    case 'ajuste': return sit &&"
D="    case 'doc': { z.doc = z.doc || await docLe(env);"
T=[[A,H+A],
[B,B.replace("mud = 1; ","mud = 1; if (it.r !== 'ok' && (await morta957(env, it.num))) continue;   /* B957 */ ")],
[C,"    case 'ajuste': { const m9 = await morta957(env, x.num); if (m9) return m9; }   /* B957 */ return sit &&"],
[D,"    case 'doc': if (b957On(env) && x.num && (await nao933(env, x.num))) return 'não é para anexar';   /* B957 */ { z.doc = z.doc || await docLe(env);"]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b957.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
