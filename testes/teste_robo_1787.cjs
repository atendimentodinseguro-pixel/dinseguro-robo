/* 17.87: a pista da tela no erro do documento do Quali. Roda o trecho real do dinseguro-core.js */
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const a = s.indexOf('        const naTela83'), b = s.indexOf('        if (!abriu) { await voltar();', a); if (a < 0 || b < 0) throw new Error('trecho não achado');
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const N = 'QUA0001234567';
const dg = (txt, o) => new Function('document', 'painel', 'abriu', 'GM_getValue', 'num', 'antes87', s.slice(a, b) + '; return dg83;')({ body: { innerText: txt }, querySelectorAll: q => /table/.test(q) ? Array(o.linhas || 0).fill({}) : o.menu ? [{ textContent: ' Proposta ' }] : [] }, () => true, o.abriu || null, k => k === 'v1787_off' ? (o.off || 0) : 0, N, !!o.antes);
let d = dg('Painel de Controle\nNOVO\n' + N + '\nFULANA', { linhas: 50, antes: 1 }); T('ainda na lista', d.includes('antes 1 lista 50 menu 0 sep não'), d);
d = dg('Contrato: ' + N, { menu: 1 }); T('separador mudou', d.includes('antes 0 lista 0 menu 1 sep :_'), d);
d = dg('Contrato\nMaria 12\n' + N, {}); T('sem dado do cliente', d.includes('sep ↵aaaaa_##↵') && !d.includes('Maria 12\n'), d);
T('chave desliga', !dg('x', { off: 1 }).includes('pista')); T('abriu certo: nada', dg('x', { abriu: true }) === '');
T('conferência do contrato não mudou', s.includes("const contratoOk = () => new RegExp('Contrato\\\\s*\\\\n\\\\s*' + num + '\\\\b').test(document.body.innerText);"));
T('versão', /const VERSAO(_17_87)? = '17\.87';/.test(s));   /* 17.88: a 17.87 virou VERSAO_17_87 */
console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
