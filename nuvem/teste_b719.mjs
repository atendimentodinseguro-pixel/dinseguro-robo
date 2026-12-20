// Teste B719: vídeo do Quali — horário, texto, rodapé VID e código VID. uso: node --no-warnings nuvem/teste_b719.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { VID_TXT, vidHora719, waRodape712, vidQa };\n';
fs.writeFileSync('/tmp/worker_b719_teste.mjs', src); const W = await import('/tmp/worker_b719_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const tx = W.VID_TXT('Jorge', 'https://nuvidio.me/teste123');
T('texto com o horário', /segunda a sexta, das 9h às 18h/.test(tx) && /nuvidio\.me\/teste123/.test(tx));
const r = W.waRodape712('VIDWA_teste123', tx, {});
T('WhatsApp Web: rodapé VID com setinha', /_Precisa de atendimento\?_ 👇\nwa\.me\/message\/PTMJX3G5BA6NK1$/.test(r), r.slice(-80));
T('desbloqueio continua com DES', /👇\nwa\.me\/message\/NH5SH3NFSWWGG1$/.test(W.waRodape712('DESBWA_1', 'x', {})));
const RD = Date; const em = iso => { globalThis.Date = class extends RD { constructor(...a) { super(...(a.length ? a : [new RD(iso).getTime()])); } static now() { return new RD(iso).getTime(); } }; const v = W.vidHora719({}); globalThis.Date = RD; return v; };
T('segunda 09:30 → manda', em('2026-12-21T09:30:00-03:00') === true);
T('segunda 08:50 → espera', em('2026-12-21T08:50:00-03:00') === false);
T('sexta 18:10 → espera', em('2026-12-25T18:10:00-03:00') === false);
T('domingo 14h → espera', em('2026-12-20T14:00:00-03:00') === false);
T('VID_HORA=0 → sem trava', W.vidHora719({ VID_HORA: '0' }) === true);
T('Quali ANDAMENTO entra na lista', W.vidQa({}, { proposal: { bank: { name: 'QUALIBANK' } }, bank_reference: { bank_status: 'ANDAMENTO' } }) === true);
T('VID_QUALI=0 → só AGUARDA PAG', W.vidQa({ VID_QUALI: '0' }, { proposal: { bank: { name: 'QUALIBANK' } }, bank_reference: { bank_status: 'ANDAMENTO' } }) === false);
console.log('B719: ' + ok + ' certos · ' + er + ' errados');
