// gera a B995: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b995.json · uso: node tools/deploy/gera_b995.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
// (a) retomada: a nota SEM ENVIO do agente na conversa aberta, depois da parada, resolve a pendência
const A = "async function outra984(env, fone, conv, t0) {";
t(A, `/* B995 (engenheiro 26/12): (a) falha 4457, final 9343: a pendência voltava de 2 em 2 h pela fala de uma conversa antiga já fechada; a resposta tinha saído na conversa aberta ANTES da parada e o agente anotava SEM ENVIO, que a retomada não lia. Agora a nota 'AGENTE NUVEM … SEM ENVIO' depois da parada, sem fala nova do cliente, resolve. (b) final 9647: a FACTA cancelou com 'CANCELADO - Operação reprovada por política interna' só nas observações; o status curto dizia 'CANCELADO - INCLUSAO PELA WEB' e a nuvem não foi ao próximo banco. Agora, sem recusa no status curto, lê as observações do banco. (c) falha 4447, final 7397: o convite TUDO dizia 'a sua parcela continua a mesma' com o aumento no meio. B995 = 0 desliga; contadores b995_nota e b995_mot */
const b995On = env => String((env && env.B995) || '1') !== '0';
const semEnvio995 = (env, L, t0) => { if (!b995On(env)) return false; const T = m => Date.parse(m && m.createdAt) || 0, V = (L || []).filter(m => m && !m.isRemoved), N = V.filter(m => m.autor === 'comentario' && T(m) > (+t0 || 0) + 60000 && /AGENTE NUVEM/.test(f2TxtMsg(m)) && /\\bSEM ENVIO\\b/.test(f2TxtMsg(m))).sort((a, b) => T(a) - T(b)).pop(); return !!N && !V.some(m => m.autor === 'usuario' && T(m) > T(N)); };
async function mot995(env, id) { try { if (!b995On(env) || !id) return ''; const r = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=15'); const x = ((r && r.data) || []).filter(y => y && String(y.source || '') === 'API' && /CANCELAD/i.test(String(y.status_label || ''))).map(y => String(y.text || '').replace(/<[^>]+>/g, ' ').replace(/\\s+/g, ' ').trim()).find(z => /CANCELAD[OA]\\b.*(reprovad|recusad|negad|pol[íi]tica)/i.test(z) && !/CLIENTE|DESIST/i.test(z)); return x ? x.replace(/^\\d+\\s*-\\s*/, '').slice(0, 90) : ''; } catch (e) { return ''; } }
${A}`);
t("return !!u && u.autor === 'atendente' && T(u) > (+t0 || 0) + 60000; } catch (e) { return false; } }",
  "if (!!u && u.autor === 'atendente' && T(u) > (+t0 || 0) + 60000) return true; if (b995On(env) && semEnvio995(env, await f2ConvZapPag(env, String(c._id), +t0 || 0), t0)) { try { await cntMais(env, 'b995_nota'); } catch (e) {} return true; } return false; /* B995 */ } catch (e) { return false; } }");
// (b) motivo de verdade da cancelada
t("if (mot0) motivo = String(mot0).slice(0, 90);   /* B565:",
  "if (!mot0 && P.propNc && !f2Np(motivo) && !F2_RECUSA.test(motivo) && !/pol[íi]tica|recusad|reprovad|n[ãa]o aprovad|negad/i.test(motivo)) { const m995 = await mot995(env, P.propNc); if (m995) { motivo = m995; try { await cntMais(env, 'b995_mot'); } catch (e) {} } }   /* B995 */ if (mot0) motivo = String(mot0).slice(0, 90);   /* B565:");
// (c) convite TUDO
t("const soTroca = rs9.every(y => y.tipo !== 'margem');", "const soTroca = rs9.every(y => y.tipo !== 'margem' && (y.tipo !== 'aumento' || !b995On(env)));   /* B995 */");
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b995.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
