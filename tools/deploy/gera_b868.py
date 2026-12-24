#!/usr/bin/env python3
# Gera tools/deploy/publicar/b868.json e aplica em nuvem/worker.js
# B868 — AVISO À STEFANY QUANDO A ESTEIRA DO C6 FICA SEM LEITURA (Stefany 24/12 02:49 "Sim" à pergunta "fazer a nuvem te
# avisar pelo WhatsApp Web quando a esteira do C6 ficar mais de 30 minutos sem leitura").
# Caso de 23/12: a aba do C6 do robô ficou das ~21h às ~22h20 parada numa tela de alteração; o robô batia normal, a esteira
# não era lida, e ninguém foi avisado (assinatura pela esteira, documento, cancelamento e averbação do C6 ficaram cegos).
# COMO FICA (chave B868; 0 desliga):
#  - com o robô vivo (batida há menos de 5 min) e das 8h às 23h (a mesma janela das "peças", PECAS_ATE), a cada 5 min a
#    nuvem olha há quantos minutos a esteira foi lida (campo c6e que o robô 17.90 manda; sem ele, a hora da cópia da esteira);
#  - passou de 30 min (B868_MIN, 15 a 240) e continua assim há pelo menos 10 min de conferência seguida → aviso NA HORA no
#    WhatsApp Web da Stefany: "ESTEIRA DO C6 SEM LEITURA há N min", dizendo onde a aba do C6 está (fechada/travada, tela de
#    login, parada em outra tela, ou na esteira sem ler) e o que fazer;
#  - enquanto continuar parada, repete a cada 2 h (B868_REP, em horas); voltou a ler → zera e uma nova parada avisa de novo;
#  - computador desligado ou robô sem batida: não avisa (isso é o aviso de "robô parado"); ao ligar de manhã há 10 min de
#    tolerância para a aba do C6 entrar e ler.
# Só avisa a Stefany; não chama agente, não fala com cliente, não mexe em proposta. Contador b868_aviso.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

AJUDA = (
  "/* B868 (Stefany 24/12 02:49 'Sim'): aviso NA HORA no WhatsApp Web dela quando a esteira do C6 fica mais de 30 min sem leitura com o robô vivo (caso de 23/12: aba do C6 parada numa tela de alteração das ~21h às ~22h20 e ninguém avisado). Das 8h às 23h; repete a cada 2 h enquanto durar; 10 min de tolerância depois de ligar. B868 = 0 desliga; B868_MIN (30) e B868_REP (2 h) ajustam */\n"
  "const b868On = env => String((env && env.B868) || '1') !== '0';\n"
  "function c6eTexto868(P, min) { const a = (P && P.ab && P.ab.c6) || null; const tela = a && a.p ? (String(a.p).split('/').pop() || '').replace(/^UI\\./i, '').replace(/\\.aspx$/i, '') : ''; let onde;\n"
  "  if (!a || !(a.m >= 0)) onde = 'O robô não informou onde a aba do C6 está. Olhar a aba do Autorizador do C6.';\n"
  "  else if (a.m > 5) onde = 'A aba do C6 não dá sinal há ' + a.m + ' min: está fechada ou travada. Abrir de novo a aba do Autorizador do C6.';\n"
  "  else if (a.pw) onde = 'A aba do C6 está na tela de login. Clicar em Entrar.';\n"
  "  else if (a.p && /AprovacaoConsulta/i.test(a.p)) onde = 'A aba do C6 está na esteira, mas a grade não está sendo lida (C6 lento ou fora do ar?). Recarregar a aba do Autorizador.';\n"
  "  else if (!a.p || /^\\/?(WebAutorizador\\/?)?$/i.test(a.p)) onde = 'A aba do C6 está na página inicial do Autorizador e não foi para a esteira. Recarregar a aba do Autorizador.';\n"
  "  else onde = 'A aba do C6 está parada em outra tela (' + (tela || 'fora da esteira') + ')' + (a.c >= 0 ? ', aberta há ' + a.c + ' min' : '') + '. O robô só sai sozinho, pelo Voltar, se ninguém mexer e não houver nada digitado. Terminar o que está aberto nessa tela ou clicar em Voltar.';\n"
  "  return ['ESTEIRA DO C6 SEM LEITURA há ' + min + ' min', onde + ' Enquanto isso a nuvem não vê pelo C6: assinatura pela esteira, pedido de documento, cancelamento e averbação.']; }\n"
  "async function c6eConfere868(env) { try { if (!b868On(env) || !env.DB || !(await d1x1438(env))) return ''; const ag = Date.now(), hh = horaBR(); if (hh < 8 || hh >= (+env.PECAS_ATE > 0 ? +env.PECAS_ATE : 23)) return 'fora de hora';\n"
  "  const kq = async k => { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first(); return r ? String(r.v) : ''; } catch (e) { return ''; } }; const kp = async (k, v) => { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(v), ag + 7 * 864e5).run(); } catch (e) {} };\n"
  "  if (ag - (+(await kq('c6e868_chk')) || 0) < 5 * 60000) return 'cedo'; await kp('c6e868_chk', ag);\n"
  "  const P = await pecasLe(env); if (!P || ag - (+P.t || 0) > 5 * 60000) return 'sem batida';   /* computador parado ou Chrome fechado: quem avisa é o 'robô parado' */\n"
  "  let min = P.c6e == null ? -1 : +P.c6e; if (!(min >= 0)) { try { const E = await c6Le(env); const tl = E ? (+E.tl || +E.t || 0) : 0; min = tl > 0 ? Math.round((ag - tl) / 60000) : -1; } catch (e) { min = -1; } } if (!(min >= 0)) return 'sem dado';\n"
  "  const lim = Math.max(15, Math.min(240, +env.B868_MIN || 30));\n"
  "  if (min <= lim - 10) { if ((await kq('c6e868_desde')) || (await kq('c6e868_av'))) { await kp('c6e868_desde', ''); await kp('c6e868_av', ''); } return 'lendo'; }\n"
  "  let D = null; try { D = JSON.parse((await kq('c6e868_desde')) || 'null'); } catch (e) { D = null; } if (!D || !(+D.d > 0) || ag - (+D.u || 0) > 15 * 60000) D = { d: ag, u: ag }; else D.u = ag; await kp('c6e868_desde', JSON.stringify(D));   /* 'desde' só vale com conferência seguida: depois da noite ou do computador desligado a contagem recomeça (10 min de tolerância para a aba entrar e ler) */\n"
  "  if (min <= lim || ag - D.d < 10 * 60000) return 'esperando';\n"
  "  const rep = Math.max(1, Math.min(24, +env.B868_REP || 2)) * 3600000; if (ag - (+(await kq('c6e868_av')) || 0) < rep) return 'já avisei';\n"
  "  await kp('c6e868_av', ag); const TX = c6eTexto868(P, min); await avisaNtfy(env, TX[0], TX[1]); try { await cntMais(env, 'b868_aviso'); } catch (e) {} await log(env, 'aviso', 'B868 esteira do C6 sem leitura há ' + min + ' min → aviso à Stefany'); return 'avisou'; } catch (e) { return ''; } }\n"
)

T = [
  ["const PECA_NOME = { atendimento:", AJUDA + "const PECA_NOME = { atendimento:"],
  ["PENDENTE STEFANY|LIGAR HOJE|ROB[ÔO] PARADO|ROB[ÔO] VOLTOU|AGENTE MUDO", "PENDENTE STEFANY|LIGAR HOJE|ROB[ÔO] PARADO|ESTEIRA DO C6 SEM LEITURA|ROB[ÔO] VOLTOU|AGENTE MUDO"],
  ["try { await pecasConfere(env); } catch (e) {} try { await qualiDocVigia(env); } catch (e) {}", "try { await pecasConfere(env); } catch (e) {} try { await c6eConfere868(env); } catch (e) {}   /* B868 */ try { await qualiDocVigia(env); } catch (e) {}"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b868On' not in s, 'o worker já tem a B868 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b868.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
