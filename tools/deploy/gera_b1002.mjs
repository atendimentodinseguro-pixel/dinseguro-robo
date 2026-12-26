// gera a B1002: aplica o trecho em nuvem/worker.js e salva tools/deploy/publicar/b1002.json · uso: node tools/deploy/gera_b1002.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t("const falhaTxt = (env, linha) => { const t = String(linha);", `/* B1002 (engenheiro 26/12, falhas 4495 e 4335): 'B959: retorno marcado para…' e 'B949: mensagem do agente pelo WhatsApp Web na fila do robô…' só são escritas quando DEU CERTO; a palavra 'travou' ou 'não consegui' vinha do texto do agente e chamava o engenheiro à toa. O FALHA_RE olha só o começo, sem esse texto. B1002 = 0 desliga */
const falhaTxt = (env, linha) => { const t = String(linha); if (String((env && env.B1002) || '1') !== '0') { const m1002 = /^\\S{1,8} (?:B959: retorno marcado para \\d\\d\\/\\d\\d às [\\d:hH]+|B949: mensagem do agente pelo WhatsApp Web (?:na fila do robô|guardada para as 8h))(?=: )/.exec(t); if (m1002) return m1002[0]; }   /* B1002 */`);
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1002.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
