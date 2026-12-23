// falha 3901 (23/12): cliente desistiu (00 K / ENCERRAR) → a troca que esperava a vez não digita e o link não sai. Dados falsos.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
let ok = 0, er = 0; const T = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO', n, i)); };
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'm2312-')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const WORKER8 = {') + '\nexport { portJobs, portDeps, encLk };\n'); const W = await import(pathToFileURL(tmp));
const FN = '5511900000001';
// D1 falso: só a tabela kv
const envCom = (kv, x = {}) => ({ ...x, DB: { prepare: q => { let a = []; const o = { bind: (...b) => { a = b; return o; }, first: async () => /FROM kv/.test(q) && kv[a[0]] !== undefined ? { v: kv[a[0]], exp: Date.now() + 1e6 } : null, run: async () => { if (/INTO kv/.test(q)) kv[a[0]] = a[1]; return { meta: { changes: 1 } }; }, all: async () => ({ results: [] }) }; return o; }, batch: async () => [], exec: async () => ({}) } });
const mk = (o = {}) => { const g = { logs: [], notas: [], env: [], dig: 0 }; const D = { agora: () => Date.now(), jobPoe: async () => {}, log: async l => g.logs.push(l), avisa: async () => {}, notaFone: async (f, t) => g.notas.push(t), horaOk: () => true, manda: async (f, t) => { g.env.push(t); return true; }, digita: false, get contaSis() { g.dig++; return true; }, ...o }; return { D, g }; };
const jE = () => ({ cpf: '11144477735', t0: Date.now() - 6e5, estado: 'extrato', extratoOk: 1, fone: FN, foneP: FN, so: ['1'] });
const jL = () => ({ cpf: '11144477735', t0: 1, estado: 'link', textos: ['a', 'b'], fone: FN, ops: [] });
{ const { D, g } = mk({ desistiu: async () => 'cliente com a etiqueta 00 K (quer cancelar)' }); const j = jE(); await W.portJobs(D, [j]); T('00 K: não digita', j.estado === 'recusou' && !g.dig, j); T('nota 1 vez', g.notas.length === 1 && g.logs.length === 1, g); await W.portJobs(D, [j]); T('volta seguinte não repete', g.notas.length === 1, g); }
{ const { D } = mk({ desistiu: async () => '' }); const j = jE(); await W.portJobs(D, [j]); T('sem desistência: segue para a digitação', j.estado !== 'recusou' && j.estado !== 'extrato', j); }
{ const { D } = mk({ desistiu: async () => { throw new Error('x'); } }); const j = jE(); await W.portJobs(D, [j]); T('leitura falhou: segue como antes', j.estado !== 'recusou', j); }
{ let k = true; const { D, g } = mk({ querCancelar: async () => k }); const j = jL(); await W.portJobs(D, [j]); await W.portJobs(D, [j]); T('link com 00 K: não manda e loga 1 vez', !g.env.length && j.estado === 'link' && g.logs.length === 1 && !/falhou/.test(g.logs[0]), g); k = false; await W.portJobs(D, [j]); T('00 K saiu: o link sai', g.env.length === 2 && j.estado === 'enviado', j); }
{ const kv = { ['k773_' + FN]: '1' }; let D = W.portDeps(envCom(kv)); const j = jE(); T('fio: 00 K lida', await D.querCancelar(j) === true && /00 K/.test(await D.desistiu(j)), kv);
  const F2 = '5511900000002'; const K = 'enc:' + F2; j.foneP = j.fone = F2; kv['k773_' + F2] = '0'; T('fio: sem 00 K', await D.querCancelar(j) === false && await D.desistiu(j) === '', kv);
  kv[K] = JSON.stringify({ t: Date.now(), mot: 'cliente desistiu por desconfiança e não quer mais as trocas' }); T('fio: ENCERRAR por desistência segura a digitação', /encerrou/.test(await D.desistiu(j)), [K, await D.desistiu(j)]);
  kv[K] = JSON.stringify({ t: Date.now(), mot: 'já recebeu a resposta final' }); T('fio: ENCERRAR por outro motivo não segura', await D.desistiu(j) === '', K);
  kv[K] = JSON.stringify({ t: j.t0 - 5000, mot: 'cliente desistiu' }); T('fio: aceite novo depois do ENCERRAR vale', await D.desistiu(j) === '', K);
  kv[K] = JSON.stringify({ t: Date.now() - 1000, mot: 'cliente desistiu' }); j.tExtrato = Date.now(); T('fio: job antigo com aceite novo (tExtrato) vale', await D.desistiu(j) === '', j);
  D = W.portDeps(envCom(kv, { PORT_K: '0' })); T('chave desligada', D.desistiu === null && D.querCancelar === null); }
console.log(`ENG2312M: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
