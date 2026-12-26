# Gera tools/deploy/publicar/b970.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b970.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="return { nasc: nx ? nx[1] : '', contrato: cs[0],"
B1="const bx = s.match(/benef[íi]cio\\D{0,6}(\\d{10})(?!\\d)/i), rx = s.match(/renda\\D{0,8}(\\d{1,3}(?:\\.\\d{3})*,\\d{2}|\\d+,\\d{2})/i), ex = s.match(/esp[ée]cie\\D{0,4}(\\d{1,2})(?!\\d)/i); return { benef: bx ? bx[1] : '', renda: rx ? +rx[1].replace(/\\./g, '').replace(',', '.') : 0, esp: ex ? ex[1] : '', nasc: nx ? nx[1] : '', contrato: cs[0],"
A2="' → segue para a tela' + (b890 ? ' (pedido de novo do mesmo contrato simula outra vez)' : '')); return 0; }; const f0 = await fcFicha(cpf, c => fcPost(env, c));"
B2="' → segue para a tela' + (b890 ? ' (pedido de novo do mesmo contrato simula outra vez)' : '')); if (b970) { try { await nvNota(env, { fone, conv, sid: (P && P.sid) || '' }, 'a nuvem NÃO conseguiu simular a renovação do C6 (contrato ' + q.contrato + '): ' + String(m).slice(0, 160) + '. O pedido foi para a tela. Tem o extrato? Peça de novo com os dados dele na mesma linha: CPF, nascimento, benefício (10 números), espécie, renda e parcela (B970).'); } catch (e970) {} } return 0; }; const b970 = String((env && env.B970) || '1') !== '0'; let f0 = await fcFicha(cpf, c => fcPost(env, c)); if (b970 && q.nasc && q.benef && q.parcela > 0) { const v = f0 && !f0.erro ? f0 : {}; f0 = { nome: v.nome || (P && P.nome) || '', nascimento: q.nasc, beneficio: q.benef, especie: q.esp || (String(v.beneficio || '').replace(/\\D/g, '').replace(/^0+/, '') === q.benef.replace(/^0+/, '') ? v.especie : ''), renda: q.renda || v.renda || 0, beneficios: 1, contratos: [] }; if (!f0.especie) return tela('falta a espécie do benefício no pedido'); try { await cntMais(env, 'b970_pedido'); } catch (e970) {} }   /* B970 (engenheiro 26/12, falhas 4299 a 4304): FullConsig sem os dados do cliente parava a simulação em silêncio; agora valem os do extrato escritos no pedido (nascimento + benefício + parcela), e quando não simula sai uma nota com o motivo. Só simula. B970 = 0 desliga */"
T=[[A1,B1],[A2,B2]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b970.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
