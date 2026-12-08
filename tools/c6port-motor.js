/* C6 PORTABILIDADE PELO ROBÔ — motor de navegador (Stefany 07/12/2026 22:03: "faz a programação para digitação pelo robô").
   Roda na aba do Autorizador Web logada (mesma sessão do Chrome; a nuvem é bloqueada pelo C6).
   Faz os postbacks do ASP.NET como o próprio navegador faria: o formulário vem do DOM (FormData), o alvo do postback vem do
   onchange/onclick/href do próprio campo, e a resposta (delta) é aplicada no documento. NÃO GRAVA NADA. */
(function () {
  const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const M = W.dinsC6M = {};
  const PAG = '/WebAutorizador/MenuWeb/Cadastro/Proposta/UI.PropostaSintetizada.aspx';
  const txt = h => String(h || '').replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
  const num = s => { const v = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(v) ? 0 : v; };
  const brl = v => (+v || 0).toFixed(2).replace('.', ',');
  M.fis = () => new URLSearchParams(location.search).get('FISession') || '';
  function delta(t) { const out = []; let i = 0; t = String(t || ''); while (i < t.length) { const a = t.indexOf('|', i); if (a < 0) break; const len = +t.slice(i, a); if (isNaN(len)) break; const b = t.indexOf('|', a + 1); const c = t.indexOf('|', b + 1); if (b < 0 || c < 0) break; out.push({ tipo: t.slice(a + 1, b), id: t.slice(b + 1, c), c: t.substr(c + 1, len) }); i = c + 1 + len + 1; } return out; }
  function paineis(t) { const m = /PageRequestManager\._initialize\('[^']*',\s*'[^']*',\s*\[([^\]]*)\]/.exec(t); return m ? [...m[1].matchAll(/'([^']*)'/g)].map(x => x[1]).filter(Boolean).map(x => x.replace(/^[tf]/, '')) : []; }
  async function abre(url) { const r = await fetch(url, { credentials: 'include' }); const t = await r.text(); if (/\/Login\//i.test(r.url)) throw new Error('o C6 está deslogado (clique em Entrar no Autorizador)'); const d = new DOMParser().parseFromString(t, 'text/html'); const f = d.querySelector('form'); return { d, f, t, url: r.url, acao: new URL(f.getAttribute('action'), r.url).toString(), pan: paineis(t), ult: '', passos: [] }; }
  M.abre = abre;
  const el = (S, fim) => S.d.querySelector('[name$="' + fim + '"]') || S.d.querySelector('[id$="' + fim.replace(/\$/g, '_') + '"]');
  M.el = el;
  function alvoDe(e) { const a = String(e.getAttribute('onchange') || '') + ' ' + String(e.getAttribute('onclick') || '') + ' ' + String(e.getAttribute('href') || ''); const m = /__doPostBack\(\\?['"]([^'"\\]+)\\?['"]/.exec(a) || /PostBackOptions\(\s*(?:&quot;|["'])([^"'&]+)/.exec(a); return m ? m[1] : ''; }
  function painelDe(S, e) { for (let n = e; n && n.getAttribute; n = n.parentElement) { const id = n.id; if (id) { const p = S.pan.find(x => x.replace(/\$/g, '_') === id); if (p) return p; } } return 'ctl00$Cph$UpdatePanel2'; }
  /* postback assíncrono a partir de um campo (ou de um alvo dado) */
  async function pb(S, e, op) {
    op = op || {}; const fd = new FormData(S.f); let alvo = op.alvo || '', painel = op.painel || '';
    if (e) { const tp = String(e.getAttribute('type') || '').toLowerCase(); if (!alvo && (tp === 'submit' || tp === 'image' || (e.tagName === 'INPUT' && tp === 'button' && !alvoDe(e)))) { fd.set(e.name, e.value || ''); painel = painel || painelDe(S, e); fd.set('ctl00$ToolkitScriptManager1', painel + '|' + e.name); fd.set('__EVENTTARGET', ''); }
      else { alvo = alvo || alvoDe(e) || e.name || ''; if (!alvo) throw new Error('não achei o alvo do clique em ' + (e.id || e.tagName)); painel = painel || painelDe(S, e); } }
    if (alvo) { fd.set('ctl00$ToolkitScriptManager1', (painel || 'ctl00$Cph$UpdatePanel2') + '|' + alvo); fd.set('__EVENTTARGET', alvo); }
    fd.set('__EVENTARGUMENT', op.arg || ''); fd.set('__ASYNCPOST', 'true');
    const r = await fetch(S.acao, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8', 'X-MicrosoftAjax': 'Delta=true', 'X-Requested-With': 'XMLHttpRequest' }, body: new URLSearchParams(fd).toString() });
    const t = await r.text(); S.ult = t; const D = delta(t); if (!D.length) throw new Error('resposta fora do padrão em ' + (alvo || (e && e.name) || '?').split('$').slice(-2).join('$') + ': ' + txt(t).slice(0, 150));
    S.alerta = '';
    for (const x of D) {
      if (x.tipo === 'updatePanel') { const n = S.d.getElementById(x.id); if (n) n.innerHTML = x.c; }
      else if (x.tipo === 'hiddenField') { let n = S.f.querySelector('input[name="' + x.id + '"]'); if (!n) { n = S.d.createElement('input'); n.type = 'hidden'; n.name = x.id; n.id = x.id; S.f.appendChild(n); } n.value = x.c; }
      else if (x.tipo === 'pageRedirect') throw new Error('o C6 mandou para outra página (' + decodeURIComponent(x.c).split('?')[0] + ') em ' + (alvo || (e && e.name) || '?').split('$').slice(-2).join('$'));
      else if (x.tipo === 'error') throw new Error('erro do C6: ' + x.c.slice(0, 200));
      else if (x.tipo === 'formAction') S.acao = new URL(x.c, S.acao).toString();
      else if (/script/i.test(x.tipo)) { const a = /alert\(\s*['"]([^'"]{3,300})['"]/.exec(x.c); if (a) S.alerta = a[1]; }
    }
    if (!S.alerta) { const a = /alert\(\s*['"]([^'"]{3,300})['"]/.exec(t); if (a) S.alerta = a[1]; }
    return D;
  }
  M.pb = pb;
  /* muda um campo e dispara o postback dele (se tiver) */
  async function poe(S, fim, valor, semPb) { const e = el(S, fim); if (!e) throw new Error('campo não achado: ' + fim); if (e.tagName === 'SELECT') { const o = [...e.options].find(x => x.value === String(valor) || x.text.trim() === String(valor) || (+x.text === +valor && !isNaN(+valor))); if (!o) throw new Error(fim + ': opção ' + valor + ' não existe (' + [...e.options].map(x => x.text.trim()).join('/').slice(0, 150) + ')'); e.value = o.value; [...e.options].forEach(x => { if (x === o) x.setAttribute('selected', 'selected'); else x.removeAttribute('selected'); }); }
    else if (e.type === 'checkbox' || e.type === 'radio') { e.checked = !!valor; if (valor) e.setAttribute('checked', 'checked'); else e.removeAttribute('checked'); } else { e.value = String(valor); e.setAttribute('value', String(valor)); }
    if (!semPb && alvoDe(e)) await pb(S, e); return e; }
  M.poe = poe;
  /* botões do C6 (FIImageButton): o clique fica no <div id=..._dvBtn onclick="Desabilitar_FIImageButton_Com_Validacao('id', 'ctl00$...$btnX', ...)"> → o alvo é o argumento com '$' */
  M.clica = async (S, fim) => { const id = fim.replace(/\$/g, '_'); const dv = S.d.querySelector('[id$="' + id + '_dvBtn"]'); if (dv) { const a = (String(dv.getAttribute('onclick') || '').match(/['"][^'"]*\$[^'"]*['"]/) || [])[0]; if (a) { await pb(S, dv, { alvo: a.slice(1, -1) }); return dv; } }
    const e = S.d.querySelector('[name$="' + fim + '"]') || S.d.querySelector('a[id$="' + id + '"]') || el(S, fim); if (!e) throw new Error('botão não achado: ' + fim); await pb(S, e); return e; };
  M.txt = txt; M.num = num; M.brl = brl;
})();
