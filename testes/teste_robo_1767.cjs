// 17.67: New Corban — sessão expirada → Entrar com outro usuário → conta salva → Entrar (senha salva pelo Chrome); nunca digita senha
const fs = require('fs'), path = require('path'); let JSDOM; try { ({ JSDOM } = require('jsdom')); } catch (e) { ({ JSDOM } = require('/tmp/node_modules/jsdom')); }
const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const ini = src.indexOf("if (site === 'nc' && !+GM_getValue('v1767_off'"); const fim = src.indexOf('}, 20000);', ini); const corpo = src.slice(src.indexOf('try {', ini), fim);
function roda(html, url, valor) { const dom = new JSDOM(html, { url }); const w = dom.window; Object.defineProperty(w.HTMLElement.prototype, 'offsetParent', { get() { return w.document.body; } }); Object.defineProperty(w.HTMLElement.prototype, 'innerText', { get() { return this.textContent; } });
  const ps = w.document.querySelector('input[type=password]'); if (ps && valor) ps.value = valor; const clic = []; w.document.querySelectorAll('button').forEach(b => b.addEventListener('click', () => clic.push(b.textContent.replace(/\s+/g, ' ').trim())));
  const G = {}; new Function('document', 'location', 'GM_getValue', 'GM_setValue', 'off', corpo)(w.document, w.location, (k, d) => (k in G ? G[k] : d), (k, v) => { G[k] = v; }, () => false); return clic.join(',') || 'nada'; }
const U = 'https://x.newcorban.com.br';
const r1 = roda('<div>Sessão expirada</div><input type=password><button>Desbloquear</button><button>Entrar com outro usuário</button>', U + '/ng/propostas', '');
const r2 = roda('<div>Sessão expirada</div><input type=password><button>Desbloquear</button>', U + '/ng/propostas', 'x');
const r3 = roda('<button>E Elizete @Elizete</button><button>+ Usar outra conta</button>', U + '/ng/login', '');
const r4 = roda('<input type=text value=Elizete><input type=password><button>Trocar de conta</button><button>Entrar</button><button>Entrar com digital</button>', U + '/ng/login', 'x');
const r5 = roda('<input type=password><button>Entrar</button>', U + '/ng/login', '');
console.log('expirada →', r1, '| expirada c/ senha →', r2, '| escolher conta →', r3, '| login salvo →', r4, '| login vazio →', r5);
if (r1 !== 'Entrar com outro usuário' || r2 !== 'Desbloquear' || r3 !== 'E Elizete @Elizete' || r4 !== 'Entrar' || r5 !== 'nada') process.exit(1);
