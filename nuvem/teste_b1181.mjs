// Teste do B1181 — o "Sim" que é da troca não vira aceite do aumento (plantão do engenheiro 28/12/2026 16h).
// uso: node --no-warnings nuvem/teste_b1181.mjs   (WORKER=/outra/copia.js testa outra versão). Conversas INVENTADAS no molde do caso.
import fs from 'node:fs'; const s = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8'); let ok = 0, er = 0; const eh = (n, c, i) => { c ? ok++ : (er++, console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 400))); };
const bloco = (a, b) => { const i = s.indexOf(a); return s.slice(i, s.indexOf(b, i + 1)); };
if (!s.includes('recusou1181')) { console.log('ERRO: o código não tem a B1181'); console.log('teste_b1181: 0 · 1'); process.exit(1); }
const f97 = (M, env = {}) => new Function('zrGet', 'f2TxtMsg', 'cntMais', 'f2ConvZapPag', 'MARCA', 'nota1169', bloco('const NAOAUM1181', '/* B1035') + ';return b924Outra')(async () => ({ http: 200, j: { messages: M } }), m => m.x, async () => {}, async () => null, '§', () => false)(env, { conv: 'a'.repeat(24), tOf: 1000, origem: 'ag' });
const m9 = (autor, min, x) => ({ autor, x, createdAt: new Date(1000 + min * 6e4).toISOString() }); const tro = m9('atendente', 8.5, 'É portabilidade. A parcela continua a mesma. Posso preparar pra você conferir?');
const caso = [m9('bot', 0.1, '§ oferta do aumento, responde SIM'), m9('usuario', 3, 'Do aumento não quero agora'), m9('atendente', 6, 'Entendi, o do aumento fica de fora. Posso preparar só a troca pra você?')];
eh('caso real: SIM é da troca', !!(await f97([...caso, tro]))); eh('desligada volta ao de antes', (await f97([...caso, tro], { B1181: '0' })) === '');
eh('nota do agente vale', !!(await f97([m9('atendente', 6, 'O aumento é separado'), m9('comentario', 7, 'AGENTE NUVEM 15:57 ⛔ NUVEM: não digitar o aumento (recusou)'), tro])));
eh('sem recusa: como antes', (await f97([m9('atendente', 6, 'O aumento é separado'), tro])) === '');
eh('pergunta fala do aumento: aceite vale', (await f97([m9('usuario', 3, 'não quero o aumento'), m9('atendente', 8, 'Mudou de ideia sobre o aumento? Responde SIM')])) === '');
eh('nota de outro produto não conta', (await f97([m9('comentario', 7, 'AGENTE NUVEM ⛔ NUVEM: não digitar a troca. O aumento segue'), m9('atendente', 7, 'O aumento é bom'), tro])) === '');
eh('cliente recusou com outras palavras', !!(await f97([m9('usuario', 3, 'Não tenho interesse nesse aumento'), m9('atendente', 6, 'Tudo bem, o aumento fica de fora.'), tro])));
eh('recusa de ANTES da oferta não conta', (await f97([m9('usuario', -5, 'Do aumento não quero agora'), m9('atendente', 6, 'O aumento é separado'), tro])) === '');
eh('recusa apagada não conta', (await f97([Object.assign(m9('usuario', 3, 'Do aumento não quero agora'), { isRemoved: true }), m9('atendente', 6, 'O aumento é separado'), tro])) === '');
eh('"não digitar o aumento sem o extrato" não é recusa', (await f97([m9('comentario', 7, 'AGENTE NUVEM ⛔ NUVEM: não digitar o aumento sem o extrato dele'), m9('atendente', 7, 'O aumento é bom'), tro])) === '');
console.log('teste_b1181: ' + ok + ' · ' + er); process.exit(er ? 1 : 0);
