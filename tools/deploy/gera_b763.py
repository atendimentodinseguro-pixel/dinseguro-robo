#!/usr/bin/env python3
# Gera tools/deploy/publicar/b763.json e aplica em nuvem/worker.js
# B763: cliente disse que DESBLOQUEOU → ordem de averbar do C6 ao robô SEMPRE (não só com AVERBE JÁ): AG DESBLOQ BNF / bloqueado /
#       consulta margem também entram — o robô 17.74 fica conferindo e clica no AVERBE JÁ assim que ele aparecer. Sem proposta no radar
#       → procura as C6 em andamento pelo CPF do atendimento.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append([
  "} catch (e) {} if (!ids.length) return '';",
  "} catch (e) {} if (!ids.length && String(env.B763 || '1') !== '0') { try { const P63 = await f2Pega(env, f.length === 13 ? f : String(fone)); const cpf63 = String((P63 && P63.cpf) || '').replace(/\\D/g, ''); if (/^\\d{11}$/.test(cpf63)) { const r63 = await ncReq2(env, 'GET', '/proposals?search=' + cpf63 + '&search_type=cpf&per_page=30'); for (const x of ((r63 && r63.data) || [])) { if (x && String(x.stage || '') === 'in_progress' && /C6/i.test(String((((x.proposal || {}).bank) || {}).name || '')) && !ids.includes(String(x.id))) ids.push(String(x.id)); } } } catch (e) {} }   /* B763: sem proposta no radar → C6 em andamento pelo CPF do atendimento */ if (!ids.length) return '';"
])
T.append([
  "if (/C6/i.test(bn) && /AVERBE\\s*J/i.test(sd) && nomeC) {",
  "const esp763 = String(env.B763 || '1') !== '0' && !/AVERBE\\s*J/i.test(sd) && /DESBLOQ|BLOQUEAD|CONSULTA\\s+MARGEM/i.test(sd);   /* B763 (Stefany 22/12 13:49–13:50: 'quando o cliente fala que desbloqueou tem que ir no C6 e pedir para o robô averbar no Autorizador na hora… o caso dela não caiu em AVERBE JÁ, mas tem que sempre conferir'): ainda em AG DESBLOQ BNF / bloqueado / consulta margem → a ordem vai do mesmo jeito; o robô 17.74 confere a cada 3 min (até 2 h) e clica no AVERBE JÁ quando aparecer */\n    if (/C6/i.test(bn) && (/AVERBE\\s*J/i.test(sd) || esp763) && nomeC) {"
])
T.append([
  "L.push({ id: 'av' + num + '_' + ag, num, nome: nomeC, banco: 'C6', cada: 120000, max: 20, fone: f, t: ag });",
  "L.push({ id: 'av' + num + '_' + ag, num, nome: nomeC, banco: 'C6', cada: esp763 ? 180000 : 120000, max: esp763 ? 40 : 20, fone: f, t: ag });   /* B763 */"
])
T.append([
  "C6 ' + num + ' está em AVERBE JÁ → a nuvem já mandou o ROBÔ clicar no AVERBE JÁ de 2 em 2 min, até 20 vezes.",
  "C6 ' + num + (esp763 ? ' ainda está em \"' + sd.slice(0, 40) + '\" no banco → a nuvem já mandou o ROBÔ conferir no Autorizador de 3 em 3 min (até 2 h) e clicar no AVERBE JÁ assim que ele aparecer (B763).' : ' está em AVERBE JÁ → a nuvem já mandou o ROBÔ clicar no AVERBE JÁ de 2 em 2 min, até 20 vezes.') + '"
])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b763.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'esp763' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
