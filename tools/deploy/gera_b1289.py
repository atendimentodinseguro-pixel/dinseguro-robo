# B1289: gera tools/deploy/publicar/b1289.json e aplica em nuvem/worker.js
import json
H = [
 ["async function portPrevia(D, cpfIn, opts) {",
  r"""/* B1289 (engenheiro 29/12, falhas 5826, 5752 e 5775, finais 2418, 2157 e 6726): cliente com 2 benefícios. (1) A prévia do agente (/ag/port acao previa) ignorava o "nb" e olhava só o benefício principal: agora faz a conta do benefício pedido, com a mesma troca de ficha da simulação (B690c), só responde, sem gravar no pedido; sem o "nb", avisa que há outro benefício. A margem é a do benefício pedido, nunca a do principal. (2) A simulação do agente sem o telefone não olhava o extrato já lido: agora usa o telefone do pedido guardado deste CPF. (3) A prévia tirava de "erro" a troca aceita que ficou sem oferta, e o extrato que chegava depois não refazia a conta (B947): agora ela fica como estava. B1289 = 0 desliga as três */
const nb1289 = x => String(x || '').replace(/\D/g, '').replace(/^0+/, '');
function ficha1289(f, nb) { const n = nb1289(nb); if (!n || nb1289(f.beneficio) === n) return { f }; const o = (f.outrosF || []).find(b => nb1289(b && b.beneficio) === n); if (!o) return { motivo: 'o benefício de final ' + n.slice(-4) + ' não está na ficha do FullConsig deste CPF' }; const x = Object.assign({}, f); delete x.extr; delete x.margem; delete x.margNeg; for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '' && k !== 'outrosF' && k !== 'outros') x[k] = v; x.contratos = Array.isArray(o.contratos) ? o.contratos : []; x.outrosF = []; x.outros = []; return { f: x, outro: n }; }
async function portPrevia(D, cpfIn, opts) {"""],
 ["|| 'sem resposta'); return R; } f = await portCipTira(D, cpf, f, R);   /* B597 */ R.refin = [];",
  "|| 'sem resposta'); return R; } if (D.b1289 && opts.nb) { const x89 = ficha1289(f, opts.nb); if (!x89.f) { R.motivo = x89.motivo; return R; } f = x89.f; if (x89.outro) R.nb2 = x89.outro; }   /* B1289 */ f = await portCipTira(D, cpf, f, R);   /* B597 */ R.refin = [];"],
 ["const P = await portPrevia(D, cpf, (job.foneP || job.fone) ? { extFone: String(job.foneP || job.fone) } : undefined);",
  "const P = await portPrevia(D, cpf, (job.foneP || job.fone) || (D.b1289 && b.nb) ? Object.assign((job.foneP || job.fone) ? { extFone: String(job.foneP || job.fone) } : {}, D.b1289 && b.nb ? { nb: String(b.nb) } : {}) : undefined); if (D.b1289 && b.nb && (P.nb2 || !P.ok && !(P.contratos || []).length && /não está na ficha/.test(String(P.motivo || '')))) return { ok: P.ok, texto: P.texto, motivo: P.motivo, beneficioFim: String(P.nb2 || nb1289(b.nb)).slice(-4), previa: { troco: P.troco, contratos: (P.contratos || []).map(x => ({ contrato: x.contrato, troco: x.troco, bancos: x.bancos })), t: D.agora() }, avisos: P.avisos }; if (D.b1289 && !b.nb && (P.outrosF || []).length) (P.avisos = P.avisos || []).push('este CPF tem outro benefício e esta prévia é só do principal: para o outro, peça a prévia com \"nb\": ' + P.outrosF.map(x => nb1289(x && x.beneficio)).filter(Boolean).join(' ou '));   /* B1289 */"],
 ["job.estado = P.ok ? 'previa' : 'sem_previa'; await D.jobPoe(job); return { ok: P.ok, texto: P.texto, motivo: P.motivo, previa: job.previa, avisos: P.avisos }; }",
  "if (!(D.b1289 && semOf947(job))) job.estado = P.ok ? 'previa' : 'sem_previa';   /* B1289 */ await D.jobPoe(job); return { ok: P.ok, texto: P.texto, motivo: P.motivo, previa: job.previa, avisos: P.avisos }; }"],
 ["b1056: String(env.B1056 || '1') !== '0',", "b1056: String(env.B1056 || '1') !== '0', b1289: String(env.B1289 || '1') !== '0',"],
 ["  const r = await portSimula(portDeps(env), b.cpf, b); r.texto = portTexto(r); return r; }",
  "  const D89 = portDeps(env); if (D89.b1289 && !b.fone && b.cpf) { try { const j89 = await D89.jobLe(String(b.cpf).replace(/\\D/g, '').padStart(11, '0')); if (j89 && (j89.foneP || j89.fone)) b = Object.assign({}, b, { fone: String(j89.foneP || j89.fone) }); } catch (e) {} }   /* B1289 */ const r = await portSimula(D89, b.cpf, b); r.texto = portTexto(r); return r; }"]]
p = 'nuvem/worker.js'; s = open(p, encoding='utf8', newline='').read()
assert 'B1289' not in s
for a, b in H:
    assert s.count(a) == 1, (s.count(a), a[:70]); s = s.replace(a, b)
open(p, 'w', encoding='utf8', newline='').write(s)
json.dump(H, open('tools/deploy/publicar/b1289.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
