// Engenheiro 23/12: PORT_ERRO_AG — troca que falha na digitação chama o agente na hora.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const a = s.indexOf('async function portErroDig('), src = s.slice(a, s.indexOf('/* B799 — refaz fora do C6', a));
const kv = {}; let ch = [];
const fn = new Function('kvGet1438', 'kvPut1438', 'f2Pega', 'chamaClaude', 'log', src + ' return portErroDig;')(async (_, k) => kv[k], async (_, k, v) => { kv[k] = v; }, async () => ({ conv: 'c1', nome: 'Teste' }), async (...x) => { ch.push(x); }, async () => {});
const J = x => ({ cpf: '00000000191', fone: '5555999990000', aceite: 'SIM', estado: 'erro', erro: 'FACTA: Cliente fora das políticas de crédito', ops: [{ contratos: ['123'] }], ...x });
ok('banco recusou no envio → chama', await fn({}, J()) === 1 && ch.length === 1 && /fora das políticas/.test(ch[0][5]) && /123/.test(ch[0][5]) && ch[0][4] === 'c1');
ok('mesmo erro de novo → não repete', await fn({}, J()) === 0 && ch.length === 1);
ok('erro diferente (conta sem dígito) → chama', await fn({}, J({ erro: 'C6: dígito da conta obrigatório' })) === 1 && ch.length === 2);
ok('limite de requisições com a fila tentando → não chama', await fn({}, J({ erro: 'C6: 429 too many' })) === 0);
ok('limite na última tentativa → chama', await fn({}, J({ erro: 'C6: 429 too many', rl: 8 })) === 1);
ok('sem aceite (teste) → não chama', await fn({}, J({ aceite: '', erro: 'x1' })) === 0);
ok('troca digitada → não chama', await fn({}, J({ estado: 'digitado', erro: 'x2' })) === 0);
ok('chave 0 desliga', await fn({ PORT_ERRO_AG: '0' }, J({ erro: 'x3' })) === 0);
// o ponto de chamada de verdade (portJobs)
const i0 = s.indexOf("if (job.estado === 'erro' && /nenhum banco deu oferta"), corpo = s.slice(i0, s.indexOf('/* PORT_ERRO_AG */', i0));
const AF = Object.getPrototypeOf(async function () {}).constructor; const lig = new AF('job', 'D', corpo); const quem = async erro => { let q = ''; await lig({ estado: 'erro', erro }, { semOfertaDepois: async () => { q += 'S'; }, erroDig: async () => { q += 'E'; } }); return q; };
ok('sem oferta → só o aviso antigo', await quem('nenhum banco deu oferta') === 'S'); ok('erro na digitação → só o novo', await quem('FACTA: recusado') === 'E');
const T = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2312.json', import.meta.url), 'utf8'));
let v = s; for (const [x, y] of [...T].reverse()) { ok('trecho novo 1 vez', v.split(y).length === 2); v = v.replace(y, () => x); } for (const [x, y] of T) { ok('trecho velho 1 vez', v.split(x).length === 2); v = v.replace(x, () => y); } ok('refeito = repositório', v === s);
new Function(s.replace('export default {', 'const W8={')); console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
