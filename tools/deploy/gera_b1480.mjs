// B1480: gera tools/deploy/publicar/b1480.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "em instantes|em poucos minutos te|daqui a pouco te/i.test(ultNos) && !(String(env.ZEL_PROM_ACOLHE", n1 = a1.replace('.test(ultNos)', '.test(semNeg1480(env, ultNos))');
const a2 = "const so22n1059 = (env, tx) => {";
const n2 = String.raw`/* B1480 (engenheiro 01/01, falhas 6664 e 6665, final 8414): a cliente que recusou tudo recebeu "Não vou te mandar mais proposta nem link", e o zelador leu "vou te mandar" como promessa: no dia seguinte chamou o agente para entregar pelo WhatsApp Web. Agora "não vou (mais) te mandar/enviar" não conta; outra promessa na mesma mensagem continua contando. B1480 = 0 desliga */
const semNeg1480 = (env, tx) => String((env && env.B1480) || '1') === '0' ? tx : String(tx || '').replace(/\bn[ãa]o\s+(?:vou|vamos)\s+(?:mais\s+)?(?:te\s+)?(?:mandar|enviar)\b/gi, ' ');
` + a2;
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1480.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
