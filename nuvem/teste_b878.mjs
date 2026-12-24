// Teste B878: o extrato que a nuvem já leu continua valendo quando o PDF sai da 1ª página da conversa do Zap, e a margem informada pelo agente entra no pedido refeito. Dados inventados. uso: node --no-warnings nuvem/teste_b878.mjs [worker.js]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path';
const SRC = process.argv[2] || new URL('./worker.js', import.meta.url).pathname;
const src = fs.readFileSync(SRC, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { f2ExtratoVe, ext878Guardado, ext878Agente, f2ExtratoNaFicha, f2Calc, FALHA_RE, falhaTxt, b878On };\n';
const TMP = path.join(os.tmpdir(), 'worker_b878_teste_' + process.pid + '.mjs'); fs.writeFileSync(TMP, src); const W = await import(TMP); try { fs.unlinkSync(TMP); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const AG = Date.now(); const iso = m => new Date(AG - m * 60000).toISOString();
const FONE = '5562900000001', CONV = 'cccccccccccccccccccccccc', CPF = '52998224725';   /* CPF de teste (dígitos válidos, inventado) */

// ---------- A: margem informada pelo agente (EXTRATO MARGEM) no pedido refeito ----------
const ficha = () => ({ nome: 'FULANO DE TESTE', especie: '42', idade: 61, margem: 4.48, ddb: '01/01/2015', situacao: 'ATIVO', beneficio: '1234567890', beneficios: 1, contratos: [{ banco: 'X' }, { banco: 'Y' }] });
const pv = (o) => ({ cpf: CPF, extr: Object.assign({ id: 'agente:' + (AG - 60000), disp: 96.4, base: 0, emit: '', t: AG - 60000, manual: 1 }, o || {}) });
{ const f = ficha(); T('A00 sem o extrato a conta é sem margem (o defeito)', W.f2Calc(f).m === 'sem margem', W.f2Calc(f));
  const r = W.ext878Agente({}, f, pv(), CPF, AG); T('A01 margem do agente entra na ficha', f.margem === 96.4 && f.extrLido === 1 && f.extr && f.extr.manual === 1 && f.extr.disp === 96.4, f);
  T('A02 linha diz de onde veio e os dois valores', /lido pelo AGENTE/.test(r) && /96,40/.test(r) && /4,48/.test(r) && /VALE A DO EXTRATO/.test(r), r);
  const c = W.f2Calc(f); T('A03 com a margem do extrato a conta deixa de ser sem margem', c.m !== 'sem margem', c); }
{ const f = ficha(); const r = W.ext878Agente({ B878: '0' }, f, pv(), CPF, AG); T('A04 chave B878 = 0 desliga', r === '' && f.margem === 4.48 && !f.extrLido, { r, f }); }
{ const f = ficha(); const r = W.ext878Agente({}, f, pv(), '11144477735', AG); T('A05 CPF do pedido diferente do consultado → não usa', r === '' && f.margem === 4.48, { r }); }
{ const f = ficha(); const r = W.ext878Agente({}, f, pv({ t: AG - 13 * 3600000 }), CPF, AG); T('A06 margem informada há mais de 12 h → não usa', r === '' && f.margem === 4.48, { r }); }
{ const f = ficha(); const r = W.ext878Agente({}, f, pv({ t: AG - 11 * 3600000 }), CPF, AG); T('A07 margem informada há 11 h → usa', r !== '' && f.margem === 96.4, { r }); }
{ const f = ficha(); const r = W.ext878Agente({}, f, pv({ manual: 0 }), CPF, AG); T('A08 extrato do pedido que não é do agente → não usa aqui', r === '' && f.margem === 4.48, { r }); }
{ const f = Object.assign(ficha(), { extrLido: 1, margem: 50 }); const r = W.ext878Agente({}, f, pv(), CPF, AG); T('A09 extrato lido pela nuvem manda (não troca pela do agente)', r === '' && f.margem === 50, { r }); }
{ const f = Object.assign(ficha(), { extrErro: { erro: 'x' } }); const r = W.ext878Agente({}, f, pv(), CPF, AG); T('A10 arquivo que parece extrato e não foi lido → não usa a do agente por cima', r === '' && f.margem === 4.48, { r }); }
{ const f = Object.assign(ficha(), { margem: 300 }); const r = W.ext878Agente({}, f, pv({ disp: 0 }), CPF, AG); T('A11 agente informou margem ZERADA → vale zero', r !== '' && f.margem === 0 && f.extrLido === 1 && W.f2Calc(f).m === 'sem margem', { r, f }); }
for (const d of [undefined, null, '', 'abc', -5, NaN]) { const f = ficha(); const r = W.ext878Agente({}, f, pv({ disp: d }), CPF, AG); T('A12 margem sem número válido (' + String(d) + ') → não usa', r === '' && f.margem === 4.48, { r, m: f.margem }); }
{ const f = ficha(); T('A13 sem pedido antigo → nada', W.ext878Agente({}, f, null, CPF, AG) === '' && W.ext878Agente({}, f, { cpf: CPF }, CPF, AG) === '' && f.margem === 4.48); }
{ const f = ficha(); const P = pv(); P.cpf = ''; T('A14 pedido antigo sem CPF → não usa', W.ext878Agente({}, f, P, CPF, AG) === '' && f.margem === 4.48); }
{ const f = ficha(); const P = pv(); P.cpf = '529.982.247-25'; T('A15 CPF com pontuação é o mesmo', W.ext878Agente({}, f, P, CPF, AG) !== ''); }
{ const f = ficha(); const r = W.ext878Agente({}, f, pv({ t: AG + 3600000 }), CPF, AG); T('A16 hora no futuro → não usa', r === '' && f.margem === 4.48, { r }); }
{ T('A17 ficha com erro → nada', W.ext878Agente({}, { erro: 'x' }, pv(), CPF, AG) === '' && W.ext878Agente({}, null, pv(), CPF, AG) === ''); }
{ const l1 = '0001 UM DONO SÓ: EXTRATO lido pelo AGENTE: margem de empréstimo disponível R$ 96,40 → VALE A DO EXTRATO (a consulta dizia R$ 4,48) (B878: margem informada pelo agente)'; const l2 = '0001 UM DONO SÓ: EXTRATO do cliente (emitido 24/12/2026 04:32): margem de empréstimo disponível R$ 96,40 → VALE A DO EXTRATO (a consulta dizia R$ 4,48) · benefício BLOQUEADO para empréstimo (B878: leitura guardada — o PDF já saiu da 1ª página da conversa)';
  T('A18 as linhas novas do registro não viram falha', !W.FALHA_RE.test(l1) && !W.FALHA_RE.test(l2), [W.FALHA_RE.test(l1), W.FALHA_RE.test(l2)]); }

// ---------- G: leitura guardada quando o PDF saiu da 1ª página ----------
const nota = m => ({ autor: 'atendente', createdAt: iso(m), mensagem: { type: 'text', mensagem: 'nota ' + m } });
const cli = (m, tx) => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: tx || 'oi' } });
const pdf = m => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'document', url: 'https://s3.x/extrato.pdf', fileName: 'extrato.pdf', mimetype: 'application/pdf' } });
const guard = (min, r, nome) => JSON.stringify({ id: String(AG - min * 60000) + ':' + (nome || ''), r: r || { ok: 1, inss: 1, nb: '1234567890', disp: 96.4, consig: 1171.74, base: 3347.84, bloq: 1, emit: '24/12/2026 04:32', ctr: [], cbcV: 1 } });
let MSGS = [], KV = {}, baixou = 0, lidas = [];
const env = () => ({ ZR_API_KEY: 'k', KV: { async get(k) { return Object.prototype.hasOwnProperty.call(KV, k) ? KV[k] : null; }, async put() {}, async delete() {} } });
globalThis.fetch = async (u) => { u = String(u); const m = u.match(/conversations\/([0-9a-f]{24})\/messages/); if (m) { lidas.push(m[1]); return new Response(JSON.stringify({ messages: MSGS }), { status: 200 }); } if (/conversations\/chatId\//.test(u)) return new Response(JSON.stringify({ conversation: { _id: CONV } }), { status: 200 }); if (/\.pdf/.test(u)) { baixou++; return new Response('%PDF-1.4 nada', { status: 200, headers: { 'content-type': 'application/pdf' } }); } return new Response('{}', { status: 200 }); };
const ve = async (e, ref) => { try { return await W.f2ExtratoVe(e || env(), Object.assign({ fone: FONE, conv: CONV, sid: CONV }, ref || {})); } catch (x) { return { exc: String(x) }; } };
const dez = () => [nota(1), nota(2), nota(2.1), nota(2.2), nota(2.3), nota(2.4), nota(2.5), nota(2.6), nota(3), nota(3.5)];   /* 10 mensagens, todas depois do PDF (que foi há 5 min) */
const K = 'extr_' + FONE;
{ MSGS = dez(); KV = {}; const e0 = env(); e0.B878 = '0'; KV[K] = guard(5); const r = await ve(e0); T('G00 com a chave desligada o extrato some (o defeito)', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(5) }; baixou = 0; const r = await ve(); T('G01 PDF fora da 1ª página → vale a leitura guardada', r && r.ok && r.disp === 96.4 && r.b878 === 1 && r.cache === 1 && r.t === AG - 5 * 60000 && r.id === String(AG - 5 * 60000) + ':', r); T('G02 não baixa arquivo nenhum', baixou === 0, baixou);
  T('G03 sem mensagem do cliente na página → o PDF é a última dele', r && r.ult === true, r && r.ult);
  const f = ficha(); const l = W.f2ExtratoNaFicha(f, r); T('G04 a leitura guardada entra na ficha como extrato lido', f.margem === 96.4 && f.extrLido === 1 && /VALE A DO EXTRATO/.test(l) && /BLOQUEADO/.test(l), { l, f }); T('G05 e a conta deixa de ser sem margem', W.f2Calc(f).m !== 'sem margem', W.f2Calc(f)); }
{ MSGS = dez().slice(0, 9).concat([cli(0.5, '31/07/1965')]); KV = { [K]: guard(5) }; const r = await ve(); T('G06 cliente escreveu depois do PDF → vale, mas não é a última mensagem dele', r && r.ok && r.b878 === 1 && r.ult === false, r); }
{ MSGS = [nota(1), nota(2), cli(30, 'oi')]; KV = { [K]: guard(5) }; const r = await ve(); T('G07 página alcança antes do PDF e ele não está nela → como antes (nada)', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(37 * 60) }; MSGS = MSGS.map(x => x); const r = await ve(); T('G08 PDF guardado de mais de 36 h → nada', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(35 * 60) }; const r = await ve(); T('G09 PDF guardado de 35 h → vale (mesma janela de sempre)', r && r.ok && r.b878 === 1, r); }
{ MSGS = dez(); KV = { [K]: guard(5, { erro: 'não é o extrato', definitivo: 1 }) }; const r = await ve(); T('G10 leitura guardada que NÃO deu certo → nada', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(5, { ok: 1, erro: 'x', disp: 1 }) }; const r = await ve(); T('G11 leitura guardada com erro → nada', r === null, r); }
{ MSGS = dez(); KV = {}; const r = await ve(); T('G12 sem leitura guardada → nada', r === null, r); }
{ MSGS = dez(); KV = { ['extr_5562900000002']: guard(5) }; const r = await ve(); T('G13 leitura guardada de OUTRO telefone → nada', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(5) }; const r = await ve(null, { _antes710: AG }); T('G14 busca do PDF anterior (B710) não usa a guardada', r === null, r); }
{ MSGS = []; KV = { [K]: guard(5) }; const r = await ve(); T('G15 página vazia → nada (não dá para saber)', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(-10) }; const r = await ve(); T('G16 leitura com hora no futuro → nada', r === null, r); }
{ MSGS = dez(); KV = { [K]: JSON.stringify({ id: 'agente:123', r: { ok: 1, disp: 5 } }) }; const r = await ve(); T('G17 guardado sem hora no id → nada', r === null, r); }
{ MSGS = dez(); KV = { [K]: '{quebrado' }; const r = await ve(); T('G18 guardado quebrado → nada, sem erro', r === null, r); }
{ MSGS = dez().slice(0, 8).concat([pdf(4)]); KV = { [K]: guard(5) }; baixou = 0; const r = await ve(); T('G19 PDF NA página → caminho de sempre (baixa e lê; não usa a guardada de outro arquivo)', baixou === 1 && !(r && r.b878), { baixou, r }); }
{ MSGS = dez(); KV = { [K]: guard(5, null, 'extrato_241226.pdf') }; const r = await ve(); T('G20 nome do arquivo vem do id guardado', r && r.nomeArq === 'extrato_241226.pdf' && r.id.endsWith(':extrato_241226.pdf'), r); }
{ MSGS = [nota(1), nota(2), { autor: 'atendente', mensagem: { type: 'text' } }]; KV = { [K]: guard(5) }; const r = await ve(); T('G21 mensagem sem hora não conta; as outras são mais novas → vale', r && r.b878 === 1, r); }
{ MSGS = dez().slice(0, 9).concat([nota(5)]); KV = { [K]: guard(5) }; const r = await ve(); T('G22 mensagem da página na MESMA hora do PDF → nada (a página alcança o PDF)', r === null, r); }
{ MSGS = dez(); KV = { [K]: guard(5) }; lidas = []; const r = await ve(null, { conv: 'bm:abc', sid: 'bm:abc' }); T('G23 conversa do Botmaker não usa a guardada do Zap por este caminho', !(r && r.b878) && !lidas.length, { r, lidas }); }

{ MSGS = dez(); KV = { [K]: guard(5, { disp: 5, nb: '1' }) }; const r = await ve(); T('G24 guardado sem a marca de leitura certa (ok) → nada', r === null, r); }
{ const f = ficha(); const la = W.ext878Agente({}, f, pv(), CPF, AG); MSGS = dez(); KV = { [K]: guard(5) }; const f2 = ficha(); const lg = W.f2ExtratoNaFicha(f2, await ve()); const L1 = '0001 UM DONO SÓ: ' + la.slice(0, 170) + ' (B878: margem informada pelo agente)', L2 = '0001 UM DONO SÓ: ' + lg.slice(0, 170) + ' (B878: leitura guardada — o PDF já saiu da 1ª página da conversa)'; T('G25 as linhas de verdade do registro não viram falha', la && lg && !W.FALHA_RE.test(L1) && !W.FALHA_RE.test(L2) && W.falhaTxt({}, L1) === L1, [L1, L2]); T('G26 o registro leva os dois avisos como estão no código', src.includes("' (B878: margem informada pelo agente)' : ' (B878: leitura guardada — o PDF já saiu da 1ª página da conversa)'")); }
// ---------- S: encaixe no código ----------
T('S01 pedido refeito guarda a leitura e tenta a margem do agente só sem extrato da nuvem', /ex878 = await f2ExtratoVe\(env, \{ fone, conv, sid: conv \}\); exL = f2ExtratoNaFicha\(f, ex878\); \} catch \(e\) \{\} if \(!exL\) \{ const a878 = ext878Agente\(env, f, Pv, cpf, Date\.now\(\)\)/.test(src));
T('S02 a margem do Multicorban continua vindo DEPOIS do extrato', src.indexOf('ext878Agente(env, f, Pv, cpf, Date.now())') > 0 && src.indexOf('ext878Agente(env, f, Pv, cpf, Date.now())') < src.indexOf('const v9 = await f2MargMcMenor(env, cpf, f, teste)'));
T('S03 a guardada só é tentada sem PDF válido na página', /if \(!A \|\| ag - A\.t > 36 \* 3600000\) \{ const G878 = await ext878Guardado\(env, ref, bm, pg878, ultCli, ag\); if \(G878\) return G878; \}/.test(src));
T('S04 chave', W.b878On({}) === true && W.b878On({ B878: '0' }) === false && W.b878On(null) === true);
console.log('B878:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
