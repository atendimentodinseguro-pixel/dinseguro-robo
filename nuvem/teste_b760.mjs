// Teste do B760 (vídeo de depoimento → pergunta da autorização de divulgação). uso: node --no-warnings nuvem/teste_b760.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('const DEP760_TX'), j = src.indexOf('async function trataMiolo', i);
const kv = {}; const env0 = {}; let msgs = [], enviados = [], notas = [];
const { dep760, DEP760_TX } = new Function('kvGet1438', 'kvPut1438', 'zrGet', 'zrEnvia', 'log', 'nvNota', 'f2TxtMsg', src.slice(i, j) + '; return { dep760, DEP760_TX };')(
  async (e, k) => kv[k] || '', async (e, k, v) => { kv[k] = v; }, async () => ({ http: 200, j: { messages: msgs } }), async (e, s, f, t) => { enviados.push(t); return { ok: true }; }, async () => {}, async (e, x, t) => { notas.push(t); }, m => String(((m || {}).mensagem || {}).mensagem || ''));
const agora = new Date().toISOString(); const w40 = { autor: 'atendente', createdAt: agora, mensagem: { mensagem: 'Ficaremos profundamente gratos se você puder compartilhar um pouco da sua experiência com a gente, através de um vídeo simples' } };
const ev = tp => ({ type: 'message_received', message: { type: tp, mensagem: '' } });
T('texto: agradece, pergunta se autoriza divulgar nos canais e redes sociais, SIM ou NÃO', /obrigada pelo seu v[íi]deo de depoimento/.test(DEP760_TX) && /autoriza a Dinseguro a divulgar/.test(DEP760_TX) && /canais de comunica[çc][ãa]o e redes sociais/.test(DEP760_TX) && /\*SIM\* ou \*N[ÃA]O\*/.test(DEP760_TX));
msgs = [w40]; T('vídeo depois da /W40 → pergunta sai', (await dep760(env0, ev('video'), '5551999990000', '5551999990000', 'S', 'C')) === 1 && enviados.length === 1 && notas.length === 1);
T('segundo vídeo do mesmo cliente → não repete', (await dep760(env0, ev('video'), '5551999990000', '5551999990000', 'S', 'C')) === 0 && enviados.length === 1);
T('foto/áudio não dispara', (await dep760(env0, ev('image'), '5551888880000', '5551888880000', 'S', 'C')) === 0 && (await dep760(env0, ev('audio'), '5551888880000', '', 'S', 'C')) === 0 && enviados.length === 1);
msgs = []; T('vídeo sem pedido de depoimento na conversa não dispara', (await dep760(env0, ev('video'), '5551777770000', '', 'S', 'C')) === 0 && enviados.length === 1);
msgs = [{ ...w40, createdAt: new Date(Date.now() - 9 * 864e5).toISOString() }]; T('pedido de depoimento com mais de 7 dias não dispara', (await dep760(env0, ev('video'), '5551666660000', '', 'S', 'C')) === 0);
msgs = [w40, { autor: 'atendente', createdAt: agora, mensagem: { mensagem: 'Você autoriza a Dinseguro a divulgar o seu depoimento?' } }]; T('pergunta já feita (agente) → não repete', (await dep760(env0, ev('video'), '5551555550000', '', 'S', 'C')) === 0 && enviados.length === 1);
msgs = [w40]; T('B760 = 0 desliga', (await dep760({ B760: '0' }, ev('video'), '5551444440000', '', 'S', 'C')) === 0);
T('Botmaker fica de fora', (await dep760(env0, ev('video'), '5551333330000', '', 'bm:X', 'bm:X')) === 0);
T('trataMiolo chama o B760 antes do tratamento de arquivo', /await L\('cliente: ' \+ txt\.slice\(0, 80\)\);\n  try \{ await dep760\(env, ev, fone, fEnvio, sid, conv\); \} catch \(e760\) \{\}   \/\* B760 \*\/\n  if \(ev\.message && ev\.message\.type/.test(src));
console.log(`B760: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
