// gera a B1119: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1119.json · uso: node tools/deploy/gera_b1119.mjs [caminho do worker] [pasta de saída]
// B1119 (Stefany 28/12/2026 08:21, 09:03 e 09:09): lembrete bem explicado, 1 vez, pelo WhatsApp Web, 2 h depois da oferta da B1099, para quem ainda não mandou o SIM no Zap.
import fs from 'node:fs';
const W = process.argv[2] || new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a regra, a chave de desligar, o texto e a rotina — logo depois da oferta da B1099
t(`/* B1125 (28/12, final 3638): antes da B1120`, `/* B1119 (Stefany 28/12/2026 08:21, com a foto de uma cliente que digitou "Sim" dentro do WhatsApp Web: "tem que ser muito didático, bem explicativo. Pessoal, nível de consciência bem baixo, instrução baixa também" · 09:03: "Essa parte do lembrete explicando 2 horas depois para a lista da facta, quem não mandou sim, tá aí ok" · 09:09: "Beleza"): quem recebeu a oferta da B1099 pelo WhatsApp Web e ainda não mandou o SIM no Zap recebe, UMA vez, 2 h depois da oferta, um lembrete com 3 passos numerados e o aviso de que a resposta escrita ali não chega ao atendimento (B696). Só o registro ainda em 'oferta' com a oferta enviada (v1099.st 'fila'): quem aceitou, quem escreveu no Zap depois da oferta e quem está com conversa aberta no Zap ficam de fora. Sai pela mesma rota da oferta (waPede949), com todas as travas dela; 8h–21h; 1 cliente por volta; até o fim da B1099. Toda gravação relê o registro na hora, para não desfazer um aceite que chegou no meio. Texto mostrado a ela às 08:40. B1119 = 0 desliga; contadores b1119_fila e b1119_nao */
const b1119On = env => String((env && env.B1119) || '1') !== '0';
const TX1119 = nm => (nm ? nm + ', para' : 'Para') + ' eu *garantir o seu valor* falta só *1 passo* 😊\\n\\nA resposta escrita aqui *não chega* no nosso atendimento. Ela precisa ir pelo link azul.\\n\\nFaça assim:\\n1️⃣ Toque nas *letras azuis* aqui embaixo 👇\\n2️⃣ Vai abrir outra conversa da Dinseguro, com a palavra *SIM* já escrita\\n3️⃣ Aperte o *botão verde com a setinha* ➤ para enviar\\n\\nPronto! Aí eu já te mando o link do banco 🤝\\n\\n' + LINK1113;
const cabe1119 = (x, ag) => !!x && x.st === 'oferta' && !!x.v1099 && x.v1099.st === 'fila' && !x.v1099.l && L1099.includes(String(x.fone).slice(-4)) && ag - (+x.v1099.t || ag) >= 2 * 3600000 + 60000 && +(x.v1099.lDe || 0) <= ag;
async function lemb1119(env) { const ag = Date.now(), h = aumHora(); if (!b1119On(env) || !env.DB || ag >= ATE1099 || h < 8 || h >= 21) return 0;
  const rs = await env.DB.prepare("SELECT v FROM aum WHERE st = 'oferta' AND json_extract(v, '$.v1099.st') = 'fila'").all();
  const C = ((rs && rs.results) || []).map(r => { try { return JSON.parse(r.v); } catch (e) { return null; } }).filter(x => cabe1119(x, ag)).sort((a, b) => (+a.v1099.t || 0) - (+b.v1099.t || 0))[0]; if (!C) return 0;
  const A = await aumLe(env, C.fone); if (!cabe1119(A, ag)) return 0;   /* relê na hora: aceite que chegou agora não é desfeito */
  A.v1099.lN = +(A.v1099.lN || 0) + 1; A.v1099.lDe = ag + 10 * 60000; await aumPoe(env, A);   /* marca antes: outra volta não pega o mesmo */
  const fecha = async (como, linha) => { const R = (await aumLe(env, A.fone)) || A; R.v1099 = Object.assign({}, R.v1099, { l: como, lT: Date.now() }); delete R.v1099.lDe; await aumLog(env, R, 'B1119: lembrete explicado ' + linha); await aumPoe(env, R); try { await cntMais(env, como === 'fila' ? 'b1119_fila' : 'b1119_nao'); } catch (e) {} return 1; };
  if ((+A.tCli || 0) > (+A.v1099.t || 0)) return await fecha('cli', 'NÃO saiu: o cliente escreveu no Zap depois da oferta, quem atende cuida');
  const nm = A.nm || String((A.ficha || {}).nome || '').trim().split(/\\s+/)[0].toLowerCase().replace(/^./, c => c.toUpperCase());
  const q = await waPede949(env, { fone: A.fone, conv: /^[0-9a-f]{24}$/i.test(String(A.conv || '')) ? A.conv : '', nome: nm, texto: TX1119(nm) });
  if (q && q.ok) return await fecha('fila', 'na fila do WhatsApp Web (2 h depois da oferta, 1 vez)');
  const m = String((q && q.motivo) || 'sem resposta da rota');
  if (/janela do Zap está ABERTA/.test(m)) return await fecha('zap', 'NÃO saiu: o cliente está em conversa no Zap');
  if (/na fila|outra só depois|sem o banco de dados/.test(m) && A.v1099.lN < 30) { const R = (await aumLe(env, A.fone)) || A; if (R.v1099) { R.v1099.lDe = ag + 15 * 60000; await aumLog(env, R, 'B1119: espero para mandar o lembrete (' + m.slice(0, 90) + ')'); await aumPoe(env, R); } return 1; }
  return await fecha('nao', 'NÃO saiu: ' + m.slice(0, 120)); }
/* B1125 (28/12, final 3638): antes da B1120`);

// 2) o relógio do aumento chama o lembrete logo depois da oferta
t(`try { await vez1099(env); } catch (e) { try { await log(env, 'erro', 'B1099: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} }`, `try { await vez1099(env); } catch (e) { try { await log(env, 'erro', 'B1099: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} } try { await lemb1119(env); } catch (e) { try { await log(env, 'erro', 'B1119: ' + String((e && e.message) || e).slice(0, 120)); } catch (e2) {} }   /* B1119 */`);

const O = process.argv[3] || new URL('./publicar', import.meta.url).pathname;
fs.writeFileSync(W, s); fs.writeFileSync(O + '/b1119.json', JSON.stringify(H, null, 1)); console.log(H.length + ' trechos · tamanho ' + s.length);
