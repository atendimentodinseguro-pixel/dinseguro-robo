// Teste do B808: pedido do DAYCOVAL sem ficha → a nuvem busca a ficha antes de passar ao robô. Dados falsos. uso: TZ=UTC node --no-warnings nuvem/teste_b808.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const fn = nome => { const i = src.indexOf('async function ' + nome + '('); const j = src.indexOf('\nasync function ', i + 10); return src.slice(i, j); };
let fila = [], logs = [], refichas = 0, fichaOk = true;
const deps = { poeFila: async (e, q, o) => fila.push({ q, o }), f2Poe: async () => {}, f2Log: async () => {}, cntMais: async () => {}, log: async (e, t, m) => logs.push(m), portCabParte: () => '', f2Reficha: async (e, P) => { refichas++; if (!fichaOk) return 'o FullConsig não devolveu a ficha de novo'; P.ficha = { nome: 'MARIA DO TESTE', nascimento: '1970-01-01', beneficio: '1234567890' }; P.conta = null; P.fichaOk = 1; return ''; } };
const f2Repassa = new Function(...Object.keys(deps), fn('f2Repassa') + '\n; return f2Repassa;')(...Object.values(deps));
const novo = o => Object.assign({ st: 'gente', fone: '5521900000808', cpf: '00000000191', banco: 'DAYCOVAL', tent: ['DAYCOVAL'], lib: '5.000,00', parc: '120,00', prazo: '108', esp: '32', idade: 50 }, o);
let P = novo({}); fila = []; refichas = 0; await f2Repassa({}, P, 'aceite', 'teste');
T('A1 Daycoval sem ficha → busca a ficha e marca para o robô do portal', refichas === 1 && P.dcy765 === 1 && !!P.ficha && P.st === 'chrome', P);
T('A2 o pedido da fila leva a ficha (o robô 17.75 só pega assim)', fila.length === 1 && fila[0].q === 'aceitos' && fila[0].o.dcy765 === 1 && !!fila[0].o.ficha && fila[0].o.banco === 'DAYCOVAL', fila[0]);
P = novo({ ficha: { nome: 'X' } }); fila = []; refichas = 0; await f2Repassa({}, P, 'aceite', 'teste'); T('B1 já tem ficha → não busca de novo', refichas === 0 && P.dcy765 === 1);
fichaOk = false; P = novo({}); fila = []; refichas = 0; logs = []; await f2Repassa({}, P, 'aceite', 'teste'); T('C1 FullConsig não devolveu → segue pelo caminho antigo e registra o motivo', refichas === 1 && !P.dcy765 && fila.length === 1 && !fila[0].o.dcy765 && logs.some(m => /não consegui a ficha/.test(m)), { P, logs }); fichaOk = true;
P = novo({ banco: 'C6', tent: ['C6'] }); fila = []; refichas = 0; await f2Repassa({}, P, 'aceite', 'teste'); T('D1 outro banco → não mexe', refichas === 0 && !P.dcy765);
P = novo({}); refichas = 0; await f2Repassa({ B808: '0' }, P, 'aceite', 'teste'); T('E1 chave B808 = 0 desliga', refichas === 0 && !P.dcy765);
P = novo({}); refichas = 0; await f2Repassa({ B765: '0' }, P, 'aceite', 'teste'); T('E2 com a B765 desligada não busca', refichas === 0 && !P.dcy765);
console.log('B808: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
