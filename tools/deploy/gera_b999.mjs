// gera a B999: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b999.json · uso: node tools/deploy/gera_b999.mjs
// B999 (Stefany 26/12/2026 15:08): pedido do cliente de cancelar proposta já assinada não é tarefa da Stefany, não tem prazo e não vai para ninguém. Regra dela: B102 (28/11).
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a chave, o que continua sendo dela e o que fica fora da lista
t(`   /* 'se não quiser, cancelar…' ainda não é pedido */
const SENHA962 = `, `   /* 'se não quiser, cancelar…' ainda não é pedido */
/* B999 (26/12/2026 15:08, Stefany: "Que loucura é essa de cancelar proposta assinada?"): a B962 punha no topo da lista dela, com prazo de 7 dias, o pedido do cliente de cancelar proposta já assinada. A regra dela é a de 28/11 (B102): proposta não se cancela; quem quer cancelar depois de aprovado fica com a pré-aprovação, e ela cancela sozinha se ele não aprovar no Meu INSS; quem fala com ele é o agente (B773). Com a B999 esse pedido não é tarefa: não entra na lista dela, não tem prazo e não vai para o agente nem para o engenheiro. Só fica na lista o que já era dela por outra regra (ligar, Procon, golpe, reclamação, conta errada, devolução, banco que já pagou). O resto da B962 segue igual: o automático fica calado para esse cliente e, se o banco cancelar, o agente é chamado para avisar. A tarefa continua guardada: B999 = 0 traz tudo de volta como era. Contador b999_fora */
const b999On = env => String((env && env.B999) || '1') !== '0', DELA999 = /\\bDEVOLV\\w*|\\bESTORN\\w*/, dela999 = x => { const t = sa936(x && x.tx), d = t + ' ' + sa936(x && x.det); return ELA952.test(d) || DELA999.test(d) || CONTA983.test(t); };
/* pedido de cancelamento de proposta assinada, sem nada que seja dela: fora da lista. Vale também onde a prep962 não passa (a lista refeita depois do "ok" dela) */
const fora999 = x => { if (!x || x.p962 || x.p999 === 2 || !canc962(x)) return false; const t = sa936(x.tx); return !SE952.test(t) && !SEMA962.test(t) && !dela999(x); };
const SENHA962 = `);

// 2) de quem é a tarefa: a que tem o banco já pago continua dela
t(`if (x.p962) return 'ela'; if (canc962(x)) return SEMA962.test(t) ? 'ag' : 'ela';`, `if (x.p962 || x.p999 === 2) return 'ela'; if (canc962(x)) return SEMA962.test(t) ? 'ag' : 'ela';`);

// 3) antes de repartir a lista: com a B999 o pedido não vira "cancelar no banco" nem ganha prazo
t(`if (!V.length && SEMA962.test(t)) continue; x.p962 = 1; x.tipo = 'cancelar'; const vivas = `, `if (!V.length && SEMA962.test(t)) continue; const on999 = b999On(env); if (on999 && !pede) continue;   /* B999: a nota mudou e já não pede cancelamento → segue a regra de sempre; a marca do cliente fica */ if (on999) x.p999 = 1; else { x.p962 = 1; x.tipo = 'cancelar'; } const vivas = `);
t(`    x.tx = corta936((pg ? '⚠️ o banco JÁ PAGOU · ' : pz ?`, `    if (x.p999) { if (pg || dela999(x)) x.p999 = 2; if (pg) x.tx = corta936('⚠️ o banco JÁ PAGOU · ' + x.tx, 330); else if (x.p999 === 1) { try { if (await marca952(env, 'b999:' + x.k, ag)) { await cntMais(env, 'b999_fora'); await log(env, 'aviso', String(x.fone).slice(-4) + ' B999: pedido de cancelamento de proposta assinada fica FORA da lista da Stefany (regra dela: não se cancela); automático calado, quem fala é o agente'); } } catch (e) {} } } else x.tx = corta936((pg ? '⚠️ o banco JÁ PAGOU · ' : pz ?`);
t(`if (!J) { try { await cntMais(env, 'b962_canc'); } catch (e) {} await log(env, 'aviso', String(x.fone).slice(-4) + ' B962: cancelamento de proposta assinada pedido pelo cliente → 1º da lista da Stefany' + (pz ? ' (prazo ' + dm936(pz + 3 * 3600000) + ')' : '')); } } } return A.filter(x => !+x.fim); }`, `if (!J) { try { await cntMais(env, 'b962_canc'); } catch (e) {} await log(env, 'aviso', String(x.fone).slice(-4) + (x.p999 ? ' B999: cliente pediu para cancelar proposta assinada → marca gravada: o automático fica calado para ele' : ' B962: cancelamento de proposta assinada pedido pelo cliente → 1º da lista da Stefany' + (pz ? ' (prazo ' + dm936(pz + 3 * 3600000) + ')' : ''))); } } } return A.filter(x => !+x.fim && x.p999 !== 1); }`);

// 4) ao repartir a lista (inclusive a refeita depois do "ok" dela): o pedido fica de fora
t(`for (const x of A) { const c = ch952(x), d = dono952(x); if (x.p962) { Z.ela.push(x); continue; }   /* B962 */`, `for (const x of A) { if (b999On(env) && b962On(env) && fora999(x)) continue;   /* B999 */ const c = ch952(x), d = dono952(x); if (x.p962) { Z.ela.push(x); continue; }   /* B962 */`);

fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b999.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
