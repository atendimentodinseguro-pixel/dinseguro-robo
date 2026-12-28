// Teste da B1152 (IN100 "Bloqueado pelo beneficiário → Desbloqueado" não é fase de desbloqueio e encerra a guardada). uso: node --no-warnings nuvem/teste_b1152.mjs (W8SRC=outra cópia)
import fs from 'node:fs'; import os from 'node:os';
const SRC = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8'), ARQ = os.tmpdir() + '/worker_b1152_' + process.pid + '.mjs';
fs.writeFileSync(ARQ, SRC.replace('export default {', 'const W1152 = {') + '\nexport { evoFase755, livreTop929 };\n'); const W = await import(ARQ); fs.unlinkSync(ARQ);
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const L = 'IN100 (Qualibank, consulta de 27/12/2026 15:38): situação do benefício Bloqueado pelo beneficiário → Desbloqueado.', B = 'IN100 (Qualibank, consulta de 21/12/2026 16:51): situação do benefício sem situação → Bloqueado pelo beneficiário.', V = 'IN100 (Qualibank, consulta de 28/12/2026 09:00): situação do benefício Desbloqueado → Bloqueado pelo beneficiário.';
const f = (tx, e = {}) => (W.evoFase755(e, tx) || [])[0];
T('caso real: não é desbloqueio', f(L) === undefined); T('com -> também', f(L.replace('→', '->')) === undefined);
T('bloqueado depois da seta continua', f(B) === 'desbloqueio'); T('bloqueou de novo continua', f(V) === 'desbloqueio');
T('chave 0 volta ao de antes', f(L, { B1152: '0' }) === 'desbloqueio');
T('liberado mais novo encerra a fase', !!W.livreTop929({}, [{ t: 2, tx: L }, { t: 1, tx: B }], {})); T('retorno neutro por cima não esconde', !!W.livreTop929({}, [{ t: 3, tx: 'AGUARDA AVERBACAO' }, { t: 2, tx: L }], {}));
T('bloqueio mais novo segue valendo', !W.livreTop929({}, [{ t: 3, tx: V }, { t: 2, tx: L }], {})); T('chave 0 não encerra', !W.livreTop929({ B1152: '0' }, [{ t: 2, tx: L }], {}));
console.log(`B1152: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
