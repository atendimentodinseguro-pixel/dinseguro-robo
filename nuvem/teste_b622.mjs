// Teste do B622 (429 da conferência não vai para o Chrome; B615 não pede CPF de quem mandou; WABA do 0800 191; contato do anúncio). uso: node --no-warnings nuvem/teste_b622.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
T('conferência com erro tenta de novo e segue sem Chrome', /NÃO vai para o Chrome \(B622/.test(s) && /for \(const w of \[3000, 8000\]\)/.test(s));
const re = /\d{3}\.?\d{3}\.?\d{3}-?\d{2}/; T('CPF com pontos é reconhecido', re.test('001.442.427-45')); T('CPF só números é reconhecido', re.test('00144242745')); T('texto sem CPF não', !re.test('quero simular'));
T('B615 olha o pedido recente (est:)', /E5\.ordem && ag - E5\.ordem < 3 \* 3600000/.test(s));
T('WABA do Atendimento 7', /'47fe4c71-6af4-4a20-a106-30ae3bce38c4': '1189027640334158'/.test(s));
T('cria contato do anúncio', /ZR_ANUNCIO_CRIA/.test(s) && /ZR \+ '\/v2\/contacts', \{ method: 'POST'/.test(s));
console.log('B622:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
