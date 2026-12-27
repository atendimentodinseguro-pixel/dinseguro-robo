/* 18.02: IN100 pedida pela nuvem entra na fila da aba do Quali e o resultado volta pelo doc_res. Roda os trechos REAIS. Dados falsos. */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8'); let bad = 0, bons = 0; const T = (n, c, x) => { if (c) bons++; else { bad++; console.log('ERRO ' + n, JSON.stringify(x)); } };
const a = s.indexOf('/* 1802-INI */'), b = s.indexOf('/* 1802-FIM */'); if (a < 0 || b < 0) throw new Error('trecho não achado');
const G = {}; const g = (k, d) => (k in G ? JSON.parse(JSON.stringify(G[k])) : d), p = (k, v) => { G[k] = JSON.parse(JSON.stringify(v)); }; const alvo = {}; new Function('globalThis', 'GM_getValue', 'GM_setValue', 'diario', s.slice(a, b))(alvo, g, p, () => {}); const f = alvo.__in1802;
const o = { id: 'iq_abc12345', cpf: '52998224725', nb: '1234567890', nome: 'FULANA' };
f([o]); f([o]); T('entra 1 vez', G.in100_fila.length === 1 && G.in100_fila[0].hash === o.id && G.in100_fila[0].beneficio === o.nb && G.in100_fila[0].t > 0, G);
f([{ ...o, id: 'xx' }, { ...o, id: 'iq_zzz99999', nb: '12' }, null]); f(undefined); T('ordem ruim não entra', G.in100_fila.length === 1);
G.in100_fila = []; G.in100_res = { [o.id]: { t: 1, st: 'sucesso', saldo: '10,00', bloqueio: 'Não' }, outro: { t: 1, st: 'erro' } }; f([o]); T('volta pelo doc_res', G.doc_res[o.id].r === 'ok' && JSON.parse(G.doc_res[o.id].d.slice(3)).saldo === '10,00' && !G.doc_res.outro && !G.doc_res[o.id].env, G.doc_res); T('não consulta de novo', !G.in100_fila.length);
delete G.doc_res[o.id]; f([]); T('não devolve 2 vezes', !G.doc_res[o.id]); G.v1802_off = 1; f([{ ...o, id: 'iq_novo12345' }]); T('desligada', !G.in100_fila.length);
T('ligado nas 2 centrais', s.split('__in1802(FL.in100)').length === 3 && s.split("if (/^iq_/.test(k)) { diario('QUALI'").length === 3); T('versão', /const VERSAO(_18_02)? = '18\.02';/.test(s) && s.includes("const VERSAO_18_01 = '18.01';"));
console.log('18.02: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
