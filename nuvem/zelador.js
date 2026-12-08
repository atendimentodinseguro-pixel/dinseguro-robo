/* ===== ZELADOR DAS CONVERSAS ABERTAS DO ZAP (Stefany 08/12 11:37–11:55: "não faz sentido chamar a gente para fazer um follow-up que a nuvem pode fazer… a nuvem vai fazer") =====
   A nuvem passa sozinha, sem chamar agente, em toda conversa do Zap que ela conhece (tabela zel: toda conversa em que a nuvem mandou mensagem ou chamou o agente, mais as da fila f2 dos últimos 7 dias).
   Regras aprovadas na enquete de 08/12 11:49:
   - Janela de 24 h ABERTA (padrão do robô do Botmaker, 21/11 e 26/11):
     · sem margem / 07 não identificado / banco não faz → fecha na hora (30 min depois da última mensagem);
     · simulação enviada e o cliente quieto → 1 h "ficou dúvida?" → dia seguinte a partir das 8h o último toque → 2 h sem resposta: aviso de encerramento + 01 A + fecha;
     · não mandou CPF (Chegou / Consultando CPF / sem card, sem 01 A e sem 01 D) → 2 h depois da nossa última mensagem: aviso de encerramento + 01 C + fecha;
     · link enviado → os toques do link continuam com a fila f2 (não mexe aqui).
   - Janela de 24 h FECHADA (não dá para mandar mensagem livre):
     · fase em andamento (assinou, falta desbloqueio/anuência, aprovado aguardando 90 dias, pago) → NÃO fecha;
     · com margem (simulação ou link enviado, 01 A ou 01 D) → etiqueta 01 A (se não tiver 01 D) + fecha; o card fica na fase em que está;
     · sem margem / 07 / banco não faz → etiqueta certa + fecha;
     · sem CPF → 01 C + fecha;
     · pendência "precisa de agente" → classifica pela fase e fecha, igual aos outros.
   - Só das 8h às 21h; nunca 2 mensagens nossas em menos de 1 h; cliente que escreveu por último → não mexe (é atendimento, o semRespVarre cuida).
   Chave ZEL: '1' (padrão, Stefany 08/12 12:13 "quero tudo funcionando agora") = faz · 'teste' = só anota o que faria (kv zelp:<fone>) · '0' = desliga. */
const ZEL_ST = { chegou: '6b0b477be2fe0358135f1ea1', cpf: '6b0b477be2fe0358135f1ea2', sim: '6b0b477be2fe0358135f1ea3', link: '6b0b477be2fe0358135f1ea4', assinou: '6b0b477be2fe0358135f1ea5', desbl: '6b0b477be2fe0358135f1ea6', aprov: '6b129d277a7e57aaf97cea7f', pago: '6b0b477be2fe0358135f1ea7', sem: '6b0b477be2fe0358135f1ea8', desistiu: '6b0b477be2fe0358135f1ea9', j01: '6b12a265c28272a1284a2621', n07: '6b12a1ba60f7f50aa636753b', bnf: '6b12a0c7fb23a28b5a3d9853' };
const ZEL_ET = { a: '6a43c01103ff79b4de767ef9', c: '6b08ec6a9af207d3eee3dabe', d: '6b08ec6a6cadf2616f61e8eb', i: '6a43bfc737dcd38f1bb54e56', k: '6b08ec6b4e1fb1a52dfa6957', n07: '6a43c00537dcd38f1bb54e56', loasI: '6a441177430d92a15e950623', sair: '6a2b1ae8c7be57bca35905bc', sair2: '6a357976d418166b8644a8ac' };
const ZEL_ANDAMENTO = [ZEL_ST.assinou, ZEL_ST.desbl, ZEL_ST.aprov, ZEL_ST.pago, ZEL_ST.j01];
const ZEL_SEM = [ZEL_ST.sem, ZEL_ST.n07, ZEL_ST.bnf];
const ZEL_PULA = ['5531989446187', '5531971395811', '5531997640836'];
const zelDia = t => new Date((t || Date.now()) - 3 * 3600000).toISOString().slice(0, 10);
const zelSaud = () => { const h = horaBR(); return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'; };
const ZEL_TX = {
  s1: () => 'Ficou alguma dúvida sobre a simulação? 😊 Se quiser, já deixo a sua proposta prontinha: é só me responder *SIM* 🙏',
  s2: () => zelSaud() + '! 😊 Passando para saber se você ainda tem interesse na simulação que te mandei. Se quiser, já deixo tudo pronto pra você: é só responder *SIM* 🙏',
  fim: () => 'Vou encerrar o atendimento por aqui, tá bom? 😊 Se precisar de mais alguma coisa, é só me chamar aqui que eu te atendo 🙏'
};
async function zelDb(env) { if (!env.DB) return false; await env.DB.prepare('CREATE TABLE IF NOT EXISTS zel (fone TEXT PRIMARY KEY, sid TEXT, t INTEGER, chk INTEGER, v TEXT)').run(); return true; }
async function zelMarca(env, fone, sid) { try { const f = String(fone || '').replace(/\D/g, ''); if (!/^55\d{10,11}$/.test(f) || /^bm:/.test(String(sid || '')) || !(await zelDb(env))) return; await env.DB.prepare("INSERT INTO zel (fone, sid, t, chk, v) VALUES (?1, ?2, ?3, 0, '{}') ON CONFLICT(fone) DO UPDATE SET sid = CASE WHEN ?2 <> '' THEN ?2 ELSE sid END").bind(f, String(sid || ''), Date.now()).run(); } catch (e) {} }
async function zelSemeia(env) { try { if ((await kvGet1438(env, 'zel_semeado')) === '1') return; const rs = ((await env.DB.prepare('SELECT fone, v FROM f2 WHERE t > ?1 LIMIT 400').bind(Date.now() - 7 * 864e5).all()).results) || []; for (const r of rs) { let P = {}; try { P = JSON.parse(r.v || '{}'); } catch (e) {} await zelMarca(env, P.fEnvio || r.fone, P.sid || ''); } try { const r2 = ((await env.DB.prepare('SELECT fone FROM semresp').all()).results) || []; for (const r of r2) await zelMarca(env, r.fone, ''); } catch (e) {} await kvPut1438(env, 'zel_semeado', '1'); } catch (e) {} }
async function zelUm(env, r) {   /* uma conversa (chamada pela fila dinseguro-fila ou direto) */
  const modo = String(env.ZEL || '1'); if (modo === '0') return 0;
  const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;
  let n = 0; const T = m => Date.parse(m && m.createdAt) || 0;
    let S = {}; try { S = JSON.parse(r.v || '{}') || {}; } catch (e) { S = {}; }
    const grava = async (chk) => { await env.DB.prepare('UPDATE zel SET chk = ?2, v = ?3 WHERE fone = ?1').bind(r.fone, chk, JSON.stringify(S)).run(); };
    const some = async () => { await env.DB.prepare('DELETE FROM zel WHERE fone = ?1').bind(r.fone).run(); };
    try {
      if (ZEL_PULA.some(p => p.slice(-8) === String(r.fone).slice(-8)) || await naoMexe(env, r.fone)) { await grava(ag + 864e5); return; }
      const c = await nvConv(env, r.fone); if (!c || !c._id) { await some(); return; }   /* sem conversa aberta no Zap → sai da lista */
      if (ag - (Date.parse(c.createdAt || '') || ag) > 10 * 864e5 && S.feito) { await some(); return; }
      const sid = String(c.sessionId || c.departamento || c.departmentId || r.sid || '');
      const et = (c.etiquetas || c.labels || []).map(e => String((e && e._id) || e)); const st = String(c.stageId || (c.card && c.card.stageId) || '');
      const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'); if (!g || g.http !== 200 || !g.j) { await grava(ag); return; }
      const ms = (g.j.messages || []).filter(m => m && !m.isRemoved).sort((a, b) => T(a) - T(b));
      const us = ms.filter(m => m.autor === 'usuario'); const nos = ms.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor));
      const tU = us.length ? T(us[us.length - 1]) : 0, tN = nos.length ? T(nos[nos.length - 1]) : 0;
      if (tU && tU > tN) { await grava(ag); return; }   /* a última é do cliente: é atendimento (semRespVarre) */
      const janela = tU && ag - tU < 24 * 3600000; const desdeNos = tN ? ag - tN : 9e15;
      const tem = id => et.includes(id); const d01 = tem(ZEL_ET.d);
      const zelNeg = ms.some(m => m.autor !== 'usuario' && /SEM PROPOSTA|nenhum (banco )?aprovou|não temos proposta/i.test(String((typeof f2TxtMsg === 'function' && f2TxtMsg(m)) || (m.mensagem && (m.mensagem.text || m.mensagem.body)) || m.text || m.body || '')));   /* engenheiro 08/12 15:20: desfecho negativo já dado (nota SEM PROPOSTA / cliente avisado) com etapa ainda em Simulação → não cobra a simulação (caso 8099) */
      const fase = ZEL_ANDAMENTO.includes(st) ? 'andamento' : zelNeg || ZEL_SEM.includes(st) || tem(ZEL_ET.i) || tem(ZEL_ET.k) || tem(ZEL_ET.n07) || tem(ZEL_ET.loasI) ? 'sem' : st === ZEL_ST.link ? 'link' : (st === ZEL_ST.sim || tem(ZEL_ET.a) || d01) ? 'sim' : 'semcpf';
      let acao = '', msg = '', etq = '';
      if (fase === 'andamento') acao = '';
      else if (d01 && fase !== 'sem') acao = '';   /* Stefany 08/12 12:12: 01 D = JÁ ASSINOU. Não se pede assinatura: o acompanhamento é desbloqueio, anuência ou aguardar os 90 dias (rffRoda / f2Evolucao). O zelador NUNCA fecha nem cobra cliente 01 D — fica como fase em andamento */
      else if (!janela) { acao = 'fechar'; etq = fase === 'sem' ? ((tem(ZEL_ET.i) || tem(ZEL_ET.k) || tem(ZEL_ET.n07) || tem(ZEL_ET.loasI)) ? '' : (st === ZEL_ST.n07 ? ZEL_ET.n07 : ZEL_ET.i)) : fase === 'semcpf' ? (tem(ZEL_ET.c) ? '' : ZEL_ET.c) : (d01 || tem(ZEL_ET.a) ? '' : ZEL_ET.a); }
      else if (desdeNos < 60 * 60000) acao = '';   /* nunca 2 mensagens nossas em menos de 1 h */
      else if (fase === 'sem') { if (desdeNos >= 30 * 60000) { acao = 'fechar'; } }
      else if (fase === 'semcpf') { if (desdeNos >= 2 * 3600000) { acao = 'fechar'; msg = ZEL_TX.fim(); etq = tem(ZEL_ET.c) ? '' : ZEL_ET.c; } }
      else if (fase === 'sim') {
        if (!S.s1 || S.s1 < tU) { acao = 'toque'; msg = ZEL_TX.s1(); S.prox = 's1'; }
        else if (!S.s2 && zelDia(S.s1) !== zelDia(ag) && hh >= 8 && hh < 17)   /* Stefany 08/12 12:17: atrasou → sai até as 17h */ { acao = 'toque'; msg = ZEL_TX.s2(); S.prox = 's2'; }
        else if (S.s2 && S.s2 > tU && ag - S.s2 >= 2 * 3600000) { acao = 'fechar'; msg = ZEL_TX.fim(); etq = d01 || tem(ZEL_ET.a) ? '' : ZEL_ET.a; }
      }
      if (!acao) { await grava(ag); return; }
      const resumo = (acao === 'toque' ? 'TOQUE ' + S.prox : 'FECHAR') + ' · fase ' + fase + ' · janela ' + (janela ? 'aberta' : 'fechada') + (etq ? ' · etiqueta ' + etq.slice(-4) : '') + (msg ? ' · msg "' + msg.slice(0, 40) + '"' : '');
      if (modo !== '1') { await kvPut1438(env, 'zelp:' + r.fone, JSON.stringify({ t: ag, a: resumo }), { expirationTtl: 2 * 86400 }); await grava(ag + 3 * 3600000); n++; return; }
      const quem = { sid, conv: String(c._id), fone: r.fone, fEnvio: r.fone };
      if (msg) { const rr = await zrEnvia(env, sid, r.fone, msg); if (!rr || !rr.ok) { await log(env, 'zel', r.fone.slice(-4) + ' mensagem não saiu (' + (rr && rr.http) + ')'); await grava(ag); return; } }
      if (acao === 'toque') { S[S.prox] = ag; delete S.prox; await grava(ag); try { await nvNota(env, quem, 'FOLLOW-UP da nuvem (' + (S.s2 ? 'último toque' : '1º toque') + '): "' + msg.slice(0, 60) + '…"'); } catch (e) {} n++; return; }
      let e1 = '-', e2 = '?'; if (etq) { try { e1 = await zrApi(env, '/api/vincular_etiquetas', { chatId: r.fone, labels_to_add: [etq], labels_to_remove: [] }, quem); } catch (e) { e1 = 'erro'; } }
      try { await nvNota(env, quem, 'ZELADOR: ' + (janela ? 'follow-ups terminados sem resposta' : 'janela de 24 h fechada') + ' · fase ' + fase + (etq ? ' · etiqueta colocada' : '') + ' · conversa encerrada pela nuvem'); } catch (e) {}
      try { e2 = await zrApi(env, '/api/conversa/encerrar', { chatId: r.fone }, quem); } catch (e) { e2 = 'erro'; }
      await log(env, 'zel', r.fone.slice(-4) + ' ' + resumo + ' · etiqueta ' + e1 + ' · encerrar ' + e2);
      S.feito = ag; await some(); n++;
    } catch (e) { try { await grava(ag); } catch (e2) {} }
  return n;
}
async function zelRoda(env) {
  const modo = String(env.ZEL || '1'); if (modo === '0' || !(await zelDb(env))) return 0;
  const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= 21) return 0;
  const ult = Number((await kvGet1438(env, 'zel_t')) || 0); if (ag - ult < 2 * 60000) return 0; await kvPut1438(env, 'zel_t', String(ag));   /* LARGA ESCALA (Stefany 08/12 12:24 'mais de 1000 por hora'; Workers Paid 12:28; fila 12:40): com a fila (env.FILA) vão até 300 conversas a cada 2 min para a fila dinseguro-fila, processadas em paralelo pelo consumidor (queue); sem a fila, 60 a cada 2 min, 10 em paralelo */
  await zelSemeia(env);
  const lote = Math.max(1, Math.min(1000, +(env.ZEL_LOTE || (env.FILA ? 300 : 60))));
  const rs = ((await env.DB.prepare('SELECT fone, sid, v FROM zel WHERE chk < ?1 ORDER BY chk LIMIT ' + lote).bind(ag - 50 * 60000).all()).results) || [];
  if (!rs.length) return 0;
  if (env.FILA) { try { for (const r of rs) await env.DB.prepare('UPDATE zel SET chk = ?2 WHERE fone = ?1').bind(r.fone, ag).run(); for (let k = 0; k < rs.length; k += 100) await env.FILA.sendBatch(rs.slice(k, k + 100).map(r => ({ body: { t: 'zel', r } }))); return rs.length; } catch (e) { try { await log(env, 'zel', 'fila falhou, processando direto: ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} } }   /* ANTIFRÁGIL: fila fora do ar → processa direto, não deixa de fazer */
  let n = 0; for (let k = 0; k < rs.length; k += 10) { const rr = await Promise.all(rs.slice(k, k + 10).map(r => zelUm(env, r).catch(() => 0))); n += rr.reduce((a, b) => a + (+b || 0), 0); }
  return n;
}
async function filaConsome(batch, env) {   /* consumidor da fila dinseguro-fila: cada mensagem é uma tarefa; erro → tenta de novo em 1 min (até o limite da fila) */
  for (const m of batch.messages) { try { const b = m.body || {}; if (b.t === 'zel') await zelUm(env, b.r); else if (b.t === 'd01') await d01Um(env, b.id, b.pago); m.ack(); } catch (e) { try { m.retry({ delaySeconds: 60 }); } catch (e2) {} } }
}
