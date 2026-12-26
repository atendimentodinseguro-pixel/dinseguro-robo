/* 17.95: documento do C6 — depois da recusa ("DOC. IDENTIDADE AUSENTE/ ILEGIVEL") a caixinha de DOC IDENTIFICACAO continua marcada e o robô
   só clicava em Aprova, mandando de novo a mesma foto recusada. Agora anexa o arquivo novo; os mesmos arquivos que ele já anexou não entram
   outra vez. Roda a parteB27 REAL do dinseguro-core.js numa tela de mentira. Dados falsos.
   Uso: node testes/teste_robo_1795.cjs [arquivo] */
const { JSDOM } = require('jsdom'); const fs = require('fs'); const core = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
let bad = 0, bons = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };
const i0 = core.indexOf('/* 1795-INI */'), i1 = core.indexOf('/* 17.64: se o Aprova recarregar', i0); if (i0 < 0 || i1 < 0) { console.log('trecho não achado'); process.exit(1); }
const BLOCO = core.slice(i0, i1).replace(/\s*$/, '');
const mundo = (gm0) => { const gm = Object.assign({ v1748_off: 1 }, gm0 || {}); return { gm, G: (k, d) => (k in gm ? JSON.parse(JSON.stringify(gm[k])) : d), P: (k, v) => { gm[k] = JSON.parse(JSON.stringify(v)); }, anexados: [], aprovas: 0, baixou: 0, relogio: 1e12, ses: [], falhaAnexo: 0 }; };
const roda = async (M, it, { marcada, arqs, ensaio, erroBaixa }) => {
  const dom = new JSDOM('<table><tr id=ln><td><input type=checkbox id=cx disabled ' + (marcada ? 'checked' : '') + '> DOC IDENTIFICACAO <img src="/x/anexar.png" id=clipe></td></tr></table>'); const d = dom.window.document;
  Object.defineProperty(dom.window.HTMLElement.prototype, 'innerText', { get() { return this.textContent; } });
  const up = { body: { innerText: 'Upload Adicionar' }, querySelector: s => (s === 'input[type=file]' ? {} : null), querySelectorAll: () => [] }; let aberta = 0; M.anexouAgora = null;
  const amb = { GM_getValue: M.G, GM_setValue: M.P, sessionStorage: { setItem: (k, v) => M.ses.push([k, v]), removeItem: () => {}, getItem: () => null }, semAviso27: () => {}, W: { __av27: [] }, MouseEvent: dom.window.MouseEvent,
    docs27: () => (aberta ? [d, up] : [d]), txt27: e => String((e && e.textContent) || ''), descreve27: () => 'tela', diario: () => {}, Event: dom.window.Event, DataTransfer: function () {},
    botao27: (x, re) => (re.test('Aprova') && x === d ? { ap: 1 } : re.test('Anexar') && x === up ? { an: 1 } : null), clica27: b => { if (b && b.an) { if (!M.falhaAnexo) { M.anexados.push(M.pend.slice()); up.body.innerText = 'Upload Anexado'; } } else if (b && b.id === 'clipe') aberta = 1; return true; }, clicaAp65: () => { M.aprovas++; },
    esp27: async () => {}, ate27: async f => f() || null, poeArqs1792: async o => { M.pend = o.arqs.map(a => a.name); return {}; }, baixa27: async (o, i) => { M.baixou++; return erroBaixa ? { erro: 'HTTP 404' } : arqs[i]; }, Date: { now: () => (M.relogio += 1000) } };
  const f = new Function(...Object.keys(amb), BLOCO + '; return parteB27;')(...Object.values(amb)); return f(it, ensaio ? { ensaio: 1 } : {}, d, 'DOCUMENTOS PENDENTES', it.num); };
const arq = (nome, txt) => ({ name: nome, arrayBuffer: async () => new TextEncoder().encode(txt).buffer });
const RUIM = [arq('documento-1.jpg', 'foto velha')], BOA = [arq('documento-1.jpg', 'frente boa'), arq('documento-2.jpg', 'verso bom')], it = { id: 'o1', num: '980000001', n: 2 };
(async () => {
  { const M = mundo(); const r = await roda(M, it, { marcada: 1, arqs: BOA }); T('caixinha marcada pela foto recusada → ANEXA os arquivos do cliente e aprova', r.r === 'ok' && !r.ja && M.anexados.length === 1 && M.anexados[0].length === 2 && M.aprovas === 1, { r, a: M.anexados, ap: M.aprovas });
    T('baixa cada arquivo uma vez só', M.baixou === 2, M.baixou);
    const r2 = await roda(M, { ...it, id: 'o2' }, { marcada: 1, arqs: BOA }); T('mesma proposta, MESMOS arquivos já anexados → não anexa outra vez, só Aprova', r2.r === 'ok' && r2.ja === 1 && M.anexados.length === 1 && M.aprovas === 2, { r2, a: M.anexados });
    const r3 = await roda(M, { ...it, id: 'o3', n: 1 }, { marcada: 1, arqs: [arq('documento-1.jpg', 'foto nova do cliente')] }); T('foto nova do cliente (mesmo nome de arquivo, conteúdo diferente) → anexa', r3.r === 'ok' && !r3.ja && M.anexados.length === 2, { r3, a: M.anexados });
    const r4 = await roda(M, { ...it, num: '980000002' }, { marcada: 1, arqs: BOA }); T('outra proposta com os mesmos arquivos → anexa nela também', !r4.ja && M.anexados.length === 3, M.anexados); }
  { const M = mundo(); for (let k = 0; k < 12; k++) await roda(M, it, { marcada: k > 0, arqs: BOA }); T('caso de 21/12: 12 ordens seguidas do mesmo documento → 1 anexo só', M.anexados.length === 1 && M.aprovas === 12, { a: M.anexados.length, ap: M.aprovas }); }
  { const M = mundo(); const r = await roda(M, it, { marcada: 0, arqs: BOA }); T('caixinha desmarcada → anexa e aprova, como antes', r.r === 'ok' && M.anexados.length === 1 && M.aprovas === 1, r); }
  { const M = mundo(); const r = await roda(M, it, { marcada: 1, erroBaixa: 1 }); T('caixinha marcada e arquivo não baixou → erro, sem Aprova (18.00)', r.r === 'erro' && M.anexados.length === 0 && M.aprovas === 0, r); }
  { const M = mundo(); const r = await roda(M, it, { marcada: 0, erroBaixa: 1 }); T('caixinha desmarcada e arquivo não baixou → erro, sem Aprova', r.r === 'erro' && /baixar/.test(r.d) && M.aprovas === 0, r); }
  { const M = mundo(); M.falhaAnexo = 1; const a = await roda(M, it, { marcada: 1, arqs: BOA }), b = await roda(M, it, { marcada: 1, arqs: BOA }), c = await roda(M, it, { marcada: 1, arqs: BOA }); T('anexo sem confirmação do C6: erro 2 vezes, depois não insiste (só Aprova)', a.r === 'erro' && b.r === 'erro' && c.ja === 1 && M.aprovas === 1, { a, b, c }); }
  { const M = mundo({ v1795_off: 1 }); const r = await roda(M, it, { marcada: 1, arqs: BOA }); T('GM v1795_off = 1 → volta ao de antes (só Aprova, sem baixar nem gravar)', r.ja === 1 && M.baixou === 0 && !('c6doc_anex1795' in M.gm), r); }
  { const M = mundo(); const r = await roda(M, it, { marcada: 1, arqs: BOA, ensaio: 1 }); T('ensaio não anexa, não aprova e não baixa', r.r === 'ensaio' && M.anexados.length === 0 && M.aprovas === 0 && M.baixou === 0, r); }
  { const M = mundo({ c6doc_anex1795: { '970000000': { imp: 'x', ok: 1, n: 1, t: 1 } } }); await roda(M, it, { marcada: 1, arqs: BOA }); T('registro velho (mais de 60 dias) sai', !M.gm.c6doc_anex1795['970000000'] && !!M.gm.c6doc_anex1795[it.num], M.gm); }
  { const M = mundo(); await roda(M, it, { marcada: 1, arqs: BOA }); await roda(M, it, { marcada: 1, arqs: BOA }); const so = M.ses.filter(x => x[0] === 'dins_c6aprova64').map(x => JSON.parse(x[1]).so || 0); T('a marca da recarga diz se anexou (0) ou só aprovou (1)', so.join() === '0,1', so); }
  T('o recado depois da recarga separa "anexado" de "só cliquei em Aprova"', /d: \(mk64\.so \? 'o documento já estava anexado/.test(core));
  console.log('\n17.95: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
})();
