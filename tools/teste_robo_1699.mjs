// Teste do robô 16.99: toque do link (régua pós-link) reservado e NÃO enviado não pode ser fechado como "já foi mandado por outra aba".
// Roda a função olharFollowups de verdade (tirada do dinseguro-core.js) num mundo de mentira. Uso: node tools/teste_robo_1699.mjs dinseguro-core.js
// Nomes e códigos aqui são de mentira.
import fs from 'node:fs';
const s = fs.readFileSync(process.argv[2] || 'dinseguro-core.js', 'utf8');
const a = s.indexOf('async function olharFollowups() {'); const b = s.indexOf("setInterval(() => { if (faz('followup')) olharFollowups(); }, 60000);", a);
const FN = s.slice(a, b);
const i8 = s.indexOf('function trava870(chave, ms)'); const j8 = s.indexOf('const canalCache', i8); const TRAVA = s.slice(i8, j8);
let ok = 0, ruim = 0; const T = (n, c, d) => { if (c) ok++; else { ruim++; console.log('  ✗', n, d === undefined ? '' : JSON.stringify(d)); } };
const MIN = 60000;
function mundo({ toques, envio, nossaHa, estado = 'ativa' }) {
  let agora = 1.8e12; const gm = new Map(); const ls = new Map(); const enviados = []; const diarios = [];
  const H = 'ABCDEFGHIJ0123456789';
  gm.set('regua', { [H]: { hash: H, nome: 'Fulana', aceite: 1, estado, link: 'https://exemplo.test/abc123456789', linkT: agora - 30 * MIN, fone: '', toques: JSON.parse(JSON.stringify(toques)), hist: [] } });
  const J = v => JSON.parse(JSON.stringify(v));
  const base = {
    GM_getValue: (k, d) => (gm.has(k) ? J(gm.get(k)) : d), GM_setValue: (k, v) => { gm.set(k, J(v)); },
    localStorage: { getItem: k => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: k => ls.delete(k) },
    Date: class extends Date { constructor(...x) { if (x.length) super(...x); else super(agora); } static now() { return agora; } },
    setTimeout: (f) => { Promise.resolve().then(f); return 0; }, Math: Object.assign(Object.create(Math), { random: () => 0 }),
    M: MIN, ABA_ID: 'aba1', RG: () => J(gm.get('regua')), gravaRG: r => gm.set('regua', J(r)), desenharRegua: () => {}, diario: (n, t) => diarios.push(t), hhmm: t => new Date(t).toISOString().slice(11, 16),
    vigiaTrava: () => false, bmApiLigada: () => true, protegido: () => false, dentroDoHorario: () => true, faseEsteira: () => null, nomeDoAlvo: () => 'Fulana', rodando: false, log: null,
    MSG_LEMBRETE1306: () => 'Oi! Conseguiu abrir o link?', MSG_MANHA: () => 'Bom dia', MSG_TARDE: () => 'Boa tarde', MSG_MANHA_DUV904: () => 'Ficou dúvida?',
    navPega: () => false, navSolta: () => {}, zrPonte1251: () => null, nuvem1280: () => null, ncReq: async () => null,
    bmEnviarTexto: async (h, tx) => { const e = typeof envio === 'function' ? envio(enviados.length, agora) : envio; if (e === 'erro') throw new Error('Botmaker respondeu 500'); if (e === 'assinou') throw new Error('15.75: lembrete de link barrado — o cliente já assinou (esteira: andamento)'); if (e === 'porteiro') return { dup1480: 1, motivo: 'a mesma mensagem já saiu há 5 min' }; enviados.push({ h, tx, t: agora }); return { ok: 1 }; },
    document: { querySelector: () => null, body: { innerText: '' } }, console, JSON, Object, Array, String, Number, Promise, RegExp, Error, encodeURIComponent, parseInt, isNaN, globalThis: {},
  };
  const win = { dinsJaAssinou: () => '', dinsBmGet: async path => { if (/^\/chats\//.test(path)) return { http: 200, j: { tags: [], whatsAppWindowCloseDatetime: new Date(agora + 10 * 3600000).toISOString() } };
    if (/^\/messages/.test(path)) { const it = [{ from: 'bot', creationTime: new Date(agora - 30 * MIN).toISOString(), content: { text: 'link https://exemplo.test/abc123456789' } }]; if (nossaHa) it.push({ from: 'agent', creationTime: new Date(1.8e12 - nossaHa * MIN).toISOString(), content: { text: '⁣Oi, Fulana' } }); return { http: 200, j: { items: it } }; } return { http: 200, j: {} }; }, top: { location: { hash: '' } } };
  base.window = win;
  const S = new Proxy(base, { has: (t, k) => typeof k === 'string' && k !== 'olharFollowups' && k !== 'trava870' && k !== 'fupRodando' && k !== 'canalCacheX', get: (t, k) => (k === Symbol.unscopables ? undefined : (k in t ? t[k] : undefined)) });
  const f = new Function('S', 'with (S) { let fupRodando = false; ' + TRAVA + '\n' + FN + '\n return olharFollowups; }')(S);
  return { roda: async () => { await f(); }, passa: min => { agora += min * MIN; }, q: tipo => gm.get('regua')[H].toques.find(k => k.tipo === tipo), x: () => gm.get('regua')[H], enviados, diarios, agora: () => agora };
}
const t0 = 1.8e12;
// A) normal: envia uma vez e fecha
let m = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: 'ok' }); await m.roda(); await m.roda();
T('normal: o lembrete sai 1 vez e fica feito', m.enviados.length === 1 && !!m.q('10').feito && /^enviado/.test(m.q('10').st), m.q('10'));
// B) caso real: 1ª tentativa falha na API → NÃO fecha; tenta de novo e envia
m = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: n => (m.t1 ? 'ok' : 'erro') }); await m.roda();
T('erro da API na 1ª tentativa: toque NÃO é dado como feito e o erro fica escrito', !m.q('10').feito && /^erro: /.test(m.q('10').st) && m.enviados.length === 0, m.q('10'));
m.passa(1); await m.roda(); T('1 min depois (antes do prazo de nova tentativa): não fecha o toque', !m.q('10').feito && m.enviados.length === 0, m.q('10'));
m.t1 = 1; m.passa(2); await m.roda();
T('nova tentativa 3 min depois: ENVIA (a reserva da 1ª tentativa foi solta)', m.enviados.length === 1 && !!m.q('10').feito && /^enviado/.test(m.q('10').st), m.q('10'));
// C) 3 erros seguidos → vermelho, nunca some calado
m = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: 'erro' }); for (let i = 0; i < 4; i++) { await m.roda(); m.passa(3); }
T('3 erros seguidos: fica VERMELHO com o motivo, sem dizer que enviou', m.x().estado === 'erro' && /Botmaker respondeu 500/.test(m.x().motivo) && m.enviados.length === 0 && m.q('10').tent === 3, m.x());
// D) caso real (Joraci): a 10.27 adia o toque para menos de 20 min depois — a reserva antiga matava o toque na volta
const m2 = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: 'ok', nossaHa: 50 }); await m2.roda();
T('10.27 (mensagem nossa há 50 min): o toque é adiado para 10 min depois, sem fechar', !m2.q('10').feito && m2.enviados.length === 0 && m2.q('10').quando === t0 + 10 * MIN, m2.q('10'));
m2.passa(11); // a mensagem "nossa" agora tem 61 min → não segura mais
await m2.roda();
T('… e 11 min depois ENVIA (antes morria como "já foi mandado por outra aba")', m2.enviados.length === 1 && /^enviado/.test(m2.q('10').st), m2.q('10'));
// E) porteiro barrou → não é "enviado"
m = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: 'porteiro' }); await m.roda();
T('porteiro 14.80 barrou: fecha como "não saiu … (porteiro)", nunca como enviado', !!m.q('10').feito && /^não saiu: .*porteiro 14\.80/.test(m.q('10').st) && m.enviados.length === 0, m.q('10'));
// F) cliente já assinou (15.75) → fecha com o motivo, sem tentar de novo
m = mundo({ toques: [{ tipo: '10', quando: t0 - MIN }], envio: 'assinou' }); await m.roda();
T('lembrete barrado porque o cliente já assinou: fecha com o motivo', !!m.q('10').feito && /^não saiu: 15\.75/.test(m.q('10').st) && m.enviados.length === 0 && m.x().estado !== 'erro', m.q('10'));
// G) toque fechado HOJE do jeito errado volta para a fila e sai; o de ONTEM fica como está
m = mundo({ toques: [{ tipo: '10', quando: t0 - 4 * 60 * MIN, feito: t0 - 4 * 60 * MIN + 10 * MIN, st: 'não saiu de novo: este toque já foi mandado por outra aba (10.62)' }], envio: 'ok' }); await m.roda();
T('fechado hoje sem sair: volta para a fila e é enviado', m.enviados.length === 1 && /^enviado/.test(m.q('10').st), m.q('10'));
m = mundo({ toques: [{ tipo: '10', quando: t0 - 26 * 60 * MIN, feito: t0 - 26 * 60 * MIN, st: 'não saiu de novo: este toque já foi mandado por outra aba (10.62)' }], envio: 'ok' }); await m.roda();
T('fechado ontem: não sai sozinho hoje', m.enviados.length === 0 && /outra aba/.test(m.q('10').st), m.q('10'));
m = mundo({ toques: [{ tipo: '10', quando: t0 - 60 * MIN, feito: t0 - 50 * MIN, enviadoT: t0 - 50 * MIN, st: 'enviado 07:10 pela API (8.96)' }], envio: 'ok' }); await m.roda();
T('toque que saiu de verdade não é repetido', m.enviados.length === 0, m.q('10'));
console.log('ROBÔ 16.99:', ok, 'certos ·', ruim, 'errados'); process.exit(ruim ? 1 : 0);
