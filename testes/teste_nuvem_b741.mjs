// B741: pedido CADASTRO do agente lê objeção/objetivo/situação; campos e ganchos presentes
import fs from 'fs'; const src = fs.readFileSync(new URL('../nuvem/worker.js', import.meta.url), 'utf8');
const i = src.indexOf("(mm = cmd.match(/^CADASTRO"); const a = src.indexOf('const pega741', i); const b = src.indexOf('if (cp741.situacao)', a); const code = src.slice(a, b);
const ler = tx741 => new Function('tx741', code + ' return cp741;')(tx741);
const r1 = ler('objecao=acha a taxa alta ; objetivo=reformar a casa'); const r2 = ler('Objeção: medo de golpe; Objetivo: quitar cartão; situacao=vai pensar até amanhã');
const re = /^CADASTRO\b\s*:?\s*([\s\S]+)$/i; const okRe = re.test('CADASTRO objecao=x') && !re.test('CADASTROS x');
const ganchos = ['ZR_CT_741 = {', "situacao: (sm741 ? 'oferta de troca enviada '", "situacao: 'link enviado ' + dt741()"].every(t => src.includes(t));
console.log(JSON.stringify(r1), JSON.stringify(r2), okRe, ganchos);
if (r1.objecao !== 'acha a taxa alta' || r1.objetivo !== 'reformar a casa' || r2.objecao !== 'medo de golpe' || r2.objetivo !== 'quitar cartão' || r2.situacao !== 'vai pensar até amanhã' || !okRe || !ganchos) process.exit(1);
