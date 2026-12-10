// Teste do módulo do WhatsApp Web 1.15 (envio direto do aviso). Rodar: node tools/teste_wa_115.mjs
// Roda o dinseguro-wa.js de verdade num mundo de mentira (sem navegador): fila no GM, WhatsApp "interno" simulado.
// Números e nomes aqui são de mentira.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const AQUI = path.dirname(fileURLToPath(import.meta.url));
const SRC = fs.readFileSync(path.join(AQUI, '..', 'dinseguro-wa.js'), 'utf8');
let certos = 0, errados = 0;
const T = (nome, ok, extra) => { if (ok) { certos++; } else { errados++; console.log('ERRADO:', nome, extra === undefined ? '' : JSON.stringify(extra)); } };

function mundo({ fila, wa, direto, hora = 10 }) {
  const gm = new Map(); gm.set('wa_fila', JSON.parse(JSON.stringify(fila))); if (direto !== undefined) gm.set('wa_direto', direto);
  const GM_getValue = (k, d) => (gm.has(k) ? JSON.parse(JSON.stringify(gm.get(k))) : d);
  const GM_setValue = (k, v) => { gm.set(k, JSON.parse(JSON.stringify(v))); };
  const enviados = []; const consultas = [];
  const mods = {};
  if (wa && wa.existe !== false) {
    mods.WAWebQueryExistsJob = { queryPhoneExists: async n => { consultas.push(n); if (wa.consultaErro) throw new Error('rede'); const reg = (wa.numeros || {})[String(n).replace(/\D/g, '')]; return reg ? { wid: reg.lid ? { server: 'lid', user: reg.lid } : { server: 'c.us', user: reg.pn } } : null; } };
    mods.WAWebApiContact = { getPhoneNumber: w => { const reg = Object.values(wa.numeros || {}).find(x => x.lid === w.user); return reg ? { server: 'c.us', user: reg.pn } : null; } };
    const chats = {};
    mods.WAWebFindChatAction = { findOrCreateLatestChat: async w => { const id = w.user; chats[id] = chats[id] || { id: { user: id }, _m: [], msgs: { last() { return chats[id]._m[chats[id]._m.length - 1]; }, get length() { return chats[id]._m.length; } } }; return { chat: chats[id], created: false }; } };
    mods.WAWebSendTextMsgChatAction = { sendTextMsgToChat: async (chat, tx) => { if (wa.envio === 'explode') throw new Error('caiu no meio'); if (wa.envio === 'explode_mas_saiu') { chat._m.push({ id: { fromMe: true }, body: tx, ack: 1 }); enviados.push({ para: chat.id.user, tx }); throw new Error('caiu depois'); } if (wa.envio === 'falha') return { messageSendResult: 'ERROR_UNKNOWN' }; if (typeof wa.antesDeEnviar === 'function') wa.antesDeEnviar(gm); chat._m.push({ id: { fromMe: true }, body: tx, ack: 1 }); enviados.push({ para: chat.id.user, tx }); return { messageSendResult: 'OK' }; } };
  }
  const uw = { require: wa && wa.semRequire ? undefined : (n => { if (!mods[n]) throw new Error('módulo ' + n + ' não existe'); return mods[n]; }) };
  const el = { innerText: '', getBoundingClientRect: () => ({ width: 1, height: 1 }) };
  const document = { hidden: true, visibilityState: 'hidden', body: { innerText: '' }, querySelector: s => (/#pane-side|#side/.test(s) ? el : null), querySelectorAll: () => [], dispatchEvent: () => true, execCommand: () => false, addEventListener: () => {} };
  const armazem = () => { const m = new Map(); return { getItem: k => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k) }; };
  const localStorage = armazem(), sessionStorage = armazem();
  let ativo = true; const tempos = [];
  const setTimeoutR = (fn, ms) => { if (!ativo) return 0; const t = setTimeout(fn, Math.min(40, Math.max(1, ms / 1000))); tempos.push(t); return t; };   // 1 s do robô = 1 ms no teste
  const setIntervalR = () => 0;
  class DataF extends Date { getHours() { return hora; } }
  const windowF = {}; const navigatorF = {}; const locationF = { href: '', reload() {} };
  class WorkerF { constructor() { throw new Error('CSP'); } }
  const fn = new Function('GM_getValue', 'GM_setValue', 'unsafeWindow', 'document', 'localStorage', 'sessionStorage', 'setTimeout', 'setInterval', 'Date', 'window', 'navigator', 'location', 'Worker', 'console', 'KeyboardEvent', 'MouseEvent', SRC);
  fn(GM_getValue, GM_setValue, uw, document, localStorage, sessionStorage, setTimeoutR, setIntervalR, DataF, windowF, navigatorF, locationF, WorkerF, { log() {}, warn() {} }, class {}, class {});
  return { gm, enviados, consultas, uw, localStorage, para: () => { ativo = false; tempos.forEach(clearTimeout); }, fila: () => gm.get('wa_fila') };
}
const espera = ms => new Promise(r => setTimeout(r, ms));
const item = (o = {}) => Object.assign({ hash: 'AVN_teste1', criado: Date.now(), estado: 'pendente', fone: '553100001111', caso: 'aviso', nome: 'Fulana', quem: 'nuvem', texto: 'Aviso de teste\n\nlinha 2' }, o);
const NUMS = { '553100001111': { pn: '553100001111', lid: '900000000000001' }, '5531900002222': { pn: '553100002222', lid: '900000000000002' } };

// 1) aviso sai pelo envio direto, com a aba escondida, sem tocar na tela
let m = mundo({ fila: [item()], wa: { numeros: NUMS } }); await espera(200); m.para();
T('aviso sai pelo envio direto e fica enviado', m.enviados.length === 1 && m.fila()[0].estado === 'enviado' && m.fila()[0].via === 'direto 1.15', m.fila()[0]);
T('… para o número certo e com o texto inteiro', m.enviados[0] && m.enviados[0].para === '900000000000001' && m.enviados[0].tx === 'Aviso de teste\n\nlinha 2', m.enviados);
T('… consultou o número com +', m.consultas[0] === '+553100001111', m.consultas);
T('… e não manda de novo na volta seguinte', m.enviados.length === 1);

// 2) número com o 9 (cliente): o WhatsApp devolve o número sem o 9 → confere pelos 8 últimos dígitos
m = mundo({ fila: [item({ hash: 'REGUAPORT_x', fone: '5531900002222' })], wa: { numeros: NUMS } }); await espera(200); m.para();
T('número com o 9 resolve e envia', m.enviados.length === 1 && m.enviados[0].para === '900000000000002' && m.fila()[0].estado === 'enviado', m.fila()[0]);

// 3) o WhatsApp devolve OUTRO número → não envia pelo direto (segue pela tela, que no teste não existe → erro, nada sai)
m = mundo({ fila: [item()], wa: { numeros: { '553100001111': { pn: '553199998888', lid: '900000000000009' } } } }); await espera(400); m.para();
T('número que não confere NUNCA recebe', m.enviados.length === 0 && m.fila()[0].estado !== 'enviado', m.fila()[0]);

// 4) número fora do WhatsApp → erro claro, sem tentar pela tela
m = mundo({ fila: [item()], wa: { numeros: {} } }); await espera(200); m.para();
T('número fora do WhatsApp vira erro', m.enviados.length === 0 && m.fila()[0].estado === 'erro' && /não está no WhatsApp/.test(m.fila()[0].motivo), m.fila()[0]);

// 5) envio direto não existe (WhatsApp mudou) → segue pela tela (no teste a tela não tem o botão → erro da tela)
m = mundo({ fila: [item()], wa: { semRequire: true } }); await espera(400); m.para();
T('sem o envio direto, segue pela tela', m.enviados.length === 0 && /sem botão \+|não abriu/.test(String(m.fila()[0].motivo || '')), m.fila()[0]);

// 6) o WhatsApp não confirma → erro, e NÃO repete
m = mundo({ fila: [item()], wa: { numeros: NUMS, envio: 'falha' } }); await espera(300); m.para();
T('sem confirmação vira erro (não repete)', m.enviados.length === 0 && m.fila()[0].estado === 'erro' && /não confirmou/.test(m.fila()[0].motivo), m.fila()[0]);
m = mundo({ fila: [item()], wa: { numeros: NUMS, envio: 'explode' } }); await espera(300); m.para();
T('erro no meio do envio vira erro (não cai na tela, não repete)', m.enviados.length === 0 && m.fila()[0].estado === 'erro' && /sem confirmação/.test(m.fila()[0].motivo), m.fila()[0]);
m = mundo({ fila: [item()], wa: { numeros: NUMS, envio: 'explode_mas_saiu' } }); await espera(300); m.para();
T('erro depois de o balão sair conta como enviado (1 vez)', m.enviados.length === 1 && m.fila()[0].estado === 'enviado', m.fila()[0]);

// 7) chave de desligar: dinsWaDireto(0) → vai pela tela
m = mundo({ fila: [item()], wa: { numeros: NUMS }, direto: 0 }); await espera(400); m.para();
T('desligado (wa_direto 0) não usa o envio direto', m.enviados.length === 0 && m.consultas.length === 0, m.fila()[0]);
T('dinsWaDireto existe na página e lê a chave', typeof m.uw.dinsWaDireto === 'function' && m.uw.dinsWaDireto() === 0);

// 8) fora do horário do aviso (antes das 7h) não envia
m = mundo({ fila: [item()], wa: { numeros: NUMS }, hora: 5 }); await espera(200); m.para();
T('aviso só sai das 7h às 22h', m.enviados.length === 0 && m.fila()[0].estado === 'pendente', m.fila()[0]);

// 9) item que não é aviso (varredura) nunca usa o envio direto
m = mundo({ fila: [item({ hash: 'ABCDE', caso: 'link', texto: '' })], wa: { numeros: NUMS } }); await espera(300); m.para();
T('varredura não usa o envio direto', m.enviados.length === 0 && m.consultas.length === 0);

// 10) o robô marcou "vencido" enquanto o envio estava no meio e o envio saiu → fica ENVIADO (a batida avisa a nuvem que saiu)
m = mundo({ fila: [item()], wa: { numeros: NUMS, antesDeEnviar: gm => { const f = gm.get('wa_fila'); f[0].estado = 'vencido'; f[0].motivo = 'não saiu em 4 min'; gm.set('wa_fila', f); } } }); await espera(200); m.para();
T('vencido no meio do envio, mas saiu → enviado', m.enviados.length === 1 && m.fila()[0].estado === 'enviado', m.fila()[0]);

// 11) item já vencido antes da volta não é enviado
m = mundo({ fila: [item({ estado: 'vencido' })], wa: { numeros: NUMS } }); await espera(200); m.para();
T('aviso vencido não sai depois', m.enviados.length === 0);

console.log(certos + ' certos · ' + errados + ' errados');
process.exit(errados ? 1 : 0);
