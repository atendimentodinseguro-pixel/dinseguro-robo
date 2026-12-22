// Engenheiro 22/12: RET_OBR — "Não obrigado" conta como recusa na RETOMA 30 MIN; e os trechos publicados dão o mesmo código do repositório.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8'); let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const k = s.indexOf("if (String(env.RET_OBR || '1')"); const cond = s.slice(k + 4, s.indexOf(') continue;', k));
const pula = (txts, env = {}) => new Function('env', 'ms', 'f2TxtMsg', 'return (' + cond + ')')(env, txts.map(t => ({ autor: 'usuario', t })), m => m.t);
for (const t of ['Não obrigado', 'nao, obrigada', 'Não. Muito obrigado']) ok('recusa: ' + t, pula([t, 'Ok']));
for (const t of ['Obrigado', 'ok obrigada', 'achei a parcela alta', 'não entendi']) ok('não é recusa: ' + t, !pula([t]));
ok('RET_OBR = 0 desliga', !pula(['Não obrigado'], { RET_OBR: '0' }));
ok('fica antes de marcar ret30 e de digitar', k > 0 && k < s.indexOf('P.ret30 = ag;'));
const T = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/eng2212.json', import.meta.url), 'utf8'));
let v = s; for (const [a, b] of [...T].reverse()) { ok('trecho novo 1 vez no repositório', v.split(b).length === 2); v = v.replace(b, () => a); }
for (const [a, b] of T) { ok('trecho velho 1 vez no código de antes', v.split(a).length === 2); v = v.replace(a, () => b); } ok('refeito = repositório', v === s);
new Function(s.replace('export default {', 'const W8={')); console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
