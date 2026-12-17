// 17.42: a aba fixa FOLLOW-UP cobre a ATENDIMENTO parada há 5 min e devolve quando ela volta. uso: node tools/teste_robo_1742.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('../dinseguro-core.js', import.meta.url), 'utf8');
const i = src.indexOf('    const cobre1742 = () => {'); const j = src.indexOf('    let batH = null, batMud = 0;', i); if (i < 0 || j < 0) { console.log('ERRO: 17.42 não achado'); process.exit(1); }
const corpo = src.slice(i, j) + '\nreturn cobre1742;';
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRO:', n, x === undefined ? '' : JSON.stringify(x)); } };
const mundo = (papel, outros, G = {}) => { const ss = new Map([['dins_papel', papel]]); const sessionStorage = { getItem: k => (ss.has(k) ? ss.get(k) : null), setItem: (k, v) => ss.set(k, String(v)), removeItem: k => ss.delete(k) }; const diarios = [];
  const st = { outros }; const abasVivas = () => Object.assign({ EU: { papel: sessionStorage.getItem('dins_papel') } }, Object.fromEntries(st.outros.map((p, n) => ['X' + n, { papel: p }])));
  const f = new Function('GM_getValue', 'sessionStorage', 'abasVivas', 'ABA', 'papelAuto', 'meuPapel', 'diario', corpo)((k, d) => (k in G ? G[k] : d), sessionStorage, abasVivas, 'EU', () => sessionStorage.getItem('dins_papel_auto') === '1', () => sessionStorage.getItem('dins_papel') || 'tudo', (a, b) => diarios.push(b));
  return { f, ss, st, diarios }; };
{ const m = mundo('followup', ['atendimento', 'vigia']); m.f(); m.f(); T('atendimento viva → não cobre', m.ss.get('dins_papel') === 'followup' && !m.ss.has('dins_morto1742')); }
{ const m = mundo('followup', ['vigia']); m.f(); T('1ª vez sem a atendimento só marca', m.ss.get('dins_papel') === 'followup' && m.ss.has('dins_morto1742'));
  m.ss.set('dins_morto1742', String(Date.now() - 4 * 60000)); m.f(); T('4 min ainda não cobre', m.ss.get('dins_papel') === 'followup');
  m.ss.set('dins_morto1742', String(Date.now() - 6 * 60000)); m.f(); T('5 min sem a atendimento → vira tudo', m.ss.get('dins_papel') === 'tudo' && m.ss.get('dins_cobre1742') === 'atendimento' && /17\.42/.test(m.diarios[0] || ''), [...m.ss]);
  m.f(); T('continua cobrindo enquanto ela não volta', m.ss.get('dins_papel') === 'tudo');
  m.st.outros = ['atendimento', 'vigia']; m.f(); T('atendimento voltou → volta a ser followup', m.ss.get('dins_papel') === 'followup' && !m.ss.has('dins_cobre1742'), [...m.ss]); }
{ const m = mundo('followup', ['tudo']); m.ss.set('dins_morto1742', String(Date.now() - 9 * 60000)); m.f(); T('aba ROBO viva → não cobre', m.ss.get('dins_papel') === 'followup'); }
{ const m = mundo('vigia', []); m.ss.set('dins_morto1742', String(Date.now() - 9 * 60000)); m.f(); T('vigia nunca cobre', m.ss.get('dins_papel') === 'vigia'); }
{ const m = mundo('followup', ['vigia'], { v1742_off: 1 }); m.ss.set('dins_morto1742', String(Date.now() - 9 * 60000)); m.f(); T('v1742_off desliga', m.ss.get('dins_papel') === 'followup'); }
{ const m = mundo('atendimento', ['vigia']); m.ss.set('dins_morto1742', String(Date.now() - 9 * 60000)); m.f(); T('atendimento cobre o followup', m.ss.get('dins_papel') === 'tudo' && m.ss.get('dins_cobre1742') === 'followup'); }
{ const m = mundo('atendimento', ['tudo', 'vigia']); m.ss.set('dins_papel', 'tudo'); m.ss.set('dins_cobre1742', 'followup'); m.ss.set('dins_orig1742', 'atendimento'); m.f(); T('17.43: outra aba também TUDO → volta a ser atendimento', m.ss.get('dins_papel') === 'atendimento' && !m.ss.has('dins_cobre1742'), [...m.ss]); }
{ const m = mundo('followup', ['tudo'], { v1743_off: 1 }); m.ss.set('dins_papel', 'tudo'); m.ss.set('dins_cobre1742', 'atendimento'); m.ss.set('dins_orig1742', 'followup'); m.f(); T('17.43 v1743_off: continua cobrindo', m.ss.get('dins_papel') === 'tudo'); }
{ const m = mundo('followup', ['vigia']); m.ss.set('dins_papel', 'tudo'); m.ss.set('dins_cobre1742', 'atendimento'); m.ss.set('dins_orig1742', 'followup'); m.f(); T('17.43: sozinha continua cobrindo', m.ss.get('dins_papel') === 'tudo'); }
T('batida chama a 17.42', src.includes('try { autoPapel(); } catch (e) {} try { cobre1742(); } catch (e) {}'));
console.log('robô 17.42:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
