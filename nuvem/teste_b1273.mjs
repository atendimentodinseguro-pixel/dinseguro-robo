// Teste SEM ENVIO da B1273 (engenheiro 29/12, falha 5777): 'Cliente fora da política' é recusa do banco, não desistência. Dados inventados.
// uso: node --no-warnings nuvem/teste_b1273.mjs  (W8SRC=outra cópia)
import fs from 'node:fs'; const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 400)); } };
const i = src.indexOf('async function mot995('), l = src.slice(i, src.indexOf('\n', i));
const vai = (text, env = {}, lab = 'CANCELADA', source = 'API') => new Function('ncReq2', 'b995On', l + '\nreturn mot995;')(async () => ({ data: [{ source: 'API', status_label: lab, text: '28 - CANCELADO' }, { source, status_label: lab, text }] }), e => String(e.B995 || '1') !== '0')(env, 1);
const R = '28 - CANCELADO - Cliente fora da política de crédito. Estado de concessão do benefício não atendido. (2) | INCLUSAO PELA WEB';
let r = await vai(R); T('caso real: lê a recusa', /^CANCELADO - Cliente fora da política/.test(r) && /pol[íi]tica/i.test(r), r);
r = await vai('28 - CANCELADO - CLIENTE FORA DAS POLITICAS'); T('plural e sem acento', !!r, r);
r = await vai(R, { B1273: '0' }); T('B1273 = 0: como antes', r === '', r);
r = await vai('CANCELADO - reprovada a pedido do cliente'); T('pedido do cliente: não é recusa', r === '', r);
r = await vai('CANCELADO - Cliente fora da política. Cliente desistiu'); T('desistência junto: não é recusa', r === '', r);
r = await vai('CANCELADO - Operação reprovada por política interna'); T('a da B995 segue igual', !!r, r);
r = await vai(R, {}, 'ANDAMENTO'); T('outra etapa: não vale', r === '', r);
r = await vai(R, {}, 'CANCELADA', 'Alteracao'); T('linha que não é do banco: não vale', r === '', r);
r = await vai(R, { B995: '0' }); T('B995 = 0: desligada', r === '', r);
console.log('teste_b1273: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
