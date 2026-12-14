// 17.38: o sem margem do robô (8.18) não sai para conversa da nuvem nem para CPF com proposta ativa. uso: node tools/teste_robo_1738.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url), 'utf8');
const i = src.indexOf('/* 17.38 (Stefany 13/12 22:12, cliente'), j = src.indexOf("const RC = GM_getValue('rr_cache'", i); if (i < 0 || j < 0) { console.log('ERRO: bloco 17.38 não achado'); process.exit(1); }
const bloco = src.slice(i, j);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x === undefined ? '' : JSON.stringify(x)); } };
async function roda({ acao = 'sem_margem', nuvem = false, prop = null, off = 0 }) {
  const G = { v1738_off: off, auto_ordens: { H1: { hash: 'H1', acao, cpf: '66795664953', hist: [] } } }; const diarios = [];
  const f = new Function('GM_getValue', 'GM_setValue', 'oM', 'jaTemProp936', 'so', 'hhmm', 'diario', 'globalThis', 'return (async () => { let ocup818 = true; ' + bloco + '; return "segue"; })()');
  const gt = { __bmDaNuvem1608: () => nuvem };
  const r = await f(k => G[k], (k, v) => { G[k] = v; }, G.auto_ordens.H1, async () => prop ? { adota: { proposta: prop } } : { nada: 1 }, x => String(x || '').replace(/\D/g, ''), () => '22:12', (a, b) => diarios.push(b), gt);
  return { r: r === undefined ? 'pulou' : r, o: G.auto_ordens.H1, diarios };
}
{ const x = await roda({ nuvem: true }); T('conversa da nuvem → não manda o sem margem', x.r === 'pulou' && x.o.sm818Feito && /conversa é da nuvem/.test(x.o.hist.join(' ')), x); }
{ const x = await roda({ prop: 'QUA0003516389' }); T('CPF com proposta ativa → não manda', x.r === 'pulou' && /proposta ativa.*QUA0003516389/.test(x.o.hist.join(' ')), x); }
{ const x = await roda({}); T('sem nada em andamento → segue (manda o sem margem)', x.r === 'segue' && !x.o.sm818Feito, x); }
{ const x = await roda({ nuvem: true, off: 1 }); T('v1738_off = 1 desliga', x.r === 'segue', x); }
{ const x = await roda({ acao: 'loas_com', nuvem: true }); T('outros desfechos (não sem margem) não mudam', x.r === 'segue', x); }
console.log('robô 17.38: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
