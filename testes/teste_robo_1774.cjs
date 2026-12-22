// 17.74: ordem de averbar do C6 continua conferindo enquanto a atividade é AG DESBLOQ BNF / AGUARDA DESBLOQ / bloqueado / consulta margem
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
const m = src.match(/const ESP1774 = (\/.*?\/i);/); const RE = eval(m[1]);
const sim = ['AG DESBLOQ BNF', 'AGUARDA DESBLOQ BNF', 'AGUARDA DESBLOQ ENTR', 'BENEFICIO BLOQUEADO', 'CONSULTA MARGEM'], nao = ['AGUARDA ANUENCIA', 'AGUARDA AVERB PORT', 'ANALISE CREDITO', 'INTEGRADA', 'AVERBADA'];
let er = 0; sim.forEach(x => { if (!RE.test(x)) { er++; console.log('devia esperar:', x); } }); nao.forEach(x => { if (RE.test(x)) { er++; console.log('não devia esperar:', x); } });
if (!src.includes("ESP1774.test(String(L.ativ || ''))) { const n74")) { er++; console.log('busca sem 17.74'); }
if (!src.includes("const aindaAverbe = /^AVERBE JA$/i.test((L.ativ || '').trim()) || (!+GM_getValue('v1774_off', 0) && ESP1774")) { er++; console.log('conf sem 17.74'); }
if (!/const VERSAO = '17\.7[4-9]'/.test(src)) { er++; console.log('versão'); }
console.log('17.74:', er ? er + ' erro(s)' : 'ok'); process.exit(er ? 1 : 0);
