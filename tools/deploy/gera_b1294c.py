#!/usr/bin/env python3
# Gera tools/deploy/publicar/b1294c.json (--json --publicar) e aplica em nuvem/worker.js
# B1294c — A DATA DE INÍCIO DO BENEFÍCIO ESTÁ NA TELA DA VERSÃO 1 DO MULTICORBAN
#
# A ficha que a nuvem lê (Versão 2) não tem o campo DIB: só nascimento, DDB e data do extrato (visto em 30/12 07:27). A Versão 1 tem, é a que o robô lê. A nuvem pede a Versão 1 pelo número do benefício (consulta normal, sem custo) e lê o campo DIB na página.
# B1294 = 0 desliga tudo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

h('/* o início na página do Multicorban: o rótulo DIB (ou \'início do benefício\') até o próximo rótulo; campo em branco não pega a data do vizinho */\nconst pag1294 = h => { h = String(h || \'\'); for (const m of h.matchAll(/>\\s*(?:DIB|(?:data\\s+(?:d[eo]\\s+)?)?in[ií]cio\\s+(?:d[eo]\\s+)?benef[ií]cio)\\b[^<]{0,12}</gi)) { const x = h.slice(m.index + m[0].length - 1, m.index + m[0].length + 400).replace(/^<\\/[a-z0-9]+>/i, \'\').split(/<(?:small|label|th|dt|p)[\\s>]|\\bDDB\\b/i)[0], d = data1294((x.match(/\\svalue=["\']([^"\']*)["\']/i) || [])[1]) || data1294(x.replace(/<[^>]*>/g, \' \')); if (d) return d; } return \'\'; };\n',
  '/* o início na página do Multicorban: o valor logo depois do rótulo DIB (ou \'início do benefício\'), no campo ou no texto; em branco não pega a data do vizinho */\nconst pag1294 = h => { h = String(h || \'\'); for (const m of h.matchAll(/>\\s*(?:DIB|(?:data\\s+(?:d[eo]\\s+)?)?in[ií]cio\\s+(?:d[eo]\\s+)?benef[ií]cio)\\b([^<]{0,60})</gi)) { let d = data1294(m[1]); if (d) return d; const p = h.slice(m.index + m[0].length - 1, m.index + m[0].length + 900).replace(/<input\\b[^>]*>/gi, t => \'|\\u0001\' + ((t.match(/\\svalue=["\']([^"\']*)["\']/i) || [])[1] || \'\') + \'|\').replace(/<[^>]*>/g, \'|\').replace(/&nbsp;/g, \' \').split(\'|\').map(x => x.trim()); for (const x of p) { if (!x || x === \':\') continue; d = data1294(x); if (d) return d; break; } } return \'\'; };\n/* a página da Versão 1 do Multicorban, pelo número do benefício: é a que tem o campo DIB (a Versão 2, que a nuvem lê no resto, não tem). Consulta normal, sem custo */\nasync function mcTela1294(env, nb, cpf) { for (let i = 0; i < 2; i++) { let tk = String((await kvGet1438(env, \'mc_tk\')) || \'\'); const ck = String((await kvGet1438(env, \'mc_ck\')) || \'\'); if (!(tk && ck.length > 8)) { if (!(await mcEntra(env))) return \'\'; tk = String((await kvGet1438(env, \'mc_tk\')) || \'\'); }\n    let j = null; try { const x = await mcPede(env, \'POST\', \'/search/consult\', { methodOperation: \'dataBase\', methodConsult: \'matricula\', versaoTela: \'v1\', dataOrgao: \'inss\', dataConsult: nb, CPF: cpf, _token: tk }, { \'X-CSRF-TOKEN\': tk }, 15000); j = JSON.parse((x && x.tx) || \'\'); } catch (e) {} if (j) return typeof j.hash === \'string\' ? j.hash : \'\'; await kvPut1438(env, \'mc_ck\', \'0\', { expirationTtl: 60 }); await kvPut1438(env, \'mc_tk\', \'\', { expirationTtl: 60 }); } return \'\'; }\n')
h("const k = 'dib1294b:' + nb, dg = { nb, querHash: 1 }, g = String((await kvGet1438(env, k)) || '');",
  "const k = 'dib1294c:' + nb, g = String((await kvGet1438(env, k)) || '');")
h("  let R = null; try { R = await Promise.race([mcFicha(env, c, 'dataBase', dg), new Promise(r => setTimeout(() => r(null), 20000))]); } catch (e) {} const nb2 = String((R && R['Número Benefício']) || '').replace(/\\D/g, '').replace(/^0+/, ''); let x = ''; if (R && (!nb2 || nb2 === nb)) { const r = Object.keys(R).find(y => /^(DIB|(data (d[eo] )?)?in[ií]cio( (d[eo] )?benef[ií]cio)?)$/i.test(String(y).trim()) && data1294(R[y])); x = r ? data1294(R[r]) : pag1294(dg.hash); }\n",
  "  let h = ''; try { h = await Promise.race([mcTela1294(env, nb, c), new Promise(r => setTimeout(() => r(''), 25000))]); } catch (e) {} const dele = !!h && new RegExp('(?:^|\\\\D)0*' + nb + '(?!\\\\d)').test(h.replace(/(\\d)[.-](?=\\d)/g, '$1')), x = dele ? pag1294(h) : '';\n")
h("'não achei a data de início no Multicorban' + (R ? nb2 && nb2 !== nb ? ' (a ficha é de outro benefício)' : diz1294(env, R, dg.hash) : ' (sem ficha)')",
  "'não achei a data de início no Multicorban' + diz1294(env, h, dele)")
h("/* sem a data: diz como o campo veio, com os números trocados por 9, ou quais rótulos da ficha têm data */\nconst diz1294 = (env, R, h) => { try { const t = String(h || ''), i = t.search(/>\\s*DIB\\b/); return i >= 0 ? ' · o campo: ' + mcMasc901(env, t.slice(i + 1, i + 170)).replace(/\\s+/g, ' ') : ' · sem o rótulo DIB; com data: ' + Object.keys(R || {}).filter(k => data1294(R[k])).slice(0, 12).join(', '); } catch (e) { return ''; } };\n",
  "/* sem a data: diz como o campo veio, com os números trocados por 9 */\nconst diz1294 = (env, h, dele) => { try { const t = String(h || ''), i = t.search(/>\\s*DIB\\b/); return !t ? ' (sem página)' : !dele ? ' (a página não é deste benefício · ' + t.length + ' letras)' : i >= 0 ? ' · o campo: ' + mcMasc901(env, t.slice(i + 1, i + 220)).replace(/\\s+/g, ' ') : ' · página de ' + t.length + ' letras sem o rótulo DIB'; } catch (e) { return ''; } };\n")

def main():
    s = W.read_text(encoding='utf-8')
    assert 'mcTela1294' not in s, 'o worker já tem a B1294C: gere a partir do arquivo limpo'
    n0 = len(s)
    assert not any(ord(c) < 32 and c not in '\n\t\r' for x in T for c in x[1]), 'caractere de controle num trecho'
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:110])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b1294c.json' if '--publicar' in sys.argv else 'hunks-b1294c.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
