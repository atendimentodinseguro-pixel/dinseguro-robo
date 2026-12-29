// gera a B1204: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1204.json · uso: node tools/deploy/gera_b1204.mjs [caminho do worker] [pasta de saída]
// B1204 (Stefany 29/12/2026 09:41, 09:53 e 10:03): a 01 A fica só para empréstimo novo — a nuvem para de recolocá-la em quem só tem aumento, troca ou renovação. Estende a B1118.
import fs from 'node:fs';
const W = process.argv[2] || new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a regra e a chave de desligar, logo depois da B1118
const z = `const zj1118 = (env, D, P) => { try { if (D && Array.isArray(D.add) && seg1118(env, P)) D.add = D.add.filter(e => e !== ZJ_ET.A); } catch (e) {} return D; };`;
t(z, z + `
/* B1204 (Stefany 29/12/2026 09:41, com a foto de uma conversa: "Tag 01A para cliente que só tem aumento" · 09:53: "A 01 A fica só para empréstimo novo" · 10:03: "Sim", à pergunta de consertar a nuvem): a 01 A tirada às 09:42 de uma cliente com margem R$ 0,00 e só aumento voltou às 09:45 pela B667, porque a 05 A, a 05 D, a 08 e a 09 não contavam como etiqueta de etapa e a B1118 só segura quem recebeu a oferta pela nuvem nos últimos 8 dias. Agora, antes de pôr a 01 A, a B667, o zelador e o fechamento da janela de 24 h olham a etiqueta de produto do contato (05 A/D/O, aumento aguardando, 08 A/P/D, 09 A/P/D): tem uma dessas e não tem empréstimo novo (simulação da nuvem com valor, ou proposta de empréstimo novo não cancelada de até 120 dias no New Corban) → a 01 A não entra. Sem etiqueta de produto → tudo como antes. E o link que a nuvem manda de proposta digitada fora dela (B536 e adoção) leva a etiqueta do produto: aumento 05 A · troca 08 P · renovação 09 P · empréstimo novo 01 A. Só etiqueta: não tira nenhuma, não manda mensagem, não muda card nem régua. B1204 = 0 volta tudo como era; contadores b1204_nao e b1204_link */
const b1204On = env => String((env && env.B1204) || '1') !== '0';
const prodEt1204 = et => [AUM_ET_LINK, AUM_ET_D, AUM_ET_AG, ET1118['05O'], ...['08A', '08P', '08D', '09A', '09P', '09D'].map(k => ETQ_P780[k])].some(e => (et || []).includes(e));
async function novo1204(env, fone, P) { if (P === undefined) { try { P = await f2Pega(env, fone); } catch (e) { P = null; } } if (P && !+P.semMargem && numL2(P.lib) > 0) return 1; const f = f13(fone), k = 'n1204_' + f, ag = Date.now(); try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(k, ag).first(); if (r) return +r.v; } catch (e) {}
  let cpf = so2((P && P.cpf) || ''); if (!cpf) { try { const r = await env.DB.prepare('SELECT v FROM aum WHERE fone IN (?1, ?2) LIMIT 1').bind(f, f.slice(0, 4) + f.slice(5)).first(); cpf = so2((JSON.parse((r && r.v) || '{}') || {}).cpf); } catch (e) {} } if (!cpf) { try { cpf = so2(await ncCpfPorFone(env, f)); } catch (e) {} } const c = cpf.replace(/^0+/, ''); if (c.length < 8) return -1;
  let L = null; try { const r = await ncReq2(env, 'GET', '/proposals?search=' + c + '&search_type=cpf&per_page=30'); L = r && Array.isArray(r.data) ? r.data : null; } catch (e) {} if (!L) return -1;
  const n = L.some(x => x && so2((x.customer || {}).cpf).replace(/^0+/, '') === c && cadProd854(x) === 'novo' && String(x.stage || '') !== 'canceled' && ag - (Date.parse(String((x.dates || {}).created_at || '').replace(' ', 'T')) || 0) < 120 * 864e5) ? 1 : 0; try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(n), ag + 3 * 3600000).run(); } catch (e) {} return n; }   /* 1 tem empréstimo novo · 0 não tem · -1 não deu para saber; a resposta do New Corban vale 3 h */
async function naoA1204(env, fone, et, P) { try { if (!b1204On(env) || !prodEt1204(et) || (await novo1204(env, fone, P)) === 1) return false; try { await cntMais(env, 'b1204_nao'); } catch (e) {} return true; } catch (e) { return false; } }
const etLink1204 = (env, P) => { try { const q = P && P.prod1204; if (!b1204On(env) || !Array.isArray(q) || String(q[0]) !== String(P.proposta)) return F2_ET_A; return { aumento: AUM_ET_LINK, port: ETQ_P780['08P'], refin: ETQ_P780['09P'] }[q[1]] || F2_ET_A; } catch (e) { return F2_ET_A; } };`);

// 2) B667: card em Simulação/Link sem etiqueta de etapa
t(`quer = ZEL_ET.d; if (quer) { const z = await zrApi(`, `quer = ZEL_ET.d; if (quer === ZEL_ET.a && await naoA1204(env, fone, et)) quer = '';   /* B1204 */ if (quer) { const z = await zrApi(`);

// 3) zelador ao fechar a conversa
t(`{ etq = ''; e1 = 'B1118 sem a 01 A'; }   /* B1118 */`, `{ etq = ''; e1 = 'B1118 sem a 01 A'; }   /* B1118 */ if (etq === ZEL_ET.a && await naoA1204(env, r.fone, et)) { etq = ''; e1 = 'B1204 sem a 01 A'; }   /* B1204 */`);

// 4) fechamento da janela de 24 h
t(`const D = zj1118(env, zjDecide(et, st, L, P, b1037On(env)), P);   /* B1118 */`, `const D = zj1118(env, zjDecide(et, st, L, P, b1037On(env)), P);   /* B1118 */ if (D && Array.isArray(D.add) && D.add.includes(ZJ_ET.A) && await naoA1204(env, r.fone, et, P)) D.add = D.add.filter(e => e !== ZJ_ET.A);   /* B1204 */`);

// 5) link que a nuvem manda de proposta digitada fora dela: etiqueta do produto
t(`tipo: 'agente', aglk: ag, adotada: 1 });`, `tipo: 'agente', aglk: ag, adotada: 1, prod1204: [num, cadProd854(q)] });`);
t(`prazo: String(pp.term || 108), tipo: 'aceite', adotada: 1, cliT: +x.ag || ag };`, `prazo: String(pp.term || 108), tipo: 'aceite', adotada: 1, prod1204: [num, cadProd854(a)], cliT: +x.ag || ag };`);
const l = `let e1 = '?', e2 = '?', e4 = '?'; try { e1 = await zrApi(env, '/api/vincular_etiquetas', { chatId: String(P.fEnvio), labels_to_add: [F2_ET_A], labels_to_remove: [] }, P); } catch (e) {}`;
const l2 = l.replace('[F2_ET_A]', '[etLink1204(env, P)]') + ` if (etLink1204(env, P) !== F2_ET_A) { try { await cntMais(env, 'b1204_link'); } catch (e) {} }   /* B1204 */`;
t(`naConv = !!(ms && ms.some(m => f2TxtMsg(m).includes(P.link))); } catch (e) {}\n  ` + l, `naConv = !!(ms && ms.some(m => f2TxtMsg(m).includes(P.link))); } catch (e) {}\n  ` + l2);
t(`F2_TREENVIA(P.nm, horaBR(), link)); if (!r || !r.ok) return false;\n  ` + l, `F2_TREENVIA(P.nm, horaBR(), link)); if (!r || !r.ok) return false;\n  ` + l2);

const O = process.argv[3] || new URL('./publicar', import.meta.url).pathname;
fs.writeFileSync(W, s); fs.writeFileSync(O + '/b1204.json', JSON.stringify(H, null, 1)); console.log(H.length + ' trechos · tamanho ' + s.length);
