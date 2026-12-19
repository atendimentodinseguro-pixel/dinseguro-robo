// Teste do robô 17.50 (C6: aviso de anexado guardado, confirmação na própria tela, espera sem fim). uso: node --no-warnings testes/teste_robo_1750.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const linha = src.split('\n').find(l => l.includes('const av27 = m =>'));
const W = {}; const GM = { v1750_off: 0 }; const fake = { defaultView: { alert: null, confirm: null } };
const f = new Function('W', 'GM_getValue', 'docs27', linha + '; return { av27, semAviso27 };')(W, (k, d) => GM[k] ?? d, () => [fake]);
f.semAviso27(); fake.defaultView.alert('1 arquivo foi anexado com sucesso'); W.alert('outro aviso');
T('o alert não trava e o texto fica guardado', (W.__av27 || []).some(x => /anexado com sucesso/.test(x.m)));
T('confirm continua dizendo sim', fake.defaultView.confirm('Confirma?') === true);
GM.v1750_off = 1; W.__av27 = []; f.semAviso27(); fake.defaultView.alert('x'); T('v1750_off volta a calar sem guardar', (W.__av27 || []).length === 0);
T('anexado conta pelo aviso ou pela tela', /avOk50\(\) \|\| docs27\(\)\.some\(d => d\.body && \(d\.body\.innerText\.match\(\/Anexado\/gi\)/.test(src));
T('sem confirmação: fecha a janela e confere a linha DOC IDENTIFICACAO antes do erro', /fecha a janela de upload e confere a linha DOC IDENTIFICACAO/.test(src) && src.indexOf("const fe50 = docs27()") < src.indexOf("if (!ok) return { r: 'erro', d: 'cliquei em Anexar"));
T('espera sem fim: 8 vezes → erro e a fila anda', /if \(E50\.n >= 8\) \{ sessionStorage\.removeItem\('dins_doc27_esp'\); fim\(\{ r: 'erro'/.test(src));
T('versão 17.50', /VERSAO = '17\.50'/.test(src));
console.log(`robô 17.50: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
