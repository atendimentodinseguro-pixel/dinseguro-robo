// uso: node --no-warnings nuvem/teste_b1166.mjs (W8SRC=outra cópia) · dois extratos seguidos no Zap, um de cada benefício. Código real, leitura do PDF de mentira.
import fs from 'node:fs';
const arq = '/tmp/worker_b1166_' + process.pid + '.mjs'; let src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {');
const a0 = 'const d = await f2ExtratoBaixa(env, A); R = d.erro ? d : await extratoLe1687(d.b);'; if (src.split(a0).length !== 2) throw new Error('trecho da leitura mudou');
src = src.replace(a0, 'R = await globalThis.__le(A);') + '\nexport { f2ExtratoVe, livro968 };\n'; fs.writeFileSync(arq, src); const W = await import(arq); fs.unlinkSync(arq);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 600)); } };
const CV = 'aaaaaaaaaaaaaaaaaaaaaaaa', F = '5511970005186', AG = Date.now(), R = (nb, x) => Object.assign({ ok: 1, nb, disp: 0, consig: 700, bloq: 0, ctr: [{ contrato: '1' + nb, banco: 'X', parcela: 10 }], cbcV: 1, excl: [], tab: {}, emitT: AG - 3600000, emit: '28/12/2026' }, x);
const pdf = (nome, seg, autor = 'usuario') => ({ autor, createdAt: new Date(AG - seg * 1000).toISOString(), mensagem: { type: 'document', url: 'https://s3.x/uploads/' + nome, fileName: nome, mimetype: 'application/pdf' } });
async function vai(msgs, ler, envX = {}) { const M = new Map(), notas = [], le = []; globalThis.__le = async A => { le.push(A.nome); return ler[A.nome]; };
  const env = Object.assign({ ZR_API_KEY: 'k', KV: { async get(k) { return M.has(k) ? M.get(k) : null; }, async put(k, v) { M.set(k, String(v)); }, async delete(k) { M.delete(k); } } }, envX);
  globalThis.fetch = async (u, o) => { u = String(u); if (/conversations\/[0-9a-f]{24}\/messages/.test(u) && (!o || !o.method || o.method === 'GET')) return new Response(JSON.stringify({ messages: msgs })); if (o && o.body) notas.push(String(o.body)); return new Response('{}'); };
  const ref = { fone: F, conv: CV }, r = await W.f2ExtratoVe(env, ref), n1 = le.length, r2 = await W.f2ExtratoVe(env, ref); let L = []; try { L = (await W.livro968(env, F)).map(x => x.nb); } catch (e) {} return { nb: r && r.nb, n1, nb2: r2 && r2.nb, cache: r2 && r2.cache, n2: le.length, le, livro: L, log: String(M.get('log:f2') || '') }; }
const A = pdf('extrato_a.pdf', 61), B = pdf('extrato_b.pdf', 60), LE = { 'extrato_a.pdf': R('1111111111'), 'extrato_b.pdf': R('2222222222') };
let r = await vai([A, B], LE);
T('caso real: 1 s de diferença → os dois lidos', r.le.includes('extrato_a.pdf') && r.le.includes('extrato_b.pdf') && r.n1 === 2, r); T('quem pediu recebe o último, como antes', r.nb === '2222222222', r); T('2ª chamada vem da memória, sem reler', r.nb2 === '2222222222' && r.cache === 1 && r.n2 === 2, r); T('os dois benefícios no livro', r.livro.length === 2, r); T('fica no registro', /B1166/.test(r.log), r.log.slice(0, 400));
r = await vai([B, A], LE); T('lista na ordem inversa: igual', r.nb === '2222222222' && r.n1 === 2, r);
r = await vai([pdf('extrato_a.pdf', 3000), B], LE); T('mandado há muito mais tempo → só o último', r.n1 === 1, r);
r = await vai([B], LE); T('um PDF só → como antes', r.n1 === 1 && r.nb === '2222222222', r);
r = await vai([A, B], { 'extrato_a.pdf': R('2222222222'), 'extrato_b.pdf': R('2222222222') }); T('mesmo benefício → sem registro da B1166', r.nb === '2222222222' && !/B1166/.test(r.log) && r.cache === 1, r);
r = await vai([A, B], { 'extrato_a.pdf': { erro: 'não é extrato', outroDoc: 1, definitivo: 1 }, 'extrato_b.pdf': R('2222222222') }); T('o anterior não é extrato → o último segue valendo', r.nb === '2222222222' && r.cache === 1 && r.nb2 === '2222222222', r);
r = await vai([pdf('extrato_a.pdf', 61, 'atendente'), B], LE); T('PDF nosso não conta', r.n1 === 1, r);
r = await vai([pdf('c.pdf', 62), A, B], Object.assign({ 'c.pdf': R('3333333333') }, LE)); T('três PDFs: não entra em laço', r.n1 === 2 && r.nb === '2222222222', r);
r = await vai([A, B], LE, { B1166: '0' }); T('B1166 = 0 → como era', r.n1 === 1, r);
console.log('teste_b1166: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
