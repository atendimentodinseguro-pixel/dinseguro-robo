# Relatório de conversas do Zap Responder (txt) -> conversas por cliente no formato do gerador
# uso: python3 converte.py <pasta com os .txt> <saida.json.gz> "Atendente 1,Atendente 2"
import re,sys,json,gzip,collections,datetime,unicodedata,urllib.parse
sys.path.insert(0,__import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from parse import parse
AG=set()   # nomes dos atendentes: vêm pela linha de comando (não ficam no repositório)
MIDIA=re.compile(r'^\[Mídia\]: (.*)$')
EXT={'ogg':'audio','mp3':'audio','m4a':'audio','opus':'audio','aac':'audio','wav':'audio','jpg':'image','jpeg':'image','png':'image','webp':'image','gif':'image','mp4':'video','mov':'video','3gp':'video','webm':'video'}
S3='https://s3.zapresponder.com.br/'; PADRAO=re.compile(r'^https://s3\.zapresponder\.com\.br/uploads/[^/]+/chats/([^/]+)/([^/]+)/[^/]+$')
def utc(t): return (datetime.datetime.strptime(t,'%Y-%m-%dT%H:%M:%S')+datetime.timedelta(hours=3)).strftime('%Y-%m-%dT%H:%M:%SZ')
def limpa(n): return re.sub(r'[<>:"/\\|?*\x00-\x1f]','_',n).strip().rstrip('.') or 'arquivo'
def main(d,out):
    convs=parse(d)
    for c in convs:
        for m in c['msgs']:
            if m['x'].startswith(': '): m['x']=m['x'][2:]            # nome exportado com dois-pontos no fim
            elif m['x']==':': m['x']=''
    by=collections.OrderedDict()
    for c in sorted(convs,key=lambda c:(c['ini'],c['id'])): by.setdefault(c['chat'],[]).append(c)
    # mídias: endereço -> lugar na pasta
    usados=collections.Counter(); midias=collections.OrderedDict()
    def local(u):
        if u in midias: return midias[u]
        nome=limpa(urllib.parse.unquote(u.split("?")[0].split("/")[-1])); ext=nome.rsplit('.',1)[-1].lower() if '.' in nome else ''
        r=PADRAO.match(u)
        if r:
            tel,n=r.group(1),r.group(2); loc='midia/%s/%s'%(tel,nome)
            if usados[loc.lower()]: loc='midia/%s/%s-%s'%(tel,n,nome)
        elif 'cdn.jsdelivr.net' in u: loc='midia/padrao/'+nome
        else: loc='midia/outros/'+nome
        k=2; b=loc
        while usados[loc.lower()]: p=b.rsplit('.',1); loc=p[0]+' (%d)'%k+('.'+p[1] if len(p)>1 else ''); k+=1
        usados[loc.lower()]+=1; midias[u]={'loc':loc,'tipo':EXT.get(ext,'file')}; return midias[u]
    def e_midia(u):
        if u.startswith(S3+'blob:'): return False
        if u.startswith(S3): return True
        if 'cdn.jsdelivr.net' in u and re.search(r'\.[A-Za-z0-9]{2,5}$',u.split('?')[0]): return True
        return False
    saida=[]; tot=collections.Counter()
    for tel,L in by.items():
        nomes=collections.Counter(); ult={}
        for c in L:
            for m in c['msgs']:
                if m['q'] not in AG and m['q'] not in('Bot','Sistema'): nomes[m['q']]+=1; ult[m['q']]=m['t']
        nome=max(nomes,key=lambda n:(nomes[n],ult[n])) if nomes else ''
        tags=[]; msgs=[]; mid={}
        for c in L:
            if not c['msgs']: tot['conversa vazia']+=1; continue
            sid=c['id']; sini=utc(c['ini'])
            for i,m in enumerate(c['msgs']):
                q=m['q']; x=m['x']
                if q=='Sistema':
                    r=re.match(r'^.*? (adicionou|removeu) (?:a etiqueta|as etiquetas): (.*)$',x,re.S)
                    if r:
                        for t in [t.strip() for t in r.group(2).split(', ') if t.strip()]:
                            if r.group(1)=='adicionou':
                                if t not in tags: tags.append(t)
                            elif t in tags: tags.remove(t)
                    msgs.append({'id':'%s-%d'%(sid,i),'creationTime':utc(m['t']),'from':'system','content':{'type':'text','text':x},'sessionId':sid,'sessionCreationTime':sini,'sessLabel':c['depto']}); tot['sistema']+=1; continue
                de='bot' if q=='Bot' else 'agent' if q in AG else 'user'
                linhas=x.split('\n'); us=[]; resto=[]
                for l in linhas:
                    r=MIDIA.match(l)
                    if r and e_midia(r.group(1).strip()): us.append(r.group(1).strip())
                    elif r and r.group(1).strip().startswith(S3+'blob:'): resto.append('[Mídia que o Zap Responder não exportou]'); tot['midia nao exportada']+=1
                    else: resto.append(l)
                txt='\n'.join(resto).strip('\n')
                basem={'creationTime':utc(m['t']),'from':de,'sessionId':sid,'sessionCreationTime':sini,'sessLabel':c['depto']}
                if de=='agent': basem['agentId']=q
                if not us:
                    msgs.append(dict(basem,id='%s-%d'%(sid,i),content={'type':'text','text':txt})); tot[de]+=1
                for k,u in enumerate(us):
                    info=local(u); mid[u]=info['loc']
                    msgs.append(dict(basem,id='%s-%d%s'%(sid,i,'' if k==0 else '.%d'%k),content={'type':info['tipo'],'text':txt if k==0 else '','media':{'url':u}})); tot[de]+=1; tot['midia:'+info['tipo']]+=1
        if not msgs: tot['cliente sem mensagem']+=1; continue
        saida.append({'nome':nome,'tel':tel,'canal':'Zap Responder - '+L[0]['origem'],'tags':tags,'msgs':msgs,'midia':mid,'sessoes':sum(1 for c in L if c['msgs'])})
    tot['clientes']=len(saida); tot['mensagens']=sum(len(c['msgs']) for c in saida); tot['midias distintas']=len(midias)
    json.dump({'convs':saida,'midias':midias},gzip.open(out,'wt',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print(dict(tot)); print(collections.Counter(v['loc'].split('/')[1] if v['loc'].split('/')[1] in('padrao','outros') else 'cliente' for v in midias.values()))
    print([v['loc'] for v in midias.values() if '/padrao/' in v['loc'] or '/outros/' in v['loc']][:12])
if __name__=='__main__':
    AG.update(a.strip() for a in sys.argv[3].split(',') if a.strip()); main(sys.argv[1],sys.argv[2])
