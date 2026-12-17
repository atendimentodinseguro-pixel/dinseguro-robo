// 17.44: aba do Botmaker só como central (sem atender conversa do Botmaker) e robô fora do BMG. uso: node tools/teste_robo_1744.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url), 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
T('versão 17.44', /VERSAO = '17\.44'/.test(src));
T('BMG sai cedo (chave bmg_on1744)', /consigmais\.bancobmg\.com\.br' && !\(\+GM_getValue\('bmg_on1744', 0\)\)\) return;/.test(src));
T('chave v1744_off', /function soHub1744\(\) \{ try \{ return !\(\+GM_getValue\('v1744_off', 0\)\)/.test(src));
T('vigiar desligado (intervalo e início)', (src.match(/faz\('atendimento'\) && !soHub1744\(\)\) vigiar\(\)/g) || []).length === 2);
T('5 follow-ups desligados', ['olharFollowups', 'olharPos', 'olharFases', 'olharPrioridade', 'olharEspera'].every(n => src.includes("if (faz('followup') && !soHub1744()) " + n + '();')));
T('varredura desligada', src.includes("if (r === 'varredura' && soHub1744()) return false;"));
T('detector de link desligado', /function detectarLink\(\) \{\n      if \(soHub1744\(\)\) return;/.test(src));
T('central continua: batida da nuvem', src.includes("fetch(N.base + '/batida/' + N.seg"));
T('central continua: leitura da fila da nuvem', src.includes("const r = await fetch(N.base + '/fila/' + N.seg)"));
T('central continua: chave do Botmaker', src.includes('const tkPush1728 = async'));
T('soHub1744 dentro do bloco do Botmaker', src.indexOf('function soHub1744') > src.indexOf("if (location.host === 'go.botmaker.com') {") && src.indexOf('function soHub1744') < src.indexOf('const faz = r =>'));
// a chave liga/desliga de verdade
const f = new Function('GM_getValue', src.match(/function soHub1744\(\) \{[^\n]*\}/)[0] + '\nreturn soHub1744;');
T('sem chave → só central', f(() => 0)() === true); T('v1744_off = 1 → tudo como antes', f((k, d) => (k === 'v1744_off' ? 1 : d))() === false);
console.log('17.44:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
