import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
const bloco = s.slice(s.indexOf('/* B568'), s.indexOf('async function f2VideoVigia(env) {'));
let ok = 0, n = 0; const t = (c, m) => { n++; if (c) ok++; else console.log('FALHOU', m); };
// dublês
const KV = {}; let enviados = [], ordens = [], logs = [], conv = null, msgs = [];
const env = { DB: { prepare: sql => ({ first: async () => (/wa_ord/.test(sql) && KV.wa_ord ? { v: KV.wa_ord } : null), bind: (...a) => ({ run: async () => { KV[a[0]] = a[1]; } }) }) } };
const ncReq2 = async () => ({ data: { customer: { name: 'FULANA DE TAL', phones: [{ area_code: 31, number: '987654321' }] }, bank_reference: { proposal_number: 'QUA1' } } });
const f13 = x => x; const naoMexe = async () => false; const nmPrimeiro = n => n.split(' ')[0].charAt(0) + n.split(' ')[0].slice(1).toLowerCase();
const nvConv = async () => conv; const zrGet = async () => ({ http: 200, j: { messages: msgs } }); const zrDep = () => 'dep'; const zrEnvia = async (e, sid, f, tx) => { enviados.push(tx); return { ok: true }; };
const bmOrdem = async (e, o) => { ordens.push(o); return true; }; const log = async (e, c, m) => logs.push(m);
const waGrava976 = async (e, W) => { KV.wa_ord = JSON.stringify(W); return 1; };   /* B976: quem grava a fila */
const F = new Function('waGrava976', 'env', 'ncReq2', 'f13', 'naoMexe', 'nmPrimeiro', 'nvConv', 'zrGet', 'zrDep', 'zrEnvia', 'bmOrdem', 'log', bloco + '; return { vidBs, vidQa, vidWa };')(waGrava976, env, ncReq2, f13, naoMexe, nmPrimeiro, nvConv, zrGet, zrDep, zrEnvia, bmOrdem, log);
const kvm = {}; const kq = async k => kvm[k] || ''; const kp = async (k, v) => { kvm[k] = String(v); }; const ag = Date.now();
// 1) lista de candidatos
const P = (b, st) => ({ proposal: { bank: { name: b } }, bank_reference: { bank_status: st } });
t(F.vidQa({}, P('Quali Banking', 'AGUARDA PAGAMENTO')), 'Quali AGUARDA PAGAMENTO entra');
t(!F.vidQa({}, P('Banco C6', 'AGUARDA PAG')), 'C6 AGUARDA PAG fica fora');
t(!F.vidQa({ VID_AGPAG: '0' }, P('Quali Banking', 'AGUARDA PAGAMENTO')), 'VID_AGPAG=0 desliga');
// 3) vidWa não duplica
await F.vidWa(env, 'VIDWA_x', '5531', 'A', 'oi', ag); await F.vidWa(env, 'VIDWA_x', '5531', 'A', 'oi', ag);
t(JSON.parse(KV.wa_ord).filter(x => x.h === 'VIDWA_x').length === 1, 'fila sem duplicar');
// 4) hunks presentes
t(s.includes("vidWa(env, 'VIDWA_' + link.split('/').pop()") && s.includes("String(env.VID_WA || '1') !== '0'"), 'janela fechada do link usa WhatsApp Web');
t(!s.includes('vidAviso') && !s.includes('VID_AVISO'), 'sem aviso de ligação');
t(s.includes('+env.VID_LOTE || 10') && s.includes('+env.VID_CAND_MIN || 10'), 'lote e renovação');
console.log(ok + '/' + n);
