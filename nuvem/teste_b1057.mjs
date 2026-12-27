// Teste SEM ENVIO da B1057 e da B1058 (engenheiro 27/12, falhas 4668, 4669, 4667 e 4626). Dados inventados, funções reais. uso: node --no-warnings nuvem/teste_b1057.mjs (WORKER=outra cópia)
// Usa o mundo de mentira do teste_b950.mjs.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.WORKER || process.env.W8SRC || path.join(AQUI, 'worker.js');
const t950 = fs.readFileSync(path.join(AQUI, 'teste_b950.mjs'), 'utf8'), c1 = t950.indexOf('/* 1 — ler a ordem escrita */'); if (c1 < 0) throw new Error('teste_b950 mudou');
const base = t950.slice(0, c1).replace('export { ordensTx950,', 'export { MARCA, aumAceita, f2OfertaAgente, aumLe, ordensTx950,');
const corpo = base + String.raw`
db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)');
const S0 = BR(21, 19, 27), MK = W.MARCA, SIM = 'Separei opções para você. Me responde só com o número' + MK, VID = 'Deseja receber agora esse vídeo?\nSó me confirmar aqui qual opção prefere:\n⬇️', CRED = '👇 Escolha seu crédito: basta tocar no botão', m = (a, seg, x) => ({ a, t: S0 + seg * 1000, x });
const vai = async (ms, txt, o = {}) => { const M = mundo(Object.assign({ t: S0 + 30000, ms, env: o.env }, o)); let r; await Promise.race([W.f2Resposta(M.env, M.P, txt, M.io).then(x => { r = x; }).catch(e => { r = String(e); }), new Promise(z => setTimeout(z, o.esp || 2500))]); return { r, st: M.st(), n: M.cnt('b1058_menu'), ag: /pediu o Claude/.test(M.reg()) ? 1 : 0, tx: M.reg(), io: M.io.env9 }; };
const seg = x => x.st === 'gente' && x.n === 1 && x.ag === 1 && /MENU DO BOT/.test(x.tx) && !x.io.length, normal = x => x.n === 0 && x.io.some(y => /fazendo a sua proposta/.test(y)); let x;
x = await vai([m('usuario', -60, '9'), m('bot', -11, VID), m('bot', 0, SIM), m('usuario', 8, '1'), m('bot', 8.2, 'Olá! Gostaríamos de apresentar')], '1', { esp: 12000 }); T('caso 3120: não digita', seg(x), x);
x = await vai([m('usuario', -70, '1'), m('bot', -68, CRED), m('bot', 0, SIM), m('usuario', 2, '5'), m('bot', 2.1, 'Clique em um dos botões abaixo')], '5', { esp: 12000 }); T('caso 3003: agente com o motivo certo', seg(x), x);
x = await vai([m('bot', 0, SIM), m('bot', 5, VID), m('usuario', 90, '1')], '1', { esp: 12000 }); T('menu depois da simulação', seg(x), x);
x = await vai([m('bot', -11, VID), m('bot', 0, SIM), m('usuario', 90, '1')], '1'); T('leu com calma: aceite', normal(x), x);
x = await vai([m('bot', -30, VID), m('usuario', -20, '2'), m('bot', 0, SIM), m('usuario', 8, '1')], '1'); T('menu já respondido: aceite', normal(x), x);
x = await vai([m('bot', 0, SIM), m('usuario', 8, '1')], '1'); T('sem menu: aceite', normal(x), x);
x = await vai([m('bot', -11, VID), m('bot', 0, SIM), m('usuario', 8, 'Sim')], 'Sim'); T('Sim escrito: aceite', normal(x), x);
x = await vai([m('bot', -11, VID), m('bot', 0, SIM), m('atendente', 60, 'Quer fazer? Responde 1'), m('usuario', 120, '1')], '1'); T('o atendente perguntou depois: aceite', normal(x), x);
x = await vai([m('bot', -11, VID), m('bot', 0, SIM), m('usuario', 8, '1')], '1', { cai: 1 }); T('não leu a conversa: como antes', normal(x), x);
x = await vai([m('bot', -11, VID), m('bot', 0, SIM), m('usuario', 8, '1')], '1', { env: { B1058: '0' } }); T('B1058 = 0: como antes', normal(x), x);
const VEL = '6b2de70c' + 'a'.repeat(16), NOV = '6b3131b9' + 'b'.repeat(16);
const aum = async (cP, cA, o = {}) => { const M = mundo({ ms: [], env: o.env, P: Object.assign({ conv: cP, sid: 'depNOVO', semMargem: 1, oferta: { t: S0, itens: [{ n: 1, tipo: 'port', origem: 'Bradesco', contrato: '0123400000177', valor: 300, parcela: 50 }, { n: 2, tipo: 'aumento', valor: 1726.79, parcela: 38.82 }] } }, o.P || {}) }); const urls = [];
  db.prepare('INSERT OR REPLACE INTO aum VALUES (?,?,?,?)').run(F, 'junto', 0, JSON.stringify({ fone: F, fEnvio: F, sid: o.sA || 'depVELHO', conv: cA, cpf: CPF, nm: 'Fulano', st: 'junto', banco: 'FACTA', libOf: '1.726,79', parcOf: '38,82', esp: '41', idade: 61, marg: 38.82, mAum: 38.82, conta: {}, ficha: { nome: 'FULANO TESTE', nascimento: '01/01/1965', beneficio: '1234567890', renda: 1621 } }));
  const f0 = globalThis.fetch; globalThis.fetch = (u, op) => { if (/whatsapp\/message/.test(String(u))) urls.push(String(u) + ' ' + String((op || {}).body)); return /zapresponder|anthropic/.test(String(u)) ? f0(u, op) : new Promise(() => {}); };
  await Promise.race([(o.direto ? W.aumLe(M.env, F).then(A => W.aumAceita(M.env, A)) : W.f2OfertaAgente(M.env, M.P, [1, 2], M.io, false)).catch(e => { M.erro = String(e); }), new Promise(z => setTimeout(z, 4000))]); const A = JSON.parse(db.prepare('SELECT v FROM aum WHERE fone = ?').get(F).v); return { sid: A.sid, conv: A.conv, st: A.st, u: urls.filter(z => /pré-proposta do aumento/.test(z)).join('|'), n: M.cnt('b1057_conv'), er: M.erro }; };
let r = await aum(NOV, VEL); T('caso 3034: OFERTA TUDO → aumento na conversa nova', r.sid === 'depNOVO' && r.conv === NOV && /depNOVO/.test(r.u) && r.n === 1, r);
r = await aum(NOV, VEL, { direto: 1 }); T('aceite direto também', r.sid === 'depNOVO' && /depNOVO/.test(r.u), r);
r = await aum(VEL, NOV); T('a do aumento é a mais nova: fica', r.sid === 'depVELHO' && r.conv === NOV && r.n === 0, r);
r = await aum(NOV, NOV); T('mesma conversa: fica', r.sid === 'depVELHO' && r.n === 0, r);
r = await aum('bm:abc', VEL, { P: { conv: 'bm:abc', sid: 'bm:abc' }, direto: 1 }); T('pedido no Botmaker: fica', r.sid === 'depVELHO' && r.n === 0, r);
r = await aum(NOV, VEL, { env: { B1057: '0' } }); T('B1057 = 0: como antes', r.sid === 'depVELHO' && r.n === 0, r);
console.log('teste_b1057: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1057_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, WORKER: SRC }, encoding: 'utf8', timeout: 120000 }); } finally { fs.unlinkSync(arq); }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
