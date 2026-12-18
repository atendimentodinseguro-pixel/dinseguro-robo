# Teste do gerador do relatório "Quem assinou" (B655) com dados de mentira. uso: python3 tools/teste_relatorio_quem_assinou.py
import json, os, sys, tempfile, importlib.util
from openpyxl import load_workbook
aq = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'relatorio_quem_assinou.py')
sp = importlib.util.spec_from_file_location('rqa', aq); M = importlib.util.module_from_spec(sp); sp.loader.exec_module(M)
def L(o, prop, serv, valor, pct, **k):
    r = dict(ord=o, prop=prop, cpf='11144477735', nome='CLIENTE FINAL ' + prop[-4:], ddb='2015-01-01', rid='', url='', banco='FACTA', serv=serv,
             valor=valor, bruto=valor, pct=pct, tel='5511900000000', st='Em andamento', detx='FACTA: teste', car=False, dup=False, canc=False, semm=False, notas={})
    r.update(k); return r
R = [L('2026-01-05 10:00', 'P0001', 'Novo', 1000.0, 0.10), L('2026-01-05 11:00', 'P0002', 'Portabilidade', 5000.0, None, banco='C6', contrato='K1'),
     L('2026-01-05 12:00', 'P0003', 'Portabilidade', 5000.0, None, banco='C6', contrato='K1'), L('2026-01-05 12:30', 'P0007', 'Portabilidade', 3000.0, None, banco='C6', contrato='K2', dup=True), L('2026-01-05 10:30', 'P0008', 'Novo', 1000.0, 0.10), L('2026-01-06 09:00', 'P0004', 'Aumento', 2000.0, 0.05, car=True),
     L('2026-01-06 10:00', 'P0005', 'Novo', 3000.0, 0.10, canc=True), L('2026-01-06 11:00', 'P0006', 'Novo', 4000.0, 0.10, semm=True)]
d = tempfile.mkdtemp(); j = os.path.join(d, 'l.json'); json.dump(R, open(j, 'w')); M.main(j, d)
ok = er = 0
def T(n, c):
    global ok, er
    if c: ok += 1
    else: er += 1; print('ERRO:', n)
fn = os.path.join(d, 'Quem assinou - 05 a 06.01.2026 - completo.xlsx'); wb = load_workbook(fn)
T('abas na ordem', wb.sheetnames == ['Resumo', 'Análises', 'Todas', 'Dia 05-01', 'Dia 06-01'])
td = wb['Todas']; props = [td.cell(i, 2).value for i in range(2, td.max_row + 1)]
T('lista só com vendas (sem duplicada pelo contrato, cancelada, sem margem)', sum(1 for p in props if p and p.startswith('P000')) == 4 and not any(p and (p.startswith('P0003') or p.startswith('P0008') or p.startswith('P0005') or p.startswith('P0006')) for p in props))
T('mesmo cliente, serviço e valor (outro nº de proposta) → duplicada', not any(p and p.startswith('P0008') for p in props))
T('contrato diferente é venda mesmo com a marca de duplicada do New Corban', any(p and p.startswith('P0007') for p in props))
T('coluna Serviço', td.cell(1, 8).value == 'Serviço' and td.cell(2, 8).value == 'Novo')
T('comissão por fórmula', td.cell(2, 15).value == '=ROUND(N2*J2,2)' and td.cell(3, 15).value is None)
T('arquivos por dia', os.path.exists(os.path.join(d, 'Quem assinou - 05.01.2026.xlsx')) and os.path.exists(os.path.join(d, 'Quem assinou - 06.01.2026.xlsx')))
ch = open(os.path.join(d, 'resumo_chat.md')).read()
T('tabela do chat com produto e comissão', '| 05/01 | 3 | 9.000,00 | 1 · 1.000,00 · com. 100,00 | – | 2 · 8.000,00 · com. 0,00 |' in ch)
T('total do chat só com vendas', '| **Total** | **4** | **11.000,00** |' in ch)
an = [c for row in wb['Análises'].iter_rows(values_only=True) for c in row if c is not None]
T('análises mostram o que ficou de fora', 'Duplicada (mesmo contrato ou mesmo valor)' in an and 'Sem margem (Dataprev: margem consignável excedida)' in an and 'P0006' in an)
print(f'RESULTADO: {ok} certos · {er} errados'); sys.exit(1 if er else 0)
