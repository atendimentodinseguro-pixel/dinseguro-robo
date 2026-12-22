// Teste do B779 (rodapé explícito no WhatsApp Web). uso: TZ=UTC node --no-warnings nuvem/teste_b779.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const l = ini => { const i = src.indexOf(ini); return src.slice(i, src.indexOf('\n', i)); };
const f = new Function(l('const WLINK = {') + '\n' + l('function waRodape712(') + '\n; return waRodape712;')();
let r = f('RPT_1_0_X', 'Oi, Fulano!', {});
T('régua ganha rodapé explícito', /toque no link azul abaixo/.test(r) && /wa\.me\/558001912261/.test(r));
r = f('RETENCAO_1_X', 'texto', {}); T('pós-retenção ganha rodapé', /toque no link azul/.test(r));
r = f('DESBWA_1', 'texto', {}); T('desbloqueio usa o link próprio', /wa\.me\/message\/NH5SH3NFSWWGG1/.test(r) && /toque no link azul/.test(r));
r = f('RPT_1', 'já tem wa.me/message/ABC', {}); T('texto que já tem link não duplica', r === 'já tem wa.me/message/ABC');
r = f('RPT_1', 'x', { B779: '0' }); T('B779 = 0 → antigo (régua sem rodapé)', r === 'x');
r = f('DESBWA_1', 'x', { B779: '0' }); T('B779 = 0 → antigo (setinha)', /Precisa de atendimento\?_ 👇/.test(r));
console.log(`B779: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
