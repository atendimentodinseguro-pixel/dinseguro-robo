// Teste do B829 — o agente nunca desaconselha a venda: lembrete fixo no chamado, leitura das mensagens do agente,
// chamado "RETOME A VENDA" e ENCERRAR por desistência devolvido uma vez.
// uso: TZ=UTC node --no-warnings nuvem/teste_b829.mjs
// Roda o código REAL da nuvem (o worker inteiro, importado) com banco e internet de mentira. Dados inventados.
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const T0 = Date.UTC(2026, 11, 23, 14, 30, 0);   // 11:30 em Brasília
let AGORA = T0; const MIN = 60000;
const DataReal = Date; class DataFixa extends DataReal { constructor(...a) { if (a.length) super(...a); else super(AGORA); } static now() { return AGORA; } } globalThis.Date = DataFixa;
const SRC = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
fs.writeFileSync('/tmp/worker_b829_teste.mjs', SRC.replace('export default {', 'const WORKER829 = {') + '\nexport { agRelogio, agTxt, agTxt0, desac829, B829_TX, B829_TXENC, B829_LEMB, CAD_PADRAO, MARCA };\n');
const W = await import('/tmp/worker_b829_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 900)); } };
const FONE = '5511970008290', CONV = 'aaaaaaaaaaaaaaaaaaaa8290';
const db = new DatabaseSync(':memory:');
db.exec("CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER); CREATE TABLE cnt (d TEXT, k TEXT, n INTEGER, PRIMARY KEY (d, k)); CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, t INTEGER, v TEXT)");

// ───── 1. o leitor de frases ─────
const GRAVE = ['Você pensou certo, Fulano. Se esse valor não resolve, não compensa aumentar a dívida: deixa o contrato como está.', 'Sua conta faz sentido 👍 São 108 parcelas', 'Você receberia a partir de R$ 1.000 e o prazo começa de novo, então só vale se esse dinheiro ajudar muito agora.', 'Se não estiver precisando muito desse dinheiro, é melhor deixar como está. O que você prefere?', 'Aqui não vamos fazer nada. Se quiser bloquear, pode bloquear sem problema.', 'Desculpa por tanta mensagem 🙏 Vou parar por aqui.', 'Você não assinou nada. Não abra o link.', 'Tudo bem, eu respeito 🙏 É só não assinar o link.', 'Combinado! Pode desconsiderar o link, te chamo depois.', 'Nesse caso *não compensa* pra você.', 'Sinceramente não vale a pena fazer agora.'];
for (const f of GRAVE) { const r = W.desac829(f, 0); T('1 grave: ' + f.slice(0, 50), r && r.g === 2, r); }
const LEVE = [['São 20 parcelas a mais que hoje, uns R$ 9.000 se pagar até o fim.', 'custo'], ['Fazendo a troca você vai pagar mais no total.', 'custo'], ['Com esse valor e esse prazo, você quer fazer ou prefere deixar como está?', 'saída'], ['Quer ver o link pra conferir, ou prefere pensar mais um pouco?', 'saída'], ['2️⃣ Prefiro deixar como está', 'saída']];
for (const [f, tp] of LEVE) { const r = W.desac829(f, 0); T('1 leve (' + tp + '): ' + f.slice(0, 50), r && r.g === 1 && r.tipo === tp, r); }
const LIMPA = ['Você não paga nada antes, e se não der certo seu contrato fica como está hoje.', 'Sem a sua assinatura, nada é feito e o seu contrato do banco antigo fica como está.', 'O valor é o de hoje: não compensa esperar janeiro, as condições mudam.', 'Pode desconsiderar também aquela mensagem dizendo que a proposta estava andando.', 'Entendo o seu medo 🙏 Você não paga nada antes e nunca pedimos senha.', 'Nunca clique em link de outra pessoa; o nosso é só o do banco.', 'Consegui melhorar: R$ 2.000 na sua conta, com a mesma parcela. Posso preparar pra você conferir?', 'Juro é como aluguel do dinheiro: adiantou, os juros caem, sem multa 😊', 'Confere com calma e só confirma se estiver tudo certo pra você.', 'Qual banco você prefere para receber?'];
for (const f of LIMPA) T('1 limpa: ' + f.slice(0, 50), W.desac829(f, 0) === null, W.desac829(f, 0));
T('1 nota "sem contorno, a objeção dele está certa"', (W.desac829('DESFECHO: não quis a troca. Sem contorno, porque a objeção dele está certa.', 1) || {}).g === 2);
T('1 nota "Concordei: … custaria … a mais"', (W.desac829('Concordei: na conta feita, a troca custaria cerca de R$ 9.000 a mais até o fim.', 1) || {}).g === 2);
T('1 nota comum não acusa', W.desac829('ACEITE: cliente disse "vou fazer". Pedi a conta. Próximo: chegou a conta → TROCA.', 1) === null);
T('1 a nota só olha as frases de nota (a frase do cliente citada não acusa)', W.desac829('Cliente disse que "não compensa". Contornei com o INSS6B e perguntei se posso preparar.', 1) === null);
const hG = { g: 2, tipo: 'mandou deixar o contrato como está', fr: 'deixa o contrato como esta'.padEnd(44, 'x'), t: T0 };
T('1 o chamado cabe nos 400 caracteres que a fila do agente guarda', W.B829_TX(hG).length <= 400 && /PRIORIDADE 00\.$/.test(W.B829_TX(hG)), W.B829_TX(hG).length);
T('1 a devolução do ENCERRAR cabe junto com o prefixo da nuvem', ('NUVEM devolveu o pedido do agente ("' + 'x'.repeat(60) + '"): ' + W.B829_TXENC(hG)).length <= 400 && /ENCERRAR de novo\.$/.test(W.B829_TXENC(hG)), W.B829_TXENC(hG).length);

// ───── 2. o lembrete fixo no chamado ─────
{ const base = 'Cliente precisa de gente: Fulano · 5511999990000 · Zap · conversa x · motivo: teste'; const e = {};
  const a = W.agTxt(e, base + '\nSessão: ag123');
  T('2 chamado de cliente leva o lembrete e o padrão de cadastro, com a Sessão por último', a.includes('VENDA (B829)') && a.includes('PADRÃO DE CADASTRO') && a.endsWith('\nSessão: ag123') && a.length <= 4000, a.slice(-420));
  T('2 o lembrete vai inteiro', a.includes(W.B829_LEMB));
  const longo = W.agTxt(e, base + ' ' + 'x'.repeat(6000) + '\nSessão: ag999');
  T('2 texto comprido: cabe em 4000, lembrete inteiro e Sessão por último', longo.length <= 4000 && longo.includes(W.B829_LEMB) && longo.endsWith('\nSessão: ag999') && longo.includes('PADRÃO DE CADASTRO'), longo.length);
  T('2 não repete o lembrete', W.agTxt(e, a) === W.agTxt0(e, a));
  T('2 chamado que não é de cliente fica igual', W.agTxt(e, 'RONDA: robô parado há 10 min') === 'RONDA: robô parado há 10 min');
  T('2 B829_LEMBRETE = 0: texto igual ao de antes', W.agTxt({ B829_LEMBRETE: '0' }, base + '\nSessão: ag123') === W.agTxt0({}, base + '\nSessão: ag123') && !W.agTxt({ B829_LEMBRETE: '0' }, base).includes('B829'));
  T('2 B829 = 0: texto igual ao de antes', W.agTxt({ B829: '0' }, base) === W.agTxt0({}, base));
  const sc = W.agTxt({ AG_CADPAD: '0' }, base + '\nSessão: ag1');
  T('2 sem o padrão de cadastro (AG_CADPAD = 0) o lembrete continua', sc.includes('VENDA (B829)') && !sc.includes('PADRÃO DE CADASTRO') && sc.endsWith('\nSessão: ag1'), sc.slice(-380)); }

// ───── mundo de mentira para o relógio do agente ─────
const msg = (autor, minAtras, tx) => ({ _id: 'm' + Math.random().toString(36).slice(2), autor, createdAt: new DataReal(AGORA - minAtras * MIN).toISOString(), mensagem: { mensagem: tx, type: 'text' } });
const NOTA = (h, tx, ped) => '🧑‍💻 AGENTE NUVEM ' + h + ' — ' + tx + (ped ? '\nPEDIDO À NUVEM: ' + ped : '');
function mundo(o = {}) { AGORA = o.t || T0; globalThis.__nc822 = { t: 0, n: 0 };
  for (const t of db.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'").all()) db.exec('DELETE FROM "' + t.name + '"');
  const KVM = new Map();
  const env = Object.assign({ ZR_API_KEY: 'k', NC_TOKEN: 'n', AG_URL: 'https://api.anthropic.com/v1/claude_code/routines/trig_teste829/fire', AG_TOKEN: 't'.repeat(24), KV: { async get(k) { return KVM.has(k) ? KVM.get(k) : null; }, async put(k, v) { KVM.set(k, String(v)); }, async delete(k) { KVM.delete(k); } }, DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: Number(r.changes) } }; } catch (e) { return { meta: { changes: 0 } }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } } }, o.env || {});
  const S = { ms: [], ag: [], zap: [], notas: [] };
  globalThis.fetch = async (url, op) => { const u = String(url); const m = String((op && op.method) || 'GET'); const R = (j, s = 200) => new Response(JSON.stringify(j), { status: s, headers: { 'content-type': 'application/json' } }); let b = {}; try { b = JSON.parse((op && op.body) || '{}'); } catch (e) {}
    if (/api\.anthropic\.com/.test(u)) { S.ag.push(String(b.text || '')); return R({ ok: true }); }
    if (/zapresponder/.test(u)) { if (/\/conversations\/chatId\//.test(u)) return R({ conversations: [{ _id: CONV, isFechado: false, pushName: 'Cliente Teste' }] }); if (/\/conversations\/[0-9a-f]{24}\/messages/.test(u)) return R({ messages: S.ms }); if (m === 'POST') { if (/comment/.test(u)) S.notas.push(String(b.text || '')); else if (b.message !== undefined) S.zap.push(String(b.message || '')); return R({ ok: true }); } return R({}, 404); }
    if (/newcorban/.test(u)) return R({ data: [], meta: {} });
    return R({}); };
  const kv = k => { const r = db.prepare('SELECT v FROM kv WHERE k = ?').get(k); return r ? r.v : null; };
  const cnt = k => { const r = db.prepare('SELECT SUM(n) AS n FROM cnt WHERE k = ?').get(k); return (r && Number(r.n)) || 0; };
  const reg = () => { let t = ''; for (const k of ['log:fire', 'log:f2', 'log:erro']) { try { t += JSON.parse(KVM.get(k) || '[]').join('\n') + '\n'; } catch (e) {} } return t; };
  const marca = () => { try { return JSON.parse(kv('b829_' + FONE) || 'null'); } catch (e) { return null; } };
  const chamado = (minAtras) => { try { db.exec('CREATE TABLE IF NOT EXISTS ag (fone TEXT PRIMARY KEY, t INTEGER, conv TEXT, visto INTEGER DEFAULT 0, livre INTEGER DEFAULT 0)'); } catch (e) {} db.prepare('INSERT OR REPLACE INTO ag (fone, t, conv, visto, livre) VALUES (?, ?, ?, COALESCE((SELECT visto FROM ag WHERE fone = ?), 0), ?)').run(FONE, AGORA - minAtras * MIN, CONV, FONE, AGORA); };
  const encerrou = () => !!kv('enc:' + FONE);
  const falhas = () => { try { return db.prepare("SELECT COUNT(*) AS n FROM falhas WHERE linha LIKE '%B829%'").get().n; } catch (e) { return -1; } };
  return { env, S, KVM, kv, cnt, reg, marca, chamado, encerrou, falhas };
}
const passa = async (M, min) => { AGORA += (min || 1) * MIN; return W.agRelogio(M.env); };
const B829ag = M => M.S.ag.filter(t => /B829 — RETOME A VENDA|B829: não encerro/.test(t));

// ───── 3. o caso de origem: desaconselhou, anotou "sem contorno" e pediu ENCERRAR ─────
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 6, 'Mais difícil e que se eu pegar esse valor tou perdendo'), msg('usuario', 5, 'Tou sim precisando mais só este valor não vai me ajudar'), msg('atendente', 2, 'Você pensou certo, Fulano. Se esse valor não resolve, não compensa aumentar a dívida: deixa o contrato como está. Nada foi feito, e você não paga nada 🙏'), msg('comentario', 1.9, NOTA('11:29', 'DESFECHO: não quis a troca → conversa fechada. Concordei: na conta feita, a troca custaria cerca de R$ 9.000 a mais até o fim. Sem contorno, porque a objeção dele está certa.', 'ENCERRAR cliente não quis a troca do banco antigo, o valor não ajuda'))];
  await W.agRelogio(M.env); const m1 = M.marca();
  T('3 a fala fica marcada como grave', m1 && m1.g === 2 && /pensou certo|nao compensa|deixa o contrato/.test(m1.fr), m1);
  T('3 o ENCERRAR por desistência NÃO é obedecido', !M.encerrou() && m1 && m1.enc === 1 && M.cnt('b829_naoenc') === 1, [M.encerrou(), m1]);
  T('3 o agente é chamado de volta UMA vez, com o motivo', B829ag(M).length === 1 && /B829: não encerro agora/.test(B829ag(M)[0]) && /desaconselhou/.test(B829ag(M)[0]) && /ENCERRAR de novo/.test(B829ag(M)[0]), M.S.ag.map(t => t.slice(0, 500)));
  T('3 o chamado leva o lembrete fixo', B829ag(M).length === 1 && B829ag(M)[0].includes('VENDA (B829)'));
  T('3 vira falha para o engenheiro e fica no registro', M.falhas() >= 1 && /B829: o agente falhou na venda — DESACONSELHOU o cliente/.test(M.reg()) && /o ENCERRAR que veio junto volta para ele/.test(M.reg()), [M.falhas(), M.reg().slice(0, 700)]);
  T('3 contado', M.cnt('b829_grave') >= 1 && M.cnt('b829_chamou') === 0, [M.cnt('b829_grave'), M.cnt('b829_chamou')]);
  await passa(M, 1); T('3 na volta seguinte nada se repete', B829ag(M).length === 1 && M.cnt('b829_naoenc') === 1 && !M.encerrou(), [B829ag(M).length, M.cnt('b829_naoenc')]);
  // o agente retoma; o cliente recusa de novo, com clareza; novo ENCERRAR
  AGORA += 5 * MIN; M.chamado(2);
  M.S.ms = M.S.ms.concat([msg('atendente', 1.5, 'Fulano, olhei melhor o seu contrato e consigo um valor maior: R$ 2.000 na sua conta, com a mesma parcela. Posso preparar pra você conferir?'), msg('usuario', 1, 'não quero mesmo, obrigado'), msg('comentario', 0.5, NOTA('11:37', 'Retomei com o valor maior; ele recusou de novo, com clareza.', 'ENCERRAR cliente recusou de novo depois do contorno'))]);
  await W.agRelogio(M.env);
  T('3 depois do contorno de verdade, o segundo ENCERRAR é obedecido', M.encerrou() && B829ag(M).length === 1, [M.encerrou(), B829ag(M).length, M.reg().slice(-500)]); }

// ───── 4. fala grave sem ENCERRAR: chamado "RETOME A VENDA", uma vez por fala, no máximo 2 em 6 h ─────
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 4, 'Tou achando outro golpe'), msg('atendente', 2, 'Entendo o seu medo, Fulano 🙏 Aqui não vamos fazer nada. Se quiser bloquear, pode bloquear sem problema.')];
  await W.agRelogio(M.env);
  T('4 agente chamado de volta para retomar a venda', B829ag(M).length === 1 && /B829 — RETOME A VENDA/.test(B829ag(M)[0]) && /algo NOVO/.test(B829ag(M)[0]) && M.cnt('b829_chamou') === 1, M.S.ag.map(t => t.slice(0, 400)));
  T('4 o chamado diz a hora e a frase', /às 11:28 você escreveu ao cliente "/.test(B829ag(M)[0]) && /(aqui nao vamos fazer nada|pode bloquear|se quiser bloquear)/.test(B829ag(M)[0]), B829ag(M)[0].slice(0, 300));
  await passa(M, 1); await passa(M, 1);
  T('4 a mesma fala não chama de novo', B829ag(M).length === 1 && M.cnt('b829_chamou') === 1, B829ag(M).length);
  AGORA += 6 * MIN; M.chamado(2); M.S.ms = M.S.ms.concat([msg('usuario', 1.5, 'e agora?'), msg('atendente', 1, 'Tudo bem 🙏 Vou parar por aqui.')]); await W.agRelogio(M.env);
  T('4 fala nova e grave: chama a 2ª vez', B829ag(M).length === 2 && M.marca().n === 2, [B829ag(M).length, M.marca()]);
  AGORA += 6 * MIN; M.chamado(2); M.S.ms = M.S.ms.concat([msg('usuario', 1.5, 'hum'), msg('atendente', 1, 'Não abra o link, tá bom?')]); await W.agRelogio(M.env);
  T('4 3ª fala em 6 h: só registra (teto de 2 chamados)', B829ag(M).length === 2 && /já chamei 2 vezes em 6 h/.test(M.reg()) && M.cnt('b829_grave') === 3, [B829ag(M).length, M.cnt('b829_grave')]); }

// ───── 5. só ofereceu a saída: não chama; o ENCERRAR por desistência volta 1 vez ─────
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 4, 'quando começa a descontar?'), msg('atendente', 2, 'Por enquanto, nada 😊 A parcela nova entra no lugar da antiga. Você quer fazer ou prefere deixar como está?')];
  await W.agRelogio(M.env);
  T('5 saída: marcado, contado, sem chamado e sem falha', M.marca() && M.marca().g === 1 && M.cnt('b829_saida') === 1 && B829ag(M).length === 0 && M.falhas() <= 0, [M.marca(), M.cnt('b829_saida'), B829ag(M).length, M.falhas()]);
  AGORA += 2 * MIN; M.chamado(1.5); M.S.ms = M.S.ms.concat([msg('usuario', 1, '2'), msg('comentario', 0.5, NOTA('11:34', 'Ele escolheu deixar como está.', 'ENCERRAR cliente prefere deixar como está'))]); await W.agRelogio(M.env);
  T('5 o cliente pegou a saída que o agente abriu: ENCERRAR devolvido, com o motivo', !M.encerrou() && B829ag(M).length === 1 && /abriu a saída/.test(B829ag(M)[0]), [M.encerrou(), M.S.ag.map(t => t.slice(0, 300))]); }

// ───── 6. o que NÃO muda ─────
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 6, 'não quero'), msg('atendente', 5, 'Entendo 🙏 Me conta: o que te deixa em dúvida, a parcela ou a segurança?'), msg('usuario', 4, 'não quero mesmo'), msg('atendente', 2, 'Tudo bem 🙏 Vou deixar guardado aqui. Obrigada!'), msg('comentario', 1.5, NOTA('11:29', 'Recusou depois de 3 contornos.', 'ENCERRAR cliente recusou depois do contorno'))];
  await W.agRelogio(M.env);
  T('6 conversa limpa: ENCERRAR obedecido, nada marcado, nenhum chamado B829', M.encerrou() && !M.marca() && B829ag(M).length === 0 && M.cnt('b829_naoenc') === 0, [M.encerrou(), M.marca()]); }
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 4, 'acho que não compensa, é melhor deixar como está'), msg('bot', 3, 'Entendi! Só um minutinho 🙏' + W.MARCA), msg('atendente', 2, 'Texto padrão da nuvem dizendo que não compensa esperar; se fosse fala proibida aqui: deixa o contrato como está' + W.MARCA)];
  await W.agRelogio(M.env);
  T('6 mensagem do cliente e texto da nuvem (com a marca) não são lidos', !M.marca() && B829ag(M).length === 0, M.marca()); }
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 50, 'vou ver'), msg('atendente', 2, 'Se quiser bloquear, pode bloquear.')];
  await W.agRelogio(M.env);
  T('6 cliente sem escrever há mais de 45 min: registra a falha, mas não chama', M.marca() && M.marca().g === 2 && B829ag(M).length === 0 && /só registrei \(cliente sem escrever há mais de 45 min\)/.test(M.reg()), [M.marca(), M.reg().slice(0, 300)]); }
{ const M = mundo(); M.chamado(3);
  M.S.ms = [msg('usuario', 4, 'pode ser amanhã?'), msg('atendente', 2, 'Aqui não vamos fazer nada hoje então.'), msg('comentario', 1.5, NOTA('11:29', 'Combinou retorno.', 'ENCERRAR retorno combinado para amanhã às 9h'))];
  await W.agRelogio(M.env);
  T('6 ENCERRAR por outro motivo (retorno combinado) continua obedecido', M.encerrou(), M.reg().slice(-400)); }
{ const M = mundo({ env: { B829: '0' } }); M.chamado(3);
  M.S.ms = [msg('usuario', 5, 'só este valor não vai me ajudar'), msg('atendente', 2, 'Você pensou certo. Não compensa aumentar a dívida: deixa o contrato como está.'), msg('comentario', 1.9, NOTA('11:29', 'Sem contorno.', 'ENCERRAR cliente não quis a troca'))];
  await W.agRelogio(M.env);
  T('6 B829 = 0: tudo como antes (ENCERRAR obedecido, nada marcado, sem lembrete)', M.encerrou() && !M.marca() && B829ag(M).length === 0 && !M.S.ag.some(t => t.includes('VENDA (B829)')), [M.encerrou(), M.marca()]); }
{ const M = mundo({ env: { B829_CHAMA: '0' } }); M.chamado(3);
  M.S.ms = [msg('usuario', 4, 'medo'), msg('atendente', 2, 'Se quiser bloquear, pode bloquear.')]; await W.agRelogio(M.env);
  T('6 B829_CHAMA = 0: registra e não chama', M.marca() && B829ag(M).length === 0 && /B829_CHAMA = 0/.test(M.reg()), M.reg().slice(0, 300)); }
{ const M = mundo({ env: { B829_ENC: '0' } }); M.chamado(3);
  M.S.ms = [msg('usuario', 5, 'não ajuda'), msg('atendente', 2, 'Você pensou certo, deixa o contrato como está.'), msg('comentario', 1.9, NOTA('11:29', 'x', 'ENCERRAR cliente não quis a troca'))]; await W.agRelogio(M.env);
  T('6 B829_ENC = 0: o ENCERRAR é obedecido (a falha continua registrada)', M.encerrou() && M.marca() && M.marca().g === 2, [M.encerrou(), M.marca()]); }

// ───── 7. o código ─────
T('7 chaves', /String\(env\.B829 \|\| '1'\) === '0'/.test(SRC) && SRC.includes("env.B829_LEMBRETE") && SRC.includes("env.B829_CHAMA") && SRC.includes("env.B829_ENC"));
T('7 a trava do ENCERRAR está dentro do agEncerra (vale para a nota e para a rota)', /async function agEncerra\(env, b\)[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*\n[^\n]*B829_ENC_RE\.test\(mot\)/.test(SRC));
T('7 nenhuma frase proibida nos textos que a nuvem manda ao agente vira fala ao cliente (o chamado não é lido como mensagem)', W.desac829(W.B829_LEMB, 1) === null);
console.log(`B829: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
