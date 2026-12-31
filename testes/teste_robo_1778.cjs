/* 17.78: lista do Quali com FILTRO ligado → clica em Limpar e pesquisa de novo; roda o trecho real do dinseguro-core.js */
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const i = s.indexOf('        let tr = await ate(linha, 6000);'), f = s.indexOf('        if (/\\bCancelad/i', i); if (i < 0 || f < 0) throw new Error('trecho não achado');
const roda = new Function('document', 'linha', 'ate', 'esp', 'setNat', 'enter', 'voltar', 'GM_getValue', 'num', "const campo1822 = () => document.querySelector('input[name=ajin-search-input]');\n" + 'return (async()=>{' + s.slice(i, f) + '; return { r: "achou", tr }; })()');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
// cena: a lista só mostra a proposta depois que o filtro é limpo (botão Limpar)
const cena = async ({ temBotao, off, achaDepois }) => { const num = 'QUA0001234567', ip = { value: '' }; let filtro = true, cliques = 0, volt = 0;
  const rows = () => (filtro || !achaDepois) ? [] : (ip.value === num || !ip.value ? [{ innerText: 'NOVO ' + num + ' Fulano' }] : []);
  const botao = { innerText: ' Limpar ', click() { cliques++; filtro = false; } };
  const doc = { querySelector: () => ip, querySelectorAll: q => /tbody/.test(q) ? rows() : q === 'button' ? (temBotao ? [{ innerText: 'Exportar', click() {} }, botao] : [{ innerText: 'Exportar', click() {} }]) : [] };
  const r = await roda(doc, () => rows().find(x => x.innerText.includes(num)) || null, async fn => fn(), async () => {}, (e, v) => { e.value = v; }, () => {}, async () => { volt++; }, k => k === 'v1778_off' ? off : 0, num); return { r, cliques, volt, campo: ip.value }; };
(async () => {
  let x = await cena({ temBotao: 1, off: 0, achaDepois: 1 }); T('filtro ligado: clica em Limpar, pesquisa o nº e acha', x.r.r === 'achou' && !!x.r.tr && x.cliques === 1 && x.campo === 'QUA0001234567' && !x.volt, x);
  x = await cena({ temBotao: 1, off: 0, achaDepois: 0 }); T('limpou e mesmo assim não está: erro diz que os filtros foram limpos', x.r.semLinha === 1 && /filtros limpos \(17\.78\): 0 linha/.test(x.r.d) && x.cliques === 1 && x.volt === 1, x);
  x = await cena({ temBotao: 0, off: 0, achaDepois: 1 }); T('sem botão Limpar na tela: erro diz isso', x.r.semLinha === 1 && /sem botão Limpar/.test(x.r.d) && x.cliques === 0, x);
  x = await cena({ temBotao: 1, off: 1, achaDepois: 1 }); T('v1778_off = 1 volta ao de antes (não clica)', x.r.semLinha === 1 && x.cliques === 0 && !/17\.78/.test(x.r.d), x);
  T('nunca clica em outro botão (só o que diz exatamente "Limpar")', /find\(b => \/\^\\s\*Limpar\\s\*\$\/i\.test\(b\.innerText \|\| b\.textContent \|\| ''\)\)/.test(s));
  T('aviso de versão nova do Quali: só o botão Sim do próprio aviso', /nova vers\[ãa\]o do sistema/.test(s) && /bS78 = dV78 && \[\.\.\.dV78\.querySelectorAll\('button'\)\]\.find\(b => \/\^\\s\*Sim\\s\*\$\/i/.test(s));
  console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
})();
