/* 17.77: pesquisa do Quali vazia → procura na lista sem filtro; roda o trecho real do dinseguro-core.js */
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const i = s.indexOf('        let tr = await ate(linha, 6000);'), f = s.indexOf('        if (/\\bCancelad/i', i); if (i < 0 || f < 0) throw new Error('trecho não achado');
const roda = new Function('document', 'linha', 'ate', 'esp', 'setNat', 'enter', 'voltar', 'GM_getValue', 'num', "const campo1822 = () => document.querySelector('input[name=ajin-search-input]');\n" + 'return (async()=>{' + s.slice(i, f) + '; return { r: "achou", tr }; })()');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : x); if (!c) bad++; };
const cena = async (semFiltro, off, aviso) => { const num = 'QUA0001234567', ip = { value: '' }; let mexeu = 0, volt = 0;
  const rows = () => ip.value ? [] : (mexeu ? semFiltro : []).map(t => ({ innerText: t }));
  const doc = { querySelector: () => ip, querySelectorAll: q => /tbody/.test(q) ? rows() : aviso ? [{ innerText: aviso }] : [] };
  const r = await roda(doc, () => rows().find(x => x.innerText.includes(num)) || null, async fn => fn(), async () => {}, (e, v) => { e.value = v; mexeu++; }, () => {}, async () => { volt++; }, k => k === 'v1777_off' ? off : 0, num); return { r, volt }; };
(async () => {
  let x = await cena(['QUA0001234567 Fulano'], 0); T('acha na lista sem filtro e segue', x.r.r === 'achou' && !!x.r.tr && !x.volt, x);
  x = await cena(['outra', 'mais uma'], 0); T('não está: diz as linhas sem pesquisa', x.r.semLinha === 1 && /0 linha\(s\), 0 com o nº; pesquisa preenchida\) · sem pesquisa: 2 linha/.test(x.r.d) && x.volt === 1, x);
  x = await cena([], 0, 'Sessão 12345678900 expirada'); T('lista toda vazia + aviso sem números', /sem pesquisa: 0 linha\(s\) · aviso: Sessão # expirada/.test(x.r.d) && x.r.d.length < 220, x);
  x = await cena(['QUA0001234567'], 1); T('v1777_off = 1 volta ao de antes', x.r.semLinha === 1 && !/sem pesquisa/.test(x.r.d), x);
  console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
})();
