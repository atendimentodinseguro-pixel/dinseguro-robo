#!/usr/bin/env python3
# Gera tools/deploy/publicar/b887.json e aplica em nuvem/worker.js
# B887 (plantão do engenheiro 24/12, rodada das 08:53): New Corban sem cota / no limite de requisições NÃO é resposta do banco.
# (1) CLT e FGTS: envio da consulta recusado pelo New Corban (limite ou cota) virava "sem crédito CLT: C6 não aprovou (envio Limite…)",
#     "FGTS sem saldo (Cota da API…)" e o 07 — o cliente recebia o não e a conversa fechava. Agora a nuvem espera e envia de novo.
# (2) Marca única da cota (kv do D1 'nc_cota887'): enquanto ela vale, o CLT e a troca não gastam chamada.
# (3) Espera da selfie do C6: com muitos clientes esperando ao mesmo tempo a pergunta ao C6 fica mais espaçada (era de 2 em 2 min para cada um).
# (4) Troca: "Cota da API" conta como limite e as novas tentativas ficam espaçadas (2, 4, 8, 10… min) em vez de 1 em 1 min.
# Nenhum texto novo a cliente. B887 = 0 desliga tudo.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
# --- ajudantes + cltSimula
T.append(["""async function cltSimula(env, banco, produto, dados) { try { const r = await ncReq2(env, 'POST', '/integrations/' + banco + '/simulate-' + produto, Object.assign({ bank_username: (banco === 'c6' && env && env.CLT_C6_LOGIN) ? String(env.CLT_C6_LOGIN) : CLT_LOGIN[banco] }, dados)); const d0 = (r && r.data) || r || {}; return String(d0.execution_id || d0.id || ''); } catch (e) { return 'erro:' + String((e && e.message) || e).slice(0, 120); } }""",
"""/* B887 (plantão do engenheiro 24/12, rodada das 08:53; 15 clientes do CLT entre 08:33 e 08:55): o New Corban recusa o ENVIO da consulta por limite de requisições ou por cota esgotada ('Cota da API atingida para esta janela') — o pedido nem chega ao banco. A nuvem lia isso como resposta do banco: "sem crédito CLT: C6 não aprovou (envio Limite…)", "FGTS sem saldo (Cota da API…)" e o 07, com mensagem de não ao cliente e conversa fechada. Agora: envio recusado por limite/cota = a nuvem espera e envia de novo (marca única 'nc_cota887' no kv do D1: enquanto vale, ninguém gasta chamada); passou de B887_MAX_MIN (120) sem conseguir → agente. A espera da selfie do C6 pergunta ao banco mais devagar quando há muitos clientes esperando (era 1 pergunta a cada 2 min por cliente: 50 clientes às 8h = 25 chamadas por minuto, o que esgotou a cota de todos). B887 = 0 desliga; B887_CAD = 0 volta a pergunta do C6 para 2 min */
const B887_RL = /limite de requisi|cota da api|limite de chamadas|too many|rate.?limit|\\b429\\b/i;
const b887On = env => String((env && env.B887) || '1') !== '0';
const b887Env = (env, id) => b887On(env) && /^erro:/.test(String(id || '')) && B887_RL.test(String(id));
async function b887Ate(env) { try { if (!b887On(env) || !env.DB) return 0; const r = await env.DB.prepare("SELECT v FROM kv WHERE k = 'nc_cota887'").first(); const t = r ? +r.v : 0; return t > Date.now() ? t : 0; } catch (e) { return 0; } }
async function b887Marca(env, msg) { try { if (!b887On(env) || !env.DB) return; const cota = /cota da api/i.test(String(msg)); const ate = Date.now() + (cota ? Math.max(1, Math.min(30, +(env && env.B887_COTA_MIN) || 4)) * 60000 : 25000); await env.DB.prepare("INSERT INTO kv (k, v, exp) VALUES ('nc_cota887', ?1, ?2) ON CONFLICT(k) DO UPDATE SET v = ?1, exp = ?2 WHERE CAST(kv.v AS INTEGER) < CAST(?1 AS INTEGER)").bind(String(ate), ate + 3600000).run(); try { await cntMais(env, cota ? 'b887_cota' : 'b887_limite'); } catch (e2) {} } catch (e) {} }
async function c6Cad887(env) { if (!b887On(env) || String((env && env.B887_CAD) || '1') === '0' || !env.DB) return 2; const G = globalThis.__c6n887 = globalThis.__c6n887 || { t: 0, n: 0, db: null }; if (G.db !== env.DB || Date.now() - G.t > 60000 || G.t > Date.now()) { try { const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM clt WHERE st = 'c6'").first(); G.n = (r && +r.n) || 0; G.t = Date.now(); G.db = env.DB; } catch (e) {} } return Math.max(2, Math.min(10, Math.ceil(G.n / 5))); }
async function cltSimula(env, banco, produto, dados) { if (b887On(env)) { const t887 = await b887Ate(env); if (t887) { try { await cntMais(env, 'b887_poupou'); } catch (e) {} return 'erro:Cota da API ou limite de requisições do New Corban: envio adiado por ' + Math.max(1, Math.ceil((t887 - Date.now()) / 1000)) + ' s (B887)'; } } try { const r = await ncReq2(env, 'POST', '/integrations/' + banco + '/simulate-' + produto, Object.assign({ bank_username: (banco === 'c6' && env && env.CLT_C6_LOGIN) ? String(env.CLT_C6_LOGIN) : CLT_LOGIN[banco] }, dados)); const d0 = (r && r.data) || r || {}; return String(d0.execution_id || d0.id || ''); } catch (e) { const em887 = String((e && e.message) || e); if (b887On(env) && B887_RL.test(em887)) await b887Marca(env, em887); return 'erro:' + em887.slice(0, 120); } }"""])
# --- guarda no começo do cltVolta + função clt887
T.append(["""async function cltVolta(env, C, ag) {
  ag = ag || Date.now(); const h = env.__HORA !== undefined ? +env.__HORA : horaBR(); const prox = m => { C.prox = ag + m * CLT_MIN; };
""",
"""/* B887: algum envio da etapa foi recusado pelo New Corban por limite/cota → espera (marca) ou envia de novo; devolve true quando a volta acabou aqui */
async function clt887(env, C, ag) {
  const E = C.st === 'fgts_aut' ? (C.fx = C.fx || {}) : (C.ex = C.ex || {});
  const ks = (C.st === 'cons' ? ['presencabank', 'facta', 'c6s'] : C.st === 'c6' ? ['c6'] : ['facta', 'presencabank']).filter(k => b887Env(env, E[k]));
  if (!ks.length) { if (C.rl887) { const R0 = C.rl887; delete C.rl887; if (R0.n) { await cltLog(env, C, 'B887: o envio ao New Corban passou depois de ' + Math.max(1, Math.round((ag - (+R0.t0 || ag)) / 60000)) + ' min de espera (' + R0.n + ' volta(s))'); try { await cntMais(env, 'b887_voltou'); } catch (e) {} } } return false; }
  const R = C.rl887 = C.rl887 || { t0: ag, n: 0 };
  if (!R.n) { await cltLog(env, C, 'B887: o New Corban não aceitou o envio da consulta (' + String(E[ks[0]]).replace(/^erro:/, '').slice(0, 70) + ') — isso NÃO é resposta do banco → espero e envio de novo, sem mandar "sem crédito"'); try { await cntMais(env, 'b887_espera'); } catch (e) {} }
  R.n = (+R.n || 0) + 1;
  if (ag - (+R.t0 || ag) > Math.max(10, Math.min(600, +(env && env.B887_MAX_MIN) || 120)) * 60000) { const min = Math.round((ag - R.t0) / 60000); delete C.rl887; C.st = 'agente'; C.prox = 0; await cltLog(env, C, 'B887: ' + min + ' min sem o New Corban aceitar a consulta → agente'); await cltPoe(env, C); await cltAgente(env, C, 'TAREFA DA NUVEM: o New Corban está sem cota / no limite de requisições há ' + min + ' min e a nuvem não fez a consulta ' + (E === C.fx ? 'do FGTS' : 'do CLT') + ' deste cliente (ele NÃO recebeu resposta de crédito). Consulte pelo conector quando a cota voltar e siga o fluxo.'); return true; }
  const esp = t => { C.prox = Math.max(t, ag + 20000) + 5000 + Math.floor(Math.random() * 45000); };
  const ate = await b887Ate(env); if (ate) { esp(ate); return true; }
  const cl = cltCli(C);
  for (const k of ks) {
    if (C.st === 'fgts_aut') E[k] = k === 'facta' ? await cltSimula(env, 'facta', 'fgts', { client: { tax_id: C.cpf, phone: f13(C.fone).slice(2) }, simulation_basis: 'by_full_available' }) : await cltSimula(env, 'presencabank', 'fgts', { client: { tax_id: C.cpf }, simulation_basis: 'by_full_available' });
    else if (C.st === 'c6') E[k] = await cltSimula(env, 'c6', 'clt', Object.assign({ simulation_basis: 'by_full_available', client: cl }, (C.c6Link || C.tC6Re) ? { skip_authorization: true } : {}));
    else if (k === 'presencabank') E[k] = await cltSimula(env, 'presencabank', 'clt', { covenant_group: 'clt', simulation_basis: 'by_full_available', client: cl });
    else if (k === 'facta') E[k] = C.factaOff ? await cltSimula(env, 'facta', 'clt', { simulation_basis: 'by_full_available', client: { tax_id: cl.tax_id, name: cl.name, birth_date: cl.birth_date }, bank_options: { employment_source: 'offline' } }) : await cltSimula(env, 'facta', 'clt', { simulation_basis: 'by_full_available', client: cl, bank_options: { authorization_channel: 'whatsapp', employment_source: 'authorization' } });
    else E[k] = await cltSimula(env, 'c6', 'clt', { simulation_basis: 'by_full_available', client: cl, skip_authorization: true });
  }
  if (C.st === 'cons') C.tCons = ag; else if (C.st === 'c6') { if (C.c6Link || C.tC6Re) C.tC6Re = ag; else C.tC6 = ag; } else C.tFx = ag;
  if (ks.some(k => b887Env(env, E[k]))) esp((await b887Ate(env)) || ag + 60000); else C.prox = ag + 20000;
  return true;
}
async function cltVolta(env, C, ag) {
  ag = ag || Date.now(); const h = env.__HORA !== undefined ? +env.__HORA : horaBR(); const prox = m => { C.prox = ag + m * CLT_MIN; };
  globalThis.__b887off = !b887On(env); if (b887On(env) && (C.st === 'cons' || C.st === 'c6' || C.st === 'fgts_aut') && await clt887(env, C, ag)) { if (C.st === 'agente') return; return cltPoe(env, C); }   /* B887 */
"""])
# --- espera da selfie do C6: cadência pela quantidade de clientes esperando + última pergunta antes de fechar
T.append(["""if (I.term && I.aut && !I.ok && ag - (+C.tC6 || ag) < 32 * CLT_MIN && String(env.CLT_C6ESPERA || '1') !== '0') { if (ag - (+C.tC6Re || +C.tC6 || 0) >= 2 * CLT_MIN) { C.ex.c6 = await cltSimula(env, 'c6', 'clt', { simulation_basis: 'by_full_available', client: cltCli(C), skip_authorization: true }); C.tC6Re = ag; } prox(1); return cltPoe(env, C); }""",
"""const cad887 = (I.term && I.aut && !I.ok) ? await c6Cad887(env) : 2; const ult887 = b887On(env) && String(env.B887_CAD || '1') !== '0' && !C.ult887 && ag - (+C.tC6 || ag) >= 32 * CLT_MIN && ag - (+C.tC6Re || +C.tC6 || 0) >= 4 * CLT_MIN;   /* B887: com a pergunta espaçada, uma última pergunta ao C6 antes de dar a selfie por não feita */
    if (I.term && I.aut && !I.ok && (ag - (+C.tC6 || ag) < 32 * CLT_MIN || ult887) && String(env.CLT_C6ESPERA || '1') !== '0') { if (ult887 || ag - (+C.tC6Re || +C.tC6 || 0) >= cad887 * CLT_MIN) { if (ult887) C.ult887 = 1; C.ex.c6 = await cltSimula(env, 'c6', 'clt', { simulation_basis: 'by_full_available', client: cltCli(C), skip_authorization: true }); C.tC6Re = ag; } prox(1); return cltPoe(env, C); }"""])
# --- FGTS: erro de envio nunca é "sem saldo"
T.append(["""o.semSaldo = o.term && !o.ok && !o.naoAut && !o.adesao && !/tabela|credencial|integration|timeout|indispon|tente novamente/i.test(o.motivo + ' ' + o.code);""",
"""o.semSaldo = o.term && !o.ok && !o.naoAut && !o.adesao && !/tabela|credencial|integration|timeout|indispon|tente novamente/i.test(o.motivo + ' ' + o.code) && !(typeof B887_RL !== 'undefined' && !globalThis.__b887off && o.code === 'envio' && B887_RL.test(o.motivo));   /* B887: envio recusado por limite/cota do New Corban não é "sem saldo" */"""])
# --- troca (fila): cota conta como limite; novas tentativas espaçadas; com a marca da cota não gasta chamada
T.append(["""const j = r && r.v ? JSON.parse(r.v) : null; if (!j || !/^(extrato|digitado|link|pede_conta)$/.test(j.estado)) return 0; const est0 = j.estado; const D0 = portDeps(env); if (String(env.PORT_RL || '1') !== '0' && String(env.PORT_RL_AVISO || '1') !== '0') { const RL0 = /limite de requisi|too many|rate.?limit|\\b429\\b/i;""",
"""const j = r && r.v ? JSON.parse(r.v) : null; if (!j || !/^(extrato|digitado|link|pede_conta)$/.test(j.estado)) return 0; if (b887On(env) && String(env.PORT_RL || '1') !== '0' && (j.rl || 0) > 0 && ((+j.rlAte887 || 0) > ag || await b887Ate(env))) { try { await cntMais(env, 'b887_port'); } catch (e) {} return 0; }   /* B887: troca que voltou por limite/cota espera a vez (2, 4, 8, 10… min) e não gasta chamada com a cota esgotada */ const est0 = j.estado; const D0 = portDeps(env); if (String(env.PORT_RL || '1') !== '0' && String(env.PORT_RL_AVISO || '1') !== '0') { const RL0 = b887On(env) ? B887_RL : /limite de requisi|too many|rate.?limit|\\b429\\b/i;"""])
T.append(["""const j2 = r2 && r2.v ? JSON.parse(r2.v) : null; const RL = /limite de requisi|too many|rate.?limit|\\b429\\b/i;
      if (j2 && j2.estado === 'erro' && (j2.rl || 0) < 8 && (RL.test(String(j2.erro || '')) || ((j2.recusas || []).some(x => RL.test(String((x && x.motivo) || ''))) && /nenhum banco|sem oferta/i.test(String(j2.erro || ''))))) { j2.rl = (j2.rl || 0) + 1; j2.estado = est0; j2.erroRl = String(j2.erro || '').slice(0, 160); delete j2.erro;""",
"""const j2 = r2 && r2.v ? JSON.parse(r2.v) : null; const RL = b887On(env) ? B887_RL : /limite de requisi|too many|rate.?limit|\\b429\\b/i;
      if (j2 && j2.estado === 'erro' && (j2.rl || 0) < 8 && (RL.test(String(j2.erro || '')) || ((j2.recusas || []).some(x => RL.test(String((x && x.motivo) || ''))) && /nenhum banco|sem oferta/i.test(String(j2.erro || ''))))) { j2.rl = (j2.rl || 0) + 1; j2.estado = est0; j2.erroRl = String(j2.erro || '').slice(0, 160); delete j2.erro; if (b887On(env)) { j2.rlAte887 = Date.now() + Math.min(10, Math.pow(2, j2.rl)) * 60000; if ((j2.recusas || []).some(x => /cota da api/i.test(String((x && x.motivo) || ''))) || /cota da api/i.test(j2.erroRl)) await b887Marca(env, 'Cota da API'); }   /* B887 */"""])
# --- contador de chamadas ao New Corban por família e por hora (para saber quem gasta a cota) + o que o New Corban responde no limite
T.append(["""const r = await fetch(NC + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + env.NC_TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined }); let j = null; try { j = await r.json(); } catch (e) {}""",
"""try { await nc887Conta(env, metodo, caminho); } catch (e887) {}   /* B887 */ const r = await fetch(NC + caminho, { method: metodo, headers: { Authorization: 'Bearer ' + env.NC_TOKEN, 'Content-Type': 'application/json', Accept: 'application/json' }, body: corpo ? JSON.stringify(corpo) : undefined }); let j = null; try { j = await r.json(); } catch (e) {} if (r.status === 429 || /cota da api/i.test(String((j && j.message) || ''))) { try { await nc887Info(env, r, j, caminho); } catch (e887) {} }   /* B887 */"""])
T.append(["""async function ncFrente823(fn) {""",
"""/* B887: quantas chamadas a nuvem faz ao New Corban, por família (sim = simulações, exec = leitura do resultado, integ = digitação e outras, get = leituras, grava) e por hora — contadores nc887_<família>_<hora> na tabela cnt, somados na memória e gravados a cada 30 s. E o que o New Corban devolve quando recusa por limite (kv do D1 'nc887_limite') ou por cota ('nc887_cota'): status, espera pedida e cabeçalhos de limite. B887_CONTA = 0 desliga */
async function nc887Conta(env, metodo, caminho) { if (String((env && env.B887) || '1') === '0' || String((env && env.B887_CONTA) || '1') === '0' || !env.DB) return; const p = String(caminho); const fam = /^\\/integrations\\/executions\\//.test(p) ? 'exec' : /^\\/integrations\\/[^/]+\\/simulate-/.test(p) ? 'sim' : /^\\/integrations\\//.test(p) ? 'integ' : metodo === 'GET' ? 'get' : 'grava'; const G = globalThis.__nc887 = globalThis.__nc887 || { t: Date.now(), c: {} }; const k = 'nc887_' + fam + '_' + String(horaBR()).padStart(2, '0'); G.c[k] = (G.c[k] || 0) + 1; if (Math.abs(Date.now() - G.t) < 30000) return; const c = G.c; G.c = {}; G.t = Date.now(); for (const k2 of Object.keys(c)) await cntMais(env, k2, c[k2]); }
async function nc887Info(env, r, j, caminho) { if (String((env && env.B887) || '1') === '0' || !env.DB) return; const cota = /cota da api/i.test(String((j && j.message) || '')); const G = globalThis.__nc887i = globalThis.__nc887i || {}; const kg = cota ? 'tc' : 'tl'; if (Math.abs(Date.now() - (G[kg] || 0)) < 60000) return; G[kg] = Date.now(); let ra = ''; const hs = {}; try { ra = String(r.headers.get('retry-after') || ''); for (const h of ['x-ratelimit-limit', 'x-ratelimit-remaining', 'x-ratelimit-reset', 'ratelimit-limit', 'ratelimit-remaining', 'ratelimit-reset', 'ratelimit-policy']) { const v = r.headers.get(h); if (v) hs[h] = String(v).slice(0, 60); } } catch (e) {} const v = JSON.stringify({ t: Date.now(), st: r.status, ra, hs, cam: String(caminho).replace(/\\d{5,}/g, '#').slice(0, 60), msg: String((j && j.message) || '').slice(0, 120), campos: j ? Object.keys(j).slice(0, 12) : [], ras: j ? String(j.retry_after_seconds || j.retry_after || '') : '' }); await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(cota ? 'nc887_cota' : 'nc887_limite', v, Date.now() + 7 * 864e5).run(); }
async function ncFrente823(fn) {"""])
s = W.read_text(encoding='utf-8')
assert 'B887' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
if '--json' in sys.argv:
    W.write_text(s, encoding='utf-8')
    (raiz / 'tools/deploy/publicar/b887.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
