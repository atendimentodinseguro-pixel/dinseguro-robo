// Teste SEM ENVIO da B1006 (engenheiro 26/12, falha 4511): "Cliente com 60 anos ou mais - aprovado" no AJUSTE DE MARGEM não é proposta aprovada. Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1006.mjs [worker]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1006-')), 'w.mjs');
fs.writeFileSync(tmp, fs.readFileSync(arq, 'utf8').replace('export default {', 'const WORKERT = {') + '\nexport { evoFase, acAprovado, ncObsTxt }; export const poeEnv = e => { ENV892 = e; };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 400)); } };
const ID = '145 - AJUSTE DE MARGEM - Cliente com 60 anos ou mais - aprovado. | AUTORIZADO';
const fase = tx => (W.evoFase(tx) || [''])[0], ap = d => W.acAprovado({}, { data: { bank_reference: { bank_status_description: d } } });
const obs = async L => { globalThis.__nc822 = { t: 0, n: 0 }; globalThis.fetch = async () => new Response(JSON.stringify({ data: L.map(text => ({ source: 'API', text })) }), { status: 200, headers: { 'content-type': 'application/json' } }); return W.ncObsTxt({ NC_TOKEN: 'n' }, 1); };
let r = fase(ID); T('evolução: idade no ajuste de margem não é fase', r === '', r);
T('acompanhamento: não é aprovado', !ap(ID));
r = await obs([ID]); T('observações: não manda dar o aviso, mas mostra o texto', /AJUSTE DE MARGEM/.test(r) && !/isso é APROVADO/.test(r), r);
r = await obs([ID, 'INCONSISTENCIA DATAPREV - AUTORIZADO']); T('com aprovação de verdade junto → continua aprovado', /isso é APROVADO/.test(r), r);
T('Dataprev autorizado continua', fase('DATAPREV - AUTORIZADO') === 'aprovado' && ap('DATAPREV - AUTORIZADO'));
T('"Proposta aprovada" continua', fase('Proposta aprovada') === 'aprovado' && ap('Proposta aprovada'));
T('a mesma frase fora do ajuste de margem: como era', fase('215 - AGUARDA AVERBACAO - Cliente com 60 anos ou mais - aprovado') === 'aprovado');
W.poeEnv({ B1006: '0' }); T('B1006 = 0 → como era', fase(ID) === 'aprovado' && ap(ID));
console.log('teste_b1006: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
