# gera o robô 18.08 a partir do 18.07: python3 robo_1808.py <entrada 18.07> <saida>
import sys
ent, sai = sys.argv[1], sys.argv[2]
with open(ent, encoding='utf-8') as f: s = f.read()
def troca(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:140])
    s = s.replace(a, b)
troca("  const VERSAO = '18.07';", "  const VERSAO = '18.08';  /* 18.08 (chat principal 29/12, falha 5043, partes A e B; vistos em 28/12 10:11 a 12:17 e 29/12 09:34 a 10:06): A ESTEIRA DO C6 NÃO PARA MAIS DE SER LIDA DURANTE O AVERBE JÁ. Com um cliente na vigia do AVERBE JÁ (até 180 conferências, 1 por minuto) a releitura da esteira ficava suspensa: a nuvem não via saldo que voltou, assinatura, documento nem cancelamento, e a Stefany recebia 'esteira sem leitura'. Agora, a cada 10 min, a vigia espera a esteira inteira ser relida (perto de 3 min) e continua. E duas ordens com o mesmo nome não se atropelam mais: uma de cada vez. GM v1808_off = 1 desliga; GM le1808_min = de quantos em quantos minutos */\n  const VERSAO_18_07 = '18.07';")
# 1. a decisão (sem tela)
troca("    const T0_1233 = Date.now();\n", """    /* 1808-INI */ const decide1808 = o => { try { const n = { p: 0, ch: null }; if (o.off || !(o.ativos > 0) || !o.naTela) return n; const min = o.min >= 5 && o.min <= 60 ? o.min : 10;
      if (!o.ch || !(+o.ch.t > 0)) return o.st || o.ag - Math.max(+o.ref || 0, +o.ult || 0) <= min * 60000 ? n : { p: 1, ch: { t: o.ag }, novo: 1 };   /* passou a hora e nenhuma conferência está aberta: a vigia espera e a releitura de sempre roda */
      if (o.st) return n; const fim = +o.ref >= +o.ch.t && +String(o.lido || '').split('|')[0] === +o.ref && String(o.pg || '0') === '0' && !o.pg1; if (fim) return { p: 0, ch: null, fim: 1 };   /* leu até a última página */
      return o.ag - o.ch.t > 6 * 60000 ? { p: 0, ch: null, desistiu: 1 } : { p: 1, ch: o.ch }; } catch (e) { return { p: 0, ch: null }; } }; /* 1808-FIM */
    const pausa1808 = (n, st) => { try { const g = k => sessionStorage.getItem(k); let ch = null; try { ch = JSON.parse(g('dins_c6_le08') || 'null'); } catch (e) {} const ag = Date.now(), d = decide1808({ off: +GM_getValue('v1808_off', 0), ativos: n, st, naTela: /AprovacaoConsulta/i.test(location.pathname), ref: Math.max(T0_1233, +g('dins_c6_ref') || 0), lido: g('dins_c6_lido'), pg: g('dins_c6_pg'), pg1: g('dins_c6_pg1'), ch, ult: +g('dins_c6_le08u') || 0, ag, min: +GM_getValue('le1808_min', 0) || 10 });
      if (d.p && Math.max(T0_1233, +g('dins_c6_ref') || 0) < +d.ch.t) { const v = document.querySelector('#ctl00_Cph_AprCons_grdConsulta'); if (v) v.setAttribute('data-velha08', '1'); }   /* a grade que está na tela é a da busca por nome: só vale a que vier depois do Pesquisar */
      if (d.ch) sessionStorage.setItem('dins_c6_le08', JSON.stringify(d.ch)); else if (ch) { sessionStorage.removeItem('dins_c6_le08'); sessionStorage.setItem('dins_c6_le08u', String(ag)); } if (d.desistiu) { try { diario('C6', '⚠ 18.08: a esteira não terminou de ser relida em 6 min; a vigia do AVERBE JÁ continua e tento de novo depois'); } catch (e) {} } return !!d.p; } catch (e) { return false; } };
    const T0_1233 = Date.now();
""")
# 2. no relógio da aba: durante a releitura, é como se não houvesse ninguém na vigia
troca("const a = A(); const ativos = Object.keys(a).filter(k => a[k].ativo); let st = ST();\n        if (st && Date.now() - st.t > 3 * 60000) { setST(null); st = null; }", "const a = A(); let ativos = Object.keys(a).filter(k => a[k].ativo); let st = ST();\n        if (st && Date.now() - st.t > 3 * 60000) { setST(null); st = null; } if (pausa1808(ativos.length, st)) ativos = [];   /* 18.08 */")
troca("if (naT33) { const g33 = document.querySelector('#ctl00_Cph_AprCons_grdConsulta');", "if (naT33) { const g33 = document.querySelector('#ctl00_Cph_AprCons_grdConsulta:not([data-velha08])');")
# 3. duas ordens com o mesmo nome: uma de cada vez, e a que terminou não volta
troca("let m52 = 0; for (const it of L.slice(0, 20)) { const k52 = String((it && it.nome) || '').trim().toUpperCase(); if (!k52 || String(it.banco || '') !== 'C6' || (A52[k52] && A52[k52].ord === it.id)) continue; A52[k52] = {", "let m52 = 0; const off08 = +GM_getValue('v1808_off', 0), ids08 = L.map(x => String((x && x.id) || '')); for (const it of L.slice(0, 20)) { const k52 = String((it && it.nome) || '').trim().toUpperCase(); if (!k52 || String(it.banco || '') !== 'C6' || (A52[k52] && A52[k52].ord === it.id)) continue; const j08 = A52[k52] || {}, ft08 = Array.isArray(j08.feitas) ? j08.feitas : []; if (!off08 && (ft08.includes(String(it.id)) || (j08.ativo && j08.ord && ids08.includes(String(j08.ord))))) continue;   /* 18.08 */ A52[k52] = { feitas: j08.ord ? ft08.concat([String(j08.ord)]).slice(-10) : ft08,")
with open(sai, 'w', encoding='utf-8') as f: f.write(s)
print('ok 18.08', len(s))
