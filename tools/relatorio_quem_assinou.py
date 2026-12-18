#!/usr/bin/env python3
"""Relatório "Quem assinou" da Dinseguro — padrão de 17/12/2026 (Stefany).

Uso:  python3 relatorio_quem_assinou.py linhas.json PASTA_SAIDA [ROTULO]

linhas.json = lista de assinaturas, uma por proposta, com os campos:
  ord   'AAAA-MM-DD HH:MM' (data e hora da assinatura)     prop, cpf, nome, tel
  ddb   'AAAA-MM-DD' ou null                               rid, url (referral do anúncio)
  banco 'FACTA' | 'QUALI' | 'C6' | 'DAYCOVAL' | ...        serv  'Novo' | 'Aumento' | 'Portabilidade' | 'Refin da port' | 'Refin' | 'CLT'
  valor (liberado)  bruto (base da comissão)  pct (fração, ex. 0.0892, ou null)
  st    'Pago' | 'Em andamento' | 'Aguardando formalização' | 'Cancelado'    detx (status detalhado)
  car   true se tabela com carência de 90 dias      contrato  nº do contrato portado (portabilidade / refin da port)
  dup   true se o New Corban marca duplicada   canc  true se cancelada/reprovada   semm  true se sem margem (Dataprev: margem consignável excedida)
  notas {campo: texto} — vira comentário na célula (campo faltando, hora aproximada etc.)

Regras do padrão:
  * As listas trazem SÓ as vendas: sem duplicada, sem cancelada e sem as travadas por margem.
    Duplicada = mesmo número de contrato (portabilidade e refin da port: o contrato portado, campo "contrato" do JSON;
    os outros: o número da proposta no banco) e mesmo serviço, OU mesmo cliente, mesmo serviço e mesmo valor. A marca "duplicada" do New Corban não vale: cada contrato
    da portabilidade e o refin dele são vendas separadas. Portabilidade: Valor = saldo portado (Valor bruto).
    Quantas ficaram de fora aparece só na aba Análises.
  * Arquivo completo: Resumo (por dia, com quantidade, valor e comissão por produto) · Análises ·
    Todas (todas as vendas numa aba) · uma aba por dia. Mais um arquivo por dia.
  * Comissão a receber = ROUND(Valor bruto × % comissão; 2). Fórmulas no Excel, Arial, Tabela do Excel,
    1ª linha congelada, linha Total.
  * Gera também resumo_chat.md: a tabela que vai no chat junto com os arquivos.
Não grava nada de cliente fora da pasta de saída.
"""
import json, sys, os
from datetime import datetime, timedelta
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
from openpyxl.comments import Comment
from openpyxl.worksheet.table import Table, TableStyleInfo
from openpyxl.utils import get_column_letter as CL

F = 'Arial'
COLS = ['Data assinatura', 'Proposta CPF Nome', 'DDB', 'CPF', 'Referral ID', 'Referral URL', 'Banco', 'Serviço', 'Valor',
        '% comissão', 'Telefone', 'Status', 'Status detalhado', 'Valor bruto', 'Comissão a receber', 'Carência 90d']
LARG = [16, 58, 11, 13, 21, 40, 10, 14, 13, 11, 15, 22, 80, 13, 16, 11]
CAMPO_COL = {'nome': 2, 'ddb': 3, 'cpf': 4, 'rid': 5, 'url': 6, 'banco': 7, 'serv': 8, 'valor': 9, 'pct': 10, 'tel': 11,
             'st': 12, 'detx': 13, 'bruto': 14, 'com': 15, 'car': 16}
# grupos do resumo (o que a Stefany aprovou em 17/12): Port + refin = Portabilidade + Refin da port
GRUPOS = [('Novo', ['Novo']), ('Aumento', ['Aumento']), ('Port + refin', ['Portabilidade', 'Refin da port']), ('Refin', ['Refin']), ('CLT', ['CLT'])]
SERVS = ['Novo', 'Aumento', 'Portabilidade', 'Refin da port', 'Refin', 'CLT']
MOEDA = '#,##0.00'
AZUL = PatternFill('solid', start_color='1F4E78')


def dt(r): return datetime.strptime(r['ord'], '%Y-%m-%d %H:%M')
def d(s): return datetime.strptime(s[:10], '%Y-%m-%d').date() if s else None
def br(v): return f'{v:,.2f}'.replace(',', 'X').replace('.', ',').replace('X', '.')
def com(r): return round(r['bruto'] * r['pct'], 2) if r.get('pct') is not None and r.get('bruto') else 0


def fonte(ws, linhas_negrito=(1,)):
    for row in ws.iter_rows():
        for c in row:
            if c.value is None and c.comment is None: continue
            c.font = Font(name=F, size=10, bold=c.row in linhas_negrito)


def cabec(ws, linha=1):
    for c in ws[linha]:
        if c.value is None: continue
        c.font = Font(name=F, size=10, bold=True, color='FFFFFF'); c.fill = AZUL
        c.alignment = Alignment(horizontal='center', vertical='center', wrap_text=True)


def lista(ws, rs, nome_tab):
    """Escreve a lista de vendas (padrão) e devolve a última linha de dados."""
    ws.append(COLS)
    for i, r in enumerate(rs, start=2):
        ws.append([dt(r), f"{r['prop']} {r['cpf']} {r['nome']}", d(r.get('ddb')), r['cpf'], r.get('rid') or None, r.get('url') or None,
                   r['banco'], r['serv'], r['valor'], r.get('pct'), r.get('tel') or None, r['st'], r['detx'], r.get('bruto'), None,
                   'Sim' if r.get('car') else 'Não'])
        if r.get('pct') is not None and r.get('bruto') is not None: ws.cell(i, 15, f'=ROUND(N{i}*J{i},2)')
        for campo, txt in (r.get('notas') or {}).items():
            if campo in CAMPO_COL: ws.cell(i, CAMPO_COL[campo]).comment = Comment(txt, 'Claude')
        ws.cell(i, 1).number_format = 'DD/MM/YYYY HH:MM'; ws.cell(i, 3).number_format = 'DD/MM/YYYY'
        for c in (2, 4, 5, 11): ws.cell(i, c).number_format = '@'
        for c in (9, 14, 15): ws.cell(i, c).number_format = MOEDA
        ws.cell(i, 10).number_format = '0.00%'
    n = len(rs); fim = n + 1
    if n:
        t = Table(displayName=nome_tab, ref=f'A1:{CL(len(COLS))}{fim}')
        t.tableStyleInfo = TableStyleInfo(name='TableStyleMedium2', showRowStripes=True, showColumnStripes=False); ws.add_table(t)
    tr = fim + 1; ws.cell(tr, 1, 'Total'); ws.cell(tr, 2, f'=COUNTA(B2:B{fim})' if n else 0)
    for col in ('I', 'N', 'O'):
        c = ws[f'{col}{tr}']; c.value = f'=SUM({col}2:{col}{fim})' if n else 0; c.number_format = MOEDA
    fonte(ws, (1, tr)); cabec(ws)
    for j, w in enumerate(LARG, 1): ws.column_dimensions[CL(j)].width = w
    ws.freeze_panes = 'A2'
    return fim


def main(arq, saida, rotulo=None):
    R = json.load(open(arq))
    if isinstance(R, dict): R = [r for v in R.values() for r in v]
    for r in R:
        r.setdefault('semm', False); r.setdefault('canc', False)
        # Portabilidade: o valor é o saldo portado (Valor bruto), não o troco (Stefany 17/12 22:52)
        if r['serv'] == 'Portabilidade' and r.get('bruto'): r['valor'] = r['bruto']
    # Duplicada = MESMO número de contrato (Stefany 17/12 22:52): na portabilidade e no refin da port é o contrato portado
    # (campo contrato); nos outros é o número da proposta no banco. Mesmo cliente e mesmo serviço de uma proposta anterior não cancelada.
    # Também é duplicada: mesmo cliente, mesmo serviço e MESMO VALOR (Stefany 17/12 22:58: port e refin têm valores diferentes; valor igual = repetida)
    # A marca "duplicada" do New Corban NÃO vale: ela pega cada contrato da portabilidade e o refin dele como duplicado (Stefany 17/12 22:52, caso Ernesto)
    vistos = []
    for r in sorted(R, key=lambda r: (r['ord'], r['prop'])):
        r['dup_nc'] = bool(r.get('dup')); r['dup'] = False
        if r['canc']: continue
        if any(o['cpf'] == r['cpf'] and o['serv'] == r['serv'] and ((o.get('contrato') or o['prop']) == (r.get('contrato') or r['prop']) or abs((o['valor'] or 0) - (r['valor'] or 0)) < 0.01) for o in vistos): r['dup'] = True
        else: vistos.append(r)
    V = sorted([r for r in R if not (r['dup'] or r['canc'] or r['semm'])], key=dt)
    fora = [r for r in R if r['dup'] or r['canc'] or r['semm']]
    dias = sorted({dt(r).date() for r in R})
    if not rotulo:
        a, b = dias[0], dias[-1]
        rotulo = f'{a:%d}.{a:%m}.{a:%Y}' if a == b else f'{a:%d} a {b:%d}.{b:%m}.{b:%Y}' if a.month == b.month else f'{a:%d.%m} a {b:%d.%m.%Y}'
    os.makedirs(saida, exist_ok=True)

    wb = Workbook(); RS = wb.active; RS.title = 'Resumo'; AN = wb.create_sheet('Análises'); TD = wb.create_sheet('Todas')
    fimT = lista(TD, V, 'Todas_vendas')
    A = lambda col: f"Todas!${col}$2:${col}${max(fimT, 2)}"
    # ---------- aba por dia (no arquivo completo) + arquivo por dia ----------
    for dia in dias:
        rs = [r for r in V if dt(r).date() == dia]
        lista(wb.create_sheet(f'Dia {dia:%d-%m}'), rs, f'Dia_{dia:%d_%m}')
        w1 = Workbook(); s1 = w1.active; s1.title = f'Assinou {dia:%d-%m}'; lista(s1, rs, f'Assinou_{dia:%d_%m}')
        w1.save(os.path.join(saida, f'Quem assinou - {dia:%d.%m.%Y}.xlsx'))

    # ---------- Resumo por dia (fórmulas sobre a aba Todas) ----------
    H = ['Dia', 'Vendas', 'Valor', 'Comissão a receber']
    for g, _ in GRUPOS: H += [g, g + ' R$', g + ' comissão']
    H += ['Com carência 90d', 'Sem carência']
    RS.append(H)
    def cond_dia(i): return f'{A("A")},">="&$A{i},{A("A")},"<"&($A{i}+1)'
    for i, dia in enumerate(dias, start=2):
        RS.cell(i, 1, datetime(dia.year, dia.month, dia.day)).number_format = 'DD/MM'
        RS.cell(i, 2, f'=COUNTIFS({cond_dia(i)})')
        RS.cell(i, 3, f'=SUMIFS({A("I")},{cond_dia(i)})'); RS.cell(i, 4, f'=SUMIFS({A("O")},{cond_dia(i)})')
        c = 5
        for g, ss in GRUPOS:
            RS.cell(i, c, '=' + '+'.join(f'COUNTIFS({cond_dia(i)},{A("H")},"{s}")' for s in ss))
            RS.cell(i, c + 1, '=' + '+'.join(f'SUMIFS({A("I")},{cond_dia(i)},{A("H")},"{s}")' for s in ss))
            RS.cell(i, c + 2, '=' + '+'.join(f'SUMIFS({A("O")},{cond_dia(i)},{A("H")},"{s}")' for s in ss)); c += 3
        RS.cell(i, c, f'=COUNTIFS({cond_dia(i)},{A("P")},"Sim")'); RS.cell(i, c + 1, f'=COUNTIFS({cond_dia(i)},{A("P")},"Não")')
    nr = len(dias) + 1; tr = nr + 1; RS.cell(tr, 1, 'Total')
    for j in range(2, len(H) + 1): RS.cell(tr, j, f'=SUM({CL(j)}2:{CL(j)}{nr})')
    VC = {3, 4} | {6 + 3 * k for k in range(len(GRUPOS))} | {7 + 3 * k for k in range(len(GRUPOS))}
    for row in RS.iter_rows(min_row=2, max_row=tr):
        for c in row:
            if c.column in VC: c.number_format = MOEDA
    t = Table(displayName='Resumo_dia', ref=f'A1:{CL(len(H))}{nr}'); t.tableStyleInfo = TableStyleInfo(name='TableStyleMedium2', showRowStripes=True, showColumnStripes=False); RS.add_table(t)
    RS.cell(tr + 2, 1, 'Vendas = assinaturas sem proposta duplicada do mesmo cliente, sem cancelada/reprovada e sem as travadas por margem (Dataprev: margem consignável excedida). Valor = liberado. Comissão pelas tabelas do TechApi. Port + refin = Portabilidade + Refin da port.')
    fonte(RS, (1, tr)); cabec(RS); RS.cell(tr + 2, 1).font = Font(name=F, size=9, italic=True)
    for j in range(1, len(H) + 1): RS.column_dimensions[CL(j)].width = 15 if j in VC else 11
    RS.freeze_panes = 'B2'

    # ---------- Análises ----------
    lin = [1]
    def titulo(tx):
        AN.cell(lin[0], 1, tx).font = Font(name=F, size=12, bold=True); lin[0] += 1
    def tabela(cab, linhas, total=True, moeda=(), pctc=()):
        ini = lin[0];
        for j, h in enumerate(cab, 1): AN.cell(ini, j, h)
        cabec(AN, ini)
        for k, l in enumerate(linhas, start=ini + 1):
            for j, v in enumerate(l, 1):
                c = AN.cell(k, j, v); c.font = Font(name=F, size=10)
                if j in moeda: c.number_format = MOEDA
                if j in pctc: c.number_format = '0.00%'
        fim = ini + len(linhas)
        if total:
            t = fim + 1; AN.cell(t, 1, 'Total').font = Font(name=F, size=10, bold=True)
            for j in range(2, len(cab) + 1):
                if j in pctc: continue
                c = AN.cell(t, j, f'=SUM({CL(j)}{ini + 1}:{CL(j)}{fim})'); c.font = Font(name=F, size=10, bold=True)
                if j in moeda: c.number_format = MOEDA
            fim = t
        lin[0] = fim + 2
        return ini, fim
    def bloco(rotulo_col, col, valores):
        cab = [rotulo_col, 'Vendas', 'Valor', 'Comissão a receber', '% do valor', 'Ticket médio', 'Comissão média']
        k0 = lin[0] + 1; L = []
        for i, v in enumerate(valores):
            k = k0 + i
            L.append([v, f'=COUNTIFS({A(col)},A{k})', f'=SUMIFS({A("I")},{A(col)},A{k})', f'=SUMIFS({A("O")},{A(col)},A{k})',
                      f'=IFERROR(C{k}/SUM(C${k0}:C${k0 + len(valores) - 1}),0)', f'=IFERROR(C{k}/B{k},0)', f'=IFERROR(D{k}/C{k},0)'])
        ini, fim = tabela(cab, L, moeda=(3, 4, 6), pctc=(5, 7))
        t = fim
        AN.cell(t, 6, f'=IFERROR(C{t}/B{t},0)').number_format = MOEDA; AN.cell(t, 7, f'=IFERROR(D{t}/C{t},0)').number_format = '0.00%'
        AN.cell(t, 5, None)
    titulo('Por serviço'); bloco('Serviço', 'H', SERVS)
    titulo('Por banco'); bloco('Banco', 'G', sorted({r['banco'] for r in V}) or ['—'])
    titulo('Por status da proposta'); bloco('Status', 'L', ['Pago', 'Em andamento', 'Aguardando formalização'])
    titulo('Carência de 90 dias'); bloco('Carência 90d', 'P', ['Sim', 'Não'])
    titulo('Banco × serviço (valor liberado)')
    bancos = sorted({r['banco'] for r in V}) or ['—']; k0 = lin[0] + 1
    L = [[b] + [f'=SUMIFS({A("I")},{A("G")},$A{k0 + i},{A("H")},"{s}")' for s in SERVS] + [f'=SUM(B{k0 + i}:{CL(1 + len(SERVS))}{k0 + i})'] for i, b in enumerate(bancos)]
    tabela(['Banco'] + SERVS + ['Total'], L, moeda=tuple(range(2, len(SERVS) + 3)))
    titulo('Origem do cliente')
    k0 = lin[0] + 1
    tabela(['Origem', 'Vendas', 'Valor', 'Comissão a receber'], [
        ['Com anúncio (Referral ID)', f'=COUNTIFS({A("E")},"<>")', f'=SUMIFS({A("I")},{A("E")},"<>")', f'=SUMIFS({A("O")},{A("E")},"<>")'],
        ['Sem referral', f'=B{k0 + 2}-B{k0}', f'=C{k0 + 2}-C{k0}', f'=D{k0 + 2}-D{k0}'],
        ['Todas as vendas', f'=COUNTA({A("B")})', f'=SUM({A("I")})', f'=SUM({A("O")})']], total=False, moeda=(3, 4))
    titulo('Ficaram fora das listas (não são venda)')
    gr = [('Duplicada (mesmo contrato ou mesmo valor)', [r for r in fora if r['dup']]),
          ('Cancelada / reprovada', [r for r in fora if r['canc'] and not r['dup']]),
          ('Sem margem (Dataprev: margem consignável excedida)', [r for r in fora if r['semm'] and not r['dup'] and not r['canc']])]
    ini, fim = tabela(['Motivo', 'Propostas', 'Valor liberado', 'Comissão que teria'], [[g, len(x), round(sum(r['valor'] or 0 for r in x), 2), round(sum(com(r) for r in x), 2)] for g, x in gr], moeda=(3, 4))
    sm = [r for r in gr[2][1]]
    if sm:
        titulo('Sem margem — propostas assinadas e travadas (voltam para as vendas se o banco averbar)')
        tabela(['Proposta', 'Cliente', 'Banco', 'Serviço', 'Valor', 'Assinou'], [[r['prop'], r['nome'], r['banco'], r['serv'], r['valor'], r['ord'][8:10] + '/' + r['ord'][5:7]] for r in sm], total=False, moeda=(5,))
    titulo('Dados que faltaram (avisados no comentário da célula)')
    tabela(['O que falta', 'Vendas', 'Valor'], [
        ['Sem % de comissão (tabela não achada)', sum(1 for r in V if r.get('pct') is None), round(sum(r['valor'] or 0 for r in V if r.get('pct') is None), 2)],
        ['Sem DDB', sum(1 for r in V if not r.get('ddb')), round(sum(r['valor'] or 0 for r in V if not r.get('ddb')), 2)],
        ['Sem telefone', sum(1 for r in V if not r.get('tel')), round(sum(r['valor'] or 0 for r in V if not r.get('tel')), 2)],
        ['Sem referral do anúncio', sum(1 for r in V if not r.get('rid')), round(sum(r['valor'] or 0 for r in V if not r.get('rid')), 2)]], total=False, moeda=(3,))
    AN.column_dimensions['A'].width = 52
    for j in range(2, 9): AN.column_dimensions[CL(j)].width = 16
    fn = os.path.join(saida, f'Quem assinou - {rotulo} - completo.xlsx'); wb.save(fn)

    # ---------- tabela do chat ----------
    def qvc(x): return '–' if not x else f'{len(x)} · {br(sum(r["valor"] or 0 for r in x))} · com. {br(sum(com(r) for r in x))}'
    L = ['| Dia | Vendas | Valor | ' + ' | '.join(g for g, _ in GRUPOS) + ' | Carência 90d / sem | Comissão |', '|' + '---|' * (5 + len(GRUPOS))]
    def linha(nome, x, neg=False):
        cel = [nome, str(len(x)), br(sum(r['valor'] or 0 for r in x))] + [qvc([r for r in x if r['serv'] in ss]) for _, ss in GRUPOS] + \
              [f"{sum(1 for r in x if r.get('car'))} / {sum(1 for r in x if not r.get('car'))}", br(sum(com(r) for r in x))]
        return '| ' + ' | '.join(f'**{c}**' if neg else c for c in cel) + ' |'
    for dia in dias: L.append(linha(f'{dia:%d/%m}', [r for r in V if dt(r).date() == dia]))
    L.append(linha('Total', V, True))
    L += ['', '| Serviço | Vendas | Valor | Comissão |', '|---|---|---|---|']
    for s in SERVS:
        x = [r for r in V if r['serv'] == s]
        L.append(f'| {s} | {len(x) or "–"} | {br(sum(r["valor"] or 0 for r in x)) if x else "–"} | {br(sum(com(r) for r in x)) if x else "–"} |')
    L.append(f'| **Total** | **{len(V)}** | **{br(sum(r["valor"] or 0 for r in V))}** | **{br(sum(com(r) for r in V))}** |')
    open(os.path.join(saida, 'resumo_chat.md'), 'w').write('\n'.join(L) + '\n')
    print(fn, len(V), 'vendas', len(fora), 'fora')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None)
