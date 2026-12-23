// Teste do B813 (vídeo do aprovado com menos de 90 dias). uso: node --no-warnings nuvem/teste_b813.mjs
import fs from 'node:fs';
const nomes = ['zrVideo640', 'log']; globalThis.setTimeout = (f) => { f(); return 0; };
const W0 = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const src = W0.replace('export default {', 'const WORKER8 = {') + '\nexport { aprov813, APROV90_VIDEO };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_b813.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const V = [], L = []; let falha = 0; W.__stub('log', async (e, k, t) => L.push(t)); W.__stub('zrVideo640', async (e, sid, f, url) => { V.push(url); return falha-- > 0 ? { ok: false, http: 500, txt: 'x' } : { ok: true }; });
await W.aprov813({}, 'S1', '5531900000001'); T('manda o vídeo', V.length === 1 && V[0] === W.APROV90_VIDEO && /\.mp4$/.test(V[0]) && /B813: vídeo do aprovado \(90 dias\) enviado/.test(L[0]));
V.length = 0; falha = 1; await W.aprov813({}, 'S1', '5531900000001'); T('falhou 1x → tenta de novo', V.length === 2);
V.length = 0; L.length = 0; falha = 2; await W.aprov813({}, 'S1', '5531900000001'); T('falhou 2x → loga', V.length === 2 && /NÃO saiu/.test(L[0]));
V.length = 0; await W.aprov813({ B813: '0' }, 'S1', '5531900000001'); T('B813=0 desliga', V.length === 0);
T('liga no envio do aprovado com data (Zap)', W0.includes("const r9 = await zrEnvia(env, sid, f13t, ret.tx); if (r9.ok) { if (!r9.dup) { try { await aprov813(env, sid, f13t); } catch (e) {} }"));
console.log('teste_b813', ok, '·', er); process.exit(er ? 1 : 0);
