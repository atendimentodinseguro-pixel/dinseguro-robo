// gera a B1166 (dois extratos mandados quase juntos: o anterior também é lido) · uso: node tools/deploy/gera_b1166.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t(String.raw`async function f2ExtratoVe(env, ref) { const ag = Date.now();`, String.raw`/* B1166 (engenheiro 28/12, falha 4930, final 5186): a cliente mandou dois PDFs quase juntos, um de cada benefício, e a nuvem só leu o último. Agora, ao ler um extrato pela 1ª vez, o PDF mandado até 10 min antes também é lido: ganha a nota na conversa e entra no livro de extratos por benefício (B968). A resposta de quem pediu a leitura não muda: segue valendo o último PDF. Só Zap. B1166 = 0 desliga; contador b1166_dois */
async function par1166(env, ref, A, pds, kc, id, R) { try { if (String((env && env.B1166) || '1') === '0' || !R || !R.ok || !A || A.canal !== 'zr' || ref._antes710) return 0; if (!(pds || []).some(x => x < A.t && A.t - x <= 10 * 60000)) return 0; const E = await f2ExtratoVe(env, Object.assign({}, ref, { _antes710: A.t })); await kvPut1438(env, kc, JSON.stringify({ id, r: R }), { expirationTtl: 2 * 86400 }); if (!E || !E.ok || nb1687(E.nb) === nb1687(R.nb)) return 0; try { await cntMais(env, 'b1166_dois'); } catch (e) {} await log(env, 'f2', String(ref.fone || ref.conv).slice(-4) + ' EXTRATO: dois PDFs seguidos, de benefícios diferentes (finais ' + String(E.nb).slice(-4) + ' e ' + String(R.nb).slice(-4) + ') → os dois lidos (B1166)'); return 1; } catch (e) { return 0; } }
async function f2ExtratoVe(env, ref) { const pd1166 = []; const ag = Date.now();`);
t(String.raw`if (ehPdf(mm.mimetype || mm.mimeType, nome, url) && (!A || t >= A.t)) A = { t, url, nome, canal: 'zr' }; }`, String.raw`if (!ehPdf(mm.mimetype || mm.mimeType, nome, url)) continue; pd1166.push(t); if (!A || t >= A.t) A = { t, url, nome, canal: 'zr' }; }`);
t(String.raw`  return Object.assign({}, R, pos); }
/* B657 GUARDA DA TROCA`, String.raw`  await par1166(env, ref, A, pd1166, kc, id, R);   /* B1166 */
  return Object.assign({}, R, pos); }
/* B657 GUARDA DA TROCA`);
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1166.json', import.meta.url).pathname, JSON.stringify(H)); console.log('trechos: ' + H.length + ' · tamanho ' + s.length);
