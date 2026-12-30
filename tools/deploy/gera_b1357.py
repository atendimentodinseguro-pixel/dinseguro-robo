# gera os trechos da B1357 e aplica no nuvem/worker.js
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8').read()
tr=[
 ["async function solta1334(env, idem) {",
  "/* B1357 (engenheiro 30/12, falha 6150, final 4206): o New Corban barrou o ENVIO da digitação por 'Limite de requisições em janela curta' (429) e a nuvem desistia na 1ª vez, com o cliente já avisado de que o link viria. O 429 é recusado na porta do New Corban, antes do banco. Agora espera o tempo que ele pede (3 a 30 s) e envia de novo, até 2 vezes, com o MESMO corpo e a mesma chave de repetição. Cota da API (B886) e qualquer outro erro = como era. B1357 = 0 desliga; contadores b1357_espera e b1357_ok */\nasync function envia1357(env, slug, corpo) { for (let i = 0; ; i++) { try { const r = await ncReq2(env, 'POST', '/integrations/' + slug + '/send-margin', corpo); if (i) { try { await cntMais(env, 'b1357_ok'); } catch (e2) {} } return r; } catch (e) { const m = String((e && e.message) || e); if (i >= 2 || String((env && env.B1357) || '1') === '0' || !(e && +e.status === 429) || /cota/i.test(m)) throw e; try { await cntMais(env, 'b1357_espera'); } catch (e2) {} await dorme2(Math.max(3000, Math.min(31000, ((globalThis.__nc822 || {}).t || 0) - Date.now() + 500))); } } }\nasync function solta1334(env, idem) {"],
 ["let opId = ''; try { const r = await ncReq2(env, 'POST', '/integrations/' + slug + '/send-margin', corpo); const d0 = (r && r.data) || r || {}; opId = String(d0.operation_id || ''); } catch (e) { await solta1334(env, idem);",
  "let opId = ''; try { const r = await envia1357(env, slug, corpo); const d0 = (r && r.data) || r || {}; opId = String(d0.operation_id || ''); } catch (e) { await solta1334(env, idem);"],
 ["let opId = ''; try { const r = await ncReq2(env, 'POST', '/integrations/' + slug + '/send-margin', corpo); const d0 = (r && r.data) || r || {}; opId = String(d0.operation_id || ''); } catch (e) { return para(oque + ' → o envio da digitação falhou",
  "let opId = ''; try { const r = await envia1357(env, slug, corpo); const d0 = (r && r.data) || r || {}; opId = String(d0.operation_id || ''); } catch (e) { return para(oque + ' → o envio da digitação falhou"],
]
for v,n in tr:
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n)
import os
json.dump(tr,open(os.environ.get('SAIDA','tools/deploy/publicar/b1357.json'),'w',encoding='utf-8'),ensure_ascii=False,indent=1)
open(W,'w',encoding='utf-8').write(s)
