// Teste do B839 — texto do link do empréstimo novo aceito: benefício com menos de 90 dias ouve "a aprovação sai em até
// 60 minutos" (não "o dinheiro cai"). uso: node --no-warnings nuvem/teste_b839.mjs · Só monta o texto; nada é enviado.
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER839 = {') + '\nexport { f2TextoLink };\n';
fs.writeFileSync('/tmp/worker_b839_teste.mjs', src); const W = await import('/tmp/worker_b839_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 500)); } };
const P0 = x => Object.assign({ nm: 'Cliente', tipo: 'aceite', libReal: '5.000,00', bancoConta: 'Banco X', link: 'https://exemplo.test/abc' }, x || {});
const NOVO = /Depois de concluir, a aprovação sai em até 60 minutos 🙏$/, VELHO = /Depois de concluir, o dinheiro cai em até 60 minutos 🙏$/;
{ const t = W.f2TextoLink(P0({ ddb90: 1 }), {}); T('benefício com menos de 90 dias: aprovação em até 60 minutos', NOVO.test(t) && !/dinheiro cai/.test(t), t); T('o resto do texto não muda', /^✅ \*Boa notícia, Cliente!\* Seu crédito de \*R\$ 5\.000,00\* foi aprovado para cair na sua conta do banco \*Banco X\*\./.test(t) && /https:\/\/exemplo\.test\/abc/.test(t) && /selfie de segurança/.test(t), t); }
{ const t = W.f2TextoLink(P0(), {}); T('os outros clientes: o texto de sempre', VELHO.test(t) && !/aprovação sai/.test(t), t); }
{ const t = W.f2TextoLink(P0({ ddb90: 1 }), { B839: '0' }); T('B839 = 0: texto antigo para todos', VELHO.test(t), t); }
{ const t = W.f2TextoLink(P0({ ddb90: 1 })); T('sem o ambiente (chamada antiga): vale a regra nova', NOVO.test(t), t); }
{ const t = W.f2TextoLink(P0({ ddb90: 1, tipo: 'refeito' }), {}); T('proposta refeita de benefício novo: também', NOVO.test(t), t); }
{ const t = W.f2TextoLink(P0({ ddb90: 1, tipo: '30min' }), {}); T('link sem resposta do cliente ("proposta está pronta"): não fala de prazo, como antes', /proposta está pronta/.test(t) && !/60 minutos/.test(t), t); }
{ const P = P0({ ddb90: 1, oferta: { partes: [{ tipo: 'margem', k: 1, de: 2, nome: 'Empréstimo novo' }] } }); const t = W.f2TextoLink(P, {}); T('com "Parte 1 de 2": cabeçalho + regra nova', /Parte 1 de 2/.test(t) && NOVO.test(t) && !P.__pt, t);
  const t0 = W.f2TextoLink(P, { B839: '0' }); T('com "Parte 1 de 2" e a chave desligada: texto antigo', /Parte 1 de 2/.test(t0) && VELHO.test(t0), t0); }
{ const P = P0({ ddb90: 1, b2Quer: 'os 2', ficha: { beneficio: '0000000001' } }); const t = W.f2TextoLink(P, {}); T('link do 1º benefício: cabeçalho + regra nova', /Link do 1º benefício/.test(t) && NOVO.test(t) && !P.__hd, t);
  const t0 = W.f2TextoLink(P, { B839: '0' }); T('link do 1º benefício e a chave desligada: texto antigo', VELHO.test(t0), t0); }
console.log('B839: ' + ok + ' ok, ' + er + ' erro(s)'); process.exit(er ? 1 : 0);
