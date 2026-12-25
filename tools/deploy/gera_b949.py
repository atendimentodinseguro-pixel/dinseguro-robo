#!/usr/bin/env python3
# Gera tools/deploy/hunks-b949.json (ou publicar/b949.json com --publicar) e aplica em nuvem/worker.js
# B949 — A MENSAGEM QUE O AGENTE PEDE PELO WHATSAPP WEB SAI DE VERDADE
#
# De onde veio: Stefany 25/12/2026 19:33 ("muita coisa básica não deveria estar chegando como um problema para mim"). Quando a janela de 24 h
# do Zap fecha, o agente não consegue escrever para o cliente e pede "PEDIDO À NUVEM: ROBO: mandar pelo WhatsApp Web a mensagem …". Esse pedido
# ia para a fila do "agente do Chrome", do tempo do Botmaker, que não existe mais: 8 pedidos em 24 e 25/12, nenhum executado. Vinte e dois
# minutos depois a bola voltava, o agente não sabia se a mensagem tinha saído e escrevia "STEFANY: ligar para o cliente". Um deles: cliente que
# só precisa da selfie, com o dinheiro aprovado.
#
# O que faz: a própria nuvem põe a mensagem na fila do WhatsApp Web do robô (a mesma dos avisos, que já funciona), com o rodapé de sempre
# ("para falar com a nossa equipe, toque no link"), confere se saiu, tenta de novo se não saiu e escreve na conversa: "SAIU pelo WhatsApp Web
# às 19:12" ou "NÃO SAIU". Só das 8h às 21h (fora disso espera as 8h). Uma mensagem por cliente a cada 2 h, nunca o mesmo texto no mesmo dia.
# Não manda: cliente com a janela do Zap aberta (regra da Stefany de 23/12 08:31), cliente da lista "não mexer", etiqueta 00 K, link de
# proposta já assinada, texto cortado ou com espaço sem preencher. Nesses casos devolve ao agente com o motivo.
# Rota nova para conversa encerrada, em que não dá para deixar nota: POST /ag/wa { fone, nome, texto } (mesma chave das outras do agente).
# O texto continua sendo o do agente, pelas mesmas regras de hoje. Chave B949 = 0 volta ao de antes.
# Contadores: b949_pede, b949_saiu, b949_nao.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B949 (25/12/2026, Stefany 19:33 'muita coisa básica não deveria estar chegando como um problema para mim'): com a janela de 24 h fechada o agente pede 'ROBO: mandar pelo WhatsApp Web a mensagem …' e o pedido caía na fila do 'agente do Chrome', que não existe mais (8 em 24 e 25/12, nenhum executado); 22 min depois a bola voltava e o agente pedia para a Stefany ligar. Agora a nuvem põe a mensagem na fila do WhatsApp Web do robô (hash AVN_AG949_: o robô conta o que saiu e o que não saiu), com o rodapé de sempre, tenta de novo se não saiu e escreve o resultado na conversa. Só das 8h às 21h; 1 por cliente a cada 2 h; nunca com a janela do Zap aberta. Rota /ag/wa para conversa encerrada. B949 = 0 desliga */
const b949On = env => String((env && env.B949) || '1') !== '0';
/* o texto da mensagem dentro do pedido; null = o pedido não é de mensagem pelo WhatsApp Web */
function waTexto949(cmd) { const s = String(cmd || '').replace(/^ROB[OÔ]\b\s*:?\s*/i, ''), m = /\bwhats\s*app\s*web\b/i.exec(s); if (!m || !/\b(?:mand(?:ar|e|a)|envi(?:ar|e|a)|entreg(?:ar|ue|a))\b[^.;!?]{0,60}$/i.test(s.slice(0, m.index))) return null; const r = s.slice(m.index + m[0].length), a = r.search(/["“«]/), ini = a >= 0 && a <= 170 ? a : -1; let tx = '', cab = '';
  if (ini >= 0) { const f = Math.max(r.lastIndexOf('"'), r.lastIndexOf('”'), r.lastIndexOf('»')); if (f <= ini + 1 || r.length - f > 90) return { erro: 'o texto da mensagem veio cortado (abriu aspas e não fechou no fim): escreva o pedido inteiro numa linha só, com o texto entre aspas' }; tx = r.slice(ini + 1, f); cab = r.slice(0, ini); }
  else { const d = /^[^:]{0,170}:\s*(?=\D)/.exec(r); if (!d) return { erro: 'não achei o texto da mensagem: escreva PEDIDO À NUVEM: ROBO: mandar pelo WhatsApp Web a mensagem "texto", numa linha só' }; tx = r.slice(d[0].length); cab = d[0]; }
  return { texto: tx.trim(), tels: (s.slice(0, m.index) + ' ' + cab).match(/\b55\d{10,11}\b/g) || [] }; }
/* a mensagem guardada para o dia seguinte sai com a saudação da hora em que sai */
const saud949 = tx => { const h = horaBR(), c = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite', i = String(tx).slice(0, 60).search(/\b(?:bom dia|boa tarde|boa noite)\b/i); if (i < 0) return String(tx); const m = /^(?:bom dia|boa tarde|boa noite)/i.exec(String(tx).slice(i))[0]; return String(tx).slice(0, i) + (m[0] === m[0].toUpperCase() ? c : c.toLowerCase()) + String(tx).slice(i + m.length); };
async function waPoe949(env, R, ag) { const W = (await avWebLe(env, 'wa_ord')).filter(x => x && x.h !== R.h && ag - (+x.t || 0) < 12 * 3600000); W.push({ h: R.h, fone: R.fone, nome: R.nome, texto: waRodape712('AGWA_', saud949(R.tx), env), t: ag }); await avWebPoe(env, 'wa_ord', W); }
const waHash949 = (R, ag) => 'AVN_AG949_' + String(R.fone).slice(-8) + '_' + ag.toString(36) + '_' + R.n, waHora949 = () => { const h = horaBR(); return h >= 8 && h < 21; };
/* guarda e põe na fila; { ok: 0, motivo } = não manda */
async function waPede949(env, o) { const nao = m => ({ ok: 0, motivo: m }); if (!b949On(env)) return nao('envio pelo WhatsApp Web a pedido do agente está desligado (B949 = 0)'); const ag = Date.now(), f = f13((o && o.fone) || ''), tx = String((o && o.texto) || '').replace(/\r/g, '').trim(); if (!/^55\d{10,11}$/.test(f)) return nao('telefone inválido'); if (!env.DB || !(await d1x1438(env))) return nao('a nuvem está sem o banco de dados agora: peça de novo em alguns minutos');
  const k = 'wa949:' + f.slice(-8), r0 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); let A = null; try { A = JSON.parse((r0 && r0.v) || 'null'); } catch (e) {} if (o && o.ver) return A ? { ok: 1, situacao: A.st, pedido: hm2(+A.t0), saiu: A.tOk ? hm2(+A.tOk) : '', texto: String(A.tx).slice(0, 120) } : { ok: 1, situacao: 'nenhum pedido nas últimas 48 h' };
  if (tx.length < 15) return nao('o texto da mensagem veio vazio ou curto demais'); if (tx.length > 900) return nao('o texto passou de 900 letras: encurte'); if (/\{\{?\s*\w+\s*\}?\}|<\s*(?:link|nome|valor)\s*>|\[\s*(?:link|nome|valor)\s*\]|\bundefined\b|\bNaN\b|R\$\s*(?:X|N)\b/i.test(tx)) return nao('o texto ainda tem um espaço sem preencher (nome, valor ou link)'); if (/PEDIDO\s+[ÀA]\s+NUVEM|\bSTEFANY\s*:|\bENGENHEIRO\s*:|\bNUVEM\s*:/i.test(tx)) return nao('o texto tem recado interno: mande só o que o cliente vai ler'); if ((tx.match(/\d{3}\.?\d{3}\.?\d{3}-?\d{2}/g) || []).some(x => so2(x).length === 11 && cpfOk(so2(x)))) return nao('o texto leva o CPF do cliente: tire o número');
  if (Array.isArray(o.tels) && o.tels.length && !o.tels.some(x => String(x).slice(-8) === f.slice(-8))) return nao('o telefone do pedido (final ' + String(o.tels[0]).slice(-4) + ') não é o desta conversa (final ' + f.slice(-4) + '): confira o cliente'); if (await naoMexe(env, f)) return nao('cliente na lista NÃO MEXER da Stefany'); if (String(env.B773 || '1') !== '0' && (await cancel773(env, f))) return nao('cliente com a etiqueta 00 K (quer cancelar)');
  if (/https?:\/\//.test(tx)) { try { const L9 = JSON.parse((await kvGet1438(env, 'd01l_' + f.slice(-8))) || '[]'); if (L9.some(l => l && tx.includes(l))) return nao('o texto leva o link de uma proposta JÁ ASSINADA: não mandar'); } catch (e) {} }
  let c = null; try { c = await nvConv(env, f); } catch (e) {} if (c && c._id && !c.isFechado) { const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); const tC = Math.max(0, ...((g && g.j && g.j.messages) || []).filter(m => m && !m.isRemoved && m.autor === 'usuario').map(m => Date.parse(m.createdAt) || 0)); if (tC && ag - tC < 23.5 * 3600000) return nao('a janela do Zap está ABERTA (última mensagem do cliente às ' + hm2(tC) + '): mande direto pela conversa, não pelo WhatsApp Web'); }
  const mesma = A && String(A.tx).replace(/\s+/g, ' ') === tx.replace(/\s+/g, ' '); if (A && A.st === 'fila') return mesma ? { ok: 1, ja: 1, quando: 'já está na fila desde ' + hm2(+A.t0) } : nao('já tem outra mensagem deste cliente na fila do WhatsApp Web desde ' + hm2(+A.t0) + ': espere a confirmação na conversa'); if (A && A.st === 'ok' && mesma && ag - (+A.tOk || 0) < 20 * 3600000) return nao('essa mesma mensagem já saiu pelo WhatsApp Web às ' + hm2(+A.tOk) + ': não repetir'); if (A && A.st === 'ok' && ag - (+A.tOk || 0) < 2 * 3600000) return nao('já saiu uma mensagem pelo WhatsApp Web para ele às ' + hm2(+A.tOk) + ': outra só depois das ' + hm2(+A.tOk + 2 * 3600000));
  const R = { fone: f, conv: /^[0-9a-f]{24}$/.test(String((o && o.conv) || '')) ? String(o.conv) : c && c._id ? String(c._id) : '', nome: String((o && o.nome) || '').slice(0, 60), tx, t0: ag, n: 0, st: 'espera' }, hora = waHora949(); if (hora) { R.n = 1; R.st = 'fila'; R.tf = ag; R.h = waHash949(R, ag); } await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, JSON.stringify(R), ag + 2 * 864e5).run(); if (hora) await waPoe949(env, R, ag); try { await cntMais(env, 'b949_pede'); } catch (e) {} await log(env, 'f2', f.slice(-4) + ' B949: mensagem do agente pelo WhatsApp Web ' + (hora ? 'na fila do robô' : 'guardada para as 8h') + ': "' + tx.replace(/\s+/g, ' ').slice(0, 80) + '"'); return { ok: 1, quando: hora ? 'sai em 1 a 5 minutos; a confirmação aparece na conversa' : 'fora do horário: sai a partir das 8h' }; }
/* o que o robô contou (saiu / não saiu) e o que ficou esperando; chamada a cada batida do robô e pelo relógio */
async function wa949Varre(env, ok, erro) { if (!b949On(env) || !env.DB) return 0; const ag = Date.now(), r = await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'wa949:%' AND exp > ?1 AND (v LIKE '%\"st\":\"fila\"%' OR v LIKE '%\"st\":\"espera\"%') LIMIT 20").bind(ag).all(), L = (r && r.results) || []; if (!L.length) return 0; const S = x => new Set((Array.isArray(x) ? x : []).map(String)), oks = S(ok), ers = S(erro), rb = await env.DB.prepare("SELECT v FROM kv WHERE k = 'batida_viva'").first(), vivo = ag - (Number(rb && rb.v) || 0) < 3 * 60000; let n = 0;
  for (const x of L) { let R = null; try { R = JSON.parse(x.v); } catch (e) { continue; } const muda = async N => { const w = await env.DB.prepare('UPDATE kv SET v = ?2 WHERE k = ?1 AND v = ?3').bind(x.k, JSON.stringify(N), x.v).run(); return !!(w && w.meta && +w.meta.changes === 1); }, nota = async t => { if (R.conv) try { await nvNota(env, { conv: R.conv, fone: R.fone }, t); } catch (e) {} }, cita = '"' + String(R.tx).replace(/\s+/g, ' ').slice(0, 160) + '"';
    if (R.st === 'fila' && oks.has(R.h)) { if (!(await muda(Object.assign({}, R, { st: 'ok', tOk: ag })))) continue; n++; try { await cntMais(env, 'b949_saiu'); } catch (e) {} await log(env, 'f2', R.fone.slice(-4) + ' B949: SAIU pelo WhatsApp Web (' + R.n + 'ª tentativa)'); await nota('SAIU pelo WhatsApp Web às ' + hm2(ag) + ' a mensagem que o agente pediu às ' + hm2(+R.t0) + ': ' + cita + '. Não mandar de novo. Se o cliente tocar no link do rodapé, a resposta dele chega aqui.'); continue; }
    if (!waHora949() || !vivo) continue; const falhou = R.st === 'fila' && ers.has(R.h), espera = Math.min(30, 5 * (+R.n || 1)) * 60000;
    if (falhou && !R.tEr) { await muda(Object.assign({}, R, { tEr: ag })); continue; }   /* o robô pode dar por vencida uma que ainda está saindo: espera antes de repetir */
    if (R.st === 'espera' || (R.tEr && ag - R.tEr >= espera) || (!R.tEr && ag - (+R.tf || 0) > 25 * 60000)) {
      if (R.n >= 6) { if (!(await muda(Object.assign({}, R, { st: 'nao', tNao: ag })))) continue; n++; try { await cntMais(env, 'b949_nao'); } catch (e) {} await log(env, 'erro', R.fone.slice(-4) + ' B949: a mensagem do agente NÃO saiu pelo WhatsApp Web em 6 tentativas (número sem WhatsApp ou aba parada)'); await nota('NÃO SAIU pelo WhatsApp Web, em 6 tentativas, a mensagem que o agente pediu às ' + hm2(+R.t0) + ': ' + cita + '. O número pode não ter WhatsApp. Confira se há outro telefone na proposta.'); continue; }
      const N = Object.assign({}, R, { st: 'fila', n: (+R.n || 0) + 1, tf: ag }); delete N.tEr; N.h = waHash949(N, ag); if (await muda(N)) { await waPoe949(env, N, ag); n++; } continue; }
    if (R.st === 'fila' && !R.tEr && ag - (+R.tf || 0) > 2 * 60000 && !(await avWebLe(env, 'wa_ord')).some(y => y && y.h === R.h)) await waPoe949(env, R, ag); }   /* outra gravação passou por cima da fila: põe de volta com o mesmo código (o robô não repete código) */
  return n; }
"""

T = [
  ["async function avWebVarre(env, ok, erro) { try { if (!env.DB", BLOCO + "async function avWebVarre(env, ok, erro) { try { await wa949Varre(env, ok, erro); } catch (e949) {} /* B949 */ try { if (!env.DB"],
  ["else await log(env, 'f2', f4 + ' já devolvi 2 pedidos ao agente em 30 min → não chamo de novo (fica na fila de gente)'); return 0; };",
   "else await log(env, 'f2', f4 + ' já devolvi 2 pedidos ao agente em 30 min → não chamo de novo (fica na fila de gente)'); return 0; };\n  { const w949 = b949On(env) && /^ROB[OÔ]\\b/i.test(cmd) ? waTexto949(cmd) : null; if (w949) { if (w949.erro) return nao(w949.erro); const r949 = await waPede949(env, { fone, conv, nome: (P && P.nome) || '', texto: w949.texto, tels: w949.tels }); return r949.ok ? 1 : nao(r949.motivo); } }   /* B949 */"],
  ["if (url.pathname === '/ag/enc') {", "if (url.pathname === '/ag/wa') { const k = String(env.AG_CHAVE || ''); if (k.length < 16 || req.method !== 'POST' || String(req.headers.get('authorization') || '') !== 'Bearer ' + k) return new Response('não encontrado', { status: 404 }); let b = {}; try { b = await req.json(); } catch (e) {} try { return json(await waPede949(env, b)); } catch (e) { return json({ ok: 0, motivo: 'erro ' + String((e && e.message) || e).slice(0, 80) }); } }   /* B949: mensagem pelo WhatsApp Web com a conversa encerrada */ if (url.pathname === '/ag/enc') {"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'waPede949' not in s, 'o worker já tem a B949 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b949.json' if '--publicar' in sys.argv else 'hunks-b949.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
