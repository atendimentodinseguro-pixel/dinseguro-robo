// Teste SEM ENVIO da B1432 (engenheiro 31/12): TELEFONE CERTO <cpf> <telefone> com telefone de 11 números. Roda o próprio trecho do comando. uso: node nuvem/teste_b1432.mjs  (W8SRC=outra cópia). CPF e telefones inventados.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url), 'utf8');
const fim = src.indexOf('/* FONE_ATEND */', src.indexOf('do pedido TELEFONE CERTO não é válido (DDD + número)')), ini = src.lastIndexOf('if ((mm = ', src.indexOf('^TELEFONE\\s+(?:CERTO', fim - 1500));
let G = null; const so2 = x => String(x || '').replace(/\D/g, '');
const cpfOk = c => { c = so2(c); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; for (const n of [9, 10]) { let s = 0; for (let i = 0; i < n; i++) s += +c[i] * (n + 1 - i); if ((s * 10) % 11 % 10 !== +c[n]) return false; } return true; };
const roda = async (cmd, env = {}) => { G = null; const r = await new Function('env', 'cmd', 'so2', 'cpfOk', 'nao', 'atfoneGrava', 'let mm; return (async () => { ' + src.slice(ini, fim) + ' return "outro"; })();')(env, cmd, so2, cpfOk, m => 'NAO ' + m, async (e, c, t) => { if (!/^55\d{10,11}$/.test(t)) return false; G = c + '|' + t; return true; }); return { r, G }; };
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const C = '11144477735', F = '11144477735|5511900005555';
for (const [n, x] of [['formato do manual, 11 números', C + ' 11900005555'], ['com 55', C + ' 5511900005555'], ['com TEL', C + ' TEL 11900005555'], ['CPF com pontos', '111.444.777-35 11900005555'], ['CPF com espaço no fim', '111444777 35 11900005555'], ['telefone com parênteses', C + ' (11) 90000-5555'], ['com traço no meio', C + ' - 11900005555'], ['com CPF escrito', 'CPF ' + C + ' +55 11 90000-5555']]) { const z = await roda('TELEFONE CERTO ' + x); T(n, z.r === 1 && z.G === F, z); }
let z = await roda('TELEFONE CERTO ' + C + ' 1130005555'); T('telefone fixo de 10 números', z.G === C + '|551130005555', z);
z = await roda('TELEFONE CERTO 11144477736 11900005555'); T('CPF errado segue recusado', /^NAO o CPF/.test(z.r) && !z.G, z);
z = await roda('TELEFONE CERTO ' + C); T('sem telefone: não grava', !z.G, z);
z = await roda('CONSULTAR CPF ' + C); T('outro comando não entra', z.r === 'outro', z);
z = await roda('TELEFONE CERTO ' + C + ' 11900005555', { B1432: '0' }); T('B1432 = 0: o defeito de antes', /^NAO/.test(z.r), z);
console.log('teste_b1432: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
