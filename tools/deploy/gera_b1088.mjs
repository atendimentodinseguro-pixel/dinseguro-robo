// gera a B1088: aplica o trecho em nuvem/worker.js e salva tools/deploy/publicar/b1088.json · uso: node tools/deploy/gera_b1088.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`if (b967On(env) && /(?:^|\n)\s*Pr[óo]ximo\s*:[^\n]*→\s*$/i.test(p967[i967])) continue;   /* B967 */`, String.raw`if (b967On(env) && (String(env.B1088 || '1') !== '0' ? /(?:^|\n)\s*Pr[óo]ximo\b[^\n:]{0,120}:[^\n]*→\s*$/i : /(?:^|\n)\s*Pr[óo]ximo\s*:[^\n]*→\s*$/i).test(p967[i967])) continue;   /* B967 · B1088 (engenheiro 27/12, falha 4751, final 6570): 'Próximo, com a consulta de amanhã cedo: liberado → ENGENHEIRO: averbação' também é passo futuro do agente, não recado. B1088 = 0 desliga */`);
fs.writeFileSync(new URL('./publicar/b1088.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); fs.writeFileSync(W, s); console.log('b1088: ' + H.length + ' trecho');
