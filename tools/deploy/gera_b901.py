#!/usr/bin/env python3
# Gera tools/deploy/publicar/b901.json e aplica em nuvem/worker.js
# B901 (plantão do engenheiro 24/12, rodada das 12:53) — SÓ MEDIÇÃO, 2ª parte da B897.
#   Achado pela B897 (log:flash, 3 de 3): a consulta do Multicorban por CPF devolve { hash, code: 0 } e o hash NÃO é a ficha:
#   é a LISTA de benefícios do CPF (Matrícula, Nome, CPF, Valor, Espécie, DDB, Situação) com um botão "Consultar" em cada linha.
#   O robô do Chrome clica no "Consultar" da linha (4.20d: "um benefício só → abre o detalhe; vários → lista"); a nuvem não sabe
#   dar esse passo (mcLer não acha rótulos → "não lida"), nem na flash nem na consulta normal (B747/B812 "não respondeu").
#   Para dar o passo é preciso saber o que o botão faz. Esta medição guarda, SEM dado de cliente:
#   (1) no log:flash, 1 linha a cada 30 min por modo: o esqueleto da 1ª linha da lista (marcas e atributos; textos viram #tN/#dN,
#       números viram 9, nomes viram #NOME), os formulários e o começo dos scripts que vierem junto;
#   (2) no KV mc901_form (1 vez a cada 6 h, na entrada do Multicorban, sem chamada a mais): os arquivos de script da tela de
#       consulta e os trechos da página em volta de search/consult, methodConsult, matricula e Consultar.
#   Contadores b901_lista_n (consulta normal) e b901_lista_f (flash): quantas vezes a lista veio.
#   Não muda nada do fluxo nem manda nada a cliente. B901 = 0 desliga.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
AJUDA = r"""/* B901 (plantão 24/12): só medição — a consulta por CPF devolve a LISTA de benefícios (botão "Consultar" por linha) em vez da ficha; guarda o esqueleto da linha e da tela, sem dado de cliente. B901 = 0 desliga */
const mcMasc901 = (env, t) => mcLimpa(env, String(t || '')).replace(/[A-Za-z9+\/_-]{32,}/g, m => '<' + m.length + '>');
function mcAtr901(env, nome, v) { v = String(v || ''); const x = v.trim(); if (/^(title|alt|placeholder|value|aria-label|data-.*(nome|name|cliente|titular|cpf|benef).*)$/i.test(String(nome)) && !/^Consultar$/i.test(x) && !/^[a-z_.\/-]{0,30}$/.test(x)) return /^\d+$/.test(x) ? '#d' + x.length : '#t' + x.length;
  return mcMasc901(env, v).replace(/(['"]|&quot;|&#39;|&apos;)(.*?)\1/g, (m, q, y) => q + (/^[a-z_.\/-]{0,30}$/.test(y) || /^9{1,20}$/.test(y) ? y : '#t' + y.length) + q).replace(/[A-ZÀ-Ý]{2,}(?:\s+(?:[A-ZÀ-Ý]{2,}|D[AEO]S?|E))+/g, '#NOME'); }
function mcEsq901(env, html) { let s = String(html || '').replace(/<!--[\s\S]*?-->/g, '');
  s = s.replace(/>([^<]*)</g, (m, t) => { const x = t.replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(); return '>' + (!x ? '' : /^Consultar$/i.test(x) ? 'Consultar' : /^\d+$/.test(x) ? '#d' + x.length : /^\d{2}\/\d{2}\/\d{4}$/.test(x) ? '#data' : '#t' + x.length) + '<'; });
  s = s.replace(/([\w:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g, (m, nome, v1, v2) => nome + '="' + mcAtr901(env, nome, v1 != null ? v1 : v2).replace(/"/g, "'") + '"');
  return s.replace(/\s+/g, ' ').trim(); }
function mcForm901(env, h, tk) { h = String(h || ''); if (tk && String(tk).length > 5) h = h.split(String(tk)).join('<token>'); const o = { t: Date.now(), tam: h.length, srcs: [...h.matchAll(/<script[^>]*\ssrc=["']([^"']+)["']/gi)].map(m => mcMasc901(env, m[1]).slice(0, 140)).slice(0, 40), trechos: [] }; const vistos = [];
  for (const re of [/search\/consult/g, /methodConsult/g, /matricula/gi, /Consultar/g, /methodOperation/g]) { let n = 0; for (const m of h.matchAll(re)) { if (n >= 2 || o.trechos.length >= 9) break; if (vistos.some(p => Math.abs(p - m.index) < 500)) continue; vistos.push(m.index); n++; o.trechos.push(String(re.source).replace(/\\/g, '') + ' @' + m.index + ': ' + mcMasc901(env, h.slice(Math.max(0, m.index - 260), m.index + 460)).replace(/[A-ZÀ-Ý]{2,}(?:\s+(?:[A-ZÀ-Ý]{2,}|D[AEO]S?|E))+/g, '#NOME').replace(/\s+/g, ' ')); } }
  return o; }
async function mcLista901(env, h, op) { h = String(h || ''); const linhas = [...h.matchAll(/<tr\b[\s\S]*?<\/tr>/gi)].map(m => m[0]).filter(t => />\s*Consultar\s*</i.test(t)); if (!linhas.length) return 0;
  const modo = op === 'dataBase' ? 'n' : 'f'; await cntMais(env, 'b901_lista_' + modo); const k = 'mc901_l_' + modo; if (await kvGet1438(env, k)) return linhas.length; await kvPut1438(env, k, String(Date.now()), { expirationTtl: 1800 });
  const formas = [...h.matchAll(/<form[^>]*>/gi)].map(m => mcEsq901(env, m[0]).slice(0, 220)).slice(0, 3); const scr = [...h.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map(m => mcMasc901(env, m[1]).replace(/[A-ZÀ-Ý]{2,}(?:\s+(?:[A-ZÀ-Ý]{2,}|D[AEO]S?|E))+/g, '#NOME').replace(/\s+/g, ' ').trim().slice(0, 600)).filter(Boolean).slice(0, 2);
  const cab = ((h.match(/<thead[\s\S]*?<\/thead>/i) || [''])[0].match(/<th[^>]*>([^<]*)/gi) || []).map(x => x.replace(/<[^>]*>/, '').trim()).filter(x => /^[A-Za-zÀ-ÿ .\/º-]{2,30}$/.test(x)).slice(0, 12).join('|');
  const linha = 'lista de benefícios (' + (modo === 'n' ? 'consulta normal' : 'flash') + ') · ' + linhas.length + ' linha(s) com Consultar · ' + h.length + ' letras' + (cab ? ' · colunas ' + cab : '') + ' · linha 1: ' + mcEsq901(env, linhas[0]).slice(0, 1600) + (formas.length ? ' · formulários: ' + formas.join(' ') : '') + (scr.length ? ' · script: ' + scr.join(' ¦ ') : '');
  const v = JSON.parse((await kvGet1438(env, 'log:flash')) || '[]'); v.push(new Date(Date.now() - 3 * 3600000).toISOString().slice(11, 19) + ' ' + linha); await kvPut1438(env, 'log:flash', JSON.stringify(v.slice(-200)), { expirationTtl: 3 * 86400 }); return linhas.length; }
"""
T = [
["async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase';",
 AJUDA + "async function mcFicha(env, cpf, modo, diag) { const op = modo || 'dataBase';"],
["if (Object.keys(R).length > 5) return R; }\n    if (op !== 'dataBase' && x && !x.fora) return null;",
 "if (Object.keys(R).length > 5) return R; if (String((env && env.B901) || '1') !== '0') { try { await mcLista901(env, j.hash, op); } catch (e901) {} } }\n    if (op !== 'dataBase' && x && !x.fora) return null;"],
["  const c = ck(); await kvPut1438(env, 'mc_ck', c, { expirationTtl: 1200 }); await kvPut1438(env, 'mc_tk', (h2.match(",
 "  if (String((env && env.B901) || '1') !== '0') { try { let a901 = null; try { a901 = JSON.parse((await kvGet1438(env, 'mc901_form')) || 'null'); } catch (e) {} if (!(a901 && Date.now() - (+a901.t || 0) < 6 * 3600000)) await kvPut1438(env, 'mc901_form', JSON.stringify(mcForm901(env, h2, (h2.match(/<meta[^>]*name=[\"']csrf-token[\"'][^>]*content=[\"']([^\"']+)/) || [])[1] || '')).slice(0, 14000), { expirationTtl: 3 * 86400 }); } catch (e901) {} }   /* B901: só medição — esqueleto da tela de consulta, 1 vez a cada 6 h */\n  const c = ck(); await kvPut1438(env, 'mc_ck', c, { expirationTtl: 1200 }); await kvPut1438(env, 'mc_tk', (h2.match("],
]
s = W.read_text(encoding='utf-8')
assert 'B901' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b901.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
