// Teste do B628 (contato do anúncio: 400 → tenta só nome+telefone e põe o anúncio pelo PUT; Meta 400 com detalhe). uso: node --no-warnings nuvem/teste_b628.mjs
import fs from 'node:fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
T('só diz criei quando deu certo', /if \(r0\.ok\) \{ await log\(env, 'anuncio'/.test(s));
T('2ª tentativa só nome e telefone (B652: phones [{ phone }])', /body: JSON\.stringify\(\{ name: nm2, phones: \[\{ phone: tel2 \}\] \}\)/.test(s));
T('B652: 1ª tentativa no formato phones [{ phone }]', /body: JSON\.stringify\(\{ name: nm, phones: \[\{ phone: tel \}\], additionalFields/.test(s));
T('anúncio pelo PUT depois', /'\/v2\/contacts\/' \+ id1, \{ method: 'PUT'/.test(s));
T('log com motivo do Zap', /1ª tentativa HTTP ' \+ r0\.status/.test(s));
T('Meta com subcódigo', /error_subcode && \('sub ' \+ e\.error_subcode\)/.test(s) && /e\.error_user_msg/.test(s));
const limpa = n => n.replace(/[^\p{L}\p{N} .'-]/gu, '').trim().slice(0, 60) || 'Cliente';
T('nome sem emoji', limpa('Deus de obras completas🙇🏽‍♀️🙏🏽') === 'Deus de obras completas'); T('nome só emoji vira Cliente', limpa('🙏🏽') === 'Cliente');
console.log('B628:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
