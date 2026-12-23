// falha 3907 (23/12): cliente pediu valor menor e a RETOMA 30 MIN digitou o valor cheio. Roda a f2Retoma de verdade com peças falsas. Dados falsos.
import fs from 'node:fs'; let ok = 0, er = 0; const T = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO', n, i)); };
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const i = s.indexOf('async function f2Retoma('), f = s.indexOf('/* AGENTE MUDO', i); const src = s.slice(i, f);
const ag = Date.parse('2026-12-23T16:49:00Z'); const min = n => new Date(ag - n * 60000).toISOString();
async function roda(msgs, env = {}) { const P = { st: 'gente', parou: 'respondeu à simulação de R$ 33.276,69: outra resposta', lib: '33.276,69', parc: '749,99', cpf: '11144477735', ficha: {}, tSim: ag - 37 * 60000 }; let dig = 0; const erros = [];
  const E = { ...env, DB: { prepare: () => ({ bind: () => ({ all: async () => ({ results: [{ fone: '5511900000001' }] }) }) }) } };
  const d = { kvGet1438: async () => null, kvPut1438: async () => {}, f2Db: async () => true, f2Pega: async () => P, numL2: x => parseFloat(String(x).replace(/\./g, '').replace(',', '.')) || 0, f2Conversa: async () => msgs.map(([m, autor, t]) => ({ autor, createdAt: min(m), mensagem: { mensagem: t } })), f2TxtMsg: m => m.mensagem.mensagem, DESF_RE: /sem margem dispon/i, f2Reficha: async () => '', f2Poe: async () => {}, f2Log: async () => {}, f2Troca: async () => true, nvNota: async () => {}, f2Segue: async () => { dig++; }, log: async (e, c, l) => { erros.push(l); } };
  await new Function(...Object.keys(d), src + '\nreturn f2Retoma;')(...Object.values(d))(E, ag); if (erros.length) T('sem erro', false, erros); return { dig, P }; }
const resp = [31, 'atendente', 'Pode sim! Quer o valor cheio ou prefere menor?'];
let r = await roda([[32, 'usuario', 'Eu posso no emprestimo novo pedir.um valor menor e fazer o 2 . 3. 4'], resp]); T('caso real: não digita', r.dig === 0 && !r.P.ret30, r);
for (const t of ['quero outro valor', 'Queria um valor mais baixo', 'posso pegar menos?']) { r = await roda([[32, 'usuario', t], resp]); T('valor menor: ' + t, r.dig === 0, r); }
for (const t of ['achei a parcela alta', 'os juros são altos', 'é seguro?', 'quero mais ou menos isso, vou pensar']) { r = await roda([[32, 'usuario', t], resp]); T('objeção comum continua digitando: ' + t, r.dig === 1, r); }
const nota = '🧑‍💻 AGENTE NUVEM 13:19 — quer as opções 2 e 3.\n⛔ NUVEM: ele já respondeu. NÃO digitar tudo pelos 30 min.';
r = await roda([[32, 'usuario', 'quero ver a 2 e a 3'], resp, [30, 'comentario', nota]]); T('nota do agente segura', r.dig === 0, r);
r = await roda([[60, 'comentario', nota], [32, 'usuario', 'é seguro?'], resp]); T('nota de antes da simulação não segura', r.dig === 1, r);
r = await roda([[60, 'usuario', 'quero um valor menor'], [32, 'usuario', 'é seguro?'], resp]); T('pedido de antes da simulação (já atendido) não segura', r.dig === 1, r);
r = await roda([[32, 'usuario', 'é seguro?'], resp, [30, 'comentario', '☁️ NUVEM 13:20 — PAROU — precisa de AGENTE. não digitei']]); T('nota da nuvem não segura', r.dig === 1, r);
r = await roda([[32, 'usuario', 'um valor menor'], resp], { RET_MENOR: '0' }); T('chave desligada: como antes', r.dig === 1, r);
console.log(`ENG2312N: ${ok} ok, ${er} errados`); process.exit(er ? 1 : 0);
