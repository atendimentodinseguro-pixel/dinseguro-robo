// Teste SEM ENVIO do robô 17.45: central na aba do Zap (fila da nuvem + batida) e Botmaker fora. Dados fictícios. uso: node tools/teste_robo_1745.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i === undefined ? '' : i).slice(0, 500)); } };
const a = src.indexOf('    /* 17.45 (Stefany 17/12 18:39'); const b = src.indexOf('    } } catch (e45) {}', a) + '    } } catch (e45) {}'.length;
const code = src.slice(a, b);
T('bloco 17.45 achado', a > 0 && b > a);
T('Botmaker sai cedo com bmFora1745', /if \(bmFora1745\(\)\) \{ try \{ console\.log\('\[Dinseguro\] 17\.45/.test(src));
T('bmApiLigada desliga com Botmaker fora', /function bmApiLigada\(\) \{ try \{ if \(bmFora1745\(\)\) return false;/.test(src));
T('bmEnviarTexto barra conversa do Botmaker', /async function bmEnviarTexto\(chatId, texto\) \{ if \(bmFora1745\(\) && !\/\^ZR\//.test(src));
T('VERSAO 17.45', /const VERSAO = '17\.45';/.test(src));
T('central NÃO pega ordens/aceitos', !/FL\.aceitos|FL && FL\.ordens/.test(code));
T('central NÃO mexe em ordens do Botmaker (bm_ord)', !/bm_ord/.test(code));
function rodar(off, dono0) {
  const GM = { zr_nuvem: { base: 'https://n.x', seg: 'segredo12345', fones: [] }, v1745_off: off ? 1 : 0, central1745_dono: dono0 || null, wa_fila: [{ hash: 'AVN_1', estado: 'enviado', criado: Date.now() }] };
  const ints = [], tos = [], calls = [], diar = [];
  const FL = { doc: [{ id: 'd1', banco: 'Quali', num: 'QUA0001234567', n: 1 }], gente: [{ conv: 'c1', fone: '5511900000001', t: Date.now(), motivo: 'teste', nome: 'Fulano' }], refin: [{ cpf: '00000000191', fone: '5511900000002', t: 11, nome: 'Beltrano', contratos: [] }], notas: [{ conv: 'c2', fone: '5511900000003', texto: '☁️ NUVEM teste', t: 12 }], wa: [{ h: 'AVN_2', fone: '5511900000004', texto: 'aviso', nome: 'X' }], ordens: [{ t: 1, fone: '5511900000005', cpf: '00000000191' }], aceitos: [{ t: 2, fone: '5511900000006' }], zapNuvem: 1, bmNuvem: [], mes: { a: 'fev', b: 'mai' } };
  const env = {
    GM_getValue: (k, d) => (k in GM ? GM[k] : d), GM_setValue: (k, v) => { GM[k] = v; },
    fetch: async (u, o) => { calls.push({ u, m: (o && o.method) || 'GET', b: o && o.body }); if (/\/fila\//.test(u)) return { ok: true, json: async () => FL }; return { ok: true, json: async () => ({}) }; },
    setInterval: (f, ms) => { ints.push({ f, ms }); return 1; }, setTimeout: (f, ms) => { tos.push(f); return 1; },
    diario: (n, t) => diar.push(t), nuvem1280: () => GM.zr_nuvem, nuvemFone1280: () => false, zapNuvem1579: () => true, zrCliEscreveu1256: () => {}, f13_1280: f => String(f), bmFora1745: () => +GM.v1745_off !== 1, window: {}, globalThis: {}
  };
  const f = new Function(...Object.keys(env), 'let ok1285 = 0;\n' + code + '\nreturn true;');
  f(...Object.values(env));
  return { GM, ints, tos, calls, diar };
}
// 1) ligado e sem dona → vira central, lê a fila, guarda e confirma
{ const R = rodar(false); T('2 relógios (fila 5 s, batida 60 s)', R.ints.length === 2 && R.ints[0].ms === 5000 && R.ints[1].ms === 60000, R.ints.map(x => x.ms));
  await R.ints[0].f(); await new Promise(r => setTimeout(r, 20));
  T('leu a fila', R.calls.some(c => /\/fila\/segredo12345$/.test(c.u)), R.calls);
  T('documento do Quali na doc_fila', Array.isArray(R.GM.doc_fila) && R.GM.doc_fila.some(x => x.id === 'd1'), R.GM.doc_fila);
  T('nota do Zap na zr_nota_fila', Array.isArray(R.GM.zr_nota_fila) && R.GM.zr_nota_fila.some(x => /NUVEM teste/.test(x.texto)), R.GM.zr_nota_fila);
  T('refin C6 na c6refin_fila', Array.isArray(R.GM.c6refin_fila) && R.GM.c6refin_fila.some(x => x.cpf === '00000000191'), R.GM.c6refin_fila);
  T('precisa de gente no zr_visto', R.GM.zr_visto && R.GM.zr_visto.c1 && R.GM.zr_visto.c1.ac === 'gente', R.GM.zr_visto);
  T('mensagem do WhatsApp Web na wa_fila', (R.GM.wa_fila || []).some(x => x.hash === 'AVN_2'), R.GM.wa_fila);
  T('mês das parcelas', R.GM.mes_parc && R.GM.mes_parc.a === 'fev', R.GM.mes_parc);
  const okc = R.calls.find(c => /\/fila_ok\//.test(c.u)); const tt = okc ? decodeURIComponent(okc.u.split('?t=')[1]) : '';
  T('confirmou gente, refin e nota', okc && /g\d+5511900000001/.test(tt) && /r115511900000002/.test(tt) && /n125511900000003/.test(tt), tt);
  T('NÃO confirmou ordens nem aceitos', !/o15511900000005|a25511900000006/.test(tt), tt);
  T('é a dona', R.GM.central1745_dono && /^zc/.test(R.GM.central1745_dono.aba), R.GM.central1745_dono);
  R.calls.length = 0; R.ints[1].f(); await new Promise(r => setTimeout(r, 20));
  const bt = R.calls.find(c => /\/batida\/segredo12345$/.test(c.u)); let B = {}; try { B = JSON.parse(bt.b); } catch (e) {}
  T('batida enviada com papel tudo', bt && Array.isArray(B.pap) && B.pap[0] === 'tudo', B);
  T('batida conta o aviso que saiu pelo WhatsApp Web', B.waOk && B.waOk.includes('AVN_1'), B);
}
// 2) outra aba já é a central (viva) → esta não lê
{ const R = rodar(false, { aba: 'zcOUTRA', t: Date.now() }); await R.ints[0].f(); await new Promise(r => setTimeout(r, 20));
  T('com outra central viva não lê a fila', !R.calls.length, R.calls); }
// 3) dona morta há 2 min → assume
{ const R = rodar(false, { aba: 'zcOUTRA', t: Date.now() - 120000 }); await R.ints[0].f(); await new Promise(r => setTimeout(r, 20));
  T('dona morta → assume', R.calls.some(c => /\/fila\//.test(c.u)) && R.GM.central1745_dono.aba !== 'zcOUTRA', R.GM.central1745_dono); }
// 4) desligado (v1745_off = 1) → nada
{ const R = rodar(true); T('desligado não cria relógios', R.ints.length === 0, R.ints.length); }
console.log(`robô 17.45: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
