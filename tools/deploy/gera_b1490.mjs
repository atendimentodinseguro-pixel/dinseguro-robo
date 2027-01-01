// B1490: gera tools/deploy/publicar/b1490.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "      { const A1022 = await ret1022(env, r.fone); if (A1022) { await fim(2, 'p11 retorno combinado (B1022)');";
const n1 = String.raw`      if (!w627 && String(env.B1490 || '1') !== '0' && (await encDepois(env, r.fone, r.conv, T(ms[iu]), 'VARREDURA DO BOT'))) { await fim(2, 'p15 caso encerrado pelo agente (B1490)'); try { await cntMais(env, 'b1490_enc'); } catch (e) {} continue; }   /* B1490 (engenheiro 01/01, falha 6688, final 2917): a resposta saiu em outra conversa e o agente ENCERROU às 15:37; esta varredura não olhava a marca do /ag/enc, entregou de novo o CPF digitado errado às 15:38 e às 15:42, chamou o agente nas duas vezes e mandou 'Só um minutinho que já te respondo'. Mesma regra do AG_ENC_AUTO: encerrado depois da última mensagem do cliente = nada automático. Cliente escreveu depois = como antes. B1490 = 0 desliga; contador b1490_enc */
` + a1;
const T = [[a1, n1]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1490.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
