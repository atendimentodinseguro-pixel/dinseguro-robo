// 17.68: a retomada da DOCUMENTAÇÃO do C6 acha o pedido pelo id ou pelo número da proposta
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const i = src.indexOf('const FDtodas68'); const j = src.indexOf('if (!itC && !+GM_getValue', i); const trecho = src.slice(i, j);
const acha = (FD, fila, cont) => new Function('FD', 'GM_getValue', 'cont46', trecho + '; return itC;')(FD, (k, d) => (k === 'doc_fila' ? fila : 0), cont46 = cont);
let cont46;
const fila = [{ id: '980000001_b', num: '980000001', banco: 'C6', t: 2 }, { id: '980000002_a', num: '980000002', banco: 'C6', t: 1 }];
const r1 = acha([fila[1]], fila, { id: '980000002_a', num: '980000002' });        // mesmo id
const r2 = acha([], fila, { id: '980000001_a', num: '980000001' });               // id antigo + proposta pausada
const r3 = acha([], fila, { id: 'x', num: '980000009' });                          // sumiu mesmo
console.log(r1 && r1.id, '|', r2 && r2.id, '|', r3 || 'nada'); if (!r1 || r1.id !== '980000002_a' || !r2 || r2.id !== '980000001_b' || r3) process.exit(1);
