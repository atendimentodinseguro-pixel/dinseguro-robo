// Engenheiro 22/12: FALHA_NORMAL — avisos de fluxo certo não viram falha (falhas 3687/3688/3689).
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const pega = (a, b) => s.slice(s.indexOf(a), s.indexOf(b, s.indexOf(a)));
const RE = s.match(/const FALHA_RE = .*?\/i;/)[0];
const falhaGrava = new Function('falhaDb', RE + '\n' + pega('const falhaTxt =', '\n') + '\n' + pega('const falhaNormal =', '\n') + '\n' + pega('async function falhaGrava(', '\n') + '\nreturn falhaGrava;')(async () => true);
const grava = async (l, env = {}) => { let n = 0; await falhaGrava({ ...env, DB: { prepare: () => ({ bind: () => ({ run: async () => { n++; } }) }) } }, 'f2', l); return n === 1; };
const L = ['1996 agente ENCERROU o caso: cliente recusou depois do contorno → a nuvem não tinha pedido parado deste cliente',
  '2590 FC_RETENTA: alguém já respondeu o cliente depois da consulta que falhou → a nuvem não consulta de novo',
  '6802 B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta — ver log:aum)'];
for (const l of L) { ok('não é falha: ' + l.slice(0, 45), !(await grava(l))); ok('FALHA_NORMAL = 0 volta: ' + l.slice(0, 30), await grava(l, { FALHA_NORMAL: '0' })); }
ok('FC_RETENTA com erro no trata continua falha', await grava('2590 FC_RETENTA trata falhou'));
ok('banco recusou continua falha', await grava('1234 FACTA recusou a operação'));
ok('texto do aviso no meio da linha não esconde a falha', await grava('1234 pedido PENDENTE · agente ENCERROU o caso: x'));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
