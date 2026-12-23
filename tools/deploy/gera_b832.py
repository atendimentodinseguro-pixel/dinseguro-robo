#!/usr/bin/env python3
# Gera tools/deploy/publicar/b832.json e aplica em nuvem/worker.js
# B832 (Stefany 23/12 14:19: "criar também a parte da portabilidade que não tem lá… dentro dos cards… assinou, aguardando CIP,
# enviado para CIP, primeiro dia… quinto dia, porque aí a gente consegue controlar o fluxo dos clientes por ali… saber quem a
# gente tem que abordar para não perder o saldo no dia… pode criar esse, entre outros aspectos que você identificar… e
# ensinar certinho o agente e o robô a classificar correto o cliente").
# FUNIL DA PORTABILIDADE NO CRM DO ZAP. O funil "Portabilidade INSS" foi criado em 23/12 com 17 colunas (ids em PF_ST):
#   Assinou - banco analisando · Falta documento · Falta desbloqueio · Falta anuência da portabilidade · CIP - aguardando
#   envio · CIP - 1º ao 5º dia útil · Prazo vencido - cobrar o banco · Saldo voltou - ajustar refin · Saldo pago - refin
#   averbando · Risco - banco antigo ofereceu · Troco pago · Banco antigo segurou · Reprovada ou cancelada.
# A NUVEM MOVE O CARD SOZINHA, sem leitura nova no New Corban: usa o que a régua da portabilidade já guarda de cada troca
# (kv rpt:<id>: status das duas pernas, pedido do saldo, Dia 0, pago, motivo do fim) e a linha do tempo da proposta
# (tabela lt). De 10 em 10 min (PF_MIN):
#   - cada troca vira uma fase; o cliente com várias trocas fica na fase MAIS URGENTE (ação do cliente ou nossa primeiro,
#     depois o dia do prazo mais adiantado);
#   - os dias da CIP são dias ÚTEIS contados do pedido do saldo (ou do Dia 0 onde o banco não mostra o pedido), com a mesma
#     conta da régua que fala com o cliente — o card e a mensagem dizem o mesmo dia;
#   - a régua que terminou no Dia 5 NÃO some: sem novidade na linha do tempo, o card vai para "Prazo vencido";
#   - fim de retenção, reprovação ou pagamento com mais de 3 dias não mexe em card (o cliente já pode estar em outra venda).
# PROTEÇÃO: enquanto o card está numa coluna ATIVA da portabilidade, os outros fluxos (simulação, link, assinou, sem margem,
# janela vencida) não o tiram de lá (chave PF_GUARDA).
# LIGAR EM DOIS PASSOS, sem publicar de novo: kv D1 'pf_modo' = 'ver' (padrão: só registra para onde cada card iria) ou
# 'liga' (move, no máximo PF_MAX = 8 por volta; kv D1 'pf_max' muda o teto sem publicar).
# CHAVES: B832 = 0 desliga tudo · PF_GUARDA = 0 · PF_MIN · PF_MAX. TESTE: nuvem/teste_b832.mjs
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

NOVO = r'''
/* B832 FUNIL DA PORTABILIDADE no CRM do Zap (Stefany 23/12 14:19 'criar a parte da portabilidade… assinou, aguardando CIP, enviado para CIP, primeiro dia… quinto dia… saber quem a gente tem que abordar para não perder o saldo no dia'). Funil 'Portabilidade INSS' (17 colunas). A nuvem move o card sozinha a cada PF_MIN (10) min, sem leitura nova no New Corban: usa a régua da portabilidade (kv rpt:<id>) e a linha do tempo (tabela lt). Cliente com várias trocas fica na fase mais urgente. kv 'pf_modo': 'ver' (padrão, só registra) ou 'liga' (move, até PF_MAX por volta). B832 = 0 desliga; PF_GUARDA = 0 tira a proteção do card */
const PF_ST = { analise: '6b2c07495665cd113fc16fd2', doc: '6b2c07495665cd113fc16fd3', dbq: '6b2c07495665cd113fc16fd4', anu: '6b2c07495665cd113fc16fd5', envio: '6b2c07495665cd113fc16fd6', d1: '6b2c07495665cd113fc16fd7', d2: '6b2c07495665cd113fc16fd8', d3: '6b2c07495665cd113fc16fd9', d4: '6b2c07495665cd113fc16fda', d5: '6b2c07495665cd113fc16fdb', venc: '6b2c07495665cd113fc16fdc', ajuste: '6b2c07495665cd113fc16fdd', averb: '6b2c07495665cd113fc16fde', risco: '6b2c07495665cd113fc16fdf', pago: '6b2c07495665cd113fc16fe0', ret: '6b2c07495665cd113fc16fe1', canc: '6b2c07495665cd113fc16fe2' };
const PF_NOME = { analise: 'Assinou - banco analisando', doc: 'Falta documento', dbq: 'Falta desbloqueio', anu: 'Falta anuência da portabilidade', envio: 'CIP - aguardando envio', d1: 'CIP - 1º dia útil', d2: 'CIP - 2º dia útil', d3: 'CIP - 3º dia útil', d4: 'CIP - 4º dia útil', d5: 'CIP - 5º dia útil (último)', venc: 'Prazo vencido - cobrar o banco', ajuste: 'Saldo voltou - ajustar refin', averb: 'Saldo pago - refin averbando', risco: 'Risco - banco antigo ofereceu', pago: 'Troco pago', ret: 'Banco antigo segurou', canc: 'Reprovada ou cancelada' };
const PF_FINAIS = ['pago', 'ret', 'canc'];
const PF_URG = ['risco', 'dbq', 'anu', 'doc', 'ajuste', 'venc', 'd5', 'd4', 'd3', 'd2', 'd1', 'envio', 'averb', 'analise', 'pago', 'ret', 'canc'];   /* da mais urgente para a menos */
const PF_IDS = Object.values(PF_ST); const PF_ATIVAS = Object.keys(PF_ST).filter(k => !PF_FINAIS.includes(k)).map(k => PF_ST[k]);
const PF_DOC_RE = /DOCUMENTOS?\s+PENDENTE|PENDENTE\s+DOC|ENVIO\s+DOC|AJUSTAR\s+FORM|DOCUMENTOS?\s+N[ÃA]O\s+(ENCONTRAD|LOCALIZAD|ENVIAD|RECEBID)|SEM\s+DOCUMENTO|FALTA(M|NDO)?\s+(O\s+|OS\s+)?DOC/i;
/* uma linha de status ou de observação do banco → a fase que ela indica ('cip' = pedido do saldo feito: o dia sai da conta de dias úteis) */
function pfLinha(tx) { const s = String(tx || ''); if (!s.trim()) return '';
  if (/PRAZO\s+DA\s+ANU[EÊ]NCIA\s+EXPIRAD/i.test(s)) return 'venc';
  if (/AJUSTAR\s+REFIN|SALDO[^|\n]{0,80}DIVERGENTE/i.test(s)) return 'ajuste';
  if (/DESBLOQ|BENEF[IÍ]CIO\s+BLOQUEAD|BLOQUEAD[OA]\s+(PARA\s+EMPR|PELO\s+BENEFICI)|\b266\b/i.test(s) && !/DESBLOQUEADO/i.test(s)) return 'dbq';
  if (PF_DOC_RE.test(s)) return 'doc';
  if (/CONFIRMADA\s+PELO\s+BENEFICI[AÁ]RIO|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA)|CONCEDEU\s+A\s+ANU[EÊ]NCIA/i.test(s)) return 'cip';
  if (/ANU[EÊ]NCIA/i.test(s)) return 'anu';
  if (/SALDO\s+DEVEDOR\s+RETORNAD|AVERBA|INTEGRAD|\bPAG[AO]\b|SALDO\s+(PAGO|QUITAD|RECEBID)/i.test(s)) return 'averb';
  if (/\bAG\.?\s*SALDO|AGUARDA\s*S\.?A?LDO|RETORNO\s+(DA\s+)?CIP/i.test(s)) return 'cip';
  if (/REPRESA|CADASTRO\s+CIP/i.test(s)) return 'envio';
  return 'analise'; }
/* uma troca (registro da régua) + a linha do tempo dela (mais nova primeiro: [{ de, tx }]) → a coluna; '' = não entra no funil */
function pfFase(R, ag, lt) { if (!R) return ''; const f = String(R.fim || '');
  if (R.pago || /portabilidade paga/i.test(f)) return 'pago';
  let acabou = false; if (f) { if (/reten[cç][aã]o/i.test(f)) return 'ret'; if (/oferta\/desist/i.test(f)) return 'risco'; if (/PENDENTE|engano|sem conversa|n[ãa]o mexer/i.test(f)) return ''; if (/REPROV|CANCEL|recusada|j[aá] finalizada/i.test(f)) return 'canc'; if (!/r[ée]gua completa/i.test(f)) return ''; acabou = true; }
  if (R.na815) return '';
  const urg = k => { const i = PF_URG.indexOf(k === 'cip' ? 'd1' : k); return i < 0 ? 99 : i; }; const st = R.st || {};
  let kPort = ''; for (const l of (lt || []).slice(0, 8)) { const tx = String((l && l.tx) || l || ''); const k = pfLinha(tx); const ehStatus = /status do banco|C6 Autorizador/i.test(String((l && l.de) || '')) && /[A-Za-zÀ-ú]{4}/.test(tx); if (k && (k !== 'analise' || ehStatus)) { kPort = k; break; } }
  if (!kPort && !acabou) kPort = pfLinha(st[R.id]);
  const kRef = !acabou && R.refin ? pfLinha(st[R.refin]) : '';
  const refVale = kRef && (['dbq', 'doc', 'ajuste', 'averb', 'anu'].includes(kRef) || !kPort);   /* a perna do refin só manda quando pede ação ou já averba; 'esperando o saldo' nela é só reflexo da perna da portabilidade */
  let k = [kPort, refVale ? kRef : ''].filter(Boolean).sort((a, b) => urg(a) - urg(b))[0] || (acabou ? 'venc' : 'analise');
  if (k === 'analise' && !R.c6 && +R.d0 > 0) k = 'cip';   /* banco que não mostra o pedido do saldo: conta do Dia 0, como a régua */
  if (k !== 'cip') return k;
  const base = Math.max(+R.cip || 0, +R.d0 || 0) || +R.ass || +R.cria || ag; let n = 0; while (n < 6 && ag >= rptUtil(base, n + 1)) n++;
  return n === 0 ? 'envio' : n <= 5 ? 'd' + n : 'venc'; }
/* as fases das trocas de um cliente → a coluna do card: a ativa mais urgente; sem ativa, o desfecho (pago > segurou > cancelada) */
function pfCliente(L) { const ks = (L || []).filter(Boolean); if (!ks.length) return ''; const at = ks.filter(k => !PF_FINAIS.includes(k)); const de = at.length ? at : ks; return de.slice().sort((a, b) => PF_URG.indexOf(a) - PF_URG.indexOf(b))[0]; }
async function pfMove(env, fone, key, nome) { const alvo = PF_ST[key]; if (!alvo) return 'fase desconhecida'; const c = await nvConv(env, fone); if (!c || !c._id) return 'sem conversa'; const cardId = String(c.cardId || (c.card && (c.card._id || c.card.id)) || ''); const st = String(c.stageId || (c.card && c.card.stageId) || '');
  if (st && st === alvo) return 'já estava'; if (/^[0-9a-f]{24}$/.test(cardId)) return 'movido ' + (await zrApi(env, '/api/v2/crm/cards/' + cardId + '/move_stage', { targetStageId: alvo })); if (st) return 'card sem id';
  const rc = await zrApi(env, '/api/v2/crm/cards', { stageId: alvo, title: String(nome || fone).slice(0, 60), conversations: [String(c._id)], autoSyncConversation: true }); try { const c2 = await nvConv(env, fone); const id2 = c2 && String(c2.cardId || (c2.card && (c2.card._id || c2.card.id)) || ''); if (id2) await nvCardContato(env, id2, c2); } catch (e) {} return 'criado ' + rc; }
async function pfRoda(env) { if (String(env.B832 || '1') === '0' || !env.DB || !(await d1x1438(env))) return 0; const ag = Date.now(); const kvL = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kvP = async (k, v, ttl) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + ttl).run(); } catch (e) {} };
  if (ag - (+(await kvL('pf_t')) || 0) < Math.max(1, +env.PF_MIN || 10) * 60000) return 0; await kvP('pf_t', ag, 864e5);
  const liga = (await kvL('pf_modo')) === 'liga'; const max = Math.max(1, Math.min(40, +(await kvL('pf_max')) || +env.PF_MAX || 8));
  let rows = []; try { rows = ((await env.DB.prepare("SELECT k, v FROM kv WHERE k LIKE 'rpt:%' AND exp > ?1 LIMIT 2000").bind(ag).all()).results) || []; } catch (e) { return 0; }
  const recs = []; for (const r of rows) { try { const R = JSON.parse(r.v); if (R && R.fone) recs.push(R); } catch (e) {} } if (!recs.length) return 0;
  const LT = {}; const nums = [...new Set(recs.filter(R => R.num && (!R.fim || /r[ée]gua completa/i.test(String(R.fim)))).map(R => String(R.num)))];
  for (let i = 0; i < nums.length; i += 40) { const lote = nums.slice(i, i + 40); try { const q = await env.DB.prepare('SELECT prop, de, tx FROM lt WHERE prop IN (' + lote.map((_, j) => '?' + (j + 2)).join(',') + ') AND t > ?1 ORDER BY t DESC LIMIT 1500').bind(ag - 20 * 864e5, ...lote).all(); for (const l of ((q && q.results) || [])) { const a = (LT[String(l.prop)] = LT[String(l.prop)] || []); if (a.length < 8) a.push({ de: String(l.de || ''), tx: String(l.tx || '') }); } } catch (e) {} }
  const C = {}; for (const R of recs) { let k = pfFase(R, ag, LT[String(R.num || '')] || []); if (k && PF_FINAIS.includes(k) && ag - (+R.stT || +R.cria || 0) > 3 * 864e5) k = '';   /* desfecho antigo: o cliente já pode estar em outra venda */ if (!k) continue; const f = f13(R.fone); const o = (C[f] = C[f] || { ks: [], nm: '', n: 0 }); o.ks.push(k); o.n++; if (R.nm && !o.nm) o.nm = String(R.nm); }
  let n = 0, mov = 0; const resumo = {};
  for (const f of Object.keys(C)) { const key = pfCliente(C[f].ks); if (!key) continue; resumo[key] = (resumo[key] || 0) + 1; let A = {}; try { A = JSON.parse((await kvL('pf:' + f)) || '{}') || {}; } catch (e) { A = {}; }
    if (!liga) { if (A.v !== key) { A.v = key; A.tv = ag; await kvP('pf:' + f, JSON.stringify(A), 40 * 864e5); n++; } continue; }
    if (A.s === key) continue; if (+A.e >= 3 && ag - (+A.te || 0) < 30 * 60000) continue; if (mov >= max) continue;
    try { if (await naoMexe(env, f)) continue; } catch (e) {}
    mov++; let r = ''; try { r = await pfMove(env, f, key, C[f].nm || f); } catch (e) { r = 'erro ' + String((e && e.message) || e).slice(0, 60); }
    if (/^(movido ok|criado ok|já estava)/.test(r)) { const de = A.s; A = { s: key, t: ag, v: key, tv: ag }; await kvP('pf:' + f, JSON.stringify(A), 40 * 864e5); n++; try { await cntMais(env, 'pf_moveu'); } catch (e) {} await log(env, 'pf', f.slice(-4) + ' FUNIL DA PORT: card → "' + PF_NOME[key] + '"' + (de ? ' (estava em "' + (PF_NOME[de] || de) + '")' : '') + (C[f].n > 1 ? ' · ' + C[f].n + ' trocas, vale a mais urgente' : '') + ' · ' + r.split(' ')[0]); }
    else { A.e = (+A.e || 0) + 1; A.te = ag; await kvP('pf:' + f, JSON.stringify(A), 40 * 864e5); if (A.e === 1 || A.e === 3) await log(env, 'pf', f.slice(-4) + ' FUNIL DA PORT: ' + (r === 'sem conversa' ? 'cliente sem conversa no Zap → card fica onde está' : 'não consegui mover o card para "' + PF_NOME[key] + '" (' + String(r).slice(0, 70) + ')') + (A.e === 3 ? ' → tento de novo a cada 30 min' : '')); } }
  if (n || !(await kvL('pf_res_t'))) { await kvP('pf_res_t', ag, 6 * 3600000); await log(env, 'pf', 'FUNIL DA PORT (' + (liga ? 'ligado' : 'só vendo') + '): ' + Object.keys(C).length + ' clientes · ' + PF_URG.filter(k => resumo[k]).map(k => resumo[k] + ' ' + PF_NOME[k]).join(' · ') + (liga ? ' · ' + n + ' card(s) movido(s) nesta volta' : ' · ' + n + ' mudança(s) de fase vista(s)')); }
  return n; }
'''

T = [
  # 1) as funções novas, antes da régua da portabilidade
  ["\nasync function rptAcha(env) { if (String(env.F2_RPT || '1') === '0'",
   NOVO + "async function rptAcha(env) { if (String(env.F2_RPT || '1') === '0'"],
  # 2) a volta do relógio chama o funil depois da régua
  ["try { await rptRoda(env); } catch (e) {} try { await zelConfere(env); } catch (e) {}",
   "try { await rptRoda(env); } catch (e) {} try { await pfRoda(env); } catch (e) {}   /* B832 */ try { await zelConfere(env); } catch (e) {}"],
  # 3) proteção: card em coluna ativa da portabilidade não é tirado de lá pelos outros fluxos
  ["if (st && st === stageId) { if (cardId) await nvCardContato(env, cardId, c); return 'já estava na etapa'; } if (st === NV_ST_PAGO) return 'card em Pago: não mexi';",
   "if (st && st === stageId) { if (cardId) await nvCardContato(env, cardId, c); return 'já estava na etapa'; } if (st === NV_ST_PAGO) return 'card em Pago: não mexi'; if (String(env.B832 || '1') !== '0' && String(env.PF_GUARDA || '1') !== '0' && PF_ATIVAS.includes(st) && !PF_IDS.includes(stageId)) return 'card no funil da portabilidade: não mexi';   /* B832 */"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function pfRoda(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b832.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
