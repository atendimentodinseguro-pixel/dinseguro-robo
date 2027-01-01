// B1457: gera tools/deploy/publicar/b1457.json e aplica no nuvem/worker.js
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8');
const a1 = "        if (!temLk) { S.l2 = ag; S.pc = { t: ag, k: 'link', n: 1 };";
const n1 = `        /* B1457 (engenheiro 01/01, falha 6600, final 6937): a B1401 só segura a chamada com retorno combinado. Sem retorno, o agente era chamado dois dias seguidos para 'mandar o MESMO link' de uma proposta que o banco já tinha cancelado, com a nota dele dizendo para não mandar. Agora ele continua sendo chamado (o cliente não fica esquecido), mas o motivo diz que não há link a cobrar e manda seguir o próximo passo da nota; e o cadastro do contato é relido do New Corban (o campo ainda dizia 'esperando assinatura'). B1457 = 0 desliga; contador b1457_motivo */
        let x1457 = ''; if (!temLk && String(env.B1457 || '1') !== '0') { const n57 = notas.filter(m => T(m) > tU && ag - T(m) < 3 * 864e5 && /AGENTE NUVEM/.test(f2TxtMsg(m)) && !/^\\s*☁/.test(f2TxtMsg(m))).sort((a, b) => T(b) - T(a))[0], t57 = n57 ? f2TxtMsg(n57) : '', q57 = (t57.match(/\\bQUA\\d{6,}\\b|\\b\\d{8,}\\b/gi) || []).find(q => notaToque978(t57, q, 'aumento')); if (q57) { x1457 = 'FOLLOW-UP SEM LINK (B1457): a nota do agente das ' + hm2(T(n57)) + ' manda NÃO mandar o link da proposta ' + q57 + '. NÃO cobrar assinatura, não procurar nem mandar esse link. Ninguém falou com o cliente hoje: siga o próximo passo dessa nota (consulta ou resposta que ficou pendente), na conversa em que o atendimento segue. Não mandar nada se já foi atendido, recusou ou adiou. Não fazer proposta nova.'; try { await cntMais(env, 'b1457_motivo'); await cadPoe854(env, r.fone, (PL && PL.cpf) || ''); } catch (e) {} } }
`;
const a2 = "await chamaClaude(env, ag, r.fone, '', String(c._id), 'FOLLOW-UP DO LINK (Stefany 09/12: quem não assinou recebe o toque da manhã)";
const n2 = a2.replace("'FOLLOW-UP DO LINK", "x1457 || 'FOLLOW-UP DO LINK");
const T = [[a1, n1 + a1], [a2, n2]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1457.json', import.meta.url).pathname, JSON.stringify(T, null, 1));
