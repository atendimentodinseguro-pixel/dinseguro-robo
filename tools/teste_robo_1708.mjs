// Teste do robô 17.08: o porteiro do Botmaker não pede CPF a quem já mandou (com qualquer pontuação) nem repete pedido de CPF sem resposta.
// Roda o bloco de verdade (tirado do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1708.mjs dinseguro-core.js
// Nomes, telefones e CPF aqui são de mentira (529.982.247-25 é o CPF de teste de sempre).
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('const NAO1596 = '); const b = s.indexOf('async function porteiro1480(chatId, texto)', a);
const BL = s.slice(a, b);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const H = 'ABCDEFGHIJ0123456789';
const PEDE = 'Boa noite! Tudo bem? 😊 Aqui é da Dinseguro.\n\nVi que você começou o seu atendimento com a gente. Para eu consultar a melhor condição para você, me manda por favor o número do seu CPF (só os números). Em poucos minutos eu te retorno com a simulação! 🙏';
const msg = (de, tx, min) => ({ from: de, creationTime: new Date(Date.now() - min * 60000).toISOString(), content: { text: tx } });
function mundo(itens, op) { op = op || {}; const gm = new Map(Object.entries(op.gm || {})); const J = v => JSON.parse(JSON.stringify(v)); const diarios = []; const abertos = [];
  const window = { dinsBmGet: async u => (/\/messages\?/.test(u) ? { j: { items: itens } } : { j: {} }), dinsAutoCpf: (h, c, n) => { abertos.push([h, c, n]); return true; } };
  const f = new Function('GM_getValue', 'GM_setValue', 'window', 'sessionStorage', 'diario', 'nuvem1280', 'fetch', BL + '\nreturn portNuvem1596;');
  const port = f((k, d) => (gm.has(k) ? J(gm.get(k)) : d), (k, v) => gm.set(k, J(v)), window, { getItem: () => op.papel || 'atendimento' }, (n, l) => diarios.push(n + ' ' + l), () => null, async () => ({ json: async () => ({ ok: 1 }) }));
  return { port, gm, diarios, abertos }; }
{ const m = mundo([msg('bot', 'Escolha uma das opções', 30), msg('user', '529_982-247-25', 10)]); const r = await m.port(H, PEDE);
  T('cliente já mandou o CPF com traço baixo → o pedido de CPF NÃO sai e a consulta é aberta', /JÁ mandou o CPF \(final 4725\)/.test(r) && m.abertos.length === 1 && m.abertos[0][0] === H && m.abertos[0][1] === '52998224725', { r, a: m.abertos });
  T('… e fica escrito no diário', m.diarios.some(l => /15\.96/.test(l) && /NÃO mandei/.test(l)), m.diarios); }
{ const m = mundo([msg('user', 'meu cpf é 529 982 247/25', 20)]); const r = await m.port(H, PEDE); T('CPF com espaço e barra também vale', /JÁ mandou o CPF/.test(r) && m.abertos.length === 1, r); }
{ const m = mundo([msg('user', '529_982-247-26', 10)]); const r = await m.port(H, PEDE); T('número com dígito errado não é CPF → o pedido sai', r === '' && !m.abertos.length, r); }
{ const m = mundo([msg('user', '529_982-247-25', 10)], { gm: { auto_ordens: { [H]: { hash: H, cpf: '52998224725' } } } }); const r = await m.port(H, PEDE); T('o robô já tem o CPF no pedido → esta trava não entra', !/JÁ mandou/.test(r) && !m.abertos.length, r); }
{ const m = mundo([msg('user', 'Oi', 3), msg('bot', 'Boa noite, Maria! 😊 Pra eu ver o valor certinho que o seu benefício libera, me passa o seu CPF? Só os números.', 1)]); const r = await m.port(H, PEDE);
  T('o agente pediu o CPF há 1 min e o cliente ainda não respondeu → o robô NÃO pede de novo', /CPF já foi pedido às/.test(r) && !m.abertos.length, r); }
{ const m = mundo([msg('bot', 'Para eu consultar, pode me informar o número do seu CPF?', 30), msg('user', 'como assim?', 5)]); const r = await m.port(H, PEDE); T('o cliente respondeu depois do pedido (sem CPF) → esta trava não segura', r === '', r); }
{ const m = mundo([msg('user', 'Oi', 3)]); const r = await m.port(H, PEDE); T('sem pedido anterior e sem CPF → o pedido sai (como antes)', r === '', r); }
{ const m = mundo([msg('user', '529_982-247-25', 10)], { gm: { cpf1708_off: 1 } }); const r = await m.port(H, PEDE); T('GM cpf1708_off = 1 → como antes', r === '' && !m.abertos.length, r); }
{ const m = mundo([msg('user', 'Oi', 3), msg('bot', 'me passa o seu CPF?', 1)], { gm: { cpf1708_off: 1 } }); const r = await m.port(H, PEDE); T('GM cpf1708_off = 1 → pedido repetido passa (como antes)', r === '', r); }
{ const m = mundo([msg('user', '529_982-247-25', 10)], { papel: 'vigia' }); const r = await m.port(H, PEDE); T('agente (papel vigia) não é segurado por esta trava', r === '' && !m.abertos.length, r); }
{ const m = mundo([msg('user', '529_982-247-25', 10)]); const r = await m.port(H, 'Recebi! Já estou consultando o seu CPF.'); T('mensagem que não é pedido de CPF não muda', r === '' && !m.abertos.length, r); }
{ const m = mundo([msg('user', '529_982-247-25', 200)]); const r = await m.port(H, PEDE); T('cliente parado há mais de 2 h → vale a trava antiga do modo seguro', /modo seguro/.test(r) && !m.abertos.length, r); }
console.log('\nROBÔ 17.08:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
