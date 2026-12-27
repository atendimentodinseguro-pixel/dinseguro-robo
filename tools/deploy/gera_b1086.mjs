// gera a B1086 e a B1087: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1086.json e b1087.json · uso: node tools/deploy/gera_b1086.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); let H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
const salva = n => { fs.writeFileSync(new URL('./publicar/' + n + '.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(n + ': ' + H.length + ' trechos'); H = []; };
t("async function ret959Le(env, fone, conv, ms, ag) {", String.raw`/* B1086 (engenheiro 27/12, falha 4750, final 3706): o título 'AGENTE NUVEM 18:12 — DESPEDIDA COM RETORNO MARCADO (B659): às 18:08 e 18:10 …' era lido como retorno para as 18:08, na frente da linha 'RETORNO COMBINADO: 29/12 às 9h', e a nuvem chamava o agente na hora. Agora a linha própria do retorno vem antes do título, e hora que já passou no título não é retorno. B1086 = 0 desliga */
function tit1086(env, tx, Z, tN) { if (String((env && env.B1086) || '1') === '0') return Z; const tit = y => /AGENTE NUVEM/.test(tx.slice(tx.lastIndexOf('\n', y.i) + 1, y.i)); return [...Z.filter(y => !tit(y)), ...Z.filter(y => { if (!tit(y)) return false; const q = quando959(y.q, tN); return !(q && q <= tN); })]; }
async function ret959Le(env, fone, conv, ms, ag) {`);
t("const Z = [...tx.matchAll(RET959)].map(z => {", "const Z = tit1086(env, tx, [...tx.matchAll(RET959)].map(z => {");
t("return { q, m: q === q0 ? z[1].slice(q.length) : z[1] }; }); if (!Z.length) continue;", "return { q, m: q === q0 ? z[1].slice(q.length) : z[1], i: z.index }; }), T(m)); if (!Z.length) continue;");
salva('b1086');
t("if (!q9 && String(env.RFF_SEMENVIO || '1') !== '0' &&", String.raw`if (!q9 && !R.fase && String(env.B1087 || '1') !== '0' && NT9.some(x => x.t > (+R.cria || 0) && /AGENTE NUVEM/.test(x.tx) && /n[ãa]o cobrar (?:o |a )?(?:desbloqueio|anu[êe]ncia)/i.test(x.tx))) q9 = 'o agente anotou para não cobrar desbloqueio/anuência';   /* B1087 (engenheiro 27/12, falha 4747, final 3120): bloqueio por TBM, o agente anotou 'não cobrar desbloqueio da pensão' e a régua sem fase registrou falha em 3 h. Só muda o registro. B1087 = 0 desliga */ if (!q9 && String(env.RFF_SEMENVIO || '1') !== '0' &&`);
salva('b1087');
fs.writeFileSync(W, s);
