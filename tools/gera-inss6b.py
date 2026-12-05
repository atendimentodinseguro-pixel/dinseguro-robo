# Gera as tabelas do INSS6B (objeção de juros). Taxa do contrato 1,85% a.m. (teto do INSS);
# liberado -> parcela pela taxa efetiva 2,017% a.m. (bate com a FACTA: R$ 24.873,52 = 108x R$ 567,34).
# Rodar: python3 tools/gera-inss6b.py  (gera regras/INSS6B-TABELA-<prazo>x.md)
import math
I_CONTRATO = 0.0185
I_EFETIVA = 0.02017
OPCOES = {108: [6, 4, 3, 2], 96: [6, 4, 3, 2], 84: [5, 4, 3, 2], 72: [4, 3, 2], 60: [4, 3, 2], 48: [3, 2]}

def pmt(pv, i, n): return pv * i / (1 - (1 + i) ** -n)
def pv(p, i, n): return p * (1 - (1 + i) ** -n) / i
def br(x, d=0):
    s = f"{x:,.{d}f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return s
def mil(x):
    if x < 1000: return "R$ " + br(round(x / 10) * 10)
    if x < 10000: return "R$ " + br(round(x / 100) / 10, 1).replace(",0", "") + " mil"
    return "R$ " + br(round(x / 1000)) + " mil"

for n, ops in OPCOES.items():
    linhas = []
    for v in range(1000, 150001, 1000):
        p = round(pmt(v, I_EFETIVA, n), 2)
        bruto = pv(p, I_CONTRATO, n)
        tot = p * n
        cols = []
        for a in ops:
            m = a * 12
            pm = pmt(bruto, I_CONTRATO, m)
            cols.append(f"{a}a: R$ {br(round(pm))}/mês · economiza {mil(tot - pm * m)}")
        ult = p / (1 + I_CONTRATO) ** (n - 12)
        ult_txt = "R$ " + br(math.ceil(ult / 10) * 10)
        linhas.append(f"| R$ {br(v)} | R$ {br(round(p))} | " + " | ".join(cols) + f" | {ult_txt} |")
    cab = "| Valor | Parcela | " + " | ".join(f"Terminar em {a} anos" for a in ops) + " | Última parcela adiantada (menos de) |"
    sep = "|" + "---|" * (len(ops) + 3)
    txt = (f"# INSS6B — tabela para {n}x (valores aproximados)\n\n"
           f"> Gerada por programa (tools/gera-inss6b.py), taxa 1,85% ao mês. Não fazer conta: usar a linha do valor mais próximo da simulação/proposta do cliente. Como montar as mensagens: INSS6B-OBJECAO-JUROS.md.\n\n"
           + cab + "\n" + sep + "\n" + "\n".join(linhas) + "\n")
    open(f"regras/INSS6B-TABELA-{n}x.md", "w").write(txt)
    print(n, len(txt))
