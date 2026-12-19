// Teste B710: extrato procurado na conversa ATUAL do Zap e extrato velho mandado depois do bom. uso: node --no-warnings nuvem/teste_b710.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2ExtratoVe };\n';
fs.writeFileSync('/tmp/worker_b710_teste.mjs', src); const W = await import('/tmp/worker_b710_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const env = { ZR_API_KEY: 'k', KV: { async get() { return null; }, async put() {}, async delete() {} } };
const iso = m => new Date(Date.now() - m * 60000).toISOString();
let lidas = []; const MSG = { aaaaaaaaaaaaaaaaaaaaaaaa: [{ autor: 'usuario', createdAt: iso(300), mensagem: { type: 'text', mensagem: 'oi' } }], bbbbbbbbbbbbbbbbbbbbbbbb: [{ autor: 'usuario', createdAt: iso(10), mensagem: { type: 'document', url: 'https://s3.x/extrato_191226.pdf', fileName: 'extrato_191226.pdf', mimetype: 'application/pdf' } }] };
globalThis.fetch = async (u, o) => { u = String(u); const m = u.match(/conversations\/([0-9a-f]{24})\/messages/); if (m) { lidas.push(m[1]); return new Response(JSON.stringify({ messages: MSG[m[1]] || [] }), { status: 200 }); } if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: { _id: 'bbbbbbbbbbbbbbbbbbbbbbbb' } }), { status: 200 }); if (/\.pdf/.test(u)) return new Response('%PDF-1.4 nada', { status: 200, headers: { 'content-type': 'application/pdf' } }); return new Response('{}', { status: 200 }); };
let r = null; try { r = await W.f2ExtratoVe(env, { fone: '5562900000001', conv: 'aaaaaaaaaaaaaaaaaaaaaaaa' }); } catch (e) { r = { exc: String(e) }; }
T('conversa guardada sem PDF → leu a conversa ATUAL do Zap', lidas.includes('bbbbbbbbbbbbbbbbbbbbbbbb'), { lidas, r });
lidas = []; try { r = await W.f2ExtratoVe(env, { fone: '5562900000001', conv: 'aaaaaaaaaaaaaaaaaaaaaaaa', _z710: 1 }); } catch (e) {} T('não entra em laço (_z710)', !lidas.includes('bbbbbbbbbbbbbbbbbbbbbbbb'), lidas);
lidas = []; env.EXT_ZAPATUAL = '0'; try { r = await W.f2ExtratoVe(env, { fone: '5562900000001', conv: 'aaaaaaaaaaaaaaaaaaaaaaaa' }); } catch (e) {} T('EXT_ZAPATUAL=0 desliga', !lidas.includes('bbbbbbbbbbbbbbbbbbbbbbbb'), lidas); delete env.EXT_ZAPATUAL;
T('extrato velho depois do bom → procura o anterior', /R\.velho && !ref\._antes710/.test(src) && /ref\._antes710 && t >= \+ref\._antes710/.test(src));
console.log('B710:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
