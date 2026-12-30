# B1337 e B1338 (engenheiro da nuvem 30/12): gera os trechos e aplica no nuvem/worker.js. uso: python3 tools/deploy/gera_b1337.py <pasta de saída>
import json, sys
A = "async function averbVeio716(env, fone, txt) {"
AN = """/* B1337 (engenheiro 30/12, falhas 5943 e 5760, finais 5998 e 9026): foto sem texto mandada depois do link de assinatura (comprovante de pagamento, tela da assinatura) valia como 'desbloqueou' e o robô recebia ordem de averbar. Agora, se a nossa última mensagem sobre um dos dois assuntos foi o link (até 24 h), a foto sozinha não dá ordem em proposta que ainda espera o desbloqueio; com o banco já em AVERBE JÁ a ordem sai como antes, e o agente segue sendo chamado para ver a foto. Erro de leitura = como antes. B1337 = 0 desliga; contador b1337_foto */
async function foto1337(env, f, t) { try { if (String((env && env.B1337) || '1') === '0' || !AV716_IMG.test(t) || AV716_RE.test(t) || /desbloq|liber|averb|meu inss|protocolo/i.test(t)) return false; const c = await nvConv(env, f); if (!c || !/^[0-9a-f]{24}$/i.test(String(c._id || ''))) return false; const T = m => Date.parse(m && m.createdAt) || 0, ag = Date.now(), ms = ((await f2ConvZapPag(env, String(c._id), ag - 864e5, 2)) || []).filter(m => m && !m.isRemoved && !['usuario', 'system', 'comentario'].includes(m.autor) && ag - T(m) < 864e5).sort((a, b) => T(b) - T(a)); for (const m of ms) { const x = f2TxtMsg(m); if (/desbloq/i.test(x)) return false; if (FUPM_RE_LINK.test(x)) return true; } return false; } catch (e) { return false; } }
""" + A
B = "if (await ass1324(env, f, t)) return '';   /* B1324 */"
BN = B + " const im37 = await foto1337(env, f, t);   /* B1337 */"
D = "    if (/C6/i.test(bn) && (/AVERBE\\s*J/i.test(sd) || esp763) && nomeC) {"
DN = "    if (im37 && esp763 && /C6/i.test(bn)) { try { await cntMais(env, 'b1337_foto'); } catch (e) {} continue; }   /* B1337 */\n" + D
E1 = "/* B1325 */ if (['sim', 'outra'].includes(F.f) && desf971("
EN = """/* B1325 */ if (!bm && F.f === 'sim' && String(env.B1338 || '1') !== '0' && (await k1338(env, fone, ms))) { F.f = 'encerrada'; try { await cntMais(env, 'b1338_01k'); } catch (e) {} await log(env, 'zel', fone.slice(-4) + ' FOLLOW-UP DA MANHÃ: não sai, etiqueta 01 K, sem margem não rodar (B1338)'); }   /* B1338 (engenheiro 30/12, falha 5965, final 1271): o último toque da simulação saiu para cliente com a etiqueta 01 K e desfecho dado. O zelador já trata a 01 K como sem margem e não manda o toque; o follow-up da manhã não olhava a etiqueta. A conversa fechada não vem na busca pelo telefone: aí vale o aviso da etiqueta dentro da conversa, sem valor em R$ mandado depois dele. Sem nada disso = como antes. B1338 = 0 desliga; contador b1338_01k */ if (['sim', 'outra'].includes(F.f) && desf971("""
G = "function semm1325(env, ms) {"
GN = "async function k1338(env, fone, ms) { try { if ((await etqs980(env, fone)).includes(ZEL_ET.k)) return true; const L = ms || []; for (let i = L.length - 1; i >= 0; i--) { const m = L[i]; if (!m || m.isRemoved || m.autor === 'usuario' || m.autor === 'comentario') continue; const x = f2TxtMsg(m); if (m.autor === 'system') { if (/etiqueta[^\\n]*\\b01 ?K\\b/i.test(x)) return /adicionou/i.test(x); continue; } if (/R\\$\\s*\\*?\\s*\\d/.test(x)) return false; } return false; } catch (e) { return false; } }   /* B1338: a 01 K está na conversa? */\n" + G
P = [[A, AN], [B, BN], [D, DN], [E1, EN], [G, GN]]
s = open('nuvem/worker.js', encoding='utf8').read()
for v, n in P:
    assert s.count(v) == 1, (s.count(v), v[:60]); s = s.replace(v, n)
open('nuvem/worker.js', 'w', encoding='utf8').write(s)
for nm, L in (('b1337', P[:3]), ('b1338', P[3:])): json.dump(L, open(sys.argv[1] + '/' + nm + '.json', 'w', encoding='utf8'), ensure_ascii=False, indent=1)
