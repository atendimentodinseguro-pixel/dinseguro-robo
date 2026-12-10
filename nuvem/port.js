// Dinseguro — nuvem: PORTABILIDADE + REFIN SEM TABELA FIXA (Qualibank, FACTA e C6 pelo New Corban). SÓ SIMULA, nunca digita.
// Stefany 10/12/2026 13:13 ("as tabelas atualizam com frequência, como vamos deixar o sistema antifrágil?") e 13:14 ("vai resolver").
// Caso que motivou (10/12 13:04–13:12): o banco trocou os códigos das tabelas de port + refin; as antigas pararam de ter oferta, as novas não
// estavam no New Corban, e o teto de taxa que o banco aceitou era menor que o da fórmula da regra. Nada disso pode parar a simulação.
// Como fica: (1) as tabelas vêm do catálogo do New Corban + do arquivo de comissões (kv 'com_port'), nunca do código; (2) o teto de taxa
// começa pela fórmula e é CORRIGIDO pelo que o banco responde; (3) escolhe a maior comissão em R$ entre as que o banco aceita;
// (4) tabela que o banco oferece e não está no New Corban é cadastrada sozinha quando a comissão está no arquivo (regra 51);
// (5) coleta nova de comissão é conferida contra a anterior antes de valer, e a diferença vira 1 aviso.
// C6 (Stefany 10/12 14:31 'sim'): entrou depois que o banco liberou a portabilidade no login do New Corban. São DUAS pernas (portabilidade + refin da port), duas tabelas e duas comissões.
// Chaves de desligar: PORT_SIM = 0 (tudo) · PORT_SALDO = 0 (volta a usar o saldo de quitação do FullConsig) · PORT_MC = 0 (não lê os empréstimos no Multicorban) · PORT_C6 = 0 (só o C6) · PORT_CAD = 0 (não cadastra tabela) · COM_AV = 0 (não avisa a diferença da coleta).
// Este arquivo vai copiado, igual, dentro do worker.js (entre as marcas PORT-INICIO e PORT-FIM); o teste confere que as duas cópias batem.
const PORT_N = 108;   // refin da port: 108x sempre (Stefany 08/12 19:08)
const PORT_BANCOS = {
  QUALIBANK: { slug: 'qualibank', id: 32910, prod: 10, conv: 7000, com: 'QUALI', umPorVez: 1 },
  FACTA: { slug: 'facta', id: 935, prod: 10, conv: 7000, com: 'FACTA' },
  // C6: a tabela de refin fica no produto 9 (Refin da Port) e a de portabilidade no 10 (Port com Refin). O banco demora mais para responder (até ~50 s).
  C6: { slug: 'c6', id: 626, prod: 9, prodPort: 10, conv: 7000, com: 'C6 BANK', duasPernas: 1, voltas: 32 } };
// regras de compra por banco (regras/PORTABILIDADE-REGRAS-BANCOS.md, 08/12). Padrão do código; a tabela gravada em kv 'port_regras' vale no lugar quando é válida.
const PORT_REGRAS_PADRAO = { v: 'padrão do código (08/12/2026)',
  QUALIBANK: { proprio: ['QUALI'], naoPortaCod: ['012', '025', '047', '063', '082', '212', '243', '246', '254', '276', '320', '329', '330', '349', '359', '394', '429', '604', '611', '643', '654'], naoPorta: [], condicional: [],
    pagas: { demais: 0 }, dias: { PAN: 360, DAYCOVAL: 360, FACTA: 360, C6: 360, demais: 30 }, saldoMin: 2000, parcMin: 50, trocoMin: 100, trocoPct: 2 },
  FACTA: { proprio: ['FACTA'], proprioCod: ['935', '149'], naoPortaCod: [], naoPorta: ['INBURSA', 'PINE', 'SOCICRED', 'NBC'], condicional: ['PAULISTA', 'ZEMA', 'BRB'],
    pagas: { AGIBANK: 15, BMG: 12, C6: 12, QI: 12, DAYCOVAL: 24, PAN: 30, PARANA: 15, SANTANDER: 12, OLE: 12, BRB: 0, demais: 0 }, dias: {}, saldoMin: 0, parcMin: 50, trocoMin: 100, trocoPct: 0 },
  // corresp: contrato feito por correspondente no banco de origem precisa de 12 pagas OU 360 dias (feito no próprio banco: 0). A consulta não diz quem fez → vira aviso, não recusa.
  C6: { proprio: ['C6'], proprioCod: ['336', '626'], naoPortaCod: [], naoPorta: ['DAYCOVAL', 'AGIBANK', 'INBURSA', 'BRB', 'SAFRA'], condicional: [],
    pagas: { PAN: 37, PARANA: 12, demais: 0 }, dias: {}, corresp: { pagas: 12, dias: 360 }, saldoMin: 2000, parcMin: 0, trocoMin: 50, trocoPct: 0 } };
const portNorm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase();
const portN2 = v => Math.round((+v || 0) * 100) / 100;
const portNum = v => typeof v === 'number' ? v : (parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.')) || 0);
const portTem = (nome, chave) => new RegExp('(^|[^A-Z0-9])' + String(chave).replace(/[^A-Z0-9]/g, '.') + '($|[^A-Z0-9])').test(portNorm(nome));
function portRegrasValida(R) { if (!R || typeof R !== 'object') return false; const bs = Object.keys(PORT_BANCOS).filter(b => R[b] != null); return bs.length > 0 && bs.every(b => typeof R[b] === 'object' && R[b].pagas && typeof R[b].pagas === 'object' && Array.isArray(R[b].proprio)); }   // banco que falta na tabela gravada usa o padrão do código

// o que o NOME da tabela diz: taxa, carência, prazo e faixa de SALDO PORTADO ("MIN 8 MIL" é saldo mínimo, não troco — corrigido em 10/12 13:20)
function portTabLe(nome) { const t = portNorm(nome); const o = { taxa: null, car: /\bCAR\s*\d+\s*D|\d+\s*D\s*CAR\b|CARENCIA/.test(t), prazo: null, saldoDe: 0, saldoAte: Infinity, flex: /\bFLEX\s?\d*\b/.test(t) };
  let m = t.match(/(\d)[.,](\d{2})\s*%/); if (m) o.taxa = +(m[1] + '.' + m[2]);
  m = t.match(/(\d{2,3})\s*X\b/); if (m) o.prazo = +m[1];
  m = t.match(/SALDO DE\s*(\d+)\s*MIL\s*A\s*([\d.]+,\d{2}|\d+)/); if (m) { o.saldoDe = +m[1] * 1000; o.saldoAte = portNum(m[2]); if (o.saldoAte < o.saldoDe) o.saldoAte *= 1000; }
  else { m = t.match(/\bMIN\.?\s*(\d+)\s*MIL/); if (m) o.saldoDe = +m[1] * 1000; }
  return o; }

// SALDO PADRÃO DA PORTABILIDADE (regras/PADRAO-SALDO-PORTABILIDADE-FORMULA.md; Stefany 10/12 16:22 "tem que ver qual saldo você está usando" · 16:34 a fórmula):
// saldo = valor presente das parcelas que faltam, na taxa do contrato, com a 1ª parcela vencendo agora = VP × (1 + i). SEM margem de segurança (o × 1,025 antigo inflava; a Stefany mandou tirar).
// O "saldo de quitação" que o FullConsig mostra NÃO é usado. Passos: (1) taxa do FullConsig, com prova: VP no prazo total tem de dar o valor do contrato (até 2%);
// (2) não bateu → taxa tirada do Multicorban (valor + parcela + prazo); se ele informa a taxa, as duas dentro de 0,1 ponto; nenhuma bate → não calcula e avisa;
// (3) prazo = o do Multicorban; sem ele, restantes do FullConsig + 1 (B476: o FullConsig erra por um); (4) saldo real da CIP, quando existe, vale no lugar.
const portVP = (parc, i, n) => i > 0 ? parc * (1 - Math.pow(1 + i, -n)) / i : parc * n;
function portTaxaDe(valor, parc, n) { valor = +valor; parc = +parc; n = +n; if (!(valor > 0) || !(parc > 0) || !(n > 0) || parc * n <= valor) return null; let a = 1e-7, b = 0.2; for (let k = 0; k < 70; k++) { const m = (a + b) / 2; if (portVP(parc, m, n) > valor) a = m; else b = m; } return Math.round(((a + b) / 2) * 10000) / 100; }   // taxa mensal em %, 2 casas
function portSaldo(c, mc, real) { const parc = +c.parcela || 0, tot = +c.total || 0; const R = { ok: false, fonte: '', taxa: null, n: null, saldo: null, motivo: '' };
  if (+real > 0) return { ok: true, fonte: 'CIP', taxa: +c.taxa || null, n: (mc && +mc.restantes > 0) ? +mc.restantes : Math.min((+c.restantes || 0) + 1, tot || 999), saldo: portN2(real), motivo: '' };
  if (!(parc > 0) || !(tot > 0)) { R.motivo = 'contrato sem parcela ou prazo total na consulta → saldo não calculado'; return R; }
  const prova = (valor, taxa) => +valor > 0 && +taxa > 0 && Math.abs(portVP(parc, +taxa / 100, tot) - +valor) / +valor <= 0.02;
  if (prova(c.valor, c.taxa)) { R.taxa = +c.taxa; R.fonte = 'FullConsig'; }
  else if (mc && +mc.valor > 0) { const t = portTaxaDe(+mc.valor, +mc.parcela || parc, +mc.total || tot); if (t != null && t >= 0.5 && t <= 2.5 && (!(+mc.taxa > 0) || Math.abs(t - +mc.taxa) <= 0.1 + 1e-9)) { R.taxa = t; R.fonte = 'Multicorban'; } }   // fora de 0,5%–2,5% não é taxa de consignado: no Multicorban o valor emprestado de um refin é só o troco
  if (R.taxa == null) { R.motivo = 'a taxa do FullConsig não fecha com o valor do contrato' + (mc && +mc.valor > 0 ? ' e a do Multicorban também não' : ' e não tenho o contrato no Multicorban') + ' → saldo não calculado'; return R; }
  R.n = (mc && +mc.restantes > 0) ? +mc.restantes : Math.min((+c.restantes || 0) + 1, tot); if (!(R.n > 0)) { R.motivo = 'contrato sem parcelas em aberto'; return R; }
  R.saldo = portN2(portVP(parc, R.taxa / 100, R.n) * (1 + R.taxa / 100)); R.ok = R.saldo > 0; return R; }

// EMPRÉSTIMOS NA FICHA DO MULTICORBAN (Stefany 10/12 17:17 "pode fazer"): a tabela "Contratos de Empréstimos" da consulta offline traz, por contrato,
// "restantes / total", parcela, valor emprestado, taxa e saldo de quitação. É de lá que saem o prazo certo (B476) e a taxa do passo 2 do saldo padrão.
// Colunas achadas pelo NOME do cabeçalho (se o Multicorban mudar a ordem, continua lendo); número do contrato comparado sem pontuação e sem zeros à esquerda.
const portCtK = s => String(s || '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/^0+/, '');
function portMcLe(h) { h = String(h || ''); const i = h.search(/Saldo Quita/i); if (i < 0) return null; const a = h.lastIndexOf('<table', i), b = h.indexOf('</table>', i); if (a < 0 || b < a) return null; const t = h.slice(a, b);
  const tx = x => String(x || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); const ths = [...t.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map(m => portNorm(tx(m[1])));
  const col = (re, pad) => { const k = ths.findIndex(x => re.test(x)); return k >= 0 ? k : pad; }; const I = { ct: col(/^EMPRESTIMO/, 0), bn: col(/CBC|BANCO/, 1), inc: col(/DATA INCLUS/, 4), pz: col(/^PARCELAS$/, 5), parc: col(/VALOR PARCELA/, 6), val: col(/VALOR EMPRESTADO/, 7), tx: col(/^TAXA/, 8), sal: col(/SALDO QUITA/, 9) }; const M = {};
  for (const r of t.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) { const c = [...r[1].matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map(m => tx(m[1])); if (c.length < 8 || !c[I.ct]) continue; const pz = String(c[I.pz] || '').match(/(\d+)\s*\/\s*(\d+)/); if (!pz) continue; const bn = String(c[I.bn] || '').match(/^(\d{1,4})\s*-\s*(.*)$/);
    const taxa = parseFloat(String(c[I.tx] || '').replace(',', '.')) || 0; M[portCtK(c[I.ct])] = { contrato: c[I.ct], banco: bn ? bn[1].padStart(3, '0') : '', bancoNome: bn ? bn[2] : String(c[I.bn] || ''), inclusao: c[I.inc] || '', restantes: +pz[1], total: +pz[2], parcela: portNum(c[I.parc]), valor: portNum(c[I.val]), taxa: taxa > 0 && taxa < 10 ? taxa : 0, saldoMc: portNum(c[I.sal]) }; }
  return Object.keys(M).length ? M : null; }

// teto da taxa do refin pela regra (Bacen, comunicado de 08/12): ponto de PARTIDA; o banco pode aceitar menos, e aí vale o banco
function portTeto(c, n) { n = n || PORT_N; const ab = Math.min(Math.max(+c.restantes || 0, 0), n), t = +c.taxa || 0; const alto = t > 1.80 ? 1.84 : 1.83; if (!(ab > 0) || !(t > 0)) return alto;
  const calc = Math.floor(((ab * t + (n - ab) * 2.35) / n) * 100 + 1e-9) / 100; return Math.min(calc, alto); }
// o banco recusou dizendo o máximo ("taxa maxima permitida ... (0.0179)" · "taxa máxima 1.78%") → devolve o número em % (ou null)
function portMaxBanco(msg) { const t = portNorm(msg); let v = null, m; const re = /MAXIMA([^0-9]{0,70})(\d+[.,]\d+)/g; while ((m = re.exec(t))) { if (/INFORMADA|SOLICITADA|PEDIDA/.test(m[1])) continue; v = parseFloat(m[2].replace(',', '.')); } if (!(v > 0)) return null; if (v < 0.2) v *= 100; return v > 0.5 && v < 5 ? portN2(v) : null; }
const portEhTaxa = msg => /TAXA/.test(portNorm(msg)) && /(MAXIM|SUPERIOR|ACIMA|PONDERADA)/.test(portNorm(msg));

// o banco compra esse contrato? (regra 1 do PORTABILIDADE-REGRAS-BANCOS)
function portElegivel(rg, c, agora) { const av = []; const cod = String(c.banco || '').replace(/\D/g, '').padStart(3, '0'); const nome = c.bancoNome || '';
  if ((rg.proprioCod || []).includes(cod) || (rg.proprio || []).some(k => portTem(nome, k))) return { ok: false, motivo: 'contrato do próprio banco (é refin, não portabilidade)' };
  if ((rg.naoPortaCod || []).includes(cod) || (rg.naoPorta || []).some(k => portTem(nome, k))) return { ok: false, motivo: 'o banco não porta contrato desse banco de origem' };
  for (const k of (rg.condicional || [])) if (portTem(nome, k)) av.push('origem ' + k + ': o banco só não porta se o contrato foi originado por ele — conferir');
  const acha = T => { for (const k of Object.keys(T || {})) if (!/^demais/.test(k) && portTem(nome, k)) return +T[k]; return T && T.demais != null ? +T.demais : null; };
  const pMin = acha(rg.pagas); if (pMin != null && (+c.pagas || 0) < pMin) return { ok: false, motivo: 'pagas ' + (+c.pagas || 0) + ', o banco pede ' + pMin };
  const dMin = acha(rg.dias); if (dMin) { const m = String(c.averb || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); if (m) { const dias = Math.floor(((agora || Date.now()) - Date.UTC(+m[3], +m[2] - 1, +m[1], 3)) / 864e5); if (dias < dMin) return { ok: false, motivo: 'contrato com ' + dias + ' dias, o banco pede ' + dMin }; } else av.push('sem a data do contrato para conferir os ' + dMin + ' dias'); }
  if (rg.corresp && (+c.pagas || 0) < +rg.corresp.pagas) { const m = String(c.averb || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); const dias = m ? Math.floor(((agora || Date.now()) - Date.UTC(+m[3], +m[2] - 1, +m[1], 3)) / 864e5) : null; if (dias == null || dias < +rg.corresp.dias) av.push('menos de ' + rg.corresp.pagas + ' pagas e de ' + rg.corresp.dias + ' dias: o banco só porta se o contrato foi feito no próprio banco de origem (não por correspondente) — conferir'); }
  if (rg.saldoMin && (+c.quitacao || 0) < rg.saldoMin) return { ok: false, motivo: 'saldo abaixo do mínimo do banco (R$ ' + rg.saldoMin + ')' };
  if (rg.parcMin && (+c.parcela || 0) < rg.parcMin) return { ok: false, motivo: 'parcela abaixo do mínimo do banco (R$ ' + rg.parcMin + ')' };
  if (!((+c.quitacao || 0) > 0) || !((+c.parcela || 0) > 0) || !((+c.restantes || 0) > 0)) return { ok: false, motivo: 'contrato sem saldo, parcela ou parcelas em aberto na consulta' };
  return { ok: true, avisos: av }; }
const portTrocoMin = (rg, saldo) => Math.max(+rg.trocoMin || 0, ((+rg.trocoPct || 0) / 100) * (+saldo || 0));

// comissão do arquivo (kv 'com_port'): refinPort[BANCO][código] = { n: nome, f: [[prazoDe, prazoAte, %, 'B' bruto | 'L' líquido | 'M' misto, %bruto, %líquido]], vig }
// (os 2 últimos só existem no misto quando a coleta traz a divisão) · port[BANCO][código] = comissão da perna de portabilidade (% sobre o saldo portado), para banco de duas pernas
function portComDe(com, banco, cod, prazo) { try { const x = (((com || {}).refinPort || {})[banco] || {})[String(cod)]; if (!x || !Array.isArray(x.f)) return null; const p = +prazo || PORT_N; const f = x.f.find(y => p >= +y[0] && p <= +y[1]); return f ? { pct: +f[2] || 0, base: f[3] === 'L' ? 'L' : f[3] === 'M' ? 'M' : 'B', pB: f[4] != null ? +f[4] : null, pL: f[5] != null ? +f[5] : null, nome: x.n || '' } : null; } catch (e) { return null; } }
function portComRS(cx, o) { if (!cx) return null; if (cx.base === 'M') { const sp = +o.saldoPort || 0; if (cx.pB == null || cx.pL == null || !(sp > 0)) return null; return portN2((sp * cx.pB + (+o.troco || 0) * cx.pL) / 100); }   // 'M' = líquido + bruto: sem a divisão no arquivo → não inventa; com ela, bruto = saldo portado e líquido = troco
  const base = cx.base === 'L' ? (+o.troco || 0) : (+o.bruto || 0); return portN2(base * cx.pct / 100); }
function portComPort(com, banco, cod) { try { const x = (((com || {}).port || {})[banco] || {})[String(cod)]; const f = x && Array.isArray(x.f) ? x.f[0] : null; return f ? { pct: +f[2] || 0, nome: x.n || '' } : null; } catch (e) { return null; } }

// resposta do New Corban → formato único
function portLeSim(d) { d = d || {}; const out = { terminou: /^(completed|failed)$/.test(String(d.status || '')), falhou: d.status === 'failed', motivo: '', sims: [] };
  if (d.error) out.motivo = String(d.error.bank_message || d.error.message || '').slice(0, 300);
  const r = d.result || {}; for (const s of (r.simulations || [])) { const ok = s.status === 'success' && +s.released_amount > 0; const det = s.details || {};
    out.sims.push({ cod: String(s.table_id == null ? (s.table_code || '') : s.table_id), nome: String(s.table_name || ''), ok, troco: portN2(s.released_amount), taxa: +s.rate || null, parcela: portN2(s.installment), prazo: +s.term || null,
      bruto: portN2(s.gross_amount || det.gross_amount || ((+s.outstanding_balance || +det.outstanding_balance || 0) + (+s.released_amount || 0))), eleg: String(s.eligibility || ''), unlock: String(s.unlock_kind || ''), elegMot: String(s.eligibility_reason || '').slice(0, 300), motivo: ok ? '' : String(s.rejection_reason || s.eligibility_reason || '').slice(0, 300),
      port: det.portability ? { cod: String(det.portability.table_id == null ? '' : det.portability.table_id), nome: String(det.portability.table_name || ''), taxa: +det.portability.rate || null, prazo: +det.portability.term || null, parcela: portN2(det.portability.installment), saldo: portN2(det.portability.financed_amount || s.outstanding_balance), eleg: String(det.portability.eligibility || ''), unlock: String(det.portability.unlock_kind || '') } : null }); }
  if (!out.motivo && !out.sims.some(s => s.ok)) out.motivo = (out.sims.find(s => s.motivo) || {}).motivo || String(r.message || '').slice(0, 200);
  return out; }
async function portExec(D, slug, dados, voltas) { let id = ''; for (let t = 0; ; t++) { try { const r = await D.nc('POST', '/integrations/' + slug + '/simulate-portability-refin', dados); const d0 = (r && r.data) || r || {}; id = d0.execution_id || d0.id || ''; break; } catch (e) { if (((e && e.status) === 429) && t < 2) { await D.dorme(6000 * (t + 1)); continue; }   /* 429 = muitas chamadas juntas (vários contratos × 3 bancos): espera e tenta de novo */ return { terminou: true, falhou: true, motivo: String((e && e.message) || e).slice(0, 300), sims: [], http: (e && e.status) || 0 }; } }
  if (!id) return { terminou: true, falhou: true, motivo: 'simulação sem execution_id', sims: [] };
  let d = {}; for (let i = 0; i < (+voltas || 12); i++) { await D.dorme(i ? 2000 : 2500); try { const j = await D.nc('GET', '/integrations/executions/' + id); d = (j && j.data) || j || {}; } catch (e) { d = {}; } if (/^(completed|failed)$/.test(String(d.status || ''))) break; }
  const L = portLeSim(d); if (!L.terminou) { L.falhou = true; L.motivo = 'o banco não respondeu a tempo'; } return L; }

// catálogo do New Corban (tabelas de port + refin do banco), 5 min de memória
const PORT_CAT = {};
async function portCatalogo(D, B) { const k = B.slug; const ag = D.agora(); if (PORT_CAT[k] && ag - PORT_CAT[k].t < 300000) return PORT_CAT[k].L; let L = [];
  try { const r = await D.nc('GET', '/tables?bank_id=' + B.id + '&product_id=' + B.prod + '&covenant_id=' + B.conv + '&displayed=true&per_page=100'); L = ((r && r.data) || []).map(x => ({ cod: String(x.code), nome: String(x.name || '') })); } catch (e) { L = []; }
  if (L.length) PORT_CAT[k] = { t: ag, L }; return L; }
// candidatas = catálogo do New Corban + arquivo de comissões (tabela nova aparece na coleta antes de alguém cadastrar)
function portCandidatas(cat, com, B, c, opts) { const M = {}; for (const x of (cat || [])) M[x.cod] = { cod: x.cod, nome: x.nome, noNc: true };
  const CF = ((com || {}).refinPort || {})[B.com] || {}; for (const cod of Object.keys(CF)) { if (!/^\d+$/.test(cod)) continue; if (!M[cod]) M[cod] = { cod, nome: String(CF[cod].n || ''), noNc: false }; else if (!portTabLe(M[cod].nome).taxa && CF[cod].n) M[cod].nome2 = String(CF[cod].n); }
  const saldo = +c.quitacao || 0; const L = [];
  for (const x of Object.values(M)) { const t = portTabLe(x.nome); const t2 = x.nome2 ? portTabLe(x.nome2) : t; x.taxa = t.taxa != null ? t.taxa : t2.taxa; x.car = t.car || t2.car; x.prazo = t.prazo || t2.prazo; x.cx = portComDe(com, B.com, x.cod, PORT_N);
    if (x.taxa == null) continue; if (x.prazo && x.prazo !== PORT_N) continue; if (!!x.car !== !!(opts && opts.car)) continue; if (saldo < t.saldoDe || saldo > t.saldoAte) continue; if (t.flex) continue;   // "nunca tabelas Flex" (B106)
    L.push(x); }
  return L.sort((a, b) => ((b.cx ? b.cx.pct : -1) - (a.cx ? a.cx.pct : -1)) || (b.taxa - a.taxa)); }

function portOferta(B, c, s, cand, com, extra) { const cx = (cand && cand.cx) || portComDe(com, B.com, s.cod, s.prazo || PORT_N); const o = Object.assign({ banco: Object.keys(PORT_BANCOS).find(k => PORT_BANCOS[k] === B), contrato: String(c.contrato || ''), tab: s.cod, nomeTab: s.nome || (cand && cand.nome) || '', taxa: s.taxa || (cand && cand.taxa) || null, troco: s.troco, bruto: s.bruto, parcela: s.parcela || portN2(c.parcela), parcOrig: portN2(c.parcela), prazo: s.prazo || PORT_N, comPct: cx ? cx.pct : null, base: cx ? cx.base : '', cadastrada: s.eleg !== 'available_not_enabled', unlock: s.unlock }, extra || {}); o.comRS = portComRS(cx, o);
  // Stefany 10/12 17:57: cada banco paga de um jeito — Quali no bruto do refin; C6 uma comissão da portabilidade + uma do refin; FACTA e os demais podem ter as duas formas. A base de cada tabela vem do arquivo (B, L ou misto) e,
  // quando a resposta do banco traz a perna da portabilidade, a comissão dela (seção "port" do arquivo, % sobre o saldo portado) é somada — em qualquer banco, não só no C6.
  const p = s.port || null; if (p && p.cod) { const sp = +o.saldoPort || +p.saldo || portN2(c.quitacao); const cp = portComPort(com, B.com, p.cod); o.port = o.port || p; o.saldoPort = sp; o.comRefinRS = o.comRS; o.comPortPct = cp ? cp.pct : null; o.comPortRS = cp ? portN2(sp * cp.pct / 100) : null; if (o.comRS != null && o.comPortRS != null) o.comRS = portN2(o.comRS + o.comPortRS); }
  return o; }

// QUALIBANK: 1 tabela por chamada. Vai da maior comissão para a menor, corrigindo o teto pelo que o banco responde.
async function portQuali(D, B, F, c, com, rg, opts) { const R = { ofertas: [], recusa: '', tent: 0, teto: null, tetoBanco: null }; const cat = await portCatalogo(D, B); let L = portCandidatas(cat, com, B, c, opts); if (!L.length) { R.recusa = 'nenhuma tabela de port + refin serve para esse saldo (catálogo do New Corban e arquivo de comissão)'; return R; }
  let teto = portTeto(c); R.teto = teto; const trocoMin = portTrocoMin(rg, c.quitacao); const max = Math.max(1, +(opts && opts.max) || ((opts && opts.todas) ? 8 : 5)); const vistos = {}; let ult = '';
  const cliente = { tax_id: F.cpf, name: String(F.nome || '').slice(0, 49), birth_date: F.nasc, enrollment: F.benef, phone: null };
  const contrato = { bank_code: +String(c.banco).replace(/\D/g, ''), contract_number: String(c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes, installments_total: +c.total || +c.restantes, rate: +c.taxa || 0 };
  // taxa a usar em cada tabela: dentro do teto → a da própria tabela; até 0,011 acima → a tabela com a taxa pedida = teto (em 10/12 o banco criou faixas de taxa por tabela, com a mesma comissão)
  const usar = x => x.taxa <= teto + 1e-9 ? x.taxa : (x.taxa <= teto + 0.011 ? teto : null);
  while (R.tent < max) {
    const cand = L.find(x => { const u = usar(x); return u != null && !vistos[x.cod + '@' + u.toFixed(2)]; }); if (!cand) break; const taxaUso = usar(cand); vistos[cand.cod + '@' + taxaUso.toFixed(2)] = 1; R.tent++;
    const dados = { bank_username: D.login(B.slug), client: cliente, table_id: +cand.cod, term: PORT_N, contract: contrato, refinancing: { installment_amount: portN2(c.parcela) } };
    if (taxaUso < cand.taxa - 1e-9) dados.requested_rate = taxaUso; if (F.pagto) dados.bank_options = { benefit_payment_method: F.pagto };
    const S = await portExec(D, B.slug, dados); const s = S.sims.find(x => x.cod === cand.cod && x.ok) || S.sims.find(x => x.ok);
    if (s) { const o = portOferta(B, c, s, cand, com, { tent: R.tent }); if (o.taxa == null) o.taxa = taxaUso;
      if (o.troco + 1e-9 < trocoMin) { ult = 'troco de R$ ' + o.troco.toFixed(2) + ' abaixo do mínimo do banco (R$ ' + trocoMin.toFixed(2) + ') na tabela ' + cand.cod; L = L.filter(x => x.taxa < taxaUso - 1e-9); continue; }   // menos taxa = mais troco
      R.ofertas.push(o); if (!(opts && opts.todas)) break; continue; }
    ult = S.motivo || 'sem oferta'; const semAcesso = S.http === 401 || S.http === 403 || (!S.sims.length && /HABILITAD|CREDENCIAL|TOKEN/.test(portNorm(ult)));
    if (semAcesso) { R.recusa = 'New Corban/banco recusou o acesso: ' + ult; R.tetoFinal = teto; return R; }
    if (S.http === 429) { R.recusa = 'limite de chamadas do New Corban (429): tentar de novo em alguns minutos'; R.tetoFinal = teto; return R; }
    const mx = portMaxBanco(ult); if (mx != null || portEhTaxa(ult)) { if (mx != null) R.tetoBanco = R.tetoBanco == null ? mx : Math.min(R.tetoBanco, mx); teto = portN2(Math.min(teto, mx != null && mx < taxaUso - 1e-9 ? mx : taxaUso - 0.01)); } }
  if (!R.ofertas.length) R.recusa = ult || (R.tent ? 'nenhuma tabela teve oferta' : 'nenhuma tabela cabe no teto de taxa (' + teto.toFixed(2).replace('.', ',') + '%)'); R.tetoFinal = teto; return R; }

// FACTA: 1 chamada simula todas as tabelas de refin compatíveis; escolhe a de maior comissão em R$
async function portFacta(D, B, F, cs, com, rg, opts) { const R = { ofertas: [], recusa: '', tent: 1 }; const um = cs.length === 1; const ct = c => ({ bank_code: String(c.banco).replace(/\D/g, ''), contract_number: String(c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes, installments_total: +c.total || null, rate: +c.taxa || null });
  const dados = Object.assign({ bank_username: D.login(B.slug), covenant_group: 'inss', client: { tax_id: F.cpf, birth_date: F.nasc }, refinancing: { term: PORT_N } }, um ? { contract: ct(cs[0]) } : { contracts: cs.map(ct) });
  const S = await portExec(D, B.slug, dados); const saldo = cs.reduce((a, c) => a + (+c.quitacao || 0), 0); const trocoMin = portTrocoMin(rg, saldo); const cJ = { contrato: cs.map(c => c.contrato).join(' + '), parcela: cs.reduce((a, c) => a + (+c.parcela || 0), 0) };
  const boas = S.sims.filter(s => s.ok && s.troco + 1e-9 >= trocoMin && (!(opts && opts.car) === !portTabLe(s.nome).car)).map(s => portOferta(B, cJ, s, null, com, { tent: 1, juntos: cs.length }));
  boas.sort((a, b) => ((b.comRS == null ? -1 : b.comRS) - (a.comRS == null ? -1 : a.comRS)) || (b.troco - a.troco)); R.ofertas = (opts && opts.todas) ? boas.slice(0, 8) : boas.slice(0, 1);
  if (!R.ofertas.length) R.recusa = S.motivo || (S.sims.length ? 'troco abaixo do mínimo do banco em todas as tabelas' : 'sem oferta'); return R; }

// FAMÍLIA da tabela do C6 (Normal, Esp, Flex N, Invalidez). Regra 2b (Stefany 08/12 20:01): o REFIN decide e a portabilidade tem de ser da MESMA família.
// O C6 tem 4 famílias de tabela de portabilidade (Normal, Esp, Flex 1, Invalidez; cada uma em Web e Web Plus), mas a simulação só devolve UMA: a 1ª que ele acha elegível (Stefany 10/12 17:57 "está aparecendo só uma").
const portFam = n => { const t = portNorm(n); if (/INVAL/.test(t)) return 'INVAL'; if (/(^|[^A-Z])ESP([^A-Z]|$)|ESPECIAL/.test(t)) return 'ESP'; const f = t.match(/FLEX\s?(\d)/); if (f) return 'FLEX' + f[1]; return /NORMAL/.test(t) ? 'NORMAL' : ''; };
function portPortDaFam(com, banco, fam, plus) { const T = ((com || {}).port || {})[banco] || {}; const L = Object.keys(T).filter(k => /^\d+$/.test(k) && portFam(T[k].n) === fam); const mesmo = L.filter(k => /PLUS/.test(portNorm(T[k].n)) === !!plus); return (mesmo[0] || L[0] || ''); }
// C6: 1 chamada por contrato devolve todas as tabelas de refin que o banco oferece, mais a tabela de portabilidade que ele escolheu. Nunca Flex (B106).
// Comissão = perna da portabilidade (% sobre o saldo portado) + perna do refin. Todas as tabelas de refin da port do C6 têm 30 dias de carência (não existe sem), por isso aqui não se filtra carência.
async function portC6(D, B, F, c, com, rg, opts) { const R = { ofertas: [], recusa: '', tent: 1 };
  // SEM A RENDA (income_amount) o C6 calcula "limite disponível 0,00" e recusa qualquer cliente — foi o erro de 10/12 (14:33 a 16:10): a recusa parecia ser das propostas abertas e era a renda que não ia.
  const dados = { bank_username: D.login(B.slug), client: { tax_id: F.cpf, birth_date: F.nasc, enrollment: String(F.benef).padStart(10, '0'), income_amount: +F.renda || 1621 }, contract: { bank_code: +String(c.banco).replace(/\D/g, ''), contract_number: String(c.contrato), installment_amount: portN2(c.parcela), outstanding_balance: portN2(c.quitacao), open_installments: +c.restantes }, refinancing: { term: PORT_N } };
  if (+F.esp > 0) dados.benefit = { benefit_species: +F.esp };
  const S = await portExec(D, B.slug, dados, B.voltas); const trocoMin = portTrocoMin(rg, c.quitacao); const okS = S.sims.filter(s => s.ok);
  const boas = okS.filter(s => s.troco + 1e-9 >= trocoMin && !portTabLe(s.nome).flex).map(s => { const p = s.port || null; const sp = (p && p.saldo) || portN2(c.quitacao); return portOferta(B, c, s, null, com, { tent: 1, saldoPort: sp, port: p, elegMot: s.elegMot }); });
  boas.sort((a, b) => ((b.comRS == null ? -1 : b.comRS) - (a.comRS == null ? -1 : a.comRS)) || (b.troco - a.troco)); R.ofertas = (opts && opts.todas) ? boas.slice(0, 8) : boas.slice(0, 1);
  // a portabilidade que o banco escolheu é de outra família que o refin escolhido → simula de novo pedindo a portabilidade da família do refin (e só aquela tabela de refin)
  for (const o of R.ofertas) { const fr = portFam(o.nomeTab), fp = o.port ? portFam(o.port.nome) : ''; o.famRefin = fr; o.famPort = fp; if (!fr || !fp || fr === fp) continue; o.famDif = 1;
    if (o !== R.ofertas[0]) continue; const pc = portPortDaFam(com, B.com, fr, /PLUS/.test(portNorm(o.port.nome))); if (!pc || pc === o.port.cod) continue;
    const S2 = await portExec(D, B.slug, Object.assign({}, dados, { table_id: +pc, table_codes: [String(o.tab)] }), B.voltas); R.tent++; const s2 = S2.sims.find(x => x.ok && x.cod === String(o.tab) && x.port && x.port.cod === String(pc) && x.troco + 1e-9 >= trocoMin);
    if (s2) { const n2 = portOferta(B, c, s2, null, com, { tent: 2, saldoPort: (s2.port && s2.port.saldo) || portN2(c.quitacao), port: s2.port, elegMot: s2.elegMot, famRefin: fr, famPort: portFam(s2.port.nome) }); R.ofertas[0] = n2; }
    else o.famMotivo = String(S2.motivo || (S2.sims.find(x => !x.ok) || {}).motivo || 'sem oferta com a portabilidade da mesma família').slice(0, 160); }
  if (!R.ofertas.length) { R.recusa = !okS.length ? (S.motivo || 'sem oferta') : okS.every(s => portTabLe(s.nome).flex) ? 'o banco só ofereceu tabelas Flex (regra: nunca Flex)' : 'troco abaixo do mínimo do banco em todas as tabelas'; if (/LIMITE DISPONIVEL/.test(portNorm(R.recusa))) R.recusa += ' — o C6 calculou o limite pela renda enviada (R$ ' + (+F.renda || 1621).toFixed(2) + '), descontando contratos e propostas que o cliente já tem lá'; }
  return R; }

// tabela que o banco ofereceu e não está no New Corban → cadastra (regra 51: só com a comissão no arquivo); devolve 'cadastrada' | 'sem_comissao' | 'desligado' | 'falhou: …'
async function portCadastra(D, B, o) { if (!D.cad) return 'desligado'; if (!(o.comPct > 0)) return 'sem_comissao'; if (o.unlock && o.unlock !== 'absent') return 'falhou: a tabela existe no New Corban e está travada (' + o.unlock + ')';
  const poe = async (cod, prod, nome) => { try { await D.nc('POST', '/tables', { code: +cod, bank_id: B.id, covenant_id: B.conv, product_id: prod, name: String(nome).slice(0, 120), online_coefficient: true }); return ''; } catch (e) { const m = String((e && e.message) || e); return /duplic|j[áa] existe|already/i.test(m) ? '' : (m.slice(0, 120) || 'erro'); } };
  if (B.duasPernas) { const p = o.port || {}; const travaP = p.cod && p.eleg === 'available_not_enabled'; if (travaP && p.unlock && p.unlock !== 'absent') return 'falhou: a tabela de portabilidade ' + p.cod + ' existe no New Corban e está travada (' + p.unlock + ')'; if (travaP && !(o.comPortPct > 0)) return 'sem_comissao';
    const mot = String(o.elegMot || ''); const faltaRefin = !mot || new RegExp('refin\\s+' + o.tab + '(\\D|$)', 'i').test(mot); let e = ''; if (travaP) e = await poe(p.cod, B.prodPort, p.nome || ('PORT ' + p.cod)); if (!e && faltaRefin) e = await poe(o.tab, B.prod, o.nomeTab || ('REFIN DA PORT ' + o.tab)); delete PORT_CAT[B.slug]; return e ? 'falhou: ' + e : 'cadastrada'; }
  const e = await poe(o.tab, B.prod, o.nomeTab || ('PORT + REFIN ' + o.tab)); delete PORT_CAT[B.slug]; return e ? 'falhou: ' + e : 'cadastrada'; }

// pedido completo: CPF → contratos do FullConsig → quem compra → simula → melhor comissão. opts: { car, todas, bancos: ['QUALIBANK','FACTA'], max, contrato }
async function portSimula(D, cpfIn, opts) { opts = opts || {}; const t0 = D.agora(); const cpf = String(cpfIn || '').replace(/\D/g, '').padStart(11, '0'); const R = { ok: false, cpfFim: cpf.slice(-4), contratos: [], ofertas: [], recusas: [], avisos: [], cadastros: [] };
  if (!D.ligado) { R.motivo = 'desligado (PORT_SIM = 0)'; return R; } if (cpf.length !== 11 || /^0+$/.test(cpf)) { R.motivo = 'cpf inválido'; return R; }
  let f = null; try { f = await D.ficha(cpf); } catch (e) { f = { erro: String((e && e.message) || e).slice(0, 100) }; } if (!f || f.erro) { R.motivo = 'FullConsig: ' + ((f && f.erro) || 'sem resposta'); return R; }
  const nasc = (String(f.nascimento || '').match(/(\d{2})\/(\d{2})\/(\d{4})/) || []); const F = { cpf, nome: f.nome || '', nasc: nasc[3] ? nasc[3] + '-' + nasc[2] + '-' + nasc[1] : '', benef: String(f.beneficio || '').replace(/\D/g, '').replace(/^0+/, ''), pagto: f.conta && f.conta.completa ? (f.conta.corrente ? 2 : null) : null, esp: String(f.especie || '').replace(/\D/g, ''), renda: Math.max(+f.renda || +f.valorBeneficio || 0, 1621) };
  if (!F.nasc || !F.benef) { R.motivo = 'FullConsig sem data de nascimento ou benefício'; return R; } R.beneficioFim = F.benef.slice(-4); if (+f.beneficios > 1) R.avisos.push('cliente com ' + f.beneficios + ' benefícios: simulei só o de final ' + F.benef.slice(-4));
  let cs = (f.contratos || []).slice(); if (opts.contrato) cs = cs.filter(c => String(c.contrato) === String(opts.contrato)); R.contratos = cs.map(c => ({ banco: c.banco, bancoNome: c.bancoNome, contrato: c.contrato, parcela: c.parcela, pagas: c.pagas, total: c.total, restantes: c.restantes, taxa: c.taxa, saldo: c.quitacao }));
  if (!cs.length) { R.motivo = 'nenhum empréstimo na consulta do FullConsig'; return R; }
  // Orientações de digitação da portabilidade (comunicado da Credfranco, Stefany 10/12 17:42): margem negativa pede parcela menor na port e no refin (manual de cada banco); a nuvem simula com a parcela cheia e AVISA.
  if (+f.margem < -0.005) R.avisos.push('cliente com margem NEGATIVA (R$ ' + portBrl(f.margem) + '): antes de digitar, a parcela tem de ser reduzida na portabilidade e no refin, conforme o manual do banco — a simulação foi feita com a parcela cheia');
  if (D.saldoPad) { const chv = o => { const M = {}; for (const k of Object.keys(o || {})) M[portCtK(k)] = o[k]; return M; }; let MC = (opts.mc && typeof opts.mc === 'object') ? chv(opts.mc) : null; if (!MC && D.mc) { try { MC = await D.mc(cpf); } catch (e) { MC = null; } if (MC) R.mcLido = Object.keys(MC).length; else R.avisos.push('não consegui ler os empréstimos no Multicorban: prazo pelo FullConsig + 1 e taxa só com a prova do FullConsig'); } const RL = chv((opts.saldoReal && typeof opts.saldoReal === 'object') ? opts.saldoReal : {}); const bons = [];
    for (const c0 of cs) { const c = Object.assign({}, c0); const m1 = MC ? (MC[portCtK(c.contrato)] || null) : null; if (m1 && m1.contrato && String(m1.contrato).trim() !== String(c.contrato).trim()) R.avisos.push('número do contrato escrito diferente no FullConsig (' + c.contrato + ') e no Multicorban (' + m1.contrato + '): na digitação vai exatamente como está no extrato do INSS (hífen, letras, zeros à esquerda) — conferir'); const S = portSaldo(c, m1, RL[portCtK(c.contrato)]); const i = R.contratos.findIndex(x => String(x.contrato) === String(c.contrato));
      if (!S.ok) { R.avisos.push('contrato ' + c.contrato + ' (' + (c.bancoNome || c.banco) + '): ' + S.motivo); if (i >= 0) R.contratos[i].saldoPadrao = null; continue; }
      c.quitacaoFc = c.quitacao; c.restantesFc = c.restantes; c.quitacao = S.saldo; c.restantes = S.n; if (S.taxa) c.taxa = S.taxa; if (+c.total > 0) { c.pagasFc = c.pagas; c.pagas = Math.max(0, +c.total - S.n); }   // pagas = total − parcelas que faltam (o FullConsig pode estar uma à frente)
      if (i >= 0) Object.assign(R.contratos[i], { saldoFullConsig: c.quitacaoFc, saldo: S.saldo, restantes: S.n, taxa: c.taxa, saldoFonte: S.fonte, pagas: c.pagas, prazoFonte: m1 && +m1.restantes > 0 ? 'Multicorban' : 'FullConsig + 1' }); bons.push(c); }
    cs = bons; if (!cs.length) { R.motivo = 'nenhum contrato com saldo calculado pelo padrão'; return R; } }
  let com = null; try { com = JSON.parse((await D.kvLe('com_port')) || 'null'); } catch (e) { com = null; } if (!com || !com.refinPort) { R.avisos.push('sem arquivo de comissão na nuvem: escolhi pela maior taxa; comissão em R$ não calculada'); com = { refinPort: {} }; } else { R.comDe = com.v || ''; if (com.t && t0 - com.t > 36 * 3600000) R.avisos.push('comissão coletada há mais de 36 h (' + (com.v || '?') + '): pode ter mudado'); }
  let RG = PORT_REGRAS_PADRAO; try { const g = JSON.parse((await D.kvLe('port_regras')) || 'null'); if (portRegrasValida(g)) RG = g; } catch (e) {}
  const bancos = (Array.isArray(opts.bancos) && opts.bancos.length ? opts.bancos : Object.keys(PORT_BANCOS)).filter(b => PORT_BANCOS[b] && (b !== 'C6' || D.c6 !== false));
  const tarefas = []; for (const b of bancos) { const B = PORT_BANCOS[b], rg = RG[b] || PORT_REGRAS_PADRAO[b]; const bons = [];
    for (const c of cs) { const e = portElegivel(rg, c, t0); if (!e.ok) { R.recusas.push({ banco: b, contrato: c.contrato, motivo: e.motivo, regra: 1 }); continue; } for (const a of (e.avisos || [])) R.avisos.push(b + ' · contrato ' + c.contrato + ': ' + a); bons.push(c); }
    bons.sort((x, y) => (+y.quitacao || 0) - (+x.quitacao || 0)); const lim = bons.slice(0, Math.max(1, +opts.contratos || 3));
    if (B.umPorVez) for (const c of lim) tarefas.push(portQuali(D, B, F, c, com, rg, opts).then(x => ({ b, B, c: c.contrato, x })));
    else if (B.duasPernas) { if (lim.length) tarefas.push((async () => { const out = []; for (const c of lim) out.push({ b, B, c: c.contrato, x: await portC6(D, B, F, c, com, rg, opts) }); return out; })()); }   // um contrato de cada vez: o C6 não aceita o mesmo CPF em duas simulações ao mesmo tempo
    else { for (const c of lim) tarefas.push(portFacta(D, B, F, [c], com, rg, opts).then(x => ({ b, B, c: c.contrato, x }))); if (lim.length > 1) tarefas.push(portFacta(D, B, F, lim.slice(0, 6), com, rg, opts).then(x => ({ b, B, c: lim.slice(0, 6).map(c => c.contrato).join(' + '), x }))); } }
  const feitos = await Promise.all(tarefas.map(p => p.catch(e => ({ erro: String((e && e.message) || e).slice(0, 120) }))));
  // parcela simulada maior que a original (acontece quando a simulação considera só o saldo devedor) → não é oferta: vira recusa com o motivo
  const parcMaior = o => { const lim = (+o.parcOrig || 0) + 0.011; if (!(+o.parcOrig > 0)) return ''; if (+o.parcela > lim) return 'parcela simulada (R$ ' + portBrl(o.parcela) + ') maior que a original (R$ ' + portBrl(o.parcOrig) + ')'; if (o.port && +o.port.parcela > lim) return 'parcela da portabilidade simulada (R$ ' + portBrl(o.port.parcela) + ') maior que a original (R$ ' + portBrl(o.parcOrig) + ')'; return ''; };
  for (const y of feitos.reduce((a, y) => a.concat(y), [])) { if (y.erro) { R.avisos.push('erro na simulação: ' + y.erro); continue; } { const fora = y.x.ofertas.filter(o => parcMaior(o)); if (fora.length) { y.x.ofertas = y.x.ofertas.filter(o => !parcMaior(o)); if (!y.x.ofertas.length) y.x.recusa = parcMaior(fora[0]) + ' na tabela ' + fora[0].tab; } } for (const o of y.x.ofertas) R.ofertas.push(o); if (!y.x.ofertas.length) R.recusas.push({ banco: y.b, contrato: y.c, motivo: y.x.recusa || 'sem oferta' }); if (y.x.tetoBanco != null && y.x.teto != null && y.x.tetoBanco < y.x.teto - 1e-9) R.avisos.push(y.b + ': o banco aceitou no máximo ' + y.x.tetoBanco.toFixed(2).replace('.', ',') + '% (a fórmula da regra dava ' + y.x.teto.toFixed(2).replace('.', ',') + '%)'); }
  for (const o of R.ofertas) if (o.famDif) R.avisos.push(o.banco + ' · tabela ' + o.tab + ': o refin é ' + o.famRefin + ' e a portabilidade que o banco deu é ' + o.famPort + ' (' + o.port.cod + ')' + (o.famMotivo ? '; com a portabilidade ' + o.famRefin + ' o banco respondeu: ' + o.famMotivo : '') + ' — pela regra as duas têm de ser da mesma família: conferir antes de digitar');
  for (const o of R.ofertas) { if (o.cadastrada) continue; const st = await portCadastra(D, PORT_BANCOS[o.banco], o); o.cadastro = st; if (st === 'cadastrada') { o.cadastrada = true; R.cadastros.push(o.banco + ' ' + o.tab + (o.port && o.port.cod ? ' + port ' + o.port.cod : '')); } else if (st === 'sem_comissao') R.avisos.push(o.banco + ': tabela ' + o.tab + ' tem oferta mas não está no New Corban nem no arquivo de comissão → decisão da Stefany'); else if (/^falhou/.test(st)) { R.avisos.push(o.banco + ': não consegui cadastrar a tabela ' + o.tab + ' (' + st.slice(8) + ')'); try { await D.log('PORT: não consegui cadastrar a tabela ' + o.banco + ' ' + o.tab + ' no New Corban (' + st.slice(8) + ')'); } catch (e) {} } }
  R.ofertas.sort((a, b) => ((b.comRS == null ? -1 : b.comRS) - (a.comRS == null ? -1 : a.comRS)) || (b.troco - a.troco)); R.melhor = R.ofertas[0] || null; R.ok = !!R.melhor; if (!R.ok) R.motivo = 'nenhum banco deu oferta'; R.seg = Math.round((D.agora() - t0) / 1000);
  try { await D.log('PORT …' + R.cpfFim + ': ' + cs.length + ' contrato(s) · ' + (R.melhor ? R.melhor.banco + ' tab ' + R.melhor.tab + ' troco ' + R.melhor.troco.toFixed(2) + (R.melhor.comRS != null ? ' com ' + R.melhor.comRS.toFixed(2) : '') : 'sem oferta (' + R.recusas.map(x => x.banco + ': ' + String(x.motivo).slice(0, 50)).join(' | ').slice(0, 200) + ')') + ' · ' + R.seg + ' s'); } catch (e) {}
  if (R.cadastros.length) { try { await D.avisa('Tabela nova cadastrada', 'New Corban, port + refin: ' + R.cadastros.join(', ') + ' (o banco ofereceu, a comissão está no arquivo). Só cadastro; nada foi digitado.'); } catch (e) {} }
  return R; }
const portBrl = v => (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function portTexto(R) { if (!R) return ''; const L = []; const pc = v => String(v).replace('.', ',') + '%'; for (const o of (R.ofertas || []).slice(0, 6)) L.push(o.banco + ' · tabela ' + o.tab + ' (' + (o.taxa != null ? o.taxa.toFixed(2).replace('.', ',') + '%' : '?') + ')' + (o.port && o.port.cod ? ' + port ' + o.port.cod : '') + ' · troco R$ ' + portBrl(o.troco) + ' · comissão ' + (o.comRS != null ? 'R$ ' + portBrl(o.comRS) + ' (' + (o.port ? 'refin ' + pc(o.comPct) + (o.comPortRS != null ? ' + port ' + pc(o.comPortPct) : ' · sem a da portabilidade, que não está no arquivo') : pc(o.comPct)) + ')' : 'não está no arquivo') + (o.cadastrada ? '' : ' · tabela NÃO cadastrada no New Corban'));
  for (const x of (R.recusas || []).slice(0, 8)) L.push(x.banco + ' · contrato ' + x.contrato + ': ' + x.motivo); for (const a of (R.avisos || []).slice(0, 6)) L.push('⚠ ' + a); if (!L.length && R.motivo) L.push(R.motivo); return L.join('\n'); }

// ---------- COMISSÕES: coleta nova entra, é conferida contra a anterior e a diferença vira 1 aviso ----------
function comConta(C) { let n = 0; for (const b of Object.keys((C || {}).refinPort || {})) n += Object.keys(C.refinPort[b] || {}).length; return n; }
function comValida(novo, velho) { if (!novo || typeof novo !== 'object' || !novo.refinPort || typeof novo.refinPort !== 'object') return 'formato inválido (falta refinPort)'; const n = comConta(novo); if (n < 20) return 'coleta com só ' + n + ' tabelas'; if (!(+novo.t > 0)) return 'coleta sem data (t)';
  for (const sec of ['refinPort', 'port']) { const S = novo[sec]; if (S == null) continue; if (typeof S !== 'object') return 'formato inválido (' + sec + ')'; for (const b of Object.keys(S)) for (const c of Object.keys(S[b] || {})) { const x = S[b][c]; if (!x || !Array.isArray(x.f) || x.f.some(y => !Array.isArray(y) || !(+y[1] >= +y[0]) || !(+y[2] >= 0) || +y[2] > 40 || (y[4] != null && !(+y[4] >= 0 && +y[5] >= 0 && Math.abs(+y[4] + +y[5] - +y[2]) < 0.02)))) return 'tabela ' + b + ' ' + c + ' com faixa inválida' + (sec === 'port' ? ' (portabilidade)' : ''); } }
  if (velho && velho.refinPort) { if (+velho.t > +novo.t) return 'coleta mais velha que a que já está na nuvem'; const nv = comConta(velho); if (nv >= 20 && n < nv * 0.5) return 'coleta com menos da metade das tabelas da anterior (' + n + ' de ' + nv + '): parece incompleta';
    for (const b of Object.keys(PORT_BANCOS).map(k => PORT_BANCOS[k].com)) { const a = Object.keys(velho.refinPort[b] || {}).length, z = Object.keys(novo.refinPort[b] || {}).length; if (a >= 3 && z === 0) return 'o banco ' + b + ' sumiu inteiro da coleta: parece incompleta'; } }
  return ''; }
function comDif(velho, novo) { const D = { novas: [], sumiram: [], mudou: [] }; const junta = C => { const o = Object.assign({}, (C || {}).refinPort || {}); for (const b of Object.keys((C || {}).port || {})) o[b + ' (port)'] = C.port[b]; return o; }; const A = junta(velho), Z = junta(novo);   // a perna da portabilidade entra na comparação como "BANCO (port)"
  const p108 = x => { const f = ((x || {}).f || []).find(y => PORT_N >= +y[0] && PORT_N <= +y[1]) || ((x || {}).f || [])[0]; return f ? +f[2] : null; };
  for (const b of Object.keys(Z)) for (const c of Object.keys(Z[b])) { const v = (A[b] || {})[c]; if (!v) D.novas.push({ b, c, p: p108(Z[b][c]) }); else if (p108(v) !== p108(Z[b][c])) D.mudou.push({ b, c, de: p108(v), para: p108(Z[b][c]) }); }
  for (const b of Object.keys(A)) for (const c of Object.keys(A[b])) if (!(Z[b] || {})[c]) D.sumiram.push({ b, c, p: p108(A[b][c]) });
  return D; }
function comDifTexto(D, soBancos) { const pc = v => v == null ? '?' : String(v).replace('.', ',') + '%'; const por = {}; const poe = (b, k, x) => { (por[b] = por[b] || { novas: [], sumiram: [], mudou: [] })[k].push(x); }; for (const k of ['novas', 'sumiram', 'mudou']) for (const x of D[k]) poe(x.b, k, x);
  const bs = Object.keys(por).filter(b => !soBancos || soBancos.includes(b)); const L = bs.map(b => { const x = por[b]; const p = []; if (x.novas.length) p.push(x.novas.length + ' nova(s): ' + x.novas.slice(0, 4).map(y => y.c + ' ' + pc(y.p)).join(', ') + (x.novas.length > 4 ? '…' : '')); if (x.mudou.length) p.push(x.mudou.slice(0, 4).map(y => y.c + ' de ' + pc(y.de) + ' para ' + pc(y.para)).join(', ') + (x.mudou.length > 4 ? ' e mais ' + (x.mudou.length - 4) : '')); if (x.sumiram.length) p.push(x.sumiram.length + ' saíram: ' + x.sumiram.slice(0, 4).map(y => y.c).join(', ') + (x.sumiram.length > 4 ? '…' : '')); return b + ' — ' + p.join(' · '); });
  const fora = Object.keys(por).length - bs.length; return L.join(' | ') + (fora > 0 ? (L.length ? ' | ' : '') + 'outros ' + fora + ' bancos com mudança' : ''); }
async function comGrava(D, novo) { let velho = null; try { velho = JSON.parse((await D.kvLe('com_port')) || 'null'); } catch (e) { velho = null; } const erro = comValida(novo, velho); if (erro) { try { await D.log('COMISSÃO: a coleta falhou na conferência — ' + erro + ' (continua valendo a anterior)'); } catch (e) {} return { ok: 0, motivo: erro }; }
  const dif = comDif(velho, novo); const n = dif.novas.length + dif.sumiram.length + dif.mudou.length; if (velho) await D.kvPoe('com_port_ant', JSON.stringify(velho)); await D.kvPoe('com_port', JSON.stringify(novo)); await D.kvPoe('com_dif', JSON.stringify({ t: D.agora(), de: (velho || {}).v || '', para: novo.v || '', dif: { novas: dif.novas.slice(0, 300), sumiram: dif.sumiram.slice(0, 300), mudou: dif.mudou.slice(0, 300) } }));
  const nossos = Object.keys(PORT_BANCOS).map(k => PORT_BANCOS[k].com).reduce((a, b) => a.concat([b, b + ' (port)']), []); const tx = velho && n ? comDifTexto(dif, nossos) : ''; try { await D.log('COMISSÃO: coleta ' + (novo.v || '') + ' gravada · ' + comConta(novo) + ' tabelas de refin da port · ' + (velho ? n + ' diferença(s)' : '1ª carga')); } catch (e) {}
  if (tx && D.comAv && (dif.novas.concat(dif.sumiram, dif.mudou)).some(x => nossos.includes(x.b))) { try { await D.avisa('Comissão mudou (refin da port)', tx.slice(0, 600) + ' · coleta ' + (novo.v || '')); } catch (e) {} }
  return { ok: 1, tabelas: comConta(novo), novas: dif.novas.length, sumiram: dif.sumiram.length, mudou: dif.mudou.length, texto: tx }; }

// ---------- ligação com a nuvem (env) ----------
function portDeps(env) { const d1 = async () => { if (!env.DB) return false; try { await d1x1438(env); return true; } catch (e) { return false; } };
  return { ligado: String(env.PORT_SIM || '1') !== '0', saldoPad: String(env.PORT_SALDO || '1') !== '0', c6: String(env.PORT_C6 || '1') !== '0', cad: String(env.PORT_CAD || '1') !== '0', comAv: String(env.COM_AV || '1') !== '0', agora: () => Date.now(), dorme: ms => dorme2(ms), login: slug => F2_LOGINS[slug], nc: (m, c, b) => ncReq2(env, m, c, b), ficha: cpf => fcFicha(cpf, c => fcPost(env, c)),
    kvLe: async k => { if (!(await d1())) return null; const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r && r.v ? r.v : null; }, kvPoe: async (k, v) => { if (!(await d1())) return; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, 0)').bind(k, String(v)).run(); },
    mc: String(env.PORT_MC || '1') === '0' ? null : async cpf => { const dg = { querHash: 1 }; await mcFicha(env, cpf, 'dataBase', dg); return dg.hash ? portMcLe(dg.hash) : null; },   /* PORT_MC = 0 → não consulta o Multicorban */
    log: l => log(env, 'port', l), avisa: (t, x) => avisaNtfy(env, t, x) }; }
/* pedido pelo console do D1 (igual ao c6port_pedido): INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('port_pedido', '{"cpf":"…","todas":1}', 0) → no minuto seguinte o resultado sai em kv 'port_res'.
   Coleta de comissão: INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('com_port_novo', '<json da coleta>', 0) → a nuvem confere, grava em 'com_port' e deixa o retorno em 'com_res'. */
async function portFila(env) { if (!env.DB) return 0; await d1x1438(env); let n = 0;
  const rc = await env.DB.prepare("SELECT v FROM kv WHERE k = 'com_port_novo'").first(); if (rc && rc.v) { await env.DB.prepare("DELETE FROM kv WHERE k = 'com_port_novo'").run(); let r = null; try { r = await comGrava(portDeps(env), JSON.parse(rc.v)); } catch (e) { r = { ok: 0, motivo: 'erro ' + String((e && e.message) || e).slice(0, 120) }; } r.quando = new Date().toISOString(); await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('com_res', ?1, 0)").bind(JSON.stringify(r).slice(0, 20000)).run(); n++; }
  const row = await env.DB.prepare("SELECT v FROM kv WHERE k = 'port_pedido'").first(); if (row && row.v) { await env.DB.prepare("DELETE FROM kv WHERE k = 'port_pedido'").run(); let o = {}; try { o = JSON.parse(row.v); } catch (e) {} let r = null; try { r = (o.ver === 'quali' && typeof f2QVer === 'function') ? await f2QVer(env) : await portSimula(portDeps(env), o.cpf, o); } catch (e) { r = { ok: false, motivo: 'erro ' + String((e && e.message) || e).slice(0, 160) }; } r.quando = new Date().toISOString(); if (o.ver !== 'quali') r.texto = portTexto(r);   /* {"ver":"quali"}: mostra as tabelas da Quali do Novo INSS que estão valendo, sem simular */ await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('port_res', ?1, ?2)").bind(JSON.stringify(r).slice(0, 60000), Date.now() + 86400000).run(); n++; }
  return n; }
async function agPort(env, b) { b = b || {}; if (b.comissao) return comGrava(portDeps(env), b.comissao); if (b.ver === 'comissao') { const D = portDeps(env); let c = null; try { c = JSON.parse((await D.kvLe('com_port')) || 'null'); } catch (e) {} let d = null; try { d = JSON.parse((await D.kvLe('com_dif')) || 'null'); } catch (e) {} return { v: (c || {}).v || '', t: (c || {}).t || 0, tabelas: comConta(c), ultimaDiferenca: d }; }
  const r = await portSimula(portDeps(env), b.cpf, b); r.texto = portTexto(r); return r; }
if (typeof module !== 'undefined') module.exports = { PORT_BANCOS, PORT_REGRAS_PADRAO, portTabLe, portTeto, portMaxBanco, portElegivel, portTrocoMin, portComDe, portComRS, portLeSim, portCandidatas, portQuali, portFacta, portC6, portComPort, portRegrasValida, portVP, portTaxaDe, portSaldo, portMcLe, portCtK, portFam, portPortDaFam, portCadastra, portSimula, portTexto, comValida, comDif, comDifTexto, comGrava, comConta, PORT_CAT };
