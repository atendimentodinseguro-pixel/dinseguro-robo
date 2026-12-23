// B821: REPROVADA por duplicidade ("existem propostas em andamento") não é reprovação do CPF. Dados fictícios.
import fs from 'fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const corta = nome => { const i = src.indexOf('async function ' + nome + '('); let d = 0, k = src.indexOf('{', i); for (; k < src.length; k++) { if (src[k] === '{') d++; else if (src[k] === '}') { d--; if (!d) break; } } return src.slice(i, k + 1); };
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(x === undefined ? '' : x).slice(0, 500)); } };

const AG = Date.parse('2026-12-23T14:40:00Z');   // 11:40 de Brasília
const RealDate = Date; class FD extends RealDate { constructor(...a) { if (a.length) super(...a); else super(AG); } static now() { return AG; } }
const CPF = '01234567890';   // fictício (com zero à esquerda, como no New Corban)
const hora = min => { const d = new RealDate(AG - 3 * 3600000 - min * 60000); return d.toISOString().slice(0, 19).replace('T', ' '); };   // hora de Brasília, como o New Corban devolve
const prop = (id, o = {}) => ({ id, stage: o.stage || 'canceled', customer: { cpf: o.cpf || CPF }, proposal: { bank: { name: o.banco || 'Banco C6' } }, bank_reference: { proposal_number: String(o.num || (900000 + id)), bank_status: o.st === undefined ? 'REPROVADA' : o.st, bank_status_description: o.desc || '' }, dates: { created_at: hora(o.criada === undefined ? 30 : o.criada), updated_at: hora(o.atual === undefined ? 29 : o.atual), cancellation_date: o.semCanc ? null : hora(o.canc === undefined ? 29 : o.canc) } });
const DUP = [{ source: 'API', text: 'REPROVADA' }, { source: 'API', text: 'Existem propostas em andamento para esse cliente nA?o A© permitido realizar novas digitaA§AµesA ' }, { source: 'API', text: 'Cadastro Finalizado com Sucesso ! Proposta 900001' }];
const REAL = [{ source: 'API', text: 'REPROVADA' }, { source: 'API', text: 'Proposta reprovada pela política de crédito do banco' }];

function mundo(o = {}) {
  const S = { lidas: [], cnt: {}, kv: new Map(), listas: 0 };
  const ncReq2 = async (env, m, url) => { if (/\/observations/.test(url)) { const id = +url.match(/proposals\/(\d+)\//)[1]; S.lidas.push(id); if ((o.falhaObs || []).includes(id)) throw new Error('New Corban 429'); return { data: (o.obs || {})[id] || [] }; } S.listas++; if (o.falhaLista) throw new Error('New Corban 500'); return { data: o.props || [] }; };
  const cntMais = async (env, k) => { S.cnt[k] = (S.cnt[k] || 0) + 1; };
  const env = Object.assign({ DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { if (/SELECT v FROM kv/.test(sql)) { const v = S.kv.get(a[0]); return v ? { v } : null; } return null; }, async run() { if (/INSERT OR REPLACE INTO kv/.test(sql)) S.kv.set(a[0], a[1]); return { meta: { changes: 1 } }; } }; return q; } } }, o.env || {});
  const f = new Function('ncReq2', 'cntMais', 'Date', corta('f2Reprov30') + '\nreturn f2Reprov30;')(ncReq2, cntMais, FD);
  return { S, env, f };
}

// 1. reprovação de verdade: trava como antes
let M = mundo({ props: [prop(1)], obs: { 1: REAL } }); let r = await M.f(M.env, CPF, 1);
T('reprovação de verdade trava o banco', r.length === 1 && r[0] === 'C6' && !r.dup821, r); T('leu as observações 1 vez', M.S.lidas.length === 1 && M.S.lidas[0] === 1, M.S.lidas);

// 2. o caso de 23/12: a 3ª proposta reprovada por duplicidade e as duas antigas já canceladas
M = mundo({ props: [prop(3, { criada: 30, canc: 29 }), prop(2, { st: 'CANCELADA', criada: 33, canc: 5 }), prop(1, { st: 'CANCELADA', criada: 49, canc: 1 })], obs: { 3: DUP } }); r = await M.f(M.env, CPF, 1);
T('duplicidade e nada mais aberto → o banco NÃO fica travado', r.length === 0, r); T('conta b821_dup', M.S.cnt.b821_dup === 1, M.S.cnt); T('só leu as observações da reprovada', M.S.lidas.join() === '3', M.S.lidas);
T('o texto com acento quebrado do banco é reconhecido', src.includes('/propostas?\\s+em\\s+andamento/i') && /propostas?\s+em\s+andamento/i.test(DUP[1].text), 0);

// 3. duplicidade, mas ainda há uma aberta no mesmo banco: a trava fica e diz qual é
M = mundo({ props: [prop(3), prop(2, { st: 'PENDENTE FORMALIZACAO', stage: 'awaiting_formalization', semCanc: 1, num: 980000002 }), prop(1, { st: 'CANCELADA' })], obs: { 3: DUP } }); r = await M.f(M.env, CPF, 1);
T('duplicidade com proposta ainda aberta → continua travado', r.length === 1 && r[0] === 'C6', r); T('guarda o nº da aberta para o aviso', r.dup821 && r.dup821.C6 === '980000002', r.dup821); T('não conta como liberada', !M.S.cnt.b821_dup, M.S.cnt);

// 3b. proposta assinada em andamento (in_progress) também segura
M = mundo({ props: [prop(3), prop(2, { st: 'AGUARDA AVERBACAO', stage: 'in_progress', semCanc: 1, num: 980000009 })], obs: { 3: DUP } }); r = await M.f(M.env, CPF, 1);
T('proposta assinada em andamento no banco → continua travado', r.join() === 'C6' && r.dup821.C6 === '980000009', r);

// 3c. a "aberta" já está reprovada/cancelada no banco (o New Corban ainda não virou a etapa) → não segura
M = mundo({ props: [prop(3), prop(2, { st: 'REPROVADA', stage: 'awaiting_formalization' })], obs: { 3: DUP, 2: DUP } }); r = await M.f(M.env, CPF, 1);
T('outra com data de cancelamento não conta como aberta', r.length === 0, r);

// 4. uma por duplicidade e outra reprovada de verdade no mesmo banco: trava
M = mundo({ props: [prop(3), prop(1, { criada: 3000, atual: 2990, canc: 2990 })], obs: { 3: DUP, 1: REAL } }); r = await M.f(M.env, CPF, 1);
T('duplicidade + reprovação de verdade no mesmo banco → travado', r.join() === 'C6' && !r.dup821, r); T('leu as duas', M.S.lidas.join() === '3,1', M.S.lidas);

// 5. a leitura das observações falha: vale a trava de antes
M = mundo({ props: [prop(3)], obs: { 3: DUP }, falhaObs: [3] }); r = await M.f(M.env, CPF, 1);
T('observações sem resposta → trava de antes (não digita)', r.join() === 'C6', r);

// 6. chave desligada: igual a antes, sem leitura a mais
M = mundo({ props: [prop(3)], obs: { 3: DUP }, env: { B821: '0' } }); r = await M.f(M.env, CPF, 1);
T('B821 = 0 → trava como antes', r.join() === 'C6', r); T('B821 = 0 → não lê observações', M.S.lidas.length === 0, M.S.lidas);

// 7. no máximo 4 leituras de observação por conferência
M = mundo({ props: [1, 2, 3, 4, 5, 6].map(i => prop(i)), obs: { 1: DUP, 2: DUP, 3: DUP, 4: DUP, 5: DUP, 6: DUP } }); r = await M.f(M.env, CPF, 1);
T('no máximo 4 leituras', M.S.lidas.length === 4, M.S.lidas); T('a 5ª reprovada sem leitura vale como reprovação', r.join() === 'C6', r);

// 8. proposta aberta em OUTRO banco não segura a liberação do C6
M = mundo({ props: [prop(3), prop(2, { banco: 'Banco FACTA', st: 'AGUARDANDO ASSINATURA', stage: 'awaiting_formalization', semCanc: 1 })], obs: { 3: DUP } }); r = await M.f(M.env, CPF, 1);
T('aberta em outro banco não conta', r.length === 0, r);

// 9. proposta de OUTRO CPF na mesma busca não entra (nem como reprovada nem como aberta)
M = mundo({ props: [prop(3), prop(2, { cpf: '99988877766', st: 'PENDENTE FORMALIZACAO', stage: 'awaiting_formalization', semCanc: 1 }), prop(1, { cpf: '99988877766' })], obs: { 3: DUP, 1: REAL } }); r = await M.f(M.env, CPF, 1);
T('outro CPF fora da conta', r.length === 0 && M.S.lidas.join() === '3', { r, l: M.S.lidas });

// 10. reprovação com mais de 30 dias: fora, como antes, e sem leitura
M = mundo({ props: [prop(1, { criada: 31 * 1440 + 20, atual: 31 * 1440 + 10, canc: 31 * 1440 + 10 })], obs: { 1: REAL } }); r = await M.f(M.env, CPF, 1);
T('mais de 30 dias → não trava e não lê', r.length === 0 && M.S.lidas.length === 0, { r, l: M.S.lidas });

// 11. dois bancos: C6 por duplicidade (livre) e FACTA reprovada de verdade (travada)
M = mundo({ props: [prop(3), prop(7, { banco: 'Banco FACTA' })], obs: { 3: DUP, 7: REAL } }); r = await M.f(M.env, CPF, 1);
T('cada banco pela sua razão', r.join() === 'FACTA', r);

// 12. a lista do New Corban falha: devolve vazio, como antes
M = mundo({ falhaLista: 1 }); r = await M.f(M.env, CPF, 1);
T('lista sem resposta → comportamento de antes', Array.isArray(r) && r.length === 0, r);

// 13. o resultado vai para a memória de 10 min como lista simples (a simulação usa a memória)
M = mundo({ props: [prop(3), prop(2, { st: 'CANCELADA' })], obs: { 3: DUP } }); r = await M.f(M.env, CPF, 1); const g = [...M.S.kv.values()][0];
T('memória guarda a lista certa', g === '[]', g); const r2 = await M.f(M.env, CPF, 0); T('a 2ª conferência usa a memória (sem ler o New Corban)', M.S.listas === 1 && r2.length === 0, { l: M.S.listas, r2 });

// 14. o aviso da digitação: motivo certo na duplicidade, texto de antes na reprovação de verdade
const dg = corta('f2Digita');
T('aviso de duplicidade com proposta aberta', /recusou a proposta anterior só por DUPLICIDADE/.test(dg) && /NÃO trocar de banco por isso/.test(dg) && /rp9\.dup821/.test(dg), 0);
T('aviso de reprovação de verdade continua', /REPROVOU este CPF há menos de 30 dias \(New Corban\) → NÃO digitei de novo no mesmo banco/.test(dg), 0);
T('chave F2_REPROV_DIG continua valendo', /F2_REPROV_DIG \|\| '1'\) === '0' \? \[\]/.test(dg), 0);

console.log(`B821: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
