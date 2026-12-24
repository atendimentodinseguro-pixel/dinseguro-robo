#!/usr/bin/env python3
# Gera tools/deploy/publicar/b878.json e aplica em nuvem/worker.js
# B878 (plantão do engenheiro 24/12, rodada das 04:53; falhas 3978 e 3979) — A NUVEM ESQUECIA O EXTRATO QUE ELA MESMA LEU.
# Caso real (Zap, 24/12 04:31–04:47): a consulta deu sem margem (R$ 4,48), o cliente mandou o extrato de hoje, a nuvem leu
# (margem de empréstimo disponível R$ 96,40), escreveu na conversa "Dá para oferecer mais: PEDIDO À NUVEM: SIMULAR PARCELA:
# 96,39" — e, quando o agente fez exatamente esse pedido, respondeu "pela consulta de agora: sem margem" (duas vezes, com
# SIMULAR PARCELA e SIMULAR VALOR). O agente teve de simular à mão no New Corban.
# Causa: f2ExtratoVe procura o PDF do cliente só na 1ª página da conversa do Zap (10 mensagens). As notas da própria nuvem
# sobre o extrato (leitura completa em 3 partes, resumo, "parou") e as do agente empurraram o PDF para fora da página em
# 4 minutos (14 mensagens depois dele); sem PDF na página a rotina devolvia "não tem extrato" e o pedido refeito
# (UM DONO SÓ / f2Remonta) usava a margem da consulta. A leitura estava guardada (extr_<telefone>, 2 dias) e não era usada;
# a margem que o agente informa (EXTRATO MARGEM, guardada no pedido) também não entrava no pedido refeito.
# Agora:
#   (1) f2ExtratoVe, conversa do Zap: sem PDF na 1ª página, usa a leitura guardada deste telefone quando ela é de um PDF
#       das últimas 36 h (mesma janela de sempre) e TODAS as mensagens da página são mais novas que ele (ou seja, o PDF só
#       saiu da página). Página que alcança antes do PDF e não o tem (apagado, outra conversa mais antiga) → como antes.
#       Leitura que não deu certo, PDF de mais de 36 h, busca do "anterior" (B710) e Botmaker → como antes.
#   (2) pedido refeito (f2Remonta): sem extrato lido pela nuvem, vale a margem que o AGENTE informou (EXTRATO MARGEM) há
#       menos de 12 h para o MESMO CPF — a mesma validade que a guarda da digitação já usa.
#   (3) quando uma das duas entra no pedido refeito, sai 1 linha no log:f2 dizendo de onde veio a margem.
# Nenhum texto novo a cliente; nada muda em quem recebe mensagem: o pedido do agente passa a ser atendido com a margem do
# extrato, como a própria nuvem já mandava pedir. Chave B878 (0 volta ao de antes). Contadores b878_guardado, b878_agente.
# Número: nasceu como B876 nesta rodada; o B876 e o B877 saíram de outro chat às 04:55 → renumerada para B878 antes de publicar.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A1 = "async function f2ExtratoVe(env, ref) { const ag = Date.now(); const bm = f2Bm1687(ref); let A = null, ultCli = 0;"
B1 = ("/* B878 (plantão do engenheiro 24/12, falhas 3978 e 3979): a nuvem lia o extrato do cliente, mandava o agente pedir SIMULAR PARCELA pela margem dele e recusava o pedido com 'pela consulta de agora: sem margem' — o PDF é procurado só na 1ª página da conversa do Zap (10 mensagens) e as notas da própria nuvem sobre o extrato o empurravam para fora em minutos. (1) sem PDF na página, vale a leitura guardada (extr_<telefone>) de um PDF das últimas 36 h quando todas as mensagens da página são mais novas que ele; (2) no pedido refeito, sem extrato lido pela nuvem, vale a margem que o agente informou (EXTRATO MARGEM) há menos de 12 h para o mesmo CPF. B878 = 0 desliga. Contadores b878_guardado, b878_agente */\n"
      "const b878On = env => String((env && env.B878) || '1') !== '0';\n"
      "async function ext878Guardado(env, ref, bm, pg, ultCli, ag) { try { if (!b878On(env) || !pg || !(pg.n > 0) || !ref || ref._antes710) return null; const c = JSON.parse((await kvGet1438(env, 'extr_' + String(ref.fone || bm || ref.conv).slice(-13))) || 'null'); if (!c || !c.r || !c.r.ok || c.r.erro) return null; const t = +String(c.id || '').split(':')[0] || 0; if (!t || t > ag || ag - t > 36 * 3600000 || !(pg.min > t)) return null; try { await cntMais(env, 'b878_guardado'); } catch (e) {} return Object.assign({}, c.r, { id: String(c.id), t, ult: t >= ultCli, nomeArq: String(c.id).split(':').slice(1).join(':').slice(0, 60), cache: 1, b878: 1 }); } catch (e) { return null; } }\n"
      "function ext878Agente(env, f, Pv, cpf, ag) { try { if (!b878On(env) || !f || f.erro || f.extrLido || f.extrErro || !Pv || !Pv.extr || !Pv.extr.manual) return ''; const c1 = so2(Pv.cpf || ''), c2 = so2(cpf || ''); if (c1.length < 9 || c1.padStart(11, '0') !== c2.padStart(11, '0')) return ''; const t = +Pv.extr.t || 0, d = Pv.extr.disp === '' || Pv.extr.disp === null || Pv.extr.disp === undefined ? NaN : +Pv.extr.disp; if (!t || t > ag + 60000 || ag - t > 12 * 3600000 || !isFinite(d) || d < 0) return ''; const ant = +f.margem || 0; f.margem = d; f.extrLido = 1; f.extr = { id: String(Pv.extr.id || ''), disp: d, base: +Pv.extr.base || 0, emit: String(Pv.extr.emit || ''), t, manual: 1 }; return 'EXTRATO lido pelo AGENTE: margem de empréstimo disponível R$ ' + brl2(d) + ' → VALE A DO EXTRATO (a consulta dizia R$ ' + brl2(ant) + ')'; } catch (e) { return ''; } }\n"
      + A1 + " let pg878 = null;")

A2 = "let semEnd = null; for (const m of (g.j.messages || [])) { if (!m || m.isRemoved || m.autor !== 'usuario') continue;"
B2 = "pg878 = { n: 0, min: Infinity }; for (const m9 of (g.j.messages || [])) { const t9 = Date.parse(m9 && m9.createdAt) || 0; if (t9) { pg878.n++; if (t9 < pg878.min) pg878.min = t9; } }   /* B878: até onde a 1ª página alcança */ " + A2

A3 = "  if (!A || ag - A.t > 36 * 3600000) return null; const f4 = String(ref.fone || bm || ref.conv || '').slice(-4);"
B3 = "  if (!A || ag - A.t > 36 * 3600000) { const G878 = await ext878Guardado(env, ref, bm, pg878, ultCli, ag); if (G878) return G878; }   /* B878: o PDF saiu da 1ª página → vale a leitura guardada */\n" + A3

A4 = "let exL = ''; try { exL = f2ExtratoNaFicha(f, await f2ExtratoVe(env, { fone, conv, sid: conv })); } catch (e) {}"
B4 = ("let exL = '', ex878 = null; try { ex878 = await f2ExtratoVe(env, { fone, conv, sid: conv }); exL = f2ExtratoNaFicha(f, ex878); } catch (e) {}"
      " if (!exL) { const a878 = ext878Agente(env, f, Pv, cpf, Date.now()); if (a878) { exL = a878; ex878 = { b878: 2 }; try { await cntMais(env, 'b878_agente'); } catch (e) {} } }"
      " if (exL && ex878 && ex878.b878) { try { await log(env, 'f2', String(fone).slice(-4) + ' UM DONO SÓ: ' + exL.slice(0, 170) + (ex878.b878 === 2 ? ' (B878: margem informada pelo agente)' : ' (B878: leitura guardada — o PDF já saiu da 1ª página da conversa)')); } catch (e) {} }   /* B878 */")

T = [[A1, B1], [A2, B2], [A3, B3], [A4, B4]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b878On' not in s, 'o worker já tem a B878 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b878.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
