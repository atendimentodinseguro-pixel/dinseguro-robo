// 17.75: central do Zap pega só os aceitos do Daycoval (dcy765) e devolve link/erro à nuvem
const fs = require('fs'), path = require('path'); const src = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
let er = 0; const T = (n, c) => { if (!c) { er++; console.log('ERRO:', n); } };
const i45 = src.indexOf('/* 17.45 (Stefany 17/12 18:39'), i75 = src.indexOf("/* 17.75: pedidos do DAYCOVAL já aceitos"), iBm = src.indexOf("if (location.host === 'go.botmaker.com') {", i45);
T('consumo dentro da central 17.45 (aba do Zap), antes do bloco do Botmaker', i75 > i45 && i75 < iBm);
T('só pega dcy765 com ficha', src.includes("if (!a || !a.dcy765 || !a.ficha ||"));
T('pedido nasce ficha_ok DAYCOVAL aceito', src.includes("tipo: 'cpf', estado: 'ficha_ok', banco: 'DAYCOVAL', bancoStefany: 'DAYCOVAL'") && src.includes("aceite: 1, parcBot: pc75"));
T('devolve em /dcy_res', src.includes("await fetch(N.base + '/dcy_res/' + N.seg, { method: 'POST', body: JSON.stringify(corpo) })"));
T('não troca de banco no robô', src.includes("function proxBanco1315(o, falhou) { if (o && o.z1775 && !+GM_getValue('v1775_off', 0)) return '';"));
T('versão', /const VERSAO(_1775)? = '17.75'/.test(src));
// o executor da aba do Daycoval aceita o pedido como nasce
const o = { tipo: 'cpf', estado: 'ficha_ok', banco: 'DAYCOVAL', ficha: { cpf: '1' }, aceite: 1, chk936: Date.now(), t: Date.now() };
const filtro = x => x && x.tipo === 'cpf' && x.estado === 'ficha_ok' && (x.chk936 || !(x.aceite || x.simGravar || x.aceitouSim) || Date.now() - (+x.t || 0) > 90000) && (x.tipo !== 'cpf' || x.aceite || x.simGravar || x.ab1086Done || Date.now() - (+x.t || 0) > 60000) && !(x.ex50 && !x.ex50Ok && (x.aceite || x.simGravar || x.aceitouSim)) && x.banco === 'DAYCOVAL' && x.ficha && x.ficha.cpf;
T('o executor do portal Daycoval pega o pedido 17.75 na hora', filtro(o));
T('o filtro do executor no código é o mesmo do teste', src.includes("const o = Object.values(AOd()).find(x => x && x.tipo === 'cpf' && x.estado === 'ficha_ok' && (x.chk936 || !(x.aceite || x.simGravar || x.aceitouSim) || Date.now() - (+x.t || 0) > 90000) && (x.tipo !== 'cpf' || x.aceite || x.simGravar || x.ab1086Done || Date.now() - (+x.t || 0) > 60000) && !(x.ex50 && !x.ex50Ok && (x.aceite || x.simGravar || x.aceitouSim)) && x.banco === 'DAYCOVAL' && x.ficha && x.ficha.cpf);"));
console.log('17.75:', er ? er + ' erro(s)' : 'ok'); process.exit(er ? 1 : 0);
