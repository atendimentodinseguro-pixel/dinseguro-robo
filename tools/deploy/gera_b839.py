#!/usr/bin/env python3
# Gera tools/deploy/publicar/b839.json e aplica em nuvem/worker.js
# B839 (Stefany 23/12 16:45, "1 sim" à pergunta: 'Trocar, no texto do link para benefício com menos de 90 dias, "o dinheiro
# cai em até 60 minutos" por "a aprovação sai em até 60 minutos"?'). Regra dela das 08:36 do mesmo dia: benefício novo (menos
# de 90 dias de DDB) → não se fala de quando o cliente recebe antes de ele assinar; o único prazo que se fala é o nosso,
# aprovação em até 60 minutos. O texto do link do empréstimo novo aceito dizia "o dinheiro cai em até 60 minutos" para todos.
# AGORA: pedido marcado como benefício novo (P.ddb90) → "Depois de concluir, a aprovação sai em até 60 minutos 🙏".
# Os outros clientes recebem o texto de sempre. Chave: B839 = 0 volta ao texto antigo para todos.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  ["function f2TextoLink(P) { const ptm9 =", "function f2TextoLink(P, env) { const ptm9 ="],
  ["{ P.__pt = 1; const t = f2TextoLink(P); delete P.__pt;", "{ P.__pt = 1; const t = f2TextoLink(P, env); delete P.__pt;"],
  ["P.__hd = 1; const t = f2TextoLink(P); delete P.__hd;", "P.__hd = 1; const t = f2TextoLink(P, env); delete P.__hd;"],
  ["+ P.link + '\\n\\nDepois de concluir, o dinheiro cai em até 60 minutos 🙏';",
   "+ P.link + '\\n\\nDepois de concluir, ' + (P.ddb90 && String((env && env.B839) || '1') !== '0' ? 'a aprovação sai em até 60 minutos' : 'o dinheiro cai em até 60 minutos') + ' 🙏';   /* B839 (Stefany 23/12 16:45 'sim'): benefício com menos de 90 dias não ouve prazo de dinheiro antes de assinar — só o nosso prazo, a aprovação em até 60 minutos. B839 = 0 volta ao texto antigo */"],
  ["const r = await zrEnvia(env, P.sid, P.fEnvio, f2TextoLink(P));", "const r = await zrEnvia(env, P.sid, P.fEnvio, f2TextoLink(P, env));"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b839.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
