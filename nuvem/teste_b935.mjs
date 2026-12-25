// Teste da B935: alarmes falsos da B829 (link refeito) e da conferência do toque do zelador. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b935.mjs
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const tmp = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'b935-')), 'w.mjs');
fs.writeFileSync(tmp, SRC.replace('export default {', 'const W935 = {') + '\nexport { desac829, b829Fp' + (SRC.includes('async function zelOutra935') ? ', zelOutra935' : '') + ' };\n');
const W = await import(tmp); let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const d = (tx, env = {}, nota = 0) => W.desac829(W.b829Fp(env, tx, nota), nota);
const LK = 'https://signer.exemplo.io/abc', BOA = 'Já está aqui o link certo 👇\n\n' + LK + '\n\nVale só *este* contrato, pode desconsiderar o link anterior. Quer fazer agora?';
T('link novo + anterior: não acusa', d(BOA) === null, d(BOA));
T('chave desliga', d(BOA, { B935: '0' })?.g === 2);
T('sem link novo: acusa', d('Pode desconsiderar o link anterior.')?.g === 2);
T('só vídeo não é link novo', d('Pode desconsiderar o link anterior. https://youtu.be/x')?.g === 2);
T('sem "anterior": acusa', d(LK + ' pode desconsiderar o link')?.g === 2);
T('proposta: acusa', d(LK + ' pode desconsiderar a proposta')?.g === 2);
T('outra fala contra a venda continua', d(BOA + ' Mas não compensa.')?.g === 2);
T('segunda fala do link continua', d(BOA + ' Pode desconsiderar esse link.')?.g === 2);
if (SRC.includes('async function zelOutra935')) {   /* parte do zelador: só quando for aplicada (espera o OK) */
const AG = Date.UTC(2026, 11, 25, 18, 24), F = '5511900000001', F2 = '551100000001';
const roda = async (msgs2, erro) => { const ped = []; globalThis.fetch = async (u, o) => { u = String(u); ped.push((o && o.method) || 'GET'); if (erro) return new Response('x', { status: 500 }); let j = {}; if (u.endsWith('/chatId/' + F)) j = { conversation: { _id: 'c1' } }; else if (u.endsWith('/chatId/' + F2)) j = { conversations: [{ _id: 'c2' }] }; else if (u.includes('/c2/messages')) j = { messages: msgs2 }; return new Response(JSON.stringify(j)); }; return { r: await W.zelOutra935({ ZR_API_KEY: 'k' }, F, 'c1', AG), ped }; };
const m = (autor, s) => ({ autor, createdAt: new Date(AG + s * 1000).toISOString() });
let R = await roda([m('bot', 5)]); T('acha o toque na conversa sem o 9', R.r === 'c2', R); T('só lê', R.ped.every(x => x === 'GET'));
T('mensagem velha não vale', (await roda([m('bot', -600)])).r === ''); T('fala do cliente e nota não valem', (await roda([m('usuario', 5), m('comentario', 5)])).r === ''); T('API fora: vazio', (await roda([], 1)).r === '');
T('ligada na conferência do toque', SRC.includes("viu2 = await zelOutra935(env, r.fone, String(c._id), ag)"));
}
console.log('B935: ' + ok + ' certos, ' + er + ' errados'); process.exit(er ? 1 : 0);
