// Teste do robô 17.02: toque da MANHÃ SEGUINTE do link no Botmaker (link enviado, não assinou, ninguém falou com o cliente no dia seguinte).
// Roda a função olharFollowups de verdade (tirada do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1702.mjs dinseguro-core.js
// Nomes e códigos aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('async function olharFollowups() {'); const b = s.indexOf("setInterval(() => { if (faz('followup')) olharFollowups(); }, 60000);", a);
const FN = s.slice(a, b); const i7 = s.indexOf('const MSG_MANHA1701 = '); const MSGM = s.slice(i7, s.indexOf('\n', i7));
const i8 = s.indexOf('function trava870(chave, ms)'); const j8 = s.indexOf('const canalCache', i8); const TRAVA = s.slice(i8, j8);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const MIN = 60000;
function mundo({ toques, envio, nossaHa, estado = 'ativa', linkHa = 30, msgs = [], gmIni = {}, aceite = 1 }) {
  let agora = 1.8e12 + 6 * 3600000; const gm = new Map(Object.entries(gmIni)); const ls = new Map(); const enviados = []; const diarios = [];
  const H = 'ABCDEFGHIJ0123456789';
  gm.set('regua', { [H]: { hash: H, nome: 'Fulana', aceite, estado, link: 'https://exemplo.test/abc123456789', linkT: agora - linkHa * MIN, fone: '', toques: JSON.parse(JSON.stringify(toques)), hist: [] } });
  const J = v => JSON.parse(JSON.stringify(v));
  const base = {
    GM_getValue: (k, d) => (gm.has(k) ? J(gm.get(k)) : d), GM_setValue: (k, v) => { gm.set(k, J(v)); },
    localStorage: { getItem: k => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
    Date: class extends Date { constructor(...x) { if (x.length) super(...x); else super(agora); } static now() { return agora; } },
    setTimeout: (f) => { Promise.resolve().then(f); return 0; }, Math: Object.assign(Object.create(Math), { random: () => 0 }),
    M: MIN, ABA_ID: 'aba1', RG: () => J(gm.get('regua')), gravaRG: r => gm.set('regua', J(r)), desenharRegua: () => {}, diario: (n, t) => diarios.push(t), hhmm: t => new Date(t).toISOString().slice(11, 16),
    vigiaTrava: () => false, bmApiLigada: () => true, protegido: () => false, dentroDoHorario: () => true, faseEsteira: () => null, nomeDoAlvo: () => 'Fulana', rodando: false, log: null,
    MSG_LEMBRETE1306: () => 'Oi! Conseguiu abrir o link?', manhaSeguinte: t => t + 864e5, MSG_MANHA: () => 'Bom dia', MSG_TARDE: () => 'Boa tarde', MSG_MANHA_DUV904: () => 'Ficou dúvida?',
    navPega: () => false, navSolta: () => {}, zrPonte1251: () => null, nuvem1280: () => null, ncReq: async () => null,
    bmEnviarTexto: async (h, tx) => { const e = typeof envio === 'function' ? envio(enviados.length, agora) : envio; if (e === 'erro') throw new Error('Botmaker respondeu 500'); if (e === 'assinou') throw new Error('15.75: lembrete de link barrado — o cliente já assinou (esteira: andamento)'); if (e === 'porteiro') return { dup1480: 1, motivo: 'a mesma mensagem já saiu há 5 min' }; enviados.push({ h, tx, t: agora }); return { ok: 1 }; },
    document: { querySelector: () => null, body: { innerText: '' } }, console, JSON, Object, Array, String, Number, Promise, RegExp, Error, encodeURIComponent, parseInt, isNaN, globalThis: {},
  };
  const win = { dinsJaAssinou: () => '', dinsBmGet: async path => { if (/^\/chats\//.test(path)) return { http: 200, j: { tags: [], whatsAppWindowCloseDatetime: new Date(agora + 10 * 3600000).toISOString() } };
    if (/^\/messages/.test(path)) { const it = [{ from: 'bot', creationTime: new Date(agora - linkHa * MIN).toISOString(), content: { text: 'link https://exemplo.test/abc123456789' } }]; for (const x of msgs) it.push({ from: x.de, creationTime: new Date(agora - x.ha * MIN).toISOString(), content: { text: x.tx } }); if (nossaHa) it.push({ from: 'agent', creationTime: new Date(1.8e12 - nossaHa * MIN).toISOString(), content: { text: '⁣Oi, Fulana' } }); return { http: 200, j: { items: it } }; } return { http: 200, j: {} }; }, top: { location: { hash: '' } } };
  base.window = win;
  const S = new Proxy(base, { has: (t, k) => typeof k === 'string' && k !== 'olharFollowups' && k !== 'trava870' && k !== 'fupRodando' && k !== 'MSG_MANHA1701', get: (t, k) => (k === Symbol.unscopables ? undefined : (k in t ? t[k] : undefined)) });
  const f = new Function('S', 'with (S) { let fupRodando = false; ' + MSGM + '\n' + TRAVA + '\n' + FN + '\n return olharFollowups; }')(S);
  return { roda: async () => { await f(); }, passa: min => { agora += min * MIN; }, q: tipo => gm.get('regua')[H].toques.find(k => k.tipo === tipo), x: () => gm.get('regua')[H], enviados, diarios, agora: () => agora };
}
const H = 60, DIA = 24 * 60;
const manha = { tipo: 'manha', quando: 1.8e12 + 4 * 3600000, feito: 0, st: '' };   // 2 h antes da hora do teste, no mesmo dia
// A) link de ontem (18 h atrás), sem assinatura, ninguém falou hoje → sai o toque com o link
let m = mundo({ toques: [{ tipo: '10', quando: 1, feito: 5, st: 'enviado' }, { tipo: '60', quando: 2, feito: 6, st: 'enviado' }, manha], envio: 'ok', linkHa: 18 * H }); await m.roda(); await m.roda();
T('link de ontem sem assinar: o toque da manhã sai 1 vez', m.enviados.length === 1 && /^enviado/.test(m.q('manha').st), m.q('manha'));
T('… com o texto do Zap e o MESMO link, sem valor', /continua pronta, só falta você confirmar pelo celular/.test(m.enviados[0].tx) && m.enviados[0].tx.includes('https://exemplo.test/abc123456789') && !/R\$/.test(m.enviados[0].tx) && /^(Bom dia|Boa tarde), Fulana!/.test(m.enviados[0].tx), m.enviados[0]);
T('… e a régua fica encerrada (não tem mais toque)', m.x().estado === 'esgotada', m.x().estado);
// B) já falamos com o cliente hoje → não sai
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, msgs: [{ de: 'agent', ha: 90, tx: '⁣Oi, Fulana, tudo certo?' }] }); await m.roda();
T('já falamos com o cliente hoje: o toque não sai', m.enviados.length === 0 && /já falamos com o cliente hoje/.test(m.q('manha').st), m.q('manha'));
// C) o cliente falou por último → é atendimento, não toque
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, msgs: [{ de: 'user', ha: 16 * H, tx: 'vou ver amanhã' }] }); await m.roda();
T('o cliente falou por último: não sai (é atendimento)', m.enviados.length === 0 && /falou por último/.test(m.q('manha').st), m.q('manha'));
// D) o cliente respondeu ontem e nós respondemos depois (última é nossa, de ontem) → sai
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, msgs: [{ de: 'user', ha: 17 * H, tx: 'vou ver' }, { de: 'agent', ha: 16.9 * H, tx: '⁣Combinado, Fulana!' }] }); await m.roda();
T('cliente respondeu ontem e nós respondemos depois: sai', m.enviados.length === 1, m.q('manha'));
// E) recusou depois do link → não sai (12.69)
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, msgs: [{ de: 'user', ha: 17 * H, tx: 'Não obrigada' }, { de: 'agent', ha: 16.9 * H, tx: '⁣Tudo bem, Fulana' }] }); await m.roda();
T('recusou depois do link: não sai (vigia decide)', m.enviados.length === 0 && /RECUSOU/.test(m.q('manha').st), m.q('manha'));
// F) chave de desligar
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, gmIni: { fu1701_off: 1 } }); await m.roda();
T('fu1701_off = 1: o toque da manhã não sai', m.enviados.length === 0 && /desligado/.test(m.q('manha').st), m.q('manha'));
// G) régua antiga (só lembrete e /132) com link de ONTEM ganha o toque hoje e ele sai
m = mundo({ toques: [{ tipo: '10', quando: 1, feito: 5, st: 'enviado' }, { tipo: '60', quando: 2, feito: 6, st: 'enviado' }], envio: 'ok', linkHa: 18 * H }); await m.roda();
T('régua antiga com link de ontem: ganha o toque da manhã e ele sai', !!m.q('manha') && m.enviados.length === 1 && /^enviado/.test(m.q('manha').st), m.x().toques);
// H) régua antiga com link de HOJE ou de anteontem não ganha toque hoje
m = mundo({ toques: [{ tipo: '10', quando: 1, feito: 5, st: 'enviado' }], envio: 'ok', linkHa: 1 * H }); await m.roda();
T('link de hoje: não ganha toque da manhã hoje', !m.q('manha') && m.enviados.length === 0, m.x().toques);
m = mundo({ toques: [{ tipo: '10', quando: 1, feito: 5, st: 'enviado' }], envio: 'ok', linkHa: 42 * H }); await m.roda();
T('link de anteontem: não ganha toque (mensagem velha não sai sozinha)', !m.q('manha') && m.enviados.length === 0, m.x().toques);
// I) proposta só para análise (cliente não aceitou a simulação) → mensagem de dúvida, não a do link
m = mundo({ toques: [manha], envio: 'ok', linkHa: 18 * H, aceite: 0 }); await m.roda();
T('só análise: sai a pergunta de dúvida (regra 9.04), não a cobrança do link', m.enviados.length === 1 && m.enviados[0].tx === 'Ficou dúvida?', m.enviados);
// J) toque da manhã que ficou de outro dia não sai atrasado
m = mundo({ toques: [{ tipo: 'manha', quando: 1.8e12 + 4 * 3600000 - 864e5, feito: 0, st: '' }], envio: 'ok', linkHa: 42 * H }); await m.roda();
T('toque da manhã de ontem que não saiu: não sai hoje', m.enviados.length === 0 && /passou da manhã/.test(m.q('manha').st), m.q('manha'));
console.log('ROBÔ 17.02:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
