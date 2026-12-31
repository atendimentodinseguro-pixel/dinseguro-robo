// B1411: 'PEDIDO À NUVEM: NASCIMENTO' → a data da ficha vai para a nota interna. SEM ENVIO, dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1411.mjs (WORKER=/pasta/worker.js para outra cópia)
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs'; import os from 'node:os';
const ARQ = os.tmpdir() + '/w_b1411_' + process.pid + '.mjs'; fs.writeFileSync(ARQ, fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WK = {') + '\nexport { agFaz, f2Poe, agPedido };\n');
const W = await import(ARQ); fs.unlinkSync(ARQ); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 700)); } };
const CPF = '11144477735', CPF2 = '52998224725', CONV = 'a'.repeat(24); let k = 0;
async function cena(cmd, o = {}) { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'x', FC_LOGIN: 'u', FC_SENHA: 's', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; }, batch: async L => Promise.all(L.map(x => x.run())) } }, o.env || {});
  const F = '55479000024' + (10 + ++k), S = []; const J = x => new Response(JSON.stringify(x), { status: 200, headers: { 'content-type': 'application/json' } });
  globalThis.fetch = async (url, q) => { const u = String(url), b = String((q && q.body) || ''); if (/fullconsig/.test(u)) { S.push({ fc: 1, u }); return /validaConsulta/.test(u) ? J(o.fc ? { consulta: '<div>Nome MARIA INVENTADA DA SILVA Nome da Mãe JOANA INVENTADA Nascimento ' + o.fc + ' · 74 Anos</div>' } : { title: 'fora' }) : new Response('{}', { status: 200, headers: { 'set-cookie': 'a=bbbbbbbbbbbb' } }); }
    if (/\/proposals\?/.test(u)) return J({ data: o.nc ? [{ customer: { birth_date: o.nc } }] : [] }); if (/\/customers/.test(u)) return J({ data: [] }); S.push({ u, b }); return J({}); };
  if (o.P !== 0) await W.f2Poe(env, Object.assign({ st: 'fim', fone: F, fEnvio: F, sid: 'dep1', conv: CONV, nome: 'Maria', cpf: CPF, ficha: { nascimento: '03/04/1952' } }, o.P || {}));
  if (o.kv) db.prepare('INSERT INTO kv (k, v, exp) VALUES (?, ?, ?)').run('cpf_f_' + F.slice(-11), o.kv, Date.now() + 864e5);
  const r = await W.agFaz(env, F, CONV, cmd); const c = db.prepare("SELECT SUM(n) AS n FROM cnt WHERE k = 'b1411_nasc'").get(); const notas = S.filter(x => x.b && /DATA DE NASCIMENTO \(B1411/.test(x.b));
  return { r, n: (c && c.n) || 0, notas, S, fc: S.filter(x => x.fc).length, cli: S.filter(x => /whatsapp\/message/.test(x.u || '')) }; }
const tem = (x, d) => x.r === 1 && x.n === 1 && x.notas.length === 1 && x.notas[0].b.includes(d) && !x.cli.length;
let x = await cena('NASCIMENTO'); T('ficha guardada → data na nota, nada ao cliente', tem(x, '03/04/1952') && !x.fc, x);
T('a nota traz só o final do CPF', x.notas.length === 1 && x.notas[0].b.includes('7735') && !x.notas[0].b.includes(CPF), x.notas);
x = await cena('Data de nascimento'); T('escrito por extenso', tem(x, '03/04/1952'), x);
x = await cena('NASCIMENTO', { P: { ficha: {} }, fc: '05/06/1951' }); T('ficha sem a data → FullConsig', tem(x, '05/06/1951'), x);
x = await cena('NASCIMENTO', { P: { ficha: {} }, nc: '1950-07-08' }); T('FullConsig fora → New Corban, no formato brasileiro', tem(x, '08/07/1950'), x);
x = await cena('NASCIMENTO 529.982.247-25', { fc: '05/06/1951' }); T('outro CPF no pedido → não usa a ficha guardada', tem(x, '05/06/1951') && x.notas[0].b.includes('4725') && !x.notas[0].b.includes('1952'), x);
x = await cena('NASCIMENTO', { P: 0, kv: CPF, fc: '05/06/1951' }); T('pedido apagado, CPF do telefone guardado', tem(x, '05/06/1951'), x);
x = await cena('NASCIMENTO', { P: 0 }); T('sem CPF → devolve', x.r === 0 && !x.notas.length, x);
x = await cena('NASCIMENTO 123', {}); T('CPF incompleto → devolve', x.r === 0 && !x.notas.length, x);
x = await cena('NASCIMENTO', { P: { ficha: {} } }); T('não achou em lugar nenhum → devolve', x.r === 0 && !x.notas.length, x);
x = await cena('NASCIMENTO', { P: { ficha: { nascimento: '00/00/0000' } } }); T('data sem sentido não vale', x.r === 0 && !x.notas.length, x);
x = await cena('NASCIMENTO', { env: { B1411: '0' } }); T('B1411 = 0 → não escreve', !x.notas.length && !x.n, x);
T('a linha do pedido é lida da nota', W.agPedido('texto\nPEDIDO À NUVEM: NASCIMENTO', {}) === 'NASCIMENTO');
console.log('teste_b1411: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
