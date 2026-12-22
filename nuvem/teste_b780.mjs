// Teste do B780 (link do C6 nas observações), B778 (mensagem nossa encaminhada na régua) e B779 (TROCA "já está andando" responde ao agente). uso: TZ=UTC node --no-warnings nuvem/teste_b780.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
const linha = ini => { const i = src.indexOf(ini); if (i < 0) throw new Error('não achei ' + ini); return src.slice(i, src.indexOf('\n', i)); };
const corpo = (ini, fim) => { const i = src.indexOf(ini); return src.slice(i, src.indexOf(fim, i)); };

// B780: roda o refinApiPasso de verdade, com o New Corban de mentira
const LK = 'https://web.c6consig.com.br/aBxqo34AbSn9KBmn';
const fnRef = linha('function linkObs780(') + '\n' + corpo('async function refinApiPasso(', '\n  const fA = await fcFicha(') + '\n}';
const roda = async (env, { campo = '', obs = [], min = 5, status = 'ANDAMENTO' }) => {
  const saiu = []; const deps = { refinEhFacta: () => false, refinFactaConfere: async () => {}, log: async () => {}, refinOk: async (e, b) => { saiu.push(b); },
    ncReq2: async (e, m, u) => /operations/.test(u) ? { data: { status: 'completed', proposal_id: 1, bank_external_id: '900', result: {} } } : /observations/.test(u) ? { data: obs } : { data: { bank_reference: { formalization_link: campo, bank_status: status } } } };
  const f = new Function(...Object.keys(deps), fnRef + '\n; return refinApiPasso;')(...Object.values(deps));
  await f(Object.assign({ DB: {} }, env), { cpf: '52998224725', estado: 'api_dig', opId: 1, tDig: Date.now() - min * 60000, fone: '5511900000000' }); return saiu; };
const O = [{ source: 'API', text: 'ANALISE DOCUMENTAL' }, { source: 'API', text: LK }];
let s = await roda({}, { obs: O }); T('campo vazio, link na observação → sai o link', s.length === 1 && s[0].ok === 1 && s[0].link === LK);
s = await roda({}, { obs: O, min: 50 }); T('depois de 40 min com link na observação → link, sem erro', s.length === 1 && s[0].ok === 1);
s = await roda({}, { obs: [] }); T('sem link e 5 min → espera', s.length === 0);
s = await roda({}, { obs: [], min: 50 }); T('sem link e 50 min → erro, como antes', s.length === 1 && s[0].ok === 0);
s = await roda({}, { obs: O, campo: 'https://web.c6consig.com.br/OUTRO' }); T('campo preenchido vale primeiro', s[0].link.endsWith('/OUTRO'));
s = await roda({}, { obs: O, status: 'REPROVADA' }); T('reprovada → recusa, não manda link', s.length === 1 && s[0].ok === 0 && /recusado/.test(s[0].erro));
s = await roda({}, { obs: [{ source: 'manual', text: LK }, { source: 'API', text: 'https://outro.com/x' }] }); T('link digitado à mão ou de outro site não vale', s.length === 0);
s = await roda({ B780: '0' }, { obs: O }); T('B780 = 0 → antigo', s.length === 0);

// B778
const nossa778 = new Function(linha('const RPT_MARCA = ') + '\n' + linha('function nossa778(') + '\n; return nossa778;')();
const d0 = 'Fulano, sua proposta está andando ✅ Agora tem um passo importante, e eu preciso de você nele. Se você aceitar a oferta deles, a nossa proposta é cancelada. Posso contar com você? Responde *COMBINADO* que eu sigo acompanhando tudo por aqui.';
T('mensagem do Dia 0 encaminhada → é nossa', nossa778(d0));
T('desistência de verdade → não é nossa', !nossa778('Quero cancelar, desisti da proposta'));
T('oferta do banco comprida → não é nossa', !nossa778('O banco me ligou e ofereceu uma proposta melhor, disse que baixou os juros e que reduz a minha parcela, e agora eu não sei o que faço, o que vocês acham disso tudo?'));
T('"combinado" do cliente → não é nossa', !nossa778('Combinado'));
const iR = src.indexOf('nossa778(t)) {'); T('a régua confere antes da desistência e segue (continue)', iR > 0 && iR < src.indexOf('/oferec|proposta|desist|cancel|', iR) && /continue; \}/.test(src.slice(iR, iR + 420)));

// B779: roda a linha do pedido TROCA de verdade
const tr = linha("  if (String(env.TROCA_API || '1') !== '0' && ((mm = cmd.match(");
const pede = async (env, cmd, res) => { let dev = null; const f = new Function('env', 'cmd', 'troca644', 'nao', 'P', 'fone', 'return (async () => { let mm;\n' + tr + '\n return "seguiu"; })()'); const r = await f(env, cmd, async () => res, async m => { dev = m; return 0; }, {}, '5511900000000'); return { r, dev }; };
let t = await pede({}, 'TROCA 588589366', { ok: true, ja: 1, motivo: 'já está andando na nuvem (enviado)' }); T('já andando → devolve o motivo ao agente', t.r === 0 && /já está andando/.test(t.dev) && /CANCELADA/.test(t.dev));
t = await pede({}, 'TROCA 588589366', { ok: true }); T('troca nova → segue sem devolver', t.r === 1 && t.dev === null);
t = await pede({ B779: '0' }, 'TROCA 588589366', { ok: true, ja: 1, motivo: 'x' }); T('B779 = 0 → antigo', t.r === 1 && t.dev === null);
console.log(`B780/B778/B779: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
