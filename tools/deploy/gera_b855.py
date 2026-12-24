#!/usr/bin/env python3
# Gera tools/deploy/publicar/b855.json e aplica em nuvem/worker.js
# B855 — acerto da B854, visto no ar em 23/12 21:15: os registros de aumento com proposta são regravados por rotinas
# periódicas (lembretes, vigia) e cada regravação punha o cliente de novo na fila do cadastro por produto — 12 clientes
# na fila em 5 segundos e, depois de atendidos, voltariam a entrar a cada regravação: 2 leituras do New Corban por minuto
# sem fim, para concluir "nada mudou".
# COMO FICA (chave B855; 0 volta à B854): quem chama por regravação (aumento e CLT) manda uma MARCA do estado (fase, proposta,
# oferta). A marca fica guardada por telefone (D1, 30 dias); com a mesma marca o cliente não entra de novo na fila. Mudou a
# fase, a proposta ou a oferta → entra. Os fatos (simulação, link, assinou, pago, mudança de fase da troca) não mudam.
# E a linha da portabilidade passa a trazer a situação ANTES dos números das propostas (com 4 propostas do Quali a linha
# passava de 140 caracteres e o corte comia a situação).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  ["async function cadPoe854(env, fone, cpf, sim) { try { if (!b854On(env) || !env.DB) return 0; const f = f13(fone); if (!/^55\\d{10,11}$/.test(f)) return 0; const ag = Date.now(); const sg = sim ? JSON.stringify(sim) : ''; const m = CADQ854.get(f); if (m && ag - m.t < 5 * 60000 && m.sg === sg) return 0; CADQ854.set(f, { t: ag, sg }); if (CADQ854.size > 800) CADQ854.delete(CADQ854.keys().next().value);",
   "async function cadPoe854(env, fone, cpf, sim, marca) { try { if (!b854On(env) || !env.DB) return 0; const f = f13(fone); if (!/^55\\d{10,11}$/.test(f)) return 0; const ag = Date.now(); const mc = marca && String(env.B855 || '1') !== '0' ? String(marca).slice(0, 200) : ''; const sg = (sim ? JSON.stringify(sim) : '') + (mc ? '|' + mc : ''); const m = CADQ854.get(f); if (m && ag - m.t < 5 * 60000 && m.sg === sg) return 0; CADQ854.set(f, { t: ag, sg }); if (CADQ854.size > 800) CADQ854.delete(CADQ854.keys().next().value);\n"
   "  if (mc) { const km = 'cade854:' + f + ':' + mc.slice(0, 3); try { const r0 = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind(km, ag).first(); if (r0 && String(r0.v) === mc) return 0; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(km, mc, ag + 30 * 86400000).run(); } catch (e) {} }   /* B855 (acerto da B854, visto no ar em 23/12 21:15): quem chama por REGRAVAÇÃO do registro (aumento, CLT) manda a marca do estado; com a mesma marca o cliente não volta para a fila — antes cada regravação periódica recolocava o cliente e a fila lia o New Corban sem parar para concluir 'nada mudou'. B855 = 0 volta ao de antes */"],
  ["b: String(A.banco || '').toUpperCase(), t: +A.tOf || Date.now() } } : null); } catch (e) {}   /* B854 */ }",
   "b: String(A.banco || '').toUpperCase(), t: +A.tOf || Date.now() } } : null, 'aum|' + String(A.st) + '|' + String(A.proposta || '') + '|' + String(A.libOf || '') + '|' + String(A.parcOf || '')); } catch (e) {}   /* B854 · B855 */ }"],
  ["try { if (C.cpf && (C.dig || C.c6Link)) await cadPoe854(env, C.fEnvio || C.fone, C.cpf); } catch (e) {}   /* B854 */ }",
   "try { if (C.cpf && (C.dig || C.c6Link)) await cadPoe854(env, C.fEnvio || C.fone, C.cpf, null, 'clt|' + String(C.st) + '|' + (C.dig ? 1 : 0) + '|' + (C.c6Link ? 1 : 0)); } catch (e) {}   /* B854 · B855 */ }"],
  # 2. linha da portabilidade: a situação vem antes dos números (visto no ar: com 4 propostas do Quali a linha passava de
  #    140 caracteres e o corte comia a situação)
  ["function cadMonta854(L, sim, ag) { ag = +ag || Date.now(); sim = sim || {};", "function cadMonta854(L, sim, ag, o855) { ag = +ag || Date.now(); sim = sim || {};"],
  ["a0.b + ' nº ' + grupo.map(a => a.num).slice(0, 4).join('/'), sit(s0)].filter(Boolean).join(' · '); conta('port',",
   "...(o855 && o855.ordem ? [a0.b, sit(s0)] : [a0.b + ' nº ' + grupo.map(a => a.num).slice(0, 4).join('/'), sit(s0)])].filter(Boolean).join(' · '); if (o855 && o855.ordem) { const ns855 = grupo.map(a => a.num); let tx855 = ''; for (let i = 0; i < ns855.length; i++) { const c855 = (tx855 ? tx855 + '/' : '') + ns855[i], falta855 = ns855.length - i - 1; if ((out.port + ' · nº ' + c855 + (falta855 ? ' +' + falta855 : '')).length > 140) { tx855 = tx855 ? tx855 + ' +' + (ns855.length - i) : ''; break; } tx855 = c855; } if (tx855) out.port += ' · nº ' + tx855; }   /* B855: banco · situação · números; os números entram inteiros até caber em 140 e o resto vira '+N' — a situação nunca é cortada */ conta('port',"],
  ["const C = cadMonta854(L, S, Date.now()); const campos = {};", "const C = cadMonta854(L, S, Date.now(), { ordem: String(env.B855 || '1') !== '0' }); const campos = {};"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  assert 'cade854:' not in s, 'o arquivo local já tem a B855 — parta do worker limpo'
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b855.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
