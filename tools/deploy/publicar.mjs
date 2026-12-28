// Publica na nuvem (worker dinseguro-zap) SEM computador: aplica um arquivo de trechos [[velho, novo], ...] sobre o código QUE ESTÁ NO AR
// (não sobre o repositório — o repositório pode ter coisa ainda não aprovada), confere sintaxe, confere que ninguém publicou no meio,
// publica e confere que o ar ficou igual ao enviado e que as configurações (bindings) continuam as mesmas.
// uso (GitHub Actions): node tools/deploy/publicar.mjs tools/deploy/publicar/<arquivo>.json   · segredo CF_API_TOKEN (só "Workers Scripts: Edit")
import fs from 'node:fs';
const ACC = '2bd988c6cefd8274e2ef48653df97911', NOME = 'dinseguro-zap';
const B = `https://api.cloudflare.com/client/v4/accounts/${ACC}/workers/scripts/${NOME}`;
const TK = process.env.CF_API_TOKEN; if (!TK) { console.error('falta o segredo CF_API_TOKEN'); process.exit(2); }
const H = { Authorization: 'Bearer ' + TK };
const arq = process.argv[2]; const trechos = JSON.parse(fs.readFileSync(arq, 'utf8'));
/* 27/12 (B1080): logo depois de publicar a Cloudflare respondeu 404 na leitura e a Action ficou vermelha com a publicação feita → lê até 5 vezes, de 3 em 3 s */
async function noAr() { let r; for (let i = 0; i < 5; i++) { r = await fetch(B + '/content/v2', { headers: H }); if (r.ok) break; await new Promise(z => setTimeout(z, 3000)); } if (!r.ok) throw new Error('ler o ar: HTTP ' + r.status); const fd = await r.formData(); const f = fd.get('worker.js'); return typeof f === 'string' ? f : await f.text(); }
async function bindings() { const r = await fetch(B + '/settings', { headers: H }); const j = await r.json(); if (!j.success) throw new Error('ler configurações: ' + JSON.stringify(j.errors).slice(0, 200)); return j.result.bindings.map(b => b.name + ':' + b.type + ':' + (b.type === 'plain_text' ? b.text : '')).sort().join('|'); }
const s0 = await noAr(); const b0 = await bindings(); let s = s0; let k = 0;
for (const [velho, novo] of trechos) { k++; const n = s.split(velho).length - 1; if (n !== 1) { console.error(`trecho ${k}: aparece ${n} vez(es) no ar — nada publicado`); process.exit(1); } s = s.replace(velho, () => novo); }
try { new Function(s.replace('export default {', 'const W8={')); } catch (e) { console.error('sintaxe: ' + e.message + ' — nada publicado'); process.exit(1); }
if ((await noAr()) !== s0) { console.error('AR MUDOU no meio (alguém publicou) — rode de novo'); process.exit(1); }
const fd = new FormData(); fd.append('metadata', new Blob([JSON.stringify({ main_module: 'worker.js' })], { type: 'application/json' })); fd.append('worker.js', new Blob([s], { type: 'application/javascript+module' }), 'worker.js');
const r = await fetch(B + '/content', { method: 'PUT', headers: H, body: fd }); const j = await r.json(); if (!j.success) { console.error('publicar: HTTP ' + r.status + ' ' + JSON.stringify(j.errors).slice(0, 300)); process.exit(1); }
/* 28/12 (B1120): logo depois de publicar a leitura devolveu a versão antiga e a Action ficou vermelha com a publicação feita → relê até 6 vezes, de 5 em 5 s, antes de acusar */
let s2 = await noAr(); for (let i = 0; i < 5 && s2 !== s; i++) { await new Promise(z => setTimeout(z, 5000)); s2 = await noAr(); } const b2 = await bindings();
console.log(`publicado: ${trechos.length} trecho(s) · tamanho ${s0.length} → ${s2.length} · ar igual ao enviado: ${s2 === s} · configurações iguais: ${b2 === b0}`);
if (s2 !== s || b2 !== b0) process.exit(1);
