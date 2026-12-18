// Teste do B695 (desbloqueio/anuência todo dia até resolver; janela aberta pelo Zap; Dia da port com janela fechada pelo WhatsApp Web). uso: node --no-warnings nuvem/teste_b695.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const an = src.slice(src.indexOf('async function anuWaVarre('), src.indexOf('/* ===== LINHA DO TEMPO POR CLIENTE'));
T('até 10 dias (ANU_DIAS_MAX) e B695 = 0 volta aos 3', /const max695 = String\(env\.B695 \|\| '1'\) !== '0' \? Math\.max\(3, \+env\.ANU_DIAS_MAX \|\| 10\) : 3; if \(nDias >= max695\) continue;/.test(an));
T('prazo da fase também 10 dias', /if \(dd9 >= \(String\(env\.B695 \|\| '1'\) !== '0' \? Math\.max\(3, \+env\.ANU_DIAS_MAX \|\| 10\) : 3\)\) sit9 =/.test(an));
T('janela aberta → Zap (não pula mais)', /const zap695 = aberta && String\(env\.B695/.test(an) && /const r695 = await zrEnvia\(/.test(an));
T('já falamos da fase hoje → não repete', /if \(zap695 && hoje695\) \{ await kp\(k9, 'janela aberta: já falamos da fase hoje'/.test(an));
T('Zap só depois da conferência da situação (sit9)', an.indexOf('const r695 = await zrEnvia(') > an.indexOf('if (sit9) {'));
T('contador de dias dura 30 dias', /await kp\(nK, nDias \+ 1, 30 \* 864e5\)/.test(an));
const rp = src.slice(src.indexOf('async function rptRoda'), src.indexOf('/* ===== ZELADOR DAS CONV'));
T('Dia da port com janela fechada → fila do WhatsApp Web', /h: 'RPT_' \+ R\.id \+ '_' \+ k/.test(rp) && /janela\|24 \?h\|TIME_TO_SEND\|sem conversa/.test(rp));
T('não repete o mesmo Dia na fila', /if \(!W\.some\(x => x && x\.h === 'RPT_' \+ R\.id \+ '_' \+ k\)\)/.test(rp));
T('só até 19h (aba do WhatsApp Web)', /&& hh < 19\) \{ try \{ const rw = await env\.DB/.test(rp));
const re = /janela|24 ?h|TIME_TO_SEND|sem conversa/i; T('motivo real do Zap casa', re.test('janela de 24 h fechada (ou sem conversa) no Zap: NÃO mandei') && re.test('TIME_TO_SEND_MESSAGE_EXPIRED'));
console.log(`B695: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
