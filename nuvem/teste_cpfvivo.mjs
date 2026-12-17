// Teste do CPF_VIVO (oferta não sai de novo para CPF com troca/refin/aumento da nuvem em andamento). uso: node --no-warnings nuvem/teste_cpfvivo.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { jobVivoCpf };\n';
const tmp = new URL('./.tmp_cpfvivo.mjs', import.meta.url).pathname; fs.writeFileSync(tmp, src); const W = await import(tmp); fs.unlinkSync(tmp);
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x !== undefined ? JSON.stringify(x) : ''); } };
const KV = {}; let AUM = null;
const DB = { prepare: sql => ({ bind: (...a) => ({ first: async () => { if (/FROM kv WHERE k = \?1/.test(sql)) return KV[a[0]] ? { v: KV[a[0]] } : null; if (/FROM aum/.test(sql)) return AUM && (a[0] === AUM.cpf || a[1] === AUM.cpf || (a[3] && AUM.fone.slice(-8) === a[3])) && AUM.t > a[2] ? AUM : null; return null; },
  all: async () => { if (/k LIKE 'portjob/.test(sql)) { const pat = a[0].replace(/%/g, ''); return { results: Object.keys(KV).filter(k => /^(portjob|refinjob):/.test(k) && KV[k].includes(pat)).map(k => ({ k })) }; } return { results: [] }; } }) }) };
const env = { DB }; const ag = Date.now(); const CPF = '12345678909';
T('sem nada → vazio', (await W.jobVivoCpf(env, CPF)) === '');
KV['portjob:' + CPF] = JSON.stringify({ cpf: CPF, t0: ag - 86400000, estado: 'extrato', aceite: 'SIM', fone: '551199990001' });
let r = await W.jobVivoCpf(env, CPF); T('troca esperando o extrato → acha (com o telefone de outro número)', /troca\/portabilidade \(estado extrato, aceitou/.test(r) && /0001/.test(r), r);
KV['portjob:' + CPF] = JSON.stringify({ cpf: CPF, t0: ag - 86400000, estado: 'erro' }); T('troca em erro → não conta', (await W.jobVivoCpf(env, CPF)) === '');
KV['portjob:' + CPF] = JSON.stringify({ cpf: CPF, t0: ag - 9 * 86400000, estado: 'extrato' }); T('troca de 9 dias → não conta (7 dias)', (await W.jobVivoCpf(env, CPF)) === '');
KV['refinjob:' + CPF] = JSON.stringify({ cpf: CPF, t: ag - 3600000, estado: 'api_dig' }); r = await W.jobVivoCpf(env, CPF); T('refin digitando → acha', /renovação \(refin\) \(estado api_dig/.test(r), r);
AUM = { cpf: CPF, fone: '5511999990001', st: 'link', t: ag - 3600000 }; r = await W.jobVivoCpf(env, CPF); T('aumento com link → acha', /aumento \(link/.test(r) && /renovação/.test(r), r);
for (const k in KV) delete KV[k]; AUM = null;
KV['portjob:98765432100'] = JSON.stringify({ cpf: '98765432100', t0: ag - 3600000, estado: 'extrato', fone: '551199990001' });
r = await W.jobVivoCpf(env, CPF, '5511999990001'); T('pelo TELEFONE: troca de outro CPF no mesmo número (com o 9 a mais) → acha', /OUTRO CPF \(final 2100\)/.test(r), r);
T('sem telefone → não acha a do outro CPF', (await W.jobVivoCpf(env, CPF)) === '');
T('CPF_VIVO_FONE = 0 → só pelo CPF', (await W.jobVivoCpf({ DB, CPF_VIVO_FONE: '0' }, CPF, '5511999990001')) === '');
for (const k in KV) delete KV[k]; AUM = { cpf: '98765432100', fone: '5511999990001', st: 'link', t: ag - 3600000 };
r = await W.jobVivoCpf(env, CPF, '551199990001'); T('aumento de outro CPF no mesmo telefone → acha', /aumento \(link.*OUTRO CPF final 2100/.test(r), r); AUM = null;
T('CPF inválido → vazio', (await W.jobVivoCpf(env, '123')) === '');
T('fonte: F1 usa e o agente recebe o texto sem oferta nova', /CPF_VIVO: ' \+ jv/.test(src) && /JÁ TEM OPERAÇÃO NOSSA EM ANDAMENTO PELO CPF/.test(src));
console.log('CPF_VIVO:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
