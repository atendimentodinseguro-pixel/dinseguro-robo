// Teste do B827 — pensão no salário mínimo sem margem: a consulta pede o EXTRATO DE EMPRÉSTIMO no lugar do "sem margem",
// não encerra, guarda a memória do atendimento e, quando o PDF chega, o B825 refaz a conta e a oferta sai sozinha.
// uso: TZ=UTC node --no-warnings nuvem/teste_b827.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 17, 0, 0);   // 14:00 em Brasília
let AGORA = T0; const MIN = 60000, H = 3600000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b827_teste.mjs', SRC.replace('export default {', 'const WORKER827 = {') + '\nexport { aumPede827, AUM_TX827, ext825, aumRelogio, aumCalc };\n');
const W = await import('/tmp/worker_b827_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const CPF = '01234567890', FONE = '5511970000827', CONV = 'aaaaaaaaaaaaaaaaaaaa0827', NB = '1234567890';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");
function mundo(o = {}) { AGORA = T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', B827_ESPERA_MS: '0', KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { envios: [], notas: [], sims: [], pedidos: [], chamadas: [], falhaEnvio: !!o.falhaEnvio };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); S.pedidos.push(m + ' ' + u.replace(/^https:\/\/[^/]+/, ''));
    const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } });
    let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/zapresponder/.test(u)) { if (/\/conversation\/[^/]+\/comment/.test(u)) { S.notas.push(String(b.text || '')); return R({ ok: true }); } if (m === 'POST') { if (b.message !== undefined || b.number !== undefined) S.envios.push({ para: String(b.number || ''), texto: String(b.message || '') }); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) { let mm; if ((mm = u.match(/\/integrations\/([a-z0-9]+)\/simulate-margin/))) { S.sims.push({ banco: mm[1], corpo: b }); return R({ data: { execution_id: 'e' + S.sims.length } }); }
      if (/\/integrations\/executions\//.test(u)) return R({ data: { status: 'completed', result: { simulations: [{ status: 'success', offer_token: 'tok827', table_id: 617, table_name: 'NOVO AUMENTO 108x', released_amount: 1838.21, installment: 42, term: 108, eligibility: 'enabled_eligible' }] } } });
      return R({ data: [], meta: {} }); }
    return R({}); };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:f2', 'log:f1', 'log:aum', 'log:erro', 'log:fire']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const f2 = () => { const r = db.prepare('SELECT st, v FROM f2 WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st }) : null; };
  const poeF2 = P => db.prepare('INSERT OR REPLACE INTO f2 (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, P.st, AGORA, JSON.stringify(Object.assign({ fone: FONE }, P)));
  const aum = () => { try { const r = db.prepare('SELECT st, t, v FROM aum WHERE fone = ?').get(FONE); return r ? Object.assign(JSON.parse(r.v), { _st: r.st, _t: r.t }) : null; } catch (e) { return null; } };
  const poeAum = A => { db.exec('CREATE TABLE IF NOT EXISTS aum (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)'); db.prepare('INSERT OR REPLACE INTO aum (fone, st, t, v) VALUES (?, ?, ?, ?)').run(FONE, A.st, 0, JSON.stringify(Object.assign({ fone: FONE }, A))); };
  // "x" da consulta: quem manda é a própria consulta (aqui só guarda o que sairia)
  const x = Object.assign({ fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste', cpf: CPF, nm: '', ag: AGORA, teste: 0, manda: async (t, rot) => { if (S.falhaEnvio) return false; S.envios.push({ para: FONE, texto: String(t), rot: String(rot || '') }); return true; }, L: async () => {}, E: {} }, o.x || {});
  return { env, S, KVM, cnt, reg, f2, poeF2, aum, poeAum, x };
}
const FICHA = (o = {}) => Object.assign({ nome: 'MARIA TESTE DA SILVA', valorBeneficio: 1621, especie: '21', idade: 60, margem: 0, beneficio: NB, nascimento: '10/05/1966', ddb: '01/02/2015', contratos: [], conta: null }, o);
const EXT = (o = {}) => Object.assign({ ok: 1, nb: NB, base: 1621, disp: 0, consig: 567.35, bloq: 0, emit: '23/12/2026 14:20', id: 'e.pdf', ult: true }, o);
const REF = { fone: FONE, fEnvio: FONE, sid: '', conv: CONV, nome: 'Cliente Teste' };
const anda = min => { AGORA += min * MIN; };

// ───── 1. o texto aprovado ─────
{ const t = W.AUM_TX827('Maria');
  T('1 texto aprovado pela Stefany (23/12 13:28), palavra por palavra', t.replace(/\s+/g, ' ') === 'Maria, conferi aqui: hoje a sua margem para empréstimo novo está toda usada 🙏 Mas com o *aumento do salário do INSS* pode abrir um espaço novo no seu benefício. Para eu calcular o valor certinho, preciso do seu *extrato de empréstimo* (no app ou site *Meu INSS*, em "Extrato de Empréstimo") 📄 Consegue me mandar?', t);
  T('1 sem nome: começa com "Conferi aqui"', /^Conferi aqui: hoje a sua margem/.test(W.AUM_TX827('')));
  T('1 o texto não promete valor, não fala de prazo nem de mês', !/R\$|janeiro|fevereiro|2027|garant/i.test(t)); }

// ───── 2. pensão no mínimo, sem margem, sem extrato → pede o extrato no lugar do sem margem ─────
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA());
  T('2 devolve que pediu o extrato', /pedi o EXTRATO DE EMPRÉSTIMO/.test(r), r);
  T('2 UMA mensagem ao cliente: o texto aprovado, com o primeiro nome', M.S.envios.length === 1 && M.S.envios[0].texto === W.AUM_TX827('Maria') && /B827/.test(M.S.envios[0].rot), M.S.envios);
  const P = M.f2();
  T('2 guarda a memória do atendimento: sem margem, CPF, espécie, idade, ficha e a marca do pedido', P && P._st === 'gente' && P.semMargem === 1 && P.cpf === CPF && String(P.esp) === '21' && +P.idade === 60 && P.ficha && P.ficha.beneficio === NB && +P.ficha.renda === 1621 && P.b827 === AGORA && /B827/.test(P.parou), P);
  T('2 NÃO chama o agente (só deixa a nota)', M.S.pedidos.filter(p => /anthropic|claude/i.test(p)).length === 0 && !db.prepare("SELECT 1 FROM sqlite_master WHERE name = 'agq'").get() || db.prepare('SELECT COUNT(*) AS n FROM agq').get().n === 0);
  T('2 nota para o agente: pediu o extrato, não encerrou, não dar sem margem antes', M.S.notas.length === 1 && /pediu o EXTRATO DE EMPRÉSTIMO no lugar do "sem margem"/.test(M.S.notas[0]) && /NÃO encerrou/.test(M.S.notas[0]) && /NÃO dar "sem margem" antes do extrato/.test(M.S.notas[0]) && !/PENDENTE|STEFANY:/.test(M.S.notas[0]), M.S.notas);
  T('2 contador e registro', M.cnt('b827_pediu') === 1 && /B827: sem margem, aumento depende da base de cálculo → pedi o extrato/.test(M.reg()), M.reg().slice(0, 300));
  // o extrato chega 20 min depois, com a base inteira → o B825 agenda e a oferta padrão sai pelo relógio
  anda(20); const e = await W.ext825(M.env, REF, EXT()); const A = M.aum();
  T('2 extrato chegou: o aumento entra na agenda (Qualibank, parcela R$ 42,70), origem "sem"', e.aum === 'agenda' && A && A.banco === 'QUALIBANK' && Math.abs(A.parc - 42.7) < 0.01 && A.origem === 'sem', [e, A && A.banco, A && A.parc, A && A.origem]);
  anda(1); await W.aumRelogio(M.env);
  T('2 relógio: oferta padrão do aumento com o valor do banco', M.S.envios.length === 2 && /aumento do salário do INSS/.test(M.S.envios[1].texto) && /R\$ 1\.838,21/.test(M.S.envios[1].texto) && /R\$ 42,00/.test(M.S.envios[1].texto) && /\*SIM\*/.test(M.S.envios[1].texto), M.S.envios[1]);
  T('2 aumento em "oferta", esperando o SIM', M.aum()._st === 'oferta'); }

// ───── 3. extrato chega e o aumento NÃO entra → quem pediu o extrato deixa nota para o agente responder ─────
{ const M = mundo(); await W.aumPede827(M.env, M.x, FICHA()); anda(15); const e = await W.ext825(M.env, REF, EXT({ base: 500 }));
  T('3 cota pequena: continua de fora, sem agenda', e.aum === 'fora' && !M.aum(), e);
  T('3 nota para o agente responder o cliente (sem prometer)', M.S.notas.length === 2 && /o EXTRATO que a nuvem pediu chegou/.test(M.S.notas[1]) && /o aumento NÃO entra/.test(M.S.notas[1]) && /sem prometer aumento/.test(M.S.notas[1]), M.S.notas); }
{ const M = mundo(); M.poeF2({ st: 'gente', cpf: CPF, nm: 'Maria', esp: '21', idade: 60, semMargem: 1, nb: NB, ficha: { beneficio: NB, renda: 1621, nascimento: '10/05/1966' }, oferta: { itens: [{ tipo: 'port', valor: 100 }] } }); const e = await W.ext825(M.env, REF, EXT({ base: 500 }));
  T('3 quem NÃO recebeu o pedido do extrato (oferta só com trocas): continua só o registro, sem nota', e.aum === 'fora' && M.S.notas.length === 0, [e, M.S.notas]); }

// ───── 4. quando NÃO pede (segue o "sem margem" de sempre) ─────
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ especie: '41', idade: 66 }));
  T('4 aposentadoria no mínimo (o aumento não depende da base): não pede', r === '' && M.S.envios.length === 0 && !M.f2(), r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ extr: { id: 'x', base: 1621, disp: 0 }, extrLido: 1 }));
  T('4 já tem o extrato com a base (a oferta do aumento é quem cuida): não pede', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ idade: 80 }));
  T('4 pensão no mínimo com 80 anos (fora da idade mesmo com a base): não pede extrato à toa', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ especie: '87' }));
  T('4 LOAS: não pede', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ valorBeneficio: 500 }));
  T('4 benefício de R$ 500 (a cota não chega à parcela mínima): não pede', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ valorBeneficio: 1000 }));
  T('4b benefício de R$ 1.000 abaixo do mínimo sem base (cota que daria parcela acima do mínimo): pede', /pedi o EXTRATO/.test(r) && M.S.envios.length === 1, r); }
{ const M = mundo(); M.poeAum({ st: 'nao', origem: 'sem' }); const r = await W.aumPede827(M.env, M.x, FICHA());
  T('4 cliente que já tem aumento registrado (disse não, oferta, link): não pede', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo({ env: { AUM_ON: '0' } }); const r = await W.aumPede827(M.env, M.x, FICHA());
  T('4 aumento desligado no geral: não pede', r === '' && M.S.envios.length === 0, r); }
{ const M = mundo({ env: { B827: '0' } }); const r = await W.aumPede827(M.env, M.x, FICHA());
  T('4 B827 = 0: volta ao sem margem de sempre', r === '' && M.S.envios.length === 0 && !M.f2(), r); }
{ const M = mundo({ falhaEnvio: 1 }); const r = await W.aumPede827(M.env, M.x, FICHA());
  T('4 o envio falhou: não marca nada (a consulta segue o caminho de sempre)', r === '' && !M.f2() && M.S.notas.length === 0 && M.cnt('b827_pediu') === 0, r); }
{ const M = mundo(); const r = await W.aumPede827(M.env, M.x, FICHA({ margem: -40 }));
  T('4c margem NEGATIVA na consulta: pede o extrato também (a conta com o negativo é feita quando ele chegar)', /pedi o EXTRATO/.test(r) && M.S.envios.length === 1, r);
  anda(10); const e = await W.ext825(M.env, REF, EXT({ disp: -40 })); T('4c extrato confirma o negativo que o aumento não cobre → de fora, com nota para o agente', e.aum === 'fora' && /o aumento NÃO entra/.test(M.S.notas[M.S.notas.length - 1]), [e, M.S.notas.length]); }

// ───── 5. não passa por cima de pedido vivo ─────
for (const st of ['sim', 'link', 'gente', 'repassado', 'feito', 'vig']) { const M = mundo(); M.poeF2({ st, cpf: CPF, marca: 'pedido antigo' }); const r = await W.aumPede827(M.env, M.x, FICHA()); const P = M.f2();
  T('5 pedido em "' + st + '": a memória antiga fica como está (o texto sai, a nota fica)', /pedi o EXTRATO/.test(r) && P._st === st && P.marca === 'pedido antigo' && !P.b827, [r, P]); }
for (const st of ['fim', 'erro', 'cpf', 'fk']) { const M = mundo(); M.poeF2({ st, cpf: CPF, marca: 'pedido antigo' }); await W.aumPede827(M.env, M.x, FICHA()); const P = M.f2();
  T('5 pedido encerrado ("' + st + '"): dá lugar à memória nova', P._st === 'gente' && P.semMargem === 1 && !P.marca && P.b827 === T0, P); }

// ───── 6. o mesmo cliente de novo em 24 h ─────
{ const M = mundo({ env: { AGENTE_TAREFAS: '' } }); await W.aumPede827(M.env, M.x, FICHA()); anda(30); const r2 = await W.aumPede827(M.env, M.x, FICHA());
  T('6 consultou de novo sem mandar o extrato: o texto NÃO se repete', M.S.envios.length === 1, [r2, M.S.envios.length]); }
{ const M = mundo(); await W.aumPede827(M.env, M.x, FICHA()); AGORA += 25 * H; M.KVM.delete('aumpx827_' + FONE); db.exec('DELETE FROM f2'); const r3 = await W.aumPede827(M.env, M.x, FICHA());
  T('6 depois de 24 h (marca vencida): pede de novo', /pedi o EXTRATO/.test(r3) && M.S.envios.length === 2, r3); }

{ const AGE = { AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste827/fire', AG_TOKEN: 'x'.repeat(24) }; const naFila = () => { try { return db.prepare('SELECT COUNT(*) AS n FROM agq').get().n; } catch (e) { return 0; } }; const chamou = M => naFila() > 0 || M.S.pedidos.some(p => /routines\/trig_teste827\/fire/.test(p));
  const M = mundo({ env: AGE }); const r1 = await W.aumPede827(M.env, M.x, FICHA());
  T('6 com o agente ligado, o primeiro pedido do extrato NÃO chama o agente (só a nota)', /pedi o EXTRATO/.test(r1) && !chamou(M) && M.S.notas.length === 1, [r1, naFila(), M.S.pedidos.slice(-3)]);
  anda(30); const r2 = await W.aumPede827(M.env, M.x, FICHA());
  T('6 com o agente ligado, o cliente consultando de novo: não repete o texto e chama o agente para ajudar', /chamei o agente/.test(r2) && M.S.envios.length === 1 && M.cnt('b827_repetiu') === 1 && chamou(M), [r2, naFila(), M.S.pedidos.slice(-4)]); }

// ───── 7. onde fica na consulta e as chaves ─────
{ const iAum = SRC.indexOf("typeof aumOfereceSem === 'function' && await aumOfereceSem(env, x, f)"), iViv = SRC.indexOf("const viv9 = await semmVivo(env, x.fone, x.cpf)"), i827 = SRC.indexOf('r827 = await aumPede827(env, x, f)'), iN30 = SRC.indexOf("await x.manda(F1_N30, 'F1: ' + tr.d + ' (2/2)')");
  T('7 ordem na consulta: oferta do aumento → negócio em andamento (B516) → pedido do extrato (B827) → sem margem', iAum > 0 && iAum < iViv && iViv < i827 && i827 < iN30, [iAum, iViv, i827, iN30]);
  T('7 só no "sem margem" de quem não é cliente 01 D', /if \(D\.n30 && tr\.d === 'sem_margem' && !k01 && f && !f\.erro && String\(env\.B827 \|\| '1'\) !== '0'/.test(SRC));
  T('7 quando pede: sem etiqueta de sem margem, sem encerrar (volta antes do fechamento) e card em Simulação', /if \(r827\) \{ let ca = 'não mexe \(Botmaker\)'; if \(!\/\^bm:\/\.test\(String\(x\.sid \|\| ''\)\)\) \{ try \{ ca = await nvCard\(env, x, F2_ST_SIM,/.test(SRC) && /não encerrei \(B827\)'\); await x\.L\([^;]+; x\.E\.ordem = x\.ag; x\.E\.cpf = [^;]+; x\.E\.f1 = \{ t: x\.ag, d: tr\.d \}; return true; \} \}/.test(SRC));
  T('7 chaves B827 e B827_ESPERA_MS', /String\(env\.B827 \|\| '1'\) === '0'/.test(SRC) && /env\.B827_ESPERA_MS/.test(SRC)); }
console.log(`B827: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
