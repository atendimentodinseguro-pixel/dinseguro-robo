// Teste SEM ENVIO do B613 (número do Botmaker migrado para o Zap, chave BM_ZAP_SID). uso: node --no-warnings nuvem/teste_b613.mjs [arquivo do worker]
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { bmEnvia, zrEnvia, bmOrdem, bmFoneH };\n';
fs.writeFileSync('/tmp/worker_b613_teste.mjs', src); const W = await import('/tmp/worker_b613_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 500)); } };
const H = 'ABCDEFGHIJKLMNOPQRST', F = '5511900000077';
function mundo(envX) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE bm (id TEXT PRIMARY KEY, fone TEXT, st TEXT, t INTEGER, v TEXT)');
  db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'x', Date.now(), JSON.stringify({ conv: 'bm:' + H }));
  const env = Object.assign({ ZR_API_KEY: 'k', ANU_CANAL: '0' /* B640: a janela é testada no teste_b640 */, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: { changes: 1 } }; }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, envX || {});
  const ch = []; globalThis.fetch = async (url, o) => { ch.push({ u: String(url), b: o && o.body ? JSON.parse(o.body) : null }); if (/conversations\/chatId\//.test(String(url)) && env.__conv) return new Response(JSON.stringify({ conversation: { _id: 'c1', departamento: env.__conv } }), { status: 200 }); return new Response('{}', { status: 200 }); };
  return { env, ch, db }; }
const zap = c => c.filter(x => /zapresponder\.com\.br\/api\/whatsapp\/message\//.test(x.u));
const botm = c => c.filter(x => /botmaker/.test(x.u));
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); T('acha o telefone pela f2', (await W.bmFoneH(m.env, H)) === F); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.bmEnvia(m.env, H, 'Olá, teste da régua', 'teste'); const z = zap(m.ch); T('bmEnvia ligado → sai pelo Zap no número migrado', r.ok && z.length === 1 && /\/SID9$/.test(z[0].u) && z[0].b.number === F && /teste da régua/.test(z[0].b.message), { r, z }); T('bmEnvia ligado → não chama o Botmaker', botm(m.ch).length === 0, m.ch.map(x => x.u)); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.bmEnvia(m.env, H, '/dsg25', 'teste'); const z = zap(m.ch); T('/dsg25 vai como vídeo pelo Zap', r.ok && z.length === 1 && z[0].b.type === 'video' && /desbloqueio-beneficio\.mp4/.test(z[0].b.url), z); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.bmEnvia(m.env, H, '/dsg25a', 'teste'); const z = zap(m.ch); T('/dsg25a vai como texto', r.ok && z.length === 1 && /passo a passo/.test(z[0].b.message), z); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.bmEnvia(m.env, 'ZZZZZZZZZZZZZZZZZZZZ', 'oi', 'teste'); T('sem telefone achado → não manda', !r.ok && zap(m.ch).length === 0, r); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.zrEnvia(m.env, 'bm:' + H, F, 'mensagem da régua'); const z = zap(m.ch); T('zrEnvia com conversa bm: → Zap 1 vez só (sem duplicar)', r.ok && z.length === 1 && /\/SID9$/.test(z[0].u), { r, z }); }
{ const m = mundo({ BM_ZAP_SID: 'SID9' }); const r = await W.bmOrdem(m.env, { id: 'x1', fone: F, tp: 'msg', tx: 'texto da ordem' }); const z = zap(m.ch); T('ordem msg ao robô → Zap direto', r === true && z.length === 1 && /texto da ordem/.test(z[0].b.message), z); }
{ const m = mundo({ BM_ZAP_SID: '0' }); const r = await W.bmEnvia(m.env, H, 'Olá', 'teste'); T('desligado → não vai para o Zap (segue Botmaker)', zap(m.ch).length === 0, m.ch.map(x => x.u)); }
{ const m = mundo({ BM_ZAP_SID: '0' }); const r = await W.bmOrdem(m.env, { id: 'x2', fone: F, tp: 'msg', tx: 'texto' }); T('desligado → ordem vai para a fila do robô', zap(m.ch).length === 0 && m.db.prepare('SELECT count(*) n FROM bm').get().n === 1); }
{ const m = mundo({ BM_ZAP_SID: 'SID9', __conv: '421cdbfa-edc7-459e-98d2-1ca034317598' }); const r = await W.bmEnvia(m.env, H, 'oi de novo', 'teste'); const z = zap(m.ch); T('B613b: cliente com conversa no Zap → sai pelo número dessa conversa', r.ok && z.length === 1 && /421cdbfa-edc7-459e-98d2-1ca034317598$/.test(z[0].u), z.map(x => x.u)); }
{ const m = mundo({ BM_ZAP_SID: 'SID9', BM_ZAP_CONV: '0', __conv: '421cdbfa-edc7-459e-98d2-1ca034317598' }); const r = await W.bmEnvia(m.env, H, 'oi 3', 'teste'); const z = zap(m.ch); T('B613b: BM_ZAP_CONV=0 → número padrão', r.ok && z.length === 1 && /\/SID9$/.test(z[0].u), z.map(x => x.u)); }
{ const m = mundo({ BM_ZAP_SID: 'SID9', __conv: '421cdbfa-edc7-459e-98d2-1ca034317598' }); const r = await W.zrEnvia(m.env, 'bm:' + H, F, 'régua 2'); const z = zap(m.ch); T('B613b: zrEnvia bm: → número da conversa do Zap', r.ok && z.length === 1 && /421cdbfa/.test(z[0].u), z.map(x => x.u)); }
{ const m = mundo({}); const r = await W.bmEnvia(m.env, H, 'padrão', 'teste'); const z = zap(m.ch); T('B613c: sem variável → ligado com o 0800 686 0086', r.ok && z.length === 1 && /73955cbc-353c-4b8a-85dd-c5b3c6972751$/.test(z[0].u), z.map(x => x.u)); }
console.log('B613:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
