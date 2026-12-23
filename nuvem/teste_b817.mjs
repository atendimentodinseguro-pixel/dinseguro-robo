// Teste do B817 — reciclo: troca reprovada ou cancelada no acompanhamento (sem ser retenção) chama o agente para refazer em outro banco.
// uso: TZ=UTC node --no-warnings nuvem/teste_b817.mjs   (roda o trecho REAL da nuvem, recortado do worker; números inventados)
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 500)); } };
const linha = ini => { const i = src.indexOf(ini); if (i < 0) throw new Error('não achei: ' + ini); return src.slice(i, src.indexOf('\n', i)); };
const i = src.indexOf("if (/REPROV|CANCEL/i.test(ds + ' ' + stg)) { let ag817"); const fimM = '/* B817: reciclo */'; const j = src.indexOf(fimM, i) + fimM.length; if (i < 0 || j < i) throw new Error('bloco B817 não achado');
const bloco = src.slice(i, j);
const F = new Function(linha('const rptMot817 =') + '\n' + linha('const RPT817 =') + '\n return { rptMot817, RPT817 };')();
// ---------- motivo lido das observações ----------
const obsCTC = ['<strong>Alteração de Proposta:</strong> - <strong>DATA DE CANCELAMENTO</strong>, de \'Sem Data\' para \'22/12/2026\'', 'API', 'Proposta reprovada devido a analise da proposta de Refinanciamento', '(SrvEsteiraAut) Solicitação de alteração automática de status para REP.', 'A proposta não foi localizada no CTC.', 'Cadastro Finalizado com Sucesso ! Proposta 980000001'];
T('motivo: escolhe a frase que explica', /localizada no CTC|reprovada devido/.test(F.rptMot817(obsCTC)), F.rptMot817(obsCTC));
T('motivo: ignora linhas de sistema', !/Alteração de Proposta|^API$|Cadastro Finalizado/.test(F.rptMot817(obsCTC)));
T('motivo: sem nada útil → vazio', F.rptMot817(['API', 'REPROVADA', 'Cadastro Finalizado com Sucesso ! Proposta 980000002']) === '');
T('motivo: política do banco', /Pol[ií]tica Interna 41/.test(F.rptMot817(['REPROVADA', 'IR - Política Interna 41'])));
// ---------- instrução ao agente ----------
const a1 = F.RPT817('in_progress', 'A proposta não foi localizada no CTC.', 1), a2 = F.RPT817('canceled', '', 0);
T('agente: diz REPROVADA e o motivo', /REPROVADA/.test(a1) && /localizada no CTC/.test(a1));
T('agente: C6 + CTC → fazer fora do C6', /fazer fora do C6/.test(a1));
T('agente: manda refazer em outro banco pela TROCA', /OUTRO banco/.test(a1) && /PEDIDO À NUVEM: TROCA/.test(a1));
T('agente: fala da regra de não assustar', /não foi aprovada pelo banco/.test(a1) && /NUNCA diga cancelada, negada ou recusada/.test(a1));
T('agente: cancelada sem motivo', /CANCELADA/.test(a2) && /sem repetir o banco que reprovou/.test(a2) && !/motivo no New Corban/.test(a2));
// ---------- o trecho da régua ----------
const roda = new Function('rptMot817', 'RPT817', 'ncReq2', 'f2Prox8', 'avisaNtfy', 'diaCnt', 'cntMais', 'return async (env, R, ds, stg, id, hh, ag) => { const out = { agente: [], fim: null, grava: 0, aviso: [], cnt: [], saiu: "" }; const agente = async m => { if (env.__agFalha) throw new Error("x"); out.agente.push(m); }; const fim = async m => { out.fim = m; }; const grava = async () => { out.grava++; }; const avisaNtfy0 = avisaNtfy; avisaNtfy = async (e, t, d) => { out.aviso.push(t + " | " + d); }; const cntMais0 = cntMais; cntMais = async (e, k) => { out.cnt.push(k); }; for (const _ of [1]) { ' + bloco + ' out.saiu = "seguiu"; } return out; }')
  (F.rptMot817, F.RPT817, async (e, m, p) => ({ data: (globalThis.__obs || []).map(t => ({ text: t })) }), () => 999, async () => {}, () => '2026-12-23', async () => {});
const novoEnv = extra => { const kv = new Set(); return Object.assign({ DB: { prepare: () => ({ bind: (k) => ({ run: async () => { const novo = !kv.has(k); kv.add(k); return { meta: { changes: novo ? 1 : 0 } }; } }) }) } }, extra || {}); };
globalThis.__obs = obsCTC; let env = novoEnv();
let R = { fone: '5511900000817', nm: 'Fulano', id: 15000001, c6: 1 }; let o = await roda(env, R, 'REPROVADA', 'in_progress', 15000001, 10, 1);
T('reprovada no horário: chama o agente 1 vez', o.agente.length === 1 && /RECICLO/.test(o.agente[0]) && /fazer fora do C6/.test(o.agente[0]), o);
T('régua para dizendo o motivo e que o agente foi chamado', /REPROVADA/.test(o.fim) && /B817/.test(o.fim) && /CTC|reprovada devido/.test(o.fim) && R.parou === 1, o.fim);
T('não avisa a Stefany quando o agente foi chamado', o.aviso.length === 0, o.aviso);
T('conta o reciclo', o.cnt.includes('b817_reciclo'), o.cnt);
R = { fone: '5511900000817', nm: 'Fulano', id: 15000003, c6: 1 }; o = await roda(env, R, 'REPROVADA', 'in_progress', 15000003, 11, 1);
T('2ª troca do mesmo cliente no mesmo dia: não chama o agente de novo', o.agente.length === 0 && /B817/.test(o.fim) && o.aviso.length === 0, o);
env = novoEnv(); R = { fone: '5511900000818', nm: 'Beltrano', id: 15000005 }; o = await roda(env, R, 'REPROVADA', 'in_progress', 15000005, 23, 1);
T('fora do horário: espera as 8h, não para a régua nem chama ninguém', o.agente.length === 0 && o.fim === null && o.grava === 1 && R.prox === 999 && R.stT === 0 && o.aviso.length === 0, o);
env = novoEnv({ __agFalha: 1 }); R = { fone: '5511900000819', nm: 'Sicrano', id: 15000007 }; o = await roda(env, R, 'CANCELADA', 'canceled', 15000007, 10, 1);
T('agente não pôde ser chamado: avisa a Stefany como antes', o.agente.length === 0 && o.aviso.length === 1 && /cancelada/.test(o.aviso[0]) && !/B817/.test(o.fim), o);
env = novoEnv({ B817: '0' }); R = { fone: '5511900000820', nm: 'Antigo', id: 15000009 }; o = await roda(env, R, 'REPROVADA', 'in_progress', 15000009, 10, 1);
T('B817 = 0: igual ao antigo (para a régua e avisa a Stefany)', o.agente.length === 0 && o.aviso.length === 1 && o.fim === 'proposta 15000009 REPROVADA in_progress' && R.parou === 1, o);
env = novoEnv(); R = { fone: '5511900000821', nm: 'Vivo', id: 15000011 }; o = await roda(env, R, 'AGUARDA SLDO PORT', 'in_progress', 15000011, 10, 1);
T('proposta que não está reprovada: nada acontece', o.agente.length === 0 && o.fim === null && o.saiu === 'seguiu', o);
console.log(`B817: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
