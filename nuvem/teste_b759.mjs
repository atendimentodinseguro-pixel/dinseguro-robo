// Teste do B759 (reanálise de oportunidades depois do pago). uso: node --no-warnings nuvem/teste_b759.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('async function rev759Varre(env)'), j = src.indexOf('\nconst JOBF = {', i); const corpo = src.slice(i, j);
const mk = (ctx) => new Function(...Object.keys(ctx), corpo + '; return rev759Varre;')(...Object.values(ctx));
const hoje = new Date(Date.now() - 3 * 3600000).toISOString().slice(0, 10) + ' 10:00:00';
const prop = (cpf, stage, pago) => ({ stage, dates: { payment_date: pago }, customer: { cpf, name: 'MARIA TESTE', phones: [{ area_code: '31', number: '999990000' }] } });
function cenario(opts) { const kv = {}, notas = [], logs = [], cnt = {}, chamou = [];
  const ctx = { kvGet1438: async (e, k) => kv[k] || null, kvPut1438: async (e, k, v) => { kv[k] = v; }, ncReq2: async () => ({ data: opts.props, meta: {} }), cntMais: async (e, k) => { cnt[k] = (cnt[k] || 0) + 1; },
    portDeps: () => ({ kvLe: async k => opts.pj && k.startsWith('portjob:') ? JSON.stringify(opts.pj) : null }), portPrevia: async () => opts.R, log: async (e, c, l) => logs.push(l),
    nvConv: async () => ({ _id: 'c1' }), nvNota: async (e, x, t) => notas.push([x.fone, t]), zrSidDe: () => 's', brl2: v => (+v).toFixed(2).replace('.', ','), horaBR: () => opts.hora || 10,
    f2Pega: async () => null, chamaClaude: async (...a) => chamou.push(a) };
  return { run: mk(ctx), kv, notas, logs, cnt, chamou }; }
const R1 = { contratos: [{ contrato: '11122233344455', bancoNome: 'BANCO TESTE', parcela: 74.85, bancos: { C6: {} }, troco: 302 }], refin: [], avisos: ['contrato X (Inbursa): C6: não porta'], texto: 'oi' };
let c = cenario({ props: [prop('12345678901', 'paid', hoje)], R: R1, pj: { fone: '5551988887777' } });
T('pago hoje com contrato sobrando → nota', (await c.run({ REV_OPORT: 'anota', DB: 1 })) === 1 && c.notas.length === 1 && /REANÁLISE DE OPORTUNIDADES/.test(c.notas[0][1]) && /11122233344455/.test(c.notas[0][1]) && /a partir de R\$ 302,00/.test(c.notas[0][1]));
T('usa o celular da troca (portjob) antes do New Corban', c.notas[0][0] === '5551988887777');
T('modo anota não chama o agente', c.chamou.length === 0 && c.cnt.b759_achou === 1);
T('mostra o motivo dos que não dão', /Não dão agora: .*Inbursa/.test(c.notas[0][1]));
T('mesmo CPF não reanalisa de novo (30 dias)', (await (async () => { c.kv.b759_t = '0'; return c.run({ REV_OPORT: 'anota', DB: 1 }); })()) === 0 && c.notas.length === 1);
c = cenario({ props: [prop('12345678901', 'paid', hoje)], R: R1 }); await c.run({ REV_OPORT: '1', DB: 1 }); T('modo 1 chama o agente em horário comercial', c.chamou.length === 1 && c.notas[0][0] === '5531999990000');
c = cenario({ props: [prop('12345678901', 'paid', hoje)], R: R1, hora: 22 }); await c.run({ REV_OPORT: '1', DB: 1 }); T('modo 1 à noite: só a nota', c.chamou.length === 0 && c.notas.length === 1);
c = cenario({ props: [prop('12345678901', 'paid', hoje)], R: { contratos: [], refin: [], avisos: [] } }); await c.run({ REV_OPORT: 'anota', DB: 1 }); T('sem oportunidade → sem nota, só log', c.notas.length === 0 && /nenhuma troca/.test(c.logs.join(' ')));
c = cenario({ props: [prop('12345678901', 'paid', '2026-01-01 10:00:00'), prop('22222222222', 'in_progress', hoje)], R: R1 }); T('pago antigo ou não pago → nada', (await c.run({ REV_OPORT: 'anota', DB: 1 })) === 0);
c = cenario({ props: [prop('12345678901', 'paid', hoje)], R: R1 }); T('REV_OPORT = 0 desliga', (await c.run({ REV_OPORT: '0', DB: 1 })) === 0);
T('está no JOBF e no relógio', /rev759Varre: e => rev759Varre\(e\),/.test(src) && /ctx\.waitUntil\(jobQ\(env, 'rev759Varre'\)/.test(src));
console.log(`B759: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
