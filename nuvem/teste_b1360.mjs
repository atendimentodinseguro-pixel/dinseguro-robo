// Teste SEM ENVIO da B1360 (engenheiro 30/12, falha 6165): o aumento da pensão que acaba antes das 108 vai na FACTA, no prazo que termina antes. Dados inventados, funções reais.
// uso: node --no-warnings nuvem/teste_b1360.mjs (W8SRC=outra cópia) — usa o mundo de mentira do teste_aum.mjs, sem repetir o código dele.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js');
const t0 = fs.readFileSync(path.join(AQUI, 'teste_aum.mjs'), 'utf8'), c1 = t0.indexOf("T('A01 mínimo"); if (c1 < 0) throw new Error('teste_aum mudou');
const corpo = t0.slice(0, c1).replace('export { semmVivo,', 'export { aumAceita, aumPoe, aumConfere, perf1090, semmVivo,').replace("new URL('./worker.js', import.meta.url).pathname", JSON.stringify(SRC)).replace("db.exec('CREATE TABLE IF NOT EXISTS kv", "db.exec('CREATE TABLE IF NOT EXISTS cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k))'); db.exec('CREATE TABLE IF NOT EXISTS kv").replace('/tmp/worker_aum_teste.mjs', '/tmp/worker_b1360_' + process.pid + '.mjs') + `
const J = o => JSON.parse(JSON.stringify(o)); const cnt = (w, k) => { try { return +((w.db.prepare('SELECT SUM(n) n FROM cnt WHERE k = ?').get(k) || {}).n) || 0; } catch (e) { return 0; } };
const rec = p => ({ status: 'failed', error: { bank_message: 'Prazo de 108 meses não disponível para esta tabela. Prazos ofertados: ' + p + '.' } });
const smart = (t, v) => { const o = J(ofertaF); o.result.simulations.forEach(x => { x.term = t; if (/smart/i.test(x.table_name)) x.released_amount = v; }); return o; };


const NB = String(mundo().f.beneficio || '').replace(/\\D/g, '').replace(/^0+/, ''); T('o mundo tem benefício', NB.length > 5, NB);
const FP = { idade: 50, nascimento: '10/05/1976', especie: '21' };
const data = (w, d) => w.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?, ?, ?)').run('cota1333:' + NB, JSON.stringify({ d }), Date.now() + 9e9);
const em = anos => { const d = new Date(Date.now() - 3 * 864e5); d.setFullYear(d.getFullYear() + anos); return d.toISOString().slice(0, 10); };   /* 01/01: era sempre 27/12 do ano de hoje + anos e errava depois da virada do ano */
const PP = (w, o = {}) => ({ fone: FONE, fEnvio: FONE, sid: 'sess', conv: 'c'.repeat(24), nome: 'Maria Teste', nm: 'Maria', cpf: '12345678909', esp: o.esp || '21', idade: 50, ficha: Object.assign({}, w.f, { renda: 1773.6 }), conta: w.f.conta });
const pede = (w, o) => { const mo = {}; return W.aumOfereceP(w.env, PP(w, o), 1773.6, 'pedido do agente (B676)', { margem: 1.2, extrato: true }, true, mo).then(r => ({ r, mo })); };
const pz = w => w.M.sims.map(s => s.banco + s.body.term).join();
{ const w = mundo({ f: FP, sim: smart(96, 1200) }); data(w, em(9)); const x = await pede(w); const A = w.est(); T('acaba em 9 anos: só FACTA, direto em 96x', x.r === true && pz(w) === 'facta96', [x, pz(w)]); T('oferta certa guardada', A.banco === 'FACTA' && A.of.term === 96 && /1\\.200,00/.test(w.M.msgs[0]), A); T('conta b1360_prazo', cnt(w, 'b1360_prazo') === 1);
  await W.aumTrata(w.env, FONE, 'sim', {}); T('SIM digita a de 96x na FACTA', w.M.digs.length === 1 && w.M.digs[0].banco === 'facta' && w.est().st === 'link', [w.M.digs, w.est().st]); }
{ const w = mundo({ f: FP, sim: smart(84, 1100), seq: [rec('72, 84, 96').error && { status: 'failed', error: { bank_message: 'Prazo de 96 meses não disponível para esta tabela. Prazos ofertados: 72, 84.' } }] }); data(w, em(9)); await pede(w); T('banco não tem 96x: vai a 84x', pz(w) === 'facta96,facta84' && w.est().of.term === 84, pz(w)); }
{ const w = mundo({ f: FP, sim: smart(96, 1200), seq: [{ status: 'failed', error: { bank_message: 'Prazo de 84 meses não disponível para esta tabela. Prazos ofertados: 72, 84, 96.' } }] }); data(w, em(8)); await pede(w); T('nunca sobe para prazo maior que o da data', w.M.sims.every(s => s.body.term <= 84), pz(w)); T('banco devolve prazo maior: não oferece', !w.M.msgs.length, w.M.msgs); }
{ const w = mundo({ f: FP, sim: smart(96, 1200) }); data(w, em(3)); const x = await pede(w); T('nenhum prazo cabe: não simula, não oferece e diz por quê', x.r === false && !w.M.sims.length && !w.M.msgs.length && /nenhum prazo termina antes/.test(x.mo.m || ''), [x, pz(w)]); }
{ const w = mundo({ f: FP }); data(w, em(20)); await pede(w); T('acaba depois das 108: Quali, como era', pz(w) === 'qualibank108', pz(w)); }
{ const w = mundo({ f: FP }); await pede(w); T('sem data guardada: Quali, como era', pz(w) === 'qualibank108' && w.M.msgs.length === 1, pz(w)); }
{ const w = mundo({ f: Object.assign({}, FP, { especie: '41' }) }); data(w, em(9)); await pede(w, { esp: '41' }); T('aposentadoria não é pensão: como era', pz(w) === 'qualibank108', pz(w)); }
{ const w = mundo({ f: FP, env: { B1360: '0' } }); data(w, em(9)); await pede(w); T('B1360 = 0: volta o defeito', pz(w) === 'qualibank108', pz(w)); }
/* caso real: oferta em 108x saiu antes de o extrato trazer a data */
const velha = async env => { const w = mundo({ f: FP, env }); await pede(w); T('preparo: oferta velha 108x', w.est().st === 'oferta' && w.est().of.term === 108); data(w, em(9)); w.M.sims.length = w.M.msgs.length = 0; return w; };
{ const w = await velha(); await W.aumTrata(w.env, FONE, 'sim', {}); T('SIM à velha: não digita, sem mensagem, agente chamado', !w.M.digs.length && !w.M.msgs.length && w.est().st === 'agente' && cnt(w, 'b1360_velha') === 1, [w.M.digs, w.M.msgs, w.est().st]); w.M.sim = smart(96, 1200); const x = await pede(w); T('OFERTA AUMENTO manda a certa', x.r === true && pz(w) === 'facta96' && w.est().st === 'oferta', [x, pz(w)]); await W.aumTrata(w.env, FONE, 'sim', {}); T('e o SIM digita', w.M.digs.length === 1 && w.est().st === 'link', w.M.digs); }
{ const w = await velha(); w.M.sim = smart(96, 1200); const x = await pede(w); T('pedido do agente sem esperar o SIM também passa', x.r === true && w.est().of.term === 96, x); }
{ const w = await velha(); const A = w.est(); A.proposta = 'QUA1'; A.st = 'agente'; await W.aumPoe(w.env, A); const x = await pede(w); T('com proposta gravada: não oferece de novo', x.r === false && x.mo.q === 'andamento', x); }
{ const w = await velha(); const A = w.est(); A.ambos = 1; await W.aumPoe(w.env, A); await W.aumTrata(w.env, FONE, 'sim', {}); T('SIM aos dois: o aumento velho não é digitado', !w.M.digs.length && w.est().st === 'agente', [w.M.digs, w.est().st]); }
{ const w = mundo({ f: FP, sim: smart(96, 1200), op: { status: 'failed', error: { bank_message: 'Operação fora das políticas do banco' } } }); data(w, em(9)); await pede(w); await W.aumTrata(w.env, FONE, 'sim', {}); T('FACTA recusou: não cai no Quali em 108x', w.est().st === 'recusado' && w.M.sims.every(s => s.banco === 'facta'), [w.est().st, pz(w)]); }
console.log('teste_b1360: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
`;
const arq = path.join(AQUI, '.tmp_b1360_' + process.pid + '.mjs'); fs.writeFileSync(arq, corpo); let r; try { r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC }, encoding: 'utf8', timeout: 160000 }); } finally { fs.unlinkSync(arq); try { fs.unlinkSync('/tmp/worker_b1360_' + process.pid + '.mjs'); } catch (e) {} }
console.log((r.stdout || '') + (r.stderr || '').slice(0, 1500)); process.exit(r.status === 0 ? 0 : 1);
