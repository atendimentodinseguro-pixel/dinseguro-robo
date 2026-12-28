// ajuste da B1132: negação ("não sou aposentado") não tira do CLT; o relógio também confere a troca viva · uso: node tools/deploy/gera_b1132b.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`diz = DIZ1132.test(String(tx || '')) && `, String.raw`diz = DIZ1132.test(String(tx || '')) && !/\bn[ãa]o\b[^.!?\n]{0,20}\b(?:inss|aposentad\w*|pensionista|portabilidade)\b/i.test(String(tx || '')) /* 'não sou aposentado' */ && `);
t(String.raw`await cltPoe(env, C); continue; } } /* B1029 */ await cltVolta(env, C, ag); n++;`, String.raw`await cltPoe(env, C); continue; } } /* B1029 */ if (String(env.B1132 || '1') !== '0' && !['of', 'dig', 'conta', 'fim', 'agente'].includes(String(C.st)) && !C.dadosRec && await clt1132(env, C, null, '')) continue;   /* B1132: a cada passo do relógio também */ await cltVolta(env, C, ag); n++;`);
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1132b.json', import.meta.url).pathname, JSON.stringify(H)); console.log('trechos: ' + H.length + ' · tamanho ' + s.length);
