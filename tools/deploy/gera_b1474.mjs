// B1474: gera tools/deploy/publicar/b1474.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "const notaT979 = (env, ms, ag) => {";
const n1 = String.raw`/* B1474 (engenheiro 01/01, falha 6647, final 1239): com o aumento assinado, o cliente perguntou 'Qual data libera', a nuvem respondeu a previsão 6 s depois e, mesmo assim, a REDE 2 chamou o agente ('escreveu de novo e está sem retorno'), porque mensagem automática não conta como resposta (mesma família da B1450). Agora, se ele só fez uma pergunta curta de data e a resposta do aumento (AUM_TX.quando) saiu depois dela, já foi respondido. Qualquer outra fala, áudio ou arquivo junto chama como sempre. B1474 = 0 desliga */
const QD1474 = /^\W*(?:(?:oi|ol[áa]|bom dia|boa tarde|boa noite|e)\W+)*(?:(?:mas|ent[ãa]o)\s+)?(?:quando|(?:em|para|pra|at[ée])?\s*(?:qual|que)\s+(?:[ée]\s+)?(?:a\s+|o\s+)?(?:data|dia|m[êe]s)|quanto tempo|j[áa] caiu|vai cair quando)(?![\wà-ú])[^?\n]{0,50}\?*\W*$/i, QF1474 = /link|assin|cancel|juros|parcela|troca|portab|cart[ãa]o|desbloq|foto|documento|n[ãa]o\s+(?:consig|quer|abr)|outr|descont/i;
const resp1474 = (env, ms, tN, tC) => { try { if (String((env && env.B1474) || '1') === '0') return false; const T = m => Date.parse(m && m.createdAt) || 0, x = m => f2TxtMsg(m).trim(), q = m => QD1474.test(x(m)) && !QF1474.test(x(m)); const L = (ms || []).filter(m => m && !m.isRemoved), u = L.filter(m => m.autor === 'usuario' && T(m) > tN); if (!u.some(q) || !u.every(m => String((m.mensagem || {}).type || 'text').toLowerCase() === 'text' && (q(m) || AG_ACK.test(x(m))))) return false; return L.some(m => m.autor === 'bot' && T(m) > tC && f2TxtMsg(m).includes(MARCA) && /pr[ée]-proposta do aumento est[áa] registrada[\s\S]*O valor [ée] liberado assim que o INSS atualizar/i.test(f2TxtMsg(m))); } catch (e) { return false; } };
` + a1;
const a2 = "&& !resp1450(env, ms7, tN7, tC7) &&", n2 = a2 + " !resp1474(env, ms7, tN7, tC7) &&";
const T = [[a1, n1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único (' + (s.split(v).length - 1) + '): ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1474.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
