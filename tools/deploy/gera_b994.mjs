// gera a B994: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b994.json · uso: node tools/deploy/gera_b994.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
// (a) toque da simulação
const A = "const notaT979 = (env, ms, ag) => {";
t(A, `/* B994 (engenheiro 26/12): (a) falha 4449, final 5967: o toque 'é só me responder SIM' saía para quem tinha nota do agente '⛔ NUVEM: "sim" agora … NÃO é aceite' (aumento assinado, troca parada pelo Não Me Perturbe); a nota mais nova que a última fala do cliente segura o toque da simulação por 36 h. (b) falha 4450, final 4312: o cliente viu no link o nome da mãe e a data do documento errados, e o AJUSTAR DADOS não tinha como corrigir; agora aceita mae= e emissao=dd/mm/aaaa (orgao= opcional), só quando o agente manda com '='. Sem isso, a mãe é a do cadastro e o RG segue a regra da B548. (c) a redigitação por ajuste leva a chave com o nº da proposta trocada: com a mesma tabela, parcela e conta, a chave repetia e o New Corban podia devolver a digitação antiga. B994 = 0 desliga (a) e (c) e recusa os campos da (b); contadores b994_toque, b994_dado */
const b994On = env => String((env && env.B994) || '1') !== '0';
const nota994 = (env, ms, ag) => { try { if (!b994On(env)) return 0; const T = m => Date.parse(m && m.createdAt) || 0, L = (ms || []).filter(m => m && !m.isRemoved), u = Math.max(0, ...L.filter(m => m.autor === 'usuario').map(T)); const N = L.filter(m => m.autor === 'comentario' && T(m) > u && ag - T(m) < 36 * 3600000 && /AGENTE NUVEM/.test(f2TxtMsg(m))).sort((a, b) => T(a) - T(b)).pop(); return N && f2TxtMsg(N).split('\\n').some(l => /⛔\\s*NUVEM\\b[^:\\n]{0,24}:[^\\n]*["“]sim["”][^\\n]*\\bN[ÃA]O\\s+é\\s+aceite/i.test(l)) ? T(N) : 0; } catch (e) { return 0; } };
function doc994(t) { const d = {}; const kv = k => { const m = String(t || '').match(new RegExp('(?:^|\\\\s)(?:' + k + ')\\\\s*=\\\\s*([^=;\\\\n]+?)(?=\\\\s+[\\\\wçãúó]+\\\\s*[=:]|;|\\\\n|$)', 'i')); return m ? m[1].trim() : ''; }; const M = kv('m[ãa]e').toUpperCase().replace(/\\s+/g, ' '); if (/^[A-ZÀ-Ú']{2,}(?: [A-ZÀ-Ú']+)+$/.test(M) && M.length <= 60) d.mae = M; const e = kv('emiss[ãa]o').match(/^(\\d{2})\\/(\\d{2})\\/(\\d{4})$/); if (e) { const x = new Date(Date.UTC(+e[3], +e[2] - 1, +e[1])); if (x.getUTCDate() === +e[1] && x.getUTCMonth() === +e[2] - 1 && +e[3] >= 1940 && x.getTime() <= Date.now()) d.rgEmi = e[3] + '-' + e[2] + '-' + e[1]; } const o = kv('[óo]rg[ãa]o').toUpperCase(); if (d.rgEmi && /^[A-Z][A-Z\\/ -]{1,14}$/.test(o)) d.rgOrg = o; return d; }
${A}`);
const B = "      if (acao === 'toque') { const p967 = pend967(env, ms, ag);";
t(B, `      if (acao === 'toque') { const n994 = nota994(env, ms, ag); if (n994) { delete S.prox; if (+S.n994 !== n994) { S.n994 = n994; try { await log(env, 'zel', r.fone.slice(-4) + ' toque da simulação NÃO sai: a nota do agente das ' + hm2(n994) + ' diz que SIM não é aceite (B994)'); await cntMais(env, 'b994_toque'); } catch (e) {} } await grava(ag); return; } }   /* B994 */
${B}`);
// (b) mãe e emissão
const C = "if (c984) d.conta = c984; }   /* B984 */ } return d; }";
t(C, "if (c984) d.conta = c984; }   /* B984 */ } Object.assign(d, doc994(t)); return d; }");
const D = "  if (!mud.length) return 'não achei no pedido qual dado mudar (use cep=, numero=, complemento=, rua=, bairro=, cidade=, conta=)';";
t(D, `  if (b994On(env)) { if (d.mae) { F.mae = d.mae; mud.push('nome da mãe'); } if (d.rgEmi) { F.rgEmi = d.rgEmi; if (d.rgOrg) F.rgOrg = d.rgOrg; mud.push('emissão do documento'); } if (d.mae || d.rgEmi) { try { await cntMais(env, 'b994_dado'); } catch (e) {} } }   /* B994 */
  if (!mud.length) return 'não achei no pedido qual dado mudar (use cep=, numero=, complemento=, rua=, bairro=, cidade=, conta=, mae=, emissao=dd/mm/aaaa)';`);
const E = "P.ant = [].concat(P.ant || [], [{ proposta: String(P.proposta), banco: bA, lib: P.libReal || P.lib, t: Date.now(), subst: 1, aj: mud.join(', ') }]).slice(-5);";
t(E, "if (b994On(env)) P.aj994 = String(P.proposta).slice(-6);   /* B994 */ " + E);
const G = "'-c' + bc + so2(ct).slice(-4);\n  const corpo = slug === 'qualibank' ? {";
t(G, "'-c' + bc + so2(ct).slice(-4) + (P.aj994 && b994On(env) ? '-j' + P.aj994 : '');\n  if (F.rgEmi && slug !== 'qualibank' && b994On(env)) Object.assign(cli, { document_number: so2(P.cpf).padStart(11, '0'), document_issuance_date: F.rgEmi, document_issuer: F.rgOrg || 'SSP' });   /* B994 */\n  const corpo = slug === 'qualibank' ? {");
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b994.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
