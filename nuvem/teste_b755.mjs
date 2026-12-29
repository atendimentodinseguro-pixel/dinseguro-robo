// Teste do B755 (desbloqueio/anuência parados: IN100 do Quali, FACTA que alterna, aviso LIGAR). uso: node --no-warnings nuvem/teste_b755.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const pega = (ini, fim) => { const i = src.indexOf(ini); const j = src.indexOf(fim, i + ini.length); if (i < 0 || j < 0) throw new Error('não achei ' + ini); return src.slice(i, j); };
const bloco = pega('const EVO_FASES = [', '/* B654 ') + '\n' + pega('const EVO_NOVO_RE =', ' async function f2Evolucao') + '\n' + pega('const B755_IN100_RE', 'async function ligar755');
const { evoFase, evoFase755, flip755 } = new Function(bloco + '; return { evoFase, evoFase755, flip755 };')();
const env = {}, off = { B755: '0' };
const in100 = 'IN100 (Qualibank, consulta de 21/12/2026 16:51): situação do benefício sem situação → Bloqueado pelo beneficiário.';
T('IN100 bloqueado pelo beneficiário vira desbloqueio', (evoFase755(env, in100) || [])[0] === 'desbloqueio');
T('IN100 com a chave desligada continua sem fase', evoFase755(off, in100) === null);
T('bloqueio na concessão (benefício novo) não vira desbloqueio', (evoFase755(env, 'Benefício bloqueado durante o processo de concessão') || [])[0] === 'aprovado');
T('IN100 "na concessão" não vira desbloqueio', evoFase755(env, 'IN100: Bloqueado pelo beneficiário na concessão') === null);
T('266 continua desbloqueio', (evoFase755(env, '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO') || [])[0] === 'desbloqueio');
T('AVERBE JA continua desbloqueio', (evoFase755(env, 'AVERBE JA') || [])[0] === 'desbloqueio');
T('anuência não muda', (evoFase755(env, 'AG SALDO + ANUENCIA') || [])[0] === 'anuencia');
T('outro texto sem fase continua sem fase', evoFase755(env, 'AGUARDA AVERBACAO - ASSINATURA DIGITAL') === null);
const t0 = Date.parse('2026-12-21T12:00:00Z'); const aut = { t: t0, tx: 'INCONSISTENCIA DATAPREV - AUTORIZADO' }, b266 = { t: t0 - 6 * 60000, tx: '266 - INCONSISTENCIA DATAPREV - BENEFÍCIO BLOQUEADO' };
T('FACTA AUTORIZADO com 266 a 6 min = alternância', flip755(env, [aut, b266], aut) === true);
T('AUTORIZADO sem 266 por perto não é alternância', flip755(env, [aut, { t: t0 - 8 * 3600000, tx: b266.tx }], aut) === false);
T('AUTORIZADO sozinho não é alternância', flip755(env, [aut], aut) === false);
T('outro texto não é alternância', flip755(env, [{ t: t0, tx: 'AVERBADO' }, b266], { t: t0, tx: 'AVERBADO' }) === false);
T('chave desligada: sem alternância', flip755(off, [aut, b266], aut) === false);
// evoUm: alternância com fase desbloqueio guardada não chama o agente
T('evoUm usa evoFase755 e para na alternância', /const f(0892)? = semMarg654\(env, top\.tx\) \? null : \(?evoFase75[57]\(env, top\.tx(, d)?\)( \|\| evoC6Desb844\(env, top, d, R, ag\)\))?;(   \/\* B757 \*\/)?((?: const l929 = livreTop929\(env, R, d\);)? const f = (?:l929 && \(f0892 \|\| \[\]\)\[0\] === 'desbloqueio' \? null : \()?evoTbm892\(env, f0892, top, R\) \|\| f0892\)?;   \/\* B892[^*]*\*\/)?(?: if \(nt95 && !\(f && f\[0\] === 'anuencia'\)\) return 0;   \/\* B1195[^*]*\*\/)? if \(f && f\[0\] === 'aprovado' && flip755\(env, R, top\)\) \{ const a755 = await kq\('evo_' \+ id\); if \(\/\^desbloqueio\\\|\/\.test\(a755\)\) return 0; \}/.test(src));
T('radar confere a situação com evoFase755 e ignora a alternância', /\(evoFase75[57]\(env, r\.tx(, p)?\) && !\(fase === 'desbloqueio' && flip755\(env, R9, r\)\)\)/.test(src) && /: evoFase75[57]\(env, diz9\.tx(, p)?\);   \/\* B755/.test(src));
T('aviso LIGAR no WhatsApp Web e no Zap a partir do 2º dia', (src.match(/if \(nDias \+ 1 >= 2\) \{ try \{ await ligar755\(env, \{ id: p\.id, fase/g) || []).length === 3 /* o 3º é o das trocas uma de cada vez, B1202 */ && /canal: 'WhatsApp Web' \}/.test(src) && /canal: 'Zap' \}/.test(src));
// ligar755: 1 aviso por proposta, chave e texto
const fnL = pega('async function ligar755', 'async function anuWaVarre');
const kv = {}; const avisos = []; const DB = { prepare: sql => ({ bind: (...a) => ({ first: async () => (/SELECT/.test(sql) ? (kv[a[0]] ? { v: kv[a[0]] } : null) : null), run: async () => { kv[a[0]] = a[1]; } }) }) };
const ligar755 = new Function('avisaNtfy', 'log', 'cntMais', fnL + '; return ligar755;')(async (e, t, d) => { avisos.push(t + ' | ' + d); return true; }, async () => {}, async () => {});
const o = { id: 1, fase: 'desbloqueio', nm: 'MARIA TESTE', fone: '5582999990000', bn: 'Quali Banking', num: 'QUA0000000001', dias: 2, canal: 'WhatsApp Web' };
T('1º aviso sai', (await ligar755({ DB }, o)) === 1 && avisos.length === 1);
T('texto do aviso: LIGAR, nome, telefone, banco nº, dias, canal', /📞 LIGAR — DESBLOQUEIO parado \| MARIA TESTE · \(82\) 99999-0000 · Quali Banking nº QUA0000000001 · já recebeu 2 dia\(s\) de cobrança do desbloqueio \(WhatsApp Web\)/.test(avisos[0]));
T('mesma proposta não avisa de novo', (await ligar755({ DB }, o)) === 0 && avisos.length === 1);
T('anuência tem o texto da anuência', (await ligar755({ DB }, { ...o, id: 2, fase: 'anuencia' })) === 1 && /ANUÊNCIA parado/.test(avisos[1]) && /da anuência/.test(avisos[1]));
T('B755 = 0 não avisa', (await ligar755({ DB, B755: '0' }, { ...o, id: 3 })) === 0);
T('B755_LIGAR = 0 não avisa', (await ligar755({ DB, B755_LIGAR: '0' }, { ...o, id: 4 })) === 0);
console.log(`B755: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
