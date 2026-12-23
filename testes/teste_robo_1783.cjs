/* 17.83: linha do refin que só cita a PORT em 'Contrato:' não é a proposta; e o erro diz o que a tela mostrava. Roda os trechos reais do dinseguro-core.js */
const fs = require('fs'); const s = fs.readFileSync(__dirname + '/../dinseguro-core.js', 'utf8');
const pega = (a, b) => { const i = s.indexOf(a), f = s.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return s.slice(i, f); };
let bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (!c) bad++; };
const A = 'QUA0001234566', B = 'QUA0001234567', port = { innerText: 'NOVO ' + A + ' Fulana' }, refin = { innerText: 'NOVO ' + B + ' Fulana Contrato: ' + A };
const linha = (rows, num, off) => new Function('document', 'GM_getValue', 'num', pega('        const linha = () =>', '        let tr = await') + '; return linha();')({ querySelectorAll: () => rows }, k => k === 'v1783_off' ? (off || 0) : 0, num);
T('port + refin na lista: pede a port → abre a port', linha([refin, port], A) === port);
T('port + refin na lista: pede o refin → abre o refin', linha([refin, port], B) === refin);
T('só o refin na tela e pede a port → não abre nada', linha([refin], A) === null);
T('só a port na tela → abre', linha([port], A) === port);
T('linha com o próprio nº e também em Contrato: → abre', linha([{ innerText: A + ' x Contrato: ' + A }], A) !== null);
T('v1783_off = 1 volta ao de antes', linha([refin], A, 1) === refin);
const dg = (txt, pn, abriu) => new Function('document', 'painel', 'abriu', pega('        const naTela83', '        if (!abriu) { await voltar();') + '; return dg83;')({ body: { innerText: txt } }, () => pn, abriu);
const d = dg('Painel de Controle\nContrato\n' + B + '\nStatus\nPendente', true, null);
T('erro diz o contrato que a tela mostrava', d.includes('contrato aberto') && d.includes('Contrato ' + B), d);
T('tela sem contrato aberto', /não abriu; nºs: nenhum/.test(dg('lista', false, null)));
T('abriu certo → sem texto extra', dg('x', true, true) === '');
T('o erro continua reconhecível', s.includes("— não mexi' + dg83"));
console.log(bad + ' errados'); process.exit(bad ? 1 : 0);
