#!/usr/bin/env python3
# Engenheiro 23/12 (complemento do SID_RESP): os 2 envios do dia da liberação (D91) usam zrSidDe; conversa sem departamento registra os campos que vieram.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem' / 'worker.js'; s = W.read_text(); T = []
def troca(a, b):
    global s
    assert s.count(a) == 1, (s.count(a), a[:80]); s = s.replace(a, b); assert s.count(b) == 1; T.append([a, b])
troca("const sid = zrSidDe(j.c); if (!sid) return { ok: false, http: 0, txt: 'conversa sem departamento', fechada: 1 };",
      "const sid = zrSidDe(j.c); if (!sid) { try { await log(env, 'erro', String(f).slice(-4) + ' SID_RESP: conversa sem departamento; campos que vieram: ' + Object.keys(j.c || {}).join(',').slice(0, 300)); } catch (e) {} return { ok: false, http: 0, txt: 'conversa sem departamento', fechada: 1 }; }")
troca("await zrEnvia(env, cX.sessionId || cX.departamento || cX.departmentId || cX.sid, f9, txX)", "await zrEnvia(env, zrSidDe(cX), f9, txX)")
troca("const sid = cz.sessionId || cz.departamento || cz.departmentId || cz.sid; const r = await zrEnvia(env, sid, f9, (!rep", "const sid = zrSidDe(cz); const r = await zrEnvia(env, sid, f9, (!rep")
W.write_text(s); (raiz / 'tools/deploy/publicar/eng2312e.json').write_text(json.dumps(T, ensure_ascii=False, indent=1) + '\n'); print(len(T), 'trechos')
