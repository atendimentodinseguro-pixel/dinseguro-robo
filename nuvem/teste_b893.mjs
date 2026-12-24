// Teste SEM ENVIO do B893: pedido do agente 'ROBO: mandar pelo WhatsApp Web' entra na fila wa_ord. Dados falsos. W8SRC=outra cópia
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i || '').slice(0, 400)); } };
new Function(src.replace('export default {', 'const W8={'));
const i0 = src.indexOf('function waAgLe893('), iF = src.indexOf('function waParaRobo697(', i0), i1 = src.indexOf('async function agFaz(');
if (i0 < 0) { console.log('ERRO: sem B893'); process.exit(1); }
const f13s = src.match(/^const f13 = .*$/m)[0], hm2s = src.match(/^const hm2 = .*$/m)[0]; const RD = Date.now;
const FONE = '5511900000001', MSG = 'Bom dia, Maria! 😊 A troca está pronta: falta assinar o link https://web.exemplo.com.br/98072913312 e mandar o documento';
const corpoAg = src.slice(i1, src.indexOf('\n  if (String(env.TROCA_API', i1)) + '\n return "seguiu"; }';
async function roda(cmd, o = {}) { Date.now = () => Date.UTC(2026, 11, 24, (o.h ?? 10) + 3, 0); const g = { fila: o.fila || [], notas: [], log: [], naos: [], nPut: 0 };
  const DB = { prepare: q => { let a = []; const s = { bind: (...x) => { a = x; return s; }, first: async () => { if (o.erroLe) throw new Error('x'); return { v: JSON.stringify(g.fila) }; }, run: async () => { g.nPut++; g.fila = JSON.parse(a[1]); } }; return s; } };
  const ctx = { log: async (e, c, l) => g.log.push(l), cntMais: async () => {}, nvNota: async (e, x, t) => g.notas.push(t), cancel773: async () => !!o.k00, naoMexe: async () => !!o.naoMexe, f2Pega: async () => null, kvGet1438: async () => null, kvPut1438: async () => {}, poeFila: async () => {}, chamaClaude: async (e, t, f, n, c, m) => g.naos.push(m), so2: v => String(v || '').replace(/\D/g, ''), b842On: () => false };
  const fn = new Function(...Object.keys(ctx), f13s + '\n' + hm2s + '\n' + src.slice(i0, iF) + corpoAg + '\nreturn agFaz;')(...Object.values(ctx));
  try { g.r = await fn({ DB, ...(o.env || {}) }, FONE, 'a'.repeat(24), cmd); } finally { Date.now = RD; } return g; }
const A = `ROBO: mandar pelo WhatsApp Web a mensagem para Maria Teste (CPF 52998224725), telefone ${FONE}: "${MSG}"`;
let g = await roda(A); T('formato 1 entra na fila, texto limpo', g.r === 1 && g.fila.length === 1 && g.fila[0].texto === MSG && g.fila[0].fone === FONE && /^AGWA_/.test(g.fila[0].h), g);
T('nota não promete entrega', g.notas.length === 1 && /NÃO confirma a entrega/.test(g.notas[0]), g); T('não devolve ao agente', g.naos.length === 0, g);
g = await roda(`ROBO: mandar pelo WhatsApp Web para Eva Teste (${FONE}) a mensagem: Bom dia, Eva! Conferi hoje: está aprovado.`); T('formato 2, com dois-pontos no texto', g.fila.length === 1 && g.fila[0].texto === 'Bom dia, Eva! Conferi hoje: está aprovado.', g);
g = await roda(`ROBO: mandar pelo WhatsApp Web a mensagem: Bom dia, tudo certo por aqui`); T('sem telefone usa o da conversa', g.fila.length === 1 && g.fila[0].fone === FONE, g);
g = await roda(A.replace(FONE, '5511988887777')); T('telefone de outra pessoa → não manda', g.r === 0 && !g.fila.length && /não é o desta conversa/.test(g.naos[0]), g);
g = await roda(A, { h: 21 }); T('21h não manda', !g.fila.length && /horário/.test(g.naos[0]), g); g = await roda(A, { h: 7 }); T('7h não manda', !g.fila.length, g);
g = await roda(A, { k00: 1 }); T('00 K não manda', !g.fila.length && /00 K/.test(g.naos[0]), g);
g = await roda(A, { naoMexe: 1 }); T('lista não mexer', !g.fila.length && !g.notas.length, g);
const J = { h: 'DESBWA_1', fone: '551100000001', texto: 'x', t: Date.UTC(2026, 11, 24, 12) }; g = await roda(A, { fila: [J] }); T('já na fila → não duplica', g.nPut === 0 && /já tem mensagem/.test(g.naos[0]), g);
g = await roda(A, { fila: [{ ...J, fone: '5511977776666' }] }); T('guarda a fila dos outros', g.fila.length === 2, g);
g = await roda(A, { erroLe: 1 }); T('fila não lida → não apaga a fila', g.nPut === 0 && g.naos.length === 1, g);
g = await roda(`ROBO: mandar pelo WhatsApp Web a mensagem: seu CPF 529.982.247-25 foi aprovado`); T('CPF no texto → não manda', !g.fila.length && g.naos.length === 1, g);
g = await roda(A, { env: { B893: '0' } }); T('B893 = 0 segue o caminho antigo', g.r === 'seguiu' && !g.fila.length, g);
for (const c of ['ROBO: conferir no C6 Autorizador se existe proposta', 'ROBO: simular no C6 o refinanciamento do contrato 90100000001', 'ROBO: conferir se a mensagem do WhatsApp Web saiu: sim ou não']) { g = await roda(c); T('não pega: ' + c, g.r === 'seguiu' && !g.fila.length, g); }
console.log(`teste_b893: ${ok} certos · ${er} errados`); process.exit(er ? 1 : 0);
