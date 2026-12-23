/* 17.86: a tela do Quali não abriu o contrato pedido → recarrega a aba. Roda o trecho real do dinseguro-core.js */
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const a = s.indexOf('      const presa86 = '), b = s.indexOf("\n    } catch (e) { try { console.warn('[Dinseguro] Quali documento erro:'", a); if (a < 0 || b < 0) throw new Error('trecho não achado');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const roda = (res, tent, off) => { const o = { passos: [], fila: [{ id: 'x', tent }] }; new Function('res', 'it', 'fim', 'GM_getValue', 'GM_setValue', 'location', 'console', s.slice(a, b))(res, { id: 'x', tent }, () => o.passos.push('fim'), k => k === 'doc_fila' ? o.fila : k === 'v1786_off' ? (off || 0) : 0, () => o.passos.push('grava'), { reload: () => o.passos.push('reload') }, { log() {} }); return o; };
const P = { r: 'erro', d: 'a tela aberta não é a do contrato', telaPresa: 1 };
let o = roda(P, 0); T('1ª falha: guarda a tentativa e só depois recarrega', o.passos.join() === 'grava,reload' && o.fila[0].tent === 1, o);
o = roda(P, 1); T('2ª falha: devolve o erro e só depois recarrega', o.passos.join() === 'fim,reload', o);
o = roda(P, 0, 1); T('chave desligada: não recarrega', o.passos.join() === 'grava', o);
o = roda({ r: 'ok' }, 0); T('deu certo: não recarrega', o.passos.join() === 'fim', o);
o = roda({ r: 'erro', d: 'outro' }, 1); T('outro erro: não recarrega', o.passos.join() === 'fim', o);
o = roda({ r: 'erro', semLinha: 1 }, 0); T('17.76 continua', o.passos.join() === 'grava,reload', o);
T('o erro da tela leva a marca', s.includes("— não mexi' + dg83, telaPresa: 1 }"));
console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
