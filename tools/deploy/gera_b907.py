#!/usr/bin/env python3
# Gera o arquivo de trechos da B907 e aplica em nuvem/worker.js
# B907 (plantão do engenheiro 24/12, rodada das 13:53; pista do chat principal, nota das 14:45) — RÉGUA DA FASE FINAL PARADA.
#   A régua que acompanha o desbloqueio e a anuência depois do conteúdo padrão (cobranças de 30 min, 1h30, 3h30 e no dia
#   seguinte, e o alarme "o conteúdo padrão não saiu em 3 h") lia a tabela com "SELECT … WHERE k LIKE 'rff:%' LIMIT 80", sem
#   ordem e sem tirar linha encerrada ou vencida. A tabela devolve as 80 mais ANTIGAS; linha encerrada não é apagada. Conferido
#   no D1 em 24/12 14:35: as 80 que vinham estavam TODAS encerradas (60 já vencidas) e as 26 linhas vivas nunca eram lidas —
#   nenhuma linha andou desde 23/12 15:12 (26 clientes sem as cobranças do meio e sem o alarme das 3 h).
#   (1) A régua passa a ler só linha viva e não vencida, as 80 de vencimento mais antigo primeiro. Se a leitura nova falhar,
#       vale a antiga.
#   (2) As linhas que ficaram paradas (criadas antes de a régua voltar, nunca lidas e já vencidas há mais de 30 min nessa hora)
#       são ENCERRADAS SEM MANDAR cobrança atrasada (a régua não confere o status de hoje no banco; uma cobrança de ontem
#       poderia chegar a quem já resolveu). No máximo 8 por volta. O radar do dia continua cobrando esses clientes.
#       Linha criada depois da volta segue a regra de sempre (inclusive a cobrança que passou do horário sai assim que der).
#   Nenhum texto novo a cliente. B907 = 0 volta ao que era.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["let rs = []; try { rs = ((await env.DB.prepare(\"SELECT k, v FROM kv WHERE k LIKE 'rff:%' LIMIT 80\").all()).results) || []; } catch (e) { return 0; } let n = 0;",
 "let rs = []; const b907 = String(env.B907 || '1') !== '0'; let ini907 = 0, ok907 = 0, c907 = 0;   /* B907 (plantão 24/12, pista do chat principal): a leitura 'LIMIT 80' sem ordem trazia as 80 linhas mais antigas da tabela, todas já encerradas (60 vencidas e nunca apagadas) → as 26 linhas vivas não eram lidas desde 23/12 15:12. Agora só linha viva e não vencida, as de vencimento mais antigo primeiro; as que ficaram paradas são encerradas sem cobrança atrasada. B907 = 0 desliga */ if (b907) { try { rs = ((await env.DB.prepare(`SELECT k, v FROM kv WHERE k LIKE 'rff:%' AND exp > ${ag} AND v NOT LIKE '%\"fim\":%' LIMIT 400`).all()).results) || []; const p907 = r => { try { return +JSON.parse(r.v).prox || 0; } catch (e) { return 0; } }; rs = rs.map(r => ({ r, p: p907(r) })).sort((a, b) => a.p - b.p).slice(0, 80).map(x => x.r); const i907 = await env.DB.prepare(\"SELECT v FROM kv WHERE k = 'rff907_ini'\").first(); ini907 = +(i907 && i907.v) || 0; if (!ini907) { ini907 = ag; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('rff907_ini', String(ag), ag + 3650 * 86400000).run(); } ok907 = 1; } catch (e907) { rs = []; ini907 = 0; } } if (!ok907) { try { rs = ((await env.DB.prepare(\"SELECT k, v FROM kv WHERE k LIKE 'rff:%' LIMIT 80\").all()).results) || []; } catch (e) { return 0; } } let n = 0;"],
["try { if (R.fone && await naoMexe(env, R.fone)) { await fim('não mexer'); continue; } if (R.fone && R.fase !== 'anuencia' && await mfrustTem700(env, R.fone))",
 "try { if (ini907 && !R.t0 && !(+R.passo > 0) && (+R.cria || 0) < ini907 && (+R.prox || 0) < ini907 - 30 * 60000) { if (c907 >= 8) continue; c907++; const d907 = new Date((+R.prox || +R.cria || ag) - 3 * 3600000).toISOString(); await fimOk('a régua ficou sem ser lida desde ' + d907.slice(8, 10) + '/' + d907.slice(5, 7) + ' ' + d907.slice(11, 16) + ' (B907) → encerrada sem cobrança atrasada; o radar do dia segue cobrando'); try { await cntMais(env, 'b907_parada'); } catch (e907) {} continue; }   /* B907: linha que ficou parada enquanto a régua não lia → sem cobrança atrasada (a régua não confere o status de hoje no banco) */ if (R.fone && await naoMexe(env, R.fone)) { await fim('não mexer'); continue; } if (R.fone && R.fase !== 'anuencia' && await mfrustTem700(env, R.fone))"],
]
s = W.read_text(encoding='utf-8')
assert 'B907' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
dest = raiz / (sys.argv[1] if len(sys.argv) > 1 else 'tools/deploy/publicar/b907.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest)
