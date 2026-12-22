#!/usr/bin/env python3
# Gera tools/deploy/publicar/b776.json e aplica em nuvem/worker.js
# B776: portabilidade reprovada por RETENÇÃO do banco de origem ou por "portabilidade já finalizada" → a régua não para calada: manda ao cliente o follow-up pós-retenção (perguntar se o banco ligou/ofereceu/depositou; se não, pedir o extrato atualizado para refazer) e chama o agente.
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
A = "if (/REPROV|CANCEL/i.test(ds + ' ' + stg)) { await fim('proposta ' + id + ' ' + ds + ' ' + stg);"
N = ("if (/REPROV|CANCEL/i.test(ds + ' ' + stg) && String(env.B776 || '1') !== '0') { let f776 = ''; try { const ob7 = await ncReq2(env, 'GET', '/proposals/' + id + '/observations?per_page=15'); const tx7 = ((ob7 && ob7.data) || []).map(o => String((o && o.text) || '')).join(' | ') + ' ' + ds; f776 = /RETEN[CÇ][AÃ]O|RETID[OA]\s+PELO/i.test(tx7) ? 'ret' : /PORTABILIDADE\s+J[AÁ]\s+FINALIZADA/i.test(tx7) ? 'fin' : ''; } catch (e7) {} "
     "if (f776 && (hh < 8 || hh >= 21)) { R.f776 = f776; R.stT = 0; R.prox = f2Prox8(ag); R.parou = 1; await grava(); break; } "
     "if (f776) { let ja7 = false; try { const k7 = 'f776_' + String(R.fone).replace(/\\D/g, '').slice(-8); const q7 = await env.DB.prepare('INSERT OR IGNORE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k7, String(id), ag + 7 * 864e5).run(); ja7 = !(q7 && q7.meta && +q7.meta.changes === 1); } catch (e7) {} "
     "if (!ja7) { let r7 = null; try { r7 = await manda(RPT776(f776, R.nm, R.bco)); } catch (e7) {} try { await agente('a portabilidade foi ' + (f776 === 'ret' ? 'RETIDA pelo banco de origem (retenção do cliente)' : 'recusada porque o contrato JÁ TEVE OUTRA PORTABILIDADE FINALIZADA') + ' (NC ' + id + '). A nuvem ' + (r7 && r7.ok ? 'JÁ MANDOU' : 'TENTOU mandar (falhou: ' + String((r7 && r7.motivo) || '?').slice(0, 60) + ')') + ' ao cliente o follow-up (B776): perguntar se o banco antigo ligou, ofereceu condição ou depositou valor. Se ele disser que NÃO → pedir o extrato de empréstimos atualizado, conferir se o contrato continua igual e refazer a troca (PEDIDO À NUVEM: TROCA). Nunca orientar a aceitar a retenção (B551). Não repetir a pergunta se já saiu.'); } catch (e7) {} } "
     "await fim('proposta ' + id + ' ' + ds + ' ' + stg + ' · ' + (f776 === 'ret' ? 'retenção' : 'portabilidade já finalizada') + (ja7 ? ' (follow-up já mandado a este cliente)' : ' → follow-up ao cliente + agente (B776)')); try { await avisaNtfy(env, 'Port ' + (R.nm || '') + ': ' + (f776 === 'ret' ? 'retenção do banco de origem' : 'portabilidade já finalizada'), 'NC ' + id + ': ' + ds + '. ' + (ja7 ? 'O follow-up já tinha saído para este cliente.' : 'A nuvem mandou ao cliente a pergunta pós-retenção e chamou o agente (B776).')); } catch (e) {} R.parou = 1; break; } }   "
     "/* B776 (Stefany 22/12 15:26, casos Alvaro e Valter: a troca foi retida/recusada e ninguém voltou ao cliente): retenção ou 'portabilidade já finalizada' → follow-up ao cliente (uma vez por cliente em 7 dias; fora das 8h–21h espera) + agente. B776 = 0 volta ao antigo (só para a régua) */ "
     + A)
F = ("const RPT776 = (t, nm, b) => { const B = String(b || '').trim(); const o = B ? rptArt(B) + ' ' + B : 'o banco antigo'; const O = o.charAt(0).toUpperCase() + o.slice(1); const oi = 'Oi' + (nm ? ', ' + nm : '') + '! Aqui é a Monara, da Dinseguro 😊\\n\\n'; const ext = '\\n\\nSe não teve nada disso, me manda o seu *extrato de empréstimos atualizado* (app ou site *Meu INSS*, em PDF) que eu confiro ' + (t === 'ret' ? 'se o contrato continua igual e refaço a troca pra você 🙏' : 'como o contrato está hoje e vejo o que dá pra fazer pra você 🙏');"
     " return t === 'ret' ? oi + 'Passando para te atualizar da troca do seu contrato' + (B ? ' ' + (rptArt(B) === 'a' ? 'da' : 'do') + ' ' + B : '') + ': ' + o + ' não liberou o contrato e informou que fez uma *retenção*.\\n\\nMe conta uma coisa: ' + o + ' entrou em contato com você, ofereceu alguma condição ou depositou algum valor na sua conta para você ficar com ' + (rptArt(B) === 'a' && B ? 'ela' : 'eles') + '?' + ext"
     " : oi + 'Passando para te atualizar da troca do seu contrato: o banco informou que esse contrato *já teve uma portabilidade finalizada*, ou seja, ele foi levado para outro banco antes da nossa.\\n\\nMe conta uma coisa: você fez alguma troca ou renovação desse contrato com outro banco, ou recebeu algum valor na sua conta por ela?' + ext; };   /* B776: textos aprovados pela Stefany 22/12 15:26 (follow-up pós-retenção) */\n")
B = "const rptArt = b => /^(caixa|qi|facta|quali)/i.test(String(b || '').trim()) ? 'a' : 'o';"
T = [[A, N], [B, B + "\n" + F.rstrip('\n')]]
def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src
if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b776.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'const RPT776' not in s: W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
