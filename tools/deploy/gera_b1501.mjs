// B1501 (falha 6803): gera o worker novo e o arquivo de trechos. uso: node tools/deploy/gera_b1501.mjs
import fs from 'node:fs'; const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a = "P.fimToque = 'proposta canceled no New Corban'; await f2Poe(env, f2Limpa(P)); let motivo = '', outras = [];", b = "async function f2RobEspera(env, P) { const ag = Date.now(), v1076", c = "if (!v1076 && !(P.npAviso && String(env.B1442 || '1') !== '0') && P.propNc";
const T = [[a, "P.canc1501 = String(P.proposta || ''); " + a],
 [b, "/* B1501 (engenheiro 01/01, falha 6803, final 4516): o C6 reprovou, a nuvem avisou o agente (19:30), ele pediu ao ROBÔ a conferência no Daycoval e, 10 min depois, a nuvem voltou a vigiar o link da proposta já reprovada e chamou o agente pelo mesmo aviso (19:42), sem dizer que o robô não tinha pegado o pedido. Com a reprovação DESTA proposta já avisada (canc1501), não volta ao link: espera o robô e devolve o resultado do pedido. B1501 = 0 desliga */\nconst canc1501 = (env, P) => String((env && env.B1501) || '1') !== '0' && !!P.proposta && String(P.canc1501 || '') === String(P.proposta);\n" + b],
 [c, c.replace(' && P.propNc', ' && !canc1501(env, P) && P.propNc')]];
for (const [v, n] of T) { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho não é único (' + k + '): ' + v.slice(0, 80)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1501.json', import.meta.url).pathname, JSON.stringify(T, null, 1)); console.log(T.length, 'trechos');
