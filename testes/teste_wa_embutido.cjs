// Carregador 3.58 — a cópia do módulo do WhatsApp Web que vai DENTRO do carregador tem de ser igual ao dinseguro-wa.js.
// Motivo (achado em 23/12): o WhatsApp Web não deixa rodar código baixado, então só a cópia embutida roda de verdade.
// De 20/12 a 23/12 as versões 1.17 a 1.20 foram para o dinseguro-wa.js e NÃO para o carregador: o pulso da aba nunca rodou.
// Este teste falha se alguém mexer no dinseguro-wa.js e esquecer de levar para o carregador.
const fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const car = fs.readFileSync(path.join(raiz, 'dinseguro.user.js'), 'utf8').split('\n');
const mod = fs.readFileSync(path.join(raiz, 'dinseguro-wa.js'), 'utf8').replace(/\n$/, '').split('\n');
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRADO:', n, x === undefined ? '' : x); } };
const i = car.findIndex(l => l.startsWith('    const embutido = () => {')), j = car.findIndex(l => l.startsWith('    const pegarWa = '));
T('achei a cópia embutida no carregador', i > 0 && j > i && car[j - 1] === '    };');
const emb = car.slice(i + 1, j - 1).map(l => l.startsWith('      ') ? l.slice(6) : l.trimStart());
T('mesmo número de linhas', emb.length === mod.length, emb.length + ' x ' + mod.length);
const dif = []; for (let k = 0; k < Math.max(emb.length, mod.length); k++) if (emb[k] !== mod[k]) dif.push(k + 1);
T('cópia embutida = dinseguro-wa.js, linha por linha', dif.length === 0, 'linhas diferentes: ' + dif.slice(0, 8).join(', '));
const vMod = (mod[0].match(/Versão WA: ([\d.]+)/) || [])[1] || '';
const txt = car.join('\n');
T('a versão do módulo está na 1ª linha', /^\d+\.\d+$/.test(vMod), vMod);
T('a marca que a aba grava diz a mesma versão', txt.includes("localStorage.setItem('dins_wa_modulo', 'embutido " + vMod + "')"), vMod);
T('a marca do carregador na aba do WhatsApp acompanha o @version', (() => { const v = (txt.match(/\/\/ @version\s+([\d.]+)/) || [])[1]; return !!v && txt.includes("JSON.stringify({ v: '" + v + "', t: Date.now() })"); })());
T('o módulo não tem texto de várias linhas (o recuo da cópia não muda nada)', !mod.join('\n').includes('`'));

// roda a cópia embutida num mundo de mentira, como o carregador faz, e confere o pulso e o papel da aba
const M = {}; const g = (k, d) => (k in M ? M[k] : d); const s = (k, v) => { M[k] = v; };
const LS = {}; const SS = {};
const st = o => ({ getItem: k => (k in o ? o[k] : null), setItem: (k, v) => { o[k] = String(v); }, removeItem: k => { delete o[k]; } });
const el = () => ({ style: {}, appendChild() {}, addEventListener() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [], getBoundingClientRect: () => ({ width: 0, height: 0 }) });
const doc = Object.assign(el(), { hidden: false, body: el(), documentElement: el(), createElement: el, getElementById: () => null, title: 'WhatsApp' });
const timers = []; const W = { document: doc, location: { host: 'web.whatsapp.com', href: 'https://web.whatsapp.com/', replace() {} }, history: { length: 9 }, sessionStorage: st(SS), localStorage: st(LS), navigator: {}, addEventListener() {}, close() {}, open() {}, console };
let rodou = '';
try {
  const f = new Function('GM_getValue', 'GM_setValue', 'unsafeWindow', 'GM_openInTab', 'window', 'document', 'location', 'localStorage', 'sessionStorage', 'navigator', 'setInterval', 'setTimeout', 'Worker', 'URL', 'Blob', 'console', emb.join('\n'));
  f(g, s, W, () => {}, W, doc, W.location, W.localStorage, W.sessionStorage, W.navigator, (fn, ms) => { timers.push([fn, ms]); return timers.length; }, () => 0, undefined, { createObjectURL: () => '' }, function () {}, { log() {}, warn() {}, error() {} });
  rodou = 'ok';
} catch (e) { rodou = 'ERRO: ' + String(e && e.message || e).slice(0, 160); }
T('a cópia embutida roda sem erro', rodou === 'ok', rodou);
T('bate o pulso da aba do WhatsApp (pulso1759_wa)', +M.pulso1759_wa > 0);
T('marca a aba como ORIGINAL (orig1779_wa), não como reserva', !!M.orig1779_wa && !M.resv1779_wa);
T('deixa o pulso batendo de minuto em minuto', timers.some(t => t[1] === 60000));
const reg = (mod.join('\n').match(/\/\^\(usar nesta janela[^/]+\)\$\/i/) || [])[0] || '';
T('o clique reconhece o botão real do WhatsApp', !!reg && new RegExp(reg.slice(1, -2), 'i').test('Usar nesta janela') && new RegExp(reg.slice(1, -2), 'i').test('usar aqui'));
T('e não clica em Fechar nem em texto parecido', !!reg && !new RegExp(reg.slice(1, -2), 'i').test('Fechar') && !new RegExp(reg.slice(1, -2), 'i').test('Usar nesta janela agora mesmo'));
console.log('teste_wa_embutido:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
