#!/usr/bin/env python3
# Gera tools/deploy/publicar/b872.json e aplica em nuvem/worker.js
# B872 (plantão do engenheiro 24/12, rodada das 03:53) — FALHAS FALSAS do aumento quando o BANCO recusa por política.
# Itens 26 e 32 do manual do plantão. Em 7 dias, 56 linhas viraram falha só por terem "não deu oferta" no texto, com o
# fluxo certo (falhas 3974 a 3977 em 24/12, mesmo cliente: a FACTA recusou "contrato inferior ao valor mínimo", a nuvem
# seguiu para o sem margem de sempre e chamou o agente, que avisou o cliente):
#   · "AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta → agente chamado para avisar que a troca não saiu" (38)
#   · "AUMENTO: junto da troca: entra pela conta, mas o banco não deu oferta · <banco>: <motivo>" (9)
#   · "AUMENTO: … entra pela conta…, mas a simulação do banco não deu oferta → sem margem de sempre · <banco>: <motivo>" (9)
# Cada tipo novo de falha abre uma sessão do engenheiro da nuvem e enche o registro que o plantão lê.
# Agora NÃO é falha:
#   · a linha do AUMENTO DEPOIS só quando termina com "agente chamado para avisar que a troca não saiu" (sem esse fim —
#     ninguém foi chamado — continua falha; "erro …" continua falha);
#   · as linhas do AUMENTO só quando TODOS os motivos são recusa do banco: cada um começa com o nome do banco, nenhum é
#     erro passageiro (AUM_TRANS: erro interno, 50x, tempo esgotado, running…), nem limite de requisições (AUM_LIM), nem
#     tem cara de erro técnico (HTTP, rede, JSON, token, credencial, "recusada: failed"…). Um motivo assim → continua falha.
# Só muda o que conta como falha: nada muda para cliente, agente ou Stefany. Chave B872 (0 volta ao de antes).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

A = "const falhaTxt = (env, linha) => { const t = String(linha); "
B = ("/* B872 (plantão do engenheiro 24/12, itens 26 e 32 do manual): recusa do BANCO por política na simulação do aumento não é falha — 56 linhas em 7 dias (3974 a 3977 em 24/12) viravam falha pela expressão 'não deu oferta' com o fluxo certo (sem margem de sempre, agente chamado). Continua falha: motivo passageiro (AUM_TRANS), limite de requisições, erro técnico, linha sem motivo e o AUMENTO DEPOIS em que o agente NÃO foi chamado. B872 = 0 desliga */\n"
     "const FAL872_TEC = /HTTP \\d{3}|\\b40[0-9]\\b|fetch|network|\\brede\\b|JSON|Unexpected|undefined|\\bnull\\b|not a function|Cannot|TypeError|ReferenceError|unauthor|token|credencia|\\blogin\\b|senha|recusada: (failed|error|erro|completed|\\{|\\[)/i;\n"
     "const fal872 = (env, s) => { const ms = String(s || '').split(' · ').map(x => x.trim()).filter(Boolean); return ms.length > 0 && ms.every(m => /^[A-ZÀ-Ú0-9][A-ZÀ-Ú0-9 ]{1,19}: \\S/.test(m) && !AUM_TRANS.test(m) && !AUM_LIM.test(m) && !FAL872_TEC.test(m)); };   /* todos os motivos são recusa do banco */\n"
     "const b872Nao = (env, t) => { if (String((env && env.B872) || '1') === '0') return false; if (/^\\S{1,8} AUMENTO DEPOIS: não entra no aumento ou o banco não deu oferta → agente chamado para avisar que a troca não saiu$/.test(t)) return true; const m = /^\\S{1,8} AUMENTO: [\\s\\S]*?, mas (?:o banco não deu oferta|a simulação do banco não deu oferta → sem margem de sempre) · ([\\s\\S]+)$/.exec(t); return !!(m && fal872(env, m[1])); };\n"
     + A + "if (typeof b872Nao === 'function' && b872Nao(env, t)) return '';   /* B872 */ ")

T = [[A, B]]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'b872Nao' not in s, 'o worker já tem a B872 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b872.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
