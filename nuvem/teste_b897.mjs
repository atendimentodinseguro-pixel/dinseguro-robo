// Teste SEM ENVIO do B897 (plantão do engenheiro 24/12): medição da consulta FLASH que não é lida — 1 linha no log:flash com o que o Multicorban respondeu; o resto fica igual.
// uso: node --no-warnings nuvem/teste_b897.mjs   (W8SRC=arquivo para testar outra cópia do worker). Dados inventados.
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2FlashNuvem, mcFicha };\n';
const tmp = os.tmpdir() + '/worker_b897_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
function mundo(resp, extra) {
  const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE IF NOT EXISTS falhas (id INTEGER PRIMARY KEY AUTOINCREMENT, t INTEGER, cat TEXT, linha TEXT, visto INTEGER DEFAULT 0)');
  const kv = new Map([['mc_tk', 'tok-inventado'], ['mc_ck', 'cookie-inventado-comprido']]); const M = { n: 0, corpo: '' };
  const env = Object.assign({ MC_LOGIN: 'usuario.inventado', MC_SENHA: 'segredoInventado', MC_FLASH: '1', KV: { async get(k) { return kv.has(k) ? kv.get(k) : null; }, async put(k, v) { kv.set(k, v); }, async delete(k) { kv.delete(k); } },
    DB: { prepare(sql) { let a = []; const o = { bind(...x) { a = x; return o; }, async first() { return db.prepare(sql).get(...a) ?? null; }, async run() { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; }, async all() { return { results: db.prepare(sql).all(...a) }; } }; return o; } } }, extra || {});
  globalThis.fetch = async (u, init = {}) => { u = String(u); if (u.endsWith('/search/consult')) { M.n++; M.corpo = String(init.body || ''); const r = typeof resp === 'function' ? resp() : resp; return new Response(typeof r === 'string' ? r : JSON.stringify(r), { status: 200, headers: { 'content-type': 'application/json' } }); } return new Response('{"ok":1}', { status: 200, headers: { 'content-type': 'application/json' } }); };
  const lista = async k => { try { return JSON.parse((await env.KV.get(k)) || '[]'); } catch (e) { return []; } };
  const cnt = k => { try { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?1').get(k); return (r && +r.n) || 0; } catch (e) { return 0; } };
  const falhas = () => db.prepare('SELECT cat, linha FROM falhas').all();
  return { env, M, lista, cnt, falhas };
}
const P0 = () => ({ fone: '5531900000001', cpf: '11144477735', parc: '100,00', lib: '4.000,00', st: 'digitando' });
const RE_F2 = /^\d\d:\d\d:\d\d 0001 flash pela nuvem \(\d+ ms\): NÃO lida · http 200 · code 0 · $/;
for (const liga of [true, false]) { const E = liga ? {} : { B897: '0' }; const q = liga ? 'B897' : 'B897=0';
  { // A: caso real 24/12 — http 200, code 0, sem ficha e sem mensagem
    const w = mundo({ code: 0, dados: [], status: 'Processando consulta do cliente 11144477735, protocolo 123456', contato: 'fulano@exemplo.com', quem: 'usuario.inventado' }, E);
    const P = P0(); const r = await W.f2FlashNuvem(w.env, P);
    const f2 = await w.lista('log:f2'), fl = await w.lista('log:flash');
    T('A01 [' + q + '] flash não lida segue como antes (vai para o Chrome, 1 consulta só)', r === 'chrome' && P.flashOk === 0 && w.M.n === 1 && /dataBaseOnlineFlash/.test(w.M.corpo), { r, ok: P.flashOk, n: w.M.n });
    T('A02 [' + q + '] a linha do log:f2 é a mesma de antes (o tipo da falha não muda)', f2.length === 1 && RE_F2.test(f2[0]), f2);
    T('A03 [' + q + '] 1 falha só, a de sempre', w.falhas().length === 1 && w.falhas()[0].cat === 'f2', w.falhas());
    if (liga) {
      T('A04 1 linha no log:flash com os campos, o tamanho e o começo da resposta', fl.length === 1 && / 0001 flash sem ficha · http 200 · code 0 · campos code,dados,status,contato,quem · \d+ letras · começo: /.test(fl[0]), fl);
      T('A05 sem número de verdade, sem e-mail, sem usuário', !/11144477735|123456|fulano@|usuario\.inventado/.test(fl[0]) && /<email>/.test(fl[0]) && /\*\*\*/.test(fl[0]) && /Processando consulta do cliente 9+/.test(fl[0]), fl);
      T('A06 contador', w.cnt('b897_flash') === 1, w.cnt('b897_flash'));
    } else T('A90 [' + q + '] desligado: nada no log:flash', fl.length === 0 && w.cnt('b897_flash') === 0, fl);
  }
  { // B: flash lida → nada muda e nada no log:flash
    const linhas = ['Nome', 'CPF', 'Benefício', 'Espécie', 'Margem disponível', 'Banco', 'Agência', 'Conta', 'Tipo de conta', 'Situação'].map((k, i) => '<tr><td><b>' + k + '</b></td><td>valor ' + i + '</td></tr>').join('');
    const w = mundo({ code: 200, hash: '<div><table>' + linhas + '</table>' + ' '.repeat(600) + '</div>' }, E);
    const P = P0(); const r = await W.f2FlashNuvem(w.env, P); const fl = await w.lista('log:flash');
    T('B01 [' + q + '] flash lida (se o leitor entender a ficha de teste) ou não lida: nunca quebra', r !== undefined && (P.flashOk === 1 || P.flashOk === 0), { r, ok: P.flashOk });
    T('B02 [' + q + '] lida → nada no log:flash', P.flashOk === 1 ? fl.length === 0 : true, fl);
  }
  { // C: resposta que não é JSON (página de erro) → campos "-" e o começo do texto, sem as marcas de HTML
    const w = mundo('<html><body><h1>Serviço temporariamente fora</h1><p>Tente em 5 minutos</p></body></html>', E);
    const P = P0(); const r = await W.f2FlashNuvem(w.env, P); const fl = await w.lista('log:flash');
    T('C01 [' + q + '] segue para o Chrome', r === 'chrome' && P.flashOk === 0);
    if (liga) T('C02 página de erro: campos "-", começo legível', fl.length === 1 && /code null · campos - · \d+ letras · começo: Serviço temporariamente fora Tente em 9 minutos/.test(fl[0]), fl);
    else T('C90 [' + q + '] desligado: nada', fl.length === 0, fl);
  }
  { // D: a linha nova não vira falha
    const w = mundo({ code: 1, erro: 'falhou a consulta, o provedor recusou e travou' }, E);
    await W.f2FlashNuvem(w.env, P0());
    const fl = await w.lista('log:flash');
    T('D01 [' + q + '] mesmo com palavras de falha na resposta, só existe a falha de sempre (cat f2)', w.falhas().length === 1 && w.falhas()[0].cat === 'f2' && fl.length === (liga ? 1 : 0), { f: w.falhas(), fl });
  }
}
console.log('teste_b897: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
