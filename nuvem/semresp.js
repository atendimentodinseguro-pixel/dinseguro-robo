/* ===== CLIENTE SEM RESPOSTA (Stefany 07/12/2026 22:15 "sim", caso Paulo 5584992292891: mandou o extrato às 19:32 e ficou 2h40 sem resposta, porque o agente da nuvem deixou com o "agente do Chrome" e ninguém voltou).
   Toda chamada do agente com conversa do Zap fica anotada (tabela semresp). De 4 em 4 min a nuvem confere as anotadas há mais de 10 min: se a ÚLTIMA mensagem da conversa é do cliente → chama o agente de novo com "CLIENTE SEM RESPOSTA HÁ N MIN" (no máximo 1 vez a cada 30 min por conversa, até 3 por rodada); se já respondemos → tira da lista. Só responde quem escreveu: vale de dia e de noite. Chave SEMRESP = 0 desliga. */
async function semRespMarca(env, conv, fone, nome) {
  try { if (!env.DB || !conv || !fone || /^bm:/.test(String(conv))) return;
    await env.DB.prepare('CREATE TABLE IF NOT EXISTS semresp (conv TEXT PRIMARY KEY, fone TEXT, nome TEXT, t INTEGER, chamado INTEGER)').run();
    await env.DB.prepare('INSERT INTO semresp (conv, fone, nome, t, chamado) VALUES (?1, ?2, ?3, ?4, 0) ON CONFLICT(conv) DO UPDATE SET fone = ?2, nome = ?3, t = ?4').bind(String(conv), String(fone), String(nome || ''), Date.now()).run();
  } catch (e) {}
}
async function semRespVarre(env) {
  if (String(env.SEMRESP || '1') === '0' || !env.DB) return 0;
  const ag = Date.now(); const ult = Number((await kvGet1438(env, 'semresp_t')) || 0); if (ag - ult < 4 * 60000) return 0; await kvPut1438(env, 'semresp_t', String(ag));
  try { await env.DB.prepare('CREATE TABLE IF NOT EXISTS semresp (conv TEXT PRIMARY KEY, fone TEXT, nome TEXT, t INTEGER, chamado INTEGER)').run(); } catch (e) { return 0; }
  await env.DB.prepare('DELETE FROM semresp WHERE t < ?1').bind(ag - 24 * 3600000).run();
  const rs = await env.DB.prepare('SELECT conv, fone, nome, t, chamado FROM semresp WHERE t < ?1 ORDER BY t LIMIT 25').bind(ag - 10 * 60000).all();
  const T = m => Date.parse(m && m.createdAt) || 0; let n = 0;
  for (const r of ((rs && rs.results) || [])) {
    if (n >= 3) break;
    try {
      const g = await zrGet(env, '/api/v2/conversations/' + r.conv + '/messages'); if (!g || g.http !== 200 || !g.j) continue;
      const ms = (g.j.messages || []).filter(m => m && !m.isRemoved && !['system', 'comentario'].includes(m.autor)).sort((a, b) => T(a) - T(b));
      const u = ms[ms.length - 1];
      if (!u || u.autor !== 'usuario') { await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); continue; }
      const min = Math.round((ag - T(u)) / 60000); if (min < 10 || min > 12 * 60) { if (min > 12 * 60) await env.DB.prepare('DELETE FROM semresp WHERE conv = ?1').bind(r.conv).run(); continue; }
      if (+r.chamado && ag - +r.chamado < 30 * 60000) continue;
      await env.DB.prepare('UPDATE semresp SET chamado = ?2 WHERE conv = ?1').bind(r.conv, ag).run();
      const tx = String(u.text || u.content || u.body || u.message || (u.type ? '[' + u.type + ']' : '')).slice(0, 300);
      await chamaClaude(env, ag, r.fone, r.nome, r.conv, 'CLIENTE SEM RESPOSTA HÁ ' + min + ' MIN — a última mensagem da conversa é do cliente e ninguém respondeu. Assuma e responda AGORA (a regra de não falar por cima de outro agente acabou: passaram mais de 10 min).', tx, 'zap', false);
      n++; try { await log(env, String(r.fone), 'sem resposta há ' + min + ' min → agente chamado de novo'); } catch (e) {}
    } catch (e) {}
  }
  return n;
}
