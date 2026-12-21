// Teste do B690b (2 benefícios — fase 2, manda ao cliente). uso: node --no-warnings nuvem/teste_b690b.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('/* B690 DOIS BENEFÍCIOS'), j = src.indexOf('async function primeiro627', i); const blk = src.slice(i, j);
const envios = [], notas = [], avisos = []; let Pm = null, nm = false;
const deps = { cntMais: async () => {}, log: async () => {}, portDeps: () => ({}), portPrevia: async () => ({}), portOfertaItens: () => [], f2Pega: async () => Pm, naoMexe: async () => nm, zrEnvia: async (e, sid, f, t) => { envios.push(t); return { ok: true }; }, nvNota: async (e, q, t) => { notas.push(t); }, avisaNtfy: async (e, a, b) => { avisos.push(a + ' ' + b); }, brl2: n => Number(n).toFixed(2).replace('.', ','), portPrimNome: n => String(n || '').split(' ')[0] };
const M = new Function(...Object.keys(deps), blk + '; return { b690Manda, b690Texto, b690Modo };')(...Object.values(deps));
const env = {}; const hora = h => Date.UTC(2026, 11, 21, h + 3, 0); // h = hora de Brasília
const caso = () => ({ t: hora(10) - 60000, st: 'feito', fone: '5500999990000', nome: 'MARIA TESTE', res: [{ nb: '1234567890', esp: '92', itens: [{ tipo: 'port', valor: 1700, parcela: 202.98, origem: 'do Banrisul', contrato: 'X1' }, { tipo: 'port', valor: 900, parcela: 81, origem: 'da Facta', contrato: 'X2' }] }] });
T('padrão = manda', M.b690Modo({}) === 'manda'); T('anota volta à fase 1', M.b690Modo({ DOIS_BEN: 'anota' }) === 'anota'); T('0 desliga', M.b690Modo({ DOIS_BEN: '0' }) === '0');
Pm = { fone: '5500999990000', sid: 's', fEnvio: '5500999990000', conv: 'c', nm: 'Maria', oferta: { itens: [{ n: 1 }] } };
let o = caso(); await M.b690Manda(env, o, hora(10));
T('mandou 1 mensagem', envios.length === 1 && o.mandou); const tx = envios[0] || '';
T('texto: outro benefício com o final', /outro benefício\* \(final 7890\)/.test(tx)); T('texto: as 2 trocas e a soma', /Troca do contrato do Banrisul: \*a partir de R\$ 1\.700\*/.test(tx) && /Somando: a partir de R\$ 2\.600/.test(tx));
T('texto: além das opções e sem pedir SIM', /\*além\* das opções/.test(tx) && !/SIM/.test(tx));
T('nota ao agente com a ordem TROCA dos contratos', /TROCA X1 X2/.test(notas[0] || '') && /benefício certo/.test(notas[0] || '')); T('avisou a Stefany', avisos.length === 1);
await M.b690Manda(env, o, hora(11)); T('não repete', envios.length === 1);
o = caso(); o.t = hora(21) - 60000; await M.b690Manda(env, o, hora(21)); T('às 21 h também manda (fluxo 24 h, B690c)', o.mandou && envios.length === 2); o.mandou = 0;
o.t = hora(10) - 60000; await M.b690Manda(env, o, hora(11) + 864e5); T('passou de 24 h não manda', !o.mandou && /24 h/.test(o.mNao));
o = caso(); Pm = Object.assign({}, Pm, { oferta: { itens: [], ofPend: 1 } }); await M.b690Manda(env, o, hora(10)); T('oferta completa ainda saindo → espera', o.mPend === 1 && envios.length === 2);
Pm = Object.assign({}, Pm, { oferta: { itens: [] } }); o = caso(); o.res[0].itens = [{ tipo: 'port', valor: 200 }]; await M.b690Manda(env, o, hora(10)); T('menos de R$ 300 não manda', !o.mandou && envios.length === 2);
o = caso(); nm = true; await M.b690Manda(env, o, hora(10)); T('não mexer respeitado', !o.mandou && envios.length === 2); nm = false;
o = caso(); Pm = null; await M.b690Manda(env, o, hora(10)); T('sem conversa na memória não manda', !o.mandou);
T('varre retoma os que esperavam', /"mPend\\":1/.test(blk) || /mPend\\\\":1/.test(blk) || /mPend/.test(blk.slice(blk.indexOf('async function b690Varre'), blk.indexOf('async function b690Varre') + 900)));
console.log(`B690b: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
