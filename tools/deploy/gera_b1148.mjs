// gera a B1148 (anuência da portabilidade com o texto aprovado da troca) · uso: node tools/deploy/gera_b1148.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`const r9 = await anuAutoZap(env, c, f9, nm, bn, num);`, String.raw`const r9 = await anuAutoZap(env, c, f9, nm, bn, num, port1148(env, d, top.tx));`);
t(String.raw`async function anuAutoZap(env, c, f9, nm, bn, num) {`, String.raw`/* B1148 (engenheiro 28/12, falhas 4951 e 4953; texto da B723, ok da Stefany 21/12 11:24): na anuência da PORTABILIDADE a mensagem automática do Zap dizia 'já aprovou o seu empréstimo… para o dinheiro cair na sua conta', mas ainda faltam o saldo e a anuência do refin. Agora sai a linha da troca, a mesma do WhatsApp Web. O refin da port com 'AG SALDO' também. B1148 = 0 desliga; contador b1148_port */
const port1148 = (env, d, tx) => { if (String((env && env.B1148) || '1') === '0') return 0; const n = String((((d || {}).proposal || {}).product || {}).name || ''); return /^(Portabilidade|Port com Refin)$/i.test(n) || (/^Refin da Port$/i.test(n) && /AG\w*\.?\s+(?:SALDO|SLDO)/i.test(String(tx || ''))) ? 1 : 0; };
const ANU_LINHA_PORT = nm => (nm ? nm + ', a' : 'A') + ' troca do seu contrato já está andando no banco 🎉 Agora falta só a *sua confirmação no Meu INSS* para o banco seguir com a troca. Olha aqui como fazer 👇';
async function anuAutoZap(env, c, f9, nm, bn, num, port) {`);
t(String.raw`const sid = zrSidDe(c); const r1 = await zrEnvia(env, sid, f9, ANU_LINHA(nm, bn));`, String.raw`const sid = zrSidDe(c); if (port) { try { await cntMais(env, 'b1148_port'); } catch (e) {} } const r1 = await zrEnvia(env, sid, f9, port ? ANU_LINHA_PORT(nm) : ANU_LINHA(nm, bn));`);
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1148.json', import.meta.url).pathname, JSON.stringify(H)); console.log('trechos: ' + H.length + ' · tamanho ' + s.length);
