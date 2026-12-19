// Teste B714: link do rodapé usa a conversa onde o código chegou; vídeo só para quem está no radar; status neutro do C6. uso: node --no-warnings nuvem/teste_b714.mjs
import fs from 'node:fs'; import { DatabaseSync } from 'node:sqlite';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8').replace('export default {', 'const WORKER8 = {') + '\nexport { wlinkVeio712, evoFase };\n';
fs.writeFileSync('/tmp/worker_b714_teste.mjs', src); const W = await import('/tmp/worker_b714_teste.mjs');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, JSON.stringify(i ?? '').slice(0, 500)); } };
const mk = () => { const db = new DatabaseSync(':memory:'); db.exec('CREATE TABLE kv (k TEXT PRIMARY KEY, v TEXT, exp INTEGER)'); return { ZR_API_KEY: 'k', DB: { prepare(sql) { let a = []; const q = { bind(...x) { a = x; return q; }, async first() { try { return db.prepare(sql).get(...a) ?? null; } catch (e) { return null; } }, async run() { try { db.prepare(sql).run(...a); } catch (e) {} return { meta: {} }; } }; return q; } }, KV: { async get() { return null; }, async put() {}, async delete() {} } }; };
const NOVA = 'a'.repeat(24), VELHA = 'b'.repeat(24), R01 = '6b258f3c86ecb9dca7de46a6';
let ch = [], etqVelha = []; globalThis.fetch = async (u, o) => { const us = String(u); ch.push(us + ' ' + String((o && o.body) || '').slice(0, 300));
  if (/conversations\/chatId\/5500900000001$/.test(us)) return new Response(JSON.stringify({ conversations: [{ _id: VELHA, chatId: '5500900000001', departamento: 'dep-velho', etiquetas: etqVelha }] }), { status: 200 });
  if (/conversations\/chatId\/550000000001$/.test(us)) return new Response(JSON.stringify({ conversations: [{ _id: NOVA, chatId: '550000000001@c.us', departamento: 'dep-0800' }] }), { status: 200 });
  return new Response('{"ok":true}', { status: 200 }); };
// 1) não está no radar → etiqueta na conversa NOVA, sem vídeo automático, agente confere a fase
let r = await W.wlinkVeio712(mk(), '5500900000001', 'JOSE SILVA', NOVA, 'Olá! Quero ajuda para desbloquear meu benefício (código DES)');
const vin = ch.find(x => /vincular_etiquetas/.test(x)) || '';
T('etiqueta 00 W vai para o chatId da conversa onde o código chegou', /"chatId":"550000000001"/.test(vin), vin);
T('fora do radar: não manda texto nem vídeo', !ch.some(x => /whatsapp\/message/.test(x)), ch);
T('fora do radar: agente recebe a ordem de conferir a fase', /NÃO MANDEI o passo a passo/.test(r) && /link da proposta/.test(r), r);
// 2) no radar (01 R) → manda pela conversa NOVA (departamento dela)
ch = []; etqVelha = [R01];
r = await W.wlinkVeio712(mk(), '5500900000001', 'JOSE SILVA', NOVA, 'código DES');
T('no radar: manda pelo departamento da conversa nova', ch.some(x => /whatsapp\/message\/dep-0800/.test(x)) && !ch.some(x => /dep-velho/.test(x)), ch.filter(x => /message/.test(x)));
T('no radar: motivo diz que a nuvem já mandou', /A NUVEM JÁ MANDOU/.test(r), r);
// 3) conversa não achada → comportamento antigo (não quebra)
ch = []; r = await W.wlinkVeio712(mk(), '5500900000009', 'ANA', 'c'.repeat(24), 'código ASS'); T('ASS sem conversa achada ainda reconhece', /NÃO ASSINOU/.test(r), r);
// 4) status neutro do C6
T('"Não existem configurações de situação de esteira" não é fase', W.evoFase('Não existem configurações de situação de esteira para o status APROVADO') === null);
T('aprovado de verdade continua aprovado', (W.evoFase('AVERBADO / INTEGRADO') || [])[0] === 'aprovado');
console.log('B714:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
