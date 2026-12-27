// gera a B1046: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1046.json · uso: node tools/deploy/gera_b1046.mjs
// B1046 (Stefany 27/12/2026 10:49 e 10:56): simulação de empréstimo novo do INSS de R$ 10 mil ou mais, para cliente que veio de anúncio, em qualquer campanha → 1 Compra de R$ 1 para a Meta, como mais um tipo de evento.
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };

// 1) a regra, a chave de desligar, o valor mínimo da simulação e o valor do evento
t(`async function capiNovo(env, P, quando) { try { try { if (quando === 'aceite' && !b834On(env)`, `/* B1046 (Stefany 27/12/2026 10:49: "simulações que são acima de 10 mil… reconhecer compra… o valor de R$1 simbólico… para ensinar mais a plataforma, os mais rentáveis, que chegou pelo menos a mandar dados"; 10:56: "não precisa limitar por campanha não… se chegar uma simulação dessa aí, nesse valor, em qualquer campanha, sendo cliente de INSS, a gente já faz aí o disparo do evento na meta… Fica como mais um tipo de evento… você pode publicar então"): junto com o Lead da simulação de empréstimo novo do INSS, quando o valor da simulação é de R$ 10 mil ou mais (B1046_MIN), sai também 1 Compra de R$ 1 (B1046_VALOR) para a Meta, em qualquer campanha. É um tipo próprio de evento ('simulacao10k', que vai no content_name): não gasta a Compra do aceite, nem a da assinatura, nem a do pago, que continuam iguais. Sai 1 vez por telefone em 30 dias (a marca de sempre do capiEnvia; o clique novo da B831 limpa a marca, como nas outras), leva a etiqueta Meta Compra e conta em capi_simulacao10k. Valem as travas de sempre do envio: veio de anúncio, clique de até 7 dias, mínimo da campanha, Lead junto (B836). Não vale para tabela de aumento, refinanciamento ou portabilidade. Nos registros de 20 a 27/12, quem recebeu simulação de R$ 10 mil ou mais aceitou cerca de 3 vezes mais do que quem recebeu valor menor. B1046 = 0 desliga (volta a sair só o Lead) */
const b1046On = env => String((env && env.B1046) || '1') !== '0', min1046 = env => (+(env && env.B1046_MIN) > 0 ? +env.B1046_MIN : 10000), val1046 = env => (+(env && env.B1046_VALOR) > 0 ? +env.B1046_VALOR : 1);
async function capiNovo(env, P, quando) { try { try { if (quando === 'aceite' && !b834On(env)`);

// 2) na hora do Lead da simulação: a Compra da simulação de R$ 10 mil ou mais
t(`return 'lead (sem valor) → ' + (await capiEnvia(env, P.fone, 'lead', lib, 0)); } catch (e) { return 'erro'; } }`, `const rL1046 = await capiEnvia(env, P.fone, 'lead', lib, 0); let r1046 = ''; if (b1046On(env) && lib >= min1046(env) && !/AUMENT|REFIN|PORT/i.test(String(P.tabela || ''))) { try { r1046 = String((await capiEnvia(env, P.fone, 'simulacao10k', lib, val1046(env), { rot: 'B1046 simulação de R$ 10 mil ou mais' })) || 'sem envio'); } catch (e46) { r1046 = 'erro'; } }   /* B1046 */ return 'lead (sem valor) → ' + rL1046 + (r1046 ? ' · compra da simulação de R$ 10 mil ou mais (B1046) → ' + r1046 : ''); } catch (e) { return 'erro'; } }`);

// 3) a etiqueta do evento novo é a Meta Compra
t(`const idE = { lead: META_ETQ_LEAD, compra: META_ETQ_COMPRA, assinatura: META_ETQ_ASS, pago: META_ETQ_PAGO }[tipo] || META_ETQ_LEAD;`, `const idE = { lead: META_ETQ_LEAD, compra: META_ETQ_COMPRA, assinatura: META_ETQ_ASS, pago: META_ETQ_PAGO, simulacao10k: META_ETQ_COMPRA }[tipo] || META_ETQ_LEAD;   /* B1046: a Compra da simulação de R$ 10 mil ou mais leva a etiqueta Meta Compra */`);

// 4) clique novo no anúncio (B831): a marca do evento novo também é limpa, como as outras
t(`for (const tp of ['lead', 'compra', 'assinatura', 'pago']) { const k = 'capi_' + tp + '_' + f;`, `for (const tp of ['lead', 'compra', 'assinatura', 'pago', 'simulacao10k']) { const k = 'capi_' + tp + '_' + f;`);

fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1046.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
