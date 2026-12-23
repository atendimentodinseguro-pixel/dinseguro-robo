// B707: pós-venda pedido pelo agente sai INTEIRO (/102 numa mensagem, /103 noutra; /W40 numa). Dados fictícios.
import fs from 'fs';
const s0 = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
const a0 = s0.indexOf("  if (/^(?:P[ÓO]S[- ]?VENDA"); const a1 = s0.indexOf("  if (/^DOCUMENTO\\s+(?:POR", a0); const blk = s0.slice(a0, a1);
const T102 = s0.slice(s0.indexOf('const F2_T102 ='), s0.indexOf('\n', s0.indexOf('const F2_T102 ='))); const T103 = s0.slice(s0.indexOf('const F2_T103 ='), s0.indexOf('\n', s0.indexOf('const F2_T103 ='))); const TW = s0.slice(s0.indexOf('const F2_TW40 ='), s0.indexOf('\n', s0.indexOf('const F2_TW40 =')));
const marcas846 = [];   /* B846: depois da avaliação o bloco marca o recado contra golpe */
const mk = (cmd, P, conversa, env = {}) => { const sai = []; const f = new Function('cmd', 'P', 'env', 'zrEnvia', 'f2Conversa', 'f2TxtMsg', 'dorme2', 'log', 'nao', 'f4', 'golpeAgenda846', `${T102}\n${T103}\n${TW}\nreturn (async () => { ${blk}; return 'passou'; })();`);
  return f(cmd, P, env, async (e, sid, fe, tx) => { sai.push(tx); return { ok: true }; }, async () => conversa || [], m => m.texto, async () => {}, async () => {}, async m => 'NAO: ' + m, '0001', async (e, p, ag, de) => { marcas846.push(de); return 1; }).then(r => ({ r, sai })); };
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO', n, JSON.stringify(x).slice(0, 300)); } };
const P = { sid: 's1', fEnvio: '5500000000001', nm: 'Fulano' };
let o = await mk('AVALIACAO', P); T('AVALIACAO → 2 mensagens inteiras', o.r === 1 && o.sai.length === 2, o); T('a 1ª é a /102 inteira', /estrela guia/.test(o.sai[0]) && /Fulano/.test(o.sai[0]) && o.sai[0].split('\n').length > 3, o.sai[0]); T('a 2ª é a /103 inteira, com os 5 links', (o.sai[1].match(/https:\/\//g) || []).length >= 5, o.sai[1]);
o = await mk('102 + 103', P); T('"102 + 103" também vale', o.r === 1 && o.sai.length === 2, o);
o = await mk('W40', P); T('W40 → 1 mensagem inteira', o.r === 1 && o.sai.length === 1 && /profundamente gratos/.test(o.sai[0]), o);
o = await mk('AVALIACAO', P, [{ autor: 'atendente', texto: 'Fulano, sua opinião é uma estrela guia para nós!' }]); T('já mandada → não repete', o.sai.length === 0 && /já está na conversa/.test(o.r), o);
o = await mk('AVALIACAO', null); T('sem o cliente na memória → devolve ao agente', o.sai.length === 0 && /INTEIRO/.test(o.r), o);
o = await mk('AVALIACAO', P, [], { AG_POSTXT: '0' }); T('chave AG_POSTXT = 0 → não trata', o.r === 'passou' && o.sai.length === 0, o);
o = await mk('DIGITAR', P); T('outro pedido passa reto', o.r === 'passou', o);
{ marcas846.length = 0; const o846 = await mk('AVALIACAO', P); T('B846: a avaliação a pedido do agente marca o recado contra golpe (1 vez)', o846.r === 1 && marcas846.length === 1 && /pedido do agente/.test(marcas846[0]), marcas846); marcas846.length = 0; const w846 = await mk('W40', P); T('B846: a /W40 sozinha não marca o recado', marcas846.length === 0, { r: w846.r, m: marcas846 }); }
console.log(`B707: ${ok} certos / ${er} errados`); process.exit(er ? 1 : 0);
