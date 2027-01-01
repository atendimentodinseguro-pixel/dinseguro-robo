// B1479: gera tools/deploy/publicar/b1479.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "if (!x.fone || !(LIGA1219.test(t) || FONE1469.test(t))) return false; const r = await env.DB", n1 = "if (!x.fone || !(LIGA1219.test(t) || FONE1469.test(t) || risco1479(env, t))) return false; const r = await env.DB";
const a2 = "async function saude1469(env, x, t, ag) {";
const n2 = String.raw`/* B1479 (engenheiro 01/01, falha 6661, final 1376): terceira vez com emergência de saúde. O agente citou a pendência no meio da nota e a sobra da frase ("O risco CONTINUA") virou "TAREFA SUA" do agente, que não telefona. Completa a B1469: com o telefone marcado por pedido de saúde (72 h), a sobra que fala do risco, da visita ou do socorro também fica com a Stefany. Outro assunto (link, documento, cadastro) e RESOLVIDO seguem como eram. B1479 = 0 desliga; conta no b1308_saude */
const risco1479 = (env, t) => String((env && env.B1479) || '1') !== '0' && !/^\W*RESOLVID[OA]\b/.test(t) && /\bRISCOS?\b|\bSAUDE\b|\bSAMU\b|\bSUICID|\bSE (?:MATAR|MACHUCAR)\b|\bASSISTENCIA SOCIAL\b|\bPOLICIA\b|\bBOMBEIROS?\b|\bPEDIR (?:UMA )?VISITA\b|\bEMERGENCIA\b|\bAMBULANCIA\b|\bPRECISA DE UMA PESSOA\b/.test(t);
` + a2;
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1479.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
