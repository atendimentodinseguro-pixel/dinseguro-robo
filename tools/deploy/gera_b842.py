#!/usr/bin/env python3
# Gera tools/deploy/publicar/b842.json e aplica em nuvem/worker.js
# B842 — VÍDEO DO QUALI SEM ESPERAR A VEZ (Stefany 23/12 17:13: "foi para pós-venda… tem que ensinar ele a ver esse status…
# entrar e pegar o link da chamada de vídeo e mandar"; 17:16: "Cadê o link? Já está liberado").
# Caso real do dia: o banco pôs a proposta em "Aguardando Aprovação - Pós-venda" (auditoria por vídeo) e o link só saiu porque
# o engenheiro furou a fila à mão. Defeitos achados:
#  1) a lista de propostas a olhar vinha na ordem do New Corban (as mais novas no FIM) e a nuvem lê 10 a cada 5 minutos, em
#     rodízio: a proposta recém-assinada esperava até 40 minutos para ser olhada, e com mais de 80 na lista nem entrava;
#  2) depois que o robô lia o link na aba Auditoria, o envio esperava a proposta voltar à vez no rodízio (até mais 40 minutos);
#  3) o pedido ao robô só se repetia depois de 2 horas (B721): se o banco ainda não tinha aberto a videochamada na 1ª leitura,
#     o cliente esperava 2 horas pela 2ª;
#  4) na fila da aba do Quali a leitura do vídeo ia atrás de até 8 ordens de documento.
# AGORA (chave B842; B842 = 0 volta tudo ao que era):
#  - a lista fica com as mais novas primeiro (data de assinatura ou de atualização), Quali na frente como antes;
#  - toda volta (5 min) olha primeiro as "quentes" (as que estão esperando o robô ou acabaram de receber o link) e as
#    VID_NOVOS (5) mais novas da lista, e só depois o lote do rodízio;
#  - o robô devolveu o link → a próxima volta é liberada na hora (no minuto seguinte o link sai);
#  - o robô não achou o link → pede de novo em 10 min, depois 20, 40, 80 e 120 min;
#  - a ordem do vídeo vai na frente das ordens de documento na resposta ao robô.
# ATENÇÃO (achado de 23/12 17:35): este trecho da nuvem já tinha a B721 NO AR (21/12: quem tem o link lido entra primeiro; pedido ao robô
# repete a cada 2 h; observações de 6 dias) e ela NÃO estava no worker.js do repositório (B721 a B729 foram publicadas só com o json).
# O worker.js foi sincronizado antes desta publicação e os trechos abaixo são em cima do que está no ar.
# Não muda texto ao cliente, horário do vídeo (seg a sex 9h–18h, sábado 8h–13h) nem quem recebe.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B842 (Stefany 23/12 17:13 e 17:16, caso real: proposta do Quali em pós-venda às 17:12 e o link da videochamada só saiu às 17:24 porque o engenheiro furou a fila à mão): o vídeo do Quali não espera a vez. "
  "(1) lista com as mais novas primeiro; (2) cada volta olha antes as quentes (esperando o robô / link recém-chegado) e as VID_NOVOS (5) mais novas; (3) link chegou do robô → a próxima volta é liberada; "
  "(4) o pedido ao robô só se repetia depois de 2 h (B721): agora pede de novo em 10, 20, 40, 80 e 120 min; (5) a ordem do vídeo vai na frente das de documento. B842 = 0 desliga tudo. */\n"
  "const b842On = env => String((env && env.B842) || '1') !== '0';\n"
  "const vidT842 = p => { const d = (p && p.dates) || {}; const dt = s => Date.parse(String(s || '').replace(' ', 'T') + '-03:00') || 0; return Math.max(dt(d.updated_at), dt(d.formalization_date)); };\n"
  "const vidNovos842 = env => { const v = env && env.VID_NOVOS; const n = (v === undefined || v === null || v === '') ? 5 : +v; return Math.max(0, Math.min(15, Number.isFinite(n) ? Math.floor(n) : 5)); };\n"
  "const vidLe842 = v => { if (!v) return null; let o = null; try { o = JSON.parse(String(v)); } catch (e) { o = null; } if (o && typeof o === 'object') return { t: +o.t || 0, n: Math.max(1, +o.n || 1) }; const t = +v || 0; return t ? { t, n: 1 } : null; };\n"
  "const vidEspera842 = (env, v, ag) => { if (!b842On(env)) return !(ag - (+v || 0) > 2 * 3600000); if (!v) return false; const o = vidLe842(v); if (!o || !o.t) return false; const min = Math.min(120, 10 * Math.pow(2, Math.min(6, o.n - 1))); return ag - o.t < min * 60000; };   /* true = ainda no prazo de espera (não pede de novo) */\n"
  "const vidPonto842 = (lote, i, R) => { let m = -1; for (let k = Math.max(0, i); k < lote.length; k++) { const j = R.findIndex(y => String(y) === String(lote[k])); if (j >= 0 && (m < 0 || j < m)) m = j; } return m; };   /* limite do New Corban no meio da volta: de qual ponto do rodízio continuar (-1 = o lote do rodízio já foi todo lido) */\n"
  "const vidMarca842 = (env, v, ag) => { if (!b842On(env)) return String(ag); const o = vidLe842(v); return JSON.stringify({ t: ag, n: o && ag - o.t < 6 * 3600000 ? Math.min(9, o.n + 1) : 1 }); };\n"
  "async function vidQuente842(env, ag) { try { const r = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'vid_quente'\").first(); const L = r && r.v ? JSON.parse(r.v) : []; return (Array.isArray(L) ? L : []).filter(x => x && x.id && ag - (+x.t || 0) < 45 * 60000).map(x => x.id).slice(-10); } catch (e) { return []; } }\n"
  "async function vidQuentePoe842(env, id, ag) { try { if (!id) return; const r = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'vid_quente'\").first(); let L = []; try { L = JSON.parse((r && r.v) || '[]'); } catch (e) { L = []; } L = (Array.isArray(L) ? L : []).filter(x => x && x.id && String(x.id) !== String(id) && ag - (+x.t || 0) < 45 * 60000); L.push({ id, t: ag }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('vid_quente', JSON.stringify(L.slice(-10)), ag + 3 * 3600000).run(); } catch (e) {} }\n"
)

VIDEO = (
  "  /* B842: 'PEDIDO À NUVEM: VIDEO' (ou 'VIDEO QUA…') — o agente viu no New Corban a proposta do Quali em pós-venda / auditoria NuVidio → a nuvem põe as propostas do Quali em andamento do cliente na frente da fila do vídeo; em pós-venda ela pede ao robô o Link do Convite e manda na conversa (horário do banco). */\n"
  "  if (/^(?:PEGAR\\s+)?(?:O\\s+)?(?:LINK\\s+(?:DO|DA|DE)\\s+)?V[ÍI]DEO(?:\\s*-?\\s*CHAMADA)?(?:\\s+(?:(?:DA|DO|DE)\\s+)?QUA\\d{6,})?\\s*$/i.test(cmd) && b842On(env)) { const ag8 = Date.now(); const nq8 = ((cmd.match(/QUA\\d{6,}/i) || [''])[0]).toUpperCase(); const cpf8 = so2((P && P.cpf) || ''); if (!nq8 && cpf8.length !== 11) return await nao('não sei o CPF deste cliente → peça com o nº da proposta: VIDEO QUA…');\n"
  "    let L8 = []; try { const r8 = await ncReq2(env, 'GET', nq8 ? '/proposals?search=' + nq8 + '&search_type=bank_proposal_id&per_page=5' : '/proposals?search=' + cpf8 + '&search_type=cpf&per_page=20'); L8 = ((r8 && r8.data) || []).filter(p => p && p.id && String(p.stage || '') === 'in_progress' && /QUALI/i.test(String(((p.proposal || {}).bank || {}).name || '')) && (!nq8 || String((p.bank_reference || {}).proposal_number || '').toUpperCase() === nq8)); } catch (e) { return await nao('o New Corban não respondeu agora (' + String((e && e.message) || e).slice(0, 60) + ') → peça de novo em 1 minuto'); }\n"
  "    if (!L8.length) return await nao('não achei proposta do Quali em andamento ' + (nq8 ? 'com o nº ' + nq8 : 'neste CPF') + ' → o vídeo é só do Quali; confira o nº e peça VIDEO QUA…');\n"
  "    for (const p8 of L8.slice(0, 4)) { await vidQuentePoe842(env, p8.id, ag8); try { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind('vidq_t_' + p8.id).run(); } catch (e) {} } try { await env.DB.prepare(\"DELETE FROM kv WHERE k = 'vidvig_t'\").run(); } catch (e) {}\n"
  "    await log(env, 'f2', f4 + ' PEDIDO DO AGENTE: VIDEO → ' + Math.min(4, L8.length) + ' proposta(s) do Quali na frente da fila do vídeo (B842): ' + L8.slice(0, 4).map(p => String((p.bank_reference || {}).proposal_number || p.id)).join(', ') + ' · se estiver em pós-venda, a nuvem pede o Link do Convite ao robô e manda na conversa (seg a sex 9h–18h, sábado 8h–13h)'); return 1; }\n"
)

T = [
  # 0) ajudantes
  ["const vidBs = p => String((p.bank_reference || {}).bank_status || '');\n",
   AJUDA + "const vidBs = p => String((p.bank_reference || {}).bank_status || '');\n"],
  # 1) lista: as mais novas primeiro (Quali na frente, como antes)
  [".sort((a, b) => (vidQa(env, b) ? 1 : 0) - (vidQa(env, a) ? 1 : 0)).map(p => p.id).slice(0, 80);",
   ".sort((a, b) => ((vidQa(env, b) ? 1 : 0) - (vidQa(env, a) ? 1 : 0)) || (b842On(env) ? vidT842(b) - vidT842(a) : 0)).map(p => p.id).slice(0, 80);"],
  # 2) cada volta: quentes + as mais novas, depois o lote do rodízio (em cima da B721, que já põe na frente quem tem o link lido)
  ["let lote = C.slice(pos, pos + LT9); if (String(env.VID_PRIOR || '1') !== '0' && vidHora719(env)) {",
   "let lote = C.slice(pos, pos + LT9); const R842 = lote; if (b842On(env)) { const S842 = new Set(); const pri842 = (await vidQuente842(env, ag)).concat(C.slice(0, vidNovos842(env))).filter(x => { const k8 = String(x); if (S842.has(k8)) return false; S842.add(k8); return true; }); lote = pri842.concat(lote.filter(x => !S842.has(String(x)))); }   /* B842: quentes e mais novas na frente do rodízio */ if (String(env.VID_PRIOR || '1') !== '0' && vidHora719(env)) {"],
  # 3) limite do New Corban no meio da volta: o ponto do rodízio não conta as da frente
  ["await kp('vid_pos', pos + i822, 86400000);",
   "{ const j842 = b842On(env) ? vidPonto842(lote, i822, R842) : i822; if (j842 >= 0) await kp('vid_pos', pos + j842, 86400000); }"],
  # 4) "já pedi ao robô": prazo de verdade (10, 20, 40, 80, 120 min) em vez de nunca mais
  ["else if (ag - (+(await kq('vidq_t_' + id)) || 0) > 2 * 3600000) {",
   "else if (!vidEspera842(env, await kq('vidq_t_' + id), ag)) {"],
  ["await kp('vidq_t_' + id, ag, 2 * 3600000);",
   "await kp('vidq_t_' + id, vidMarca842(env, await kq('vidq_t_' + id), ag), 2 * 3600000); if (b842On(env)) await vidQuentePoe842(env, id, ag);"],
  # 5) o robô devolveu o link → libera a próxima volta e mantém a proposta quente
  ["if (q && link) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('vidlink_' + q.pid, link, ag + 3 * 864e5).run(); } catch (e) {} }",
   "if (q && link) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('vidlink_' + q.pid, link, ag + 3 * 864e5).run(); } catch (e) {} if (b842On(env)) { await vidQuentePoe842(env, q.pid, ag); try { await env.DB.prepare(\"DELETE FROM kv WHERE k = 'vidvig_t'\").run(); } catch (e) {} } }"],
  # 7) pedido do agente: VIDEO (ou VIDEO QUA…)
  ["  if (/^(?:P[ÓO]S[- ]?VENDA\\s*:?\\s*)?(AVALIA[ÇC][ÃA]O|AVALIA[ÇC][ÕO]ES|",
   VIDEO + "  if (/^(?:P[ÓO]S[- ]?VENDA\\s*:?\\s*)?(AVALIA[ÇC][ÃA]O|AVALIA[ÇC][ÕO]ES|"],
  # 6) na resposta ao robô, a leitura do vídeo vai na frente das ordens de documento
  ["Q719.slice(0, 2).forEach(x => O9.push({ id: x.id, banco: 'Quali', num: x.num, n: 0, vid: 1 }));",
   "const V842 = Q719.slice(0, 2).map(x => ({ id: x.id, banco: 'Quali', num: x.num, n: 0, vid: 1 })); if (b842On(env)) O9.unshift(...V842); else V842.forEach(x => O9.push(x));"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b842.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
