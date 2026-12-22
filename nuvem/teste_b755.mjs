// Teste SEM ENVIO da B755 (OFERTA AUMENTO para cliente sem margem que a nuvem não tem na memória). uso: node --no-warnings nuvem/teste_b755.mjs
import fs from 'node:fs';
const S = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '')); } };
const linha = ini => { const i = S.indexOf(ini); return S.slice(i, S.indexOf('\n', i)); };
const sem = new Function(linha('function f2Sem755(') + '; return f2Sem755;')();
const q = { fone: '5500999990000', conv: 'c1', Pv: null, bm: '', cz: { departamento: { _id: 'dep1' }, chatId: 'chat1' }, nomeC: 'MARIA TESTE', cpf: '00000000191', teste: false };
const r = sem({}, q, { margem: 0 });
T('Zap: departamento, envio e CPF', r.x.sid === 'dep1' && r.x.fEnvio === 'chat1' && r.x.cpf === q.cpf && r.x.conv === 'c1', r);
T('Botmaker: sid é a conversa', sem({}, { ...q, bm: 'abc', conv: 'bm:abc', cz: null }, {}).x.sid === 'bm:abc');
T('sem departamento → null', sem({}, { ...q, cz: null }, {}) === null);
// roda o bloco de verdade do pedido OFERTA AUMENTO
const i = S.indexOf("  if (/^OFERTA\\s+(?:DO\\s+)?AUMENTO"), j = S.indexOf('/* B676 (Stefany', i); const bloco = S.slice(i, j);
const roda = async (o) => { const h = { rem: 0, sem: 0, ofP: 0, nao: '' };
  const F = new Function('cmd', 'env', 'P', 'fone', 'conv', 'f4', 'nao', 'aumLe', 'f2Remonta', 'aumOfereceSem', 'log', 'aumCalc', 'aumOfereceP', 'fcFicha', 'fcPost', 'return (async () => {' + bloco + '\nreturn "passou"; })()');
  h.ret = await F('OFERTA AUMENTO', o.env || {}, o.P || null, 'f', 'c', '0000', async m => { h.nao = m; return 0; }, async () => o.A || null, async () => { h.rem++; return o.R; }, async () => { h.sem++; return o.saiu; }, async () => {}, () => ({ ok: true }), async () => { h.ofP++; return true; }); return h; };
const R = { erro: 'pela consulta de agora: sem margem', sem755: { x: {}, f: {} } }, Pok = { cpf: '1', ficha: { renda: '2000' } };
let h = await roda({ R, saiu: true }); T('sem memória + sem margem → oferta sai', h.ret === 1 && h.sem === 1 && !h.nao, h);
h = await roda({ R, saiu: false }); T('oferta não saiu → devolve o motivo', h.ret === 0 && /não saiu/.test(h.nao), h);
h = await roda({ R: { erro: 'não achei o CPF', sem755: null } }); T('sem CPF → motivo da consulta, sem oferta', h.sem === 0 && /não achei o CPF/.test(h.nao), h);
h = await roda({ R: { P: Pok } }); T('consulta com margem → caminho da B676', h.ofP === 1 && h.ret === 1, h);
h = await roda({ R, A: { st: 'link' } }); T('aumento em andamento → não consulta nem repete', h.rem === 0 && /já está em link/.test(h.nao), h);
h = await roda({ R, env: { B755: '0' } }); T('B755=0 → antigo', h.rem === 0 && /não tenho este cliente/.test(h.nao), h);
h = await roda({ P: Pok }); T('com memória → igual a antes', h.rem === 0 && h.ofP === 1, h);
console.log(`RESULTADO: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
