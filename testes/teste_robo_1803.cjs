/* 18.03: IN100 do Quali com tudo zerado e sem o tipo de bloqueio é lida de novo antes de valer. Roda o trecho REAL. Dados falsos. */
const fs = require('fs'); const s = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8'); let bad = 0, bons = 0; const T = (n, c, x) => { if (c) bons++; else { bad++; console.log('ERRO ' + n, JSON.stringify(x)); } };
const a = s.indexOf('/* 1803-INI */'), b = s.indexOf('/* 1803-FIM */'), l = s.indexOf('const lerDet = det'); if (a < 0 || b < 0 || l < 0) throw new Error('trecho não achado');
const brl = t => { const m = String(t || '').match(/R\$\s*([\d.]+,\d{2})/); return m ? m[1] : ''; };
const { lerDet, le1803, zero1803 } = new Function('brl', s.slice(l, b) + '; return { lerDet, le1803, zero1803 };')(brl);
const tela = (sd, us, at, bl) => `Dados Pessoais\nStatus\nSucesso 28/12/2026 09:48\nSaldo Total Disponível\nR$ ${sd}\nSaldo Total Utilizado\nR$ ${us}\nQuantidade Empréstimos Ativos\n${at}\nTipo de bloqueio\n${bl}\nPensão alimentícia\nNão`;
const Z = tela('0,00', '0,00', '0', ''), C = tela('312,40', '1.000,00', '4', 'Não bloqueado');
(async () => { const vai = async (seq, off) => { let n = 0; const r = await le1803(lerDet, () => seq[Math.min(n, seq.length - 1)], async () => { n++; }, off); return { r, n }; };
  let x = await vai([C]); T('tela pronta: lê na hora', x.n === 0 && x.r.saldo === '312,40' && x.r.bloqueio === 'Não bloqueado', x);
  x = await vai([Z, Z, Z, C]); T('zerada e depois carrega: vale a carregada', x.n === 3 && x.r.st === 'sucesso' && x.r.ativos === '4', x);
  x = await vai([Z]); T('sempre zerada: erro com motivo, sem saldo', x.r.st === 'erro' && x.n === 25 && !x.r.saldo && /zerado/.test(x.r.msg), x);
  x = await vai([tela('0,00', '1.518,00', '6', 'Não bloqueado')]); T('sem saldo de verdade: vale', x.n === 0 && x.r.st === 'sucesso' && x.r.saldo === '0,00', x);
  x = await vai([tela('0,00', '0,00', '0', 'Bloqueado pelo beneficiário')]); T('zerada com o bloqueio escrito: vale', x.n === 0 && x.r.st === 'sucesso', x);
  x = await vai([Z], 1); T('desligada: como era', x.n === 0 && x.r.st === 'sucesso', x);
  T('erro não é zero', !zero1803({ st: 'erro' }) && !zero1803(null)); T('os 2 caminhos usam a leitura nova', s.split('await le1803(lerDet, tela1803, esp, off1803)').length === 3); T('versão', /const VERSAO(_18_03)? = '18\.03';/.test(s) && s.includes("const VERSAO_18_02 = '18.02';"));
  console.log('18.03: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0); })();
