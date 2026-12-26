// gera a B1006: aplica os trechos em nuvem/worker.js e salva tools/deploy/publicar/b1006.json · uso: node tools/deploy/gera_b1006.mjs
import fs from 'node:fs';
const W = new URL('../../nuvem/worker.js', import.meta.url).pathname; let s = fs.readFileSync(W, 'utf8'); const H = [];
const t = (v, n) => { const k = s.split(v).length - 1; if (k !== 1) throw new Error('trecho aparece ' + k + ' vez(es): ' + v.slice(0, 80)); s = s.replace(v, () => n); H.push([v, n]); };
t("function acAprovado(p, det) {", `/* B1006 (engenheiro 26/12, falha 4511, final 9035): a FACTA escreve '145 - AJUSTE DE MARGEM - Cliente com 60 anos ou mais - aprovado.'; esse 'aprovado' é da conferência de idade, a proposta segue em ajuste de margem (no aumento, a espera do salário novo), e a nuvem mandava o agente dar o aviso de APROVADO (regra de 06/12 18:40: aprovado só com status de aprovado no banco). Só essa frase, só no AJUSTE DE MARGEM, deixa de contar; o resto do texto decide como antes. B1006 = 0 desliga */
const idade1006 = tx => { const s = String(tx || ''); return String((((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1006) || '1') === '0' ? s : s.replace(/(AJUSTE\\s+DE\\s+MARGEM[^|·]{0,20}?)Cliente\\s+com\\s+60\\s+anos\\s+ou\\s+mais\\s*-\\s*aprovad[oa]/gi, '$1'); };
function acAprovado(p, det) {`);
t("const st = String(br.bank_status_description || '') + ' ' + String(br.bank_status || ''); return AC_APROV.test(st)", "const st = idade1006(br.bank_status_description) + ' ' + String(br.bank_status || ''); return AC_APROV.test(st)");
t("(AC_APROV.test(u) && !AC_NAO_APROV.test(u.replace(", "(AC_APROV.test(idade1006(u)) && !AC_NAO_APROV.test(u.replace(");
t("const evoFase = tx => { const s = String(tx || '');", "const evoFase = tx => { const s = typeof idade1006 === 'function' ? idade1006(tx) : String(tx || '');");
fs.writeFileSync(W, s); fs.writeFileSync(new URL('./publicar/b1006.json', import.meta.url).pathname, JSON.stringify(H, null, 1)); console.log(H.length + ' trechos');
