// Teste SEM ENVIO da B1383 (engenheiro 30/12, falha 6249): 12 tentativas sem refazer → não afirma que o link vale. uso: node --no-warnings nuvem/teste_b1383.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const a = src.indexOf('const volta = async m => { o.n = (+o.n || 0) + 1; if (o.n > 12)'), b = src.indexOf("if (J && String(J.estado) === 'digitando')", a), BL = src.slice(a, b);
async function v(n, env = {}) { const o = { n }; let f = null, g = 0; const r = await new Function('o', 'env', 'ag', 'fim', 'ext947Grava', BL + '; return volta;')(o, env, 1e12, async (...x) => { f = x; return 1; }, async () => { g++; })('a troca está sendo digitada agora'); return { f, g, o, r }; }
let r = await v(12); T('13ª: encerra', r.f && r.f[0] === 'parou' && r.g === 0, r); T('não afirma que o link vale e manda conferir', !/continua valendo\. Se/.test(r.f[2]) && !/link que ele tem continua valendo/.test(r.f[2]) && /New Corban/.test(r.f[2]) && /n[ãa]o mande nem cobre/.test(r.f[2]), r.f);
r = await v(3); T('antes disso: tenta de novo, sem aviso', !r.f && r.g === 1 && r.o.prox > 1e12, r);
r = await v(12, { B1383: '0' }); T('B1383 = 0: texto de antes', /O link que ele tem continua valendo\. Se a taxa/.test(r.f[2]), r.f);
/* o aviso que chega ao agente (fim da B947) */
const c = src.indexOf('const fim = async (st, m, nota) => { o.st ='), d = src.indexOf('return 1; };', c) + 12, FI = src.slice(c, d);
async function fi(st, env = {}) { let tx = ''; await new Function('o', 'env', 'ag', 'f4', 'ext947Grava', 'log', 'cntMais', 'ext947Agente', 'ext947Nota', FI + '; return fim;')({ fone: '1' }, env, 1, '0000', async () => {}, async () => {}, async () => {}, async (e, o, t) => { tx = t; }, async () => {})(st, 'm', 'NOTA'); return tx; }
T('aviso do parou: não manda dizer que o link vale', !/continua valendo/.test(await fi('parou')) && /proposta estiver viva/.test(await fi('parou')), await fi('parou'));
T('volta e igual: aviso como antes', /continua valendo/.test(await fi('volta')) && /continua valendo/.test(await fi('igual'))); T('B1383 = 0: aviso como antes', /continua valendo/.test(await fi('parou', { B1383: '0' })));
console.log('teste_b1383: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
