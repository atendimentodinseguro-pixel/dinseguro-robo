# engenheiro 23/12, falhas 3918/3920 (6159) e 3919 (1321)
import json
p='nuvem/worker.js'; s=open(p,encoding='utf8').read(); H=[]
def t(v,n):
    global s
    assert s.count(v)==1,(s.count(v),v[:80]); s=s.replace(v,n); H.append([v,n])
t("async function refinApiPasso(env, job) {", r"""/* REFIN_LKOBS (engenheiro 23/12, falhas 3918 e 3920, final 6159): refin do C6 que cai em DOCUMENTOS PENDENTES antes da assinatura nunca ganha o campo do link no New Corban, mas o link já está nas observações (é o mesmo endereço; numa proposta de 22/12 a cliente assinou por ele antes de o campo ser preenchido). (1) DOCUMENTOS PENDENTES sem o campo → usa o link da observação; (2) pedido que parou em 'o link não apareceu' → olha de novo a cada 5 min, até 24 h, das 8h às 21h, e manda o texto de sempre. Encerrado pelo agente depois da digitação, ou link que já está na conversa → não manda. REFIN_LKOBS = 0 desliga */
function refinLkDe(L) { for (const x of (L || [])) { if (String((x || {}).source || '') !== 'API') continue; const m = String(x.text || '').match(/https:\/\/web\.c6consig\.com\.br\/[A-Za-z0-9_-]{8,}/); if (m) return m[0]; } return ''; }
async function refinLkObs(env, id, br) { if (String(env.REFIN_LKOBS || '1') === '0' || !id || !/DOCUMENTOS PENDENTES/i.test(String((br || {}).bank_status_description || ''))) return ''; try { const o = await ncReq2(env, 'GET', '/proposals/' + id + '/observations'); return refinLkDe(o && o.data); } catch (e) { return ''; } }
async function refinLinkTarde(env, job, sv) { const ag = Date.now(); if (String(env.REFIN_LKOBS || '1') === '0' || job.estado !== 'erro' || job.teste || !job.opId || !/link não apareceu/.test(String(job.erro || '')) || ag - (+job.tDig || 0) > 24 * 3600000 || ag - (+job.tTarde || 0) < 5 * 60000) return 0; job.tTarde = ag; await sv();
  let d = null, pr = null; try { const j = await ncReq2(env, 'GET', '/integrations/operations/' + job.opId); d = (j && j.data) || j || {}; if (!d.proposal_id) return 0; const p = await ncReq2(env, 'GET', '/proposals/' + d.proposal_id); pr = (p && p.data) || p || {}; } catch (e) { return 0; }
  const br = pr.bank_reference || {}, num = String(br.proposal_number || d.bank_external_id || ''); const st = String(br.bank_status || '') + ' ' + String(br.bank_status_description || '');
  if (/REPROV|RECUS|CANCEL/i.test(st) || (pr.dates || {}).cancellation_date) { job.erro = 'recusado pelo banco: proposta ' + num + ' ' + String(br.bank_status || 'REPROVADA'); await sv(); return 0; }
  if (pr.stage && pr.stage !== 'awaiting_formalization') return 0;
  let link = String(br.formalization_link || '').trim(); if (!/^https?:\/\//.test(link)) link = await refinLkObs(env, d.proposal_id, br); if (!/^https?:\/\//.test(link)) return 0;
  const P = await f2Pega(env, String(job.fone || '')); if (!P) return 0; let ms = null; try { ms = await f2Conversa(env, P); } catch (e) {} if (!ms) return 0;
  const parar = async m => { job.erro = m; job.avisouCli = job.avisouCli || ag; await sv(); await log(env, 'f2', String(job.fone).slice(-4) + ' REFIN_LKOBS: ' + m); return 1; };
  if (ms.some(m => f2TxtMsg(m).includes(link))) return parar('o link da proposta ' + num + ' já estava na conversa');
  const eL = await encLk(env, P.fone, P.conv, +job.tDig || 0); if (eL) return parar('o link da proposta ' + num + ' saiu, mas o agente já tinha encerrado → não mandei');
  await log(env, 'f2', String(job.fone).slice(-4) + ' REFIN_LKOBS: achei o link da proposta ' + num + ' depois do prazo → mandando');
  await refinOk(env, { cpf: job.cpf, ok: 1, link, propostas: num ? [num] : [], troco: +job.oTroco || +job.valor || 0, parcela: +job.oParc || +job.parcela || 0, prazo: +job.oPrazo || +job.prazo || 108, venc: job.oVenc || '', taxa: String(job.oTaxa || ''), tabela: String(job.oTab || '') }); return 1; }
async function refinApiPasso(env, job) {""")
t("/* o C6 põe o link na proposta ~10 min depois (não na operação) */","/* o C6 põe o link na proposta ~10 min depois (não na operação) */ if (!/^https?:\\/\\//.test(link)) link = await refinLkObs(env, d.proposal_id, br);   /* REFIN_LKOBS */ }")
# a chave que fechava o bloco passa para depois da leitura das observações
t(") + ')' : '') }); } }   /* caso real 13/12 14:14",") + ')' : '') }); }   /* caso real 13/12 14:14")
t("    if (job.estado === 'link' && job.texto) { const ok = await refinManda","    if (await refinLinkTarde(env, job, sv).catch(() => 0)) { n++; continue; }   /* REFIN_LKOBS */\n    if (job.estado === 'link' && job.texto) { const ok = await refinManda")
t("cri = ' · criei o contato (HTTP ' + k.http + ')'; if (k.id)","cri = k.id ? ' · criei o contato (HTTP ' + k.http + ')' : ' · não criei o contato (HTTP ' + k.http + ')'; if (!k.id && k.http === 400 && String(env.CPFCT_EXISTE || '1') !== '0') { try { k.id = await zrAchaContato(env, fone); } catch (e) {} if (k.id) cri = ' · o contato já existia, achei pelo telefone'; }   /* CPFCT_EXISTE (engenheiro 23/12, falha 3919): 400 = o contato já existe no Zap → procura pelo telefone, como a ANZR_EXISTE. CPFCT_EXISTE = 0 desliga */ if (k.id)")
open(p,'w',encoding='utf8').write(s); json.dump(H,open('tools/deploy/publicar/eng2312s.json','w',encoding='utf8'),ensure_ascii=False,indent=1)
