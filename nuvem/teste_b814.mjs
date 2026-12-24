// Teste do B814 (troca parada no desbloqueio/anuência → aviso diário; anuência vencendo → LIGAR HOJE). uso: TZ=UTC node --no-warnings nuvem/teste_b814.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const corta = (ini, fim) => { const i = src.indexOf(ini); const j = src.indexOf(fim, i); return src.slice(i, j + fim.length); };
const bloco = corta('const B814_DESB =', '  return n; }');
const rptFer = d => { const s = d.getUTCDate() + '/' + (d.getUTCMonth() + 1); return ['25/12', '1/1'].includes(s); };
let AGORA = Date.parse('2026-12-23T12:10:00Z'); const horaBR = () => (new Date(AGORA).getUTCHours() + 21) % 24;
const KV = {}; const DB = { prepare: q => ({ bind: (...a) => ({ first: async () => (q.startsWith('SELECT') && KV[a[0]] != null ? { v: KV[a[0]] } : null), run: async () => { if (q.startsWith('INSERT')) KV[a[0]] = a[1]; } }) }) };
const avisos = [], logs = []; let OBS = {}, LISTA = [];
const ncReq2 = async (env, m, c) => { if (c.startsWith('/proposals?')) return { data: LISTA, meta: {} }; const mo = /^\/proposals\/(\d+)\/observations$/.exec(c); if (mo) return { data: OBS[mo[1]] || [] }; const mp = /^\/proposals\/(\d+)$/.exec(c); if (mp) return { data: { customer: { phones: [{ area_code: 11, number: '900000000' }] } } }; return {}; };
const avisaNtfy = async (env, t, d) => { avisos.push([t, d]); return true; }; const log = async (e, k, m) => logs.push(m); const cntMais = async () => {};
const pgMax876 = (env, n) => Math.max(n, 60), corte876 = async () => {};   // B876: o teto de páginas da leitura (testado no teste_b876)
const R = new Function('rptFer', 'horaBR', 'ncReq2', 'avisaNtfy', 'log', 'cntMais', 'Date', 'pgMax876', 'corte876', bloco + '\n; return { b814Fase, b814Uteis, b814Roda };')(rptFer, horaBR, ncReq2, avisaNtfy, (e, k, m) => log(e, k, m), cntMais, class extends Date { static now() { return AGORA; } }, pgMax876, corte876);
const o = (t, tx, src = 'API') => ({ created_at: t, text: tx, source: src });
// desbloqueio FACTA parado desde 17/12 (o caso real, com textos iguais e dados trocados)
const desb = [o('2026-12-17T07:40:00-03:00', '264 - PORTABILIDADE AGUARDANDO DESBLOQUEIO'), o('2026-12-17T07:40:00-03:00', '264 - PORTABILIDADE AGUARDANDO DESBLOQUEIO - Benefício bloqueado. Aguardando desbloqueio de benefício.'), o('2026-12-17T07:36:00-03:00', '168 - AGUARDA CADASTRO CIP - TERMO DE PORTABILIDADE ACEITO PELA CTC.'), o('2026-12-17T07:33:00-03:00', '<strong>Alteração</strong>', 'Alteracao')];
let f = R.b814Fase(desb); T('FACTA 264 = desbloqueio desde 17/12', f && f.fase === 'desbloqueio' && new Date(f.desde).toISOString().startsWith('2026-12-17T10:40'));
T('dias úteis 17/12 → 23/12 = 4', R.b814Uteis(f.desde, AGORA) === 4);
// anuência C6 pendente vencendo hoje
const anu = [o('2026-12-18T13:40:03-03:00', '<strong>Anuência:</strong> aguardando o beneficiário até 23/12/2026 (5 dias corridos desde 18/12/2026 13:28). Status do banco: AG SALDO + ANUENCIA.', 'sistema'), o('2026-12-18T13:37:46-03:00', 'AG SALDO + ANUENCIA'), o('2026-12-18T13:28:45-03:00', 'Anuência de portabilidade enviada ao cliente em 18/12/2026 13:28:45.'), o('2026-12-18T13:10:41-03:00', 'ANALISE CREDITO'), o('2026-12-18T12:45:00-03:00', 'Não existem configurações de situação de esteira ... Data/Hora de Envio: 18/12/2026 13:16:46')];
f = R.b814Fase(anu); T('anuência pendente com vencimento 23/12', f && f.fase === 'anuencia' && new Date(f.vence).toISOString() === '2026-12-23T03:00:00.000Z');
// anuência confirmada → nada
const conf = [o('2026-12-19T12:40:13-03:00', '<strong>Anuência confirmada:</strong> Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário.', 'sistema'), o('2026-12-19T12:38:26-03:00', 'AG SALDO')].concat(anu.slice(1));
T('anuência confirmada → sem aviso', R.b814Fase(conf) === null);
// confirmada mas o status mais novo ainda é AG SALDO + ANUENCIA (mesmo minuto) → sem aviso
T('confirmação no mesmo minuto vale', R.b814Fase([o('2026-12-21T10:23:40-03:00', 'Consulta de Autorização de Portabilidade: situação 2 - Confirmada pelo beneficiário. Tratamento: Aprovada.'), o('2026-12-21T10:23:30-03:00', 'AG SALDO + ANUENCIA')]) === null);
// fase normal (AG SALDO, AGUARDA REFIN, CIP) → nada
T('AG SALDO → sem aviso', R.b814Fase([o('2026-12-22T10:00:00-03:00', 'AG SALDO')]) === null);
T('aguarda retorno CIP → sem aviso', R.b814Fase([o('2026-12-23T07:30:00-03:00', '120 - AGUARDA RETORNO CIP - SF'), o('2026-12-22T07:30:00-03:00', '264 - PORTABILIDADE AGUARDANDO DESBLOQUEIO')]) === null);
T('C6 AGUARDA DESBLOQ BNF = desbloqueio', (R.b814Fase([o('2026-12-22T18:38:00-03:00', 'AGUARDA DESBLOQ BNF')]) || {}).fase === 'desbloqueio');
T('FACTA 284 = anuência', (R.b814Fase([o('2026-12-22T15:20:00-03:00', '284 - ENVIAR PEDIDO DE ANUÊNCIA - PORTABILIDADE')]) || {}).fase === 'anuencia');
// rodada completa
LISTA = [{ id: 1, stage: 'in_progress', proposal: { product: { name: 'Portabilidade' }, bank: { name: 'FACTA' } }, bank_reference: { proposal_number: 'A1' }, customer: { name: 'FULANO DE TAL SILVA', cpf: '00000000191' } },
  { id: 2, stage: 'in_progress', proposal: { product: { name: 'Portabilidade' }, bank: { name: 'FACTA' } }, bank_reference: { proposal_number: 'A2' }, customer: { name: 'FULANO DE TAL SILVA', cpf: '00000000191' } },
  { id: 3, stage: 'awaiting_formalization', proposal: { product: { name: 'Port com Refin' }, bank: { name: 'Banco C6' } }, bank_reference: { proposal_number: 'B1' }, customer: { name: 'BELTRANA DE TAL', cpf: '00000000272' } },
  { id: 4, stage: 'awaiting_formalization', proposal: { product: { name: 'Refin da Port' }, bank: { name: 'Banco C6' } }, bank_reference: { proposal_number: 'B2' }, customer: { name: 'BELTRANA DE TAL', cpf: '00000000272' } },
  { id: 5, stage: 'in_progress', proposal: { product: { name: 'Port com Refin' }, bank: { name: 'Banco C6' } }, bank_reference: { proposal_number: 'C1' }, customer: { name: 'CICRANO DE TAL', cpf: '00000000353' } }];
OBS = { 1: desb, 2: desb, 3: anu, 5: conf };
let n = await R.b814Roda({ DB });
T('2 avisos: um por cliente', n === 2 && avisos.length === 2);
T('aviso do desbloqueio junta as 2 trocas do mesmo cliente', avisos.some(a => a[0].includes('TROCA PARADA (desbloqueio)') && a[1].includes('FACTA nº A1') && a[1].includes('FACTA nº A2') && a[1].includes('cobrar o banco') && a[1].includes('(11) 900000000')));
T('aviso LIGAR HOJE da anuência que vence', avisos.some(a => a[0].startsWith('📞 LIGAR HOJE') && a[1].includes('VENCE 23/12')));
T('refin sem fase e confirmada não avisam', !avisos.some(a => a[1].includes('B2') || a[1].includes('C1')));
AGORA += 25 * 60000; avisos.length = 0; KV.b814_pos = '0'; n = await R.b814Roda({ DB });
T('mesmo dia: não repete', n === 0 && avisos.length === 0);
AGORA = Date.parse('2026-12-23T23:30:00Z'); KV.b814_t = '0'; n = await R.b814Roda({ DB }); T('fora do horário (20h30) não roda', n === 0);
AGORA = Date.parse('2026-12-25T13:00:00Z'); KV.b814_t = '0'; n = await R.b814Roda({ DB }); T('feriado não roda', n === 0);
AGORA = Date.parse('2026-12-28T13:00:00Z'); KV.b814_t = '0'; KV.b814_pos = '0'; avisos.length = 0; n = await R.b814Roda({ DB });
T('dia útil seguinte: avisa de novo o que continua parado (anuência vencida não é mais LIGAR HOJE)', avisos.length >= 1 && avisos.some(a => a[0].includes('TROCA PARADA')) && !avisos.some(a => a[0].startsWith('📞')));
T('desligado com B814 = 0', (await R.b814Roda({ DB, B814: '0' })) === 0);
T('chamada no cron', src.includes('try { await rffRoda(env); } catch (e) {} try { await b814Roda(env); } catch (e) {}'));
console.log('B814:', ok, 'ok ·', er, 'erro(s)'); if (er) process.exit(1);
