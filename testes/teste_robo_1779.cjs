/* 17.79: aba parada → o robô abre uma aba RESERVA e ela se fecha quando a original volta. Roda os trechos reais do dinseguro-core.js e do dinseguro-wa.js */
const fs = require('fs'); const core = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8'), wa = fs.readFileSync(__dirname + '/../dinseguro-wa.js', 'utf8');
const corta = (s, a, b) => { const i = s.indexOf(a), f = s.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return s.slice(i, f + b.length); };
const ajC = corta(core, '/* 1779-AJUDA-INI */', '/* 1779-AJUDA-FIM */'), ajW = corta(wa, '/* 1779-AJUDA-INI */', '/* 1779-AJUDA-FIM */');
const aj = new Function(ajC + '; return aj1779;')(); const vig = new Function(corta(core, '/* 1779-VIGIA-INI */', '/* 1779-VIGIA-FIM */') + '; return vig1779;')();
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const loja = () => { const M = {}; return { M, g: (k, d) => (k in M ? M[k] : d), s: (k, v) => { M[k] = v; } }; };
const ss = () => { const m = {}; return { getItem: k => (k in m ? m[k] : null), setItem: (k, v) => { m[k] = String(v); }, removeItem: k => { delete m[k]; }, m }; };
const MIN = 60000, t0 = Date.UTC(2026, 11, 23, 9, 0, 0);
T('a ajuda é igual nos dois arquivos (robô e WhatsApp Web)', ajC === ajW);
// --- vigia ---
let R = {}, C = {};
T('com sinal há 5 min → não faz nada', vig('wa', t0 - 5 * MIN, t0, t0 - 99 * MIN, R, C).faz === '');
let d = vig('wa', t0 - 16 * MIN, t0, t0 - 99 * MIN, R, C); T('sem sinal há 16 min → abre a reserva', d.faz === 'abre' && d.min === 16 && d.salva === 1 && R.wa && C.n.wa === 1, d);
d = vig('wa', t0 - 18 * MIN, t0 + 2 * MIN, t0 - 99 * MIN, R, C); T('2 min depois, ainda sem sinal → espera (não abre outra)', d.faz === '', d);
d = vig('wa', t0 - 21 * MIN, t0 + 5 * MIN, t0 - 99 * MIN, R, C); T('5 min depois, a reserva não deu sinal → aviso vermelho (1 vez)', d.faz === 'avisa' && !d.teto, d);
d = vig('wa', t0 - 22 * MIN, t0 + 6 * MIN, t0 - 99 * MIN, R, C); T('não repete o aviso', d.faz === '', d);
d = vig('wa', t0 - 47 * MIN, t0 + 31 * MIN, t0 - 99 * MIN, R, C); T('30 min depois, ainda sem sinal → tenta outra reserva', d.faz === 'abre' && C.n.wa === 2, d);
d = vig('wa', t0 + 31 * MIN, t0 + 32 * MIN, t0 - 99 * MIN, R, C); T('o sinal voltou → limpa a marca da reserva', d.faz === '' && d.salva === 1 && !R.wa, d);
R = {}; C = { dia: '2026-12-23', n: { c6: 8 } }; d = vig('c6', t0 - 40 * MIN, t0, t0 - 99 * MIN, R, C); T('teto de 8 reservas no dia → só avisa', d.faz === 'avisa' && d.teto === 1 && C.n.c6 === 8, d);
d = vig('c6', t0 - 80 * MIN, t0 + 40 * MIN, t0 - 99 * MIN, R, C); T('no teto não fica repetindo o aviso', d.faz === '', d);
R = {}; C = {}; T('aba que nunca deu sinal: espera 20 min do início do robô', vig('quali', 0, t0, t0 - 10 * MIN, R, C).faz === '' && vig('quali', 0, t0, t0 - 21 * MIN, R, C).faz === 'abre');
T('limite ajustável (GM v1779_min)', vig('nc', t0 - 7 * MIN, t0, t0 - 99 * MIN, {}, {}, 5).faz === 'abre' && vig('nc', t0 - 7 * MIN, t0, t0 - 99 * MIN, {}, {}, 0).faz === '');
// --- papel da aba ---
let L = loja(), S1 = ss();
T('aba comum (sem marca do vigia) é a original', aj.papel('wa', L.g, L.s, S1, 1, t0) === 0);
L.s('abriu1779_wa', { t: t0 }); const S2 = ss(); const res = aj.papel('wa', L.g, L.s, S2, 1, t0 + 5000);
T('aba aberta pelo vigia vira a reserva e guarda isso na própria aba', res === t0 + 5000 && S2.m.dins1779_reserva === '1' && L.M.abriu1779_wa.pego === 1, { res, m: S2.m });
T('a marca vale para UMA aba só (a segunda é original)', aj.papel('wa', L.g, L.s, ss(), 1, t0 + 6000) === 0);
T('a reserva continua reserva depois de recarregar (mesmo início)', aj.papel('wa', L.g, L.s, S2, 5, t0 + 9 * MIN) === t0 + 5000);
L = loja(); L.s('abriu1779_c6', { t: t0 }); T('aba com histórico longo (a original recarregada pelo clique) não vira reserva', aj.papel('c6', L.g, L.s, ss(), 7, t0 + 1000) === 0);
L = loja(); L.s('abriu1779_c6', { t: t0 - 3 * MIN }); T('marca velha (3 min) não vale', aj.papel('c6', L.g, L.s, ss(), 1, t0) === 0);
// --- a reserva sai quando a original volta ---
L = loja(); const R1 = t0; aj.bate('wa', 0, 'orig', L.g, L.s, t0 - 20 * MIN); aj.bate('wa', R1, 'r1', L.g, L.s, t0 + 1000);
T('original calada (pulso antigo) → a reserva fica', aj.cede('wa', R1, 'r1', L.g, t0 + MIN) === '');
aj.bate('wa', 0, 'orig', L.g, L.s, t0 + 3 * MIN); T('a original voltou a dar sinal → a reserva sai', /original voltou/.test(aj.cede('wa', R1, 'r1', L.g, t0 + 3 * MIN + 5000)));
T('a original nunca sai', aj.cede('wa', 0, 'orig', L.g, t0 + 3 * MIN + 5000) === '');
L = loja(); aj.bate('c6', t0 + 9 * MIN, 'r2', L.g, L.s, t0 + 10 * MIN); T('duas reservas: a mais velha sai, a mais nova fica', /reserva mais nova/.test(aj.cede('c6', t0, 'r1', L.g, t0 + 10 * MIN + 5000)) && aj.cede('c6', t0 + 9 * MIN, 'r2', L.g, t0 + 10 * MIN + 5000) === '');
// --- 'Usar aqui' ---
L = loja();
T("'Usar aqui': a original clica", aj.usar(0, L.g, t0, []) === 1);
T("'Usar aqui': não clica 2 vezes em 2 min", aj.usar(0, L.g, t0, [t0 - 60000]) === 0 && aj.usar(0, L.g, t0, [t0 - 3 * MIN]) === 1);
T("'Usar aqui': no máximo 4 por hora", aj.usar(0, L.g, t0, [t0 - 50 * MIN, t0 - 40 * MIN, t0 - 30 * MIN, t0 - 20 * MIN]) === 0 && aj.usar(0, L.g, t0, [t0 - 70 * MIN, t0 - 40 * MIN, t0 - 30 * MIN, t0 - 20 * MIN]) === 1);
aj.bate('wa', 0, 'orig', L.g, L.s, t0 - 5000); T("'Usar aqui': a reserva não briga com a original que voltou", aj.usar(t0 - 10 * MIN, L.g, t0, []) === 0);
// --- chave de desligar ---
L = loja(); L.s('v1779_off', 1); L.s('abriu1779_wa', { t: t0 });
T('GM v1779_off = 1 desliga tudo', aj.papel('wa', L.g, L.s, ss(), 1, t0) === 0 && aj.usar(0, L.g, t0, []) === 0 && aj.cede('wa', t0, 'r', L.g, t0) === '' && (aj.bate('wa', 0, 'o', L.g, L.s, t0), !('orig1779_wa' in L.M)));
// --- o que está escrito no robô ---
T('Daycoval fica de fora (abrir outra aba derruba a sessão)', core.includes("if (!+GM_getValue('v1779_off', 0) && s !== 'daycoval') {"));
T('o Zap fecha a aba da reserva quando ela avisa que vai sair', core.includes("H79[s] && H79[s].close && H79[s].close()") && core.includes("GM_setValue('cede1779_' + site"));
T('a reserva tenta se fechar e, se o Chrome não deixar, fica em branco', core.includes("W79.close()") && core.includes("W79.location.replace('about:blank')") && wa.includes("W79.close()"));
T("WhatsApp Web: só clica em botão com o texto exato (desde a 1.21 inclui 'Usar nesta janela', o texto real visto em 23/12)", wa.includes("/^(usar nesta janela|usar aqui|usar aquí|usar en esta ventana|use here|use in this window|reconectar|reconnect|tentar novamente)$/i"));
T('versão 17.79 ou mais nova', /const VERSAO(_1779)? = '17\.79';/.test(core));
console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
