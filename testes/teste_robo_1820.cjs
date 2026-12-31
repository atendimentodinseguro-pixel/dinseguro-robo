/* 18.20: o aviso de encerramento da faxina do Zap respeita o RETORNO COMBINADO (falha 6374, 31/12/2026). Roda a faxina48 REAL do dinseguro-core.js com um Zap de mentira. Dados falsos. Uso: node testes/teste_robo_1820.cjs [arquivo] */
const fs = require('fs'), core = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f); };
const src = corta('    const ET48 = {', '    try { WZ.dinsZrFaxina ='); let bons = 0, bad = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); c ? bons++ : bad++; };
const H = 3600000, AG = new Date(2026, 11, 31, 8, 51).getTime(); class D extends Date { constructor(...a) { a.length ? super(...a) : super(AG); } static now() { return AG; } }
const iso = t => new Date(t).toISOString(), CLI = AG - 18 * H, NOS = AG - 14 * H, A5 = 'aba62f5d-8fea-44f5-830a-131a49665d5b', FONE = '5511900000001';
const NOTA = x => ({ autor: 'comentario', createdAt: iso(NOS + 3000), mensagem: { mensagem: '🧑‍💻 AGENTE NUVEM 18:34 (sessão x) — FEITO.\n' + x } }), RET = NOTA('NÃO fechar.\nRETORNO COMBINADO: 31/12 às 10h — retomar a troca');
const roda = async o => { const posts = [], lidas = [], G = Object.assign({}, o.gm); const v = Object.assign({ _id: 'c1', chatId: FONE, pushName: 'Fulana Teste', departamento_responsavel_atendimento: A5, etiquetas: [], stageId: '', last_created_conversa_whatsapp_oficial: iso(CLI), lastMessage: { autor: 'atendente', createdAt: iso(NOS), content: o.tx || 'Quando puder a gente retoma. Ficou alguma dúvida?' } }, o.v);
  const pede56 = async () => ({ j: { conversas: [v] } }), zrReq = async (me, u, b) => { if (me === 'GET') { lidas.push(u); return o.falha ? { http: 500 } : { http: 200, j: { messages: o.ms || [] } }; } posts.push([u, b]); return { http: 200, j: {} }; };
  const faxina = new Function('GM_getValue', 'GM_setValue', 'pede56', 'zrReq', 'location', 'Date', 'diario', 'nm1520', 'window', src + '; return faxina48;')((k, d) => (k in G ? G[k] : d), (k, x) => { G[k] = x; }, pede56, zrReq, { hostname: 'app.zapresponder.com.br' }, D, () => {}, () => false, {});
  const rel = await faxina(1); const msg = posts.filter(p => /whatsapp\/message/.test(p[0])).map(p => p[1].message); return { msg, fechou: posts.some(p => /encerrar/.test(p[0])), enc: !!(G.zr_enc1348 || {}).c1, lidas: lidas.length, rel }; };
(async () => { let r;
  r = await roda({ ms: [] }); T('sem nota: o aviso sai como antes', r.msg.length === 1 && /vou encerrar o seu atendimento/.test(r.msg[0]), r);
  r = await roda({ ms: [RET] }); T('RETORNO COMBINADO na nota: não sai, não fecha e não relê a cada volta', !r.msg.length && !r.fechou && r.enc && r.lidas === 1, r);
  r = await roda({ ms: [RET], tx: 'Simulação pronta! Quer que eu faça?' }); T('pergunta da simulação também respeita o retorno', !r.msg.length, r);
  r = await roda({ ms: [NOTA('NÃO fechar.')] }); T('nota sem retorno: sai como antes', r.msg.length === 1, r);
  r = await roda({ ms: [NOTA('O RETORNO COMBINADO das 10h está cancelado.')] }); T('retorno só citado no meio da frase: sai', r.msg.length === 1, r);
  r = await roda({ ms: [Object.assign({}, RET, { createdAt: iso(CLI - H) })] }); T('nota de antes da última fala do cliente: sai', r.msg.length === 1, r);
  r = await roda({ ms: [RET, Object.assign(NOTA('Caso resolvido.'), { createdAt: iso(NOS + 9000) })] }); T('vale a nota mais nova', r.msg.length === 1, r);
  r = await roda({ falha: 1 }); T('não leu as notas: não manda e tenta na próxima', !r.msg.length && !r.enc, r);
  r = await roda({ ms: [RET], gm: { v1820_off: 1 } }); T('v1820_off = 1: como antes', r.msg.length === 1 && !r.lidas, r);
  r = await roda({ ms: [RET], v: { last_created_conversa_whatsapp_oficial: iso(AG - 25 * H) } }); T('janela vencida: fecha como antes', r.fechou && !r.msg.length, r);
  console.log('teste_robo_1820: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0); })();
