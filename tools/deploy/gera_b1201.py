#!/usr/bin/env python3
# Gera tools/deploy/hunks-b1201.json (ou publicar/b1201.json com --publicar) e aplica em nuvem/worker.js
# B1201 — SOBROU MARGEM, A ETIQUETA 01 J ENTRA SEMPRE
#
# Stefany, 29/12/2026. 08:40: "sempre quando sobra margem […] colocar a tag lá 01J para ele, sempre". 09:24, sobre uma cliente paga sem a etiqueta: "não tem
# necessidade de confirmar, já averbou, eu deveria colocar. Ele esqueceu, tem um furo na análise?". 09:33: "é só você olhar a parcela que a gente fez e olha
# no FullConsig, no Multicorban, a margem que tinha lá. Se a parcela que a gente fez foi menor que a margem que tinha lá, sobrou margem."
#
# O furo: a nuvem só sabia a sobra de quem passou pela simulação dela, com a conversa aberta no Zap. Quem veio do Botmaker, foi digitado pelo agente ou
# estava com a conversa fechada ficava sem etiqueta e ninguém ficava sabendo. Na revisão de 29/12, 35 empréstimos novos pagos em 30 dias: 4 sem a 01 J.
# Agora, no empréstimo novo do INSS (aprovado, desbloqueio, anuência ou pago), a margem é procurada nesta ordem: a que o banco escreveu na proposta, a do
# extrato lido, a da simulação, a do FullConsig, a do Multicorban (consulta normal; a flash paga nunca). Sobra = margem − parcela − parcelas das outras
# propostas novas do mesmo benefício. R$ 40 ou mais → 01 D + 01 J, sai a 01 K; menos → 01 D + 01 K (a 01 J que já existir fica: pode ser de outro benefício). A etiqueta vai no contato pelo telefone, sem
# precisar de conversa aberta. Não achou a margem → tenta de novo de hora em hora, até 8 vezes; de noite, uma ronda pega os pagos dos últimos 3 dias que
# ficaram sem avaliação. B1201 = 0 volta ao de antes. Contadores: b1201_j, b1201_k, b1201_banco, b1201_extr, b1201_sim, b1201_fc, b1201_mc, b1201_sem.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

NOVO = r"""/* B1201 SOBROU MARGEM, A 01 J ENTRA SEMPRE (Stefany 29/12 08:40 '01J para ele, sempre' · 09:24, cliente paga sem a etiqueta: 'já averbou, eu deveria colocar… tem um furo na análise?' · 09:33 'olhar a parcela que a gente fez e olha no FullConsig, no Multicorban, a margem que tinha lá'): a nuvem só sabia a sobra de quem passou pela simulação dela com a conversa aberta no Zap. Agora procura a margem na proposta do banco, no extrato, na simulação, no FullConsig e no Multicorban (consulta normal, nunca a flash paga), desconta as outras propostas novas do mesmo benefício e põe a etiqueta pelo telefone. Sem margem conhecida, tenta de hora em hora (8 vezes) e registra. B1201 = 0 volta ao de antes; contadores b1201_* */
const b1201On = env => String((env && env.B1201) || '1') !== '0';
const novo1201 = d => /^margem livre$/.test(prod934(d)) && !ncEhAum(d) && !/CLT|TRABALHADOR|FGTS|SIAPE/i.test(String((((d || {}).proposal || {}).covenant || {}).name || ''));
/* a margem que o banco escreveu na proposta (null = não diz). No C6, consulta com a DDB em branco é benefício bloqueado: os valores vêm zerados e não valem */
const mgBanco1201 = tx => { const s = String(tx || ''); let m = s.match(/Margem livre R\$ ?(-?[\d.]*\d,\d{2})/i); if (m) return numL2(m[1]); m = s.match(/Valor da margem dispon[ií]vel:\s*(-?[\d.]*\d,\d{2})/i); if (m) return /DDB:\s*\d{2}\/\d{2}\/\d{4}/i.test(s) ? numL2(m[1]) : null; m = s.match(/Margem dispon[ií]vel total para o cliente:\s*(\d+(?:[.,]\d{1,2})?)/i); return m ? parseFloat(m[1].replace(',', '.')) : null; };
const AVB1201 = /Confirma[çc][ãa]o de averba[çc][ãa]o realizada|^\s*Averbado\b|Averba[çc][ãa]o (?:conclu[ií]da|efetuada)|AGUARDA ANU[EÊ]NCIA|AGUARDANDO ANU[EÊ]NCIA/i;
/* a sobra: { sob, mg, de } · null = nenhuma fonte disse */
async function sobra1201(env, f9, d, P) { const id = String(d.id), tt = x => Date.parse(String(x || '').replace(' ', 'T') + '-03:00') || 0, pc = parc934(d) / 100, nb = nb1687(((d.benefit) || {}).registration_number), cpf = String(((d.customer) || {}).cpf || '').replace(/\D/g, '').padStart(11, '0'); if (!(pc > 0) || cpf.length !== 11 || /^0+$/.test(cpf)) return null;
  const rl = await ncReq2(env, 'GET', '/proposals?search=' + cpf + '&search_type=cpf&per_page=50'), cria = tt((d.dates || {}).created_at), irmas = ((rl && rl.data) || []).filter(x => x && String(x.id) !== id && novo1201(x) && x.stage !== 'canceled' && !(x.dates || {}).cancellation_date && (!nb || nb1687((x.benefit || {}).registration_number) === nb) && Math.abs(tt((x.dates || {}).created_at) - cria) < 60 * 864e5), O = [];
  for (const x of irmas) { let vale = x.stage === 'paid' || x.stage === 'in_progress'; if (!vale) { const e = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind('evo_' + x.id).first(); vale = /^(aprovado|desbloqueio|anuencia)\|/.test(String((e && e.v) || '')); } if (vale) O.push({ c: parc934(x) / 100, t: tt((x.dates || {}).payment_date) || Date.now(), cr: tt((x.dates || {}).created_at) }); }
  const arr = v => Math.round(v * 100) / 100, fecha = (mg, t, de, depois) => ({ mg, de, sob: arr(mg - (depois ? 0 : pc) - O.filter(x => x.t > t).reduce((s, x) => s + x.c, 0)) });
  { const L = (await obs974(env, id)) || [], avb = Math.min(...L.filter(x => AVB1201.test(x.tx)).map(x => x.t), Infinity); for (const x of L) { const mg = mgBanco1201(x.tx); if (mg === null) continue; if (x.t >= avb) return fecha(Math.max(0, mg), x.t, 'banco', 1); if (mg + 0.5 >= pc) return fecha(mg, x.t, 'banco'); } }
  { const E = P && P.extr, t = +(E && E.t) || 0; if (E && !E.outro && +E.disp + 0.5 >= pc && t > cria - 15 * 864e5 && t < (tt((d.dates || {}).payment_date) || Infinity) && (!nb || !nb1687((P.ficha || {}).beneficio) || nb1687((P.ficha || {}).beneficio) === nb)) return fecha(+E.disp, t, 'extr'); }
  { const mg = f2Num(P && P.marg), t = +(P && P.tSim) || 0; if (mg + 0.5 >= pc && t > cria - 15 * 864e5 && (!nb || !nb1687((P.ficha || {}).beneficio) || nb1687((P.ficha || {}).beneficio) === nb)) return fecha(mg, t, 'sim'); }
  /* consulta de agora: se a parcela já está na lista de empréstimos, ou a margem é menor que ela, a base já descontou */
  const base = (mg, cts, de) => { const tem = v => (cts || []).some(c => Math.abs((+c.parcela || 0) - v) < 0.011), dep = tem(pc) || mg + 0.5 < pc; return { mg, de, sob: arr(Math.max(0, mg) - (dep ? 0 : pc) - (dep ? 0 : O.filter(x => !tem(x.c)).reduce((s, x) => s + x.c, 0))) }; };
  let f = null; try { f = await fcFicha(cpf, c => fcPost(env, c)); } catch (e) {} if (f && !f.erro) { const b = [f].concat(f.outrosF || []).find(x => nb && nb1687(x.beneficio) === nb) || (nb ? null : f); if (b && typeof b.margem === 'number' && !(f2Novo90(b) && b.margem < 25)) return base(b.margem, b.contratos, 'fc'); }
  const g = { nb }; let R = null; try { R = await mcFicha(env, cpf, 'dataBase', g); } catch (e) {} if (R && (!nb || nb1687(R['Número Benefício']) === nb)) { const s = String(R['Margem disponível'] || R['Margem Disponível'] || ''); if (/\d/.test(s)) return base(numL2(s.replace(/[^\d.,-]/g, '')), null, 'mc'); } return null; }
/* avalia e põe a etiqueta. volta = quantas vezes já tentou */
async function etq1201(env, f9, d, quando, volta) { const id = String((d && d.id) || ''), k = 'etqj_' + id, kf = 'sob1201_' + id, ag = Date.now(); if (!id || !/^55\d{10,11}$/.test(String(f9 || '')) || (await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first())) return ''; const n = +volta || 0, deixa = async pq => { if (n >= 8) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(kf).run(); await cntMais(env, 'b1201_sem'); await log(env, 'f2', f9.slice(-4) + ' 01 J/01 K: ' + pq + ' em ' + n + ' tentativas → sem etiqueta de sobra, conferir a margem (B1201)'); return ''; } await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(kf, JSON.stringify({ f: f9, q: quando, n: n + 1, t: ag + 3600000 }), ag + 4 * 864e5).run(); return ''; };
  let S = null; try { S = await sobra1201(env, f9, d, await f2Pega(env, f9)); } catch (e) { return await deixa('a consulta falhou'); } if (!S) return await deixa('nenhuma consulta disse a margem');
  const J = S.sob >= 40, r = await zrApi(env, '/api/vincular_etiquetas', { chatId: f9, labels_to_add: [F2_ET_D, J ? F2_ET_J : F2_ET_K], labels_to_remove: J ? [F2_ET_K] : [] }, { fone: f9, fEnvio: f9 }); if (r !== 'ok') return await deixa('o Zap não aceitou a etiqueta');
  await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, (J ? 'J|' : 'K|') + S.sob + '|' + S.de, ag + 60 * 864e5).run(); await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(kf).run(); await cntMais(env, J ? 'b1201_j' : 'b1201_k'); await cntMais(env, 'b1201_' + S.de);
  const tx = J ? '01 D + 01 J (sobra R$ ' + brl2(S.sob) + ' de parcela)' : '01 D + 01 K (sem sobra de margem)', de = { banco: 'escrita pelo banco', extr: 'do extrato', sim: 'da simulação', fc: 'do FullConsig', mc: 'do Multicorban' }[S.de]; try { const c = await nvConv(env, f9); if (c && c._id && !c.isFechado) await nvNota(env, { sid: String(c.sessionId || ''), conv: String(c._id), fone: f9, fEnvio: f9 }, 'ETIQUETA NA ' + quando + ': ' + tx + ' · margem ' + de + ' R$ ' + brl2(S.mg) + ' · parcela R$ ' + brl2(parc934(d) / 100)); } catch (e) {} await log(env, 'f2', f9.slice(-4) + ' ' + quando + ' → ' + tx + ' · margem ' + de + ' (B1201)'); return tx; }
/* de 10 em 10 min refaz quem ficou esperando a margem; às 20h procura pagos dos últimos 3 dias que ninguém avaliou */
async function varre1201(env) { if (!b1201On(env) || !env.DB || String(env.F2_EXTRA || '1') === '0' || !(await d1x1438(env))) return 0; const ag = Date.now(), h = horaBR(), dia = diaCnt(ag); if (h < 8 || h >= 21 || Math.floor(ag / 60000) % 10 !== 7) return 0; let n = 0;
  if (h >= 20) { const kd = 'b1201_dia', u = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(kd).first(); if (!u || u.v !== dia) { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(kd, dia, ag + 3 * 864e5).run(); let cur = '', pg = 0; const L = []; do { const r = await ncReq2(env, 'GET', '/proposals' + (cur ? '?per_page=200&cursor=' + encodeURIComponent(cur) : '?per_page=200&updated_since=' + encodeURIComponent(new Date(ag - 3 * 864e5).toISOString()))); ((r && r.data) || []).forEach(x => L.push(x)); cur = (r && r.meta && r.meta.next_cursor) || ''; pg++; } while (cur && pg < 6);
      for (const x of L) if (x && x.stage === 'paid' && novo1201(x)) await env.DB.prepare("INSERT OR IGNORE INTO kv (k, v, exp) SELECT ?1, ?2, ?3 WHERE NOT EXISTS (SELECT 1 FROM kv WHERE k = ?4)").bind('sob1201_' + x.id, JSON.stringify({ f: '', q: 'APROVAÇÃO/PAGO', n: 0, t: ag }), ag + 4 * 864e5, 'etqj_' + x.id).run(); } }
  for (const r of ((await env.DB.prepare("SELECT k, v FROM kv WHERE k >= 'sob1201_' AND k < 'sob1201`' AND exp > ?1 ORDER BY json_extract(v, '$.t') LIMIT 3").bind(ag).all()).results) || []) { let j = {}; try { j = JSON.parse(r.v) || {}; } catch (e) {} if (+j.t > ag) break; const id = r.k.slice(8); try { const x = await ncReq2(env, 'GET', '/proposals/' + id), d = (x && x.data) || x || {}; if (!d.id || d.stage === 'canceled') { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(r.k).run(); continue; } const ph = ((d.customer || {}).phones || [])[0], f = j.f || (ph ? f13('55' + String(ph.area_code || '') + String(ph.number || '')) : ''); if (!/^55\d{10,11}$/.test(f)) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(r.k).run(); continue; } if (await etq1201(env, f, d, String(j.q || 'APROVAÇÃO/PAGO'), +j.n || 0)) n++; } catch (e) { await env.DB.prepare('UPDATE kv SET v = ?1 WHERE k = ?2').bind(JSON.stringify(Object.assign({}, j, { t: ag + 1800000 })), r.k).run(); } } return n; }
"""
h("async function etqSobra(env, f9, d, quando) { try { if (String(env.F2_EXTRA || '1') === '0') return '';",
  NOVO + "async function etqSobra(env, f9, d, quando) { try { if (String(env.F2_EXTRA || '1') === '0') return ''; if (b1201On(env) && novo1201(d)) return await etq1201(env, f9, d, quando);   /* B1201 */")
# a evolução: bloqueado ou anuência também é proposta aprovada
h("if (f[0] === 'aprovado') { try { await etqSobra(env, f9, d, 'APROVAÇÃO'); } catch (e) {} }",
  "if (f[0] === 'aprovado' || (b1201On(env) && novo1201(d) && (f[0] === 'desbloqueio' || f[0] === 'anuencia'))) { try { await etqSobra(env, f9, d, 'APROVAÇÃO'); } catch (e) {} }   /* B1201: bloqueado ou esperando a anuência já é aprovado */")
# o relógio
h("if (typeof etq1117 === 'function') ctx.waitUntil(etq1117(env).catch(() => {}));   /* B1117 */",
  "if (typeof etq1117 === 'function') ctx.waitUntil(etq1117(env).catch(() => {}));   /* B1117 */ if (typeof varre1201 === 'function') ctx.waitUntil(varre1201(env).catch(() => {}));   /* B1201 */")

def main():
    s = W.read_text(encoding='utf-8'); n0 = len(s)
    for i, (a, b) in enumerate(T, 1):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1201.json' if '--publicar' in sys.argv else 'hunks-b1201.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
