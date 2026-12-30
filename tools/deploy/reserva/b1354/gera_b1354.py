# gera os trechos da B1354 (conferência dos avisos lê o código da entrega no formato novo da B1277)
# uso: python3 gera_b1354.py <worker.js de entrada> <worker.js de saída> <b1354.json de saída>
import json, sys
ent, sai, arq = sys.argv[1], sys.argv[2], sys.argv[3]
s = open(ent, encoding='utf-8').read()
tr = [
 ["async function conf1126Faz(env, ag) {", r"""/* B1354 (chat principal 30/12/2026): A CONFERÊNCIA DOS AVISOS FICOU CEGA COM A B1277. Desde 29/12 19:24 a fila do número web sai pelo Zap e a linha do tempo (lt) guarda o 'de' como 'WhatsApp Web do robô · nuvem_<código> · Atendimento 8'. A conferência pegava o código como 'o que vem depois do último ·', ou seja, 'Atendimento 8', e nenhuma entrega pelo número web valia mais como prova: em 30/12 às 11h foram à Stefany 19 'sem aviso' e os 10 conferidos na conversa tinham recebido (Dia N das 10:01 às 10:14; desbloqueio e anuência das 09:33 às 10:42). Agora o código é o pedaço que começa com 'nuvem_', esteja onde estiver; sem esse pedaço vale a leitura antiga. E linha marcada 'NÃO SAIU' (número fora do WhatsApp, recusa do Zap) deixa de contar: antes ela valia como aviso entregue. B1354 = 0 volta à leitura antiga. */ const cod1354 = (env, de) => { const s = String(de || ''), velho = s.replace(/^.*·\s*/, ''); if (String((env && env.B1354) || '1') === '0') return velho; if (/NÃO SAIU/.test(s)) return null; const m = /(?:^|·)\s*(nuvem_[^·]*?)\s*(?:·|$)/.exec(s); return m ? m[1] : velho; };
async function conf1126Faz(env, ag) {"""],
 ["(P.wa[f8] = P.wa[f8] || []).push({ t: +l.t || 0, cod: String(l.de || '').replace(/^.*·\\s*/, ''), tx: String(l.tx || '') });", "const cd54 = cod1354(env, l.de); if (cd54 === null) continue; (P.wa[f8] = P.wa[f8] || []).push({ t: +l.t || 0, cod: cd54, tx: String(l.tx || '') });"],
]
for v, n in tr:
    assert s.count(v) == 1, (s.count(v), v[:80])
    s = s.replace(v, n)
json.dump(tr, open(arq, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
open(sai, 'w', encoding='utf-8').write(s)
print('trechos:', len(tr), '· tamanho', len(open(ent, encoding='utf-8').read().encode()), '→', len(s.encode()))
