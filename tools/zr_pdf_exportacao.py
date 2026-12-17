"""PDF da conversa do Zap Responder a partir da exportação em texto (ZT-23 ... .zip),
no mesmo modelo do gerador do robô (tools/zr_pdf_conversa.js): cabeçalho escuro, quadro com
cliente / telefone completo / nosso número / protocolo / período, separador por dia,
balões (cliente à esquerda, Dinseguro à direita), sem nota interna, mídia como link clicável.
Uso: python3 gera_pdf.py <pasta dos .txt> <id1,id2,...> <pasta de saída>"""
import re, sys, os, glob, datetime
from reportlab.pdfgen import canvas
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase.pdfmetrics import stringWidth

NOSSOS = {'atendimento': ('+55 31 4042-4123', 'Atendimento'), 'atendimento 2': ('+55 31 3191-1502', 'Atendimento 2'),
          'atendimento 3': ('+55 800 000 5385', 'Atendimento 3'), 'atendimento 4': ('+55 800 878 2743', 'atendimento 4'),
          'atendimento 5': ('+1 555-387-4661', 'Atendimento 5')}
NOTA = re.compile(r'^\s*(🤖|🧠|🧑|☁|PEDIDO [ÀA] NUVEM|STEFANY:|AGENTE NUVEM|ROB[ÔO] \d)', re.I)
DIAS = ['segunda-feira', 'terça-feira', 'quarta-feira', 'quinta-feira', 'sexta-feira', 'sábado', 'domingo']


def limpa(s):
    out = []
    for ch in str(s or ''):
        c = ord(ch)
        if ch == '\n' or 32 <= c <= 126 or 160 <= c <= 255: out.append(ch)
        elif ch in '‘’': out.append("'")
        elif ch in '“”': out.append('"')
        elif ch in '–—': out.append('-')
        elif ch == '…': out.append('...')
    return re.sub(r' +\n', '\n', re.sub(r'[ \t]+', ' ', ''.join(out))).strip()


def fmt_fone(f):
    d = re.sub(r'\D', '', f)
    if d.startswith('55') and len(d) == 13: return f'+55 ({d[2:4]}) {d[4:9]}-{d[9:]}'
    if d.startswith('55') and len(d) == 12: return f'+55 ({d[2:4]}) {d[4:8]}-{d[8:]}'
    return '+' + d


def le_conversas(pasta):
    conv = {}
    for f in sorted(glob.glob(os.path.join(pasta, '*.txt'))):
        t = open(f, encoding='utf-8').read()
        for p in re.split(r'^===== Conversa: ', t, flags=re.M)[1:]:
            head, _, body = p.partition('\n')
            h = dict(x.split(': ', 1) for x in [s.strip() for s in head.replace('=====', '').split(' | ')[1:]] if ': ' in x)
            cid = head.split(' | ')[0].strip()
            msgs = []
            for m in re.finditer(r'^\[(\d\d/\d\d/\d{4}), (\d\d:\d\d:\d\d)\] ([^\n]*?):{1,2} (.*?)(?=^\[\d\d/\d\d/\d{4}, |\Z)', body, flags=re.M | re.S):
                dt = datetime.datetime.strptime(m.group(1) + ' ' + m.group(2), '%d/%m/%Y %H:%M:%S')
                msgs.append((dt, m.group(3).strip(), m.group(4).rstrip()))
            conv[cid] = {'h': h, 'msgs': msgs}
    return conv


def gera(cid, c, saida):
    h, msgs = c['h'], c['msgs']
    fone = re.sub(r'\D', '', h.get('chatId', ''))
    dep = h.get('departamento_responsavel_atendimento', '').strip()
    nosso = NOSSOS.get(dep.lower(), ('(número não identificado)', dep))
    staff = {'Bot', 'Sistema', 'Dinseguro', 'Stefany Monara', 'Rômulo', 'Monara Souza'}
    cli_nomes = [a for _, a, _ in msgs if a not in staff]
    nome = cli_nomes[0] if cli_nomes else 'Cliente'
    itens = []
    for dt, autor, tx in msgs:
        if autor == 'Dinseguro' or NOTA.match(tx): continue          # nota interna não entra (padrão 12.66)
        if autor == 'Sistema':
            if 'Contato ja existe' in tx: continue
            itens.append((dt, 'sis', tx)); continue
        tipo = 'cli' if autor not in staff else ('bot' if autor == 'Bot' else 'att')
        itens.append((dt, tipo, tx))
    W, H = A4; M = 36; RODAPE = 26; BW = 350; PAD = 8; SZ = 9.5; LEAD = 12.6
    os.makedirs(saida, exist_ok=True)
    nome_arq = f"Conversa_{fone}_{re.sub(r'[^A-Za-z0-9]+', '-', limpa(nome).encode('ascii', 'ignore').decode()).strip('-')[:30] or 'Cliente'}_{itens[-1][0]:%d-%m-%Y}.pdf"
    cv = canvas.Canvas(os.path.join(saida, nome_arq), pagesize=A4)
    cv.setTitle('Conversa ' + limpa(nome) + ' - ' + fmt_fone(fone))
    estado = {'y': 0, 'pag': 0}

    def rodape():
        cv.setStrokeColorRGB(.8, .8, .8); cv.setLineWidth(.5); cv.line(M, M + 12, W - M, M + 12)
        cv.setFillColorRGB(.4, .4, .4); cv.setFont('Helvetica', 7.5)
        cv.drawString(M, M, limpa(f'Dinseguro  ·  Conversa com {nome}  ·  {fmt_fone(fone)}  ·  nosso número {nosso[0]}  ·  página {estado["pag"]}'))

    def nova():
        if estado['pag']: rodape(); cv.showPage()
        estado['pag'] += 1; estado['y'] = H - M

    def rr(x, yb, w, hh, fill, stroke):
        cv.setFillColorRGB(*fill); cv.setStrokeColorRGB(*stroke); cv.setLineWidth(.6); cv.roundRect(x, yb, w, hh, 7, stroke=1, fill=1)

    def palavras(t):   # *negrito* do WhatsApp
        linhas = []
        for par in t.split('\n'):
            ws, b = [], False
            for tok in re.split(r'(\*)', par):
                if tok == '*': b = not b; continue
                for w in tok.split(' '):
                    if w: ws.append((w, b))
            linhas.append(ws)
        return linhas

    def quebra(t, mx):
        out = []
        for ws in palavras(t):
            if not ws: out.append([]); continue
            lin, w = [], 0
            for wd, b in ws:
                f = 'Helvetica-Bold' if b else 'Helvetica'
                ww = stringWidth(wd, f, SZ)
                while ww > mx:
                    k = len(wd)
                    while k > 1 and stringWidth(wd[:k], f, SZ) > mx: k -= 1
                    if lin: out.append(lin); lin, w = [], 0
                    out.append([(wd[:k], b)]); wd = wd[k:]; ww = stringWidth(wd, f, SZ)
                sp = stringWidth(' ', 'Helvetica', SZ)
                if lin and w + sp + ww > mx: out.append(lin); lin, w = [], 0
                w += (sp if lin else 0) + ww; lin.append((wd, b))
            if lin: out.append(lin)
        return out

    # cabeçalho
    nova()
    cv.setFillColorRGB(.09, .13, .20); cv.rect(0, H - 78, W, 78, stroke=0, fill=1)
    cv.setFillColorRGB(1, 1, 1); cv.setFont('Helvetica-Bold', 16); cv.drawString(M, H - 34, 'Conversa de atendimento - WhatsApp')
    cv.setFillColorRGB(.8, .85, .9); cv.setFont('Helvetica', 10); cv.drawString(M, H - 52, limpa('Dinseguro Promotora  ·  Zap Responder'))
    cv.setFillColorRGB(.7, .75, .8); cv.setFont('Helvetica', 8); cv.drawString(M, H - 66, 'Gerado em ' + datetime.datetime.now().strftime('%d/%m/%Y %H:%M') + '  ·  a partir da exportação do Zap Responder')
    d0, d1 = itens[0][0], itens[-1][0]
    info = [('Cliente', nome), ('Telefone do cliente', f'{fmt_fone(fone)}   ({fone})'), ('Nosso número', f'{nosso[0]}   (departamento {nosso[1]})'),
            ('Protocolo / conversa', cid), ('Período da conversa', f'{d0:%d/%m/%Y %H:%M}  a  {d1:%d/%m/%Y %H:%M}'), ('Mensagens', str(len(itens)))]
    y = H - 78 - 14
    rr(M, y - len(info) * 15 - 8, W - 2 * M, len(info) * 15 + 14, (.96, .97, .98), (.82, .85, .88))
    yy = y - 8
    for k, v in info:
        cv.setFillColorRGB(.25, .3, .38); cv.setFont('Helvetica-Bold', 9); cv.drawString(M + 10, yy, limpa(k + ':'))
        cv.setFillColorRGB(0, 0, 0); cv.setFont('Helvetica', 9.5); cv.drawString(M + 130, yy, limpa(v)); yy -= 15
    estado['y'] = yy - 16
    dia_atual = None; n_links = 0
    for dt, tipo, tx in itens:
        if dt.date() != dia_atual:
            dia_atual = dt.date()
            if estado['y'] - 30 < M + RODAPE: nova()
            t = limpa(f'{DIAS[dt.weekday()]}, {dt:%d/%m/%Y}'); tw = stringWidth(t, 'Helvetica-Bold', 8) + 18
            rr((W - tw) / 2, estado['y'] - 16, tw, 15, (.88, .91, .95), (.88, .91, .95))
            cv.setFillColorRGB(.25, .3, .38); cv.setFont('Helvetica-Bold', 8); cv.drawString((W - tw) / 2 + 9, estado['y'] - 12, t); estado['y'] -= 26
        hora = f'{dt:%H:%M}'
        if tipo == 'sis':
            t = limpa(hora + '  ·  ' + tx)[:110]
            if estado['y'] - 16 < M + RODAPE: nova()
            cv.setFillColorRGB(.45, .45, .45); cv.setFont('Helvetica-Oblique', 8); cv.drawCentredString(W / 2, estado['y'] - 9, t); estado['y'] -= 18; continue
        cli = tipo == 'cli'
        rot = f'{nome} (cliente)' if cli else ('Dinseguro · robô' if tipo == 'bot' else 'Dinseguro · atendente')
        midia = re.match(r'\[M[íi]dia\]:\s*(\S+)', tx)
        arq = None; corpo = tx
        if midia:
            url = midia.group(1); ext = url.rsplit('.', 1)[-1].lower()
            r = 'IMAGEM' if ext in ('jpg', 'jpeg', 'png', 'webp', 'gif') else 'ARQUIVO PDF' if ext == 'pdf' else 'VÍDEO' if ext in ('mp4', 'mov', '3gp') else 'ÁUDIO' if ext in ('ogg', 'mp3', 'opus', 'm4a') else 'ARQUIVO'
            arq = (r, url.rsplit('/', 1)[-1], url); corpo = tx[midia.end():].strip()
        elif tx.startswith('[Mensagem template'):
            rot = 'Dinseguro · disparo (campanha)'; corpo = '[Modelo do WhatsApp enviado na campanha - o texto não vem na exportação]'
        corpo = limpa(corpo)
        linhas = quebra(corpo, BW - 2 * PAD) if corpo else []
        tx_arq = limpa(f'[{arq[0]}] {arq[1]}  (clique para abrir)') if arq else ''
        while tx_arq and stringWidth(tx_arq, 'Helvetica-Bold', 9) > BW - 2 * PAD: tx_arq = tx_arq[:-8] + '...'
        larg = max([stringWidth(limpa(rot), 'Helvetica-Bold', 7.5) + 50, 60] + [sum(stringWidth(w, 'Helvetica-Bold' if b else 'Helvetica', SZ) for w, b in l) + stringWidth(' ', 'Helvetica', SZ) * max(len(l) - 1, 0) for l in linhas] + ([stringWidth(tx_arq, 'Helvetica-Bold', 9)] if tx_arq else []))
        bw = min(BW, larg + 2 * PAD)
        bloco = 46
        for bi in range(0, max(len(linhas), 1), bloco):
            ls = linhas[bi:bi + bloco]; prim = bi == 0
            bh = PAD + 11 + (14 if prim and tx_arq else 0) + len(ls) * LEAD + 15 + PAD - 4
            if estado['y'] - bh < M + RODAPE: nova()
            x = M if cli else W - M - bw; yb = estado['y'] - bh
            rr(x, yb, bw, bh, (1, 1, 1) if cli else (.87, .97, .80), (.80, .82, .85) if cli else (.70, .86, .62))
            ty = estado['y'] - PAD - 7
            cv.setFillColorRGB(*((.05, .35, .65) if cli else (.10, .42, .18))); cv.setFont('Helvetica-Bold', 7.5)
            cv.drawString(x + PAD, ty, limpa(rot + ('' if prim else ' (continuação)'))); ty -= 6
            if prim and tx_arq:
                ty -= 10; cv.setFillColorRGB(0, .2, .75); cv.setFont('Helvetica-Bold', 9); cv.drawString(x + PAD, ty, tx_arq)
                cv.linkURL(arq[2], (x + PAD, ty - 3, x + PAD + stringWidth(tx_arq, 'Helvetica-Bold', 9), ty + 9), relative=0); n_links += 1; ty -= 4
            for l in ls:
                ty -= LEAD; xx = x + PAD
                for i, (w, b) in enumerate(l):
                    f = 'Helvetica-Bold' if b else 'Helvetica'
                    cv.setFillColorRGB(.08, .08, .08); cv.setFont(f, SZ); cv.drawString(xx, ty, w)
                    if re.match(r'https?://', w): cv.linkURL(w, (xx, ty - 2, xx + stringWidth(w, f, SZ), ty + 9), relative=0)
                    xx += stringWidth(w, f, SZ) + stringWidth(' ', 'Helvetica', SZ)
            cv.setFillColorRGB(.45, .45, .45); cv.setFont('Helvetica', 7); cv.drawRightString(x + bw - PAD, yb + 5, hora)
            estado['y'] = yb - 7
    rodape(); cv.save()
    return nome_arq, len(itens), estado['pag'], n_links


if __name__ == '__main__':
    conv = le_conversas(sys.argv[1])
    for cid in sys.argv[2].split(','):
        print(gera(cid, conv[cid], sys.argv[3]))
