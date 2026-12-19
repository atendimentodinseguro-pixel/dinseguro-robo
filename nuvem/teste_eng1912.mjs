// Engenheiro 19/12: RFF_JASAIU (régua religada com o conteúdo padrão já mandado antes) e ZEL_OUTRACONV (toque que saiu em conversa nova do Zap).
import fs from 'fs';
const s = fs.readFileSync(new URL('./worker.js', import.meta.url), 'utf8');
let e = 0; const ok = (n, c) => { if (!c) e++; console.log((c ? 'ok   ' : 'ERRO ') + n); };
const i = s.indexOf("RFF_JASAIU || '1') !== '0') { const x9 = "); ok('RFF_JASAIU no código', i > 0);
const ex = s.slice(s.indexOf('L.filter(', i), s.indexOf('.pop()', i));
const RFF_RE = eval('({' + s.slice(s.indexOf('RFF_RE = {') + 10, s.indexOf('};', s.indexOf('RFF_RE = {'))) + '})');
const acha = (L, R) => eval(ex).pop();
const H = 3600000, cria = Date.UTC(2026, 11, 19, 0, 50);
const L = [{ t: cria - 29 * H, u: false, tx: 'Segue o passo a passo para realizar o desbloqueio do seu beneficio' }, { t: cria - 5 * H, u: true, tx: 'Ok' }];
ok('desbloqueio mandado 29 h antes → encerra quieto', !!acha(L, { fase: 'desbloqueio', cria }));
ok('mandado há 5 dias → não conta', !acha([{ ...L[0], t: cria - 120 * H }], { fase: 'desbloqueio', cria }));
ok('frase solta não conta', !acha([{ t: cria - 2 * H, u: false, tx: 'falta só o desbloqueio' }], { fase: 'desbloqueio', cria }));
ok('mensagem do cliente não conta', !acha([{ ...L[0], u: true }], { fase: 'desbloqueio', cria }));
ok('anuência não vale para régua de desbloqueio', !acha([{ t: cria - 2 * H, u: false, tx: 'anuencia-padrao.mp4' }], { fase: 'desbloqueio', cria }));
ok('ZEL_OUTRACONV no código', /ZEL_OUTRACONV \|\| '1'\) !== '0'\) \{ try \{ const c2 = await nvConv\(env, r\.fone\)/.test(s) && /else if \(g2 && g2\.http === 200 && !viu\) sumiu/.test(s));
console.log(e ? e + ' errados' : '0 errados'); process.exit(e ? 1 : 0);
