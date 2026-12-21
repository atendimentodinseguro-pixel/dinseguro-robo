const { JSDOM } = require('jsdom');
const html = `<table><tr><td><input type=checkbox id=x_2 checked disabled> DOC IDENTIFICACAO</td></tr></table>
<span id="c_btn_1_UcAprRepPen_BBApr"><div id="c_UcAprRepPen_BBApr_dvCBtn" class="FIDvCBtn"><div id="t_dvTxt"><table><tr><td><a id="BBApr_txt" href="javascript:window.__clicou=1">Aprova</a></td></tr></table></div></div></span>`;
const dom = new JSDOM(html, { runScripts: 'outside-only' }); const d = dom.window.document; const GM_getValue = () => 0;
const txt27 = el => String((el && (el.innerText || el.textContent)) || '').replace(/\s+/g, ' ').trim();
const botao27 = (d, re) => { const C = [...d.querySelectorAll('[id$="_dvBtn"], div[onclick], a, button, input[type=button], input[type=submit], span, img')].filter(x => re.test(txt27(x)) && !/reprova|cancelar|gravar/i.test(txt27(x))); return C.find(x => /_dvBtn$/.test(x.id || '')) || C.find(x => x.closest && x.closest('[id$="_dvBtn"]')) || C[0] || null; };
const clica27 = el => { if (!el) return false; const alvo = (el.closest && el.closest('[id$="_dvBtn"]')) || el; alvo.__alvo = 1; return true; };
const clicaAp65 = el => { if (!el) return false; if (+GM_getValue('v1765_off', 0) || (el.closest && el.closest('[id$="_dvBtn"]'))) return clica27(el); const box = (el.closest && el.closest('span[id]')) || el; if ([el, box].some(x => x && x.getAttribute && x.getAttribute('onclick'))) return clica27(el); const a65 = (el.tagName === 'A' && el.getAttribute('href')) ? el : (box.querySelector && box.querySelector('a[href]')); (a65 || el).__alvo = 1; return true; };
const ap = botao27(d, /^Aprova$/i); console.log('botao27 achou:', ap.tagName, ap.id);
clica27(ap); console.log('antigo clicava em:', ap.__alvo ? ap.tagName : '?'); ap.__alvo = 0;
clicaAp65(ap); console.log('17.65 clica em:', d.getElementById('BBApr_txt').__alvo ? 'A BBApr_txt (OK)' : 'ERRADO');
const cx = [...d.querySelectorAll('input[type=checkbox]')].find(c => { const tr = c.closest('tr') || c.parentElement; return tr && /DOC\.?\s*IDENTIFICA/i.test(tr.textContent || ''); }); console.log('caixinha marcada:', !!(cx && cx.checked));
