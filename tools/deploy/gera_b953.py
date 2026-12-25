#!/usr/bin/env python3
# Gera tools/deploy/hunks-b953.json (ou publicar/b953.json com --publicar) e aplica em nuvem/worker.js
# B953 — O "BEM-VINDO DE VOLTA" DO BOT NÃO É RESPOSTA
#
# De onde veio: conferência da lista da Stefany de 25/12/2026 19:33. Uma cliente com proposta esperando assinatura voltou pelo anúncio em 24/12
# às 21:05 ("Olá! Posso ter mais informações sobre isso?"). O bot do Zap mandou "Olá! Bem-vindo de volta…", a nuvem mandou "já estou vendo
# aqui pra você, só um instante" e o agente NÃO foi chamado: a nuvem contou a saudação do bot como resposta nossa ("já respondido depois da
# última mensagem do cliente"). Às 8h do dia seguinte o zelador encerrou a conversa. Medido em 3 dias (23 a 25/12): em 94 conversas fechadas
# na fase "sem margem", cerca de 10 clientes tinham escrito e só receberam a saudação.
#
# O que faz: a saudação automática do bot do Zap ("Bem-vindo de volta") deixa de contar como resposta nossa em todos os lugares que decidem se
# o cliente já foi respondido: (1) antes de chamar o agente; (2) e (3) nas duas redes de segurança; (4) no zelador, que agora chama o agente
# em vez de encerrar; (5) na conferência de cliente sem resposta; (6) na lista de tarefas da Stefany.
# Figurinha sozinha (.webp) não chama o agente. Nenhum texto novo a cliente. Chave B953 = 0 desliga. Contador: b953_salvou (chamada que antes seria descartada).
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

AJUDA = r"""/* B953 (Stefany 25/12/2026 19:33; caso real de 24/12 21:05): a saudação do bot do Zap ("Olá! Bem-vindo de volta…") sai sozinha quando o cliente volta; não é resposta nossa. B953 = 0 volta ao de antes */ const SAUD953 = /bem[- ]?vind[oa]s?\s+de\s+volta/i, saud953 = (env, m) => String((env && env.B953) || '1') !== '0' && !!m && m.autor === 'bot' && SAUD953.test(f2TxtMsg(m)) && !f2TxtMsg(m).includes(MARCA), figu953 = (env, m) => String((env && env.B953) || '1') !== '0' && !!m && (/sticker/i.test(String((m.mensagem || {}).type || '')) || /^\s*https?:\/\/\S+\.webp\s*$/i.test(f2TxtMsg(m))); """

T = [
  ["async function agSemNada(env, conv, motivo) { try {", AJUDA + "async function agSemNada(env, conv, motivo) { try {"],
  ["const real = m => m.autor !== 'usuario' && m.autor !== 'system' && ((m.autor === 'comentario'", "const real = m => !saud953(env, m) && m.autor !== 'usuario' && m.autor !== 'system' && ((m.autor === 'comentario'"],
  ["if (ms.some(m => T(m) > tU && real(m))) return 'já respondido depois da última mensagem do cliente';", "if (ms.some(m => T(m) > tU && real(m))) return 'já respondido depois da última mensagem do cliente'; if (ms.some(m => T(m) > tU && saud953(env, m))) { try { await cntMais(env, 'b953_salvou'); } catch (e) {} }"],
  ["(m.autor === 'comentario' || (!['usuario', 'system', 'comentario'].includes(m.autor) && !f2TxtMsg(m).includes(MARCA))));\n      let ninguemEspera", "(m.autor === 'comentario' || (!['usuario', 'system', 'comentario'].includes(m.autor) && !saud953(env, m) && !f2TxtMsg(m).includes(MARCA))));\n      let ninguemEspera"],
  ["const tN8 = Math.max(0, ...ms8.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor) && !f2TxtMsg(m)", "const tN8 = Math.max(0, ...ms8.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor) && !saud953(env, m) && !f2TxtMsg(m)"],
  ["const tN7 = Math.max(0, ...ms7.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor) && !f2TxtMsg(m)", "const tN7 = Math.max(0, ...ms7.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor) && !saud953(env, m) && !f2TxtMsg(m)"],
  ["const us = ms.filter(m => m.autor === 'usuario'); const nos = ms.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor));\n      const tU = us.length", "const us = ms.filter(m => m.autor === 'usuario'); const nos = ms.filter(m => !['usuario', 'system', 'comentario'].includes(m.autor) && !saud953(env, m));   /* B953 */\n      const tU = us.length"],
  ["const ack9 = ag - tU >= 2 * 3600000 && /^", "const ack9 = ag - tU >= 2 * 3600000 && figu953(env, us[us.length - 1]) || ag - tU >= 2 * 3600000 && /^"],
  ["&& tNotaAg < tU && !et.includes(ZEL_ET.sair) && !et.includes(ZEL_ET.sair2) && !(String((us[us.length - 1].mensagem || {}).type", "&& tNotaAg < tU && !et.includes(ZEL_ET.sair) && !et.includes(ZEL_ET.sair2) && !figu953(env, us[us.length - 1]) && !(String((us[us.length - 1].mensagem || {}).type"],
  ["      const ms = (g.j.messages || []).filter(m => m && !m.isRemoved && !['system', 'comentario'].includes(m.autor)).sort((a, b) => T(a) - T(b));\n      const u = ms[ms.length - 1];", "      const ms = (g.j.messages || []).filter(m => m && !m.isRemoved && !['system', 'comentario'].includes(m.autor) && !saud953(env, m)).sort((a, b) => T(a) - T(b));   /* B953 */\n      const u = ms[ms.length - 1];"],
  ["filter(m => m && !m.isRemoved && !['usuario', 'comentario', 'system'].includes(m.autor)).map(m => Date.parse(m.createdAt) || 0)); return nos > +x.t1 + 30000 ? 'já respondemos' : ''; }", "filter(m => m && !m.isRemoved && !['usuario', 'comentario', 'system'].includes(m.autor) && !saud953(env, m)).map(m => Date.parse(m.createdAt) || 0)); return nos > +x.t1 + 30000 ? 'já respondemos' : ''; }"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'saud953' not in s, 'o worker já tem a B953 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b953.json' if '--publicar' in sys.argv else 'hunks-b953.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
