// Robô 17.81 — (a) vigia não abre WhatsApp repetido quando o WhatsApp nunca deu sinal (carregador antigo);
// (b) carregador 3.58 leva o módulo do WhatsApp 1.21 embutido (ver testes/teste_wa_embutido.cjs);
// (c) Multicorban na tela de login com a senha salva preenchida → clica em Conectar com limite.
// Roda o código REAL do robô (trechos entre os marcadores) num mundo de mentira. Sem cliente, sem rede.
const fs = require('fs'), path = require('path');
const core = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRADO:', n); } };
const corta = (a, b) => { const i = core.indexOf(a), j = core.indexOf(b); if (i < 0 || j < 0) throw new Error('marcador não achado: ' + a); return core.slice(i + a.length, j); };
const MIN = 60000, t0 = Date.UTC(2026, 11, 23, 11, 0, 0);

// ---------- (a) vigia ----------
const vig = new Function(corta('/* 1779-VIGIA-INI */', '/* 1779-VIGIA-FIM */') + '; return vig1779;')();
let R = {}, C = {};
T('WhatsApp que nunca deu sinal, robô ligado há 21 min: NÃO abre reserva', vig('wa', 0, t0, t0 - 21 * MIN, R, C).faz === '');
T('WhatsApp que nunca deu sinal, robô ligado há 5 h: continua sem abrir e sem avisar', vig('wa', 0, t0, t0 - 300 * MIN, R, C).faz === '' && !R.wa);
T('nada foi gravado para o WhatsApp (não gasta o limite do dia)', JSON.stringify(R) === '{}' && !(C.n && C.n.wa));
R = {}; C = {};
T('WhatsApp que JÁ deu sinal e parou há 16 min: abre a reserva (carregador novo)', vig('wa', t0 - 16 * MIN, t0, t0 - 60 * MIN, R, C).faz === 'abre');
R = {}; C = {};
T('WhatsApp com sinal há 2 min: nada a fazer', vig('wa', t0 - 2 * MIN, t0, t0 - 60 * MIN, R, C).faz === '');
R = {}; C = {};
T('outros sites seguem como antes: Quali que nunca deu sinal abre depois de 20 min', vig('quali', 0, t0, t0 - 10 * MIN, R, C).faz === '' && vig('quali', 0, t0, t0 - 21 * MIN, R, C).faz === 'abre');
R = {}; C = {};
T('New Corban parado há 16 min: abre a reserva', vig('nc', t0 - 16 * MIN, t0, t0 - 60 * MIN, R, C).faz === 'abre');

// ---------- (c) Multicorban: limite do clique em Conectar ----------
const mc = new Function(corta('/* 1781-MC-INI */', '/* 1781-MC-FIM */') + '; return mc1781;')();
let E = {};
T('1º clique do dia: pode', mc(E, t0) === 1 && E.n === 1);
T('5 min depois: não clica de novo', mc(E, t0 + 5 * MIN) === 0 && E.n === 1);
T('11 min depois: pode (2ª vez)', mc(E, t0 + 11 * MIN) === 1 && E.n === 2);
T('3ª e 4ª vez do dia: pode', mc(E, t0 + 22 * MIN) === 1 && mc(E, t0 + 33 * MIN) === 1 && E.n === 4);
T('5ª vez no mesmo dia: não (senha errada não insiste)', mc(E, t0 + 120 * MIN) === 0 && E.n === 4);
T('no dia seguinte volta a poder', mc(E, t0 + 24 * 60 * MIN) === 1 && E.n === 1);
T('o dia vira à meia-noite de Brasília (03:00 UTC), não à meia-noite UTC', (() => { const X = {}; mc(X, Date.UTC(2026, 11, 24, 2, 30, 0)); return X.dia === '2026-12-23'; })());
// o bloco do clique: só fora da tela de consulta, só com campo de senha visível e preenchido, nunca digita
const bloco = core.slice(core.indexOf('/* 1781-MC-FIM */'), core.indexOf("if (site === 'nc' && !/login|entrar/i.test(location.pathname))"));
T('o clique só roda na aba do Multicorban e tem chave de desligar', /site === 'mc' && !\+GM_getValue\('v1781_off', 0\)/.test(bloco));
T('não age na tela de consulta', /if \(\/\\\/search\\\/\/\.test\(location\.pathname\)\) return;/.test(bloco));
T('só clica com a senha já preenchida pelo navegador', /if \(!cheio\) return;/.test(bloco) && /:-webkit-autofill/.test(bloco));
T('nunca escreve em campo (não há .value = nem dispatchEvent de input)', !/\.value\s*=[^=]/.test(bloco) && !/dispatchEvent/.test(bloco));
T('botão aceito: Conectar / Entrar / Acessar / Login (texto exato)', /\^\(conectar\|entrar\|acessar\|login\)\$/.test(bloco));

// ---------- versão ----------
T('versão do robô 17.81 ou mais nova', /const VERSAO(_1781)? = '17\.81';/.test(core));
T('as versões anteriores continuam marcadas', /VERSAO_1780 = '17\.80'/.test(core) && /VERSAO_1779/.test(core));
console.log('teste_robo_1781:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
