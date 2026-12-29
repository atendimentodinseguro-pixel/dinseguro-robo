// Teste do B731 (radar de quem não assinou: o banco já mostra a proposta assinada → sem 01 E e sem lembrete). uso: node --no-warnings nuvem/teste_b731.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('const NASS_ASS_RE'), j = src.indexOf('function nassBarra708', i); const blk = src.slice(i, j);
let det = null; const M = new Function('ncReq2', blk + '; return { nassAssDesc731, nassBancoAss731 };')(async () => det);
for (const d of ['AG SALDO', 'AGUARDA SLDO PORT', 'AJUSTAR REFIN', 'PORTABILIDADE REPRESADA', 'CONSULTA MARGEM', 'AGUARDA AVERBACAO', 'AGUARDA PAGAMENTO', 'ASSINATURA DIGITAL OK', 'CONCLUIDO']) T('assinada: ' + d, /ASSINADA/.test(M.nassAssDesc731(d)));
for (const d of ['AGUARDA FORM DIG WEB', 'PENDENTE FORMALIZACAO', 'AGUARDA REFIN', 'CADASTRO DE PROPOSTA', 'ANALISE CREDITO', '']) T('sem prova de assinatura: ' + (d || '(vazio)'), M.nassAssDesc731(d) === '');
T('margem excedida continua barrando', /^banco: /.test(M.nassAssDesc731('HW - MARGEM CONSIGNAVEL EXCEDIDA')));
det = { data: { bank_reference: { bank_status_description: 'AJUSTAR REFIN' } } }; T('lê o detalhe da proposta', /ASSINADA/.test(await M.nassBancoAss731({}, '1')));
T('NASS_BANCO_ASS = 0 desliga', (await M.nassBancoAss731({ NASS_BANCO_ASS: '0' }, '1')) === '');
det = null; T('leitura falhou → não barra', (await M.nassBancoAss731({}, '1')) === '');
T('gancho no radar (antes de pôr a 01 E e de mandar)', /let b708 = nassBarra708\(x, P708, c708\); if \(!b708 && F50\) b708 = await barra1250\(env, x, f9, c708\); if \(!b708\) \{ nD\+\+; b708 = await nassBancoAss731\(env, id(, !!E69)?\); \}/.test(src) && src.indexOf('b708 = await nassBancoAss731(env, id') < src.indexOf("labels_to_add: [NASS_ET]"));
console.log(`B731: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
