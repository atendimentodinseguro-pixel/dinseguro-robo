# gera a B1191 (troca parada porque o banco não achou o CEP: a nuvem digita de novo sozinha com outro endereço; e o CEP padrão do Espírito Santo passa a ser um que existe): aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1191.json
# uso: python3 tools/deploy/gera_b1191.py   ·   --ensaio /tmp/worker_b1191.js grava só a cópia trocada, para o teste
import json, os, sys
AQUI = os.path.dirname(os.path.abspath(__file__)); RAIZ = AQUI
while not os.path.exists(os.path.join(RAIZ, 'nuvem', 'worker.js')): RAIZ = os.path.dirname(RAIZ)
W = os.path.join(RAIZ, 'nuvem', 'worker.js'); J = os.path.join(RAIZ, 'tools', 'deploy', 'publicar', 'b1191.json')
ensaio = sys.argv[sys.argv.index('--ensaio') + 1] if '--ensaio' in sys.argv else ''
s = open(W, encoding='utf-8').read(); H = []
def t(v, n):
    global s
    k = s.count(v)
    if k != 1: raise SystemExit('trecho aparece %d vez(es): %s' % (k, v[:90]))
    s = s.replace(v, n); H.append([v, n])

# (1) o CEP padrão do Espírito Santo
t("DF: '70040010', ES: '29010000', PA: '66010000'", "DF: '70040010', ES: '29010002', PA: '66010000'")
t("const F2_CEP_GERAL902 = { '68900000': 'AP', '64000000': 'PI' };", "const F2_CEP_GERAL902 = { '68900000': 'AP', '64000000': 'PI', '29010000': 'ES' };")
t("const f2CepCap902 = (env, uf) => (String((env && env.B902) || '1') === '0' && F2_CEP_ANT902[uf]) || F2_CEP_CAP[uf];",
  "const f2CepCap902 = (env, uf) => (uf === 'ES' && !b1191On(env) && '29010000') || (String((env && env.B902) || '1') === '0' && F2_CEP_ANT902[uf]) || F2_CEP_CAP[uf];")
t("const endDdd = { zip_code: (typeof F2_CEP_CAP", "const endDdd = { zip_code: (D && D.b1191 === false && ufDdd === 'ES' && '29010000') || (typeof F2_CEP_CAP")

# (2) a troca parada no CEP volta sozinha com outro endereço
t("async function ajTroca1168(env, P, fone, d, cmd) {", r'''/* B1191 (chat principal 28/12/2026 22:11, caso real final 6183, DDD 27): a troca refeita passou na simulação do C6 e a digitação voltou 'Cep 29010-000 não Encontrado'. É o CEP padrão que a nuvem usa para cliente do Espírito Santo sem endereço no cadastro, e ele não existe na base (como o de Macapá e o de Teresina, B902 e B1168). Passa a ser 29010-002 (Avenida Jerônimo Monteiro, Centro). E a troca ganha a regra que o empréstimo novo, o aumento (B1130) e a renovação (B941) já têm (Stefany 09/12: CEP nunca para a digitação): recusou só pelo CEP, sem nada gravado → digita de novo sozinha, até 2 vezes, com outro CEP do cadastro do New Corban, ou o padrão da capital do DDD, ou um CEP do centro da capital achado na internet. Sempre do estado do DDD. B1191 = 0 desliga; contador b1191_cep */
const b1191On = env => String((env && env.B1191) || '1') !== '0';
async function cep1191(env, job) { const tel = so2(job.fone || job.foneP).replace(/^55(?=\d{10,11}$)/, ''), uf = F2_UF_DDD[tel.slice(0, 2)] || 'SP', cid = PORT_CAP[uf] || ''; const ruins = job.cepRuins1191 = [...new Set([].concat(job.cepRuins1191 || [], (job.end1168 || {}).zip_code || [], ...(job.ops || []).map(o => (String((o && o.erro) || '').match(/\d{5}-?\d{3}(?!\d)/g) || []).map(f2Cep8))).filter(Boolean))];
  const serve = async c8 => { if (!c8 || ruins.includes(c8)) return null; const I = await f2CepBusca(c8); return I && I.uf === uf ? Object.assign({ cep: c8 }, I) : null; }, pad = f2CepCap902(env, uf); let e = null, de = 'outro CEP do cadastro do New Corban'; try { e = await serve(await f2CepOutro(env, { cpf: so2(job.cpf), cepRuins: ruins })); } catch (x) {}
  if (!e) { e = await serve(pad); de = 'o CEP padrão da capital do DDD ' + tel.slice(0, 2) + ' (' + uf + ')'; }
  if (!e && cid) for (const rua of ['Getulio Vargas', 'Sete de Setembro', 'Quinze de Novembro', 'Centro']) { let L = null; try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 5000); const r = await fetch('https://viacep.com.br/ws/' + uf + '/' + encodeURIComponent(cid) + '/' + encodeURIComponent(rua) + '/json/', { signal: ac.signal }); clearTimeout(tm); if (r.ok) L = await r.json(); } catch (x) {} const B = (Array.isArray(L) ? L : []).filter(x => x && f2Cep8(x.cep) && String(x.uf || '').toUpperCase() === uf && x.logradouro && !ruins.includes(f2Cep8(x.cep))), y = B.find(x => /^centr/i.test(String(x.bairro || ''))) || B[0]; if (y) { e = { cep: f2Cep8(y.cep), endereco: y.logradouro, bairro: y.bairro, cidade: y.localidade, uf }; de = 'um CEP do centro de ' + cid + ' (' + uf + ')'; break; } }
  if (!e && pad && !ruins.includes(pad)) e = { cep: pad, uf };
  if (!e) return ''; job.cepN1191 = (+job.cepN1191 || 0) + 1; job.end1168 = { zip_code: e.cep, street: String(e.endereco || 'RUA PRINCIPAL').toUpperCase().slice(0, 60), number: '00', neighborhood: String(e.bairro || 'CENTRO').toUpperCase().slice(0, 60), city: String(e.cidade || cid).toUpperCase(), state: uf }; try { await cntMais(env, 'b1191_cep'); } catch (x) {} return de; }
async function ajTroca1168(env, P, fone, d, cmd) {''')
t("      if (job.estado === 'erro' && job.ext947 && D.erro947) {",
  "      if (D.cep1191 && (+job.cepN1191 || 0) < 2 && cepParou1168(job, ag)) { let de = ''; try { de = await D.cep1191(job); } catch (e) {} if (de) { job.estado = 'extrato'; job.extratoOk = 1; job.soExtrato = 0; job.ops = []; job.textos = []; job.enviados = 0; for (const k of ['erro', 'pacote', 'foraSo']) delete job[k]; await D.jobPoe(job); n++; try { await D.log('PORT …' + String(job.cpf).slice(-4) + ': B1191 o banco não achou o CEP (não é recusa) → digito de novo com ' + de); } catch (e) {} continue; } }   /* B1191 */\n"
  "      if (job.estado === 'erro' && job.ext947 && D.erro947) {")
t("dvAg: b948On(env) ? dvAg948 : null, solta1187:", "dvAg: b948On(env) ? dvAg948 : null, b1191: b1191On(env), cep1191: b1191On(env) ? job => cep1191(env, job) : null, solta1187:")

if ensaio: open(ensaio, 'w', encoding='utf-8').write(s)
else:
    open(W, 'w', encoding='utf-8').write(s); json.dump(H, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('b1191: %d trechos' % len(H))
