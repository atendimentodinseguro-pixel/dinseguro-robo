/* Dinseguro — C6 APROVADOR · Versão: 1.1
   Aprova sozinho o que cai em ANALISE CORBAN no Autorizador do C6. Roda só no Chrome do usuário aprovador do C6 (o usuário que digita não pode aprovar: "O usuário não pode atuar nesta fase da proposta").

   O que a Stefany decidiu em 28/12/2026:
   - 21:00 "lá fica o C6 aprovador… você pode já ir lá e aprovar automático na análise Corban… sempre que aparecer pessoal na análise Corban, você mesmo já aprovar";
   - 21:13 "até 30 mil você pode aprovar no novo também" e os outros sem limite;
   - 21:17 "agora que você já entendeu a mecânica, vamos padronizar isso aí para ser feito automático".
   E em 29/12/2026 (versão 1.1):
   - 08:46 "não existe esse negócio de conta para trocar, não. É só aprovar nessa fase de análise Corban… Se for a parte de conta, o banco mesmo vai pedir depois";
   - 11:08, com a proposta de uma cliente parada 40 min por "falta documento de identificação, termo do INSS": "é apenas ir lá e aprovar";
   - 11:07 "você não vai dominar muito a tela, tem que deixar um espaço menor e a gente colocar tipo uma abinha que a gente consegue descer para baixo".

   Como trabalha: a cada 3 min lê a esteira inteira (Aprovação / Consulta) sem mexer na tela que está aberta. Achou ANALISE CORBAN → abre a proposta numa moldura escondida, confere e clica em Aprova.
   - Portabilidade e refinanciamento: qualquer valor. Empréstimo novo: até R$ 30 mil. Outro tipo (cartão, saque) não aprova.
   - Confere antes só o que evita aprovar a proposta errada: é a mesma proposta, o mesmo nome e o mesmo valor da lista.
   - Documento desmarcado na tela e conta para trocar NÃO seguram mais (1.1): aprova do mesmo jeito. O documento que não estava marcado fica escrito no diário.
   - Empréstimo novo e refin comum pagam 1 min depois do Aprova: antes, pergunta à nuvem se tem recado de golpe (ou de contrato que o cliente não reconhece) nessa proposta. É a única coisa da conversa que segura. Nuvem sem resposta → aprova.
   - Não deu para aprovar → sai pelo Voltar (solta a proposta no banco), guarda o motivo e conta para a nuvem, que avisa a Stefany.
   ⛔ Nunca clica em Reprova, Pendente, Cancelar nem Gravar. Nunca digita nada na proposta.
   - Com alguém usando a aba (teclado ou mouse nos últimos 3 min), espera. Com uma proposta aberta na tela, espera.
   - No canto da tela fica só uma abinha com os números do dia (✅ aprovadas, ⏸️ paradas). Clicar nela abre o quadro; clicar de novo desce. Ele lembra como ficou. O botão Pausar está dentro.
   Teste: testes/teste_c6_aprovador.cjs (regras) e testes/teste_c6_aprovador_navegador.cjs (navegador de verdade contra um C6 de mentira). */
function iniciaC6Aprovador(amb) {
  'use strict';
  const VERSAO = '1.1', MIN = 60000;
  const LISTA = '/WebAutorizador/MenuWeb/Esteira/AprovacaoConsulta/UI.AprovacaoConsultaAnd.aspx';
  const GR = '#ctl00_Cph_AprCons_grdConsulta', CP = '#ctl00_Cph_AprCons_txtPesquisa_CAMPO', SL = '#ctl00_Cph_AprCons_cbxPesquisaPor_CAMPO', PX = '#ctl00_Cph_AprCons_lkbProximo';
  const lim = s => String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  const sa = s => lim(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();
  const num = s => { let t = String(s == null ? '' : s).replace(/[^\d,.-]/g, ''); if (/,/.test(t)) t = t.replace(/\./g, '').replace(',', '.'); else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, ''); const v = parseFloat(t); return isFinite(v) ? v : 0; };
  const cc = v => Math.round((+v || 0) * 100);
  const brl = v => { const [a, b] = (cc(v) / 100).toFixed(2).split('.'); return a.replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ',' + b; };

  /* ---------- 1. REGRAS (sem tela, sem rede: é o que o teste confere) ---------- */
  const ehCorban = l => /^ANALISE CORBAN$/.test(sa(l && l.ativ));
  /* tipo pela modalidade da lista e pelo produto da tela; os dois têm de dizer a mesma coisa */
  const tipoDe = (mod, prod) => { const m = sa(mod), p = sa(prod); if (!p || /CART|SAQUE|FGTS|\bRMC\b|\bRCC\b/.test(p)) return '';
    const ref = /\bREF(IN\w*)?\b/.test(p), port = /\bPORT(AB\w*)?\b/.test(p), pos = /\bPOS\b/.test(p);
    if (ref && port) return /^REFIN/.test(m) ? (pos ? 'refin' : 'refport') : '';
    if (port) return /^PORTAB/.test(m) ? 'port' : '';
    if (ref) return /^REFIN/.test(m) ? 'refin' : '';
    return /^NOV[AO]$/.test(m) ? 'novo' : ''; };
  const NOMES = { novo: 'empréstimo novo', refin: 'refinanciamento', refport: 'refin da portabilidade', port: 'portabilidade' };
  const paga = tp => tp === 'novo' || tp === 'refin';   /* o dinheiro sai logo depois do Aprova */
  const GOLPE = 'tem recado de golpe ou de contrato que o cliente não reconhece';
  const mesmoNome = (a, b) => { const x = sa(a).replace(/[^A-Z ]/g, ''), y = sa(b).replace(/[^A-Z ]/g, ''); if (x.length < 5 || y.length < 5) return false; return x === y || (Math.min(x.length, y.length) >= 12 && (x.startsWith(y) || y.startsWith(x))); };   /* a lista corta nome comprido */
  const DOCS = [['CCB', /^CCB\b/], ['documento de identificação', /^DOC\.? ?IDENTIFICACAO/], ['selfie', /^SELFIE/], ['termo do INSS', /^TERMO/]];
  /* cada documento obrigatório tem de existir na tela e estar marcado em todas as listas em que aparece; o termo só é cobrado quando a tela mostra a linha dele */
  const faltaDoc = docs => { const F = []; for (const [nm, re] of DOCS) { const L = (docs || []).filter(d => re.test(sa(d.n))); if (!L.length ? nm !== 'termo do INSS' : L.some(d => !d.on)) F.push(nm); } return F; };
  /* só com a linha da lista: precisa abrir? */
  const pre = (l, cfg) => { if (!ehCorban(l)) return { r: 'nao' }; if (!/^\d{9,10}$/.test(l.num)) return { r: 'segura', c: 'erro', m: 'não li o número da proposta' };
    if (/^NOV[AO]$/.test(sa(l.mod)) && cc(l.val) > cc(cfg.novoMax)) return { r: 'segura', c: 'valor', m: 'empréstimo novo de R$ ' + brl(l.val) + ', acima de R$ ' + brl(cfg.novoMax) }; return { r: 'abre' }; };
  /* linha da lista + tela aberta → 'aprova' · 'nuvem' (falta perguntar se tem recado de golpe) · 'segura' */
  const decide = (l, t, cfg) => {
    if (!t || !/ANALISE CORBAN/.test(sa(t.titulo))) return { r: 'segura', c: 'erro', m: 'a tela que abriu não é a da análise Corban' };
    if (!new RegExp('^' + l.num + '\\d{3}$').test(t.num)) return { r: 'segura', c: 'erro', m: 'a tela abriu outra proposta' };
    if (!mesmoNome(l.nome, t.nome)) return { r: 'segura', c: 'nome', m: 'o nome da tela não é o da lista' };
    const tp = tipoDe(l.mod, t.prod); if (!tp) return { r: 'segura', c: 'tipo', m: 'não é empréstimo novo, portabilidade nem refinanciamento (' + (lim(t.prod) || 'produto em branco').slice(0, 40) + ')' };
    if (!(t.sol > 0) || cc(t.sol) !== cc(l.val)) return { r: 'segura', c: 'erro', tp, m: 'o valor da tela (R$ ' + brl(t.sol) + ') não é o da lista (R$ ' + brl(l.val) + ')' };
    if (tp === 'novo' && Math.max(cc(t.sol), cc(t.lib)) > cc(cfg.novoMax)) return { r: 'segura', c: 'valor', tp, m: 'empréstimo novo de R$ ' + brl(Math.max(t.sol, t.lib)) + ', acima de R$ ' + brl(cfg.novoMax) };
    if (!t.temAprova) return { r: 'segura', c: 'erro', tp, m: 'o botão Aprova não apareceu' };
    return { r: paga(tp) ? 'nuvem' : 'aprova', tp, m: NOMES[tp], sem: faltaDoc(t.docs).join(', ') }; };   /* 1.1: documento desmarcado não segura, só fica anotado */
  /* a mesma proposta que já segurou: volta a olhar quando a atividade mudou de hora no banco ou passou o prazo do motivo */
  const ESPERA = { valor: 1e9, nome: 360, tipo: 360, uso: 10, erro: 10, golpe: 0, doc: 0, conta: 0, nuvem: 0 };   /* minutos · golpe é perguntado em toda volta · doc, conta e nuvem eram motivos da 1.0: quem ficou preso neles volta na hora */
  const jaSegurou = (S, l, ag) => { if (!S || S.k !== l.dt + ' ' + l.hr) return false; if (S.c === 'erro' && (+S.n || 0) >= 3) return ag - (+S.t || 0) < 60 * MIN; return ag - (+S.t || 0) < (ESPERA[S.c] === undefined ? 60 : ESPERA[S.c]) * MIN; };
  /* a lista está inteira ou alguém deixou um filtro ligado? */
  const completa = (L, ref) => { const s = new Set(L.map(l => sa(l.sit).slice(0, 3))); return s.has('AND') && s.has('PEN') && !(ref > 60 && L.length < ref * 0.5); };

  /* ---------- 2. LEITURA DAS TELAS ---------- */
  const linhas = d => { const g = d && d.querySelector(GR); if (!g) return null; const rs = [...g.rows], H = rs[0] ? [...rs[0].cells].map(c => sa(c.textContent)) : [], ix = re => H.findIndex(h => re.test(h));
    const I = { num: ix(/^PROPOSTA$/), nome: ix(/^CLIENTE$/), mod: ix(/^MODALIDADE$/), sit: ix(/^SITUA/), ativ: ix(/^ATIVIDADE$/), form: ix(/^STATUS FORM/), dt: ix(/^DATA ATIV/), hr: ix(/^HORA ATIV/), val: ix(/^VALOR SOLIC/) };
    if (['num', 'nome', 'mod', 'sit', 'ativ', 'val'].some(k => I[k] < 0)) return null;
    return rs.slice(1).map(tr => { const c = [...tr.cells].map(x => lim(x.textContent)), o = { tr }; for (const k in I) o[k] = I[k] >= 0 ? (c[I[k]] || '') : ''; o.num = o.num.replace(/\D/g, ''); o.val = num(o.val); return o; }).filter(o => o.num.length >= 8); };
  const temLogin = d => { try { return !!d.querySelector('input[type=password]'); } catch (e) { return false; } };
  const vis = e => { try { return !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length)); } catch (x) { return false; } };
  /* botão do Autorizador (DIV …_dvBtn) pelo texto exato; mais de um ou nenhum → null */
  const botao = (d, texto) => { const L = [...d.querySelectorAll('[id$="_dvBtn"]')].filter(e => sa(e.textContent) === sa(texto) && vis(e)); return L.length === 1 ? L[0] : null; };
  const tela = d => { const v = fim => { const e = d.querySelector('[id$="' + fim + '"]'); return e ? lim(e.value) : ''; };
    const docs = [...d.querySelectorAll('input[type=checkbox][id*="cblCheckList"]')].map(c => { const lb = [...d.querySelectorAll('label')].find(x => x.htmlFor === c.id); const tr = c.closest('td') || c.closest('tr') || c.parentElement; return { n: lim((lb && lb.textContent) || (tr && tr.textContent)), on: !!c.checked }; });
    return { titulo: lim((d.querySelector('#ctl00_Cph_lblTitulo') || {}).textContent), num: v('UcDPTopo_txtCodigoCliente_CAMPO').replace(/\D/g, ''), nome: v('Pessoais_txtNome_CAMPO'), prod: v('UcDdFinCons_txtProduto_CAMPO'), tab: v('UcDdFinCons_txtConvenio_CAMPO'), sol: num(v('UcDdFinCons_txtVlrSolicitado_CAMPO')), lib: num(v('UcDdFinCons_txtVlrLiberado_CAMPO')), docs, temAprova: !!botaoAprova(d) }; };
  const botaoAprova = d => { const L = [...d.querySelectorAll('[id$="BBApr_dvBtn"]')].filter(e => sa(e.textContent) === 'APROVA'); return L.length === 1 ? L[0] : null; };

  if (amb && amb.so === 'regras') return { VERSAO, num, brl, ehCorban, tipoDe, mesmoNome, faltaDoc, pre, decide, jaSegurou, completa, linhas, tela, botao, botaoAprova, paga };

  /* ---------- 3. O QUE VEM DE FORA (página, relógio, memória, nuvem) ---------- */
  const { win, get, set } = amb, doc0 = win.document, esp = amb.esp, agora = () => Date.now();
  const cfg = () => Object.assign({ novoMax: 30000, cada: 3 }, get('cfg', null) || {});
  const anota = m => { const L = get('diario', []) || []; L.push({ t: agora(), m: String(m).slice(0, 240) }); set('diario', L.slice(-200)); try { win.console.log('[Aprovador C6] ' + m); } catch (e) {} };
  const esta = { fase: 'ligando', t: agora(), lidas: 0, corban: 0 };
  const urlLista = () => win.location.origin + LISTA + win.location.search;
  const mexeu = () => Math.max(+amb.mexeu() || 0, 0);
  const nuvem = async q => { try { return await amb.nuvem(q); } catch (e) { return null; } };

  /* lê as páginas da esteira por baixo (sem trocar a tela). A página em que a lista está fica guardada na sessão do C6: por isso só lê com a aba parada, e no fim volta para a 1ª */
  const pede = async corpo => { const o = { credentials: 'include', cache: 'no-store' }; if (corpo) Object.assign(o, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: corpo }); const c = new AbortController(), id = setTimeout(() => c.abort(), 40000); try { const r = await win.fetch(urlLista(), Object.assign(o, { signal: c.signal })); if (!r.ok) throw new Error('o C6 respondeu ' + r.status); return new DOMParser().parseFromString(await r.text(), 'text/html'); } finally { clearTimeout(id); } };
  const corpo = (d, alvo, troca) => { const f = d.querySelector('form'), P = new URLSearchParams(); for (const e of f.querySelectorAll('input,select,textarea')) { const t = String(e.type || '').toLowerCase(); if (!e.name || e.disabled || /^(submit|button|image|reset|file)$/.test(t) || ((t === 'checkbox' || t === 'radio') && !e.checked) || /^__EVENT(TARGET|ARGUMENT)$/.test(e.name)) continue; P.append(e.name, troca && e.id in troca ? troca[e.id] : e.value); } P.append('__EVENTTARGET', alvo); P.append('__EVENTARGUMENT', ''); return P.toString(); };
  const leEsteira = async () => { let d = await pede(); if (temLogin(d)) return { r: 'login' }; if (!linhas(d)) return { r: 'erro', m: 'a lista da esteira não abriu' };
    const c = d.querySelector(CP), s = d.querySelector(SL); if ((c && lim(c.value)) || (s && s.value !== 'Nr. Proposta')) { const T = {}; if (c) T[c.id] = ''; if (s) T[s.id] = 'Nr. Proposta'; d = await pede(corpo(d, 'ctl00$Cph$AprCons$btnPesquisar', T)); if (temLogin(d)) return { r: 'login' }; if (!linhas(d)) return { r: 'erro', m: 'a lista da esteira não voltou depois de limpar a busca' }; }
    const L = [], ja = new Set(), pags = new Set(); for (let p = 1; ; p++) { const R = linhas(d); if (!R) return { r: temLogin(d) ? 'login' : 'erro', m: 'a página ' + p + ' da esteira não abriu' }; const k = R.map(x => x.num).join(); if (pags.has(k) && R.length) return { r: 'mexido', m: 'a lista mudou de página no meio da leitura' }; pags.add(k); for (const x of R) { delete x.tr; if (!ja.has(x.num)) { ja.add(x.num); L.push(x); } }
      const px = d.querySelector(PX); if (!px || !px.getAttribute('href') || p >= 40) break; d = await pede(corpo(d, 'ctl00$Cph$AprCons$lkbProximo')); }
    try { await pede(); } catch (e) {} return { r: 'ok', L }; };

  /* moldura escondida: abre a lista, acha a proposta, abre a atividade, confere e aprova. Sem janela de aviso (sandbox sem allow-modals) */
  const moldura = () => { const S = { f: null, n: 0, av: [], aberta: 0 }, dd = () => { try { return S.f.contentDocument; } catch (e) { return null; } }, cam = () => { try { return String(dd().location.pathname); } catch (e) { return ''; } };
    const ate = async (fn, ms) => { const fim = agora() + ms; for (;;) { try { const v = fn(); if (v) return v; } catch (e) {} if (agora() >= fim) return null; await esp(250); } };
    const pronto = () => { const d = dd(); return !!d && d.readyState === 'complete' && cam() !== 'blank'; };
    const quieto = () => { try { return pronto() && !S.f.contentWindow.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack(); } catch (e) { return pronto(); } };
    const ouve = () => { try { const w = S.f.contentWindow; if (w.__c6ap) return; w.__c6ap = 1; const g = m => { S.av.push(lim(m)); }; w.alert = g; w.confirm = m => { g('pergunta: ' + m); return false; }; if (typeof w.FIAlert === 'function') w.FIAlert = g; } catch (e) {} };
    const avisos = () => { const out = S.av.slice(); try { for (const s of [...dd().scripts]) for (const m of String(s.textContent || '').matchAll(/FIAlert\("((?:[^"\\]|\\.)*)"\)/g)) { let t = m[1]; try { t = JSON.parse('"' + t + '"'); } catch (e) {} out.push(lim(t)); } } catch (e) {} return out.filter(Boolean); };
    const carrega = async (acao, ms) => { const n = S.n; S.av = []; acao(); const ok = await ate(() => S.n > n && pronto(), ms); if (ok) { ouve(); await esp(300); } return !!ok; };
    const abre = async () => { fecha(); S.n = 0; const f = S.f = doc0.createElement('iframe'); f.id = f.name = 'dins_c6ap'; f.setAttribute('sandbox', 'allow-same-origin allow-scripts allow-forms'); f.style.cssText = 'position:fixed;left:-4000px;top:0;width:1300px;height:900px;border:0'; f.addEventListener('load', () => { S.n++; }); f.src = urlLista(); doc0.body.appendChild(f); const ok = await ate(() => S.n > 0 && pronto() && (dd().querySelector(CP) || temLogin(dd())), 45000); if (ok) ouve(); return ok ? (temLogin(dd()) ? 'login' : 'ok') : ''; };
    const busca = async (n, fim) => { const s = dd().querySelector(SL); if (s && s.value !== 'Nr. Proposta') { s.value = 'Nr. Proposta'; s.dispatchEvent(new win.Event('change', { bubbles: true })); await esp(600); if (!(await ate(() => quieto() && dd().querySelector(CP), 20000))) return null; ouve(); }
      const c = dd().querySelector(CP), b = botao(dd(), 'Pesquisar'); if (!c || !b) return null; c.value = n; b.click(); await esp(500); return await ate(() => { if (!quieto()) return null; const L = linhas(dd()); return L ? fim(L) : null; }, 30000); };
    const acha = n => busca(n, L => L.length === 1 && L[0].num === n ? L[0] : null);
    const limpa = async () => { try { if (/AprovacaoConsulta/i.test(cam())) await busca('', L => L.length !== 1 ? L : null); } catch (e) {} };
    const volta = async () => { if (!S.aberta) return true; const b = botao(dd(), 'Voltar'); if (b) await carrega(() => b.click(), 60000); if (/UI\.AprovacaoConsulta/i.test(cam())) { S.aberta = 0; return true; } return false; };
    const fecha = () => { try { if (S.f) S.f.remove(); } catch (e) {} S.f = null; };
    return { S, dd, cam, ate, quieto, carrega, abre, acha, limpa, volta, fecha, avisos }; };

  /* o C6 diz quem está com a proposta aberta: "O registro está sendo utilizado…" */
  const emUso = av => av.some(m => /sendo utilizad|em uso por|bloquead[ao] (?:por|pelo)/i.test(m));
  const trata = async l => { const M = moldura(), C = cfg(); let R = null; const fim = async r => { let fora = true; try { fora = await M.volta(); if (fora) await M.limpa(); } catch (e) { fora = false; } M.fecha(); if (!fora) r.m += ' · não consegui sair pelo Voltar: o C6 pode segurar a proposta por uns 20 min'; return r; };
    try {
      const a = await M.abre(); if (a === 'login') return await fim({ r: 'login', m: 'a sessão do C6 caiu' }); if (!a) return await fim({ r: 'segura', c: 'erro', m: 'a esteira não abriu' });
      const L = await M.acha(l.num); if (!L) return await fim({ r: 'segura', c: 'erro', m: 'a proposta não apareceu na busca' });
      if (!ehCorban(L)) return await fim({ r: 'ja', m: 'já saiu da análise Corban: ' + [L.sit, L.ativ].filter(Boolean).join(' · ') });
      const lk = [...L.tr.querySelectorAll('a')].find(x => /^ANALISE CORBAN$/.test(sa(x.textContent))); if (!lk) return await fim({ r: 'segura', c: 'erro', m: 'não achei o link da atividade' });
      const abriu = await M.carrega(() => lk.click(), 90000); if (!abriu || !/CNANMT/i.test(M.cam())) { const av = M.avisos(); if (emUso(av)) return await fim({ r: 'segura', c: 'uso', m: 'o C6 diz que a proposta está aberta em outro lugar' }); return await fim({ r: 'segura', c: 'erro', m: 'a tela da análise Corban não abriu' + (av.length ? ' (aviso do C6: ' + av.slice(-1)[0].slice(0, 120) + ')' : '') }); }
      M.S.aberta = 1; const t = (await M.ate(() => { if (!M.quieto()) return null; const x = tela(M.dd()); return x.num && x.prod && x.docs.length ? x : null; }, 30000)) || tela(M.dd()); R = decide(l, t, C);
      if (R.r === 'nuvem') { const v = await nuvem({ n: l.num, t: R.tp }); R = v && v.r && v.r !== 'ok' ? { r: 'segura', c: 'golpe', tp: R.tp, m: GOLPE } : { r: 'aprova', tp: R.tp, m: R.m, sem: R.sem }; }
      if (R.r !== 'aprova') return await fim(R);
      if (+get('ensaio', 0)) return await fim({ r: 'ensaio', tp: R.tp, m: 'ENSAIO: aprovaria ' + R.m + ' de R$ ' + brl(t.sol) + ' — não cliquei em Aprova' });
      if (+get('off', 0)) return await fim({ r: 'segura', c: 'erro', m: 'fui pausado antes de aprovar' });
      const b = botaoAprova(M.dd()); if (!b) return await fim({ r: 'segura', c: 'erro', tp: R.tp, m: 'o botão Aprova sumiu' });
      const foi = await M.carrega(() => b.click(), 90000); if (/UI\.AprovacaoConsulta/i.test(M.cam())) M.S.aberta = 0; const av = M.avisos();
      if (!foi || M.S.aberta) return await fim({ r: 'segura', c: 'erro', tp: R.tp, m: 'cliquei em Aprova e a tela não voltou para a lista' + (av.length ? ' (aviso do C6: ' + av.slice(-1)[0].slice(0, 120) + ')' : '') });
      let D = null; for (let i = 0; i < 3; i++) { const N = await M.acha(l.num); D = N || D; if (N && !ehCorban(N)) break; await esp(4000); }
      if (!D) return await fim({ r: 'duvida', tp: R.tp, sem: R.sem, m: 'cliquei em Aprova e não achei a proposta para conferir' });
      if (ehCorban(D)) return await fim({ r: 'segura', c: 'erro', tp: R.tp, m: 'cliquei em Aprova e o C6 continua mostrando análise Corban' + (av.length ? ' (aviso do C6: ' + av.slice(-1)[0].slice(0, 120) + ')' : '') });
      return await fim({ r: 'aprovou', tp: R.tp, sem: R.sem, dep: [D.sit, D.ativ].filter(Boolean).join(' · '), m: R.m });
    } catch (e) { return await fim({ r: 'segura', c: 'erro', m: 'falhou: ' + String((e && e.message) || e).slice(0, 120) }); } };

  /* filtro esquecido na lista (só pendentes, uma atividade…) → volta para o normal: as 5 situações marcadas */
  const tiraFiltro = async () => { const M = moldura(); try { if ((await M.abre()) !== 'ok') return false; const b = botao(M.dd(), 'Filtro'); if (!b || !(await M.carrega(() => b.click(), 45000)) || !/Opcoes/i.test(M.cam())) return false; const C = [...M.dd().querySelectorAll('input[type=checkbox][id*="chkSit_chkSituacao_"]')]; if (C.length < 4) return false; for (const x of C) if (!x.checked) x.click(); const ok = botao(M.dd(), 'Confirmar'); if (!ok) return false; await M.carrega(() => ok.click(), 45000); return /UI\.AprovacaoConsulta/i.test(M.cam()); } catch (e) { return false; } finally { M.fecha(); } };

  /* ---------- 4. A VOLTA ---------- */
  const muda = (fase, m) => { esta.fase = fase; esta.m = m || ''; esta.t = agora(); quadro(); return fase; };
  const naLista = () => /\/UI\.AprovacaoConsultaAnd\.aspx$/i.test(win.location.pathname), noInicio = () => /^\/WebAutorizador\/?$/i.test(win.location.pathname);
  const seguras = () => get('seg', {}) || {};
  const segura = (l, R) => { const S = seguras(), v = S[l.num], k = l.dt + ' ' + l.hr, novo = !v || v.k !== k || v.c !== R.c; S[l.num] = { k, c: R.c, m: R.m, tp: R.tp || '', nome: l.nome, val: l.val, t: agora(), t0: novo ? agora() : v.t0, n: v && v.k === k && v.c === R.c ? (+v.n || 0) + 1 : 1 }; for (const x in S) if (agora() - (+S[x].t || 0) > 20 * 864e5) delete S[x]; set('seg', S); if (novo) { anota('⏸️ não aprovei a ' + l.num + ' (' + l.nome + '): ' + R.m); if (R.c !== 'golpe') nuvem({ n: l.num, s: R.c }); } };
  const solta = n => { const S = seguras(); if (S[n]) { delete S[n]; set('seg', S); } };
  const volta = async () => {
    if (+get('off', 0)) return muda('pausado', 'pausado por você');
    if (agora() - mexeu() < 3 * MIN) return muda('gente', 'alguém está usando esta aba: volto 3 min depois de parar');
    if (!naLista() && !noInicio()) { if (agora() - mexeu() > 15 * MIN && agora() - (+esta.saiu || 0) > 15 * MIN && /CNANMT|UI\.CN\.Opcoes/i.test(win.location.pathname)) { const b = botao(doc0, 'Voltar'); if (b) { esta.saiu = agora(); anota('↩️ a tela ficou aberta e parada mais de 15 min: cliquei em Voltar'); b.click(); return muda('voltando', 'saindo da tela parada'); } } return muda('tela', 'tem outra tela do C6 aberta aqui: clique em Voltar para eu continuar'); }
    muda('lendo', 'lendo a esteira'); let E = await leEsteira(); if (E.r === 'login') { muda('login', 'o C6 pediu para entrar de novo'); amb.login(); return 'login'; }
    if (E.r !== 'ok') return muda('erro', E.m);
    const ref = +get('ref', 0) || 0; if (!completa(E.L, ref) && agora() - (+get('filtro_t', 0) || 0) > 60 * MIN) { set('filtro_t', agora()); const ok = await tiraFiltro(); anota('🔎 a lista estava com filtro (' + E.L.length + ' propostas) → ' + (ok ? 'marquei as 5 situações de novo' : 'não consegui tirar o filtro')); E = await leEsteira(); if (E.r !== 'ok') return muda('erro', E.m || 'a lista não voltou'); }
    set('ref', E.L.length); const A = E.L.filter(ehCorban); Object.assign(esta, { lidas: E.L.length, corban: A.length, leu: agora() }); nuvem({ b: 1, v: VERSAO, p: A.length });
    const S0 = seguras(); for (const n in S0) if (!A.some(l => l.num === n) && E.L.some(l => l.num === n)) solta(n);   /* saiu da análise Corban (aprovada à mão, cancelada) */
    let fez = 0; for (const l of A) { const C = cfg(), S = seguras()[l.num]; if (jaSegurou(S, l, agora())) continue; const P = pre(l, C); if (P.r === 'segura') { segura(l, P); continue; }
      if (S && S.k === l.dt + ' ' + l.hr && S.c === 'golpe') { const v = await nuvem({ n: l.num, t: S.tp }); if (!v || v.r !== 'ok') { segura(l, { c: 'golpe', tp: S.tp, m: GOLPE }); continue; } }   /* pergunta de novo sem abrir a proposta; sem resposta, continua segurando esta */
      if (+get('off', 0) || agora() - mexeu() < MIN) break; muda('abrindo', 'conferindo a ' + l.num); const R = await trata(l);
      if (R.r === 'login') { muda('login', R.m); amb.login(); return 'login'; }
      if (R.r === 'aprovou' || R.r === 'duvida') { const F = get('feitos', []) || []; F.push({ n: l.num, nome: l.nome, tp: R.tp, val: l.val, t: agora(), dep: R.dep || '', dv: R.r === 'duvida' ? 1 : 0 }); set('feitos', F.slice(-400)); solta(l.num); anota((R.r === 'aprovou' ? '✅ aprovei a ' : '❔ ' + R.m + ': ') + l.num + ' (' + l.nome + '), ' + (NOMES[R.tp] || '') + ' de R$ ' + brl(l.val) + (R.dep ? ' → ' + R.dep : '') + (R.sem ? ' · na tela não estava marcado: ' + R.sem : '')); fez++; }
      else if (R.r === 'ja') solta(l.num); else if (R.r === 'ensaio') { anota('🧪 ' + R.m + ' (' + l.num + ')'); segura(l, { c: 'ensaio', tp: R.tp, m: R.m }); } else segura(l, R); await esp(1500); }
    return muda('ok', fez ? 'aprovei ' + fez + ' agora' : ''); };

  /* ---------- 5. O QUADRO NO CANTO ---------- */
  const hm = t => t ? new Date(t).toTimeString().slice(0, 5) : '--:--', hoje = t => new Date(t).toDateString() === new Date().toDateString();
  /* 1.1: fica só a abinha no canto (uma linha); clicar abre o quadro para cima, clicar de novo desce. 'quadro' = 1 aberto · 0 fechado (nasce fechado) */
  const quadro = () => { try { if (!doc0.body) return; let q = doc0.getElementById('dins_c6ap_q'); if (!q) { q = doc0.createElement('div'); q.id = 'dins_c6ap_q'; doc0.body.appendChild(q); }
      const ab = !!+get('quadro', 0), off = !!+get('off', 0), F = (get('feitos', []) || []).filter(x => hoje(x.t)), S = Object.entries(seguras()), rol = (q.querySelector('[data-c6ap="corpo"]') || {}).scrollTop || 0;
      q.style.cssText = 'position:fixed;left:0;bottom:0;z-index:2147483000;background:#fff;border:1px solid ' + (S.length || off ? '#b00020' : '#f5c400') + ';border-left:0;border-bottom:0;border-radius:0 6px 0 0;font:11px/1.35 Arial,sans-serif;color:#222;box-sizing:border-box;max-width:' + (ab ? '240px' : '170px') + ';box-shadow:0 0 5px rgba(0,0,0,.18)'; q.textContent = '';
      const poe = (pai, tag, tx, st) => { const e = doc0.createElement(tag); e.textContent = tx; if (st) e.style.cssText = st; pai.appendChild(e); return e; };
      const aba = poe(q, 'div', '🤖 C6 ' + (off ? 'PAUSADO' : '✅' + F.length + (S.length ? ' ⏸️' + S.length : '')) + (ab ? ' ▼' : ' ▲'), 'cursor:pointer;padding:3px 8px;font-weight:bold;white-space:nowrap;user-select:none'); aba.setAttribute('data-c6ap', 'aba'); aba.title = ab ? 'Descer o quadro do aprovador' : 'Abrir o quadro do aprovador'; aba.onclick = ev => { ev.stopPropagation(); set('quadro', ab ? 0 : 1); quadro(); };
      if (!ab) return;
      const c = poe(q, 'div', '', 'max-height:150px;overflow-y:auto;padding:0 8px 6px;border-top:1px solid #eee'); c.setAttribute('data-c6ap', 'corpo');
      poe(c, 'div', 'Aprovador do C6 ' + (off ? '· pausado' : '· ligado') + ' · leitura ' + hm(esta.leu) + ' · hoje aprovei ' + F.length, 'margin-top:4px'); if (esta.m) poe(c, 'div', esta.m, 'color:#555');
      for (const [n, v] of S.slice(-6)) poe(c, 'div', '⏸️ ' + n + ' ' + String(v.nome || '').split(' ').slice(0, 2).join(' ') + ': ' + v.m, 'color:#b00020'); for (const x of F.slice(-6).reverse()) poe(c, 'div', '✅ ' + hm(x.t) + ' ' + x.n + ' ' + x.nome.split(' ').slice(0, 2).join(' ') + ' · R$ ' + brl(x.val));
      const b = poe(c, 'button', off ? 'Ligar' : 'Pausar', 'margin-top:5px;font:11px Arial;padding:2px 8px;cursor:pointer'); b.type = 'button'; b.onclick = ev => { ev.stopPropagation(); set('off', off ? 0 : 1); anota(off ? '▶️ ligado de novo' : '⏹️ pausado no botão'); muda(off ? 'ligando' : 'pausado', off ? 'volto a ler em até 3 min' : 'pausado por você'); }; c.scrollTop = rol; } catch (e) {} };

  const W = amb.pagina || win; try { W.dinsAprovador = { estado: () => ({ versao: VERSAO, fase: esta.fase, m: esta.m || '', leu: hm(esta.leu), lidas: esta.lidas, corban: esta.corban, off: +get('off', 0), ensaio: +get('ensaio', 0), quadro: +get('quadro', 0), hoje: (get('feitos', []) || []).filter(x => hoje(x.t)).map(x => hm(x.t) + ' ' + x.n + ' R$ ' + brl(x.val) + ' → ' + x.dep), seguras: Object.entries(seguras()).map(([n, v]) => n + ' ' + v.c + ': ' + v.m), diario: (get('diario', []) || []).slice(-12).map(x => hm(x.t) + ' ' + x.m) }), pausa: () => { set('off', 1); quadro(); return 'pausado'; }, liga: () => { set('off', 0); quadro(); return 'ligado'; } }; } catch (e) {}
  const laco = async () => { quadro(); await esp(amb.ini === undefined ? 8000 : amb.ini); for (;;) { try { await volta(); } catch (e) { muda('erro', 'falhou: ' + String((e && e.message) || e).slice(0, 100)); } if (amb.para && amb.para()) return; await esp(esta.fase === 'gente' || esta.fase === 'tela' ? MIN : Math.max(1, cfg().cada) * MIN); } };
  return { VERSAO, volta, laco, esta, leEsteira, trata, tiraFiltro };
}
