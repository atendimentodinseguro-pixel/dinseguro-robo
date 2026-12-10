// Teste dos dois trechos novos do robô 16.96 (encerramento pelo agente; quadro sem ATRASADO falso). Uso: node tools/teste_robo_1696.mjs dinseguro-core.js
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2], 'utf8');
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, JSON.stringify(d)); } };
// R2b
const a = s.indexOf("if (j && j.enc) { try { const mot96"); const b = s.indexOf("/* 16.96 (10/12): caso que o agente da nuvem encerrou", a); const trecho = s.slice(a, b);
const roda = (O, alvo, j) => { const st = { O: JSON.parse(JSON.stringify(O)), canc: [], dia: [], grav: 0 }; const GM_getValue = (k, d) => k === 'auto_ordens' ? st.O : d; const GM_setValue = (k, v) => { if (k === 'auto_ordens') { st.O = v; st.grav++; } }; const window = { dinsReguaCancelar: (h, m) => st.canc.push([h, m]) }; const diario = (n, t) => st.dia.push(t); new Function('GM_getValue', 'GM_setValue', 'window', 'diario', 'alvo', 'j', trecho)(GM_getValue, GM_setValue, window, diario, alvo, j); return st; };
const O = { ZR000005511988887777: { estado: 'com_margem', paradoT: 1, paradoAvisado: 2, hist: [] }, ZR000005511977776666: { estado: 'com_margem' }, ABCDEFGHIJ0123456789: { estado: 'erro', hist: [] }, LINKLINKLINK12345678: { estado: 'link' } };
let r = roda(O, { k: 'zconv|1', fone: '5511988887777', nome: 'X' }, { enc: 1, mot: 'cliente recusou' });
T('Zap pelo telefone: fecha só o pedido desse telefone', r.O.ZR000005511988887777.estado === 'feito' && !r.O.ZR000005511988887777.paradoT && r.O.ZR000005511977776666.estado === 'com_margem' && r.grav === 1 && r.canc.length === 1 && r.canc[0][0] === 'ZR000005511988887777' && r.dia.length === 1, r);
r = roda(O, { k: 'oABCDEFGHIJ0123456789', fone: 'ABCDEFGHIJ0123456789' }, { enc: 1, mot: 'retorno combinado' });
T('Botmaker pela chave o+hash: fecha o pedido em erro', r.O.ABCDEFGHIJ0123456789.estado === 'feito' && r.O.ABCDEFGHIJ0123456789.antes1696 === 'erro' && r.canc[0][0] === 'ABCDEFGHIJ0123456789', r);
r = roda(O, { k: 'uZR000005511977776666espera_vigia', h: 'ZR000005511977776666', fone: '' }, { enc: 1, mot: 'retorno' });
T('chamado do robô (u): usa o hash do alvo', r.O.ZR000005511977776666.estado === 'feito' && r.O.ZR000005511988887777.estado === 'com_margem', r);
r = roda(O, { k: 'oLINKLINKLINK12345678', fone: 'LINKLINKLINK12345678' }, { enc: 1, mot: 'x' });
T('pedido em andamento (link) não é mexido', r.O.LINKLINKLINK12345678.estado === 'link' && r.grav === 0, r);
r = roda(O, { k: 'zconv|1', fone: '5511988887777' }, { r: 'pedido enviado' });
T('sem enc na resposta → nada muda', r.O.ZR000005511988887777.estado === 'com_margem' && r.grav === 0 && !r.canc.length, r);
r = roda({}, { k: 'zconv|1', fone: '' }, { enc: 1 });
T('sem pedido e sem telefone → não quebra', r.grav === 0, r);
// R1
const a1 = s.indexOf("try { const EN96 = (gmCache('enc905'"); const b1 = s.indexOf("/* 16.96: o encerramento já saiu", a1); const t1 = s.slice(a1, b1);
const q = (EN, VM, PC, DV) => new Function('gmCache', 'VMq', 'PCq', 'DVq', 'x', 'hhmm', t1 + ' return null;')((k, d) => k === 'enc905' ? EN : d, VM, PC, DV, { hash: 'H' }, t => 'HH:MM');
T('quadro: encerramento enviado depois da simulação → nada pendente', /enviado HH:MM — nada pendente/.test(q({ H: { t: 200 } }, { H: 100 }, {}, {}) || ''), q({ H: { t: 200 } }, { H: 100 }, {}, {}));
T('quadro: encerramento dispensado → nada pendente', /dispensado/.test(q({ H: { t: 200, pulou: 1 } }, {}, { H: 100 }, {}) || ''));
T('quadro: simulação NOVA depois do encerramento → segue a regra de antes', q({ H: { t: 200 } }, { H: 300 }, {}, {}) === null);
T('quadro: sem encerramento → segue a regra de antes', q({}, { H: 300 }, {}, {}) === null);
T('quadro: "ficou dúvida?" com encerramento enviado → nada pendente', /ficou dúvida/.test(q({}, {}, {}, { H: { t: 100, enc: 150 } }) || ''));
T('quadro: "ficou dúvida?" sem encerramento → segue a regra de antes', q({}, {}, {}, { H: { t: 100 } }) === null);
T('quadro: texto novo não tem a palavra que marca atrasado', !/ATRASADO|⚠ atrasado/.test(String(q({ H: { t: 200 } }, { H: 100 }, {}, {}))));
console.log('ROBÔ 16.96:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
