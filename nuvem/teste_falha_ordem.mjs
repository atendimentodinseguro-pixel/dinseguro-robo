// Engenheiro 19/12: FALHA_ORDEM — pedido do agente entregue ao robô não vira falha pela palavra do texto dele.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const FALHA_RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]);
const falhaTxt = eval(s.match(/const falhaTxt = (.*?);\n/)[1]);
const grava = (l, env = {}) => FALHA_RE.test(falhaTxt(env, l)) && !/MENSAGEM REPETIDA/.test(l);
const L = '55 BOTMAKER: ordem ao robô (agente) · PEDIDO DO AGENTE DA API (Botmaker 9UM6F3Y58GGUTQU73ZX5): PENDENTE CHAT DA NUVEM: WhatsApp';
ok('ordem gravada com PENDENTE no texto do agente → não é falha', !grava(L));
ok('FALHA_ORDEM = 0 volta ao antigo', grava(L, { FALHA_ORDEM: '0' }));
ok('ordem do Botmaker que falhou (erro) continua falha', grava('ordem do Botmaker HTTP 500 falhou'));
ok('régua que parou continua falha', grava('0393 RÉGUA FASE FINAL desbloqueio: parou — o conteúdo padrão não saiu em 3 h'));
ok('PENDENTE em outra linha continua falha', grava('1234 pedido do agente em PENDENTE STEFANY · ordem ao robô (agente) · x'));
ok('falhaGrava usa falhaTxt', /!FALHA_RE\.test\(falhaTxt\(env, linha\)\)/.test(s));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
