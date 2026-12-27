// gera a B1084 e a B1085: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1084.json e b1085.json · uso: node tools/deploy/gera_b1084.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); let H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
const salva = n => { fs.writeFileSync(new URL('./publicar/' + n + '.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(n + ': ' + H.length + ' trechos'); H = []; };
t("&& (String(env.B1004 || '1') === '0' || !/[a-zà-ú]{3}/i.test(z.m) ||", "&& !ver1084(env, z.m) && (String(env.B1004 || '1') === '0' || !/[a-zà-ú]{3}/i.test(z.m) ||");
t("async function ret959Le(env, fone, conv, ms, ag) {", String.raw`/* B1084 (engenheiro 27/12, caso de saúde, final 9344): com um LIGAR da Stefany na mesma nota, 'RETORNO COMBINADO: 27/12 às 16:40 — ver se a cliente ligou no 192' era lido como a ligação da Stefany e se perdia calado. Retorno que começa com ver/conferir/saber/perguntar é conferência do próprio agente: vale. B1084 = 0 desliga */
const ver1084 = (env, m) => String((env && env.B1084) || '1') !== '0' && String((env && env.B1004) || '1') !== '0' && /^[\s.;:·—–()-]*(?:ver|conferir|saber|perguntar)\s+[a-zà-ú]/i.test(String(m || ''));
async function ret959Le(env, fone, conv, ms, ag) {`);
salva('b1084');
t("if (!q9 && String(env.RFF_SEMENVIO || '1') !== '0' &&", String.raw`if (!q9 && !R.fase && String(env.B1085 || '1') !== '0' && NT9.some(x => x.t > (+R.cria || 0) && /AGENTE NUVEM/.test(x.tx) && /n[ãa]o est[áa] aprovad|n[ãa]o falar em [^\n.]{0,40}desbloqueio|\bsegue[m]? em \W{0,2}an[áa]lise/i.test(x.tx))) q9 = 'o agente conferiu: o banco ainda não aprovou, não é hora de desbloqueio/anuência';   /* B1085 (engenheiro 27/12, falhas 4745 e 4746, finais 6069 e 4242): régua ligada sem fase pelo ASSINOU, com o banco ainda analisando e o agente acompanhando, virava falha em 3 h. Só muda o registro. B1085 = 0 desliga */ if (!q9 && String(env.RFF_SEMENVIO || '1') !== '0' &&`);
salva('b1085');
fs.writeFileSync(W, s);
