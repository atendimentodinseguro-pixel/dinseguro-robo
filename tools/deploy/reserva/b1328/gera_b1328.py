#!/usr/bin/env python3
# B1328 — PELO NÚMERO WEB O VÍDEO VAI COMO VÍDEO, NÃO COMO LINK
# Stefany 30/12/2026 07:38: "Agora dá para mandar o vídeo no lugar de link nos disparo… porque os números estão na plataforma"
# Stefany 30/12/2026 09:36 (foto do aviso "amanhã é o dia" com o link): "Disparos ainda chegando com o vídeo em link."
#
# A mensagem da fila do WhatsApp Web que sai pelo Atendimento 8/11/12 (B1277) e leva o link de um vídeo (.mp4) passa a sair em partes,
# como a zap1202 já faz no Zap oficial: o texto de antes, o VÍDEO como arquivo, o texto de depois (com o rodapé).
# O arquivo falhou 2 vezes -> o link em texto, como era. B1328 = 0 volta a mensagem única com o link.
#
# uso:
#   python3 gera_b1328.py --para /caminho/worker_novo.js      só aplica numa cópia (para testar)
#   python3 gera_b1328.py --json                               aplica em nuvem/worker.js e grava t.json ao lado deste arquivo
#   python3 gera_b1328.py --json --publicar                    aplica e grava tools/deploy/publicar/b1328.json (o push PUBLICA: só com o OK da Stefany)
import json, pathlib, sys
aqui = pathlib.Path(__file__).resolve()
raiz = next(p for p in aqui.parents if (p / 'nuvem/worker.js').exists()); W = raiz / 'nuvem/worker.js'
T = []
def h(a, b): T.append([a, b])

# 1) as funções novas, logo antes da envia1277
h(r'''/* manda pelo primeiro número de pé. solta = não saiu e volta para a fila */
async function envia1277(env, S, f, tx) {''',
  r'''/* B1328 (Stefany 30/12/2026 07:38 "Agora dá para mandar o vídeo no lugar de link nos disparo… porque os números estão na plataforma" · 09:36 "Disparos ainda chegando com o vídeo em link"): pelo número web a mensagem que leva o link de um vídeo (.mp4) sai em partes, como a zap1202 já faz no Zap oficial: o texto de antes, o VÍDEO como arquivo, o texto de depois (com o rodapé). O arquivo falhou 2 vezes → vai o link em texto, como era. As partes saem pelo MESMO número, contam como UM envio na cautela, e o registro (lt, já recebeu) guarda o texto inteiro, com o link. Saiu pela metade → segue reservada e a duvida1277 manda o que faltou depois de 10 min. B1328 = 0 volta a mensagem única com o link. Contadores: b1328_video, b1328_link, b1328_resto. */
const b1328On = env => String((env && env.B1328) || '1') !== '0', VID1328 = /(https:\/\/\S+\.mp4)(?=\s|$)/;
const partes1328 = (env, tx) => { const t = String(tx == null ? '' : tx); if (!b1328On(env) || !VID1328.test(t)) return [t]; const B = t.split(VID1328).map(x => x.trim()).filter(Boolean); return B.length > 1 && !VID1328.test(B[0]) ? B : [t]; };
const ehVid1328 = (m, env) => /video/i.test(String((((m || {}).mensagem || {}).type) || (((m || {}).mensagem || {}).tipo) || '')) || /\.mp4/i.test(String(zrArqUrl(m, env) || '')) || VID1328.test(f2TxtMsg(m));
async function parte1328(env, i, f, corpo) { let h = 0, t = ''; try { const r = await fetch(ZR + '/api/whatsapp/message/' + WEB1277[i][0], { method: 'POST', headers: { Authorization: 'Bearer ' + env.ZR_API_KEY, 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.assign({ number: f, showInChat: true }, corpo)) }); h = r.status; t = String(await r.text()).slice(0, 300); } catch (e) { t = String((e && e.message) || e); } return { ok: h >= 200 && h < 300 && !/"(?:error|erro)"\s*:\s*(?:true|"[^"])/i.test(t), h, t }; }
/* o resto da mensagem (da parte `de` em diante), pelo mesmo número e na ordem; para na 1ª parte que não sai. devolve quantas partes ficaram sem sair */
async function resto1328(env, i, f, B, de) { for (let k = de || 1; k < B.length; k++) { await dorme2(1500); const vid = VID1328.test(B[k]), txt = { type: 'text', message: zrMarca(B[k]) }, corpo = vid ? { type: 'video', url: B[k] } : txt; let r = await parte1328(env, i, f, corpo); if (!r.ok) { if (!vid && (!r.h || r.h >= 500) && (await jaSaiu1277(env, f, i, B[k]))) continue; await dorme2(r.h === 429 ? 20000 : 3000); r = await parte1328(env, i, f, corpo); } if (vid) { try { await cntMais(env, r.ok ? 'b1328_video' : 'b1328_link'); } catch (e) {} if (!r.ok) { try { await log(env, 'erro', 'B1328: ' + f.slice(-4) + ' o vídeo não foi como arquivo pelo Atendimento ' + WEB1277[i][1] + ' (' + r.h + ' ' + lim1277(r.t) + ') → mando o link'); } catch (e) {} await dorme2(1500); r = await parte1328(env, i, f, txt); } } if (!r.ok) { try { await cntMais(env, 'b1328_resto'); await log(env, 'erro', 'B1328: ' + f.slice(-4) + ' a mensagem saiu pela metade pelo Atendimento ' + WEB1277[i][1] + ' (parou na parte ' + (k + 1) + ' de ' + B.length + ': ' + r.h + ' ' + lim1277(r.t) + ')'); } catch (e) {} return B.length - k; } } return 0; }
/* manda pelo primeiro número de pé. solta = não saiu e volta para a fila */
async function envia1277(env, S, f, tx) {''')

# 2) a linha do envio na roda1277: 1ª parte pela envia1277 (decide o número), o resto pelo mesmo número
h(r'''const R = await envia1277(env, S, f, waRodape712(x.h, x.texto, env)); if (R.solta) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(rk).run(); break; } n++; S.nh++; S.nd++; await conf1277(env, x, R.i, R.ok, R.motivo); }''',
  r'''const P1328 = partes1328(env, waRodape712(x.h, x.texto, env)), R = await envia1277(env, S, f, P1328[0]); if (R.solta) { await env.DB.prepare('DELETE FROM kv WHERE k = ?1').bind(rk).run(); break; } n++; S.nh++; S.nd++; if (R.ok && P1328.length > 1 && (await resto1328(env, R.i, f, P1328)) > 0) continue;   /* B1328: o vídeo vai como vídeo; saiu pela metade → segue reservada e a duvida1277 completa */ await conf1277(env, x, R.i, R.ok, R.motivo); }''')

# 3) a volta cortada (duvida1277): compara com a 1ª parte; se só o começo está na conversa, manda o que faltou e fecha
h(r'''const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'), tx = nt1277(waRodape712(x.h, x.texto, env)); if (!g || g.http !== 200) return; if (((g.j && g.j.messages) || []).some(m => m && m.autor !== 'usuario' && (Date.parse(m.createdAt) || 0) > t0 - 60000 && nt1277(f2TxtMsg(m)) === tx)) return await conf1277(env, x, i, 1, ''); }''',
  r'''const g = await zrGet(env, '/api/v2/conversations/' + c._id + '/messages'), P1328 = partes1328(env, waRodape712(x.h, x.texto, env)), tx = nt1277(P1328[0]); if (!g || g.http !== 200) return; const M1328 = ((g.j && g.j.messages) || []).filter(m => m && m.autor !== 'usuario' && (Date.parse(m.createdAt) || 0) > t0 - 60000); if (M1328.some(m => nt1277(f2TxtMsg(m)) === tx)) { if (P1328.length > 1) { let de = 1; for (let k = P1328.length - 1; k >= 1; k--) if (!VID1328.test(P1328[k]) && M1328.some(m => nt1277(f2TxtMsg(m)) === nt1277(P1328[k]))) { de = k + 1; break; } let jv = P1328.slice(0, de).filter(p => VID1328.test(p)).length; const nv = M1328.filter(m => ehVid1328(m, env)).length; while (de < P1328.length && VID1328.test(P1328[de]) && jv < nv) { de++; jv++; } if (de < P1328.length) await resto1328(env, i, f, P1328, de); }   /* B1328: só o começo está na conversa (volta cortada ou parte recusada) → manda o que faltou e fecha */ return await conf1277(env, x, i, 1, ''); } }''')

def main():
    s = W.read_text(encoding='utf-8')
    assert 'partes1328' not in s and 'env.B1328' not in s, 'o worker já tem a B1328'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = (raiz / 'tools/deploy/publicar/b1328.json') if '--publicar' in sys.argv else (aqui.parent / 't.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
