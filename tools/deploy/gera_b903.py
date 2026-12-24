#!/usr/bin/env python3
# Gera tools/deploy/publicar/b903.json e aplica em nuvem/worker.js
# B903 (plantão do engenheiro 24/12, rodada das 12:53) — o Multicorban devolve a LISTA de benefícios e a nuvem não seguia para a ficha.
#   Medido pela B897 e pela B901 (log:flash e KV mc901_form, 24/12 13:12): a consulta por CPF (normal ou flash) volta { hash, code: 0 }
#   e, quando o CPF tem mais de uma linha de benefício, o hash é a lista, com um botão por linha:
#       onclick="consultMatricula(<matrícula>,'<órgão>')"  →  a tela põe a matrícula em dataConsult, o órgão em dataOrgao,
#       marca methodConsult = matricula e envia o MESMO formulário (/search/consult, mesmo methodOperation).
#   A nuvem lia só a ficha: flash "NÃO lida" (0 de 7 em 24/12), consulta normal "não respondeu" (B812/B747), 4 listas em 9 min.
#   Agora, igual ao robô do Chrome (regra 5.02): lê as linhas; só ATIVO conta; com o benefício do pedido (flash, conferência da
#   margem antes de digitar, margem menor e conta do Multicorban) escolhe a linha
#   desse benefício; sem ele, só segue quando existe UMA matrícula ativa (linhas repetidas da mesma matrícula: a de DDB mais nova);
#   pede a ficha pela matrícula e só aceita se o número do benefício da ficha for o da linha escolhida.
#   Mais de uma matrícula ativa, nenhuma ativa, benefício do pedido fora da lista ou ficha que não confere → nada lido, como antes.
#   Lista reconhecida não derruba mais a sessão nem repete a consulta (eram 2 consultas e 1 entrada nova por cliente).
#   Contadores b903_ficha_n / b903_ficha_f (ficha lida pela lista), b903_duvida_n / _f (sem escolha segura), b903_semficha_n / _f.
#   Nenhuma mensagem nova a cliente. B903 = 0 volta ao que era.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
AJUDA = r"""/* B903 (plantão 24/12): a consulta por CPF devolve a LISTA de benefícios (um botão consultMatricula(matrícula, órgão) por linha) → a nuvem escolhe a linha como o robô (só ATIVO; o benefício do pedido, ou a única matrícula ativa) e pede a ficha pela matrícula. B903 = 0 desliga */
function mcLinhas903(h) { const o = []; for (const m of String(h || '').matchAll(/<tr\b[\s\S]*?<\/tr>/gi)) { const t = m[0]; const c = t.match(/consultMatricula\(\s*['"]?(\d{5,12})['"]?\s*,\s*['"]([^'"<>]{0,40})['"]\s*\)/); if (!c) continue; const tx = t.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' '); const d = tx.match(/\b(\d{2})\/(\d{2})\/(\d{4})\b/); o.push({ mat: c[1].replace(/^0+/, ''), bruto: c[1], orgao: c[2], ativo: /(^|[^A-Za-zÀ-ÿ])ATIVO([^A-Za-zÀ-ÿ]|$)/.test(tx), ddb: d ? d[3] + d[2] + d[1] : '' }); } return o; }
function mcEscolhe903(L, nb) { const q = String(nb || '').replace(/\D/g, '').replace(/^0+/, ''); const at = (L || []).filter(x => x && x.ativo && x.mat); const c = q ? at.filter(x => x.mat === q) : at; if (!c.length || new Set(c.map(x => x.mat)).size !== 1) return null; return c.slice().sort((a, b) => String(b.ddb).localeCompare(String(a.ddb)))[0]; }
async function mcSegue903(env, h, op, c11, tk, diag) { const L = mcLinhas903(h); if (!L.length) return null; const modo = op === 'dataBase' ? 'n' : 'f'; const e = mcEscolhe903(L, diag && diag.nb); if (diag) { diag.lista = L.length; diag.escolheu = e ? 1 : 0; }
  if (!e) { if (diag) diag.msg = 'lista de ' + L.length + ' linha(s) sem escolha segura (' + L.filter(x => x.ativo).length + ' ativa(s))'; await cntMais(env, 'b903_duvida_' + modo); return { lista: L.length }; }
  let x2 = null; try { x2 = await mcPede(env, 'POST', '/search/consult', { methodOperation: op, methodConsult: 'matricula', versaoTela: 'v2', dataOrgao: e.orgao || 'inss', dataConsult: e.bruto, CPF: c11, _token: tk }, { 'X-CSRF-TOKEN': tk }, op === 'dataBase' ? 12000 : 15000); } catch (er) { if (diag) diag.erro = 'lista→ficha: ' + String((er && er.message) || er).slice(0, 60); }
  let j2 = null; try { j2 = JSON.parse((x2 && x2.tx) || ''); } catch (er) {}
  if (j2 && typeof j2.hash === 'string' && j2.hash.length > 500) { const R2 = mcLer(j2.hash); const nb2 = String(R2['Número Benefício'] || '').replace(/\D/g, '').replace(/^0+/, '');
    if (Object.keys(R2).length > 5 && nb2 && nb2 === e.mat) { try { const M = portMcLe(j2.hash); R2.__ctMc = M ? Object.keys(M).length : 0; } catch (er) {} if (diag && diag.querHash) diag.hash = j2.hash; if (diag) { diag.code = j2.code; diag.msg = ''; } await cntMais(env, 'b903_ficha_' + modo); return { lista: L.length, R: R2 }; }
    if (diag) diag.msg = 'lista→ficha: ' + (Object.keys(R2).length > 5 ? 'a ficha veio de outro benefício' : 'sem ficha (' + Object.keys(R2).length + ' rótulos)'); }
  else if (diag && !diag.erro) diag.msg = 'lista→ficha: http ' + (x2 ? x2.http : '-') + ' · code ' + (j2 ? j2.code : null);
  await cntMais(env, 'b903_semficha_' + modo); return { lista: L.length }; }
"""
T = [
["async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase';",
 AJUDA + "async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase';"],
["if (Object.keys(R).length > 5) return R; if (String((env && env.B901) || '1') !== '0') { try { await mcLista901(env, j.hash, op); } catch (e901) {} } }\n    if (op !== 'dataBase' && x && !x.fora) return null;",
 "if (Object.keys(R).length > 5) return R; let l903 = null; if (String((env && env.B903) || '1') !== '0') { try { l903 = await mcSegue903(env, j.hash, op, c11, tk, diag); } catch (e903) { l903 = null; } if (l903 && l903.R) return l903.R; } if (String((env && env.B901) || '1') !== '0') { try { await mcLista901(env, j.hash, op); } catch (e901) {} } if (l903 && l903.lista) return null;   /* B903: era a lista (a sessão está boa) → não entra de novo nem repete a consulta */ }\n    if (op !== 'dataBase' && x && !x.fora) return null;"],
["const RM = await mcFicha(env, so2(cpf).padStart(11, '0')); const br = String((RM && (RM['Margem disponível']",
 "const RM = await mcFicha(env, so2(cpf).padStart(11, '0'), undefined, { nb: String((f && f.beneficio) || '') });   /* B903: na lista, só a linha do benefício do pedido */ const br = String((RM && (RM['Margem disponível']"],
["const RM = await mcFicha(env, so2(P.cpf).padStart(11, '0')); if (!RM) { await f2Log(env, P, 'B812: o Multicorban não respondeu antes de digitar → segue'); return ''; }",
 "const RM = await mcFicha(env, so2(P.cpf).padStart(11, '0'), undefined, { nb: String((P.ficha || {}).beneficio || P.nb || '') });   /* B903 */ if (!RM) { await f2Log(env, P, 'B812: o Multicorban não respondeu antes de digitar → segue'); return ''; }"],
["try { RM = await mcFicha(env, so2(x.cpf).padStart(11, '0')); } catch (e) { await log(env, 'erro', String(x.fone).slice(-4) + ' Multicorban ' + String((e && e.message) || e).slice(0, 80)); } }",
 "try { RM = await mcFicha(env, so2(x.cpf).padStart(11, '0'), undefined, { nb: String((f && f.beneficio) || '') });   /* B903 */ } catch (e) { await log(env, 'erro', String(x.fone).slice(-4) + ' Multicorban ' + String((e && e.message) || e).slice(0, 80)); } }"],
["async function f2FlashNuvem(env, P) { const d = {}; let R = null;",
 "async function f2FlashNuvem(env, P) { const d = String((env && env.B903) || '1') !== '0' ? { nb: String((P && ((P.ficha || {}).beneficio || P.nb)) || '') } : {}; let R = null;"],
]
s = W.read_text(encoding='utf-8')
assert 'B903' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b903.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
