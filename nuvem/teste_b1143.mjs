// Teste da B1143 — troca do C6 com "não foi localizada no CTC": o motivo real vem do refin. Dados inventados.
// uso: TZ=UTC node --no-warnings nuvem/teste_b1143.mjs   (WORKER=/caminho testa outra cópia)
import fs from 'node:fs';
const S = fs.readFileSync(process.env.WORKER || new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 600)); } };
const linha = p => S.split('\n').find(l => l.startsWith(p)) || '';
const a = S.indexOf("if (/REPROV|CANCEL/i.test(ds + ' ' + stg)) { let ag817"), b = S.indexOf('/* B817: reciclo */', a); const bloco = S.slice(a, b);
const ob = (text, h) => ({ text, created_at: '2026-12-27T' + h + '-03:00' });
const CTC = [ob('CANCELADA', '23:05:14'), ob('A proposta não foi localizada no CTC.', '22:08:22'), ob('AGUARDA REFIN', '11:35:46')];
const roda = async (obR, extra = {}, env0 = {}) => { const out = { ag: [], fim: '', cnt: [], pedidos: [] }; const kv = new Set();
  const env = Object.assign({ DB: { prepare: () => ({ bind: k => ({ run: async () => { const n = !kv.has(k); kv.add(k); return { meta: { changes: n ? 1 : 0 } }; } }) }) } }, env0);
  const f = new Function('env', 'R', 'ds', 'stg', 'id', 'hh', 'ag', 'ncReq2', 'f2Prox8', 'avisaNtfy', 'diaCnt', 'cntMais', 'agente', 'fim', 'grava', linha('const REAL1143') + '\n' + linha('const real1143') + '\n' + linha('const rptMot817 =') + '\n' + linha('const RPT817 =') + '\nreturn (async () => { for (const _ of [1]) { ' + bloco + ' } })();');
  const R = Object.assign({ fone: '5511900000817', nm: 'Fulano', id: 1, refin: 2, c6: 1 }, extra); const id = extra.idR || 1;
  await f(env, R, 'CANCELADA', 'canceled', id, 10, 1, async (e, m, p) => { out.pedidos.push(p); if (/\/2\//.test(p)) { if (obR === 'falha') throw new Error('x'); return { data: obR }; } return { data: extra.obP || CTC }; }, () => 9, async () => {}, () => 'd', async (e, k) => { out.cnt.push(k); }, async m => { out.ag.push(m); }, async m => { out.fim = m; }, async () => {}); return out; };
const antigo = m => /C6 não localizou o contrato: fazer fora do C6/.test(m);
let o = await roda([ob("A proposta de portabilidade '980000001' não foi localizada no CTC.", '22:08:22'), ob('Proposta Aprovada com Beneficio Bloqueado ou Inelegivel para Emprestimo', '10:00:00')]);
T('benefício bloqueado → desbloqueio, não outro banco', o.ag.length === 1 && /DESBLOQUEIO/.test(o.ag[0]) && /NÃO é caso de outro banco/.test(o.ag[0]) && !antigo(o.ag[0]), o);
T('conta e registra o motivo real', o.cnt.includes('b1143_real') && /B1143/.test(o.fim) && /Beneficio Bloqueado/.test(o.fim), o);
o = await roda([ob('CPF do cliente bloqueado para operar com o C6 Consig', '10:00:00')]); T('CPF bloqueado no C6 → não digitar mais lá', /não digitar mais no C6/.test(o.ag[0]), o);
o = await roda([ob('CANCELAMENTO AUTOMÁTICO - DECURSO DE PRAZO 10 DIAS INATIVO', '22:08:22'), ob('Proposta nao passivel de comissao. Cliente esta no Nao Me Perturbe', '11:27:50')]); T('Não Me Perturbe → só no Quali', /só no Quali/.test(o.ag[0]), o);
o = await roda([ob('Proposta cancelada por solicitacao do cliente durante o aceite', '10:00:00')]); T('cliente recusou → C6 continua valendo', /quem recusou foi o CLIENTE/.test(o.ag[0]) && /C6 continua valendo/.test(o.ag[0]), o);
for (const m of ['Reprovado Politica Interna 66', 'Beneficio do tipo Invalidez sem pericia identificada']) { o = await roda([ob(m, '10:00:00')]); T('fora do C6: ' + m, o.ag[0].includes(m) && /fazer fora do C6/.test(o.ag[0]), o); }
o = await roda([ob('Proposta Aprovada com Beneficio Bloqueado ou Inelegivel para Emprestimo', '08:00:00'), ob('Reprovado Politica Interna 66', '12:00:00')]); T('vale o motivo mais novo, em qualquer ordem', /Politica Interna 66/.test(o.ag[0]), o);
T('o motivo e o que fazer cabem nas primeiras 330 letras', o.ag[0].indexOf('fazer fora') < 330);
o = await roda([ob('AGUARDA SLDO PORT', '10:00:00')]); T('refin sem motivo: como antes', antigo(o.ag[0]) && !o.cnt.includes('b1143_real'), o);
o = await roda('falha'); T('leitura do refin falhou: como antes, e o agente é chamado', o.ag.length === 1 && antigo(o.ag[0]), o);
o = await roda([ob('Reprovado Politica Interna 66', '10:00:00')], { c6: 0 }); T('outro banco: não lê o refin', o.pedidos.length === 1, o);
o = await roda([], { obP: [ob('IR - Política Interna 41', '10:00:00')] }); T('motivo próprio da troca: não lê o refin', o.pedidos.length === 1 && /Interna 41/.test(o.ag[0]), o);
o = await roda([ob('A proposta de portabilidade não foi localizada no CTC.', '22:00:00'), ob('Reprovado Politica Interna 66', '10:00:00')], { idR: 2 }); T('quem caiu primeiro foi o refin: usa as observações dele', /Politica Interna 66/.test(o.ag[0]), o);
o = await roda([ob('Reprovado Politica Interna 66', '10:00:00')], {}, { B1143: '0' }); T('B1143 = 0: igual ao antigo', antigo(o.ag[0]) && o.pedidos.length === 1, o);
console.log('B1143:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
