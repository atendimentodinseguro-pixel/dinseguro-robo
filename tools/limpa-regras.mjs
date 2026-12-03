/* Gera a pasta regras/ (cópia sem dados de clientes) a partir dos REGRAS-POR-SITUACAO-*.md do projeto.
   Uso: node tools/limpa-regras.mjs <pasta com os arquivos originais> regras
   Troca telefones, CPFs e números de proposta de clientes por marcações; não cria nem apaga linha. Mantém os números de teste, o do atendimento e CNPJ de banco. */
import fs from 'node:fs'; import path from 'node:path';
const [,, dir, out] = process.argv; fs.mkdirSync(out, { recursive: true });
const TESTE = ['5531989446187', '5531971395811', '5531997640836', '553140424123', '31989446187', '31971395811', '31997640836', '3140424123'];
const ok = d => TESTE.some(t => t === d || t.endsWith(d) || d.endsWith(t));
const FICA = new Set(['Zap', 'Responder', 'Botmaker', 'Atendimento', 'WhatsApp', 'Stefany', 'Rômulo', 'Romulo', 'Monara', 'Souza', 'C6', 'FACTA', 'Facta', 'Daycoval', 'Quali', 'Qualibank', 'Happy', 'New', 'Corban', 'Multicorban', 'FullConsig', 'PENDENTE', 'Pendente', 'Cliente', 'Web', 'Business', 'Quero', 'Mais', 'Presença', 'INSS', 'Chrome', 'Claude', 'Nuvem', 'NUVEM', 'Robô', 'ROBÔ', 'Agente', 'AGENTE', 'Teste', 'TESTE', 'Número', 'Telefone', 'Fone', 'Caso', 'CPF']);
const tot = { foneNome: 0, fone: 0, n11: 0, cpf: 0, foneFmt: 0, n8: 0, caso: 0 }; let linhasDif = 0, linhas = 0; const sobra = [];
for (const f of fs.readdirSync(dir).filter(f => /^REGRAS-POR-SITUACAO-.*\.md$/.test(f)).sort()) {
  const a = fs.readFileSync(path.join(dir, f), 'utf8'); let s = a;
  /* 1. nome colado antes do telefone + telefone */
  s = s.replace(/((?:[A-ZÀ-Ú][\wÀ-ú.'’-]*[ \t]+){0,5})(?<![A-Za-z0-9])(\d{12,13})(?![A-Za-z0-9])/g, (m, nomes, d) => { if (ok(d)) return m; const ws = nomes.split(/[ \t]+/).filter(Boolean); let k = ws.length; while (k > 0 && !FICA.has(ws[k - 1].replace(/[.,]$/, ''))) k--; const fica = ws.slice(0, k).join(' '); if (k < ws.length) tot.foneNome++; tot.fone++; return (fica ? fica + ' ' : '') + (k < ws.length ? 'cliente ' : '') + '[telefone removido]'; });
  /* 2. CPF e telefone formatados (CNPJ fica) */
  s = s.replace(/(?<![\d.\/])\d{3}\.\d{3}\.\d{3}-\d{2}(?!\d)/g, () => { tot.cpf++; return '[CPF removido]'; });
  s = s.replace(/\(?(?<![\d.,\/-])\b(\d{2})\)?[ ]?(9?\d{4})-(\d{4})\b/g, (m, a1, b, c) => { if (ok(a1 + b + c)) return m; tot.foneFmt++; return '[telefone removido]'; });
  s = s.replace(/(?<![A-Za-z0-9])\d{8,10}(?:\/\d{8,10})+(?![A-Za-z0-9])/g, () => { tot.n8++; return '[número removido]'; });
  /* 3. números de 11 dígitos (CPF ou telefone sem 55) e de 8 a 10 (proposta, benefício) */
  s = s.replace(/(?<![A-Za-z0-9])\d{11}(?![A-Za-z0-9])/g, d => { if (ok(d)) return d; tot.n11++; return '[número removido]'; });
  s = s.replace(/(?<![A-Za-z0-9.,\/-])\d{8,10}(?![A-Za-z0-9]|[.,\/-]\d)/g, d => { if (ok(d)) return d; tot.n8++; return '[número removido]'; });
  /* 4. "caso Nome Sobrenome" → só o primeiro nome */
  s = s.replace(/(casos? )([A-ZÀ-Ú][a-zà-ú]+)((?: (?:d[aeo]s? )?[A-ZÀ-Ú][a-zà-ú]+)+)/g, (m, c, n, r) => { if (r.trim().split(' ').every(w => FICA.has(w))) return m; tot.caso++; return c + n; });
  const la = a.split('\n'), ls = s.split('\n'); if (la.length !== ls.length) throw new Error('linhas mudaram em ' + f); linhas += la.length; for (let i = 0; i < la.length; i++) if (la[i] !== ls[i]) linhasDif++;
  for (const m of s.matchAll(/(?<![A-Za-z0-9])\d{11,}(?![A-Za-z0-9])/g)) if (!ok(m[0])) sobra.push(f);
  fs.writeFileSync(path.join(out, f), s);
}
console.log(JSON.stringify(tot), 'linhas', linhas, 'alteradas', linhasDif, 'números longos que sobraram (fora os de teste):', sobra.length);
