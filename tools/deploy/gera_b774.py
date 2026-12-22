#!/usr/bin/env python3
# Gera tools/deploy/publicar/b774.json e aplica em nuvem/worker.js
# B774: troca (portabilidade) na FACTA para invalidez só com 60 anos ou mais OU mais de 15 anos de DDB (mesma regra do empréstimo novo).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = []
T.append(["esp: String(f.especie || '').replace(/\\D/g, ''), renda: Math.max(+f.renda || +f.valorBeneficio || 0, 1621) };",
          "esp: String(f.especie || '').replace(/\\D/g, ''), ddb: String(f.ddb || ''), renda: Math.max(+f.renda || +f.valorBeneficio || 0, 1621) };"])
T.append(["FACTA: { proprio: ['FACTA'], proprioCod: ['935', '149'],",
          "FACTA: { invIdade: 60, invDdb: 15, proprio: ['FACTA'], proprioCod: ['935', '149'],"])
T.append(["portElegivel(rg, c, t0, +F.esp, F.nasc)", "portElegivel(rg, c, t0, +F.esp, F.nasc, F.ddb)"])
T.append(["portElegivel(rg, c, agora, +F.esp, F.nasc)", "portElegivel(rg, c, agora, +F.esp, F.nasc, F.ddb)"])
T.append(["function portElegivel(rg, c, agora, esp, nasc) { const av = [];",
          "let B774_ON = true; function portDdbAnos(ddb, t) { const s = String(ddb || ''); let m = s.match(/(\\d{2})\\/(\\d{2})\\/(\\d{4})/), d = 0; if (m) d = Date.UTC(+m[3], +m[2] - 1, +m[1]); else { m = s.match(/(\\d{4})-(\\d{2})-(\\d{2})/); if (m) d = Date.UTC(+m[1], +m[2] - 1, +m[3]); } return d ? ((t || Date.now()) - d) / (365.25 * 864e5) : null; }\nfunction portElegivel(rg, c, agora, esp, nasc, ddb) { const av = []; if (B774_ON && rg.invIdade && PORT_INVAL.includes(+esp)) { const t = agora || Date.now(); const id = nasc ? portIdade(nasc, t) : null; const da = portDdbAnos(ddb, t); if (!((id != null && id >= +rg.invIdade) || (da != null && da > +rg.invDdb))) return { ok: false, motivo: 'invalidez com ' + (id != null ? id + ' anos' : 'idade desconhecida') + ' e DDB ' + (da != null ? 'de ' + Math.floor(da) + ' ano(s)' : 'desconhecida') + ': na FACTA o invalidez só com ' + rg.invIdade + ' anos ou mais ou mais de ' + rg.invDdb + ' anos de DDB (B774)' }; }   /* B774 (Stefany 22/12 15:05 'erro grave', cliente de 32 anos, invalidez, DDB 2024, troca digitada na FACTA): a regra B442 do empréstimo novo vale também na troca. B774 = 0 desliga */"])
T.append(["return { b772: String(env.B772 || '1') !== '0',", "B774_ON = String(env.B774 || '1') !== '0'; return { b772: String(env.B772 || '1') !== '0',"])
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b774.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'function portDdbAnos(' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
