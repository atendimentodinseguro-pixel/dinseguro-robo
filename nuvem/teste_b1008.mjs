// Teste SEM ENVIO da B1008 (engenheiro 26/12, falha 4516): a nota diz a oferta que saiu, não "simulação R$ 0,00". Dados inventados, função real. uso: node --no-warnings nuvem/teste_b1008.mjs [worker]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const arq = process.argv[2] || new URL('./worker.js', import.meta.url).pathname, tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b1008-')), 'w.mjs');
const src = fs.readFileSync(arq, 'utf8'); fs.writeFileSync(tmp, src.replace('export default {', 'const WORKERT = {') + '\nexport { f2NotaSim };\n'); const W = await import(tmp);
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i)); } };
const Z = { lib: '0,00', parc: '0,00', prazo: '108', banco: 'FACTA', semMargem: 1, oferta: { itens: [{ tipo: 'port', valor: 1234.5 }, { tipo: 'refin', valor: '900,00' }] } };
let r = W.f2NotaSim({}, Z); T('só troca → diz a troca', !/simulação R\$ 0,00/.test(r) && /port R\$ 1\.234,50/.test(r) && /refin R\$ 900,00/.test(r), r);
r = W.f2NotaSim({ B1008: '0' }, Z); T('B1008 = 0 → como era', r === 'simulação R$ 0,00 (FACTA, 108x de R$ 0,00)', r);
r = W.f2NotaSim({}, Object.assign({}, Z, { lib: '4.000,00', parc: '90,00' })); T('com empréstimo novo → igual a antes', r === 'simulação R$ 4.000,00 (FACTA, 108x de R$ 90,00)', r);
r = W.f2NotaSim({}, { lib: '0,00', parc: '0,00', banco: '', prazo: '' }); T('sem itens → igual a antes', r === 'simulação R$ 0,00 (FACTA, 108x de R$ 0,00)', r);
T('a nota da simulação usa a função', /nvNota\(env, P, f2NotaSim\(env, P\) \+ ' enviada — esperando o cliente/.test(src));
console.log('teste_b1008: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
