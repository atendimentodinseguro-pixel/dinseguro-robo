# gera tools/deploy/prontos/b890.json (ROBO_REFIN: nascimento do pedido e trava solta na falha técnica) e aplica no nuvem/worker.js
import json, os
T = [
 ["return { contrato: cs[0], parcela: p ? +p[1].replace(/\\./g, '').replace(',', '.') : 0, cpf: c ? c[1].replace(/\\D/g, '') : '' }; }",
  "const nn = s.match(/nasc\\w*\\D{0,12}(\\d{2}\\/\\d{2}\\/(?:19|20)\\d{2})(?!\\d)/i); return { contrato: cs[0], parcela: p ? +p[1].replace(/\\./g, '').replace(',', '.') : 0, cpf: c ? c[1].replace(/\\D/g, '') : '', nasc: nn ? nn[1] : '' }; }"],
 ["  const tela = async m => { await log(env, 'f2', f4 + ' ROBO_REFIN: '",
  "  const b890 = String(env.B890 || '1') !== '0';   /* B890 (engenheiro 24/12, falhas 4014 e 4024): a trava de 30 min por contrato ficava presa mesmo quando a API não simulava, e o pedido refeito pelo agente era ignorado em silêncio; e a data de nascimento escrita no pedido não era lida. Agora falha técnica solta a trava e o nascimento do pedido serve quando a ficha não tem. Só simula. B890 = 0 desliga */\n  const tela = async m => { if (b890) { try { await kvPut1438(env, kR, '', { expirationTtl: 60 }); } catch (e) {} } await log(env, 'f2', f4 + ' ROBO_REFIN: '"],
 ["const n = String(f.nascimento || f0.nascimento || '').match(/(\\d{2})\\/(\\d{2})\\/(\\d{4})/); if (!n) return tela('sem a data de nascimento');",
  "const n = String(f.nascimento || f0.nascimento || (b890 ? q.nasc : '') || '').match(/(\\d{2})\\/(\\d{2})\\/(\\d{4})/); if (!n) return tela('sem a data de nascimento');"],
]
s = open('nuvem/worker.js', encoding='utf8').read()
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:60]); s = s.replace(a, b)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
os.makedirs('tools/deploy/prontos', exist_ok=True)
json.dump(T, open('tools/deploy/prontos/b890.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
