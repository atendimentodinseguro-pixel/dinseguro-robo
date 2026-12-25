#!/usr/bin/env python3
# Gera o arquivo de trechos da B922 e aplica em nuvem/worker.js
# B922 (plantão do engenheiro, rodada das 23:53 de 24/12; achado no registro log:f2 das 22:25, não virou falha):
#   aumento do salário — a FACTA recusou 108x para a cliente ("Prazo de 108 meses não disponível para esta tabela.
#   Prazos ofertados: 72, 84, 96"), a nuvem simulou de novo em 96x (AUM_PZ) e a oferta saiu certa (o texto ao cliente
#   não fala o prazo). Mas o registro ("oferta enviada (sem margem) · FACTA R$ … em 108x de R$ …"), a NOTA para o agente
#   e o MOTIVO da chamada do agente ("banco FACTA, oferta R$ … em 108x de R$ …") têm "108x" escrito fixo. O agente leu
#   a nota e disse à cliente "parcela de R$ … por mês, em 108 vezes" — a proposta é de 96.
#   Agora: os 9 textos internos (registro, nota e motivo do agente) dizem o prazo da oferta simulada (A.of.term; sem
#   ele o prazo digitado; sem nenhum, 108). Nenhum texto a cliente muda. Chave B922 = 0 volta ao "108x" fixo.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
VELHO = " + ' em 108x de R$ ' + A.parcOf"
NOVO = " + ' em ' + aumPz922(env, A) + 'x de R$ ' + A.parcOf"
ANC = [
    "(A.libOf ? 'oferta R$ ' + A.libOf" + VELHO + " : 'parcela estimada R$ '",
    "'vai JUNTO na oferta completa: ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'oferta enviada (sem margem) · ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'oferta enviada (cliente sem margem): ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'oferta enviada (' + origem + ') · ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'oferta enviada (' + origem + '): ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'SIM = só o aumento') + ') · ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'pediu valor acima do máximo') + '): ' + A.banco + ' R$ ' + A.libOf" + VELHO,
    "'oferta do aumento enviada (cliente já pago na proposta normal): ') + A.banco + ' R$ ' + A.libOf" + VELHO,
]
A0 = "function aumPzOf(m) { const r = /prazos?\\s+ofertados?"
N0 = (
"/* B922 (plantão do engenheiro, 25/12): o prazo que vai escrito no registro, na nota e no motivo do agente é o da oferta simulada. A FACTA recusa 108x para alguns clientes ('Prazos ofertados: 72, 84, 96'), a nuvem simula de novo no maior prazo (AUM_PZ) e esses textos internos continuavam dizendo '108x' fixo — o agente repetia '108 vezes' ao cliente com a proposta em 96. Nenhum texto a cliente muda. B922 = 0 volta ao 108 fixo */\n"
"function aumPz922(env, A) { try { if (String((env && env.B922) || '1') === '0') return 108; const n = Math.round(+(A && A.of && A.of.term) || +(A && A.prazo) || 108); return n >= 6 && n <= 120 ? n : 108; } catch (e) { return 108; } }\n"
)
T = [[A0, N0 + A0]] + [[a, a.replace(VELHO, NOVO)] for a in ANC]
s = W.read_text(encoding='utf-8')
assert 'B922' not in s and 'b922' not in s and 'aumPz922' not in s
assert s.count(VELHO) == 9, s.count(VELHO)
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    assert a != b
    s = s.replace(a, b)
assert s.count(VELHO) == 0, s.count(VELHO)
W.write_text(s, encoding='utf-8')
dest = raiz / ('tools/deploy/publicar/b922.json' if '--publicar' in sys.argv else 'tools/deploy/hunks-b922.json')
dest.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok', dest.name, len(T), 'trechos')
