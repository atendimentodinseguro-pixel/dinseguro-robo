// Teste do B680 (resposta pronta: quanto libera / link / parcela, com os dados do New Corban). uso: node --no-warnings nuvem/teste_b680.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const i = src.indexOf('/* B680 RESPOSTA PRONTA'), fimI = src.indexOf('async function pronta680', i);
const F = new Function(src.slice(i, fimI) + '; return { rpIntent680, rpItens680, rpTexto680 };')();
const I = F.rpIntent680;
for (const t of ['Libera quanto?', 'quanto vou receber?', 'Qual o valor?', 'qual valor que cai na conta', 'quanto cai?']) T('valor: ' + t, I(t) === 'valor');
for (const t of ['cadê o link?', 'manda o link de novo', 'não recebi o link', 'o link?', 'Não achei o link']) T('link: ' + t, I(t) === 'link');
T('valor e parcela juntos → valor (o texto traz os dois)', I('qual o valor e a parcela?') === 'valor');
for (const t of ['qual a parcela?', 'de quanto fica a parcela', 'a parcela vai ficar quanto?']) T('parcela: ' + t, I(t) === 'parcela');
for (const t of ['1', 'Oi', 'quero cancelar, quanto libera?', 'quero um valor menor', 'quero aumentar o valor', 'ok obrigado', 'quando cai o dinheiro?', '998.009.426-53', 'Fiz a selfie mas deu erro no link, o que eu faço agora com isso tudo que está acontecendo aqui?']) T('agente: ' + t, I(t) === '');
const d = (n, h) => '2026-12-' + n + ' ' + (h || '18:11:21');
const cx = [ { stage: 'awaiting_formalization', customer: { name: 'MARIA TESTE' }, proposal: { bank: { name: 'Quali Banking' }, product: { name: 'Aumento Salarial' }, released_amount: 1500, installment_amount: 40 }, bank_reference: { formalization_link: 'https://signer.ajin.io/X' }, dates: { created_at: d(16) } },
  { stage: 'awaiting_formalization', proposal: { bank: { name: 'Banco C6' }, product: { name: 'Refin da Port' }, released_amount: 2000, installment_amount: 400 }, bank_reference: { formalization_link: 'https://web.c6consig.com.br/W' }, dates: { created_at: d(16) } },
  { stage: 'awaiting_formalization', proposal: { bank: { name: 'Banco C6' }, product: { name: 'Port com Refin' }, released_amount: 20000, installment_amount: 400 }, bank_reference: { formalization_link: 'https://web.c6consig.com.br/W' }, dates: { created_at: d(16) } } ];
const ag = Date.parse('2026-12-18T12:35:39-03:00'); const it = F.rpItens680(cx, ag);
T('caso: 2 itens com dinheiro (a port não conta)', it && it.length === 2 && !it.some(x => x.v >= 20000));
const tv = F.rpTexto680('valor', it, 'Maria'); T('valor: total R$ 3.500,00', /R\$ 3\.500,00/.test(tv) && /R\$ 2\.000,00/.test(tv) && /R\$ 1\.500,00/.test(tv) && !/20\.000/.test(tv));
const tl = F.rpTexto680('link', it, 'Maria'); T('link: os 2 links', tl.includes('https://signer.ajin.io/X') && tl.includes('https://web.c6consig.com.br/W'));
T('port sozinha → agente', F.rpItens680([cx[2]], ag) === null);
T('proposta já assinada (in_progress) → agente', F.rpItens680(cx.map(q => ({ ...q, stage: 'in_progress' })), ag) === null);
T('proposta velha (> 15 dias) → agente', F.rpItens680(cx.map(q => ({ ...q, dates: { created_at: '2026-11-20 10:00:00' } })), ag) === null);
T('cartão → agente', F.rpItens680([{ ...cx[0], proposal: { ...cx[0].proposal, product: { name: 'Cartão Benefício' } } }], ag) === null);
const t1 = F.rpTexto680('valor', [it[0]], 'Ana'); T('1 proposta: valor e parcela', /R\$ 1\.500,00/.test(t1) && /R\$ 40,00/.test(t1));
T('link sem link no NC → agente', F.rpTexto680('link', [{ rot: 'Empréstimo', v: 1000, p: 30, lk: '' }], 'Ana') === '');
const dois = F.rpItens680(cx.map((q, k) => ({ ...q, benefit: { registration_number: k ? '1111112222' : '3333334444' } })), ag); T('2 benefícios: cada item diz o final', dois && dois.some(x => /final 2222/.test(x.rot)) && dois.some(x => /final 4444/.test(x.rot)));
T('1 benefício: sem final', !it.some(x => /final/.test(x.rot)));
T('gancho no gente() antes do agente', /const gente = async motivo => \{ \{ const rp680 = await pronta680\(env, \{ fone, conv, sid, txt, manda \}\); if \(rp680\) \{ await L\('resposta pronta \(B680\): ' \+ rp680\); return; \} \}/.test(src));
T('chave RESP_PRONTA', /String\(env\.RESP_PRONTA \|\| '1'\)/.test(src));
console.log(`B680: ${ok} ok, ${er} erro(s)`); console.log('\n--- exemplo ("Libera quanto?") ---\n' + tv + '\n\n--- exemplo ("cadê o link?") ---\n' + tl); process.exit(er ? 1 : 0);
