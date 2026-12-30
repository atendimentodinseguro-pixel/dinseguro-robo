# B1327 (chat principal 30/12, caso da Elva: a CNH de 18/12 escolhida pelo agente e a nuvem respondeu "não achei foto nem PDF"). uso: python3 tools/deploy/gera_b1327.py [--ensaio <arquivo>]
import json, os, sys
R = os.environ.get('RAIZ') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..'); W = os.path.join(R, 'nuvem/worker.js'); s = open(W, encoding='utf8').read()
L = [
 ["const docEscT816 = (E, ag) => { const ts = E.map(x => parseInt(x.slice(0, 8), 16) * 1000).filter(t => t > ag - 240 * 3600000 && t < ag + 3600000)",
  "/* B1327 (30/12, portabilidade assinada e parada em 'Documentos não encontrados'): o cliente já tinha mandado o documento 12 dias antes, noutra conversa; o agente escolheu os arquivos pelo id e a nuvem respondeu 'não achei foto nem PDF nas últimas 12 h', porque arquivo escolhido com mais de 10 dias era ignorado, e nas conversas anteriores ela lia só 8 páginas e começava pelas mais antigas. Agora arquivo ESCOLHIDO vale por 60 dias (DOC_ESC_D), a busca vai primeiro na conversa em que ele foi mandado e lê até achar. O automático (sem escolha) continua nos 10 dias. B1327 = 0 volta ao de antes */ const b1327On = env => String((env && env.B1327) || '1') !== '0', dias1327 = env => b1327On(env) ? Math.max(10, Math.min(120, +env.DOC_ESC_D || 60)) : 10; const ord1327 = (env, C, E) => { if (!b1327On(env) || !E.length) return C; const q = x => parseInt(String(x).slice(0, 8), 16) || 0; return [...new Set(E.map(e => C.filter(c => q(c) <= q(e)).sort((a, b) => q(b) - q(a))[0]).filter(Boolean).concat(C))]; };\nconst docEscT816 = (E, ag, env) => { const ts = E.map(x => parseInt(x.slice(0, 8), 16) * 1000).filter(t => t > ag - dias1327(env) * 24 * 3600000 && t < ag + 3600000)"],
 ["docEscT816(E816, ag)", "docEscT816(E816, ag, env)"],
 [".filter(id => /^[0-9a-f]{24}$/.test(id) && id !== conv).slice(0, 3); for (const c9 of C)", ".filter(id => /^[0-9a-f]{24}$/.test(id) && id !== conv); for (const c9 of ord1327(env, C, E816).slice(0, 3))"],
 ["tE816 ? tE816 - 3600000 : ag - 10 * 864e5, E816.length ? 8 : 3, E816)", "tE816 ? tE816 - 3600000 : ag - 10 * 864e5, E816.length ? (b1327On(env) ? Math.max(1, Math.min(40, +env.DOC_PAG_ESC || 25)) : 8) : 3, E816)"],
 ["if (ag - t > 10 * 864e5) continue; const mm = m.mensagem || {}; const url = zrArqUrl(m, env);", "if (ag - t > (E816.includes(String(m._id || m.id || '')) ? dias1327(env) : 10) * 864e5) continue; const mm = m.mensagem || {}; const url = zrArqUrl(m, env);"],
]
for v, n in L:
  assert s.count(v) == 1, (s.count(v), v[:90]); s = s.replace(v, n)
if '--ensaio' in sys.argv: open(sys.argv[sys.argv.index('--ensaio') + 1], 'w', encoding='utf8').write(s); print('ensaio ok'); sys.exit()
json.dump(L, open(os.path.join(R, 'tools/deploy/publicar/b1327.json'), 'w', encoding='utf8'), ensure_ascii=False, indent=1); open(W, 'w', encoding='utf8').write(s); print('gerado')
