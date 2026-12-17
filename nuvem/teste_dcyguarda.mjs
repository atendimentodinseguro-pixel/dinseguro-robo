// Teste do DCY_GUARDA (Stefany 17/12 19:28): recusa do Daycoval guardada por CPF + robô sem sinal avisa na hora. Dados INVENTADOS (CPF fictício válido).
// uso: node --no-warnings nuvem/teste_dcyguarda.mjs
import fs from 'node:fs';
const nomes = ['kvGet1438', 'kvPut1438', 'roboSemSinal', 'nvNota', 'f2Log', 'avisaNtfy', 'naoMexe', 'f2Pega', 'log', 'poeFila', 'chamaClaude', 'f2Repassa', 'horaBR'];
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {').replace(/\bconst f2Log =/, 'let f2Log =').replace(/\bconst horaBR =/, 'let horaBR =') +
  '\nexport { dcyBarra, dcyRecGrava, dcySemRobo, DCY_REC_MOT, agFaz };\nexport function __stub(n, f) { switch (n) {' + nomes.map(n => `case '${n}': ${n} = f; break;`).join(' ') + '} }\n';
const tmp = new URL('./.tmp_dcyguarda.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const CPF = '11144477735';
let KV = {}, NOTAS = [], AVISOS = [], LOGS = [], FILA = [], CHAMA = [], REPASSA = [], MORTO = 0;
const zera = () => { KV = {}; NOTAS = []; AVISOS = []; LOGS = []; FILA = []; CHAMA = []; REPASSA = []; MORTO = 0; };
W.__stub('kvGet1438', async (e, k) => KV[k] || null); W.__stub('kvPut1438', async (e, k, v) => { KV[k] = v; });
W.__stub('roboSemSinal', async () => MORTO); W.__stub('nvNota', async (env, P, t) => { NOTAS.push(t); }); W.__stub('f2Log', async (env, P, t) => { LOGS.push(t); });
W.__stub('avisaNtfy', async (e, t, d) => { AVISOS.push(t + ' | ' + d); return true; }); W.__stub('horaBR', () => 12);
W.__stub('naoMexe', async () => false); W.__stub('log', async (env, k, t) => { LOGS.push(t); }); W.__stub('poeFila', async (env, q, o) => { FILA.push([q, o]); });
W.__stub('chamaClaude', async (...a) => { CHAMA.push(a[5]); }); W.__stub('f2Repassa', async (env, P) => { REPASSA.push(P.cpf); return true; });
const env = {};

// 1) sem recusa guardada → passa
zera(); T('sem recusa → dcyBarra vazio', (await W.dcyBarra(env, CPF, 'digitar no Daycoval')) === '');
// 2) recusa guardada → barra, com a data e o motivo
zera(); await W.dcyRecGrava(env, CPF, 'CPF fora da política de crédito - 04', 'teste'); const b = await W.dcyBarra(env, CPF, 'digitar no Daycoval');
T('recusa guardada → barra', /JÁ RECUSOU/.test(b) && /fora da política de crédito - 04/.test(b) && /CONFERIDO/.test(b), b);
T('chave dcyrec_<cpf>', !!KV['dcyrec_' + CPF], Object.keys(KV));
// 3) CONFERIDO passa; DCY_GUARDA=0 desliga
T('CONFERIDO passa', (await W.dcyBarra(env, CPF, 'digitar no Daycoval CONFERIDO')) === '');
T('DCY_GUARDA=0 desliga', (await W.dcyBarra({ DCY_GUARDA: '0' }, CPF, 'x')) === '');
// 4) robô sem sinal → aviso à Stefany na hora + nota; com sinal → nada
zera(); MORTO = 0; const P = { fone: '5531900000000', cpf: CPF, nm: 'TESTE', lib: '10.000,00', parc: '229,00', prazo: '108', tent: ['DAYCOVAL', 'C6'] };
T('robô vivo → nada', (await W.dcySemRobo(env, P)) === 0 && !AVISOS.length && !NOTAS.length);
zera(); MORTO = 360; T('robô sem sinal → 1', (await W.dcySemRobo(env, P)) === 1);
T('Stefany avisada na hora com SEM SINAL', AVISOS.length === 1 && /SEM SINAL há 360 min/.test(AVISOS[0]) && /DAYCOVAL PELA TELA/.test(AVISOS[0]), AVISOS);
T('nota manda não prometer link', NOTAS.length === 1 && /NÃO diga que a proposta "já está sendo feita"/.test(NOTAS[0]), NOTAS);
zera(); MORTO = 360; T('DCY_GUARDA=0 → sem aviso', (await W.dcySemRobo({ DCY_GUARDA: '0' }, P)) === 0 && !AVISOS.length);
// 5) comando do agente RECUSA DAYCOVAL grava; CPF inválido devolve
zera(); W.__stub('f2Pega', async () => null);
let r = await W.agFaz(env, '5531900000000', '0123456789abcdef01234567', 'RECUSA DAYCOVAL 111.444.777-35 CPF fora da política de crédito - 04');
T('RECUSA DAYCOVAL grava', r === 1 && KV['dcyrec_' + CPF] && /política/.test(JSON.parse(KV['dcyrec_' + CPF]).mot), KV);
zera(); r = await W.agFaz(env, '5531900000000', '0123456789abcdef01234567', 'RECUSA DAYCOVAL 111.444.777-00');
T('RECUSA DAYCOVAL com CPF inválido → devolve', r === 0 && !Object.keys(KV).some(k => /^dcyrec_/.test(k)));
// 6) ROBO digitar no Daycoval com pedido guardado e recusa → volta ao agente, não vai para a fila
zera(); await W.dcyRecGrava(env, CPF, 'CPF fora da política de crédito - 04', 'teste');
W.__stub('f2Pega', async () => ({ fone: '5531900000000', cpf: CPF, st: 'sim', marg: 700, lib: '28.510,79', parc: '647,00', conv: '0123456789abcdef01234567', tent: ['C6'] }));
r = await W.agFaz(env, '5531900000000', '0123456789abcdef01234567', 'ROBO: WILLIAN TESTE (CPF 111.444.777-35): digitar no Daycoval os R$ 28.510,79 em 108x de R$ 647,00 que ele aceitou');
T('ROBO Daycoval com recusa → devolvido', r === 0 && REPASSA.length === 0, { r, REPASSA });
T('agente chamado com o motivo da recusa', CHAMA.some(m => /JÁ RECUSOU/.test(String(m))), CHAMA);
zera(); await W.dcyRecGrava(env, CPF, 'CPF fora da política de crédito - 04', 'teste');
r = await W.agFaz(env, '5531900000000', '0123456789abcdef01234567', 'ROBO: WILLIAN TESTE (CPF 111.444.777-35): digitar no Daycoval os R$ 28.510,79 em 108x de R$ 647,00 que ele aceitou CONFERIDO');
T('ROBO Daycoval com CONFERIDO → vai para a fila', r === 1 && REPASSA.length === 1, { r, REPASSA });
zera(); MORTO = 400;
r = await W.agFaz(env, '5531900000000', '0123456789abcdef01234567', 'ROBO: WILLIAN TESTE (CPF 111.444.777-35): digitar no Daycoval os R$ 28.510,79 em 108x de R$ 647,00 que ele aceitou');
T('sem recusa e robô sem sinal → fila + aviso na hora + nota', r === 1 && REPASSA.length === 1 && AVISOS.length === 1 && NOTAS.some(n => /SEM SINAL/.test(n)), { r, REPASSA, AVISOS, NOTAS });
console.log('DCY_GUARDA:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
