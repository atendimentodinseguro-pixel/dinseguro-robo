# Engenheiro 23/12 (falha 3863, final 7911): TROCA_MORTA. Gera tools/deploy/publicar/eng2312g.json e aplica em nuvem/worker.js
import json
P='nuvem/worker.js'; s=open(P,encoding='utf-8',newline='').read(); H=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); H.append([v,n])
t("async function troca644(env, P, fone, txt, porque) { try {",
"""/* TROCA_MORTA (engenheiro 23/12, falha 3863, final 7911): a troca foi RETIDA pelo banco antigo, o cliente aceitou refazer e o agente mandou PEDIDO TROCA 2 vezes; o job da nuvem ainda dizia 'enviado' e o pedido era engolido calado ('já está andando'). Agora confere no New Corban: todas as propostas daquele contrato mortas e nenhuma outra troca viva do CPF → começa um job novo (retenção: mesmo caminho, B776; reprovada pelo C6 por outro motivo: fora do C6, B817). Outro motivo fora do C6, contrato já portado ou outra troca viva → não refaz e DIZ ao agente. Leitura falhou → não refaz. TROCA_MORTA = 0 volta ao de antes */
async function trocaMorta(env, cpf, pj, cs) { if (String(env.TROCA_MORTA || '1') === '0') return { r: 'viva' }; try {
    const todas = [].concat(pj.ops || [], pj.opsAnt || []).filter(o => o && (o.propostas || []).length); const da = o => (o.contratos || []).map(String).some(c => cs.includes(c)); const mn = todas.filter(da), out = todas.filter(o => !da(o)); const ns = [...new Set(mn.flatMap(o => o.propostas.map(String)))], no = new Set(out.flatMap(o => o.propostas.map(String))); if (!ns.length) return { r: 'viva' };
    const j = await ncReq2(env, 'GET', '/proposals?search=' + cpf.replace(/^0+/, '') + '&search_type=cpf&per_page=100'); const L = (j && j.data) || []; const num = x => String((x.bank_reference || {}).proposal_number || ''); const morreu = x => x.stage === 'canceled' || /REPROV|CANCEL|RECUS/i.test(String((x.bank_reference || {}).bank_status || '') + ' ' + String((x.bank_reference || {}).bank_status_description || ''));
    const m = L.filter(x => ns.includes(num(x))); if (!ns.every(n => m.some(x => num(x) === n)) || !m.every(morreu)) return { r: 'viva' };
    const ov = L.find(x => [9, 10].includes(+(((x.proposal || {}).product || {}).id)) && !morreu(x) && !ns.includes(num(x)) && !no.has(num(x))); if (ov) return { r: 'nao', motivo: 'a troca anterior foi reprovada, mas o cliente tem outra troca em andamento (nº ' + (num(ov) || ov.id) + ') — conferir antes de refazer' };
    let tx = ''; for (const x of m) { const o = await ncReq2(env, 'GET', '/proposals/' + x.id + '/observations?per_page=15'); tx += ' | ' + ((o && o.data) || []).map(y => String((y && y.text) || '')).join(' | '); }
    if (/PORTABILIDADE\\s+J[AÁ]\\s+FINALIZADA/i.test(tx)) return { r: 'nao', motivo: 'o contrato já foi levado para outro banco (portabilidade já finalizada) — não dá para refazer esta troca; peça o extrato atualizado' };
    const viv = out.filter(o => !o.erro && o.link); if (/RETEN[CÇ][AÃ]O|RETID[OA]\\s+PEL/i.test(tx)) return { r: 'morta', por: 'retenção do banco antigo', viv, foraC6: 0, ns };
    if (mn.every(o => /C6/i.test(String(o.banco || '')))) return { r: 'morta', por: 'reprovada pelo C6', viv, foraC6: 1, ns };
    return { r: 'nao', motivo: 'a troca anterior foi reprovada no ' + mn.map(o => o.banco).join('/') + ' (sem ser retenção) — precisa de outro banco, conferir antes de refazer' };
  } catch (e) { return { r: 'viva', erro: String((e && e.message) || e).slice(0, 60) }; } }
async function troca644(env, P, fone, txt, porque) { try {""")
v="""if (cob && !/^(erro|cancelado|recusou|sem_previa|novo|previa|sem_link)$/.test(est)) { await f2Log("""
t(v, """let mt9 = null; if (cob && /^(enviado|link_manual)$/.test(est)) { mt9 = await trocaMorta(env, cpf, pj, cs); if (mt9.erro) mt9 = { r: 'nao', motivo: 'não consegui conferir no New Corban se a troca anterior ainda está viva (' + mt9.erro + ') — repita o pedido em alguns minutos' }; if (mt9.r === 'nao') { await f2Log(env, P, 'TROCA_MORTA (' + porque + '): ' + mt9.motivo); return { ok: false, motivo: mt9.motivo }; } if (mt9.r === 'morta') { const j9 = { cpf, t0: Date.now(), estado: 'novo', refazDe: mt9.ns }; if (mt9.viv.length) j9.opsAnt = mt9.viv.slice(-8); await portDeps(env).jobPoe(j9); pj = null; await f2Log(env, P, 'TROCA_MORTA (' + porque + '): proposta(s) ' + mt9.ns.join('/') + ' ' + mt9.por + ' → refaço a troca' + (mt9.foraC6 ? ' fora do C6' : '')); } } if (cob && pj && !/^(erro|cancelado|recusou|sem_previa|novo|previa|sem_link)$/.test(est)) { await f2Log(""")
t("""nb690 ? { nb: nb690 } : {}, est === 'sem_link' &&""", """nb690 ? { nb: nb690 } : {}, mt9 && mt9.r === 'morta' && mt9.foraC6 ? { semC6: 1, foraC6: 1 } : {}, est === 'sem_link' &&""")
open(P,'w',encoding='utf-8',newline='').write(s)
json.dump(H,open('tools/deploy/publicar/eng2312g.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
