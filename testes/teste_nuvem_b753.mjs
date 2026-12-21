// B753: ROBO digitar no Daycoval com pedido velho parado → fila de aceitos do robô
import fs from 'fs'; const s = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = s.indexOf("if ((!P || !P.cpf || (String(env.B753"); const j = s.indexOf('{', s.indexOf('F2_ROBDIG0', i)); const cond = s.slice(i + 3, j).trim().replace(/^\(/, '').replace(/\)$/, '');
const f = new Function('P', 'env', 'mm', 'return ' + cond + ';');
const mm = [0, 'Moacir (CPF 46878718104): digitar no Daycoval os R$ 2.134,64 em 108x de R$ 48,32'];
const r = [f({ cpf: '1', st: 'zelok' }, {}, mm), f({ cpf: '1', st: 'rob' }, {}, mm), f({ cpf: '1', st: 'feito' }, {}, mm), f({ cpf: '1', st: 'zelok' }, { B753: '0' }, mm), f(null, {}, mm)];
console.log(r); if (r.join() !== 'true,true,false,false,true') process.exit(1);
