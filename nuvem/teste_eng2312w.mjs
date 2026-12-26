// DCY_RECUSA (23/12, falha 3952): o Daycoval recusou pela política → o agente recebe a recusa, não 'o robô não fez'. Dados falsos.
import fs from 'node:fs';
const src = fs.readFileSync(process.env.W || new URL('./worker.js', import.meta.url), 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i)); } };
const i = src.indexOf('async function f2Chrome(env, P)'), corpo = src.slice(i, src.indexOf('/* o link está dentro da conversa?', i));
async function roda(p, env = {}, nc = '') { const g = { gente: [], aviso: 0, dig: 0 };
  const ctx = { segura985: async () => '', ncTem1559: async () => nc, f2Troca: async () => true, f2Poe: async () => {}, f2Limpa: x => x, f2Log: async () => {}, horaBR: () => 19, kvGet1438: async () => null, kvPut1438: async () => {}, roboSemSinal: async () => 0, cntMais: async () => {}, f2DcyAviso: async () => { g.aviso++; }, f2Gente: async (e, P, m) => { g.gente.push(m); }, f2FlashFalha: async () => '', f2Digita: async () => { g.dig++; } };
  g.P = { fone: '5531999990000', cpf: '1', tipo: 'aceite', tRep: Date.now() - 120000, lib: '1.000,00', parc: '22,00', tent: ['DAYCOVAL'], dcy765: 1, robDig: 1, ...p };
  g.r = await new Function(...Object.keys(ctx), corpo + '; return f2Chrome;')(...Object.values(ctx))({ F3_DIGITA: '1', ...env }, g.P); return g; }
const pend = 'Daycoval: CPF pendente de aprovação e nenhum outro banco da régua faz este cliente (13.15) → Stefany decide';
let g = await roda({ dcyErro765: pend }); T('caso real: agente recebe a recusa', g.gente.length === 1 && /RECUSOU/.test(g.gente[0]) && /B055/.test(g.gente[0]) && !/não fez em/.test(g.gente[0]) && !/só se o cliente escrever/.test(g.gente[0]), g);
T('não pede para a Stefany digitar e não digita sozinha', !g.aviso && !g.dig, g);
g = await roda({ dcyErro765: 'Daycoval: CPF fora da política de crédito e nenhum outro banco', tent: undefined }); T('fora da política também', /RECUSOU/.test(g.gente[0]) && g.P.tent.join() === 'DAYCOVAL', g);
g = await roda({ dcyErro765: 'Campo não encontrado' }); T('erro de tela segue como antes', g.aviso === 1 && /não fez em/.test(g.gente[0]), g);
g = await roda({ tRep: Date.now() - 25 * 60000 }); T('sem resposta do robô segue como antes', g.aviso === 1 && /não fez em/.test(g.gente[0]), g);
g = await roda({}); T('dentro do prazo, sem erro → espera', g.r === 0 && !g.gente.length, g);
g = await roda({ dcyErro765: pend }, {}, 'nº 1 C6'); T('já existe proposta → não chama', !g.gente.length, g);
g = await roda({ dcyErro765: pend, robDig: 0 }); T('pedido que não é do agente: caminho do banco reserva igual', g.dig === 1 && !g.gente.length, g);
g = await roda({ dcyErro765: pend }, { DCY_RECUSA: '0' }); T('chave desligada', g.aviso === 1 && /não fez em/.test(g.gente[0]), g);
console.log(`ENG2312W: ${ok} certos, ${er} errados`); process.exit(er ? 1 : 0);
