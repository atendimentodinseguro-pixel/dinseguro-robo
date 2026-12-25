#!/usr/bin/env python3
# Gera tools/deploy/hunks-b930.json (ou publicar/b930.json com --publicar) e aplica em nuvem/worker.js
# B930 — CONTRATO SUSPENSO QUE AINDA OCUPA A MARGEM (Stefany 25/12 14:19 e 14:21)
#
# De onde veio: cliente do Quali assinou o empréstimo novo e o banco devolveu "Margem consignável excedida". A consulta
# (FullConsig) mostrava margem livre porque não lista o contrato SUSPENSO no INSS; no extrato, a margem estava toda usada
# por ele. O extrato chegou 6 minutos depois da assinatura e a nuvem não ligou uma coisa à outra: a regra da margem
# frustrada (B700) só valia com o benefício BLOQUEADO, e o dessa cliente estava liberado.
#
# O que muda:
#  1. A leitura do extrato (nota e chamada do agente) passa a listar os contratos suspensos e avisa que a consulta não os vê.
#  2. B700 vale também com o benefício LIBERADO, com provas a mais de que não é a nossa proposta que ocupa a margem: o extrato
#     tem de trazer a lista completa dos contratos e nenhum com a parcela da nossa proposta; extrato emitido há até 72 h.
#  3. Texto próprio para o cliente (sem falar em desbloqueio) e, havendo suspenso, diz qual banco e o que pedir.
# Chave: B930 = 0 desliga tudo. Contador: b930_livre.
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]; W = raiz / 'nuvem/worker.js'
AJUDA = (
  "/* B930 (Stefany 25/12 14:21 'tenho que corrigir também para a nuvem e para o agente… conseguir analisar o extrato ali logo'; caso real: empréstimo novo assinado e devolvido por 'margem consignável excedida' — um contrato SUSPENSO no INSS ocupava a margem; a consulta não lista contrato suspenso e dizia que tinha margem; o extrato mostrava). Lista os suspensos na leitura do extrato e faz a margem frustrada (B700) valer também com o benefício liberado. B930 = 0 desliga */ "
  "const b930On = env => String((((env || (typeof ENV892 === 'undefined' ? null : ENV892)) || {}).B930) || '1') !== '0'; "
  "const susp930 = EX => ((EX && EX.ctr) || []).filter(c => c && c.sit === 'Suspenso' && +c.parcela > 0); "
  "const banco930 = c => BANCO_NOME[String((c && c.banco) || '')] || ('banco ' + String((c && c.banco) || '?')); "
  "const suspTx930 = EX => { const S = susp930(EX); return S.length ? ' · ⚠️ CONTRATO SUSPENSO que AINDA OCUPA A MARGEM: ' + S.map(c => banco930(c) + ' final ' + String(c.contrato || '').replace(/\\D/g, '').slice(-5) + ' (parcela R$ ' + brl2(c.parcela) + ')').join('; ') + '. A consulta (FullConsig) não mostra contrato suspenso e diz que tem margem livre: vale a do EXTRATO. A margem só volta com a baixa desse contrato no INSS, pedida pelo cliente ao banco dele' : ''; }; "
  "function livre930(env, EX, ag) { if (!b930On(env) || !EX || !EX.ok || EX.bloq !== 0 || typeof EX.disp !== 'number') return false; const C = Array.isArray(EX.ctr) ? EX.ctr : []; if (!C.length || !(+EX.ativos >= 0) || C.length < +EX.ativos + (+EX.susp || 0)) return false; return !!(+EX.emitT && ag - (+EX.emitT) < 72 * 3600000); }   /* benefício liberado: só com a lista completa dos contratos e extrato novo */ "
  "const tem930 = (EX, parc) => ((EX && EX.ctr) || []).some(c => Math.abs((+c.parcela || 0) - (+parc || 0)) < 0.03);   /* a nossa proposta já está no extrato = é ela que ocupa a margem */ "
  "const TX930 = (nm, banco, lib, EX) => { const S = susp930(EX); return (nm ? nm + ', o' : 'O') + 'lhei o seu extrato com calma 🙏 A margem do seu benefício está toda usada (disponível hoje: R$ ' + brl2(EX.disp) + '), então ' + (banco ? 'o ' + banco : 'o banco') + ' não consegue liberar agora a proposta' + (lib ? ' de R$ ' + brl2(lib) : '') + '.\\n\\n' + (S.length ? 'O motivo é ' + (S.length > 1 ? 'que estes contratos estão *suspensos* no INSS, mas ainda não foram baixados e seguram' : 'que este contrato está *suspenso* no INSS, mas ainda não foi baixado e segura') + ' a sua margem:\\n' + S.map(c => '• *' + banco930(c) + '*, parcela de R$ ' + brl2(c.parcela)).join('\\n') + '\\n\\nLiga para ' + (S.length > 1 ? 'esses bancos' : 'esse banco') + ' e pergunta se dá para fazer a *baixa* no INSS. Quando a margem voltar, me manda um extrato novo que eu refaço para você 😊' : 'Se aparecer uma opção que caiba no seu benefício, como a troca de algum contrato sem aumentar o desconto, eu te aviso aqui.'); }; "
)
R0 = "const f2ExtratoResumo = EX => 'EXTRATO DE EMPRÉSTIMO LIDO"
T = [
  [R0, AJUDA + R0],
  ["(EX.ativos !== undefined ? ' · contratos ativos: ' + EX.ativos : '') + '. A margem do extrato vale mais", "(EX.ativos !== undefined ? ' · contratos ativos: ' + EX.ativos : '') + (b930On() ? suspTx930(EX) : '') + '. A margem do extrato vale mais"],
  ["function mfrustAcha700(props, EX, ag) { if (!EX || !EX.ok || EX.bloq !== 1 ||", "function mfrustAcha700(props, EX, ag, liv930) { if (!EX || !EX.ok || (EX.bloq !== 1 && !liv930) ||"],
  [".filter(q => +((q.proposal || {}).installment_amount) > (+EX.disp || 0) + 1);", ".filter(q => +((q.proposal || {}).installment_amount) > (+EX.disp || 0) + 1).filter(q => !liv930 || !tem930(EX, (q.proposal || {}).installment_amount));"],
  ["!env.NC_TOKEN || !EX || !EX.ok || EX.bloq !== 1) return ''; const fone = String(q.fone || '');", "!env.NC_TOKEN || !EX || !EX.ok) return ''; const liv930 = livre930(env, EX, Date.now()); if (EX.bloq !== 1 && !liv930) return ''; const fone = String(q.fone || '');"],
  ["const M = mfrustAcha700((j && j.data) || [], EX, Date.now()); if (!M) return '';", "const M = mfrustAcha700((j && j.data) || [], EX, Date.now(), liv930); if (!M) return '';"],
  ["MFRUST_TX(nm, bn, lib, EX.disp))", "(liv930 ? TX930(nm, bn, lib, EX) : MFRUST_TX(nm, bn, lib, EX.disp)))"],
  ["try { await cntMais(env, 'b700_frust'); } catch (e) {}", "try { await cntMais(env, liv930 ? 'b930_livre' : 'b700_frust'); } catch (e) {}"],
  ["'MARGEM FRUSTRADA (B700): o extrato de hoje mostra o benefício BLOQUEADO e margem", "'MARGEM FRUSTRADA (' + (liv930 ? 'B930' : 'B700') + '): o extrato mostra o benefício ' + (liv930 ? 'LIBERADO' : 'BLOQUEADO') + ' e margem"],
  ["') ainda não averbou, então NÃO é ela", "') ' + (liv930 ? 'não aparece nos contratos do extrato' : 'ainda não averbou') + ', então NÃO é ela"],
  ["dia da liberação). Não cancelar a proposta. Agente:", "dia da liberação). Não cancelar a proposta.' + (b930On(env) ? suspTx930(EX) : '') + (liv930 ? ' Se o banco devolver \"margem excedida\", NÃO é aprovação: não dar parabéns nem prazo. Quando vier extrato novo com a margem livre, refazer a proposta.' : '') + ' Agente:"],
  ["'), benefício bloqueado. ' + via", "'), benefício ' + (liv930 ? 'liberado' : 'bloqueado') + '. ' + via"],
]
s = W.read_text(encoding='utf8')
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:110])
    s = s.replace(a, b)
W.write_text(s, encoding='utf8')
pub = '--publicar' in sys.argv
dst = raiz / ('tools/deploy/publicar/b930.json' if pub else 'tools/deploy/hunks-b930.json')
dst.write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf8'); print('ok', dst)
