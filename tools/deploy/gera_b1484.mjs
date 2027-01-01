// B1484: gera tools/deploy/publicar/b1484.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "async function nota1034(env, conv) { try {";
const n1 = String.raw`/* B1484 (engenheiro 01/01, falha 6681, final 8911): a nota do agente dizia '⛔ NUVEM: não mandar link nem cobrar a assinatura' e o cliente perguntou 'Se tiver uns 70 de margem libera quanto'; a resposta pronta passou o valor da proposta parada e pediu para terminar a assinatura. Agora vai ao agente: (a) pergunta do valor com a última ordem do agente (até 24 h) de não cobrar a assinatura, porque esse texto pede para assinar; (b) pergunta de suposição sobre margem ('se tiver X de margem'), que não é sobre a proposta. B1484 = 0 desliga; contadores b1034_cobra, b1034_supoe */
const COBRA1484 = /n[ãa]o\s+(?:mand(?:ar|e)\s+(?:[^\s,;.·]+\s+){0,3}nem\s+)?(?:cobr(?:ar|e)|ped(?:ir|e)|peça)\s+(?:[^\s,;.·]+\s+){0,2}assinaturas?(?![a-zà-ú])/i, SUPOE1484 = /(?:^|[^a-zà-ú])se\s+(?:[^\s.!?]+\s+){0,2}(?:tiver|tivesse|houver|sobrar|liberar)(?![a-zà-ú])[^.!?]{0,30}margem/i;
` + "async function nota1034(env, conv, re) { try {";
const a2 = "return L.some(l => /n[ãa]o\\s+mand(?:ar|e)\\s+(?:[^\\s,;.]+\\s+){0,2}(?:links?|toques?)\\b/i.test(l));";
const n2 = "return L.some(l => (re || /n[ãa]o\\s+mand(?:ar|e)\\s+(?:[^\\s,;.]+\\s+){0,2}(?:links?|toques?)\\b/i).test(l));";
const a3 = "return sai1034('nota', 'a nota do agente pede para não mandar link ou toque');   /* B1034 */";
const n3 = a3 + " if (String(env.B1484 || '1') !== '0') { if (SUPOE1484.test(String(x.txt || ''))) return sai1034('supoe', 'pergunta de suposição sobre margem, não é sobre a proposta (B1484)'); if (tipo === 'valor' && await nota1034(env, x.conv, COBRA1484)) return sai1034('cobra', 'a nota do agente pede para não cobrar a assinatura (B1484)'); }";
const T = [[a1, n1], [a2, n2], [a3, n3]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1484.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
