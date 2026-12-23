// B698: avisos de documento da mesma volta num aviso só. Dados fictícios.
import fs from 'fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = src.indexOf('async function docAvLote698('); let d = 0, j = src.indexOf('{', i), k = j; for (; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) break; } }
const env0 = { B820: '0' }; /* B820 ligado: cada documento entra sozinho no resumo da hora (teste no fim) */ const mk = (env) => { const sai = []; const f = new Function('avisaNtfy', src.slice(i, k + 1) + '\nreturn docAvLote698;')(async (e, t, dd) => { sai.push([t, dd]); }); return { f, sai }; };
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO', n, JSON.stringify(x).slice(0, 400)); } };
const lote = [['Anexar documento no banco (5º aviso)', 'Fulana — C6 nº 111: o robô NÃO conseguiu anexar. Anexar na tela do banco. Conversa no Zap, final 0001. Pedido do agente: xyz'], ['Anexar documento no banco', 'Beltrano — Quali nº QUA1: ainda NÃO está no banco. Conversa no Zap, final 0002. Pedido do agente: abc']];
let m = mk(); await m.f(env0, lote); T('2 documentos → 1 aviso', m.sai.length === 1, m.sai); T('título com a quantidade', /2 documentos/.test(m.sai[0][0]), m.sai[0][0]); T('lista as duas propostas', /C6 nº 111/.test(m.sai[0][1]) && /QUA1/.test(m.sai[0][1]), m.sai[0][1]); T('mostra o nº do aviso', /\[5º aviso\]/.test(m.sai[0][1]), m.sai[0][1]); T('tira o pedido do agente', !/Pedido do agente/.test(m.sai[0][1]), m.sai[0][1]);
m = mk(); await m.f(env0, [lote[0]]); T('1 documento → igual ao de antes', m.sai.length === 1 && m.sai[0][0] === lote[0][0] && m.sai[0][1] === lote[0][1], m.sai);
m = mk(); await m.f({ DOC_AGRUPA: '0', B820: '0' }, lote); T('chave DOC_AGRUPA = 0 → 1 aviso por documento', m.sai.length === 2, m.sai);
m = mk(); await m.f(env0, []); T('nada a avisar', m.sai.length === 0, m.sai);
m = mk(); await m.f({}, lote); T('B820 ligado (padrão): cada documento vai sozinho para o resumo da hora', m.sai.length === 2 && m.sai[0][0] === lote[0][0] && m.sai[1][1] === lote[1][1], m.sai);
T('lembrete depois do 3º aviso: 3 h', /DOC_AVISO_LONGO_MIN \|\| 180/.test(src), 0);
console.log(`B698: ${ok} certos / ${er} errados`); process.exit(er ? 1 : 0);
