// Robô 17.82 — DAYCOVAL: o pedido que a nuvem manda ao robô (B765 / 17.75) passa pelas travas que a rotina do portal roda antes de digitar.
// Defeito visto ao vivo em 23/12 08:25: o pedido nascia sem `telefone_origem` e a trava do telefone (4.04) recusava na hora.
// Roda o código REAL do robô (trechos cortados do dinseguro-core.js) num mundo de mentira. Sem cliente, sem rede. CPF e telefone falsos.
const fs = require('fs'), path = require('path');
const core = fs.readFileSync(path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
let ok = 0, er = 0; const T = (n, c, x) => { if (c) ok++; else { er++; console.log('ERRADO:', n, x === undefined || x === false ? '' : x); } };
const t0 = Date.UTC(2026, 11, 23, 11, 0, 0);

// ---------- (d) Daycoval: o pedido da nuvem passa pelas travas que a rotina do portal roda antes de digitar ----------
// Roda de verdade: (1) o trecho da central que cria o pedido 17.75; (2) bancoErrado e telefoneErrado, as duas travas do "Fazer tudo".
{
  const ini = core.indexOf('/* 17.75: pedidos do DAYCOVAL já aceitos (B765)'), fim = core.indexOf('} catch (e75) {}', ini);
  T('achei o trecho que cria o pedido do Daycoval', ini > 0 && fim > ini);
  const cria = new Function('GM_getValue', 'GM_setValue', 'FL', 'ok85', 'diario', core.slice(ini, fim) + '} catch (e75) { throw e75; }');
  const G = {}; const g = (k, d) => (k in G ? G[k] : d), s = (k, v) => { G[k] = v; };
  const FL = { aceitos: [{ t: t0, dcy765: 1, fone: '5511999990000', cpf: '12345678909', nome: 'Cliente Teste', especie: '32', idade: 50, liberado: '5.000,00', parcela: '120,00', prazo: 108, margem: 120.5, ficha: { nome: 'CLIENTE TESTE', mae: 'MAE TESTE', nascimento: '01/01/1976', beneficio: '1234567890', uf: '', cidade: '', cep: '' }, conta: null }] };
  let erroCria = ''; try { cria(g, s, FL, [], () => {}); } catch (e) { erroCria = String(e && e.message || e); }
  const O = G.auto_ordens || {}; const o = Object.values(O)[0];
  T('a central cria o pedido sem erro', !erroCria && !!o, erroCria);
  T('o pedido nasce pronto para a aba do Daycoval (ficha_ok, DAYCOVAL, aceito)', !!o && o.estado === 'ficha_ok' && o.banco === 'DAYCOVAL' && o.aceite === 1 && !!o.z1775);
  const iB = core.indexOf('  function bancoErrado(f, tela) {'), fB = core.indexOf('\n  }', iB) + 4;
  const iT = core.indexOf('  function telefoneErrado(f) {'), fT = core.indexOf('\n  }', iT) + 4;
  const travas = new Function('zapDoCpf', "const RESERVA = { QUEROMAIS: ['DAYCOVAL'], DAYCOVAL: [] }; const INVALIDEZ = ['04', '06', '32', '33', '34', '51', '83', '92'];\n" + core.slice(iB, fB) + '\n' + core.slice(iT, fT) + '\nreturn { bancoErrado, telefoneErrado };');
  const TR = travas(() => '');
  const f = o ? JSON.parse(JSON.stringify(o.ficha)) : {};
  T('trava do banco: a ficha do pedido passa na tela do Daycoval', o && TR.bancoErrado(f, 'daycoval') === '', o && TR.bancoErrado(f, 'daycoval'));
  T('trava do telefone: a ficha do pedido PASSA (era aqui que todo Daycoval da nuvem morria)', o && TR.telefoneErrado(f) === '', o && TR.telefoneErrado(f));
  T('o telefone vai sem o 55, com DDD e 9 dígitos', f.telefone === '11999990000', f.telefone);
  const semMarca = Object.assign({}, o ? o.ficha : {}, { telefone_origem: '' });
  T('a trava continua valendo para ficha sem a marca (não afrouxei a regra do telefone)', /TELEFONE NÃO CONFERIDO/.test(TR.telefoneErrado(semMarca)));
  T('se o robô conhece outro WhatsApp do mesmo CPF, vale o do chat (regra 6.10 mantida)', (() => { const T2 = travas(() => '11988887777'); const f2 = JSON.parse(JSON.stringify(o.ficha)); return T2.telefoneErrado(f2) === '' && f2.telefone === '11988887777'; })());
  // pedido repetido da mesma hora não é criado duas vezes
  const antes = JSON.stringify(G.auto_ordens); cria(g, s, FL, [], () => {}); T('o mesmo pedido (mesma hora) não é recriado', JSON.stringify(G.auto_ordens) === antes);
}

T('versão do robô 17.82 ou mais nova', /const VERSAO = '(17\.(8[2-9]|9\d)|1[89]\.\d\d)';/.test(core));
T('a 17.81 continua marcada', /VERSAO_1781 = '17\.81'/.test(core));
console.log('teste_robo_1782:', ok, 'certos ·', er, 'errados'); process.exit(er ? 1 : 0);
