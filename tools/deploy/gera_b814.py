#!/usr/bin/env python3
# Gera tools/deploy/publicar/b814.json e aplica no nuvem/worker.js.
# B814 (Stefany 23/12 09:04 e OK 09:08 "sim"): portabilidade travada no desbloqueio ou na anuência não pode ficar parada.
#  Dias úteis, 9h–19h, de 20 em 20 min: a nuvem passa (em rodízio, 15 por volta) pelas trocas em andamento do New Corban e lê as observações.
#  (a) fase de desbloqueio ou anuência há 2+ dias úteis → aviso diário à Stefany: cobrar o banco (se o cliente já fez) ou ligar (se não fez);
#  (b) anuência que vence hoje ou amanhã e não foi confirmada → aviso LIGAR HOJE no mesmo dia (vale com a janela do Zap fechada).
#  1 aviso por cliente por dia (as trocas do mesmo cliente vão juntas). B814 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
arq = raiz / 'nuvem' / 'worker.js'
s = arq.read_text(encoding='utf-8')
FUN = r"""/* B814 (Stefany 23/12 09:04, OK 09:08: caso real de 23/12 — 3 trocas da FACTA (troco ~R$ 34 mil) paradas em "264 - PORTABILIDADE AGUARDANDO DESBLOQUEIO" desde 17/12 com o cliente já desbloqueado em 20/12: o agente viu que o cliente fez e parou de cobrar, e ninguém cobrou o banco; outro cliente com a anuência vencendo e a janela do Zap fechada): 'pede o cliente para desbloquear, depois a anuência, acompanha certinho… fazer essa regra funcionar'. Dias úteis 9h–19h, de 20 em 20 min, rodízio de 15 trocas em andamento por volta: fase de desbloqueio/anuência há 2+ dias úteis → aviso diário (cobrar o banco ou ligar); anuência que vence hoje/amanhã → LIGAR HOJE. 1 aviso por cliente por dia. B814 = 0 desliga. */
const B814_DESB = /AGUARDANDO\s+DESBLOQUEIO|AGUARDA\s+DESBLOQ\s+BNF|BENEF[IÍ]CIO\s+BLOQUEADO|\b26[46]\s*-/i;
const B814_ANU = /AG\s+SALDO\s*\+\s*ANU[EÊ]NCIA|AGUARDA(NDO)?\s+ANU[EÊ]NCIA|\b284\s*-\s*ENVIAR\s+PEDIDO\s+DE\s+ANU/i;
const B814_OK = /Anu[eê]ncia confirmada|situa[cç][aã]o 2 - Confirmada/i;
const B814_RUIDO = /^(N[ãa]o existem|Corban\b|Cadastro Finalizado|CADASTRO DE PROPOSTA|Consulta de Autoriza|Anu[êe]ncia de portabilidade enviada|Proposta inclu)/i;
function b814Fase(obs) { const L = (obs || []).filter(x => x && x.text).map(x => ({ t: Date.parse(x.created_at) || 0, tx: String(x.text).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(), src: String(x.source || '') })).sort((a, b) => b.t - a.t);
  const st = L.filter(x => x.src === 'API' && x.tx && !B814_RUIDO.test(x.tx) && !/Data\/Hora/i.test(x.tx)); if (!st.length) return null; const top = st[0];
  const fase = B814_DESB.test(top.tx) ? 'desbloqueio' : B814_ANU.test(top.tx) ? 'anuencia' : null; if (!fase) return null;
  if (fase === 'anuencia' && L.some(x => B814_OK.test(x.tx) && x.t >= top.t - 60000)) return null;
  const re = fase === 'desbloqueio' ? B814_DESB : B814_ANU; let desde = top.t; for (const x of st) { if (re.test(x.tx)) desde = x.t; else break; }
  const mv = L.map(x => /aguardando o benefici[áa]rio at[ée] (\d\d)\/(\d\d)\/(\d{4})/i.exec(x.tx)).find(Boolean); const vence = mv ? Date.UTC(+mv[3], +mv[2] - 1, +mv[1], 3) : 0;   /* 00:00 de Brasília do último dia */
  return { fase, desde, vence, tx: top.tx.slice(0, 90) }; }
function b814Uteis(t0, t1) { const dia = t => { const d = new Date(t - 3 * 3600000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 15); }; let d = dia(t0); const f = dia(t1); let n = 0; while (d < f) { d += 864e5; const x = new Date(d); const w = x.getUTCDay(); if (w && w !== 6 && !rptFer(x)) n++; } return n; }
function b814Diz(o) { const dd = t => { const d = new Date(t - 3 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); }; return o.bn + ' nº ' + o.num + ' — ' + (o.f.fase === 'desbloqueio' ? 'DESBLOQUEIO' : 'ANUÊNCIA') + ' desde ' + dd(o.f.desde) + ' (' + o.du + ' dia(s) útil(eis))' + (o.urg ? ' · VENCE ' + dd(o.f.vence + 3 * 3600000) : '') + ' · banco: "' + o.f.tx.slice(0, 60) + '"'; }
async function b814Roda(env) { if (String(env.B814 || '1') === '0' || !env.DB) return 0; const ag = Date.now(), hh = horaBR(); const h0 = new Date(ag - 3 * 3600000); const w = h0.getUTCDay(); if (hh < 9 || hh >= 19 || !w || w === 6 || rptFer(new Date(Date.UTC(h0.getUTCFullYear(), h0.getUTCMonth(), h0.getUTCDate(), 15)))) return 0;
  const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kp = async (k, v, ttl) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); } catch (e) {} };
  if (ag - (+(await kq('b814_t')) || 0) < 20 * 60000) return 0; await kp('b814_t', ag, 864e5); const dia = h0.toISOString().slice(0, 10);
  let C = []; try { C = JSON.parse((await kq('b814_cand')) || '[]'); } catch (e) { C = []; }
  if (!C.length || ag - (+(await kq('b814_cand_t')) || 0) > 3 * 3600000) { try { const L = []; let cur = '', pag = 0; const desde = new Date(ag - 45 * 864e5).toISOString(); do { const r = await ncReq2(env, 'GET', '/proposals?per_page=100&' + (cur ? 'cursor=' + encodeURIComponent(cur) : 'updated_since=' + encodeURIComponent(desde))); ((r && r.data) || []).forEach(x => L.push(x)); cur = (r && r.meta && r.meta.next_cursor) || ''; pag++; } while (cur && pag < 12);
      C = L.filter(p => /^(in_progress|awaiting_formalization)$/.test(String(p.stage || '')) && /^(port|refin da port)/i.test(String((((p.proposal || {}).product) || {}).name || ''))).map(p => ({ id: p.id, num: String((p.bank_reference || {}).proposal_number || p.id), bn: String((((p.proposal || {}).bank) || {}).name || '').replace(/^Banco\s+/i, '').replace(/Quali Banking/i, 'Qualibank'), nm: String((p.customer || {}).name || ''), cpf: String((p.customer || {}).cpf || '') })).slice(0, 400);
      await kp('b814_cand', JSON.stringify(C), 864e5); await kp('b814_cand_t', ag, 864e5); } catch (e) { await log(env, 'erro', 'B814: New Corban ' + String((e && e.message) || e).slice(0, 80)); return 0; } }
  if (!C.length) return 0; let pos = +(await kq('b814_pos')) || 0; if (pos >= C.length) pos = 0; const lote = C.slice(pos, pos + 15); await kp('b814_pos', pos + 15 >= C.length ? 0 : pos + 15, 864e5);
  const G = {}; for (const c of lote) { let ob = null; try { const r = await ncReq2(env, 'GET', '/proposals/' + c.id + '/observations'); ob = (r && r.data) || null; } catch (e) { ob = null; } const f = ob ? b814Fase(ob) : null; if (!f) continue; const du = b814Uteis(f.desde, ag); const urg = f.fase === 'anuencia' && f.vence > 0 && f.vence + 864e5 > ag && f.vence - ag < 864e5 + 3600000; if (!urg && du < 2) continue; (G[c.cpf] = G[c.cpf] || []).push(Object.assign({}, c, { f, du, urg })); }
  let n = 0; for (const cpf of Object.keys(G)) { const k = 'b814c_' + cpf + '_' + dia; let ja = []; try { ja = JSON.parse((await kq(k)) || '[]'); } catch (e) { ja = []; } const novos = G[cpf].filter(o => !ja.includes(o.id)); if (!novos.length) continue;
    let tel = ''; try { const d = await ncReq2(env, 'GET', '/proposals/' + novos[0].id); const ph = ((((d && d.data) || {}).customer || {}).phones || [])[0]; if (ph) tel = '(' + String(ph.area_code || '') + ') ' + String(ph.number || ''); } catch (e) {}
    const urg = novos.some(o => o.urg); const nm = (novos[0].nm || '').split(' ').slice(0, 3).join(' ');
    const tit = urg ? '📞 LIGAR HOJE — ANUÊNCIA VENCE: ' + nm : '⏳ TROCA PARADA (' + (novos.some(o => o.f.fase === 'desbloqueio') ? 'desbloqueio' : 'anuência') + '): ' + nm;
    const det = nm + ' · ' + (tel || 'telefone no New Corban') + '\n' + novos.map(b814Diz).join('\n') + '\n' + (urg ? 'A anuência vence e ainda não foi confirmada: ligar e fazer junto com o cliente no Meu INSS.' : 'Se o cliente JÁ fez (print/extrato): cobrar o banco para reprocessar. Se NÃO fez: ligar e fazer junto.');
    try { await avisaNtfy(env, tit, det); n++; await kp(k, JSON.stringify(ja.concat(novos.map(o => o.id))), 2 * 864e5); await log(env, 'aviso', 'B814 ' + (urg ? 'LIGAR anuência' : 'troca parada') + ' ' + novos.map(o => o.num).join(',')); try { await cntMais(env, 'b814'); } catch (e) {} } catch (e) {} }
  return n; }
"""
pares = [
 ["/* B755 (Stefany 21/12 22:34", FUN + "/* B755 (Stefany 21/12 22:34"],
 ["try { await rffRoda(env); } catch (e) {}", "try { await rffRoda(env); } catch (e) {} try { await b814Roda(env); } catch (e) {}"],
]
out = s
for o, n in pares:
  assert out.count(o) == 1, ('velho não único', o[:60]); out = out.replace(o, n)
arq.write_text(out, encoding='utf-8')
(raiz / 'tools' / 'deploy' / 'publicar' / 'b814.json').write_text(json.dumps(pares, ensure_ascii=False, indent=0), encoding='utf-8')
print('ok', len(pares), 'trechos')
