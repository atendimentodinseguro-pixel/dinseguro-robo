# ERROS DA RONDA — pontos em aberto do agente engenheiro

## 09/12/2026 ~17:10 — 13.11 em série no Botmaker (rodada do engenheiro, sem Chrome)
- Falhas 123, 124, 127, 129, 130, 132 (16:38–17:02): "a simulação de R$ X não aparece na conversa → não digitei (13.11)", todas Botmaker.
- Começaram ~30 min depois do deploy das 16:20 (invalidez 40–52 simulada na hora: `P.dcyJa` → `f2DcyEspera` → `f2NsimRetoma` → `f2SimEnvia`). O cliente …8355 teve antes (16:08) "cliente do DAYCOVAL pela régua" e depois 13.11 com R$ 24.921,96 (valor cheio do C6, sem o −0,3%).
- Leitura do Botmaker pela rota /ag/bm funciona (testado numa conversa conhecida: o texto das mensagens da nuvem aparece).
- Suspeitas, NÃO confirmadas (falta o hash das conversas; a linha da falha só traz os 4 últimos dígitos):
  1. `zrEnvia` (worker.js:100): `zrRepetida` devolve `ok: true, dup: true` sem mandar → a nuvem acha que a simulação saiu e aos 30 min não a encontra na conversa.
  2. Valor de `P.lib` trocado depois do envio (caminho dcyJa) → o texto mandado tem outro valor.
- Próximo passo: com o Chrome (ou com o hash), abrir 1 dessas conversas e ver se a simulação saiu e com qual valor; depois corrigir em `f2Trinta`/`zrEnvia`, rodar `node nuvem/teste_f2_hora.mjs` e publicar.
- Clientes: já estão com o AGENTE (nota "PAROU — precisa de AGENTE"); o engenheiro não mexeu.
