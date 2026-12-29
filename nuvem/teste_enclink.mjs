// Engenheiro 22/12: ENC_LINK — caso encerrado por recusa/adiamento segura o link que não saiu e os toques; e os trechos publicados dão o código do repositório.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const pega = (ini, fim) => { const a = s.indexOf(ini); const b = s.indexOf(fim, a); if (a < 0 || b < 0) throw new Error('não achei ' + ini); return s.slice(a, b); };
const src = pega('const ENC_LK_RE', 'async function encDepois(') + pega('const encChave = ', '/* AG_QUEM (14/12') + pega('const hm2 = ', '\n') + '\n' + pega('async function f2LinkEspera(', "\n  if (stage === 'canceled')") + '\n return 0; }\n';
const LINK = 'https://web.c6consig.com.br/TESTE', F = '5555999990000', t0 = Date.now() - 6 * 60000;
async function roda({ mot, tEnc = t0 + 240000, msgs = [], env = {}, leitura = 1 }) { const o = { env: 0, nota: 0, chama: 0 };
  const DB = { prepare: () => ({ bind: k => ({ first: async () => (mot && String(k) === 'enc:' + F) ? { v: JSON.stringify({ t: tEnc, mot }) } : null }) }) };
  const dep = { LK: LINK, f13: x => String(x), f2Troca: async (_, P, de, para) => { P.st = para; return true; }, f2Poe: async () => {}, f2Limpa: P => P, f2Log: async () => {}, log: async () => {}, nvNota: async () => { o.nota++; }, f2Chama: async () => { o.chama++; }, f2LinkEnvia: async () => { o.env++; }, f2TxtMsg: m => m.t || '',
    f2Conversa: async () => { if (!leitura) throw new Error('x'); return msgs; } };
  const amb = new Proxy(dep, { has: (t, k) => k in t || false, get: (t, k) => k === Symbol.unscopables ? undefined : t[k] });
  // só o fim da função (depois que o link foi achado) é exercitado: o começo consulta o New Corban
  const corpo = src.replace(/(async function f2LinkEspera\(env, P\) \{ const ag = Date\.now\(\); const dt = ag - \(\+P\.tSl \|\| 0\);)[\s\S]*?(\n  if \(\/\^https\?)/, '$1 const link = LK, stage = "";$2');
  if (corpo === src) throw new Error('recorte falhou');
  const fn = new Function('amb', 'LK', 'with (amb) { ' + corpo + ' return { f2LinkEspera, encLk, ENC_LK_RE }; }')(amb, LINK);
  const P = { fone: F, conv: '', banco: 'C6', proposta: '1', tSl: t0, st: 'slink' }; await fn.f2LinkEspera({ DB, ...env }, P); return { ...o, st: P.st, re: fn.ENC_LK_RE }; }
const M1 = 'cliente prefere esperar, recusou depois do contorno; não mandar o link agora';
let r = await roda({ mot: M1 }); ok('encerrado por recusa → link NÃO sai, nota, sem agente', r.env === 0 && r.nota === 1 && r.chama === 0 && r.st === 'fim');
r = await roda({ mot: M1, msgs: [{ autor: 'usuario', createdAt: new Date().toISOString(), t: 'mudei de ideia' }] }); ok('cliente escreveu depois → link não sai sozinho, agente chamado', r.env === 0 && r.chama === 1);
r = await roda({ mot: M1, leitura: 0 }); ok('conversa não lida → agente chamado', r.env === 0 && r.chama === 1);
r = await roda({}); ok('sem encerramento → link sai', r.env === 1);
r = await roda({ mot: 'já recebeu a resposta final, a nuvem vai mandar o link' }); ok('motivo que não é recusa → link sai', r.env === 1);
r = await roda({ mot: M1, tEnc: t0 - 864e5 }); ok('encerramento ANTIGO (antes da proposta) → link sai', r.env === 1);
r = await roda({ mot: M1, env: { ENC_LINK: '0' } }); ok('ENC_LINK = 0 desliga', r.env === 1);
const RE = r.re; for (const m of ['cliente recusou depois do contorno', 'retorno combinado para o dia 5', 'pediu para sair', 'cliente prefere esperar; parar os toques do link de amanha', 'desistiu']) ok('recusa: ' + m, RE.test(m));
for (const m of ['cliente aceitou, esperando o link do banco', 'já recebeu a resposta final', 'nada a fazer, esperar o link']) ok('não é recusa: ' + m, !RE.test(m));
ok('11 caminhos olham a marca (5 do link + PORT_K + REFIN_LKOBS + 2 da B917 + B985 + o lembrete da B1250)', s.split('await encLk(env,').length === 12);
const T = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2212b.json', import.meta.url), 'utf8'));
/* B828 (23/12) mexeu numa linha que o eng2212b tinha escrito (o 'janela fechada' do follow-up da manhã): o conferente lê o trecho já com a troca do B828 */
try { const T828 = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/b828.json', import.meta.url), 'utf8')); for (const x of T) for (const [a2, b2] of T828) if (x[1].includes(a2)) x[1] = x[1].replace(a2, () => b2); } catch (e) {}
let v = s; for (const [a, b] of [...T].reverse()) { ok('trecho novo 1 vez', v.split(b).length === 2); v = v.replace(b, () => a); } for (const [a, b] of T) { ok('trecho velho 1 vez', v.split(a).length === 2); v = v.replace(a, () => b); } ok('refeito = repositório', v === s);
new Function(s.replace('export default {', 'const W8={')); console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
