// Teste SEM ENVIO do B902 (plantão do engenheiro 24/12): o CEP geral de Macapá (68900-000) não existe mais — o banco recusa.
// O CEP padrão do Amapá muda e, na troca, ficha com o CEP geral vale como "sem endereço". Dados inventados.
// uso: node --no-warnings nuvem/teste_b902.mjs   (W8SRC=arquivo para testar outra cópia do worker)
process.env.TZ = 'America/Sao_Paulo';
import fs from 'node:fs';
import os from 'node:os';
const SRC = process.env.W8SRC || new URL('./worker.js', import.meta.url).pathname;
const fonte = fs.readFileSync(SRC, 'utf8'); const TEM = /f2CepCap902/.test(fonte);
const src = fonte.replace('export default {', 'const WORKER8 = {') + '\nexport { portDadosCli, portCorpo, F2_CEP_CAP, F2_UF_DDD' + (TEM ? ', f2CepCap902' : '') + ' };\n';
const tmp = os.tmpdir() + '/worker_b902_teste_' + process.pid + '.mjs'; fs.writeFileSync(tmp, src); const W = await import(tmp); try { fs.unlinkSync(tmp); } catch (e) {}
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : JSON.stringify(i).slice(0, 700)); } };
const NOVO = '68900073', VELHO = '68900000';
const Dd = (ficha, liga) => Object.assign({ fichaDig: () => ficha, contaDe: () => ({ bc: '104', ag: '0001', ct: '123456', dv: '1', tipo: 'CC', origem: 'conta inventada' }), login: () => 'usuario.inventado' }, liga === undefined ? {} : { b902: liga });
const R0 = () => ({ _f: {}, _F: { cpf: '11144477735', nasc: '1960-01-01', renda: 2000, esp: 41, benef: '1234567890', nome: 'FULANA DE TAL' } });
const fichaDe = (cep, uf, cidade) => ({ nome: 'FULANA DE TAL', cep, uf, cidade, endereco: 'RUA INVENTADA', numero: '10', bairro: 'BAIRRO INVENTADO', sexo: 'F', mae: 'MAE INVENTADA' });
const L = [{ token: 'tok-inventado', contrato: '111', troco: 100 }];
const cepC6 = X => W.portCorpo(Dd({}), 'C6', L, X, 'idem-inventado').corpo.address;
const cepFacta = X => { try { const c = W.portCorpo(Dd({}), 'FACTA', L, X, 'idem-inventado').corpo; return JSON.stringify(c); } catch (e) { return 'erro ' + e.message; } };
// 1) tabela do CEP padrão
T('A01 todo CEP padrão tem 8 dígitos e as 27 UFs estão na tabela', Object.keys(W.F2_CEP_CAP).length === 27 && Object.values(W.F2_CEP_CAP).every(c => /^\d{8}$/.test(c)), W.F2_CEP_CAP);
T('A02 o DDD 96 é do Amapá', W.F2_UF_DDD['96'] === 'AP', W.F2_UF_DDD['96']);
T('A03 o padrão do Amapá não é mais o CEP geral que o banco recusa', W.F2_CEP_CAP.AP === NOVO, W.F2_CEP_CAP.AP);
T('A04 os outros estados ficam iguais', W.F2_CEP_CAP.SP === '01001000' && W.F2_CEP_CAP.PA === '66010000' && W.F2_CEP_CAP.AC === '69900000' && W.F2_CEP_CAP.RR === '69301000' && W.F2_CEP_CAP.TO === '77001002', W.F2_CEP_CAP);
if (TEM) { T('A05 ligado: Amapá novo; desligado: Amapá antigo; outros iguais nos dois', W.f2CepCap902({}, 'AP') === NOVO && W.f2CepCap902({ B902: '1' }, 'AP') === NOVO && W.f2CepCap902({ B902: '0' }, 'AP') === VELHO && W.f2CepCap902({ B902: '0' }, 'SP') === '01001000' && W.f2CepCap902({}, 'SP') === '01001000' && W.f2CepCap902({}, 'ZZ') === undefined, [W.f2CepCap902({}, 'AP'), W.f2CepCap902({ B902: '0' }, 'AP')]); } else T('A05 (base) falta o conserto', false);
// 2) troca: caso real — ficha com o CEP geral de Macapá, celular do Amapá
for (const liga of [undefined, true]) { const X = W.portDadosCli(Dd(fichaDe(VELHO, 'AP', 'MACAPA'), liga), R0(), '5596900000001'); const a = cepC6(X);
  T('B01 [' + liga + '] ficha com o CEP geral → vale como sem endereço', X.endFicha === null && !X.erro, X.endFicha);
  T('B02 [' + liga + '] o C6 recebe o CEP novo de Macapá, cidade e UF certas', a.zip_code === NOVO && a.state === 'AP' && /MACAP/i.test(String(a.city)) && X.ufDdd === 'AP', a);
  T('B03 [' + liga + '] a FACTA também não recebe o CEP geral', !new RegExp(VELHO).test(cepFacta(X)), cepFacta(X).slice(0, 300)); }
{ const X = W.portDadosCli(Dd(fichaDe(VELHO, 'AP', 'MACAPA'), false), R0(), '5596900000001'); const a = cepC6(X);
  T('B90 desligado: tudo como antes (ficha vale, CEP geral vai ao banco, padrão antigo)', !!X.endFicha && X.endFicha.zip_code === VELHO && a.zip_code === VELHO && X.endDdd.zip_code === VELHO, { f: X.endFicha, d: X.endDdd }); }
// 3) ficha SEM endereço, celular do Amapá → padrão novo
{ const X = W.portDadosCli(Dd({ nome: 'FULANA DE TAL' }), R0(), '5596900000001'); T('C01 sem endereço na ficha → padrão novo do Amapá', X.endFicha === null && X.endDdd.zip_code === NOVO && cepC6(X).zip_code === NOVO, X.endDdd);
  const Y = W.portDadosCli(Dd({ nome: 'FULANA DE TAL' }, false), R0(), '5596900000001'); T('C90 desligado: padrão antigo', Y.endDdd.zip_code === VELHO, Y.endDdd); }
// 4) ficha com CEP de rua do Amapá → fica como está
for (const liga of [undefined, false]) { const X = W.portDadosCli(Dd(fichaDe('68901050', 'AP', 'MACAPA'), liga), R0(), '5596900000001'); const a = cepC6(X);
  T('D01 [' + liga + '] CEP de rua continua valendo, com a rua e o número da ficha', !!X.endFicha && a.zip_code === '68901050' && a.street === 'RUA INVENTADA' && a.number === '10', a); }
// 5) outros estados: nada muda, ligado ou desligado
for (const liga of [undefined, false]) { const X = W.portDadosCli(Dd(fichaDe('30130000', 'MG', 'BELO HORIZONTE'), liga), R0(), '5531900000001'); const a = cepC6(X);
  T('E01 [' + liga + '] MG com CEP na ficha: igual', a.zip_code === '30130000' && a.state === 'MG' && X.endDdd.zip_code === '30110000', { a, d: X.endDdd });
  const Z = W.portDadosCli(Dd({ nome: 'FULANA DE TAL' }, liga), R0(), '5511900000001'); T('E02 [' + liga + '] SP sem endereço: padrão de sempre', Z.endDdd.zip_code === '01001000' && Z.endDdd.state === 'SP', Z.endDdd); }
// 6) ficha com o CEP geral de Macapá e celular de outro estado → o C6 já usava o padrão do DDD; continua
{ const X = W.portDadosCli(Dd(fichaDe(VELHO, 'AP', 'MACAPA')), R0(), '5511900000001'); const a = cepC6(X); T('F01 CEP geral + celular de SP: padrão de SP, nunca o CEP geral', a.zip_code === '01001000' && a.state === 'SP' && X.endFicha === null, a); }
// 7) sem celular ou sem conta: os erros de sempre
{ const X = W.portDadosCli(Dd(fichaDe(VELHO, 'AP', 'MACAPA')), R0(), ''); T('G01 sem celular: erro de sempre', /celular/.test(String(X.erro)), X); }
console.log('teste_b902: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
