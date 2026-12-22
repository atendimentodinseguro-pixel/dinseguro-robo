import re,sys,glob,json,collections
hd=re.compile(r'^===== Conversa: (\S+) \| chatId: (.*?) \| origem: (.*?) \| departamento_responsavel_atendimento: (.*?) \| inicio: (\d\d)/(\d\d)/(\d{4}), (\d\d:\d\d:\d\d) =====$')
ml=re.compile(r'^\[(\d\d)/(\d\d)/(\d{4}), (\d\d:\d\d:\d\d)\] (.*?): ?(.*)$')
def parse(d):
    convs=[]; cur=None; msg=None
    for f in sorted(glob.glob(d+'/*.txt')):
        for ln in open(f,encoding='utf-8'):
            ln=ln.rstrip('\n').rstrip('\r')
            m=hd.match(ln)
            if m:
                cur={'id':m.group(1),'chat':m.group(2),'origem':m.group(3),'depto':m.group(4),'ini':'%s-%s-%sT%s'%(m.group(7),m.group(6),m.group(5),m.group(8)),'msgs':[],'arq':f.split('/')[-1]}
                convs.append(cur); msg=None; continue
            if ln.startswith('===== Conversa:'): raise SystemExit('cabecalho nao reconhecido: '+ln[:120])
            m=ml.match(ln)
            if m and cur is not None:
                msg={'t':'%s-%s-%sT%s'%(m.group(3),m.group(2),m.group(1),m.group(4)),'q':m.group(5),'x':m.group(6)}
                cur['msgs'].append(msg); continue
            if msg is not None: msg['x']+='\n'+ln
    for c in convs:
        for m in c['msgs']: m['x']=m['x'].rstrip('\n')
    return convs
if __name__=='__main__':
    convs=parse(sys.argv[1])
    sp=collections.defaultdict(set); spn=collections.Counter(); assin=collections.Counter()
    for c in convs:
        for m in c['msgs']:
            sp[m['q']].add(c['chat']); spn[m['q']]+=1
            if re.match(r'^\*[^*\n]{2,40}:\*',m['x']): assin[m['q']]+=1
    print('conversas',len(convs),'msgs',sum(len(c['msgs']) for c in convs))
    for q,n in spn.most_common(40):
        print('%6d msgs | %5d chats | assinatura %4d | %s'%(n,len(sp[q]),assin[q],q[:50]))
    multi=[q for q in sp if len(sp[q])>=3 and q not in('Bot','Sistema')]
    print('falantes em 3+ chats:',len(multi))
    json.dump(convs,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False)
