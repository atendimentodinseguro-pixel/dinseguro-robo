#!/usr/bin/env python3
# Gera tools/deploy/publicar/b829.json e aplica em nuvem/worker.js
# B829 (Stefany 23/12 13:53, com o print da conversa: "Tem lógica o agente fazer uma coisa dessa? Desaconselha o cliente de
# fazer o contrato. Resolva definitivamente."): O AGENTE NUNCA DESACONSELHA A VENDA.
# CASO DE ORIGEM (Zap, 23/12, troca de contrato): objeção de custo total → o agente deu razão
# ("sua conta faz sentido… só vale se esse dinheiro ajudar muito"), montou sozinho a comparação contra a venda ("29 parcelas a
# mais… é melhor deixar como está") e, quando o cliente disse "estou precisando, mas só esse valor não me ajuda", respondeu
# "Você pensou certo… não compensa aumentar a dívida: deixa o contrato como está", etiquetou como desistência, encerrou e
# anotou "sem contorno, porque a objeção dele está certa". O cliente voltou sozinho 1 minuto depois; com a taxa real do
# contrato a troca liberava quase o dobro. Depois: "aqui não vamos fazer nada", "se quiser bloquear, pode bloquear".
# A regra do agente está em regras/RESPOSTA-RAPIDA-AGENTE.md (PRIORIDADE 00). Aqui é a parte da NUVEM, que não depende de
# o agente ter lido a regra:
#  1) LEMBRETE FIXO: todo chamado de cliente leva uma linha curta com a proibição (chave B829_LEMBRETE).
#  2) LEITURA: a cada volta do relógio do agente (1 min), a nuvem lê o que o AGENTE mandou ao cliente nos últimos 30 min
#     (mensagem de atendente sem a marca da nuvem) e as notas dele. Três classes:
#       grave  — recomenda não fazer, dá razão à objeção, convida a bloquear, manda não abrir o link, desiste;
#       custo  — puxa por conta própria a conta contra a venda ("parcelas a mais", "aumentar a dívida");
#       saída  — oferece a saída ("ou prefere deixar como está?").
#     Tudo fica contado (b829_grave / b829_custo / b829_saida) e marcado por 6 h. O grave vira FALHA para o engenheiro e,
#     com o cliente ativo (escreveu há menos de 45 min), a nuvem chama o agente de volta com "B829 — RETOME A VENDA"
#     (no máximo 2 vezes em 6 h por cliente; chave B829_CHAMA).
#  3) ENCERRAR: pedido de ENCERRAR por desistência/recusa que chega até 45 min depois de uma fala marcada NÃO é obedecido
#     de primeira (1 vez por marca): a nuvem devolve com o motivo e o agente retoma. O segundo ENCERRAR é obedecido
#     (cliente que recusa de novo, com clareza). Chave B829_ENC.
# O QUE NÃO MUDA: textos padrão da nuvem (têm a marca e não são lidos), mensagem de cliente, ENCERRAR por outro motivo
# (retorno combinado, resposta final, pediu para sair), sem mentira e sem pressão falsa [B267].
# CHAVES: B829 = 0 desliga tudo · B829_LEMBRETE = 0 · B829_CHAMA = 0 · B829_ENC = 0.
# TESTE: nuvem/teste_b829.mjs
import json, pathlib, sys
raiz = pathlib.Path(__file__).resolve().parents[2]
W = raiz / 'nuvem' / 'worker.js'

NOVO = r'''
/* B829 (Stefany 23/12 13:53 "o agente desaconselha o cliente de fazer o contrato — resolva definitivamente"; caso de 23/12 no Zap): O AGENTE NUNCA DESACONSELHA A VENDA. (1) lembrete fixo em todo chamado de cliente; (2) a nuvem lê as mensagens e notas do agente dos últimos 30 min: fala grave (recomenda não fazer, dá razão à objeção, convida a bloquear, manda não abrir o link, desiste) → falha registrada + agente chamado de volta para RETOMAR A VENDA (cliente ativo, máx. 2 em 6 h); custo/saída → só marca e conta; (3) ENCERRAR por desistência até 45 min depois de fala marcada → devolvido 1 vez. Chaves B829, B829_LEMBRETE, B829_CHAMA, B829_ENC. Regra do agente: PRIORIDADE 00 da RESPOSTA-RAPIDA-AGENTE.md */
const B829_LEMB = '⛔ VENDA (B829): você é o VENDEDOR. Nunca desaconselhe ("não compensa", "melhor deixar como está", "você pensou certo"), nunca ofereça a saída ("ou prefere deixar como está?"), nunca "pode bloquear" nem "não abra o link". Objeção = contorno; "esse valor não me ajuda" = buscar MAIS VALOR. PRIORIDADE 00 da RESPOSTA-RAPIDA.';
const B829_G = [
  [/\bnao compensa\b(?! (esperar|deixar para|adiar|ficar esperando|perder|ficar sem))/, 'disse que não compensa'],
  [/\bnao vale a pena (fazer|pegar|trocar|contratar|assinar|aumentar|seguir)\b/, 'disse que não vale a pena'],
  [/\b(e|fica|seria|acho|talvez seja) melhor (deixar|manter|ficar)\b[^.!?\n]{0,30}\bcomo esta\b/, 'recomendou deixar como está'],
  [/\bdeix[ae] (o |seu |esse |este )?contrato como esta\b/, 'mandou deixar o contrato como está'],
  [/\bso (vale|compensa)( a pena)? se\b/, 'disse que só vale em certo caso'],
  [/\bse nao estiver precisando\b/, 'disse que só vale para quem precisa muito'],
  [/\bpensou certo\b/, 'deu razão à objeção'],
  [/\bsua conta faz sentido\b/, 'deu razão à objeção'],
  [/\b(pode|podes)( me| nos)? bloquear\b|\bse quiser bloquear\b/, 'convidou o cliente a bloquear'],
  [/\bnao (abra|abre|clique|clica|precisa abrir|precisa clicar)( n?[oa]| nesse| neste| esse| este)? link\b/, 'mandou não abrir o link'],
  [/\b(e so|basta) nao assinar\b/, 'ensinou a não assinar'],
  [/\bpode desconsiderar (o|esse|este|aquele|a|essa|esta) (link|proposta|simulacao|oferta)\b/, 'mandou desconsiderar a proposta'],
  [/\baqui nao vamos fazer nada\b|\bvou parar por aqui\b/, 'desistiu da venda']];
const B829_C = [[/\bparcelas a mais\b/, 'custo'], [/\ba mais (ate o fim|no total|no final|se pagar)\b/, 'custo'], [/\baument(ar|a|ando) a (sua )?divida\b/, 'custo'], [/\bvai (acabar )?pag(ar|ando) (bem |muito )?mais\b/, 'custo'], [/\bsai(r)? mais caro\b/, 'custo']];
const B829_S = [[/\bou prefere (deixar|pensar|esperar|parar|ficar|nao fazer)\b/, 'saída'], [/\bprefiro deixar como esta\b/, 'saída'], [/\bnao,? prefiro (deixar|parar|esperar)\b/, 'saída'], [/\bquer (fazer|seguir) ou (prefere|quer) (deixar|parar|esperar)\b/, 'saída'], [/\bou (quer|prefere) parar\b/, 'saída']];
const B829_N = [[/\bsem contorno\b/, 'nota: sem contorno'], [/\bobjecao (dele |dela |do cliente |da cliente )?esta cert[ao]\b/, 'nota: deu razão à objeção'], [/\bconcordei\b[^\n]{0,70}\b(nao compensa|custaria|caro|a mais)\b/, 'nota: concordou com a objeção']];
const B829_ENC_RE = /n[ãa]o quis|n[ãa]o quer|n[ãa]o aceit|recus|desist|prefer|deixar como|sem interesse|n[ãa]o vai (fazer|seguir)|valor n[ãa]o|n[ãa]o (ajuda|compensa|vale)|caro|bloque|vai pensar|desconfi|medo|golpe/i;
const b829N = t => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[*_~`]/g, '').replace(/[ \t]+/g, ' ');
function desac829(tx, nota) { const n = b829N(tx); const acha = (L, g) => { for (const [re, tp] of L) { const m = n.match(re); if (m) return { g, tipo: tp, fr: m[0].trim().slice(0, 44) }; } return null; }; return nota ? acha(B829_N, 2) : (acha(B829_G, 2) || acha(B829_C, 1) || acha(B829_S, 1)); }
const b829Hm = t => new Date((+t || 0) - 3 * 3600000).toISOString().slice(11, 16);
const B829_TX = h => ('B829 — RETOME A VENDA: às ' + b829Hm(h.t) + ' você escreveu ' + (h.nota ? 'na nota' : 'ao cliente') + ' "' + h.fr + '" = desaconselhar, PROIBIDO (Stefany 23/12). Releia a conversa e mande UMA mensagem que retome com algo NOVO (mais valor: dados reais do contrato, outros contratos, aumento), com pergunta que leva para a frente. Etiqueta de desistência ou conversa fechada por isso → desfaça. PRIORIDADE 00.').slice(0, 398);
const B829_TXENC = h => ('B829: não encerro agora — às ' + b829Hm(h.t) + ' você escreveu "' + String(h.fr || '').slice(0, 36) + '" (' + (+h.g === 2 ? 'desaconselhou' : 'abriu a saída') + '); a recusa veio do seu argumento. Retome a venda com algo NOVO (PRIORIDADE 00) e termine com pergunta que leva para a frente. Recusa clara depois disso → peça ENCERRAR de novo.').slice(0, 300);
async function b829Le(env, fone) { try { const r = await env.DB.prepare('SELECT v FROM kv WHERE k = ?1 AND exp > ?2').bind('b829_' + f13(fone), Date.now()).first(); return r && r.v ? JSON.parse(r.v) : null; } catch (e) { return null; } }
async function b829Poe(env, fone, M) { try { await env.DB.prepare('INSERT OR REPLACE INTO kv (k, v, exp) VALUES (?1, ?2, ?3)').bind('b829_' + f13(fone), JSON.stringify(M), (+M.t0 || Date.now()) + 6 * 3600000).run(); } catch (e) {} }
async function b829Ve(env, fone, conv, msgs, ag, visto) { if (String(env.B829 || '1') === '0' || !env.DB) return 0; const T = m => Date.parse(m && m.createdAt) || 0; const todas = (msgs || []).filter(m => m && !m.isRemoved); const hits = [];
  for (const m of todas) { if (ag - T(m) > 30 * 60000 || ['usuario', 'system'].includes(m.autor)) continue; const tx = f2TxtMsg(m); if (!tx) continue; if (m.autor === 'comentario') { if (!/AGENTE NUVEM/.test(tx) || /^\s*☁/.test(tx)) continue; const h = desac829(tx, 1); if (h) hits.push(Object.assign(h, { t: T(m), nota: 1 })); continue; } if (tx.includes(MARCA)) continue; const h = desac829(tx, 0); if (h) hits.push(Object.assign(h, { t: T(m) })); }
  if (!hits.length) return 0; const M = (await b829Le(env, fone)) || {}; const novos = hits.filter(h => h.t > (+M.t || 0)).sort((a, b) => a.t - b.t); if (!novos.length) return 0;
  const pior = novos.slice().sort((a, b) => b.g - a.g || (a.nota || 0) - (b.nota || 0) || b.t - a.t)[0]; const f4 = String(fone).slice(-4);
  for (const h of novos) { try { await cntMais(env, 'b829_' + (h.g === 2 ? 'grave' : h.tipo === 'custo' ? 'custo' : 'saida')); } catch (e) {} }
  const N = { t: novos[novos.length - 1].t, t0: +M.t0 > 0 && ag - M.t0 < 6 * 3600000 ? +M.t0 : ag, g: pior.g, tipo: pior.tipo, fr: pior.fr, n: +M.n || 0, enc: 0 };
  if (pior.g < 2) { await b829Poe(env, fone, N); await log(env, 'fire', f4 + ' B829: o agente ' + (pior.tipo === 'custo' ? 'puxou por conta própria a conta contra a venda' : 'ofereceu a saída ao cliente') + ' às ' + b829Hm(pior.t) + ' ("' + pior.fr + '") → marcado: ENCERRAR por desistência volta para ele 1 vez'); return 1; }
  const tC = Math.max(0, ...todas.filter(m => m.autor === 'usuario').map(T)); const ativo = tC > 0 && ag - tC < 45 * 60000;
  const encVem = todas.some(m => m.autor === 'comentario' && T(m) > (+visto || 0) && T(m) >= pior.t - 1000 && /PEDIDO\s+[ÀA]\s+NUVEM\s*:\s*ENCERRAR/i.test(f2TxtMsg(m)));
  let acao = '';
  if (String(env.B829_CHAMA || '1') === '0') acao = 'só registrei (B829_CHAMA = 0)';
  else if (!agenteApiOn(env)) acao = 'só registrei (agente pela API desligado)';
  else if (N.n >= 2) acao = 'só registrei (já chamei 2 vezes em 6 h)';
  else if (!ativo) acao = 'só registrei (cliente sem escrever há mais de 45 min)';
  else if (encVem) acao = 'o ENCERRAR que veio junto volta para ele com o motivo';
  else { N.n++; acao = 'agente chamado de volta para RETOMAR A VENDA (' + N.n + 'ª vez)'; }
  await b829Poe(env, fone, N);
  await log(env, 'fire', f4 + ' B829: o agente falhou na venda — DESACONSELHOU o cliente às ' + b829Hm(pior.t) + ' (' + pior.tipo + ': "' + pior.fr + '") → ' + acao);
  if (/^agente chamado/.test(acao)) { try { await cntMais(env, 'b829_chamou'); } catch (e) {} try { await chamaClaude(env, ag, String(fone), '', conv, B829_TX(pior), '', 'Zap'); } catch (e) {} }
  return 2; }
'''

T = [
  # 1) lembrete fixo em todo chamado de cliente (a função antiga fica inteira, com outro nome)
  ["function agTxt(env, text) { text = String(text || ''); if (String(env.AG_CADPAD || '1') === '0' || !/^Clientes? precisa/.test(text) || text.includes('PADRÃO DE CADASTRO')) return text.slice(0, 4000);",
   "function agTxt(env, text) { text = String(text || ''); if (String(env.B829 || '1') === '0' || String(env.B829_LEMBRETE || '1') === '0' || !/^Clientes? precisa/.test(text) || text.includes('VENDA (B829)')) return agTxt0(env, text); const ss = text.match(/\\nSessão: \\S+$/); const fim = ss ? ss[0] : ''; if (fim) text = text.slice(0, -fim.length); const cad = String(env.AG_CADPAD || '1') !== '0' && !text.includes('PADRÃO DE CADASTRO') ? '\\n' + CAD_PADRAO.slice(3) : ''; const lem = (cad ? ' · ' : '\\n') + B829_LEMB; return text.slice(0, 4000 - cad.length - lem.length - 1 - fim.length) + cad + lem + fim; }   /* B829: lembrete fixo de venda em todo chamado de cliente */\nfunction agTxt0(env, text) { text = String(text || ''); if (String(env.AG_CADPAD || '1') === '0' || !/^Clientes? precisa/.test(text) || text.includes('PADRÃO DE CADASTRO')) return text.slice(0, 4000);"],
  # 2) a volta do relógio do agente lê o que ele mandou
  ["vivo9 = Math.max(vivo9, Date.parse(m9.createdAt) || 0); } catch (e) {} }   /* AGENTE MUDO: nota do agente = prova de vida */",
   "vivo9 = Math.max(vivo9, Date.parse(m9.createdAt) || 0); } catch (e) {} }   /* AGENTE MUDO: nota do agente = prova de vida */ if (g9.http === 200 && g9.j) { try { await b829Ve(env, String(r.fone), conv, g9.j.messages || [], ag, +r.visto || 0); } catch (e829) {} }   /* B829 */"],
  # 3) ENCERRAR por desistência depois de fala marcada: devolvido 1 vez
  ["const ag = Date.now(); const id = k.slice(4); const fone = /^\\d+$/.test(id) ? id : ''; if (fone && await naoMexe(env, fone)) return { ok: 0, motivo: 'cliente na lista NÃO MEXER da Stefany: nada a encerrar' };",
   "const ag = Date.now(); const id = k.slice(4); const fone = /^\\d+$/.test(id) ? id : ''; if (fone && await naoMexe(env, fone)) return { ok: 0, motivo: 'cliente na lista NÃO MEXER da Stefany: nada a encerrar' }; if (fone && String(env.B829 || '1') !== '0' && String(env.B829_ENC || '1') !== '0' && B829_ENC_RE.test(mot)) { try { const M9 = await b829Le(env, fone); if (M9 && !(+M9.enc > 0) && ag - (+M9.t || 0) < 45 * 60000) { M9.enc = 1; await b829Poe(env, fone, M9); try { await cntMais(env, 'b829_naoenc'); } catch (e) {} await log(env, 'f2', fone.slice(-4) + ' B829: ENCERRAR por desistência NÃO obedecido de primeira — a recusa veio depois de fala do agente contra a venda (\"' + String(M9.fr || '') + '\")'); return { ok: 0, motivo: B829_TXENC(M9) }; } } catch (e829) {} }   /* B829 */"],
  # 4) as funções novas
  ["\nasync function agRelogio(env) { f2MesLe(env);",
   NOVO + "async function agRelogio(env) { f2MesLe(env);"],
]

def aplica(src):
  for v, n in T:
    c = src.count(v)
    if c != 1: sys.exit('trecho achado %d vezes: %s' % (c, v[:70]))
    src = src.replace(v, n, 1)
  return src

if __name__ == '__main__':
  s = W.read_text(encoding='utf-8')
  if 'async function b829Ve(' not in s: W.write_text(aplica(s), encoding='utf-8')
  if '--json' in sys.argv: (raiz / 'tools/deploy/publicar/b829.json').write_text(json.dumps(T, ensure_ascii=False, indent=0), encoding='utf-8')
  print('ok', len(T), 'trechos')
