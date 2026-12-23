#!/usr/bin/env python3
# Gera tools/deploy/publicar/b815.json e aplica em nuvem/worker.js
# B815 (Stefany 23/12 08:31, com foto: "Cliente com atendimento aberto no Zap recebeu mensagem no WhatsApp Web").
# Caso real: troca do C6 de 23/12, ainda SEM assinar, e o cliente recebeu (22/12 e 23/12) o aviso da retenção
# ("sua proposta está andando… o banco pode te ligar") pelo WhatsApp Web, com a conversa do Zap aberta.
# Achados de 23/12 na régua da portabilidade (44 réguas vivas, 36 do C6):
#   1. 34 das 44 não tinham o departamento do Zap: a busca da conversa pelo telefone devolve a conversa sem esse campo,
#      a régua dizia "sem conversa no Zap" e mandava pelo WhatsApp Web mesmo com a janela de 24 h aberta.
#   2. 7 réguas do C6 começaram com o refin do par ainda em "AGUARDA FORM DIG WEB" (cliente não assinou): o refin
#      recém-digitado passa alguns minutos sem o status "PENDENTE" e a conferência antiga (B611) deixava passar.
#   3. O refin do par era o de MAIOR número entre os vizinhos: com 3 trocas, duas réguas ficaram com o refin
#      (e o troco) da terceira. O aviso da retenção falava o troco de UMA troca, não o do cliente.
# Agora:
#   - conversa do Zap sem departamento → usa o departamento do pedido desta conversa ou do último envio ao telefone (D1);
#   - a régua manda pelo Zap quando a janela de 24 h está aberta; só cai no WhatsApp Web com a janela fechada;
#   - C6 com o refin esperando a assinatura não começa régua; régua já começada espera calada (confere de 30 em 30 min);
#   - o par é o refin logo depois da portabilidade; réguas vivas com o par errado se corrigem sozinhas;
#   - o aviso da retenção fala o troco somado das trocas vivas do cliente no mesmo banco de origem.
# Chave B815 = 0 volta ao de antes.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

FN = r'''/* B815 (Stefany 23/12 08:31 'cliente com atendimento aberto no Zap recebeu mensagem no WhatsApp Web'; caso real de 23/12: troca do C6 sem assinar recebeu duas vezes o aviso da retenção pelo WhatsApp Web com a conversa do Zap aberta). (1) conversa do Zap sem departamento → usa o do pedido desta conversa ou o do último envio ao telefone; (2) a régua da portabilidade manda pelo Zap com a janela aberta e só vai ao WhatsApp Web com a janela fechada; (3) C6 com o refin esperando a assinatura não começa régua e a que já começou espera calada; (4) o par é o refin logo depois da portabilidade; (5) o aviso da retenção fala o troco somado do cliente. B815 = 0 volta ao de antes. */
const NA815 = /AGUARDA\s+FORM|FORM\s+DIG|PENDENTE\s+FORMALIZ/i; const INI815 = /^(AGUARDA\s+REFIN|CADASTRO\s+DE\s+PROPOSTA|ANDAMENTO|PENDENTE.*)?$/i;
function naoAss815(port, refin) { const tx = y => { const b = (y && y.bank_reference) || {}; return [String(b.bank_status_description || '').trim(), String(b.bank_status || '').trim()]; }; if (!refin) return false; const r = tx(refin), p = tx(port); return NA815.test(r[0] + ' ' + r[1]) && INI815.test(p[0] || p[1]); }
function naoAssSt815(R) { if (!R || !R.refin || !R.st) return false; return NA815.test(String(R.st[R.refin] || '')) && INI815.test(String(R.st[R.id] || '').trim()); }
function par815(L, id) { const dist = x => (+x.id > +id ? +x.id - +id : 10 + +id - +x.id); return (L || []).filter(x => x && Math.abs(+x.id - +id) <= 5).sort((a, b) => dist(a) - dist(b))[0] || null; }
async function sid815(env, c, f) { try { if (!c || String(env.B815 || '1') === '0' || zrSidDe(c) || !env.DB) return c; const f1 = String(f || '').replace(/\D/g, ''); const f2 = f1.length === 13 ? f1.slice(0, 4) + f1.slice(5) : f1.length === 12 ? f1.slice(0, 4) + '9' + f1.slice(4) : f1; const ok = s => /^[0-9a-f]{8}-[0-9a-f-]{20,40}$/i.test(String(s || '')); const campos = Object.keys(c).slice(0, 40).join(','); let s = '', de = ''; try { const r2 = await env.DB.prepare("SELECT json_extract(v, '$.sid') AS sid, json_extract(v, '$.conv') AS conv FROM f2 WHERE fone IN (?1, ?2) ORDER BY t DESC LIMIT 1").bind(f1, f2).first(); if (r2 && ok(r2.sid) && String(r2.conv || '') === String(c._id || '')) { s = String(r2.sid); de = 'pedido desta conversa'; } else if (r2 && ok(r2.sid)) de = String(r2.sid); } catch (e) {} if (!s) { try { const r1 = await env.DB.prepare("SELECT sid FROM zel WHERE fone IN (?1, ?2) AND sid <> '' ORDER BY t DESC LIMIT 1").bind(f1, f2).first(); if (r1 && ok(r1.sid)) { s = String(r1.sid); de = 'último envio a este telefone'; } } catch (e) {} } if (!s && ok(de)) { s = de; de = 'pedido deste telefone'; } if (s) c.sid = s; try { await cntMais(env, s ? 'b815_sid' : 'b815_sem_sid'); } catch (e) {} try { const q = await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('b815_ch_' + diaCnt(Date.now()), '1', Date.now() + 2 * 864e5).run(); if (q && q.meta && +q.meta.changes === 1) await log(env, 'f2', f1.slice(-4) + ' B815: a conversa do Zap veio sem departamento (campos: ' + campos + ') → ' + (s ? 'usei o departamento do ' + de : 'não achei departamento guardado')); } catch (e) {} } catch (e) {} return c; }
async function troco815(env, R) { const meu = +((R && R.troco) || 0) || 0; try { if (String(env.B815 || '1') === '0' || !env.DB || !R || !R.fone) return meu; const rs = await env.DB.prepare("SELECT v FROM kv WHERE k LIKE 'rpt:%' AND v LIKE ?1 AND v NOT LIKE '%\"fim\":%' LIMIT 20").bind('%"fone":"' + String(R.fone) + '"%').all(); const porId = new Map([[String(R.id), R]]); for (const x of ((rs && rs.results) || [])) { let o = null; try { o = JSON.parse(x.v); } catch (e) {} if (o && o.id !== undefined && !porId.has(String(o.id))) porId.set(String(o.id), o); } const vistos = new Set(); let tot = 0; for (const o of porId.values()) { if (!o || o.fim || String(o.fone || '') !== String(R.fone) || String(o.bco || '') !== String(R.bco || '') || !(+o.troco > 0)) continue; const k = String(o.refin || ('p' + o.id)); if (vistos.has(k)) continue; vistos.add(k); tot += +o.troco; } return tot > 0 ? Math.round(tot * 100) / 100 : meu; } catch (e) { return meu; } }
async function parConserta815(env, R) { const det = await ncReq2(env, 'GET', '/proposals/' + R.id); const d = (det && det.data) || det || {}; const cpf = String((d.customer || {}).cpf || '').replace(/\D/g, '').replace(/^0+/, ''); const bk = +((((d.proposal || {}).bank) || {}).id); if (!cpf || !bk) return 0; const r = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=30'); const p = par815(((r && r.data) || []).filter(x => +(((x.proposal || {}).product || {}).id) === 9 && +(((x.proposal || {}).bank || {}).id) === bk && String(x.stage) !== 'canceled'), +R.id); if (!p || +p.id === +R.refin) return 0; const ant = R.refin; if (R.st && ant) delete R.st[ant]; R.refin = p.id; R.troco = +((p.proposal || {}).released_amount) || R.troco; await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: par corrigido — a portabilidade ' + R.id + ' estava com o refin ' + ant + ', de outra troca; o dela é o ' + p.id + ' (B815)'); return 1; }
'''

T = [
 # funções novas + a busca da conversa passa a completar o departamento
 ["async function nvConv(env, fone) {", FN + "async function nvConv(env, fone) {"],
 ["if (best) return best; } } catch (e) {} return c; } } return null; }   /* B730",
  "if (best) return await sid815(env, best, f); } } catch (e) {} return await sid815(env, c, f); } } return null; }   /* B815: conversa sem departamento sai com o departamento guardado */   /* B730"],
 # a régua manda pelo Zap com a janela aberta
 ["if (!r && !R.h && !R.sid && String(env.RPT_SID || '1') !== '0') {",
  "if (!r && !R.h && String(env.B815 || '1') !== '0') { let j815 = null; try { j815 = await janela640(env, R.fone); } catch (e815) {} if (!j815) r = { ok: false, motivo: 'janela de 24 h fechada no Zap (B815)' }; else { const s815 = zrSidDe(j815.c); if (s815) R.sid = s815; if (!R.conv && j815.c && j815.c._id) R.conv = String(j815.c._id); } }   /* B815: janela aberta → Zap, com o departamento da conversa; fechada → WhatsApp Web (B766) */ if (!r && !R.h && !R.sid && String(env.RPT_SID || '1') !== '0') {"],
 # o par certo e a régua do C6 só começa depois da assinatura
 ["let refin = 0, troco = 0; try { const cpf = String((d.customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '');",
  "let refin = 0, troco = 0, na815 = 0; try { const cpf = String((d.customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '');"],
 ["const R9 = R9a.find(x => Math.abs(x.id - d.id) <= 5) || R9a[0];",
  "const R9 = (String(env.B815 || '1') !== '0' ? par815(R9a, d.id) : R9a.find(x => Math.abs(x.id - d.id) <= 5)) || R9a[0];   /* B815: o par é o refin logo depois da portabilidade */"],
 ["if (R9) { refin = R9.id; troco = +((R9.proposal || {}).released_amount) || 0; } } catch (e) {}",
  "if (R9) { refin = R9.id; troco = +((R9.proposal || {}).released_amount) || 0; if (String(env.B815 || '1') !== '0' && /\\bc6\\b/i.test(String((pp.bank || {}).name || '')) && naoAss815(d, R9)) na815 = 1; } } catch (e) {} if (na815) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('rptna_' + d.id, String(Date.now()), Date.now() + 30 * 60000).run(); } catch (e) {} return 0; }   /* B815: C6 com o refin esperando a assinatura → ainda não começa a régua (confere de novo em 30 min) */"],
 ["c6: /\\bc6\\b/i.test(String((pp.bank || {}).name || '')) ? 1 : 0 };   /* B654: nº no banco e C6 */",
  "c6: /\\bc6\\b/i.test(String((pp.bank || {}).name || '')) ? 1 : 0 };   /* B654: nº no banco e C6 */ if (String(env.B815 || '1') !== '0') R.par815 = 1;"],
 ["const ja = await env.DB.prepare('SELECT k FROM kv WHERE k = ?1').bind('rpt:' + x.id).first(); if (ja) continue; const det = await ncReq2(env, 'GET', '/proposals/' + x.id); n += await rptVe(env, (det && det.data) || det || {}, c6Ass);",
  "const ja = await env.DB.prepare('SELECT k FROM kv WHERE k = ?1').bind('rpt:' + x.id).first(); if (ja) continue; if (String(env.B815 || '1') !== '0') { const na = await env.DB.prepare('SELECT k FROM kv WHERE k = ?1 AND exp > ?2').bind('rptna_' + x.id, Date.now()).first(); if (na) continue; }   /* B815 */ const det = await ncReq2(env, 'GET', '/proposals/' + x.id); n += await rptVe(env, (det && det.data) || det || {}, c6Ass);"],
 # régua viva: conserta o par uma vez e espera calada enquanto o C6 não foi assinado
 ["if (ag - (+R.stT || 0) > 30 * 60000) { R.stT = ag; for (const id of [R.id, R.refin].filter(Boolean)) {",
  "if (ag - (+R.stT || 0) > 30 * 60000) { R.stT = ag; if (R.c6 && !R.par815 && String(env.B815 || '1') !== '0') { R.par815 = 1; try { await parConserta815(env, R); } catch (e815) {} }   /* B815: par errado se corrige uma vez */ for (const id of [R.id, R.refin].filter(Boolean)) {"],
 ["      /* respostas do cliente */",
  "      if (String(env.B815 || '1') !== '0' && R.c6 && !R.pago && naoAssSt815(R)) { if (!R.na815) { R.na815 = ag; try { await cntMais(env, 'b815_espera'); } catch (eC) {} await log(env, 'f2', String(R.fone).slice(-4) + ' RÉGUA DA PORT: C6 ' + (R.num || R.id) + ' ainda NÃO assinado (' + String(R.st[R.refin] || '').slice(0, 40) + ') → a régua espera a assinatura e não manda nada ao cliente (B815)'); } if (ult && ult.t > (+R.lido || 0)) R.lido = ult.t; R.prox = ag + 30 * 60000; await grava(); continue; } if (R.na815) { delete R.na815; R.ass = ag; }   /* B815 */\n      /* respostas do cliente */"],
 ["const r = await manda(RPT_TX.d0(R.nm, R.bco, R.troco));",
  "const r = await manda(RPT_TX.d0(R.nm, R.bco, await troco815(env, R)));   /* B815: troco somado das trocas do cliente no mesmo banco de origem */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'sid815' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b815.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
