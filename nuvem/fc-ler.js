// Dinseguro — nuvem: leitura da consulta do FullConsig SEM tela (sem DOMParser).
// Porta fiel de fcLer1254 / fcFicha1254 do robô do Chrome (dinseguro-core.js) + leitura da conta do cadastro.
// Funções puras: recebem o HTML que o FullConsig devolve em j.consulta. Testadas contra o robô (ver nuvem/TESTES.md).
const ENT = { nbsp: '\u00a0', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", ccedil: 'ç', Ccedil: 'Ç', atilde: 'ã', Atilde: 'Ã', otilde: 'õ', Otilde: 'Õ', aacute: 'á', Aacute: 'Á', eacute: 'é', Eacute: 'É', iacute: 'í', Iacute: 'Í', oacute: 'ó', Oacute: 'Ó', uacute: 'ú', Uacute: 'Ú', acirc: 'â', Acirc: 'Â', ecirc: 'ê', Ecirc: 'Ê', ocirc: 'ô', Ocirc: 'Ô', agrave: 'à', Agrave: 'À', uuml: 'ü', Uuml: 'Ü', ordm: 'º', ordf: 'ª', middot: '·', deg: '°' };
function fcEntidades(s) { return String(s || '').replace(/&(#x[0-9a-f]+|#\d+|[a-z]+\d?);/gi, (m, e) => { if (e[0] === '#') { const n = /^#x/i.test(e) ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10); return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m; } return Object.prototype.hasOwnProperty.call(ENT, e) ? ENT[e] : m; }); }
// igual ao textContent do robô: tira <script>/<style> inteiros, comentários e as marcas (sem pôr espaço no lugar), troca entidades e junta os espaços
function fcTexto(html) { return fcEntidades(String(html || '').replace(/<!--[\s\S]*?-->/g, '').replace(/<(script|style)\b[\s\S]*?<\/\1\s*>/gi, '').replace(/<[^>]*>/g, '')).replace(/\s+/g, ' '); }
function fcNum(v) { return v ? parseFloat(String(v).replace(/\./g, '').replace(',', '.')) : null; }
function fcNbs(html) { const out = []; const re = /onclick\s*=\s*(["'])(?:(?!\1)[\s\S])*?consultar_nb\(\s*(?:'|&#0?39;|&apos;|&quot;|")?(\d+)/gi; let m; while ((m = re.exec(String(html || '')))) if (!out.includes(m[2])) out.push(m[2]); return out; }
function fcLer(html) { const tx = fcTexto(html); const g = re => ((tx.match(re) || [])[1] || '').trim();
  const o = { nome: g(/ Nome ([A-ZÀ-Ú][A-ZÀ-Ú' ]{4,70}?) Nome da M[ãa]e /), mae: g(/Nome da M[ãa]e ([A-ZÀ-Ú][A-ZÀ-Ú' ]{4,70}?) Nascimento /), nascimento: g(/Nascimento (\d{2}\/\d{2}\/\d{4})/), idade: +g(/Nascimento \d{2}\/\d{2}\/\d{4} · (\d{1,3}) Anos/) || null,
    beneficio: g(/Situação (\d{8,11}) \d{1,2} - /), especie: g(/Situação \d{8,11} (\d{1,2}) - /).padStart(2, '0'), especieNome: g(/Situação \d{8,11} \d{1,2} - ([A-ZÀ-Ú ]{4,70}?) (?:Não|Sim)/),
    situacao: (g(/Situação \d{8,11} \d{1,2} - [A-ZÀ-Ú ]{4,70}? (?:Não|Sim) (?:Não|Sim) (?:Não|Sim) ([A-Z]+)/) || g(/\b(ATIVO|SUSPENSO|CESSADO)\b/)).toUpperCase(),
    representante: g(/Situação \d{8,11} \d{1,2} - [A-ZÀ-Ú ]{4,70}? (Não|Sim)/), bloqueado: g(/Situação \d{8,11} \d{1,2} - [A-ZÀ-Ú ]{4,70}? (?:Não|Sim) (Não|Sim)/), pensaoAlim: g(/Situação \d{8,11} \d{1,2} - [A-ZÀ-Ú ]{4,70}? (?:Não|Sim) (?:Não|Sim) (Não|Sim)/),
    ddb: g(/DDB .{0,90}?(\d{2}\/\d{2}\/\d{4}) Valor Benef/) || g(/(\d{2}\/\d{2}\/\d{4}) Valor Benef[íi]cio/), valorBeneficio: fcNum(g(/Valor Benef[íi]cio R\$ ?([\d.,]+)/)), base: fcNum(g(/Valor Base de C[áa]lculo R\$ ?([\d.,]+)/)),
    margem: fcNum(g(/Margem Dispon[íi]vel R\$ ?(-?[\d.,]+)/)), margemComprometida: fcNum(g(/Margem Comprometida R\$ ?([\d.,]+)/)), contratos: [] };
  const re = /(\d{1,3}) - ([A-Z .]+?) ([\d\/-]{5,24}(?: \d)?) (\d{2}\/\d{2}\/\d{4}) (\d{2}\/\d{4}) (\d{2}\/\d{4}) R\$ ([\d.,]+) ([\d,]+)% R\$ ([\d.,]+) (\d+)\/(\d+) - (\d+) Restantes R\$ ([\d.,]+)/g; let m; const visto = {};
  while ((m = re.exec(tx))) { if (visto[m[3]]) continue; visto[m[3]] = 1; o.contratos.push({ banco: m[1].padStart(3, '0'), bancoNome: m[2].trim(), contrato: m[3], inicio: m[5], fim: m[6], taxa: fcNum(m[8]), parcela: fcNum(m[9]), pagas: +m[10], total: +m[11], restantes: +m[12], quitacao: fcNum(m[13]) }); }
  return o; }
// campos do formulário de cadastro que vem junto na consulta (os nomes vêm com um sufixo: banco_origem_pagamento_ab12…)
function fcCampos(html) { const o = {}; const h = String(html || ''); const attr = (tag, n) => { const m = tag.match(new RegExp('\\b' + n + '\\s*=\\s*(?:"([^"]*)"|\'([^\']*)\'|([^\\s>]+))', 'i')); return m ? fcEntidades(m[1] != null ? m[1] : m[2] != null ? m[2] : m[3]) : null; };
  const BASE = /^(cpf|nome|data_nascimento|genero|tel\d|nome_mae|rg|banco_origem_pagamento|agencia|numero_conta|tipo_conta|endereco|numero|bairro|cidade|uf|cep|email|numero_beneficio|especie|valor_beneficio|meio_pagamento)(?:_[0-9a-z]+)?$/i;
  const poe = (nm, v) => { const b = (String(nm || '').match(BASE) || [])[1]; if (b && v != null && String(v).trim() !== '' && o[b.toLowerCase()] == null) o[b.toLowerCase()] = String(v).trim(); };
  let m; const reI = /<input\b[^>]*>/gi; while ((m = reI.exec(h))) { const t = m[0]; const tp = (attr(t, 'type') || 'text').toLowerCase(); if ((tp === 'radio' || tp === 'checkbox') && !/\bchecked\b/i.test(t)) continue; poe(attr(t, 'name') || attr(t, 'id'), attr(t, 'value')); }
  const reS = /<select\b([^>]*)>([\s\S]*?)<\/select>/gi; while ((m = reS.exec(h))) { const nm = attr('<x ' + m[1] + '>', 'name') || attr('<x ' + m[1] + '>', 'id'); const op = m[2].match(/<option\b[^>]*\bselected\b[^>]*>([\s\S]*?)(?:<\/option>|<option|$)/i); if (op) { const v = attr(op[0], 'value'); poe(nm, (v != null && v !== '') ? v : fcTexto(op[1]).trim()); } }
  return o; }
// conta corrente completa (banco + agência + número)? — decisão da Stefany 01/12 22:36
function fcConta(c) { c = c || {}; const banco = String(c.banco_origem_pagamento || ''); const cod = (banco.match(/^\s*0*(\d{1,4})\b/) || [])[1] || ''; const ag = String(c.agencia || '').replace(/\D/g, ''); const ct = String(c.numero_conta || '').replace(/[^\dxX]/g, ''); const tipo = String(c.tipo_conta || ''); const meio = String(c.meio_pagamento || '');
  const corrente = /corrente/i.test(tipo + ' ' + meio) && !/poupan/i.test(tipo); return { banco: cod ? cod.padStart(3, '0') : '', bancoTexto: banco, agencia: ag, conta: ct, tipo, meio, completa: !!(cod && +cod !== 999 && ag && ct && ct.length >= 3), corrente }; }
// escolha do benefício igual ao fcFicha1254: entre os ATIVOS (ou todos, se nenhum ativo), o de maior margem
function fcEscolhe(todos) { const ativos = todos.filter(b => !b.situacao || b.situacao === 'ATIVO'); const melhor = (ativos.length ? ativos : todos).slice().sort((a, b) => (b.margem || 0) - (a.margem || 0))[0]; return melhor ? Object.assign({ beneficios: todos.length, outros: todos.filter(x => x !== melhor).map(x => ({ beneficio: x.beneficio, especie: x.especie, situacao: x.situacao, margem: x.margem })) }, melhor) : { erro: 'sem benefício legível' }; }
// consulta completa: post(corpo) → objeto JSON do FullConsig (ou null). Mesmo roteiro do robô: 1º pelo CPF; se vier lista, 1 pedido por benefício (até 4).
async function fcFicha(cpf, post) { const c = String(cpf || '').replace(/\D/g, '').padStart(11, '0'); if (c.length !== 11) return { erro: 'cpf inválido' }; const fm = c.slice(0, 3) + '.' + c.slice(3, 6) + '.' + c.slice(6, 9) + '-' + c.slice(9);
  const j = await post({ consulta: 'inss', id_data_campanha: '', valor: fm, valorTelefone: '', telefone: 'false' }); if (!j) return { erro: 'FullConsig não respondeu (deslogado?)' }; if (!j.consulta) return { erro: String(j.title || 'não encontrado') };
  const nbs = fcNbs(j.consulta); const um = html => { const f = fcLer(html); f.cadastro = fcCampos(html); f.conta = fcConta(f.cadastro); return f; };
  if (!nbs.length) return Object.assign({ beneficios: 1 }, um(j.consulta));
  const todos = []; for (const nb of nbs.slice(0, 4)) { const j2 = await post({ valor: nb, nb: 'true', id_data_campanha: '' }); if (j2 && j2.consulta) todos.push(um(j2.consulta)); }
  return fcEscolhe(todos); }
const FC = { fcEntidades, fcTexto, fcNum, fcNbs, fcLer, fcCampos, fcConta, fcEscolhe, fcFicha };
if (typeof module !== 'undefined') module.exports = FC;
if (typeof globalThis !== 'undefined') globalThis.__FC = FC;
