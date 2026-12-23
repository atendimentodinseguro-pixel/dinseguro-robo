// Teste do B800 (Stefany 22/12 23:30 'quero todas informações'): dados completos do anúncio no contato do Zap. Telefones e IDs INVENTADOS.
// uso: node --no-warnings nuvem/teste_b800.mjs
import fs from 'node:fs';
const nomes = ['log', 'nvConv', 'zrAchaContato', 'zrGet', 'kvGet1438', 'kvPut1438'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') +
  '\nexport { anu800Cura, anu800Um, anu800Dados, anu800Meta, anu800Grava, anuncioAcha, ZR_AN_800, JOBF };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_b800.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
let AN = [], KV = {}, KV2 = {}, LOGS = [], CONT = {}, PUTS = [], META = {}, METAN = 0, PUT400 = false;
const DB = { prepare(sql) { let b = []; const o = {
  bind(...a) { b = a; return o; },
  async all() { if (/FROM anuncio a LEFT JOIN kv k ON k.k = 'anu800_'/.test(sql)) { const [desde, ate, esp, esp6, lote] = b; const r = AN.filter(a => a.t > desde && a.t < ate).filter(a => { const k = KV['anu800_' + a.fone]; if (!k) return true; const j = JSON.parse(k.v); return (j.ok == null && (j.n || 0) < 12 && (j.t || 0) < esp) || (j.ok === 1 && j.meta === 0 && (j.nm || 0) < 6 && (j.t || 0) < esp6); }).sort((x, y) => y.t - x.t).slice(0, lote).map(a => ({ fone: a.fone, t: a.t, v: a.v, kv: KV['anu800_' + a.fone] ? KV['anu800_' + a.fone].v : null })); return { results: r }; } return { results: [] }; },
  async run() { if (/INSERT OR REPLACE INTO kv/.test(sql)) KV[b[0]] = { v: b[1], exp: b[2] }; return { meta: { changes: 1 } }; },
  async first() { if (/SELECT v FROM kv WHERE k = \?1/.test(sql) && KV[b[0]]) return { v: KV[b[0]].v }; return null; } }; return o; } };
const env = { DB, ZR_API_KEY: 'x', META_CAPI_TOKEN: 'tk' };
W.__stub('log', async (e, k, t) => { LOGS.push(k + ': ' + t); });
W.__stub('kvGet1438', async (e, k) => KV2[k] || null); W.__stub('kvPut1438', async (e, k, v) => { KV2[k] = v; });
W.__stub('nvConv', async (e, f) => CONT[f] && CONT[f].conv ? { contato: { _id: CONT[f].id } } : null);
W.__stub('zrAchaContato', async (e, f) => CONT[f] ? CONT[f].id : '');
W.__stub('zrGet', async (e, c) => { const id = c.split('/').pop(); const x = Object.values(CONT).find(y => y.id === id); return { http: 200, j: x ? { contact: { _id: id, additionalFields: x.af } } : null }; });
globalThis.fetch = async (u, o) => { u = String(u);
  if (/graph\.facebook\.com/.test(u)) { METAN++; const ad = u.split('?')[0].split('/').pop(); const m = META[ad]; return { ok: !!m, status: m ? 200 : 400, json: async () => m || { error: { message: 'Unsupported get request' } } }; }
  if (/\/v2\/contacts\//.test(u) && o && o.method === 'PUT') { const id = u.split('/').pop(); const b = JSON.parse(o.body); if (PUT400 && Object.values(b.additionalFields).some(v => String(v).length > 250)) return { ok: false, status: 400 }; PUTS.push({ id, b }); const x = Object.values(CONT).find(y => y.id === id); x.af = b.additionalFields; return { ok: true, status: 200 }; }
  throw new Error('fetch inesperado ' + u); };
const F = W.ZR_AN_800, ag = Date.now();
// 1) anuncioAcha guarda texto, mídia e capa inteiros
const corpo = 'Aposentado ou pensionista do INSS? Tem margem disponível. ' + 'x'.repeat(700);
const ev = { message: { body: 'oi quero simular', ctwa: { source_url: 'https://www.instagram.com/p/AAA/', source_id: '120200000000000001', source_type: 'ad', body: corpo, headline: 'Simule pelo WhatsApp', media_type: 'video', video_url: 'https://video.exemplo/v.mp4', thumbnail_url: 'https://img.exemplo/t.jpg', ctwa_clid: 'CLID1' } } };
const A = W.anuncioAcha(ev, 0, {});
T('acha: texto inteiro', A.an_body === corpo, A.an_body && A.an_body.length);
T('acha: não pega a mensagem do cliente', !Object.values(A).some(v => v === 'oi quero simular'));
T('acha: mídia e capa', A.an_media_type === 'video' && A.an_video_url && A.an_thumbnail_url);
T('acha: ctwa continua cortado em 600', A.ctwa.length <= 600);
const D = W.anu800Dados(A, Date.UTC(2026, 11, 22, 23, 5));
T('dados: canal Instagram', D.canal === 'Instagram'); T('dados: tipo', D.tipo === 'Anúncio'); T('dados: mídia Vídeo', D.midia === 'Vídeo');
T('dados: chegou em horário de Brasília', D.chegou === '22/12/2026 20:05', D.chegou); T('dados: clique', D.clid === 'CLID1');
// 2) linha antiga (só o ctwa cortado em 600, sem an_*)
const velho = { source_url: 'https://www.facebook.com/123_456', source_id: '120200000000000002', source_type: 'ad', headline: 'Simule', ctwa_clid: 'CLID2', ctwa: JSON.stringify({ source_url: 'https://www.facebook.com/123_456', source_id: '120200000000000002', source_type: 'ad', body: 'Texto com "aspas" e ' + 'y'.repeat(800), media_type: 'image' }).slice(0, 600) };
const D2 = W.anu800Dados(velho, ag);
T('velho: canal Facebook', D2.canal === 'Facebook'); T('velho: texto cortado com …', /^Texto com "aspas" e y+…$/.test(D2.texto), D2.texto.slice(0, 40)); T('velho: mídia não vem (cortada)', D2.midia === '');
const velho2 = Object.assign({}, velho, { ctwa: JSON.stringify({ source_url: 'u', source_type: 'post', body: 'curto', media_type: 'image', image_url: 'https://img/i.jpg' }) });
const D3 = W.anu800Dados(velho2, ag); T('velho inteiro: imagem e post', D3.midia === 'Imagem' && D3.linkMidia === 'https://img/i.jpg' && D3.texto === 'curto' && D3.tipo === 'Anúncio', D3);
// 3) job: grava no contato, busca nomes na Meta (cache), lote, espera 3 min
META['120200000000000001'] = { name: 'AD 01 vídeo', adset: { name: 'CONJ 60+' }, campaign: { name: 'CAMP INSS' } };
const novo = (fone, min, v) => AN.push({ fone, t: ag - min * 60000, v: JSON.stringify(v) });
const af0 = { '6b23640961abd3104ececd4a': '120200000000000001', '6b0f2e033dada9a6d0eb132d': '00000000000' };
CONT['5531900000001'] = { id: 'a'.repeat(24), conv: 1, af: Object.assign({}, af0) }; novo('5531900000001', 10, A);
CONT['5531900000002'] = { id: 'b'.repeat(24), conv: 0, af: {} }; novo('5531900000002', 20, velho);
novo('5531900000003', 1, A);   // chegou há 1 min → espera
novo('5531900000004', 30, A);  // sem contato no Zap
let n = await W.anu800Cura(env);
T('rodada 1: 3 clientes (o de 1 min espera)', n === 3, n);
const c1 = CONT['5531900000001'].af;
T('c1: campos gravados', c1[F.canal] === 'Instagram' && c1[F.campanha] === 'CAMP INSS' && c1[F.conjunto] === 'CONJ 60+' && c1[F.nomeAd] === 'AD 01 vídeo' && c1[F.titulo] === 'Simule pelo WhatsApp' && c1[F.clid] === 'CLID1', c1);
T('c1: não apagou Anúncio nem CPF', c1['6b23640961abd3104ececd4a'] === '120200000000000001' && c1['6b0f2e033dada9a6d0eb132d'] === '00000000000');
T('c1: texto inteiro', c1[F.texto] === corpo);
T('c2: achou o contato sem conversa aberta', CONT['5531900000002'].af[F.canal] === 'Facebook');
T('c2: Meta sem nome → meta 0 e log de erro 1x', JSON.parse(KV['anu800_5531900000002'].v).meta === 0 && LOGS.filter(l => /erro: B800: a Meta não devolveu/.test(l)).length === 1, LOGS);
T('c4: sem contato → n=1', JSON.parse(KV['anu800_5531900000004'].v).n === 1);
T('Meta: 1 busca por anúncio (cache)', METAN === 2, METAN);
T('log anuncio do c1', LOGS.some(l => /^anuncio: 0001 B800: dados do anúncio no contato do Zap \(Instagram · CAMP INSS\) → gravou/.test(l)), LOGS);
// 4) rodada seguinte: nada (todos ok ou esperando)
PUTS = []; n = await W.anu800Cura(env); T('rodada 2: nada', n === 0 && PUTS.length === 0, n);
// 5) 6 h depois: refaz só os nomes do c2 (Meta agora responde)
const j2 = JSON.parse(KV['anu800_5531900000002'].v); j2.t = ag - 7 * 3600000; KV['anu800_5531900000002'].v = JSON.stringify(j2); delete KV2['anmeta_120200000000000002'];
META['120200000000000002'] = { name: 'AD 02', adset: { name: 'C2' }, campaign: { name: 'CAMP 2' } };
n = await W.anu800Cura(env); T('rodada 3: nome da Meta entrou depois', n === 1 && CONT['5531900000002'].af[F.campanha] === 'CAMP 2' && JSON.parse(KV['anu800_5531900000002'].v).meta === 1, CONT['5531900000002'].af);
// 6) já estava: não faz PUT
KV['anu800_5531900000001'] = undefined; delete KV['anu800_5531900000001']; PUTS = []; n = await W.anu800Cura(env);
T('já estava: sem PUT', PUTS.length === 0 && /já estava/.test(JSON.parse(KV['anu800_5531900000001'].v).ult));
// 7) Zap recusa texto longo (400) → corta em 250 e grava
CONT['5531900000005'] = { id: 'c'.repeat(24), conv: 1, af: {} }; novo('5531900000005', 40, A); PUT400 = true;
n = await W.anu800Cura(env); T('400 → corta em 250', CONT['5531900000005'].af[F.texto] && CONT['5531900000005'].af[F.texto].length === 250 && /cortado em 250/.test(JSON.parse(KV['anu800_5531900000005'].v).ult)); PUT400 = false;
// 8) chaves
n = await W.anu800Cura(Object.assign({}, env, { B800: '0' })); T('B800=0 desliga', n === 0);
delete KV['anu800_5531900000001']; METAN = 0; KV2 = {}; n = await W.anu800Cura(Object.assign({}, env, { B800_META: '0' })); T('B800_META=0 não chama a Meta', METAN === 0 && JSON.parse(KV['anu800_5531900000001'].v).meta === 1);
T('job registrado', typeof W.JOBF.anu800Cura === 'function');
// 9) falha 12 vezes → 1 linha de erro
LOGS = []; for (let i = 0; i < 14; i++) { const k = KV['anu800_5531900000004']; if (k) { const j = JSON.parse(k.v); j.t = ag - 21 * 60000; k.v = JSON.stringify(j); } await W.anu800Cura(env); }
T('12 falhas → para e loga 1x', JSON.parse(KV['anu800_5531900000004'].v).n === 12 && LOGS.filter(l => /0004 B800: os dados do anúncio NÃO entraram/.test(l)).length === 1, LOGS);

// 10) B806: id do contato guardado → acha cliente com conversa FECHADA; e anu800Um direto (chegada)
T('B806: guardou o id do contato achado', KV['zrcid_5531900000001'] && KV['zrcid_5531900000001'].v === 'a'.repeat(24));
CONT['5531900000009'] = { id: 'd'.repeat(24), conv: 0, af: {} }; const achaOrig = CONT['5531900000009']; delete CONT['5531900000009'];
CONT['x9'] = achaOrig; KV['zrcid_5531900000009'] = { v: 'd'.repeat(24), exp: 0 };   // busca por telefone não acha (chave x9), mas o id está guardado
const u = await W.anu800Um(env, '5531900000009', A, ag, {});
T('B806: conversa fechada achada pelo id guardado', u.ok && CONT['x9'].af[F.canal] === 'Instagram' && JSON.parse(KV['anu800_5531900000009'].v).ok === 1, u);
const u2 = await W.anu800Um(Object.assign({}, env, { B806: '0' }), '5531900000009', A, ag, {}); T('B806=0: não usa o id guardado', !u2.ok && u2.r === 'sem contato', u2);
console.log('teste_b800', ok, '·', er); process.exit(er ? 1 : 0);
