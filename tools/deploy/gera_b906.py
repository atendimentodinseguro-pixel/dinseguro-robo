#!/usr/bin/env python3
# Gera o arquivo de trechos da B906 e aplica em nuvem/worker.js
# B906 (plantão do engenheiro 24/12, rodada das 13:53) — consulta FLASH pela nuvem "NÃO lida · http 200 · code 1".
#   Medido em 24/12 13:35–13:54 (registro log:flash da B897), 3 clientes de um benefício só, 5 flashes: o Multicorban responde
#   { mensagem: "Não foram encontrado dados para essa solicitação.", code: 1 } quando a flash é pedida pelo CPF — e a consulta
#   normal do mesmo CPF, segundos depois, traz a ficha. O robô do Chrome sempre pediu a flash pela MATRÍCULA (número do benefício),
#   e a própria tela do Multicorban diz, na opção Matrícula, que o CPF é campo de apoio ("só preencha se a consulta não retornar nada").
#   A nuvem pedia as duas tentativas do mesmo jeito (pelo CPF). Em 4 dias: 6 flashes lidas em 37.
#   O que muda (sem gastar consulta a mais: continuam no máximo 2 por pedido, como a Stefany aprovou em 18/12):
#   (1) a 2ª tentativa (FLASH_FALHA, depois de a 1ª pelo CPF não ter sido lida) passa a ser pedida pela MATRÍCULA do benefício do
#       pedido, como o robô; a ficha só vale se o benefício dela for o do pedido. A 1ª tentativa continua igual (pelo CPF; lista de
#       benefícios → ficha pela matrícula, B903). Pedido sem o número do benefício: tudo como antes.
#   (2) a linha da falha passa a dizer o que o Multicorban respondeu (o campo "mensagem" não era lido) e "· pela matrícula".
#   (3) contadores b906_cpf_ok / b906_cpf_nao / b906_mat_ok / b906_mat_nao: com alguns dias dá para saber qual caminho lê.
#   Nenhuma mensagem nova a cliente. B906 = 0 volta ao que era.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase'; const c11 = String(cpf || '').replace(/\\D/g, '').padStart(11, '0'); for (let i = 0; i < 2; i++) {",
 "async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase'; const c11 = String(cpf || '').replace(/\\D/g, '').padStart(11, '0'); const b906 = String((env && env.B906) || '1') !== '0'; const m906 = b906 && op !== 'dataBase' && diag && diag.mat906 ? String(diag.mat906).replace(/\\D/g, '').replace(/^0+/, '') : '';   /* B906 (plantão 24/12): flash pedida pela MATRÍCULA do benefício, como o robô faz — pelo CPF o Multicorban respondia 'Não foram encontrado dados para essa solicitação' (code 1) em cliente que a consulta normal acha. Só na consulta paga e só quando quem chama manda a matrícula */ for (let i = 0; i < 2; i++) {"],
["{ methodOperation: op, methodConsult: 'cpf', versaoTela: 'v2', dataOrgao: 'inss', dataConsult: c11, CPF: c11, _token: tk }, { 'X-CSRF-TOKEN': tk }, op === 'dataBase' ? 0 : 15000);",
 "{ methodOperation: op, methodConsult: m906 ? 'matricula' : 'cpf', versaoTela: 'v2', dataOrgao: 'inss', dataConsult: m906 || c11, CPF: c11, _token: tk }, { 'X-CSRF-TOKEN': tk }, op === 'dataBase' ? 0 : 15000);"],
["(j && (j.message || j.msg || j.error) ? mcLimpa(env, String(j.message || j.msg || j.error)).slice(0, 200) : '') });",
 "(j && ((b906 && j.mensagem) || j.message || j.msg || j.error) ? mcLimpa(env, String((b906 && j.mensagem) || j.message || j.msg || j.error)).slice(0, 200) : '') });   /* B906: o Multicorban responde no campo 'mensagem' */"],
["if (diag && diag.querHash) diag.hash = j.hash;   /* a portabilidade lê a tabela de empréstimos da mesma ficha (portMcLe) */ if (Object.keys(R).length > 5) return R; let l903 = null;",
 "if (diag && diag.querHash) diag.hash = j.hash;   /* a portabilidade lê a tabela de empréstimos da mesma ficha (portMcLe) */ if (Object.keys(R).length > 5) { if (!m906) return R; const nb906 = String(R['Número Benefício'] || '').replace(/\\D/g, '').replace(/^0+/, ''); if (!nb906 || nb906 === m906) return R; if (diag) diag.msg = 'a ficha veio de outro benefício'; return null;   /* B906: pedida pela matrícula, só vale a ficha do benefício pedido; consulta paga não repete */ } let l903 = null;"],
["async function f2FlashNuvem(env, P) { const d = String((env && env.B903) || '1') !== '0' ? { nb: String((P && ((P.ficha || {}).beneficio || P.nb)) || '') } : {}; let R = null; const t0 = Date.now();",
 "async function f2FlashNuvem(env, P) { const d = String((env && env.B903) || '1') !== '0' ? { nb: String((P && ((P.ficha || {}).beneficio || P.nb)) || '') } : {}; const b906 = String((env && env.B906) || '1') !== '0'; const nb906 = String((P && ((P.ficha || {}).beneficio || P.nb)) || '').replace(/\\D/g, '').replace(/^0+/, ''); const m906 = b906 && P && P.flash2 && nb906.length >= 6 ? nb906 : ''; if (m906) d.mat906 = m906;   /* B906 (plantão 24/12): a 2ª tentativa da flash (FLASH_FALHA) vai pela MATRÍCULA do benefício do pedido, como o robô; a 1ª continua pelo CPF. Continuam no máximo 2 consultas pagas por pedido. B906 = 0 desliga */ let R = null; const t0 = Date.now();"],
["' · code ' + d.code + ' · ' + String(d.msg || d.erro || '').slice(0, 90)));\n",
 "' · code ' + d.code + ' · ' + String(d.msg || d.erro || '').slice(0, 90)) + (m906 ? ' · pela matrícula' : '')); if (b906) { try { await cntMais(env, 'b906_' + (m906 ? 'mat' : 'cpf') + (R ? '_ok' : '_nao')); } catch (e906) {} }   /* B906: qual caminho lê a flash */\n"],
["' flash sem ficha · http ' + d.http + ' · code ' + d.code +",
 "' flash sem ficha' + (d.mat906 ? ' (pela matrícula)' : '') + ' · http ' + d.http + ' · code ' + d.code +"],
]
s = W.read_text(encoding='utf-8')
assert 'B906' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / (sys.argv[1] if len(sys.argv) > 1 else 'tools/deploy/publicar/b906.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest)
