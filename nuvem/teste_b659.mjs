// Teste B659 (despedida com/sem pendência + fase final recém-enviada). uso: node --no-warnings nuvem/teste_b659.mjs
process.env.TZ = 'America/Sao_Paulo';
import { DatabaseSync } from 'node:sqlite'; import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { agSoMudou, agDesp659, AG_TCHAU };\n';
fs.writeFileSync('/tmp/worker_b659_teste.mjs', src); const W = await import('/tmp/worker_b659_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 300)); } };
const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); db.exec('CREATE TABLE f2 (fone TEXT PRIMARY KEY, st TEXT, v TEXT, t INTEGER)'); const mem = {};
let msgs = []; globalThis.fetch = async (u) => /messages/.test(String(u)) ? new Response(JSON.stringify({ messages: msgs }), { status: 200 }) : new Response('{}', { status: 200 });
const env = { ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { const r = db.prepare(sql).run(...a); return { meta: { changes: r.changes } }; } catch (e) { return { meta: {} }; } }, async all() { try { return { results: db.prepare(sql).all(...a) }; } catch (e) { return { results: [] }; } } }; return q; } }, KV: { async get(k) { return mem[k] ?? null; }, async put(k, v) { mem[k] = v; }, async delete(k) { delete mem[k]; } } };
const iso = m => new Date(Date.now() - m * 60000).toISOString(); const C = 'a'.repeat(24); const F = '5571900000001';
const cli = (m, t) => ({ autor: 'usuario', createdAt: iso(m), mensagem: { type: 'text', mensagem: t } });
const at = (m, t) => ({ autor: 'atendente', createdAt: iso(m), mensagem: { type: 'text', mensagem: t || 'Recebi o seu RG, já encaminhei ao banco, obrigado!' } });
const nuv = (m, t) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: (t || 'Sua proposta continua pronta, só falta assinar') + '\u2063' } });
const bot = (m) => ({ autor: 'bot', createdAt: iso(m), mensagem: { type: 'text', mensagem: 'Aguarde, atendimento encaminhado para um de nossos atendentes!' } });
const nota = (m, t) => ({ autor: 'comentario', createdAt: iso(m), mensagem: { type: 'text', mensagem: t } });
for (const t of ['Obrigado', 'Encerrar', 'Até mais', 'Ok. Obrigado.', 'ok obrigado 🙏', 'Boa noite, Deus abençoe', '👍']) T('tchau: ' + t, W.AG_TCHAU.test(t), t);
for (const t of ['Obrigado, e quando cai?', 'Quanto fica?', 'ok mas não recebi', 'não quero']) T('não é tchau: ' + t, !W.AG_TCHAU.test(t), t);
// sem pendência, motivo comum → pula
msgs = [at(60), cli(30, 'Obrigado'), bot(29), cli(20, 'Até mais')]; let r = await W.agDesp659(env, F, C, 'CLIENTE ESCREVEU'); T('sem pendência → pula', !!r.pula && !r.add, r);
// sem pendência mas motivo de ação → chama
r = await W.agDesp659(env, F, C, 'TAREFA DA NUVEM — STATUS NOVO NO BANCO: ANUÊNCIA'); T('motivo de ação → não pula', !r.pula && !r.add, r);
// pergunta → não mexe
msgs = [at(60), cli(5, 'Obrigado, e quando cai?')]; r = await W.agDesp659(env, F, C, 'CLIENTE ESCREVEU'); T('pergunta → normal', !r.pula && !r.add, r);
// com pendência (documento) → add
db.prepare("INSERT INTO kv (k,v,exp) VALUES ('doc_pend', ?, 0)").run(JSON.stringify([{ id: 'QUA1', num: 'QUA0001', banco: 'Quali', ref: F, rb: 1, canal: 'Zap' }]));
msgs = [at(600), cli(30, 'Obrigado'), cli(29, 'Encerrar'), bot(29), cli(20, 'Até mais')]; r = await W.agDesp659(env, F, C, 'TAREFA DA NUVEM — Documentos não encontrados'); T('pendência → instrução de status', !r.pula && /B659/.test(r.add || '') && /QUA0001/.test(r.add), r);
r = await W.agDesp659(env, F, C, 'CLIENTE ESCREVEU'); T('2ª vez em 12 h → pula', !!r.pula && !r.add, r);
// nuvem mandou depois do obrigado → não é despedida pendente
msgs = [cli(30, 'Obrigado'), nuv(10)]; r = await W.agDesp659(env, '5571900000002', C, 'CLIENTE ESCREVEU'); T('nada do cliente depois da nossa → normal', !r.pula && !r.add, r);
env.AG_DESP = '0'; msgs = [at(60), cli(5, 'Obrigado')]; r = await W.agDesp659(env, '5571900000003', C, 'X'); T('AG_DESP=0', !r.pula && !r.add, r); delete env.AG_DESP;
// fase final recém-enviada
msgs = [cli(900, 'ok'), nota(14, '☁️ NUVEM 09:01 — ANUÊNCIA pendente (FACTA), janela fechada → mensagem da anuência com o vídeo enviada pelo WhatsApp Web (1º dia).')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta FACTA nº 1 (chamada 2)'); T('fase final com envio da nuvem há 14 min → pula', r.pula === true && /B659/.test(r.por), r);
msgs = [cli(900, 'ok'), nota(200, '☁️ NUVEM 06:01 — mensagem enviada')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta FACTA nº 1'); T('envio há 3 h → chama', r.pula === false, r);
msgs = [nota(14, '☁️ NUVEM — mensagem enviada'), cli(3, 'já fiz')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta FACTA nº 1'); T('cliente escreveu depois → chama', r.pula === false, r);
msgs = [cli(900, 'ok'), bot(10)]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta'); T('só bot do Zap → chama', r.pula === false, r);
msgs = [cli(10, 'foto'), at(4, 'Consegue tirar agora uma foto da frente e outra do verso do documento?')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta Quali nº 1 · DESBLOQUEIO do benefício'); T('B709 pedido de FOTO não segura o DESBLOQUEIO', r.pula === false, r);
msgs = [cli(30, 'ok'), at(4, 'Falta só desbloquear o seu benefício no Meu INSS')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL — proposta Quali nº 1 · DESBLOQUEIO do benefício'); T('B709 desbloqueio já avisado → segura', r.pula === true, r);
env.AG_FF_RECENTE = '0'; msgs = [cli(900, 'ok'), nota(14, '☁️ NUVEM — mensagem enviada')]; r = await W.agSoMudou(env, F, C, 'NUVEM: FASE FINAL'); T('AG_FF_RECENTE=0', r.pula === false, r);
console.log('B659:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
