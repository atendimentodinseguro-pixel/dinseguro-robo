#!/usr/bin/env python3
# Gera tools/deploy/publicar/b862.json e aplica em nuvem/worker.js
# B862 — acerto da parte (2) da B860, antes de ela ser usada: a B860 TIRAVA do cadastro a proposta que o New Corban guarda
# como "aguardando assinatura" há mais de 60 dias (ou em andamento há mais de 150). Só que (a) a gravação nunca apaga campo,
# então a linha velha já escrita ficava lá dizendo "esperando assinatura"; (b) para o recontato, saber que o cliente teve
# R$ 29 mil aprovados e não assinou é justamente a informação que a Stefany pediu ("relembrar do que ele já chamou
# atenção"). COMO FICA (chave B862; 0 volta à B860, que tira a linha):
#  - a proposta velha continua na linha do produto, como HISTÓRICO: "… · não assinou (15/01/26)" ou "… · parada desde
#    dd/mm/aa" — nunca mais "esperando assinatura";
#  - fica FORA do "pode pegar" do Total;
#  - se o produto tem outra proposta mais nova e viva, vale a viva;
#  - cliente só com propostas antigas ou canceladas: o Total diz "nada em aberto · antigas sem andamento ou canceladas:
#    novo 29.171,95" (antes o Total antigo ficava sem ser reescrito).
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

T = [
  ["if (o855 && o855.velha) { const t860 = dt(D.created_at), st860 = String(x.stage || ''); if (t860 > 0 && ((st860 === 'awaiting_formalization' && ag - t860 > 60 * 864e5) || (st860 === 'in_progress' && ag - t860 > 150 * 864e5))) continue; }",
   "let vl862 = 0; if (o855 && o855.velha) { const t860 = dt(D.created_at), st860 = String(x.stage || ''); if (t860 > 0 && ((st860 === 'awaiting_formalization' && ag - t860 > 60 * 864e5) || (st860 === 'in_progress' && ag - t860 > 150 * 864e5))) { if (!o855.velhaFica) continue; vl862 = 1; } }   /* B862: em vez de sumir, a proposta velha fica como histórico ('não assinou', 'parada desde') e fora do total; B862 = 0 volta a tirar */"],
  ["tc: dt(D.cancellation_date), tf: dt(D.formalization_date) }); }", "tc: dt(D.cancellation_date), tf: dt(D.formalization_date), vl: vl862 }); }"],
  ["const melhor = A => { const viv = A.filter(a => a.st !== 'canceled'); return (viv.length ? viv : A).slice().sort((a, b) => b.t - a.t)[0] || null; };",
   "const melhor = A => { const viv = A.filter(a => a.st !== 'canceled'), nov = viv.filter(a => !a.vl); return (nov.length ? nov : viv.length ? viv : A).slice().sort((a, b) => b.t - a.t)[0] || null; };"],
  ["const sit = a => a.st === 'paid' ? 'PAGA '", "const sit = a => a.vl ? (a.st === 'awaiting_formalization' ? 'não assinou (' + dd(a.t) + ')' : 'parada desde ' + dd(a.tf || a.t)) : a.st === 'paid' ? 'PAGA '"],
  ["const conta = (k, v, p, st, t) => { E[k] = { v: +v || 0, p: +p || 0, pago: st === 'paid', fora: st === 'canceled' && ag - (+t || 0) > 90 * 864e5 }; };",
   "const conta = (k, v, p, st, t, vl) => { E[k] = { v: +v || 0, p: +p || 0, pago: st === 'paid', fora: !!vl || (st === 'canceled' && ag - (+t || 0) > 90 * 864e5) }; };"],
  ["conta(k, a8.v, k === 'fgts' ? 0 : a8.p, a.st, a.tc || a.t); } }", "conta(k, a8.v, k === 'fgts' ? 0 : a8.p, a.st, a.tc || a.t, a.vl); } }"],
  ["conta('port', troco, 0, grupo.every(a => a.st === 'paid') ? 'paid' : s0.st, s0.tc || s0.t); } }", "conta('port', troco, 0, grupo.every(a => a.st === 'paid') ? 'paid' : s0.st, s0.tc || s0.t, s0.vl); } }"],
  ["+ ' (' + pg.map(k => CAD_NOME854[k]).join(' + ') + ')'; if (t) out.total = t + ' · ' + dd(ag); }",
   "+ ' (' + pg.map(k => CAD_NOME854[k]).join(' + ') + ')'; else if (o855 && o855.velhaFica && ks.some(k => E[k].fora && E[k].v > 0)) t = 'nada em aberto · antigas sem andamento ou canceladas: ' + ks.filter(k => E[k].fora && E[k].v > 0).map(k => CAD_NOME854[k] + ' ' + brl2(E[k].v)).join(' + ');   /* B862: cliente só com proposta antiga ou cancelada — o total antigo não pode ficar valendo */ if (t) out.total = t + ' · ' + dd(ag); }"],
  ["velha: String(env.B860_VELHA || '1') !== '0' }", "velha: String(env.B860_VELHA || '1') !== '0', velhaFica: String(env.B862 || '1') !== '0' }"],
]

def main():
    s = W.read_text(encoding='utf-8')
    assert 'vl862' not in s, 'o worker já tem a B862 — gere a partir do arquivo limpo (git checkout nuvem/worker.js)'
    n0 = len(s)
    for i, (a, b) in enumerate(T):
        assert s.count(a) == 1, 'trecho %d aparece %d vez(es)' % (i + 1, s.count(a))
        s = s.replace(a, b)
    if '--json' in sys.argv:
        W.write_text(s, encoding='utf-8')
        (raiz / 'tools/deploy/publicar/b862.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
    print('%d trecho(s) · %d → %d' % (len(T), n0, len(s)))

if __name__ == '__main__':
    main()
