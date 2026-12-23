#!/usr/bin/env python3
# Gera tools/deploy/publicar/b841.json e aplica em nuvem/worker.js
# B841 (Stefany 23/12 16:45, "3 sim" à pergunta: 'Fazer a nuvem simular na FACTA, já na oferta normal, os contratos pequenos
# (saldo abaixo de R$ 2.000) que hoje nunca são oferecidos para troca?'). Caso real do dia: cliente com contrato pequeno do C6
# e outro de banco menor; Quali e C6 exigem saldo a partir de R$ 2.000 e a conta rápida da oferta (sem ir ao banco) não tem
# fórmula da FACTA — ela só entrava na hora de digitar. Resultado: contrato que só a FACTA pode portar nunca era oferecido.
# AGORA, só na OFERTA ao cliente (a oferta completa e a do 2º benefício):
#  - contrato que a conta rápida deixou sem banco, que a FACTA não recusa pela regra dela (banco de origem, parcela mínima,
#    parcelas pagas, idade) e com saldo abaixo de R$ 2.000 → a nuvem SIMULA NA FACTA DE VERDADE (New Corban), no máximo
#    B841_MAX (2) contratos por cliente, os de maior parcela, ao mesmo tempo, esperando no máximo B841_SEG (25) segundos;
#  - a FACTA deu troco (a partir do mínimo dela) sem aumentar a parcela → o contrato entra na oferta como troca, com o troco
#    de verdade; não deu → o aviso do contrato ganha o que a FACTA respondeu.
#  - margem negativa fica como estava (não simula). Na digitação nada muda: quem aceitar segue o caminho de sempre.
# Chaves: B841 = 0 desliga; B841_TODOS = 1 estende a qualquer contrato sem banco na conta rápida (não só os de saldo abaixo
# de R$ 2.000) — fica DESLIGADO: não foi pedido. Registro no log 'port'.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'

BLOCO = r'''  /* B841 (Stefany 23/12 16:45 '3 sim'): contrato pequeno (saldo abaixo de R$ 2.000) que a conta rápida deixa sem banco e que a FACTA não recusa pela regra → simula NA FACTA de verdade, só na oferta ao cliente (opts.facta841). B841 = 0 desliga; B841_TODOS = 1 estende a todo contrato sem banco */
  if (opts.facta841 && D.facta841 && D.facta === true && C841.length) { try { const B8 = PORT_BANCOS.FACTA, rg8 = portRg(RG, 'FACTA'); const seg8 = +D.facta841Seg > 0 ? +D.facta841Seg : 25;
      const lim8 = C841.filter(x => D.facta841Todos || (+x.c.quitacao > 0 && +x.c.quitacao < 2000)).sort((a, b) => (+b.c.parcela || 0) - (+a.c.parcela || 0)).slice(0, +D.facta841Max > 0 ? +D.facta841Max : 2);
      const um8 = x => Promise.race([Promise.resolve().then(() => (opts.factaSim841 || portFacta)(D, B8, F, [x.c], com, rg8, {})), new Promise(r9 => setTimeout(() => r9({ ofertas: [], recusa: 'a FACTA não respondeu em ' + seg8 + ' s' }), seg8 * 1000))]).catch(e => ({ ofertas: [], recusa: 'erro na simulação: ' + String((e && e.message) || e).slice(0, 60) }));
      const rs8 = await Promise.all(lim8.map(um8)); let n8 = 0;
      rs8.forEach((x9, i) => { const c = lim8[i].c, av = lim8[i].av; const o = ((x9 && x9.ofertas) || []).filter(o9 => o9 && +o9.troco > 0 && !(+o9.parcela > +c.parcela + 0.011)).sort((a, b) => (+b.troco || 0) - (+a.troco || 0))[0]; const ia = R.avisos.indexOf(av);
        if (o) { const pn = portN2(+o.parcela > 0 ? +o.parcela : c.parcela); R.contratos.push(Object.assign({ contrato: String(c.contrato), bancos: { FACTA: { troco: portN2(o.troco), taxa: o.taxa != null ? portN2(o.taxa) : null } }, recusas: {}, troco: portN2(o.troco), banco: c.banco, bancoNome: c.bancoNome, parcela: pn, facta841: 1 }, +c.parcela > pn + 0.005 ? { parcOrig: portN2(c.parcela) } : {})); if (ia >= 0) R.avisos.splice(ia, 1); n8++; }
        else if (ia >= 0) R.avisos[ia] = av + ' / FACTA (simulada no banco, B841): ' + String((x9 && x9.recusa) || 'sem oferta').slice(0, 80); });
      if (lim8.length) { R.facta841 = n8; try { await D.log('PORT …' + R.cpfFim + ': B841 simulou na FACTA ' + lim8.length + ' contrato(s) pequeno(s) que a conta rápida deixava sem banco → ' + n8 + ' com oferta'); } catch (e) {} } } catch (e) {} }
'''

T = [
  # 1) as chaves, junto das outras da FACTA
  ["factaSobra: String(env.PORT_FACTA_SO_SOBRA || '1') !== '0',",
   "factaSobra: String(env.PORT_FACTA_SO_SOBRA || '1') !== '0', facta841: String(env.B841 || '1') !== '0', facta841Todos: String(env.B841_TODOS || '0') === '1', facta841Max: Math.max(1, Math.min(4, +env.B841_MAX || 2)), facta841Seg: Math.max(5, Math.min(40, +env.B841_SEG || 25)),   /* B841 */"],
  # 2) a conta rápida guarda os contratos que ficaram sem banco e que a FACTA não recusa pela regra
  ["let NC2; for (const c0 of (f.contratos || [])) { const c = Object.assign({}, c0);",
   "let NC2; const C841 = []; for (const c0 of (f.contratos || [])) { const c = Object.assign({}, c0);"],
  ["if (p.troco > 0) R.contratos.push(p); else R.avisos.push('contrato ' + c.contrato + ' (' + (c.bancoNome || c.banco) + '): ' + (Object.entries(p.recusas).map(([b9, m9]) => (b9 === 'QUALIBANK' ? 'Quali' : b9) + ': ' + m9).join(' / ') || 'não cabe')); }",
   "if (p.troco > 0) R.contratos.push(p); else { const av841 = 'contrato ' + c.contrato + ' (' + (c.bancoNome || c.banco) + '): ' + (Object.entries(p.recusas).map(([b9, m9]) => (b9 === 'QUALIBANK' ? 'Quali' : b9) + ': ' + m9).join(' / ') || 'não cabe'); R.avisos.push(av841); if (!neg && !p.recusas.FACTA) C841.push({ c, av: av841 }); } }"],
  # 3) depois da conta rápida: FACTA de verdade para os pequenos
  ["  // C6 aceita no máximo 2 propostas abertas por CPF (a 3ª é cancelada): com refin no C6, a portabilidade não vai para o C6 (regra 13, oferta completa)\n",
   BLOCO + "  // C6 aceita no máximo 2 propostas abertas por CPF (a 3ª é cancelada): com refin no C6, a portabilidade não vai para o C6 (regra 13, oferta completa)\n"],
  # 4) só as ofertas ao cliente pedem a simulação
  ["ng8, { fone: String(P.fEnvio || P.fone || '') }));", "ng8, { fone: String(P.fEnvio || P.fone || ''), facta841: 1 }));"],
  ["const pv = await portPrevia(portDeps(env), o.cpf, { f: f2, fone: o.fone });", "const pv = await portPrevia(portDeps(env), o.cpf, { f: f2, fone: o.fone, facta841: 1 });"],
]

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8'); n0 = len(s)
  for a, b in T:
    assert s.count(a) == 1, ('trecho não é único', s.count(a), a[:90])
    s = s.replace(a, b)
  W.write_text(s, encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b841.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print(len(T), 'trecho(s) ·', n0, '→', len(s))
