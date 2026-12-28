// Teste SEM ENVIO da B1153 (troca cancelada no Quali com a descrição em código) e da B1154 (01 D de outra proposta com link novo sem assinar). Dados inventados. uso: node --no-warnings nuvem/teste_b1153.mjs (W8SRC=outra cópia)
// Usa os mundos de mentira do teste_b1144 (régua), do teste_b850 (funil) e do teste_b1059 (zelador).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { spawnSync } from 'node:child_process';
const AQUI = path.dirname(fileURLToPath(import.meta.url)), SRC = process.env.W8SRC || path.join(AQUI, 'worker.js'), le = f => fs.readFileSync(path.join(AQUI, f), 'utf8');
const TT = "\nlet ok4 = 0, er4 = 0; const T4 = (n, c, i) => { if (c) ok4++; else { er4++; console.log('ERRO: ' + n + ' ' + (i === undefined ? '' : JSON.stringify(i).slice(0, 900))); } };\n", FIM = "\nconsole.log('B64R ' + ok4 + ' ' + er4); process.exit(0);\n";
const roda = (nome, txt) => { const arq = path.join(AQUI, '.tmp_' + nome + '_' + process.pid + '.mjs'); fs.writeFileSync(arq, txt.replace(/\/tmp\/worker_b\w+_teste\.mjs/g, '/tmp/worker_b1153_' + nome + '_' + process.pid + '.mjs')); try { const r = spawnSync(process.execPath, ['--no-warnings', arq], { env: { ...process.env, W8SRC: SRC, WORKER: SRC, TZ: 'UTC' }, encoding: 'utf8', timeout: 120000 }); const m = (r.stdout || '').match(/B64R (\d+) (\d+)/); console.log((r.stdout || '').split('\n').filter(l => /^(ERRO|B64R)/.test(l)).join('\n')); if (!m) { console.log((r.stderr || '').slice(0, 1500)); return [0, 1]; } return [+m[1], +m[2]]; } finally { fs.unlinkSync(arq); try { fs.unlinkSync('/tmp/worker_b1153_' + nome + '_' + process.pid + '.mjs'); } catch (e) {} } };
const corta = (t, marca) => { const i = t.indexOf(marca); if (i < 0) throw new Error('teste de base mudou: ' + marca); return t.slice(0, i); };
const troca = (t, a, b) => { if (!t.includes(a)) throw new Error('teste de base mudou: ' + a); return t.split(a).join(b); };

// ── régua: a recusa em código é vista ──
const A = roda('regua', corta(le('teste_b1144.mjs'), "{ const M = cen({ obs: { 1002: [SEG] } });") + TT + `
const quali = (o = {}) => { const p = prop(1001, o.de || '104', { banco: 'Quali Banking' }); p.stage = o.stage === undefined ? null : o.stage; p.bank_reference.bank_status = o.bs || 'CANCELADA'; const M = mundo({ props: [p], obs: { 1001: o.obs || [] }, env: o.env }); M.poe('rpt:1001', regua({ refin: 0, c6: 0, cip: 0, cipOk893: 0, st: { 1001: '34' } })); return M; };
const D = BR(2026, 12, 23, 10, 5);
let M = quali({ obs: ['Portabilidade já finalizada para o contrato informado · Rejeitada pelo CTC - CIP'] }); await M.roda(D);
T4('caso real: portabilidade já finalizada → follow-up ao cliente, agente e fim', /já finalizada/.test(M.R().fim || '') && M.cli().length === 1 && M.agente() >= 1 && !dias(M).length, [M.R(), M.cli(), M.reg()]);
M = quali({ obs: ['Status Atual: Contrato Retido'] }); await M.roda(D); T4('retenção → follow-up e fim', /retenção/.test(M.R().fim || '') && M.cli().length === 1, [M.R(), M.reg()]);
M = quali({ obs: ['outro motivo'] }); await M.roda(D); T4('outro motivo → agente chamado, nada ao cliente, régua encerrada', /B817/.test(M.R().fim || '') && !M.cli().length && M.agente() >= 1, [M.R(), M.reg()]);
M = quali({ de: '34', bs: 'ANDAMENTO', stage: 'in_progress' }); await M.roda(D); T4('código com proposta em andamento: segue viva, sem chamar por mudança', !M.R().fim && M.R().st[1001] === '34' && !/status mudou/.test(M.motivo()), [M.R(), M.motivo()]);
M = quali({ obs: ['Portabilidade já finalizada'], env: { B1153: '0' } }); await M.roda(D); T4('B1153 = 0: não vê a recusa (era assim)', !M.R().fim, M.R());` + FIM);

// ── funil: régua completa com o último status em código ──
let b = corta(le('teste_b850.mjs'), '// ───────── A. o card do cliente'); b = troca(b, "new URL('./worker.js', import.meta.url).pathname", 'process.env.W8SRC');
b = troca(b, '    return R({ data: [], meta: {} }); };\n  const kv = k', "    { const mm = u.match(/\\/proposals\\/(\\d+)(\\/observations)?/); if (mm) { if (o.ncFora) return R({}, 500); if (mm[2]) return R({ data: (o.obs || []).map(text => ({ text })) }); return R({ data: { id: +mm[1], bank_reference: { bank_status: o.bs || 'CANCELADA', bank_status_description: '74' } } }); } }\n    return R({ data: [], meta: {} }); };\n  const kv = k");
const B = roda('funil', b + TT + `
const cen = async (o = {}) => { const M = mundo(o); const c = M.conversa(1, 1); const k = M.card(W.PF_ST.venc, c._id); M.regua(1, 1000, Object.assign({ refin: 0, c6: 0, cip: 0, fim: 'régua completa (Dia 5)', st: { 1000: '74' }, stT: AGORA - 6 * DIA }, o.r || {})); await W.pfRoda(M.env); return { M, st: M.Z.cards[k].st, R: JSON.parse(M.kv('rpt:1000')), nc: () => M.Z.pedidos.filter(p => /proposals/.test(p)).length }; };
let r = await cen({ obs: ['Status Atual: Contrato Retido'] }); T4('caso real: retida → coluna Banco antigo segurou', r.st === W.PF_ST.ret && r.M.cnt('b1153_funil') === 1, [r.st, r.R]);
r = await cen({ obs: ['x'] }); T4('cancelada sem retenção → Reprovada ou cancelada', r.st === W.PF_ST.canc, r.R);
r = await cen({ bs: 'ANDAMENTO' }); T4('viva: segue em Prazo vencido', r.st === W.PF_ST.venc && /régua completa/.test(r.R.fim), r.R); { const n = r.nc(); await volta(r.M); T4('viva: não relê na volta seguinte', n === 1 && r.nc() === n, r.nc()); }
r = await cen({ ncFora: 1 }); T4('New Corban fora: não muda nada', r.st === W.PF_ST.venc && /régua completa/.test(r.R.fim), r.R);
r = await cen({ r: { st: { 1000: 'AG SALDO' } } }); T4('status em texto: não lê o New Corban', r.nc() === 0, r.nc());
r = await cen({ obs: ['x'], env: { B1153: '0' } }); T4('B1153 = 0: fica em Prazo vencido (era assim)', r.st === W.PF_ST.venc, r.st);` + FIM);

// ── zelador: 01 D de outra proposta ──
let z = corta(le('teste_b1059.mjs'), '{ const conv = tx =>'); z = troca(z, 'etiquetas: []', "etiquetas: o.et || [], stageId: o.st || '', cardId: 'c'.repeat(24)"); z = troca(z, 'export { zelUm,', 'export { ZEL_ET, ZEL_ST, zelUm,'); z = troca(z, "if (/newcorban/.test(u)) return R({ data: [], meta: {} });", "if (/newcorban/.test(u)) { if (o.ncFora) return R({}, 500); return R({ data: /\\/proposals\\?/.test(u) ? (o.props || []) : [], meta: {} }); }");
const C = roda('zel', z + TT + `
const E = W.ZEL_ET, LK = 'https://facta.ly/novo1154', nc = t => new DataReal(t - 3 * H).toISOString().slice(0, 19).replace('T', ' ');
const P = (id, st, lk, x = {}) => Object.assign({ id, stage: st, customer: { cpf: CPF }, proposal: { product: { id: 10, name: 'Port com Refin' }, bank: { name: 'FACTA' }, released_amount: 300 }, bank_reference: { proposal_number: '7' + id, formalization_link: lk, bank_status: 'ANDAMENTO' }, dates: { created_at: nc(BR(28, 7)) } }, x);
const ass = P(1, 'in_progress', 'https://facta.ly/velho'), nova = P(2, 'awaiting_formalization', LK);
const vai = async (o = {}) => { const M = mundo(Object.assign({ t: BR(28, 11, 30), et: [E.d], st: W.ZEL_ST.link, props: [ass, nova], ms: [m('usuario', BR(28, 11), 'quero'), m('atendente', BR(28, 11, 12), 'Segue o link: ' + LK)] }, o)); M.db.prepare('INSERT INTO f2 VALUES (?,?,?,?)').run(F, 'vig', AGORA, JSON.stringify({ st: 'vig', fone: F, cpf: CPF })); if (o.c6) { await M.env.KV.put('c6_esteira', JSON.stringify(o.c6)); M.db.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?,?,?)').run('c6_esteira', JSON.stringify(o.c6), AGORA + H); } await M.zel(); M.subiu = /card atrasado no funil/.test(M.reg('zel')); return M; };
let M = await vai(); T4('caso real: o card fica em Link enviado e nada vai ao cliente', !M.subiu && M.cnt('b1154_link') === 1 && !M.S.zap.length, [M.reg('zel'), M.S.ped]);
M = await vai({ props: [ass, P(2, 'in_progress', LK)] }); T4('link novo assinado: sobe', M.subiu, M.reg('zel'));
M = await vai({ props: [ass] }); T4('sem proposta esperando assinatura: sobe', M.subiu, M.reg('zel'));
M = await vai({ props: [ass, P(2, 'awaiting_formalization', 'https://facta.ly/outro')] }); T4('o link da conversa é de outra proposta: sobe', M.subiu, M.reg('zel'));
M = await vai({ props: [ass, P(2, 'awaiting_formalization', LK, { proposal: { bank: { name: 'Quali Banking' } } })] }); T4('banco sem prova: sobe como antes', M.subiu, M.reg('zel'));
M = await vai({ ncFora: 1 }); T4('New Corban fora: sobe como antes', M.subiu, M.reg('zel'));
M = await vai({ st: W.ZEL_ST.sim }); T4('card antes do link: sobe como antes', M.subiu, M.reg('zel'));
const c6 = f => vai({ c6: { t: BR(28, 11, 20), tl: BR(28, 11, 20), p: { 72: f } }, props: [ass, P(2, 'awaiting_formalization', LK, { proposal: { bank: { name: 'Banco C6' } } })] });
M = await c6({ s: 'AND', a: 'AGUARDA FORM DIG WEB', f: '' }); T4('C6 esperando a formalização: fica', !M.subiu && M.cnt('b1154_link') === 1, M.reg('zel'));
M = await c6({ s: 'PEN', a: 'PENDENTE DOCUMENTOS', f: 'CONCLUÍDO' }); T4('C6 assinado e com documento pendente: sobe', M.subiu, M.reg('zel'));
M = await vai({ env: { B1154: '0' } }); T4('B1154 = 0: sobe (era assim)', M.subiu, M.reg('zel'));` + FIM);
const ok = A[0] + B[0] + C[0], er = A[1] + B[1] + C[1]; console.log('B1153 e B1154: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
