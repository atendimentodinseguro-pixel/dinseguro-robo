// B1506: aplica o trecho no nuvem/worker.js e grava tools/deploy/reserva/b1506/b1506.json
import fs from 'node:fs';
const W = 'nuvem/worker.js'; let s = fs.readFileSync(W, 'utf8');
const V = "const prox1428 = a => String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1428 || '1') !== '0' && /(?:^|\\n)\\s*Pr[óo]ximo\\b[^\\n:]{0,120}:[^\\n]*→\\s*$/i.test(a);";
const T = [[V,
"/* B1506 (engenheiro 02/01, falha 6842, final 7836): 'Próximo: … número que não é nosso → dizer para não responder e escrever STEFANY: PENDENTE com o número' também é condição, não tarefa de agora; a B1428 só via o STEFANY colado na seta, e a sobra 'com o número' foi cobrada do agente. Agora vale também com 'escrever/escreva' entre a seta e o STEFANY, na mesma linha do Próximo. B1506 = 0 desliga */\nconst prox1506 = a => String(((typeof ENV892 === 'undefined' ? null : ENV892) || {}).B1506 || '1') !== '0' && /(?:^|\\n)\\s*Pr[óo]ximo\\b[^\\n:]{0,120}:[^\\n]*→[^\\n→·]{0,120}\\bescrev(?:er|a)\\s*[\"“'*]?\\s*$/i.test(a);\n" + V.replace("!== '0' && /", "!== '0' && (/").replace('.test(a);', '.test(a) || prox1506(a));')]];
for (const [v, n] of T) { if (s.split(v).length !== 2) throw new Error('trecho não é único: ' + v.slice(0, 60)); s = s.replace(v, () => n); }
fs.writeFileSync(W, s); fs.writeFileSync('tools/deploy/reserva/b1506/b1506.json', JSON.stringify(T, null, 1) + '\n');
