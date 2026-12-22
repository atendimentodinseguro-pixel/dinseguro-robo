#!/usr/bin/env python3
# Gera tools/deploy/hunks-aummot.json e aplica em nuvem/worker.js (engenheiro 22/12): a linha B675 diz o motivo exato e deixa de virar falha falsa.
# Para publicar: copiar o arquivo para tools/deploy/publicar/aummot.json no ramo main.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["especie: f.especie || f.esp, ddb: f.ddb }); if (!r.ok) return false;\n  const old = await aumLe(env, x.fone); if (old && !['fim', 'nao'].includes(old.st) && Date.now() - (+old.tMod || 0) < 30 * 86400000) return false;\n  const A = aumNovo(env, x, f, r, 'sem'); const B = await aumBusca(env, A); if (!B.of) {",
 "especie: f.especie || f.esp, ddb: f.ddb }); if (!r.ok) { x.mot = r.m || 'fora da régua do aumento'; return false; }\n  const old = await aumLe(env, x.fone); if (old && !['fim', 'nao'].includes(old.st) && Date.now() - (+old.tMod || 0) < 30 * 86400000) { x.mot = 'já tem aumento em andamento (' + old.st + ')'; return false; }\n  const A = aumNovo(env, x, f, r, 'sem'); const B = await aumBusca(env, A); if (!B.of) { x.mot = 'o banco ficou sem oferta (detalhe na linha AUMENTO deste cliente)';"],
["' AUMENTO junto: ' + String((e && e.message) || e).slice(0, 100)); } catch (e2) {} return false; }",
 "' AUMENTO junto: ' + String((e && e.message) || e).slice(0, 100)); } catch (e2) {} x.mot = 'erro ao calcular ou simular o aumento'; return false; }"],
["  const ok = await junto(env, { fone: P.fone, fEnvio: P.fEnvio || P.fone, sid: P.sid, conv: P.conv, nome: P.nome || '', cpf: cpf || P.cpf }, fA, P);",
 "  const x9 = { fone: P.fone, fEnvio: P.fEnvio || P.fone, sid: P.sid, conv: P.conv, nome: P.nome || '', cpf: cpf || P.cpf }; const ok = await junto(env, x9, fA, P);   /* AUM_MOT (engenheiro 22/12, falha 3690): a linha abaixo dizia sempre 'fora da régua OU o banco não deu oferta' e virava falha falsa (5 em 24 h); agora diz o motivo. Banco sem oferta e erro continuam virando falha */"],
["' B675 aumento NÃO entrou na oferta completa (fora da régua do aumento ou o banco não deu oferta — ver log:aum)'",
 "' B675 aumento NÃO entrou na oferta completa: ' + (x9.mot || 'sem motivo registrado')"],
]
def aplica(s):
  for v, n in T:
    c = s.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    s = s.replace(v, n, 1)
  return s
if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'x9.mot' not in s: W.write_text(aplica(s), encoding='utf-8')
  (raiz / 'tools/deploy/hunks-aummot.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
