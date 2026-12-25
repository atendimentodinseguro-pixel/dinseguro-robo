#!/usr/bin/env python3
# Gera tools/deploy/hunks-b939.json (ou publicar/b939.json com --publicar) e aplica em nuvem/worker.js
# B939 — DOIS BENEFÍCIOS DO MESMO CÓDIGO: VALE SÓ O MAIS RECENTE
#
# De onde veio: Stefany 25/12/2026 16:34 (cliente com 2 benefícios código 42): "Qual foi a regra que eu passei? Quando tem 2 benefícios do mesmo
# código, qual que ele deve levar em consideração?… Eu já tinha passado essa regra antes. Qual a regra que está seguindo para a gente poder ajustar?"
# A regra dela: 24/11 — benefícios consignáveis da MESMA espécie: usar só o mais recente (DDB); espécies diferentes: simular os dois.
# 12/11 — só benefício ATIVO conta. 20/11 — entre vários: ativo, com margem, DDB mais recente.
#
# O que a nuvem fazia: entre os ativos, o de MAIOR margem; e, se o outro ativo também tinha margem, oferecia os dois sem olhar o código
# (caso real de 24/12: dois código 92 ativos e o cliente recebeu "os seus 2 benefícios têm valor liberado").
#
# O que muda (só na escolha do FullConsig, fcEscolhe): entre os ATIVOS do mesmo código fica 1 — com margem (R$ 25 ou mais), o de DDB mais nova;
# DDB igual ou sem data (31/12/1969) → o de número maior. O mais antigo sai da simulação, da oferta completa, da troca e do refin; continua
# servindo para completar conta e endereço, e o agente recebe a informação de que ele existe e não se usa. Códigos diferentes: tudo como antes.
# Chave B939 = 0 desliga. Contador: b939_antigo.
import json, pathlib, sys

raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem/worker.js'

BLOCO = r"""/* B939 DOIS BENEFÍCIOS DO MESMO CÓDIGO (Stefany 24/11, cobrada em 25/12/2026 16:34 "quando tem 2 benefícios do mesmo código, qual que ele deve levar em consideração?"): entre os ATIVOS da mesma espécie vale só um — com margem, o de DDB mais recente (sem data ou igual: o número maior). Códigos diferentes continuam indo os dois. Devolve os mais antigos, que ficam de fora. B939 = 0 desliga */
let ENV939 = null;
function antigos939(todos) { if (String((ENV939 && ENV939.B939) || '1') === '0') return []; const G = {}; for (const b of todos || []) { const e = String((b && b.especie) || '').replace(/\D/g, '').padStart(2, '0'); if (!b || (b.situacao && b.situacao !== 'ATIVO') || !/^[1-9]\d$|^0[1-9]$/.test(e)) continue; (G[e] = G[e] || []).push(b); }
  const d = b => { const q = String(b.ddb || '').match(/(\d{2})\/(\d{2})\/(\d{4})/); return q && +q[3] > 1970 ? Date.UTC(+q[3], +q[2] - 1, +q[1]) : 0; }, n = b => +String(b.beneficio || '').replace(/\D/g, '') || 0, novo = (a, b) => d(b) - d(a) || n(b) - n(a), fora = [];
  for (const L of Object.values(G)) { if (L.length < 2) continue; const com = L.filter(b => +b.margem >= 25), fica = (com.length ? com : L).slice().sort(novo)[0]; fora.push(...L.filter(b => b !== fica)); } return fora; }
"""

T = [
  ["function fcEscolhe(todos) { const ativos = todos.filter(b => !b.situacao || b.situacao === 'ATIVO'); const melhor =",
   BLOCO + "function fcEscolhe(todos) { const antigos = typeof antigos939 === 'function' ? antigos939(todos) : [], ativos = todos.filter(b => (!b.situacao || b.situacao === 'ATIVO') && !antigos.includes(b)); if (antigos.length && ENV939) cntMais(ENV939, 'b939_antigo').catch(() => {}); /* B939 */ const melhor ="],
  ["outros: todos.filter(x => x !== melhor).map(x => ({ beneficio: x.beneficio, especie: x.especie, situacao: x.situacao, margem: x.margem, ddb: x.ddb, renda: x.valorBeneficio })), outrosF: todos.filter(x => x !== melhor).map(",
   "outros: todos.filter(x => x !== melhor && !antigos.includes(x)).map(x => ({ beneficio: x.beneficio, especie: x.especie, situacao: x.situacao, margem: x.margem, ddb: x.ddb, renda: x.valorBeneficio })), antigos939: antigos.map(x => ({ beneficio: x.beneficio, especie: x.especie, situacao: x.situacao, margem: x.margem, ddb: x.ddb })), outrosF: todos.filter(x => x !== melhor && !antigos.includes(x)).map("],
  ["async function fcPost(env, corpo) { for (let i = 0; i < 2; i++) {", "async function fcPost(env, corpo) { ENV939 = env; for (let i = 0; i < 2; i++) {"],
  # o extrato que o cliente mandou pode ser do mais antigo: continua reconhecido como dele
  ["const o = (f.outros || []).find(q => q && nb1687(q.beneficio) === b); if (o) {", "const o = (f.outros || []).concat(f.antigos939 || []).find(q => q && nb1687(q.beneficio) === b); if (o) {"],
  # o agente fica sabendo que existe outro do mesmo código e que não se usa
  ["+ (f.bloqueado ? ' · bloqueado: ' + f.bloqueado : '') + '. Responder o cliente AGORA pela regra: margem", "+ (f.bloqueado ? ' · bloqueado: ' + f.bloqueado : '') + ((f.antigos939 || []).length ? ' · ⛔ não usar: ' + f.antigos939.map(b => 'benefício final ' + String(b.beneficio || '').slice(-4)).join(', ') + ' (mesmo código, mais antigo: vale só o mais recente)' : '') + '. Responder o cliente AGORA pela regra: margem"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'antigos939' not in s, 'o worker já tem a B939 — gere a partir do arquivo limpo'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es): %s' % (i, s.count(a), a[:90])
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        destino = raiz / 'tools/deploy' / ('publicar/b939.json' if '--publicar' in sys.argv else 'hunks-b939.json')
        destino.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    if '--para' in sys.argv:   # cópia para teste, sem tocar no worker do repositório
        pathlib.Path(sys.argv[sys.argv.index('--para') + 1]).write_text(s, encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
