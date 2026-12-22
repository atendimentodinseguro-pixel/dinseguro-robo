#!/usr/bin/env python3
# Gera tools/deploy/publicar/b755.json e aplica os trechos em nuvem/worker.js (B755: desbloqueio/anuência parados).
import json, sys, pathlib
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

T = []

# 1) evoUm: fase com o IN100 "Bloqueado pelo beneficiário" + FACTA que alterna AUTORIZADO <-> 266
T.append([
  "const f = semMarg654(env, top.tx) ? null : evoFase(top.tx);",
  "const f = semMarg654(env, top.tx) ? null : evoFase755(env, top.tx); if (f && f[0] === 'aprovado' && flip755(env, R, top)) { const a755 = await kq('evo_' + id); if (/^desbloqueio\\|/.test(a755)) return 0; }   /* B755: FACTA alterna 'DATAPREV - AUTORIZADO' e '266 BENEFÍCIO BLOQUEADO' a cada volta — com a fase desbloqueio guardada, o AUTORIZADO do meio não muda a fase nem chama o agente */"
])

# 2) anuWaVarre: a conferência da situação também enxerga o IN100 bloqueado e ignora o AUTORIZADO da FACTA que alterna
T.append([
  "const diz9 = R9.find(r => ANU_DADA_RE.test(r.tx) || ANU_FIM_RE.test(r.tx) || evoFase(r.tx)); if (diz9) { const f9b = ANU_DADA_RE.test(diz9.tx) || ANU_FIM_RE.test(diz9.tx) ? null : evoFase(diz9.tx);",
  "const diz9 = R9.find(r => ANU_DADA_RE.test(r.tx) || ANU_FIM_RE.test(r.tx) || (evoFase755(env, r.tx) && !(fase === 'desbloqueio' && flip755(env, R9, r)))); if (diz9) { const f9b = ANU_DADA_RE.test(diz9.tx) || ANU_FIM_RE.test(diz9.tx) ? null : evoFase755(env, diz9.tx);   /* B755 */"
])

# 3) cobrança pelo WhatsApp Web: a partir do 2º dia sem desbloquear/anuência → aviso LIGAR para a Stefany
T.append([
  "await kp(k9, String(ag), 864e5); await kp(nK, nDias + 1, 12 * 864e5); n++; await cntMais(env, 'anu_wa');",
  "await kp(k9, String(ag), 864e5); await kp(nK, nDias + 1, 12 * 864e5); n++; await cntMais(env, 'anu_wa'); if (nDias + 1 >= 2) { try { await ligar755(env, { id: p.id, fase, nm: String((p.customer || {}).name || nm), fone: f9, bn, num: String((p.bank_reference || {}).proposal_number || p.id), dias: nDias + 1, canal: 'WhatsApp Web' }); } catch (e) {} }   /* B755 */"
])

# 4) cobrança pelo Zap (janela aberta, cliente calado): mesmo aviso
T.append([
  "if (r8 && r8.ok) { await kp(nK, nDias + 1, 12 * 864e5); n++; try { await cntMais(env, 'b669_zap'); } catch (e) {} }",
  "if (r8 && r8.ok) { await kp(nK, nDias + 1, 12 * 864e5); n++; try { await cntMais(env, 'b669_zap'); } catch (e) {} if (nDias + 1 >= 2) { try { await ligar755(env, { id: p.id, fase, nm: String((p.customer || {}).name || nm), fone: f9, bn, num: String((p.bank_reference || {}).proposal_number || p.id), dias: nDias + 1, canal: 'Zap' }); } catch (e) {} } }   /* B755 */"
])

# 5) funções novas (antes da varredura do WhatsApp Web)
T.append([
  "async function anuWaVarre(env) {",
  """/* B755 (Stefany 21/12 22:34: "esse e muitos outros no Quali sem desbloquear o benefício e sem fazer a anuência — tem que resolver todos os casos e padronizar na nuvem; no FACTA e C6 também"; OK 22/12 11:33 "sim"). Levantamento de 21/12: 49 propostas assinadas paradas (FACTA, Quali, C6). Três buracos:
   (a) o Quali escreve o bloqueio pelo IN100 ("situação do benefício … → Bloqueado pelo beneficiário") e isso não era fase de desbloqueio → a proposta nunca entrava no radar;
   (b) a FACTA alterna "INCONSISTENCIA DATAPREV - AUTORIZADO" e "266 - BENEFÍCIO BLOQUEADO" a cada ~6 min → o agente era chamado a cada volta e, quando o AUTORIZADO era o mais novo, o radar achava que o banco não pedia mais o desbloqueio ("situação mudou") e parava de cobrar;
   (c) quem recebe a cobrança todo dia e não desbloqueia não tinha ninguém para ajudar → do 2º dia de cobrança em diante a Stefany recebe 1 aviso LIGAR por proposta (nome · telefone · banco nº · fase · canal), pelo WhatsApp Web.
   B755 = 0 desliga as três. */
const B755_IN100_RE = /BLOQUEADO\\s+PELO\\s+(O\\s+)?BENEFICI/i;
function evoFase755(env, tx) { const f = evoFase(tx); if (f || String((env && env.B755) || '1') === '0') return f; const s = String(tx || ''); if (B755_IN100_RE.test(s) && !EVO_NOVO_RE.test(s) && !/CONCESS/i.test(s)) return EVO_FASES.find(x => x[0] === 'desbloqueio') || null; return null; }
function flip755(env, R, r) { if (String((env && env.B755) || '1') === '0' || !r) return false; if (!/DATAPREV\\W+AUTORIZ/i.test(String(r.tx || ''))) return false; return (R || []).some(x => x && x !== r && Math.abs((+x.t || 0) - (+r.t || 0)) < 6 * 3600000 && (evoFase(x.tx) || [])[0] === 'desbloqueio'); }
async function ligar755(env, o) { try { if (String(env.B755 || '1') === '0' || String(env.B755_LIGAR || '1') === '0' || !env.DB || !o || !o.id) return 0; const ag = Date.now(); const k = 'lig755_' + o.id; if (await env.DB.prepare('SELECT v FROM kv WHERE k = ?1').bind(k).first()) return 0; await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind(k, String(ag), ag + 20 * 864e5).run(); const fz = o.fase === 'desbloqueio' ? 'DESBLOQUEIO' : 'ANUÊNCIA'; const fo = String(o.fone || '').replace(/\\D/g, ''); const tel = fo.length >= 12 ? '(' + fo.slice(2, 4) + ') ' + fo.slice(4, -4) + '-' + fo.slice(-4) : fo; const det = String(o.nm || '').trim() + ' · ' + tel + ' · ' + String(o.bn || '') + ' nº ' + String(o.num || '') + ' · já recebeu ' + (+o.dias || 0) + ' dia(s) de cobrança ' + (o.fase === 'desbloqueio' ? 'do desbloqueio' : 'da anuência') + ' (' + String(o.canal || '') + ') e o banco ainda pede. Ligar para fazer junto com o cliente.'; await avisaNtfy(env, '📞 LIGAR — ' + fz + ' parado', det); await log(env, 'aviso', 'B755 LIGAR ' + fz + ' ' + String(o.num || o.id)); try { await cntMais(env, 'b755_ligar'); } catch (e) {} return 1; } catch (e) { return 0; } }
async function anuWaVarre(env) {"""
])

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  (raiz / 'tools/deploy/publicar/b755.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  s = W.read_text(encoding='utf-8')
  if 'function evoFase755' not in s:
    W.write_text(aplica(s), encoding='utf-8')
  print('ok', len(T), 'trechos')
