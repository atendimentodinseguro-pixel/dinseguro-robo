# gera tools/deploy/publicar/b1396.json (B1396 + B1397) e aplica no nuvem/worker.js
import json
T = [
 ["const num = String(n59 || '').split(' ')[1] || ''; if (!num) return false; const cN =",
  "const num = String(n59 || '').split(' ')[1] || ''; const s96 = !num && /^proposta\\s+awaiting_formalization$/.test(String(n59 || '')) && String(env.B1396 || '1') !== '0'; /* B1396 (engenheiro 31/12, falha 6301, final 3221): proposta que ficou no New Corban sem número, sem link e sem status do banco (não chegou ao banco) travava toda consulta do cliente já pago, porque a B560 só reconhece a velha pelo número. Agora ela segue as mesmas 72 h (F1_PEND_H), e só se não houver outra proposta em andamento. B1396 = 0 desliga; contador b1396_semnum */ if (!num && !s96) return false; const cN ="],
 ["const a = ((j && j.data) || []).find(x => String(((x || {}).bank_reference || {}).proposal_number || '') === num); if (!a || a.stage !== 'awaiting_formalization') return false; const t =",
  "if (s96) { const lim96 = Math.max(1, +(env.F1_PEND_H || 72)) * 3600000, t96 = x => Date.parse(String(((x || {}).dates || {}).created_at || '').replace(' ', 'T') + '-03:00') || 0, V96 = ((j && j.data) || []).filter(x => x && String((x.customer || {}).cpf || '').replace(/\\D/g, '').replace(/^0+/, '') === cN && ['awaiting_formalization', 'in_progress'].includes(x.stage) && !ncEhAum(x) && Date.now() - t96(x) < 90 * 864e5); const ok96 = V96.length > 0 && V96.every(x => { const b = x.bank_reference || {}; return x.stage === 'awaiting_formalization' && !b.proposal_number && !b.formalization_link && !b.bank_status && t96(x) > 0 && Date.now() - t96(x) > lim96; }); if (ok96) { try { await cntMais(env, 'b1396_semnum'); } catch (e) {} } return ok96; } const a = ((j && j.data) || []).find(x => String(((x || {}).bank_reference || {}).proposal_number || '') === num); if (!a || a.stage !== 'awaiting_formalization') return false; const t ="],
 ["que só funciona até as 22h. Amanhã cedo eu faço a sua simulação e te mando aqui, combinado?',",
  "que só funciona até as 22h. ' + (madr1397() ? 'Hoje' : 'Amanhã') + ' cedo eu faço a sua simulação e te mando aqui, combinado?',"],
 ["let CLT_789_ENV = {};",
  "let CLT_789_ENV = {};\nconst madr1397 = () => { const e = CLT_789_ENV || {}; return String(e.B1397 || '1') !== '0' && (e.__HORA !== undefined ? +e.__HORA : horaBR()) < 6; };   /* B1397 (engenheiro 31/12, falha 6300, final 7021): de madrugada a consulta CLT é no mesmo dia; o texto da noite dizia 'Amanhã cedo'. B1397 = 0 desliga */"],
]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
for v, n in T:
    assert s.count(v) == 1, (s.count(v), v[:80]); s = s.replace(v, n)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(T, open('tools/deploy/publicar/b1396.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
