// Teste da B1370 — a nota da consulta IN100 não faz a régua achar que falta a anuência. Função REAL da nuvem, banco de mentira; dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1370.mjs  (W8SRC=<arquivo> testa outra cópia)
import fs from 'node:fs';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = '/tmp/w1370_' + process.pid + '.mjs', TEM = /B1370/.test(SRC);
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1370 = {') + '\nexport { W1370, anu1217 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, a, b) => { if (a === b) ok++; else { er++; console.log('ERRO:', n, 'veio', JSON.stringify(a), 'esperado', JSON.stringify(b)); } };
const f = (L, o) => W.anu1217(Object.assign({ DB: { prepare: () => ({ bind: () => ({ all: async () => ({ results: L.map(tx => ({ tx })) }) }) }) } }, o || {}), { num: 'QUA0000000001', id: '1' });   // L: da mais nova para a mais velha
const LIVRE = 'IN100 (Qualibank, consulta de 27/12/2026 14:56): situação do benefício Bloqueado pelo beneficiário → Desbloqueado. Margem livre R$ 10,00; cartão consignado R$ 0,00.', PRESO = 'IN100 (Qualibank, consulta de 24/12/2026 09:12): situação do benefício sem situação → Bloqueado pelo beneficiário.';
const FEITA = 'Anuência da Portabilidade - Anuência confirmada pelo beneficiário', FEITA2 = 'Aguardando Retorno da CIP - Anuência Confirmada', PEDE = 'Anuência da Portabilidade - Aguardando Confirmação - Data limite 29/12/2026', BLOQ = 'Aguardando Retorno da CIP - Benefício Bloqueado';
T('1 o caso real: desbloqueou depois de confirmar a anuência', await f([LIVRE, FEITA2, FEITA, PEDE, PRESO, BLOQ]), TEM ? 'ok' : 'falta');
T('2 com a chave desligada, como antes', await f([LIVRE, FEITA2, FEITA], { B1370: '0' }), 'falta');
T('3 desbloqueou, mas o banco ainda pede a anuência', await f([LIVRE, PEDE, BLOQ]), 'falta');
T('4 desbloqueou, e o banco ainda mostra bloqueado', await f([LIVRE, BLOQ]), 'falta');
T('5 anuência confirmada e a consulta mais nova diz bloqueado (o INSS bloqueia de novo)', await f([PRESO, FEITA]), 'ok');
T('6 só a consulta, bloqueado: como antes, não sei', await f([PRESO]), '');
T('7 só a consulta, desbloqueado: não sei', await f([LIVRE]), TEM ? '' : 'falta');
T('8 duas consultas: vale a mais nova', await f([LIVRE, PRESO]), TEM ? '' : 'falta');
T('9 sem consulta: anuência feita', await f([FEITA2, FEITA, PEDE]), 'ok');
T('10 sem consulta: anuência pedida', await f([PEDE, BLOQ]), 'falta');
T('11 nada fala de anuência', await f(['Aguardando Retorno da CIP', '261']), '');
T('12 nenhuma linha', await f([]), '');
console.log('B1370:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
