import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const pega = n => { const i = s.indexOf(n); let d = 0, j = s.indexOf('{', i); for (let k = j; k < s.length; k++) { if (s[k] === '{') d++; else if (s[k] === '}') { d--; if (!d) return s.slice(i, k + 1); } } };
let ok = 0, er = 0; const t = (c, n) => { if (c) ok++; else { er++; console.log('FALHOU', n); } };
const f13 = f => { let d = String(f || '').replace(/\D/g, ''); if (!d.startsWith('55')) d = '55' + d; if (d.length === 12) d = d.slice(0, 4) + '9' + d.slice(4); return d; };
const so2 = x => String(x || '').replace(/\D/g, '');
let KV = {}, DBKV = {}, TAB = {}, JAN = {}, AV = [], LOG = [];
const mkDB = () => ({ prepare: sql => ({ bind: (...a) => ({ first: async () => { if (/FROM kv/.test(sql)) return DBKV[a[0]] ? { v: DBKV[a[0]] } : null; const tb = sql.match(/FROM (\w+)/)[1]; const cpf = String(a[0]).replace(/%/g, ''); return (TAB[tb] || []).filter(r => r.cpf === cpf).sort((x, y) => y.t - x.t)[0] || null; }, run: async () => { if (/INSERT OR REPLACE INTO kv/.test(sql)) DBKV[a[0]] = a[1]; } }) }) });
const cpfOk = c => { c = String(c || '').replace(/\D/g, ''); if (c.length !== 11 || /^(\d)\1+$/.test(c)) return false; let s = 0; for (let i = 0; i < 9; i++) s += +c[i] * (10 - i); let r = (s * 10) % 11 % 10; if (r !== +c[9]) return false; s = 0; for (let i = 0; i < 10; i++) s += +c[i] * (11 - i); r = (s * 10) % 11 % 10; return r === +c[10]; };
const ctx = { f13, so2, cpfOk, kvGet1438: async (e, k) => KV[k], kvPut1438: async (e, k, v) => { KV[k] = v; }, janela640: async (e, f) => JAN[f] || null, log: async (e, l, m) => LOG.push(m), avisaNtfy: async (e, a, b) => AV.push(a + ' ' + b) };
const F = new Function(...Object.keys(ctx), pega('async function foneAtend') + '\n' + pega('async function atfoneGrava') + '\nreturn { foneAtend, atfoneGrava };')(...Object.values(ctx));
const env = () => ({ DB: mkDB() });
const prop = () => ({ id: 15538408, bank_reference: { proposal_number: 'QUA0003579062' }, proposal: { bank: { name: 'Quali Banking' } }, customer: { cpf: '96072024653', name: 'LUCIANA', phones: [{ area_code: 31, number: '984374859' }, { area_code: 31, number: '994172242' }] } });
const reset = () => { KV = {}; DBKV = {}; TAB = {}; JAN = {}; AV = []; LOG = []; };
// caso Luciana, nada confirmado → sem telefone + aviso
reset(); let d = prop(); await F.foneAtend(env(), d); t(d.customer.phones.length === 0 && d.customer.foneAmb === 1 && AV.length === 1, 'caso Luciana sem confirmação → nenhum telefone + aviso');
d = prop(); await F.foneAtend(env(), d); t(AV.length === 1, 'aviso só 1 vez por proposta');
// gravado (atfone) → vai 1º
reset(); DBKV['atfone_96072024653'] = '5531994172242'; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '994172242' && d.customer.phones.length === 2 && !AV.length, 'telefone gravado vai em 1º');
// conversa da nuvem (f2) → vai 1º
reset(); TAB.f2 = [{ cpf: '96072024653', fone: '5531994172242', t: 5 }]; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '994172242', 'número da conversa da nuvem (f2) em 1º');
reset(); TAB.f2 = [{ cpf: '96072024653', fone: '5531994172242', t: 5 }]; TAB.aum = [{ cpf: '96072024653', fone: '5531984374859', t: 9 }]; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '984374859', 'o mais recente entre f2/aum ganha');
// janela aberta
reset(); JAN['5531994172242'] = { t: 10 }; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '994172242', 'conversa aberta no Zap em 1º');
// número do atendimento fora do cadastro → entra em 1º
reset(); TAB.clt = [{ cpf: '96072024653', fone: '5531911112222', t: 1 }]; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '911112222' && d.customer.phones[0].area_code === '31' && d.customer.phones.length === 3, 'número do atendimento fora do cadastro entra em 1º');
// 1 telefone só → igual
reset(); d = prop(); d.customer.phones = [{ area_code: 31, number: '984374859' }]; await F.foneAtend(env(), d); t(d.customer.phones.length === 1 && !AV.length, '1 telefone → como está');
// mesmo número repetido (com e sem 9) conta como 1
reset(); d = prop(); d.customer.phones = [{ area_code: 31, number: '984374859' }, { area_code: 31, number: '84374859' }]; await F.foneAtend(env(), d); t(d.customer.phones.length === 2 && !AV.length, 'mesmo número repetido = 1 telefone');
// cache: 2ª leitura sem D1
reset(); TAB.f2 = [{ cpf: '96072024653', fone: '5531994172242', t: 5 }]; d = prop(); await F.foneAtend(env(), d); TAB.f2 = []; d = prop(); await F.foneAtend(env(), d); t(d.customer.phones[0].number === '994172242', 'cache de 10 min');
// chave desliga
reset(); d = prop(); await F.foneAtend({ DB: mkDB(), FONE_ATEND: '0' }, d); t(d.customer.phones.length === 2 && d.customer.phones[0].number === '984374859', 'FONE_ATEND=0 desliga');
// gravar
reset(); t(await F.atfoneGrava(env(), '96072024653', '31994172242', 'teste') === true && DBKV['atfone_96072024653'] === '5531994172242', 'grava o telefone certo');
t(await F.atfoneGrava(env(), '123', '31994172242') === false, 'CPF inválido não grava');
t(s.includes("if (metodo === 'GET' && /^\\/proposals\\/\\d+$/.test(String(caminho)) && j) { try { await foneAtend(env, j.data || j); }"), 'ncReq2 reordena toda leitura de proposta');
t(/cmd\.match\(\/\^TELEFONE\\s\+\(\?:CERTO/.test(s), 'comando TELEFONE CERTO do agente');
console.log(ok + '·' + er); process.exit(er ? 1 : 0);
