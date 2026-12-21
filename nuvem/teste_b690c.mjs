// Teste do B690c (troca do 2º benefício digitada pela nuvem, no benefício certo). uso: node --no-warnings nuvem/teste_b690c.mjs
import fs from 'node:fs';
const src = fs.readFileSync(new URL('./worker.js', import.meta.url).pathname, 'utf8');
let ok = 0, er = 0; const T = (n, c) => { if (c) ok++; else { er++; console.log('ERRO:', n); } };
// 1) a simulação da troca troca a ficha para o benefício pedido
const i = src.indexOf('if (opts.nb) { const nbK'), j = src.indexOf('/* B690c: troca do 2º benefício (job.nb)', i); const sw = src.slice(i, j);
const roda = (f, opts) => { const R = {}; const out = new Function('f', 'opts', 'R', sw + '; return f;')(f, opts, R); return { f: out, R }; };
const F = { beneficio: '1989798699', nome: 'MARIA TESTE', nascimento: '16/01/1956', cadastro: { cep: '1' }, conta: { completa: 1, banco: '104' }, contratos: [{ contrato: 'A1' }], especie: '41', outrosF: [{ beneficio: '1290254440', especie: '92', cadastro: undefined, nome: '', conta: { completa: 0 }, contratos: [{ contrato: 'X1' }, { contrato: 'X2' }] }] };
let r = roda(F, { nb: '1290254440' });
T('ficha vira a do 2º benefício', r.f.beneficio === '1290254440' && r.f.especie === '92' && r.f.contratos.length === 2 && r.R.nb2 === '1290254440');
T('mantém nome, endereço e conta da principal', r.f.nome === 'MARIA TESTE' && r.f.cadastro && r.f.cadastro.cep === '1' && r.f.conta.banco === '104');
T('não mexe na ficha original', F.beneficio === '1989798699' && F.contratos.length === 1);
r = roda(F, { nb: '1989798699' }); T('nb do principal = igual', r.f === F);
r = roda(F, {}); T('sem nb = igual', r.f === F);
let thr = null; try { new Function('f', 'opts', 'R', sw + '; return R;')(F, { nb: '999' }, {}); } catch (e) { thr = e; }
T('nb que não existe: para com motivo', (() => { const R = {}; try { new Function('f', 'opts', 'R', 'return (() => {' + sw + '})()')(F, { nb: '999' }, R); } catch (e) {} return /não está na ficha/.test(R.motivo || ''); })());
// 2) a digitação passa o nb e o aceite guarda/limpa
T('digitação passa job.nb', /fone: job\.fone \|\| null \}, job\.nb \? \{ nb: job\.nb \} : \{\}, ng9,/.test(src));
T('aceitou guarda/limpa o nb', /job\.so = b\.contratos\.map\(String\)\.slice\(0, 8\); if \(b\.nb\) job\.nb = String\(b\.nb\); else delete job\.nb;/.test(src));
T('amplia guarda/limpa o nb', /'sem contratos novos' \}; if \(b\.nb\) job\.nb = String\(b\.nb\); else delete job\.nb;/.test(src));
// 3) a ordem TROCA acha o benefício pelo registro b690
const k = src.indexOf('let nb690 = '), l = src.indexOf('/* B690c: contrato do OUTRO', k); const mp = src.slice(k, l);
const acha = async (cs, reg) => new Function('env', 'P', 'fone', 'cs', 'return (async () => {' + mp + '; return { nb690, cs690 }; })()')({ DB: { prepare: () => ({ bind: () => ({ first: async () => reg ? { v: JSON.stringify(reg) } : null }) }) } }, { fone: '5500999990000' }, '5500999990000', cs);
const reg = { res: [{ nb: '1290254440', itens: [{ tipo: 'port', contrato: 'X1' }, { tipo: 'port', contrato: 'X2' }] }] };
let a = await acha(['X1'], reg); T('contrato do 2º → nb do 2º', a.nb690 === '1290254440' && a.cs690.join() === 'X1');
a = await acha(['A1', 'X2'], reg); T('misturado → só os do 2º nesta ordem', a.nb690 === '1290254440' && a.cs690.join() === 'X2');
a = await acha(['A1'], reg); T('só do principal → sem nb', a.nb690 === '' && a.cs690.join() === 'A1');
a = await acha(['A1'], null); T('sem registro B690 → como antes', a.nb690 === '' && a.cs690.join() === 'A1');
T('portAcao recebe o nb', /contratos: cs690, aceite: String\(porque \|\| 'TROCA'\)\.slice\(0, 40\) \}, nb690 \? \{ nb: nb690 \} : \{\}\)\);/.test(src));
console.log(`B690c: ${ok} ok, ${er} erro(s)`); process.exit(er ? 1 : 0);
