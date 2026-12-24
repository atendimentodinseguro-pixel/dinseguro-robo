#!/usr/bin/env python3
# Gera tools/deploy/publicar/b902.json e aplica em nuvem/worker.js
# B902 (plantão do engenheiro 24/12, rodada das 12:53) — CEP padrão do Amapá não existe mais.
#   Caso real 24/12 12:52 e 13:00 (cliente com DDD 96): a troca foi ao C6 e voltou "CEP: Cep 68900-000 não Encontrado" nas duas
#   operações; o agente tentou AJUSTAR DADOS cep= e a nuvem não fez (o ajuste é do empréstimo novo). 68900-000 era o CEP geral de
#   Macapá: a cidade passou a ter CEP por rua e o geral saiu da base dos Correios. Ele está em dois lugares:
#   (1) na tabela do CEP padrão da capital pelo DDD (F2_CEP_CAP, regra da Stefany de 09/12 "CEP nunca para a digitação"):
#       o último recurso do Amapá era justamente o CEP que o banco recusa → passa a ser 68900-073 (Avenida FAB, Central, Macapá);
#   (2) no cadastro de cliente antigo (ficha do FullConsig/Multicorban): na troca, ficha com esse CEP geral passa a valer como
#       "sem endereço" e a nuvem usa o endereço padrão da capital pelo DDD, como já faz quando a ficha vem sem CEP.
#   Nada muda para os outros estados nem para ficha com CEP de rua. Nenhuma mensagem a cliente. B902 = 0 volta ao que era.
import json, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'
T = [
["AC: '69900000', AP: '68900000', RR: '69301000' };\n",
 "AC: '69900000', AP: '68900073', RR: '69301000' };\nconst F2_CEP_ANT902 = { AP: '68900000' }; const F2_CEP_GERAL902 = { '68900000': 'AP' }; const f2CepCap902 = (env, uf) => (String((env && env.B902) || '1') === '0' && F2_CEP_ANT902[uf]) || F2_CEP_CAP[uf];   /* B902 (plantão 24/12, caso real: o C6 recusou a troca com 'Cep 68900-000 não Encontrado'): o CEP geral de Macapá saiu da base dos Correios — o padrão do Amapá passa a ser 68900-073 (Avenida FAB, Central) e, na troca, ficha com o CEP geral vale como sem endereço. B902 = 0 volta ao que era */\n"],
["const uf = F2_UF_DDD[tel.slice(0, 2)] || 'SP'; const cep = F2_CEP_CAP[uf] || F2_CEP_CAP.SP;",
 "const uf = F2_UF_DDD[tel.slice(0, 2)] || 'SP'; const cep = f2CepCap902(env, uf) || F2_CEP_CAP.SP;"],
["const temEnd = String(Fd.cep || '').length === 8 && Fd.uf;\n",
 "const b902 = !(D && D.b902 === false); const temEnd = String(Fd.cep || '').length === 8 && Fd.uf && !(b902 && typeof F2_CEP_GERAL902 !== 'undefined' && F2_CEP_GERAL902[String(Fd.cep)]);   /* B902: CEP geral que não existe mais = sem endereço → padrão da capital pelo DDD */\n"],
["const endDdd = { zip_code: (typeof F2_CEP_CAP !== 'undefined' && F2_CEP_CAP[ufDdd]) || '01001000',",
 "const endDdd = { zip_code: (typeof F2_CEP_CAP !== 'undefined' && ((!b902 && typeof F2_CEP_ANT902 !== 'undefined' && F2_CEP_ANT902[ufDdd]) || F2_CEP_CAP[ufDdd])) || '01001000',"],
["    fichaDig: f => f2FichaDe(env, f), contaDe: (f, cc) =>",
 "    b902: String(env.B902 || '1') !== '0', fichaDig: f => f2FichaDe(env, f), contaDe: (f, cc) =>"],
]
s = W.read_text(encoding='utf-8')
assert 'B902' not in s
for a, b in T:
    assert s.count(a) == 1, (s.count(a), a[:90])
    s = s.replace(a, b)
W.write_text(s, encoding='utf-8')
(raiz / 'tools/deploy/publicar/b902.json').write_text(json.dumps(T, ensure_ascii=False, indent=1), encoding='utf-8')
print('ok')
