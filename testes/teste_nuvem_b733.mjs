// B733: a resposta automática da nuvem não conta como 'a Dinseguro já falou' no B615
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf('const nos9 = ms.some('); const linha = src.slice(i, src.indexOf('/* B735', i));
const AG_AUTO = /Recebi sua mensagem|Vi sua mensagem aqui|minutinho que j[áa] te respondo/i; const f2TxtMsg = m => m.t;
const roda = (ms, env) => new Function('ms', 'env', 'AG_AUTO', 'f2TxtMsg', linha + ' return nos9;')(ms, env, AG_AUTO, f2TxtMsg);
const ack = { autor: 'bot', t: 'Oi! Recebi sua mensagem 😊 Já te respondo, tá bom?\u2063' }, menu = { autor: 'bot', t: 'Escolha uma das opções' }, cli = { autor: 'usuario', t: '1' };
const a = roda([menu, ack, cli, menu], {}), b = roda([menu, ack, cli, menu], { B733: '0' }), c = roda([menu, { autor: 'atendente', t: 'oi, tudo bem?' }, cli], {}), d = roda([menu, { autor: 'bot', t: 'Já estou fazendo sua proposta\u2063' }, cli], {}), e = roda([{ autor: 'atendente', t: 'disparo', mensagem: { type: 'template' } }, cli, menu], {});
console.log('disparo', e, '| só ack', a, '| desligado', b, '| atendente', c, '| nuvem de verdade', d); if (a !== false || b !== true || c !== true || d !== true || e !== false) process.exit(1);
