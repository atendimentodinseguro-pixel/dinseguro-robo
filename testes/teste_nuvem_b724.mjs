import fs from 'node:fs';
const src = JSON.parse(fs.readFileSync(new URL('../tools/deploy/publicar/b724.json', import.meta.url), 'utf8'))[0][1].split('\nasync function b690Varre')[0];
const KV = new Map(); const logs = [], avisos = [];
const env = { RET_REDIG: 'leitura', DB: { prepare: sql => ({ bind: (...a) => ({ first: async () => { if (/SELECT/.test(sql)) { const v = KV.get(a[0]); return v ? { v } : null; } }, run: async () => { KV.set(a[0], a[1]); } }) }) } };
const mk = (id, prod, stage, cr) => ({ id, stage, customer: { cpf: '00000000191' }, proposal: { bank: { name: 'Banco C6' }, product: { name: prod }, released_amount: prod === 'Refin da Port' ? 500 : 7000 }, dates: { created_at: cr } });
const lista = [mk(111, 'Refin da Port', 'canceled', '2026-12-10 23:53:05'), mk(110, 'Port com Refin', 'awaiting_formalization', '2026-12-10 23:53:05'), mk(222, 'Port com Refin', 'awaiting_formalization', '2026-12-16 16:09:57')];
const ncReq2 = async (env, m, p) => { if (p.startsWith('/proposals?per_page')) return { data: [lista[0]] }; if (p.startsWith('/proposals?search')) return { data: lista }; if (/observations/.test(p)) return { data: [{ text: 'Status: Portabilidade Recusada' }] };
  const id = +p.split('/')[2]; return { data: { contracts: [{ number: id === 222 ? 'OUTRO' : 'CTC0000000001', origin_bank_name: 'BancoX', installment_amount: 150 }], bank_reference: { proposal_number: '900000001' }, customer: { phones: [{ area_code: 31, number: '999990000' }] } } }; };
const fn = new Function('ncReq2', 'horaBR', 'brl2', 'log', 'avisaNtfy', src + '; return b724Varre;')(ncReq2, () => 10, v => v.toFixed(2).replace('.', ','), async (e, c, l) => logs.push(l), async (e, t, d) => avisos.push(d));
console.log('achou:', await fn(env)); console.log(logs[0]); console.log('chave:', KV.get('b724_111'));
// 2ª: já refeita (mesmo contrato andando) 
KV.clear(); lista[2] = mk(222, 'Port com Refin', 'awaiting_formalization', '2026-12-21 13:31:00');
const ncReq3 = async (e, m, p) => { const r = await ncReq2(e, m, p); if (/^\/proposals\/222$/.test(p)) r.data.contracts[0].number = 'CTC0000000001'; return r; };
const fn2 = new Function('ncReq2', 'horaBR', 'brl2', 'log', 'avisaNtfy', src + '; return b724Varre;')(ncReq3, () => 10, v => v.toFixed(2), async () => {}, async () => {});
console.log('com a nova andando:', await fn2(env), KV.get('b724_111'));
