# Gera tools/deploy/publicar/b965.json e aplica em nuvem/worker.js. uso: python3 tools/deploy/gera_b965.py
import json
W='nuvem/worker.js'; s=open(W,encoding='utf-8',newline='').read()
A1="async function cltSemMargem(env, C, motivo) {\n"
B1=r"""/* B965 (engenheiro 26/12, falha 4273): cliente na conversa mandou o CPF às 7h18, os bancos responderam às 7h20 e a CLT_8H (feita para o CPF da NOITE) segurou o resultado até as 8h. O agente mandou a oferta do FGTS à mão, o cliente respondeu "FGTS" e ninguém respondeu: o registro seguia em 'cons' e às 8h a nuvem mandaria o 07 e fecharia. (1) quem escreveu nos últimos 30 min recebe o resultado na hora, menos o CPF da noite, que segue às 8h (B494: resposta a quem escreveu sai a qualquer hora); (2) quem escreve durante a espera solta o resultado; (3) se o AGENTE já mandou a oferta do FGTS nesta consulta, a nuvem não repete nem manda o 07: segue da etapa do FGTS. B965 = 0 desliga; contadores b965_vivo e b965_fgts */
const b965On = env => String((env && env.B965) || '1') !== '0';
async function vivo965(env, C, ag) { try { if (!b965On(env) || C.noi965) return false; let t = +C.tCli || 0; try { const r = await env.DB.prepare('SELECT tCli FROM zj WHERE fone = ?1').bind(f13(C.fone)).first(); t = Math.max(t, +(r && r.tCli) || 0); } catch (e) {} const v = t > 0 && ag - t < 30 * CLT_MIN; if (v) { try { await cntMais(env, 'b965_vivo'); } catch (e) {} } return v; } catch (e) { return false; } }
async function fgts965(env, C, motivo) { try { if (!b965On(env) || C.bm || !/^[0-9a-f]{24}$/.test(String(C.conv || ''))) return false; const g = await zrGet(env, '/api/v2/conversations/' + C.conv + '/messages'); if (!g || g.http !== 200 || !g.j) return false; const T = m => Date.parse(m && m.createdAt) || 0;
  const M = (g.j.messages || []).filter(m => m && !m.isRemoved && !['system', 'comentario'].includes(m.autor) && T(m) >= (+C.t0 || Date.now())).map(m => ({ t: T(m), cli: m.autor === 'usuario', x: String(f2TxtMsg(m) || '') })).sort((a, b) => a.t - b.t);
  const of = M.filter(m => !m.cli && !m.x.includes(MARCA) && /respond[ae]r?\s+\*?FGTS/i.test(m.x)).pop(); if (!of) return false; const dep = M.filter(m => m.t > of.t);
  await cltLog(env, C, 'B965: sem crédito CLT (' + motivo + '); o agente já tinha mandado a oferta do FGTS → não repito e sigo da etapa do FGTS'); try { await cntMais(env, 'b965_fgts'); } catch (e) {} C.inss = 0; C.st = 'fgts_of'; C.tFgtsOf = of.t; C.prox = Math.max(Date.now() + CLT_MIN, of.t + 30 * CLT_MIN); await cltEtq(env, C, [CLT_ET_I]);
  if (dep.some(m => m.cli && !/\bn[ãa]o\b/i.test(m.x) && /\bfgts\b|^\s*(sim|quero|pode|claro|simula|simular|pode simular|quero simular)\b/i.test(m.x))) {
    if (dep.some(m => !m.cli && /CDC Sociedade de Cr[ée]dito/i.test(m.x))) { await cltCard(env, C, 'fgtsAut'); C.st = 'fgts_aut'; C.tFgtsAut = Date.now(); C.prox = Date.now() + 3 * CLT_MIN; C.cob = 0; await cltFgtsSimula(env, C); await cltPoe(env, C); return true; }
    await cltFgtsPasso(env, C); return true; }
  await cltCard(env, C, 'fgtsOf'); await cltPoe(env, C); return true; } catch (e) { try { await cltLog(env, C, 'B965 erro: ' + String((e && e.message) || e).slice(0, 80)); } catch (e2) {} return false; } }
async function cltSemMargem(env, C, motivo) {
  if (await fgts965(env, C, motivo)) return;   /* B965 */
"""
A2="if (h < 8 && String(env.CLT_8H || '1') !== '0') { if (!C.seg8)"
B2="if (h < 8 && String(env.CLT_8H || '1') !== '0' && !(await vivo965(env, C, ag))) { if (!C.seg8)"
A3="  if (C.st === 'cons' || C.st === 'c6') { if (!cortesia(tx) && tx && await clt782("
B3="  if (C.st === 'cons' && C.seg8 === 1 && !C.noi965 && b965On(env)) { C.prox = Date.now(); await cltLog(env, C, 'B965: o cliente escreveu enquanto o resultado esperava as 8h → sai na próxima volta'); await cltPoe(env, C); return true; }\n  if (C.st === 'cons' || C.st === 'c6') { if (!cortesia(tx) && tx && await clt782("
A4="if (C.st === 'noite') { CLT_789_ENV = env || {}; if"
B4="if (C.st === 'noite') { C.noi965 = 1; CLT_789_ENV = env || {}; if"
T=[[A1,B1],[A2,B2],[A3,B3],[A4,B4]]
for a,b in T:
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
open(W,'w',encoding='utf-8',newline='').write(s)
json.dump(T,open('tools/deploy/publicar/b965.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
