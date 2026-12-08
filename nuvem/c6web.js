/* ===== C6 AUTORIZADOR WEB PELA NUVEM — portabilidade + refin (Stefany 07/12/2026 20:37: "colocar dentro da nuvem o usuário do C6 para fazer as digitações da portabilidade"; teste com o Israel).
   O C6 não deixa portabilidade pela API do New Corban (403 "usuário não habilitado") → a nuvem entra no Autorizador Web (ASP.NET) como uma pessoa:
   login (C6_LOGIN / C6_SENHA, cofre da Cloudflare) → Cadastro → Proposta Consignado → Portabilidade · INSS · Digital · CPF → cliente → Data Contra Cheque 01/2000 + Obter Margem
   → Informações de Portabilidade (banco, contrato, parcela, saldo, parcelas a vencer, data base) + Incluir → Simulação da port (prazo = parcelas a vencer) → Calcular
   → para cada tabela de port válida: marca, Refinanciamento de Portabilidade, refin 108x com a mesma parcela → Calcular → SÓ a tabela de refin da MESMA FAMÍLIA da port
   (regra da Stefany 07/12 20:24: Normal↔Normal, Esp↔Esp, Flex N↔Flex N; se não enquadrar, não pode usar). NUNCA GRAVA (gravar só com o OK da Stefany).
   O usuário é o mesmo do Chrome: quando a nuvem entra, o Chrome cai (Stefany: "um ativa, depois vai o outro"). Só entra quando há pedido. Chave C6WEB = 0 desliga. */
const C6W = 'https://c6.c6consig.com.br/WebAutorizador';
const C6UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const c6Dec = s => String(s == null ? '' : s).replace(/&#(\d+);/g, (m, d) => String.fromCharCode(+d)).replace(/&#x([0-9a-f]+);/gi, (m, h) => String.fromCharCode(parseInt(h, 16))).replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&');
const c6Attr = (tag, a) => { const m = new RegExp('\\s' + a + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i').exec(tag); return m ? c6Dec(m[1] != null ? m[1] : (m[2] != null ? m[2] : m[3])) : null; };
const c6Tem = (tag, a) => new RegExp('\\s' + a + '(?:\\s|=|/?>)', 'i').test(tag);
const c6wTxt = h => c6Dec(String(h || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
/* campos de um pedaço de HTML: inputs, selects (com opções) e textareas, na ordem */
function c6Campos(html) { const L = []; const h = String(html || ''); const re = /<(input|select|textarea)\b([^>]*)>/gi; let m;
  while ((m = re.exec(h))) { const tg = m[1].toLowerCase(), tag = m[0], n = c6Attr(tag, 'name'); if (!n) continue; const dis = c6Tem(tag, 'disabled');
    if (tg === 'input') { const t = (c6Attr(tag, 'type') || 'text').toLowerCase(); L.push({ n, t, v: c6Attr(tag, 'value') || '', ck: c6Tem(tag, 'checked'), dis, id: c6Attr(tag, 'id') || '' }); }
    else if (tg === 'textarea') { const f = h.indexOf('</textarea>', re.lastIndex); L.push({ n, t: 'textarea', v: c6Dec(h.slice(re.lastIndex, f < 0 ? re.lastIndex : f)), dis, id: c6Attr(tag, 'id') || '' }); }
    else { const f = h.indexOf('</select>', re.lastIndex); const corpo = h.slice(re.lastIndex, f < 0 ? re.lastIndex : f); const op = []; const ro = /<option\b([^>]*)>([\s\S]*?)(?=<option\b|$)/gi; let o;
      while ((o = ro.exec(corpo))) { const ot = '<option ' + o[1] + '>'; const tx = c6wTxt(o[2].replace(/<\/option>[\s\S]*$/i, '')); const v = c6Attr(ot, 'value'); op.push({ v: v == null ? tx : v, tx, sel: c6Tem(ot, 'selected') }); }
      L.push({ n, t: 'select', op, dis, id: c6Attr(tag, 'id') || '', v: ((op.find(x => x.sel) || op[0] || {}).v) || '' }); if (f > 0) re.lastIndex = f; } }
  return L; }
/* aplica os campos ao estado do formulário (o que o navegador mandaria): o painel atualizado troca os campos dele */
function c6Aplica(S, lista, painel) { const k = painel || '__page'; for (const n of (S.own.get(k) || [])) S.f.delete(n); const own = new Set();
  for (const x of lista) { if (x.dis) continue; own.add(x.n);
    if (x.t === 'radio') { const R = S.rad.get(x.n) || []; if (!R.includes(x.v)) R.push(x.v); S.rad.set(x.n, R); if (x.ck) S.f.set(x.n, x.v); continue; }
    if (x.t === 'checkbox') { if (x.ck) S.f.set(x.n, x.v || 'on'); else S.f.delete(x.n); continue; }
    if (['submit', 'button', 'image', 'reset', 'file'].includes(x.t)) continue;
    if (x.t === 'select') S.sel.set(x.n, x.op); S.f.set(x.n, x.v); }
  S.own.set(k, own); }
/* resposta do postback assíncrono do ASP.NET: "tamanho|tipo|id|conteúdo|" repetido */
function c6Delta(t) { const out = []; let i = 0; t = String(t || '');
  while (i < t.length) { const a = t.indexOf('|', i); if (a < 0) break; const len = +t.slice(i, a); if (isNaN(len)) break; const b = t.indexOf('|', a + 1); const c = t.indexOf('|', b + 1); if (b < 0 || c < 0) break;
    out.push({ tipo: t.slice(a + 1, b), id: t.slice(b + 1, c), c: t.substr(c + 1, len) }); i = c + 1 + len + 1; }
  return out; }
function c6Cookies(S, r) { let L = []; try { if (typeof r.headers.getSetCookie === 'function') L = r.headers.getSetCookie(); else if (typeof r.headers.getAll === 'function') L = r.headers.getAll('Set-Cookie'); } catch (e) {} if (!L.length) { const s = r.headers.get('set-cookie'); if (s) L = s.split(/,(?=\s*[\w.-]+=)/); }
  for (const c of L) { const kv = String(c).split(';')[0]; const p = kv.indexOf('='); if (p > 0) S.jar[kv.slice(0, p).trim()] = kv.slice(p + 1).trim(); } }
async function c6Http(S, url, op) { op = op || {}; let u = url, metodo = op.method || 'GET', corpo = op.body; let r = null;
  for (let k = 0; k < 6; k++) { const h = Object.assign({ 'User-Agent': C6UA, Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8', 'Accept-Language': 'pt-BR,pt;q=0.9' }, op.headers || {}); const ck = Object.entries(S.jar).map(([a, b]) => a + '=' + b).join('; '); if (ck) h.Cookie = ck; if (S.url) h.Referer = S.url;
    r = await fetch(u, { method: metodo, headers: h, body: metodo === 'POST' ? corpo : undefined, redirect: 'manual' }); c6Cookies(S, r);
    if (r.status >= 300 && r.status < 400 && r.headers.get('location')) { u = new URL(r.headers.get('location'), u).toString(); metodo = 'GET'; corpo = undefined; continue; } break; }
  const tx = await r.text(); return { st: r.status, url: u, tx }; }
const c6Fis = u => { try { return new URL(u).searchParams.get('FISession') || ''; } catch (e) { return ''; } };
/* página inteira (GET ou postback normal) → estado novo da página */
function c6Pagina(S, r) { S.url = r.url; S.html = r.tx; S.f = new Map(); S.own = new Map(); S.rad = new Map(); S.sel = new Map(); S.pan = {}; c6Aplica(S, c6Campos(r.tx), null); const fi = c6Fis(r.url); if (fi) S.fis = fi;
  const fa = /<form\b[^>]*\baction\s*=\s*"([^"]*)"/i.exec(r.tx); S.acao = fa ? new URL(c6Dec(fa[1]), r.url).toString() : r.url; }
function c6Corpo(S, extra) { const b = new URLSearchParams(); for (const [k, v] of Object.entries(extra || {})) b.set(k, v); for (const [k, v] of S.f) if (!(k in (extra || {}))) b.append(k, v); return b.toString(); }
async function c6Posta(S, alvo, arg) { const r = await c6Http(S, S.acao, { method: 'POST', body: c6Corpo(S, { __EVENTTARGET: alvo, __EVENTARGUMENT: arg || '' }), headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }); c6Pagina(S, r); return r; }
/* postback assíncrono (UpdatePanel): muda os campos pedidos, manda o formulário inteiro e aplica a resposta */
async function c6Pb(S, painel, alvo, mudar, arg) { for (const [k, v] of Object.entries(mudar || {})) { if (v === null) S.f.delete(k); else S.f.set(k, String(v)); }
  const corpo = c6Corpo(S, { 'ctl00$ToolkitScriptManager1': painel + '|' + alvo, __EVENTTARGET: alvo, __EVENTARGUMENT: arg || '', __ASYNCPOST: 'true' });
  const r = await c6Http(S, S.acao, { method: 'POST', body: corpo, headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-MicrosoftAjax': 'Delta=true', 'X-Requested-With': 'XMLHttpRequest', Accept: '*/*', 'Cache-Control': 'no-cache' } });
  if (r.st !== 200) throw new Error('C6 respondeu ' + r.st + ' em ' + alvo.split('$').slice(-2).join('$')); S.ult = r.tx; const D = c6Delta(r.tx); if (!D.length) throw new Error('C6 devolveu página fora do padrão em ' + alvo.split('$').slice(-2).join('$') + ': ' + c6wTxt(r.tx).slice(0, 120));
  for (const d of D) { if (d.tipo === 'updatePanel') { S.pan[d.id] = d.c; c6Aplica(S, c6Campos(d.c), d.id); } else if (d.tipo === 'hiddenField') S.f.set(d.id, d.c); else if (d.tipo === 'pageRedirect') throw new Error('o C6 derrubou a sessão (pageRedirect: ' + c6Dec(d.c).slice(0, 80) + ')'); else if (d.tipo === 'error') throw new Error('erro do C6 em ' + alvo.split('$').slice(-2).join('$') + ': ' + c6Dec(d.c).slice(0, 160)); else if (d.tipo === 'formAction') S.acao = new URL(c6Dec(d.c), S.acao).toString(); }
  const al = /alert\(['"]([^'"]{3,300})['"]\)/i.exec(r.tx); S.alerta = al ? c6Dec(al[1]) : ''; return D; }
/* login */
async function c6Entra(env) { const S = { jar: {}, f: new Map(), own: new Map(), rad: new Map(), sel: new Map(), pan: {}, passos: [] };
  if (!env.C6_LOGIN || !env.C6_SENHA) throw new Error('faltam C6_LOGIN / C6_SENHA no cofre da Cloudflare');
  c6Pagina(S, await c6Http(S, C6W + '/Login/AC.UI.LOGIN.aspx'));
  if (!S.f.has('EUsuario$CAMPO') && ![...S.own.get('__page') || []].includes('EUsuario$CAMPO')) throw new Error('tela de login do C6 mudou (sem campo de usuário) url=' + String(S.url || '').split('?')[0] + ' tam=' + String(S.html || '').length + ' campos=' + [...S.f.keys()].slice(0, 15).join(',') + ' txt=' + c6wTxt(S.html).slice(0, 400));
  S.f.set('EUsuario$CAMPO', String(env.C6_LOGIN)); S.f.set('ESenha$CAMPO', String(env.C6_SENHA)); const ag = new Date(); if (S.f.has('DataConexaoRemota') && !S.f.get('DataConexaoRemota')) S.f.set('DataConexaoRemota', ag.toISOString());
  const r = await c6Posta(S, 'lnkEntrar'); const tx = c6wTxt(r.tx);
  if (/\/Login\//i.test(r.url) || !/USU[ÁA]RIO:/i.test(tx)) { const msg = (/alert\(['"]([^'"]{3,200})['"]\)/i.exec(r.tx) || [])[1] || tx.slice(0, 160); throw new Error('login do C6 não entrou: ' + c6Dec(msg)); }
  if (!S.fis) throw new Error('login do C6 entrou, mas sem FISession na URL'); S.passos.push('login ok'); return S; }
/* linhas de uma grade (tabela) pelo final do id: textos, títulos (erros) e o nome da caixinha */
function c6Grade(html, fimId) { const h = String(html || ''); const re = new RegExp('<table\\b[^>]*\\bid="([^"]*' + fimId + ')"', 'i'); const m = re.exec(h); if (!m) return null;
  let i = m.index, prof = 0, f = -1; const rt = /<(\/?)table\b/gi; rt.lastIndex = i; let t; while ((t = rt.exec(h))) { prof += t[1] ? -1 : 1; if (prof === 0) { f = rt.lastIndex; break; } }
  const tab = h.slice(i, f > 0 ? f : undefined); const linhas = tab.split(/<tr\b/i).slice(1).map(tr => { const cel = tr.split(/<td\b/i).slice(1).map(td => c6wTxt('<td' + td)); const tit = []; const rT = /\btitle="([^"]*)"/gi; let x; while ((x = rT.exec(tr))) tit.push(c6Dec(x[1]));
    const ck = /<input\b[^>]*type="checkbox"[^>]*>/i.exec(tr); return { cel, tit, ck: ck ? c6Attr(ck[0], 'name') : '', marcada: ck ? c6Tem(ck[0], 'checked') : false }; });
  return { id: m[1], linhas }; }
const c6Num = s => { const v = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(v) ? 0 : v; };
const c6Fam = nome => { const s = String(nome || ''); if (/Inval/i.test(s)) return 'INVAL'; if (/\bEsp\b|Especial/i.test(s)) return 'ESP'; const f = /Flex\s*(\d)/i.exec(s); if (f) return 'FLEX' + f[1]; if (/Normal/i.test(s)) return 'NORMAL'; return '?'; };
/* comissão (TechApi 07/12/2026): port % sobre o bruto (saldo); refin % "Líquido + Bruto" (bruto = saldo portado, líquido = troco). Split conhecido só da Normal e da Esp. */
const C6W_COM_PORT = { NORMAL: 1.90, ESP: 1.90, FLEX1: 0.48, INVAL: 0.24 };
const C6W_COM_REFIN = { NORMAL: { b: 2.73, l: 4.55 }, ESP: { b: 0, l: 4.55 }, FLEX1: { b: 1.82, l: 3.64 }, FLEX2: { b: 1.37, l: 1.82 }, FLEX3: { b: 0.91, l: 0.91 }, FLEX4: { b: 0, l: 0.68 }, FLEX5: { b: 0, l: 0.46 } };
function c6Linhas(g) { if (!g) return []; return g.linhas.filter(l => l.ck).map(l => { const cod = l.cel.find(x => /^\d{5,7}$/.test(x)) || ''; const k = l.cel.indexOf(cod); const nome = l.tit[0] || l.cel[k + 1] || '';
  return { cod, nome, fam: c6Fam(nome), taxa: c6Num(l.cel[k + 2]), parcela: c6Num(l.cel[k + 3]), solicitado: c6Num(l.cel[k + 4]), cliente: c6Num(l.cel[k + 5]), erro: l.tit.slice(1).filter(t => t && t !== nome).join(' ; '), ck: l.ck, marcada: l.marcada }; }); }
/* SIMULAÇÃO de portabilidade + refin (não grava) */
async function c6PortSim(env, o) { const brl = v => (+v || 0).toFixed(2).replace('.', ','); const cpf = String(o.cpf || '').replace(/\D/g, '').padStart(11, '0');
  const saldo = +o.saldo, parc = +o.parcela, nAb = +o.parcelas, banco = String(o.banco || '').replace(/\D/g, ''); if (cpf.length !== 11 || !(saldo > 0) || !(parc > 0) || !(nAb > 0) || !banco || !o.contrato) throw new Error('faltam dados (cpf, banco, contrato, parcela, saldo, parcelas)');
  const S = await c6Entra(env); const T0 = Date.now(); const passo = n => S.passos.push(n + ' ' + ((Date.now() - T0) / 1000).toFixed(1) + 's');
  c6Pagina(S, await c6Http(S, C6W + '/MenuWeb/Cadastro/Proposta/UI.PropostaSintetizada.aspx?Origem3=' + encodeURIComponent(o.origem || '005279') + '&FISession=' + S.fis)); if (/\/Login\//i.test(S.url)) throw new Error('o C6 voltou para o login ao abrir a proposta');
  const P = 'ctl00$Cph$UcPrp$FIJN1$', U = P + 'JnDadosIniciais$UcDIni$', PU = U + 'Upd', PG = 'ctl00$Cph$UpdatePanel2';
  const opVal = (n, re) => { const op = S.sel.get(n) || []; const x = op.find(z => re.test(z.tx) || re.test(z.v)); if (!x) throw new Error(n.split('$').slice(-2, -1)[0] + ': opção ' + re + ' não existe (' + op.map(z => z.tx).join(' / ').slice(0, 160) + ')'); return x.v; };
  await c6Pb(S, PU, U + 'cboTipoOperacao', { [U + 'cboTipoOperacao$CAMPO']: opVal(U + 'cboTipoOperacao$CAMPO', /^Portabilidade$/i) }); passo('portabilidade');
  await c6Pb(S, PU, U + 'cboGrupoConvenio$CAMPO', { [U + 'cboGrupoConvenio$CAMPO']: opVal(U + 'cboGrupoConvenio$CAMPO', /^INSS$/i) }); passo('INSS');
  { const R = S.rad.get(U + 'rblTpFormalizacao') || []; if (R.length > 1 && S.f.get(U + 'rblTpFormalizacao') !== R[1]) { await c6Pb(S, PU, U + 'rblTpFormalizacao$1', { [U + 'rblTpFormalizacao']: R[1] }); passo('digital'); } }
  await c6Pb(S, PU, U + 'txtCPF$CAMPO', { [U + 'txtCPF$CAMPO']: cpf }); passo('cpf');
  /* janela "Clientes Cadastrados" (iframe UI.PesqHomo) → clica no código do cliente → a página principal recarrega o cliente */
  { const mf = /[^"'<>\s]*UI\.PesqHomo\.aspx\?[^"'<>\s]*/i.exec(c6Dec(S.ult)); if (!mf) { if (!S.f.get(U + 'ucMatricula$txtMatricula$CAMPO')) throw new Error('cliente sem cadastro no C6 (não abriu "Clientes Cadastrados") — cadastro novo tem que ser feito à mão'); }
    else { const S2 = { jar: S.jar, f: new Map(), own: new Map(), rad: new Map(), sel: new Map(), pan: {}, url: S.url }; c6Pagina(S2, await c6Http(S2, new URL(mf[0], S.url).toString()));
      const lk = [...S2.html.matchAll(/__doPostBack\(&#39;([^&]*grvHomo\$ctl\d+\$lnkCodigo)&#39;|__doPostBack\('([^']*grvHomo\$ctl\d+\$lnkCodigo)'/g)].map(x => x[1] || x[2]); if (!lk.length) throw new Error('janela de clientes do C6 sem o código do cliente (' + c6wTxt(S2.html).slice(0, 100) + ')');
      await c6Posta(S2, lk[0]); passo('cliente escolhido');
      await c6Pb(S, U + 'popCliente_updP', 'ctl00_Cph_UcPrp_FIJN1_JnDadosIniciais_UcDIni_popCliente_frameAjuda'); passo('cliente carregado'); } }
  const matr = S.f.get(U + 'ucMatricula$txtMatricula$CAMPO') || ''; if (!matr) throw new Error('o C6 não carregou a matrícula do cliente');
  S.f.set(U + 'txtDataContraCheque$CAMPO', '01/2000'); await c6Pb(S, PU, U + 'btnObterMargem'); passo('obter margem');
  const J = P + 'JnCompraDivida$UcCompra$FIJN1$JnC$';
  await c6Pb(S, PG, J + 'txtBanco$CAMPO', { [J + 'txtBanco$CAMPO']: banco }); passo('banco ' + (S.f.get(J + 'txtBancoNome$CAMPO') || '?'));
  await c6Pb(S, PG, J + 'lbkIncluir', { [J + 'txtNrContrato$CAMPO']: String(o.contrato), [J + 'txtValorParcela$CAMPO']: brl(parc), [J + 'txtValorQuitacaoDivida$CAMPO']: brl(saldo), [J + 'txtQtdeParc$CAMPO']: String(nAb), [J + 'txtDtBaseOperOriginal$CAMPO']: String(o.dataBase || '') }); passo('contrato incluído');
  if (!new RegExp(String(o.contrato)).test(c6wTxt(S.pan[PG.replace(/\$/g, '_')] || S.ult))) throw new Error('o C6 não incluiu o contrato' + (S.alerta ? ' (' + S.alerta + ')' : ''));
  const SP = P + 'JnSimulacao$UcSimulacaoSnt$FIJanela1$FIJanelaPanel1$'; const pzO = (S.sel.get(SP + 'cbxPrazo$CAMPO') || []).find(z => +z.tx === nAb); if (!pzO) throw new Error('prazo ' + nAb + ' não existe na simulação da port');
  await c6Pb(S, PG, SP + 'txtVlrParcela$CAMPO', { [SP + 'cbxPrazo$CAMPO']: pzO.v, [SP + 'txtVlrParcela$CAMPO']: brl(parc) });
  await c6Pb(S, PG, SP + 'UcBtnCalc$btnCalcular'); passo('calcular port');
  const html = () => S.pan['ctl00_Cph_UpdatePanel2'] || S.ult; const portas = c6Linhas(c6Grade(html(), 'JnSimulacao_UcSimulacaoSnt_FIJanela1_FIJanelaPanel1_grdCondicoes'));
  const portOk = portas.filter(t => t.parcela > 0 && !t.erro && t.fam !== 'INVAL'); if (!portOk.length) return { ok: 0, motivo: 'nenhuma tabela de portabilidade enquadrou', portas, passos: S.passos };
  const RP = P + 'JnRefinRenegPortabilidade$UcSimulacaoSntRefinPortabilidade$FIJanela1$FIJanelaPanel1$'; const res = [];
  for (const pt of portOk) { await c6Pb(S, PG, pt.ck, { [pt.ck]: 'on' }); passo('port ' + pt.cod);
    if (!S.f.has(P + 'JnRefinDePort$cboRefinanciarPortab')) { await c6Pb(S, PG, P + 'JnRefinDePort$cboRefinanciarPortab', { [P + 'JnRefinDePort$cboRefinanciarPortab']: 'on' }); passo('refin ligado'); }
    const pz = (S.sel.get(RP + 'cbxPrazo$CAMPO') || []).find(z => +z.tx === (+o.prazoRefin || 108)); await c6Pb(S, PG, RP + 'txtVlrParcela$CAMPO', Object.assign({ [RP + 'txtVlrParcela$CAMPO']: brl(parc) }, pz ? { [RP + 'cbxPrazo$CAMPO']: pz.v } : {}));
    await c6Pb(S, PG, RP + 'UcBtnCalc$btnCalcular'); passo('calcular refin (port ' + pt.cod + ')');
    const refs = c6Linhas(c6Grade(html(), 'JnRefinRenegPortabilidade_UcSimulacaoSntRefinPortabilidade_FIJanela1_FIJanelaPanel1_grdCondicoes'));
    const mesma = refs.filter(r => r.fam === pt.fam); const val = mesma.filter(r => r.cliente > 0 && !r.erro);
    const cP = C6W_COM_PORT[pt.fam] || 0; const out = val.map(r => { const cr = C6W_COM_REFIN[r.fam] || {}; const rs = cr.t != null ? null : Math.round((saldo * (cp => cp)(cr.b || 0) + r.cliente * (cr.l || 0)) ) / 100; return { cod: r.cod, nome: r.nome, taxa: r.taxa, troco: r.cliente, bruto: r.solicitado, comPortRS: Math.round(saldo * cP) / 100, comRefinPct: cr.t != null ? cr.t : (cr.b || 0) + (cr.l || 0), comRefinRS: rs }; });
    res.push({ port: { cod: pt.cod, nome: pt.nome, fam: pt.fam, taxaCET: pt.taxa }, refinMesmaFamilia: out, refinMesmaFamiliaRecusada: mesma.filter(r => !(r.cliente > 0 && !r.erro)).map(r => ({ cod: r.cod, nome: r.nome, erro: r.erro || 'troco zero' })), outrasFamilias: refs.filter(r => r.fam !== pt.fam && r.cliente > 0 && !r.erro).map(r => ({ cod: r.cod, fam: r.fam, taxa: r.taxa, troco: r.cliente })) }); }
  return { ok: 1, gravado: false, aviso: 'NÃO GRAVADO — gravar só com o OK da Stefany', cliente: { cpf: '***' + cpf.slice(-5), matricula: matr }, portas: portas.map(t => ({ cod: t.cod, nome: t.nome, fam: t.fam, taxa: t.taxa, erro: t.erro })), combinacoes: res, passos: S.passos }; }
/* pedido de teste pelo console do D1: INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('c6port_pedido', '{"cpf":"...","banco":"104",...}', 0) → o resultado sai em kv 'c6port_res' */
async function c6PortFila(env) { if (String(env.C6WEB || '1') === '0' || !env.DB || !env.C6_LOGIN || !env.C6_SENHA) return 0; await d1x1438(env);
  const row = await env.DB.prepare("SELECT v FROM kv WHERE k = 'c6port_pedido'").first(); if (!row || !row.v) return 0; await env.DB.prepare("DELETE FROM kv WHERE k = 'c6port_pedido'").run();
  let o = {}; try { o = JSON.parse(row.v); } catch (e) {} const t0 = Date.now(); let r; try { r = await c6PortSim(env, o); } catch (e) { r = { ok: 0, erro: String((e && e.message) || e).slice(0, 400) }; }
  r.quando = new Date(t0).toISOString(); r.seg = Math.round((Date.now() - t0) / 1000); await env.DB.prepare("INSERT OR REPLACE INTO kv (k, v, exp) VALUES ('c6port_res', ?1, 0)").bind(JSON.stringify(r).slice(0, 60000)).run();
  try { await log(env, 'f2', 'C6 WEB: simulação de portabilidade ' + (r.ok ? 'ok' : 'falhou: ' + String(r.erro || r.motivo || '').slice(0, 100))); } catch (e) {} return 1; }
