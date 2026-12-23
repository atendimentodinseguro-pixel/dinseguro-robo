// Teste do B826 — invalidez com menos de 60 anos não cai na FACTA quando o banco da vez não dá oferta na digitação.
// uso: node --no-warnings nuvem/teste_b826.mjs
// Roda o código REAL de f2Digita e f2Prox (tirados do worker.js) com as vizinhas de mentira. Dados inventados.
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const pega = n => { const i = s.indexOf(n); if (i < 0) throw new Error('não achei ' + n); const f = s.indexOf('\n', i); let j = f; while (!/^(async function |function |const |\/\*)/.test(s.slice(j + 1, j + 20)) || /^\s/.test(s[j + 1])) { j = s.indexOf('\n', j + 1); if (j < 0) throw new Error('fim de ' + n); } return s.slice(i, j); };   // do começo da função até a próxima declaração no início de linha
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const F2_INVAL = ['04', '05', '06', '32', '33', '34', '51', '83', '92'];
function mundo(oferta) { const M = { sims: [], gente: [], logs: [], cnt: {} };
  const ctx = { F2_INVAL, F2_SEMM_BCO: /n[ãa]o possui margem|no_margin/i, f2Np: t => /perturbe|SEM COMISS/i.test(String(t || '')),
    f2Gente: async (e, P, m) => { M.gente.push(m); return 'gente'; }, f2ExtratoGuarda: async () => false, f2ContaUso: () => ({ bc: '341', ag: '1234', ct: '1234', dv: '5', tipo: 'CC', origem: 'teste' }), f2ContaSeq: async () => 0,
    ncTem1559: async () => '', b812On: () => false, b812Confere: async () => '', f2Reprov30: async () => [], f2NpSemBanco: () => false, f2NpCliente: async () => false,
    f2NcSimula: async (e, P) => { M.sims.push(P.banco); return { simulations: [{ rejection_reason: 'recusa inventada do ' + P.banco }] }; },
    f2Escolhe: (sims, banco) => (oferta && oferta === banco ? { PAROU_AQUI: 1 } : null),
    cntMais: async (e, k) => { M.cnt[k] = (M.cnt[k] || 0) + 1; }, f2Log: async (e, P, m) => { M.logs.push(m); }, log: async () => {}, numL2: v => +String(v).replace(/\./g, '').replace(',', '.') || 0 };
  const fn = new Function(...Object.keys(ctx), pega('function f2Prox(') + '\n' + pega('async function f2Digita(') + '\nreturn { f2Prox, f2Digita };');
  return Object.assign(M, fn(...Object.values(ctx))); }
const ped = o => Object.assign({ fone: '5511900000001', cpf: '00000000191', esp: '32', idade: 51, banco: 'C6', lib: '10.000,00', parc: '250,00', prazo: 108, fichaOk: 1, ficha: { nome: 'FULANO DE TESTE' } }, o || {});
const roda = async (o, env, oferta) => { const M = mundo(oferta); const P = ped(o); let r, erro = ''; try { r = await M.f2Digita(Object.assign({ F2_BANCOS: '1' }, env || {}), P, 'aceite'); } catch (e) { erro = String((e && e.message) || e); } return { M, P, r, erro }; };

// 0. o trecho mudou no código real e a chave existe
T('f2Digita passa a idade para a regra do próximo banco', /f2Prox\(feitos, inval, np826, \+P\.idade \|\| 0\)/.test(s));
T('chave B826 no código', s.includes("String(env.B826 || '1') !== '0'"));
T('nenhuma outra chamada de f2Prox sem a idade', (s.match(/f2Prox\([^;]*;/g) || []).filter(c => !/^f2Prox\(feitos, inval, np, idade\)/.test(c) && !/idade/.test(c) && !/v826 = /.test(s.slice(s.indexOf(c) - 8, s.indexOf(c)))).length === 0, (s.match(/f2Prox\([^;]*;/g) || []).map(c => c.slice(0, 70)));

// 1. o caso real: invalidez, 51 anos, C6 não deu oferta → NÃO simula na FACTA, devolve ao agente
let x = await roda();
T('invalidez 51 anos: só o C6 foi simulado (a FACTA não entra)', x.M.sims.join(',') === 'C6', x.M.sims);
T('devolveu ao agente com o motivo do C6 e a nota de não digitar na FACTA', x.M.gente.length === 1 && /C6 sem oferta pela API: recusa inventada do C6/.test(x.M.gente[0]) && /NÃO digitar na FACTA \(B826\)/.test(x.M.gente[0]) && /invalidez com 51 anos/.test(x.M.gente[0]), x.M.gente);
T('contador e registro', x.M.cnt.b826_semfacta === 1 && x.M.logs.length === 1 && /B826: invalidez com 51 anos → C6 não deu oferta/.test(x.M.logs[0]), [x.M.cnt, x.M.logs]);
T('bancos tentados guardados no pedido', (x.P.tent || []).join(',') === 'C6' && x.P.banco === 'C6' && !x.erro, [x.P.tent, x.P.banco, x.erro]);

// 2. idade em texto também vale
x = await roda({ idade: '59' }); T('invalidez "59" (texto): FACTA não entra', x.M.sims.join(',') === 'C6' && x.M.cnt.b826_semfacta === 1, x.M.sims);

// 3. invalidez com 60 anos ou mais: igual a antes (C6 → FACTA)
x = await roda({ idade: 60 }); T('invalidez 60 anos: C6 → FACTA, como antes', x.M.sims.join(',') === 'C6,FACTA' && !x.M.cnt.b826_semfacta && !/B826/.test(x.M.gente[0] || ''), [x.M.sims, x.M.gente]);
x = await roda({ idade: 72 }); T('invalidez 72 anos: C6 → FACTA, como antes', x.M.sims.join(',') === 'C6,FACTA' && !x.M.cnt.b826_semfacta, x.M.sims);

// 4. idade desconhecida: igual a antes (a regra deixa a FACTA)
x = await roda({ idade: 0 }); T('invalidez sem idade: C6 → FACTA, como antes', x.M.sims.join(',') === 'C6,FACTA' && !x.M.cnt.b826_semfacta, x.M.sims);
x = await roda({ idade: undefined }); T('invalidez com idade vazia: C6 → FACTA, como antes', x.M.sims.join(',') === 'C6,FACTA' && !x.M.cnt.b826_semfacta, x.M.sims);

// 5. quem não é invalidez: igual a antes, em qualquer idade
x = await roda({ esp: '41', idade: 51 }); T('aposentadoria por idade, 51 anos: C6 → FACTA → QUALIBANK, como antes', x.M.sims.join(',') === 'C6,FACTA,QUALIBANK' && !x.M.cnt.b826_semfacta && !/B826/.test(x.M.gente[0] || ''), x.M.sims);
x = await roda({ esp: '21', idade: 40, banco: 'FACTA' }); T('pensão, começa na FACTA: FACTA → C6 → QUALIBANK, como antes', x.M.sims.join(',') === 'FACTA,C6,QUALIBANK' && !x.M.cnt.b826_semfacta, x.M.sims);

// 6. invalidez abaixo de 60 que começa em outro banco: pula a FACTA e tenta o C6
x = await roda({ banco: 'DAYCOVAL', idade: 45 }); T('invalidez 45 anos, começa no Daycoval: vai para o C6, não para a FACTA', x.M.sims.join(',') === 'DAYCOVAL,C6' && x.M.cnt.b826_semfacta === 2 && /NÃO digitar na FACTA/.test(x.M.gente[0] || ''), [x.M.sims, x.M.gente, x.M.cnt]);   // conta 2: a FACTA ficou de fora depois do Daycoval e depois do C6
x = await roda({ banco: 'DAYCOVAL', idade: 45 }, {}, 'C6'); T('… e se o C6 dá oferta, segue a digitação no C6 (não devolve ao agente por causa do B826)', x.M.sims.join(',') === 'DAYCOVAL,C6' && x.M.gente.length === 0 && x.P.banco === 'C6' && x.M.cnt.b826_semfacta === 1, [x.M.sims, x.M.gente, x.erro]);   // depois da oferta o código real segue para a digitação (fora deste teste)

// 7. Não Perturbe com invalidez: já não ia a banco nenhum — continua igual, sem contar B826
T('regra pura: invalidez 51, Não Perturbe → nenhum banco (com e sem idade)', mundo().f2Prox(['C6'], true, true, 51) === '' && mundo().f2Prox(['C6'], true, true) === '');
T('regra pura: invalidez 51 → C6 primeiro; com o C6 feito → nenhum', mundo().f2Prox(['DAYCOVAL'], true, false, 51) === 'C6' && mundo().f2Prox(['C6'], true, false, 51) === '');
T('regra pura: invalidez 60 → FACTA', mundo().f2Prox(['C6'], true, false, 60) === 'FACTA');

// 8. banco sem liberar a troca de banco (F2_BANCOS desligado): nunca troca, igual a antes
x = await roda({}, { F2_BANCOS: '0' }); T('sem F2_BANCOS: só o banco do pedido, sem contar B826', x.M.sims.join(',') === 'C6' && !x.M.cnt.b826_semfacta && !/B826/.test(x.M.gente[0] || ''), [x.M.sims, x.M.gente]);

// 9. chave de desligar: volta ao de antes (invalidez 51 → FACTA)
x = await roda({}, { B826: '0' }); T('B826 = 0: volta ao de antes (C6 → FACTA)', x.M.sims.join(',') === 'C6,FACTA' && !x.M.cnt.b826_semfacta && !/B826/.test(x.M.gente[0] || ''), [x.M.sims, x.M.gente]);

console.log('teste_b826 ' + ok + '·' + er); process.exit(er ? 1 : 0);
