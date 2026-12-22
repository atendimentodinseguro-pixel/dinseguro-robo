// B755 (engenheiro 22/12, falhas 3621/3622): avisos falsos fora da tabela de falhas + desistência fecha o pedido que esperava o robô.
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const FALHA_RE = eval(s.match(/FALHA_RE = (\/.*?\/i)/)[1]);
const falhaTxt = eval(s.match(/const falhaTxt = (.*?);\n/)[1]);
const g = (l, env = {}) => FALHA_RE.test(falhaTxt(env, l));
const A = '0000 agente ENCERROU o caso: cliente desistiu → pedido em andamento (chrome) · último chamado: "a NUVEM parou este pedido"';
const B = '0000 FC_RETENTA: alguém já respondeu o cliente depois da consulta que falhou → a nuvem não consulta de novo';
ok('encerramento não é falha', !g(A)); ok('FC_RETENTA já respondido não é falha', !g(B));
ok('FALHA_ORDEM = 0 volta ao antigo', g(A, { FALHA_ORDEM: '0' }));
ok('ROBO_MARGEM falhou continua falha', g('0000 ROBO_MARGEM falhou: x'));
ok('régua que parou continua falha', g('0393 RÉGUA FASE FINAL desbloqueio: parou'));
const src = s.slice(s.indexOf('async function agEncerra('), s.indexOf('async function encVale('));
async function roda(st, motivo, env = {}) {
  const sqls = [], logs = [];
  const DB = { prepare: q => ({ bind: (...a) => ({ run: async () => { sqls.push([q, a]); return { meta: { changes: 1 } }; }, first: async () => null }) }) };
  const f = new Function('d1x1438', 'encChave', 'agQuemLinha', 'naoMexe', 'f2Pega', 'kvGet1438', 'kvPut1438', 'f13', 'log', src + '; return agEncerra;')(
    async () => true, x => 'enc:' + x, async () => '', async () => false, async () => ({ fone: '5500000000000', st }), async () => '{}', async () => {}, x => x, async (_, c, l) => logs.push(l));
  const r = await f({ ...env, DB }, { fone: '5500000000000', motivo });
  const u = sqls.find(x => /UPDATE f2/.test(x[0]));
  return { u, r };
}
const M = 'cliente desistiu e pediu para cancelar às 04:21 de 22/12';
let x = await roda('chrome', M); ok('desistiu + chrome → fecha, só se ainda estiver em chrome', x.u && x.u[1][2] === 'chrome' && /FECHADO/.test(x.r.r));
for (const st of ['digitando', 'dig', 'vig', 'link']) ok('desistiu + ' + st + ' → não mexe', !(await roda(st, M)).u);
ok('chrome + retorno combinado → não fecha', !(await roda('chrome', 'retorno combinado para o dia 28')).u);
ok('chrome + "não desistiu" → não fecha', !(await roda('chrome', 'cliente não desistiu, volta amanhã')).u);
ok('gente continua fechando com qualquer motivo', !!(await roda('gente', 'retorno combinado para o dia 28')).u);
ok('ENC_DESISTE = 0 desliga', !(await roda('chrome', M, { ENC_DESISTE: '0' })).u);
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
