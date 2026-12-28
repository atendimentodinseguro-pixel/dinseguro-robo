const ANU_FEITA956 = /(?:ANU[EÊ]NCIA|AUTORIZA[CÇ][AÃ]O)\s+D[AE]\s+PORTABILIDADE\s+(?:J[AÁ]\s+)?(?:FOI\s+)?(?:REALIZADA|CONFIRMADA|CONCEDIDA|EFETUADA)\s+PEL[OA]\s+(?:CLIENTE|BENEFICI[AÁ]RI[OA]|TITULAR|SEGURAD[OA])/i;
const anuFeita956 = tx => ANU_FEITA956.test(String(tx || ''));
function feriadoNac(d) { const a = d.getUTCFullYear(), m = d.getUTCMonth() + 1, dia = d.getUTCDate(); if (['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'].includes(dia + '/' + m)) return true; const g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30, i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11)), j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j, mp = 3 + Math.floor((l + 40) / 44), dp = l + 28 - 31 * Math.floor(mp / 4); const sexta = new Date(Date.UTC(a, mp - 1, dp) - 2 * 864e5); return sexta.getUTCMonth() + 1 === m && sexta.getUTCDate() === dia; }
const rptPascoa = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mes = Math.floor((h + l - 7 * m + 114) / 31), dia = ((h + l - 7 * m + 114) % 31) + 1; return Date.UTC(y, mes - 1, dia); };
const rptFer = d => { try { if (typeof feriadoNac === 'function' && feriadoNac(d)) return true; } catch (e) {} const p = rptPascoa(d.getUTCFullYear()); const dd = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); return [-48, -47, -2, 60].some(n => dd === p + n * 86400000); };
const rptUtil = (t0, k) => { let d = new Date(t0 - 3 * 3600000); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 13, 0, 0)); let n = 0; while (n < k) { d = new Date(d.getTime() + 86400000); const w = d.getUTCDay(); if (w !== 0 && w !== 6 && !rptFer(d)) n++; } return d.getTime(); };
const rptAntes893 = (t0, k) => { let d = new Date(+t0 - 3 * 3600000); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), 13, 0, 0)); let n = 0; while (n < k) { d = new Date(d.getTime() - 86400000); const w = d.getUTCDay(); if (w !== 0 && w !== 6 && !rptFer(d)) n++; } return d.getTime(); };
const rptDia893 = t => { const d = new Date(+t - 3 * 3600000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()); };
const rptDM893 = t => { const d = new Date(+t - 3 * 3600000); return String(d.getUTCDate()).padStart(2, '0') + '/' + String(d.getUTCMonth() + 1).padStart(2, '0'); };
const rptBase893 = (R, on) => { const d0 = +(R && R.d0) || 0, cip = +(R && R.cip) || 0, ret = +(R && R.ret) || 0; if (!on) return cip ? Math.max(cip, d0) : d0; return cip || (ret ? rptAntes893(ret, 5) : 0) || d0; };
const PF_NOME = { analise: 'Assinou - banco analisando', doc: 'Falta documento', dbq: 'Falta desbloqueio', anu: 'Falta anuência da portabilidade', envio: 'CIP - aguardando envio', d1: 'CIP - 1º dia útil', d2: 'CIP - 2º dia útil', d3: 'CIP - 3º dia útil', d4: 'CIP - 4º dia útil', d5: 'CIP - 5º dia útil (último)', venc: 'Prazo vencido - cobrar o banco', ajuste: 'Saldo voltou - ajustar refin', averb: 'Saldo pago - refin averbando', risco: 'Risco - banco antigo ofereceu', pago: 'Troco pago', ret: 'Banco antigo segurou', canc: 'Reprovada ou cancelada' };
const PF_FINAIS = ['pago', 'ret', 'canc'];
const PF_URG = ['risco', 'dbq', 'anu', 'doc', 'ajuste', 'venc', 'd5', 'd4', 'd3', 'd2', 'd1', 'envio', 'averb', 'analise', 'pago', 'ret', 'canc'];
const PF_DOC_RE = /DOCUMENTOS?\s+PENDENTE|PENDENTE\s+DOC|ENVIO\s+DOC|AJUSTAR\s+FORM|DOCUMENTOS?\s+N[ÃA]O\s+(ENCONTRAD|LOCALIZAD|ENVIAD|RECEBID)|SEM\s+DOCUMENTO|FALTA(M|NDO)?\s+(O\s+|OS\s+)?DOC/i;
function pfLinha(tx) { const s = String(tx || ''); if (!s.trim()) return '';
  if (/PRAZO\s+DA\s+ANU[EÊ]NCIA\s+EXPIRAD/i.test(s)) return 'venc';
  if (/AJUSTAR\s+REFIN|SALDO[^|\n]{0,80}DIVERGENTE/i.test(s)) return 'ajuste';
  if (/DESBLOQ|BENEF[IÍ]CIO\s+BLOQUEAD|BLOQUEAD[OA]\s+(PARA\s+EMPR|PELO\s+BENEFICI)|\b266\b/i.test(s) && !/DESBLOQUEADO/i.test(s)) return 'dbq';
  if (PF_DOC_RE.test(s)) return 'doc';
  if (anuFeita956(s) || /CONFIRMADA\s+PELO\s+BENEFICI[AÁ]RIO|ANU[EÊ]NCIA\s+(CONCEDIDA|REALIZADA|EFETUADA)|CONCEDEU\s+A\s+ANU[EÊ]NCIA/i.test(s)) return 'cip';
  if (/ANU[EÊ]NCIA/i.test(s)) return 'anu';
  if (/SALDO\s+DEVEDOR\s+RETORNAD|AVERBA|INTEGRAD|\bPAG[AO]\b|SALDO\s+(PAGO|QUITAD|RECEBID)/i.test(s)) return 'averb';
  if (/\bAG\.?\s*SALDO|AGUARDA\s*S\.?A?LDO|RETORNO\s+(DA\s+)?CIP/i.test(s)) return 'cip';
  if (/REPRESA|CADASTRO\s+CIP/i.test(s)) return 'envio';
  return 'analise'; }
function pfFase(R, ag, lt, c893) { if (!R) return ''; const f = String(R.fim || '');
  if (R.pago || /portabilidade paga/i.test(f)) return 'pago';
  let acabou = false; if (f) { if (/reten[cç][aã]o/i.test(f)) return 'ret'; if (/oferta\/desist/i.test(f)) return 'risco'; if (/PENDENTE|engano|sem conversa|n[ãa]o mexer/i.test(f)) return ''; if (/REPROV|CANCEL|recusada|j[aá] finalizada/i.test(f)) return 'canc'; if (!/r[ée]gua completa/i.test(f)) return ''; acabou = true; }
  if (R.na815) return '';
  if (!f && R.pz893) return 'risco';   /* B893: régua em pausa por oferta/desistência */
  const urg = k => { const i = PF_URG.indexOf(k === 'cip' ? 'd1' : k); return i < 0 ? 99 : i; }; const st = R.st || {};
  let kPort = ''; for (const l of (lt || []).slice(0, 8)) { const tx = String((l && l.tx) || l || ''); const k = pfLinha(tx); const ehStatus = /status do banco|C6 Autorizador/i.test(String((l && l.de) || '')) && /[A-Za-zÀ-ú]{4}/.test(tx); if (k && (k !== 'analise' || ehStatus)) { kPort = k; break; } }
  if (!kPort && !acabou) kPort = pfLinha(st[R.id]);
  const kRef = !acabou && R.refin ? pfLinha(st[R.refin]) : '';
  const refVale = kRef && (['dbq', 'doc', 'ajuste', 'averb', 'anu'].includes(kRef) || !kPort);   /* a perna do refin só manda quando pede ação ou já averba; 'esperando o saldo' nela é só reflexo da perna da portabilidade */
  let k = [kPort, refVale ? kRef : ''].filter(Boolean).sort((a, b) => urg(a) - urg(b))[0] || (acabou ? 'venc' : 'analise');
  if (k === 'analise' && !R.c6 && +R.d0 > 0) k = 'cip';   /* banco que não mostra o pedido do saldo: conta do Dia 0, como a régua */
  if (k !== 'cip') return k;
  const base = rptBase893(R, !!c893) || +R.ass || +R.cria || ag; let n = 0;   /* B893: a mesma conta da régua */ while (n < 6 && ag >= rptUtil(base, n + 1)) n++;
  return n === 0 ? 'envio' : n <= 5 ? 'd' + n : 'venc'; }
function pfCliente(L) { const ks = (L || []).filter(Boolean); if (!ks.length) return ''; const at = ks.filter(k => !PF_FINAIS.includes(k)); const de = at.length ? at : ks; return de.slice().sort((a, b) => PF_URG.indexOf(a) - PF_URG.indexOf(b))[0]; }
const f13 = f => { let d = String(f || '').replace(/\D/g, ''); if (!d.startsWith('55')) d = '55' + d; if (d.length === 12) d = d.slice(0, 4) + '9' + d.slice(4); return d; };
const hm2 = t => new Date((t || Date.now()) - 3 * 3600000).toISOString().slice(11, 16);
const pfTel852 = f => { const d = String(f || '').replace(/\D/g, ''); return d.length >= 12 ? '(' + d.slice(2, 4) + ') ' + d.slice(4, -4) + '-' + d.slice(-4) : d; };
const CONF1116_COD = { dbq: /^(?:nuvem_)?(?:RPT|DESBWA|AVN_AG)/, anu: /^(?:nuvem_)?(?:RPT|ANUWA|AVN_AG)/, d: /^(?:nuvem_)?(?:RPT|AVN_AG)/ };
const conf1116Vale = tx => { const s = String(tx || '').replace(/\s+/g, ' ').trim(); return s.length >= 40 && !/j[áa] te respondo|s[óo] um minutinho/i.test(s); };
function conf1116Porque(x, P, ag, f8) { const R = x.R || {}, fim = String(R.fim || ''), fila = +((P.fila || {})[f8] || 0), naFila = fila ? 'a mensagem está parada na fila do WhatsApp Web desde ' + hm2(fila) : '';
  if (fim) return /oferta\/desist/i.test(fim) ? 'avisos encerrados porque o cliente falou de oferta do banco antigo' : /r[ée]gua completa/i.test(fim) ? 'a régua desta troca já terminou e não avisa mais' : 'avisos encerrados (' + fim.replace(/\s+/g, ' ').slice(0, 50) + ')';
  if (R.pz893) return 'avisos em pausa desde ' + rptDM893(+R.pz893) + ' (cliente falou de oferta do banco antigo)';
  if (x.dia) return +R.passo >= x.dia ? 'a régua marcou o Dia ' + x.dia + ' como enviado, mas ' + (naFila || 'não achei a entrega') : 'o Dia ' + x.dia + ' ainda não saiu' + (naFila ? ' (' + naFila + ')' : +R.prox > ag ? ' (a régua tenta às ' + hm2(+R.prox) + ')' : R.stF ? ' (a nuvem não conseguiu ler o status no banco)' : '');
  return 'sem cobrança ' + (x.k === 'dbq' ? 'do desbloqueio' : 'da anuência') + ' hoje' + (naFila ? ' (' + naFila + ')' : ''); }
function conf1116Fase(R, ag, lt, c893) { const k = pfFase(R, ag, lt, c893); if (k !== 'anu') return k; const tx = String([...(lt || []).slice(0, 8).map(l => String((l && l.tx) || l || '')), ...Object.values(R.st || {}).map(String)].find(s => /ANU[EÊ]NCIA/i.test(s)) || '');
  if (/ENVIAR\s+PEDIDO\s+DE\s+ANU[EÊ]NCIA/i.test(tx)) return 'envio'; if (!/ANU[EÊ]NCIA\s+CONFIRMADA/i.test(tx)) return k;
  const base = rptBase893(R, !!c893) || +R.ass || +R.cria || ag; let n = 0; while (n < 6 && ag >= rptUtil(base, n + 1)) n++; return n === 0 ? 'envio' : n <= 5 ? 'd' + n : 'venc'; }
function conf1116Monta(recs, LT, P, ag, c893) { const hoje = rptDia893(ag), C = {}; P = P || {};
  for (const R of (recs || [])) { if (!R || !R.fone) continue; let k = ''; try { k = conf1116Fase(R, ag, (LT || {})[String(R.num || '')] || [], c893); } catch (e) { k = ''; } if (!k) continue;
    const f = f13(R.fone), o = (C[f] = C[f] || { fone: f, nm: '', T: [], conv: '', tc: -1 }); if (R.nm && !o.nm) o.nm = String(R.nm).slice(0, 40); if (/^[0-9a-f]{24}$/.test(String(R.conv || '')) && (+R.cria || 0) >= o.tc) { o.conv = String(R.conv); o.tc = +R.cria || 0; }
    const base = rptBase893(R, !!c893) || +R.ass || +R.cria || 0; let dev = false, dia = 0, fimP = 0;
    if (/^d[1-5]$/.test(k)) { dia = +k.slice(1); dev = !!base && rptDia893(rptUtil(base, dia)) === hoje; } else if (k === 'dbq' || k === 'anu') dev = true; else if (k === 'venc') fimP = base ? rptUtil(base, 5) : 0;
    o.T.push({ k, dev, dia, fimP, R }); }
  const rel = { t: ag, cli: 0, prev: 0, ok: 0, sem: [], venc: [], risco: 0, naoMexer: 0, fases: {} }, urg = k => { const i = PF_URG.indexOf(k); return i < 0 ? 99 : i; };
  for (const f of Object.keys(C)) { const o = C[f], f8 = f.slice(-8); rel.cli++; const kc = pfCliente(o.T.map(x => x.k)); rel.fases[kc] = (rel.fases[kc] || 0) + 1; if (o.T.some(x => x.k === 'risco')) rel.risco++;
    const V = o.T.filter(x => x.k === 'venc' && (!x.fimP || ag - x.fimP < 20 * 864e5)); if (V.length) rel.venc.push({ nm: o.nm, fone: f, n: V.length, fimP: Math.min(...V.map(x => x.fimP || ag)) });
    const D = o.T.filter(x => x.dev).sort((a, b) => urg(a.k) - urg(b.k)); if (!D.length) continue; if (P.nm && P.nm[f8]) { rel.naoMexer++; continue; }
    rel.prev++; const x = D[0], re = CONF1116_COD[x.k] || CONF1116_COD.d, W = ((P.wa || {})[f8] || []).filter(w => re.test(String((w && w.cod) || '')));
    if (W.some(w => +w.t >= +P.ini) || +((P.zap || {})[f] || 0) >= +P.ini) { rel.ok++; continue; }
    rel.sem.push({ nm: o.nm, fone: f, k: x.k, conv: o.conv, pq: conf1116Porque(x, P, ag, f8), ult: Math.max(0, +((P.ult || {})[f] || 0), ...W.map(w => +w.t || 0)) }); }
  rel.sem.sort((a, b) => urg(a.k) - urg(b.k) || String(a.nm).localeCompare(String(b.nm))); rel.venc.sort((a, b) => a.fimP - b.fimP); return rel; }
function conf1116Texto(rel, hora) { const quem = o => (o.nm || 'cliente') + ' ' + pfTel852(o.fone), P = [rel.prev + (rel.prev === 1 ? ' cliente tem' : ' clientes têm') + ' aviso previsto para hoje: ' + rel.ok + (rel.ok === 1 ? ' recebeu' : ' receberam') + ', ' + rel.sem.length + ' não.']; let u = P[0].length, k = 0;
  if (rel.sem.length) { P.push('*Sem aviso hoje:*'); for (const o of rel.sem) { const l = (k + 1) + ') ' + quem(o) + ' · ' + String(PF_NOME[o.k] || o.k).replace(/^CIP - /, '') + ': ' + o.pq + (o.ult ? '. Último aviso em ' + rptDM893(o.ult) : ''); if (k >= 8 || u + l.length > 640) break; P.push(l); u += l.length + 1; k++; } if (rel.sem.length > k) P.push('… e mais ' + (rel.sem.length - k) + ' (peça a lista ao Claude)'); }
  if (rel.venc.length) P.push('*Prazo vencido, sem aviso programado:* ' + rel.venc.slice(0, 3).map(o => quem(o) + (o.fimP ? ' (venceu ' + rptDM893(o.fimP) + ')' : '')).join('; ') + (rel.venc.length > 3 ? ' e mais ' + (rel.venc.length - 3) : ''));
  if (rel.risco) P.push('Com avisos parados por oferta do banco antigo: ' + rel.risco + '.'); if (rel.naoMexer) P.push('Na lista de não mexer: ' + rel.naoMexer + '.');
  return { tit: 'Avisos da portabilidade · conferência das ' + hora + 'h', det: P.join('\n').slice(0, 900) }; }