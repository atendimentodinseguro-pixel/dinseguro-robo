# gera o robô 18.07 a partir do dinseguro-core.js do ar: python3 robo_1807.py <entrada> <saida>
import sys
ent, sai = sys.argv[1], sys.argv[2]
s = open(ent, encoding='utf-8').read()
def troca(a, b, n=1):
    global s
    c = s.count(a)
    assert c == n, (c, a[:120])
    s = s.replace(a, b)

# ---- 1. versão
troca("  const VERSAO = '18.06';", "  const VERSAO = '18.07';  /* 18.07 (chat principal 29/12; Stefany 08:57 'assim que vir um saldo, ele vê lá a melhor condição pra gente e já aprova'; vistos ao vivo os finais 9344 e 7789): AJUSTAR TABELA NO C6. O saldo do banco antigo volta diferente do previsto, o refin não cabe mais na tabela e o C6 dá prazo até as 16h do mesmo dia; sem o ajuste ele cancela a troca à noite (2 casos em 28/12). O robô abre a tela, mantém o troco que o cliente assinou, marca a tabela de maior comissão que o banco aceita e grava. Bloco 1796 (função tabela). GM v1807_off = 1 desliga */\n  const VERSAO_18_06 = '18.06';")

# ---- 2. contas e conferências (sem tela)
troca("      const vis = e => { try { return !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length)); } catch (x) { return false; } }, livre = e => !!e && !e.disabled && !e.readOnly;\n",
"""      const vis = e => { try { return !!(e && (e.offsetWidth || e.offsetHeight || e.getClientRects().length)); } catch (x) { return false; } }, livre = e => !!e && !e.disabled && !e.readOnly;
      /* 1807-INI · AJUSTAR TABELA: a linha da esteira serve? */
      const confereTb = (L, it, nomeIgual) => { if (!L) return { r: 'nao', m: 'a proposta não aparece em Aprovação / Consulta' };
        const st = [L.sit, L.ativ, L.form].filter(Boolean).join(' · '); if (typeof nomeIgual === 'function' && !nomeIgual(it.nome, L.nome)) return { r: 'nao', m: 'o nome na esteira não é o do cliente da ordem' };
        if (!/^PEN$/i.test(L.sit) || !/^AJUSTAR TABELA$/i.test(L.ativ)) return { r: 'ja', m: 'não está mais em AJUSTAR TABELA: está em ' + st, parc: num(L.parc), form: L.form };
        if (!/^REFINANCIAMENTO$/i.test(L.mod)) return { r: 'nao', m: 'não é refinanciamento, é "' + L.mod + '"' };
        if (!/CONCLU/i.test(L.form)) return { r: 'nao', m: 'a assinatura não está concluída (' + (L.form || 'sem formalização') + ')' };
        if (!(+it.troco > 0) || !Array.isArray(it.ord) || !it.ord.length) return { r: 'nao', m: 'a ordem veio sem o troco assinado ou sem a lista de tabelas' }; return { r: 'ok', m: st }; };
      /* o que cada tabela respondeu: a taxa que o valor pedido dá, a faixa escrita no nome da tabela e o teto do banco */
      const taxaFora = K => { for (const k of K) { const m = /Valor da taxa\\s+([\\d.,]+)\\s+est[áa] fora dos limites/i.exec(k.erro || ''); if (m) return num(m[1]); } return 0; };
      const tetoDe = K => { for (const k of K) { const m = /teto calculada\\s*\\(\\s*([\\d.,]+)\\s*%/i.exec(k.erro || ''); if (m) return num(m[1]); } return 0; };
      const faixaDe = nome => { const m = /Tx\\s*([\\d.,]+)\\s*~\\s*([\\d.,]+)/i.exec(String(nome || '')); return m ? { max: num(m[1]), min: num(m[2]) } : null; };
      /* a tabela de MAIOR COMISSÃO entre as que o banco aceitou: ord = [{ c: código, s: % sobre o saldo, t: % sobre o troco }], só as que podem ir com a tabela da portabilidade */
      const melhorTb = (K, ord, saldo, min) => { let m = null; for (const k of K) { if (k.erro || !(k.cli > 0) || !(k.parc > 0) || !livre(k.ck) || cc(k.cli) < cc(min)) continue; const o = ord.find(z => z && String(z.c) === k.cod); if (!o) continue; const v = ((+o.s || 0) * saldo + (+o.t || 0) * k.cli) / 100; if (!m || v > m.com + 0.004 || (Math.abs(v - m.com) <= 0.004 && k.cli > m.cli)) m = { cod: k.cod, nome: k.nome, cli: k.cli, com: v }; } if (m) m.com = Math.round(m.com * 100) / 100; return m; };
      /* a família da tabela da portabilidade, pelo nome escrito na tela do C6 (Flex1-Web-Port · Inval-Web-Port · Esp … · Normal-Web-Port) */
      const famPort = nome => { const t = String(nome || '').normalize('NFD').replace(/[\\u0300-\\u036f]/g, '').toUpperCase(); if (/INVAL/.test(t)) return 'INVAL'; if (/(^|[^A-Z])ESP([^A-Z]|$)/.test(t)) return 'ESP'; const f = /FLEX\\s?(\\d)/.exec(t); return f ? 'FLEX' + f[1] : /NORMAL/.test(t) ? 'NORMAL' : ''; };
      /* 1807-FIM */
""")

# ---- 3. o saldo que voltou, na tela (o quadro de cima traz também o valor, o prazo e a taxa)
troca("""        return { S, abre, acha, obs, sai, fecha,
          /* FASE 1: baixa a parcela e grava. Devolve gravou · ensaio · ja · nao · espera (registro em uso) · erro */
""", """        return { S, abre, acha, obs, sai, fecha,
          /* 18.07 AJUSTAR TABELA. Caminho visto ao vivo em 29/12 (09:03 a 09:10): abrir a atividade → Atualizar Lista de Contratos → Valor Solicitado = saldo que voltou + troco assinado → Calcular: o C6
             acha a taxa dentro da faixa de cada tabela e diz quais servem → marcar a de maior comissão → Gravar (o Gravar já é a aprovação: 1 min depois o banco escreve "Aprovado").
             O troco assinado é mantido. Só se nenhuma tabela der esse troco: (a) a taxa passou do teto do banco → vale o maior troco que o banco oferece, nunca menor que o assinado; (b) a taxa ficou abaixo
             da menor tabela → baixa o troco até caber, no máximo R$ 30 e 10% (X.it.dT muda os R$ 30); abaixo disso não grava e devolve quanto daria, para o cliente dizer se aceita (regra de 07/12).
             As tabelas de refin permitidas dependem da tabela da portabilidade (X.it.pares, regra de 28/12): a tela mostra qual é. Taxa de entrada abaixo de 1,35% não se ajusta (Stefany 28/12 12:49).
             Devolve gravou · ensaio · ja · nao (nenhuma tabela serve) · cliente (só com troco menor) · espera · erro. Nunca clica em Cancelar */
          tabela: async () => { try {
            X.vivo('pesquisa'); if (!(await abre())) return await so({ r: 'erro', m: 'a esteira não abriu na moldura' });
            const L = await acha(X.it.num), c = confereTb(L, X.it, X.nomeIgual); if (c.r !== 'ok') return await so(c); const p0 = num(L.parc), T0 = cc(X.it.troco) / 100, dT = X.it.dT >= 0 && X.it.dT !== '' && X.it.dT != null ? +X.it.dT : 30, piso = Math.max(50, T0 - dT, T0 * 0.9);
            const a = [...L.tr.querySelectorAll('a')].find(x => /^AJUSTAR TABELA$/i.test(lim(x.textContent))); if (!a) return await so({ r: 'erro', m: 'não achei o link da atividade AJUSTAR TABELA' });
            X.vivo('abrindo'); await carrega(() => a.click(), 150000); if (!/CDALTUNI/i.test(cam())) { const u = avisos().map(m => X.uso(m)).filter(Boolean).pop(); return await so(u ? { r: 'espera', ate: u.ate, m: 'o C6 diz que a proposta está em uso' } : { r: 'erro', m: 'a tela de alteração não abriu' + diz() }); }
            S.aberta = 1; X.vivo('tela'); const topo = () => { const g = doc().querySelector('[id$="grdPortabilidades"]'), R = g ? [...g.querySelectorAll('tr')].map(tr => [...tr.children].map(x => lim(x.textContent))) : [], q = R.find(l => l.some(x => /^\\d{8,}$/.test(x))); if (!q) return null; const i = q.findIndex(x => /^\\d{8,}$/.test(x)); return { num: q[i], pmt: num(q[i + 1]), saldo: num(q[i + 2]), prazo: parseInt(q[i + 3], 10) || 0, taxa: num(q[i + 4]), n: R.filter(l => l.some(x => /^\\d{8,}$/.test(x))).length }; };
            let T = await ate(() => { const t = tela(doc()); return quieto() && t.refin && t.port && t.ports.length && t.conds.length ? t : null; }, 30000); const P = topo(); if (!T || !P) return await so({ r: 'erro', m: 'a tela de alteração abriu sem os campos da port e do refin' + diz() });
            const ini = { refin: num(T.refin.value), port: num(T.port.value), ports: JSON.stringify(T.ports), conta: T.conta, cod: (T.conds.find(x => x.marcada) || {}).cod || '', n: T.n };
            const portTb = () => { const g = [...doc().querySelectorAll('table[id$="grdCondicoes"]')].find(t => !/RefinPortabilidade/.test(t.id)), tr = g && [...g.querySelectorAll('tr')].find(x => x.querySelector('input:checked')); if (!tr) return { cod: '', fam: '' }; const C = [...tr.children]; return { cod: C.map(c => lim(c.textContent)).find(x => /^\\d{5,7}$/.test(x)) || '', fam: famPort(C.map(c => c.getAttribute('title') || (c.querySelector('[title]') ? c.querySelector('[title]').getAttribute('title') : '') || c.textContent).join(' ')) }; }, tbP = portTb(), pode = X.it.pares && Array.isArray(X.it.pares[tbP.fam]) ? X.it.pares[tbP.fam].map(String) : null, ord = X.it.ord.filter(o => o && pode && pode.includes(String(o.c)));
            if (P.n !== 1) return await so({ r: 'nao', m: 'a tela mostra ' + P.n + ' portabilidades no mesmo refin: este caso não é do robô' });
            if (!(P.saldo > 0)) return await so({ r: 'erro', m: 'a tela não trouxe o saldo que voltou' });
            if (P.taxa > 0 && P.taxa < (X.it.txMin > 0 ? +X.it.txMin : 1.35)) return await so({ r: 'nao', m: 'a taxa de entrada da portabilidade voltou em ' + String(P.taxa).replace('.', ',') + '%, abaixo de 1,35%: no C6 não se ajusta', baixa: 1, cli0: T0, saldo: P.saldo, p1: p0, tab0: ini.cod });
            if (!ord.length) return await so({ r: 'nao', m: 'não sei que tabela de refin vai com a portabilidade ' + (tbP.cod || '?') + ' (' + (tbP.fam || 'nome desconhecido') + ')', saldo: P.saldo, tab0: ini.cod });
            if (cc(ini.refin) !== cc(p0)) return await so({ r: 'erro', m: 'a parcela do refin na tela (R$ ' + brl(ini.refin) + ') não é a da esteira (R$ ' + brl(p0) + ')' });
            if (!(ini.port > 0) || !ini.conta.replace(/\\|/g, '')) return await so({ r: 'erro', m: 'a tela não trouxe a parcela da port ou a conta' });
            const bL = T.bt(/btAtuListaContratos_dvBtn$/); if (!bL) return await so({ r: 'erro', m: 'não achei o botão Atualizar Lista de Contratos' }); X.vivo('contratos'); bL.click(); await X.esp(500);
            T = await ate(() => { if (!quieto()) return null; const t = tela(doc()); return livre(t.refin) && !livre(t.port) && t.ctr.length ? t : null; }, 60000); if (!T) return await so({ r: 'erro', m: 'o refin não abriu para alterar depois do Atualizar Lista de Contratos' + diz() });
            const cSol = () => [...doc().querySelectorAll('[id$="txtVlrSolicitado_CAMPO"]')].find(e => /RefinPortabilidade/.test(e.id)) || null, W = () => S.f.contentWindow;
            /* escreve no campo com os eventos da própria tela (ela formata o valor no foco e na saída) */
            const poe = async (acha9, v) => { const e = acha9(); if (!livre(e)) return false; const ev = n => { try { const h = e.getAttribute(n); if (h) W().Function('event', h).call(e, new (W().Event)(n.slice(2))); } catch (x) {} }; ev('onfocus'); e.value = v; for (const n of ['input', 'change']) e.dispatchEvent(new X.Ev(n, { bubbles: true })); ev('onblur'); await X.esp(400); await ate(quieto, 30000); return cc(num((acha9() || {}).value)) === cc(num(v)); };
            const milhar = v => brl(v).replace(/\\B(?=(\\d{3})+(?!\\d))/g, '.');
            /* valor > 0: pede esse valor; 0: só pela parcela (a taxa cheia de cada tabela) */
            const calc = async valor => { X.vivo('calculando'); if (!(await poe(cSol, valor > 0 ? milhar(valor) : '0,00'))) return { e: 'o campo Valor Solicitado não aceitou R$ ' + brl(valor) }; const t0 = tela(doc()); if (cc(num((t0.refin || {}).value)) !== cc(p0)) return { e: 'a parcela do refin mudou na tela' };
              const g = [...doc().querySelectorAll('table[id$="grdCondicoes"]')].find(t => /RefinPortabilidade/.test(t.id)); if (g) g.setAttribute('data-velha', '1'); const b = t0.bt(/RefinPortabilidade.*btnCalcular_dvBtn$/); if (!b) return { e: 'não achei o Calcular do refin' }; S.av = []; b.click(); await X.esp(500);
              const K = await ate(() => { if (!quieto()) return null; const g2 = [...doc().querySelectorAll('table[id$="grdCondicoes"]')].find(t => /RefinPortabilidade/.test(t.id)); if (!g2 || g2.getAttribute('data-velha')) return null; const t = tela(doc()); return t.conds.length ? t.conds : null; }, 90000); return K ? { K } : { e: 'o Calcular não respondeu' + diz() }; };
            const conhece = K => K.some(k => ord.some(o => String(o.c) === k.cod)), sld = P.saldo; let alvo = T0, m = null, q = await calc(sld + T0); if (q.e) return await so({ r: 'erro', m: q.e }); if (!conhece(q.K)) return await so({ r: 'erro', m: 'nenhuma tabela da tela está na lista da ordem' });
            m = melhorTb(q.K, ord, sld, T0); const mins = q.K.filter(k => ord.some(o => String(o.c) === k.cod)).map(k => (faixaDe(k.nome) || {}).min).filter(x => x > 0), menor = mins.length ? Math.min(...mins) : 0; let tx = taxaFora(q.K), teto = tetoDe(q.K);
            if (!m && !(tx > 0 && menor > 0 && tx < menor)) { const q0 = await calc(0); if (q0.e) return await so({ r: 'erro', m: q0.e }); teto = teto || tetoDe(q0.K); m = melhorTb(q0.K, ord, sld, T0); if (m) { q = q0; alvo = m.cli; } }   /* a taxa do troco assinado passa do teto do banco: vale a tabela na taxa que o banco dá (o cliente recebe mais, nunca menos) */
            if (!m && tx > 0 && menor > 0 && tx < menor) { let v = sld + T0; for (let i = 0; i < 6 && !m; i++) { v = Math.floor(v * (1 - 0.395 * Math.max(0.0002, menor + 0.0002 - tx)) * 100) / 100; if (v - sld < 50) break; q = await calc(v); if (q.e) return await so({ r: 'erro', m: q.e }); m = melhorTb(q.K, ord, sld, 50); tx = taxaFora(q.K) || tx; if (m) alvo = m.cli; }   /* 0,01 ponto na taxa = perto de 0,4% no valor */
              if (m && cc(m.cli) < cc(piso)) return await so({ r: 'cliente', m: 'com o saldo que voltou (R$ ' + brl(sld) + ') só cabe com troco de R$ ' + brl(m.cli) + '; o cliente assinou R$ ' + brl(T0) + ': não gravei', cli0: T0, cli1: m.cli, saldo: sld, p1: p0, tab0: ini.cod, tab: m.cod, ports: T.ports.map(x => x.num) }); }
            if (!m) return await so({ r: 'nao', m: 'nenhuma tabela cabe no saldo que voltou (R$ ' + brl(sld) + (teto ? ', teto do banco ' + String(teto).replace('.', ',') + '%' : '') + ')', cli0: T0, saldo: sld, p1: p0, tab0: ini.cod, teto });
            X.log('voltou saldo de R$ ' + brl(sld) + ' → tabela ' + m.cod + ' (' + m.nome.slice(0, 34) + '), troco R$ ' + brl(m.cli) + (cc(m.cli) === cc(T0) ? ', o mesmo que ele assinou' : ' (assinou R$ ' + brl(T0) + ')'));
            const k = tela(doc()).conds.find(x => x.cod === m.cod); if (!k || k.erro) return await so({ r: 'erro', m: 'a tabela ' + m.cod + ' sumiu da tela' }); if (!k.marcada) { X.vivo('tabela'); k.ck.click(); await X.esp(500); }
            T = await ate(() => { if (!quieto()) return null; const t = tela(doc()), z = t.conds.filter(x => x.marcada); return z.length === 1 && z[0].cod === m.cod && cc(t.parcOp) === cc(p0) && t.cli > 0 ? t : null; }, 60000); if (!T) return await so({ r: 'erro', m: 'a tabela ' + m.cod + ' não ficou marcada' + diz() });
            const R = { p0, p1: p0, cli0: T0, cli1: T.cli, saldo: sld, prazo: T.n, venc: T.venc, tab0: ini.cod, tab: m.cod, com: m.com, port: ini.port, tabP: tbP.cod, ports: T.ports.map(x => x.num) };
            if (cc(T.cli) !== cc(alvo)) return await so(Object.assign({ r: 'erro', m: 'o troco na tela (R$ ' + brl(T.cli) + ') não é o da conta (R$ ' + brl(alvo) + '): não gravei' }, R));
            if (cc(num(T.refin.value)) !== cc(p0) || cc(num(T.port.value)) !== cc(ini.port) || JSON.stringify(T.ports) !== ini.ports) return await so({ r: 'erro', m: 'a parcela da portabilidade ou do refin mudou na tela: não gravei' });
            if (T.conta !== ini.conta) return await so({ r: 'erro', m: 'a conta do cliente mudou na tela: não gravei' });
            if (ini.n > 0 && T.n !== ini.n) return await so({ r: 'erro', m: 'o prazo mudou na tela (' + ini.n + 'x → ' + T.n + 'x): não gravei' });
            const txt = 'tabela ' + (ini.cod || '?') + ' → ' + m.cod + ', saldo R$ ' + brl(sld) + ', parcela R$ ' + brl(p0) + ', troco R$ ' + brl(T.cli) + (cc(T.cli) === cc(T0) ? ' (igual ao assinado)' : ' (assinado: R$ ' + brl(T0) + ')');
            if (X.it.ens) return await so(Object.assign({ r: 'ensaio', m: 'ensaio: ' + txt + '. NÃO gravei' }, R));
            const bG = T.bt(/btnGravar_dvBtn$/); if (!bG) return await so({ r: 'erro', m: 'não achei o botão Gravar' }); X.vivo('gravando'); const tG = X.agora(), foi = await carrega(() => bG.click(), 120000), av = avisos().join(' | ');
            if (/alterad[ao]s?\\s+com\\s+sucesso/i.test(av) && av.includes(String(X.it.num))) { S.aberta = /AprovacaoConsulta/i.test(cam()) ? 0 : S.aberta; return await so(Object.assign({ r: 'gravou', m: txt, tG }, R)); }
            if (/AprovacaoConsulta/i.test(cam())) S.aberta = 0; return await so(Object.assign({ r: 'duvida', m: (foi ? 'cliquei em Gravar e o C6 não confirmou' : 'cliquei em Gravar e a tela não respondeu') + diz() + ' · ' + txt, tG }, R));
          } catch (e) { return await so({ r: 'erro', m: 'falhou: ' + String((e && e.message) || e).slice(0, 140) }); } },
          /* FASE 1: baixa a parcela e grava. Devolve gravou · ensaio · ja · nao · espera (registro em uso) · erro */
""")
troca("      return { num, brl, maxDe, linksDe, recusaDe, avisosDe, linhas, confere, tela, roda };", "      return { num, brl, maxDe, linksDe, recusaDe, avisosDe, linhas, confere, tela, roda, confereTb, taxaFora, tetoDe, faixaDe, famPort, melhorTb };")
open(sai, 'w', encoding='utf-8').write(s)
print('ok', len(s))

# ---- 4. a entrada da ordem (id mg_<proposta>_t<n>) e a fila
s = open(sai, encoding='utf-8').read()
troca("!new RegExp('^mg_' + it.num + '_r?\\\\d{1,3}$').test(String(it.id || ''))", "!new RegExp('^mg_' + it.num + (it.tb ? '_t' : '_r?') + '\\\\d{1,3}$').test(String(it.id || '')) || (it.tb && +GM_getValue('v1807_off', 0))")
troca("F94.push({ id: String(it.id), num: String(it.num), nome: String(it.nome), ens: it.ens ? 1 : 0, le: it.le ? 1 : 0, t: Date.now() }); m94++;",
      "F94.push(Object.assign({ id: String(it.id), num: String(it.num), nome: String(it.nome), ens: it.ens ? 1 : 0, le: it.le ? 1 : 0, t: Date.now() }, it.tb ? Object.assign({ tb: 1, troco: +it.troco || 0, ord: (Array.isArray(it.ord) ? it.ord : []).slice(0, 40), pares: it.pares && typeof it.pares === 'object' ? it.pares : {} }, it.dT != null ? { dT: +it.dT || 0 } : {}) : {})); m94++;")
troca("diario('C6', it.le ? '💱 17.96: a nuvem pediu para ler se foi o cliente que recusou a proposta ' + it.num + ' na tela do aceite' : ",
      "diario('C6', it.tb ? '🧮 18.07: o saldo voltou e a nuvem pediu para ajustar a tabela do refin ' + it.num + ' no C6' + (it.ens ? ' (ENSAIO: não grava)' : '') : it.le ? '💱 17.96: a nuvem pediu para ler se foi o cliente que recusou a proposta ' + it.num + ' na tela do aceite' : ")
troca("log((r === 'ok' ? '💱' : '⚠️') + ' 17.96 ' + (it.le ? 'leitura da recusa' : 'ajuste da parcela') + ' no C6, proposta '",
      "log((r === 'ok' ? (it.tb ? '🧮' : '💱') : '⚠️') + (it.tb ? ' 18.07 ajuste da tabela' : ' 17.96 ' + (it.le ? 'leitura da recusa' : 'ajuste da parcela')) + ' no C6, proposta '")
troca("        if (ocupado()) return 'ocupado';\n        /* só leitura (a esteira mostrou",
      "        /* 18.07: o C6 só aceita o ajuste da tabela até as 16h do dia em que o saldo voltou */\n        if (it.tb && S.f === 'novo') { const h7 = new Date(ag), m7 = h7.getHours() * 60 + h7.getMinutes(); if (+g('v1807_off', 0)) { fim(it, 'erro', { m: 'o ajuste da tabela está desligado no robô (v1807_off)' }); continue; } if (m7 >= 950 || new Date(+it.t || ag).toDateString() !== h7.toDateString()) { fim(it, 'erro', { tarde: 1, m: 'passou das 15h50 do dia sem dar para fazer' + (S.m ? ' (' + S.m + ')' : '') }); continue; } }\n        if (ocupado()) return 'ocupado';\n        /* só leitura (a esteira mostrou")
troca("const r = await faz(it, 'ajusta'), d = Object.assign({}, r); delete d.r;", "const r = await faz(it, it.tb ? 'tabela' : 'ajusta'), d = Object.assign({}, r); delete d.r;")
troca("poe(it.id, S); log('💱 17.96: proposta ' + it.num + ': ' + S.m + (S.duv ? '' : ' → GRAVADO no C6; espero a nova formalização e o link novo')); return r.r; }",
      "poe(it.id, S); log((it.tb ? '🧮 18.07' : '💱 17.96') + ': proposta ' + it.num + ': ' + S.m + (S.duv ? '' : it.tb ? ' → GRAVADO no C6; confiro em 1 min se o banco aceitou' : ' → GRAVADO no C6; espero a nova formalização e o link novo')); return r.r; }")
troca("if (r.r === 'nao') return fim(it, 'erro', Object.assign({ nao: 1 }, d));", "if (r.r === 'nao' || r.r === 'cliente') return fim(it, 'erro', Object.assign({ nao: 1 }, r.r === 'cliente' ? { cliente: 1 } : {}, d));")
troca("          if (S.n >= 2) return fim(it, 'erro', d); S.pausa = agora() + 10 * 60000; poe(it.id, S); log('⚠️ 17.96: proposta ' + it.num + ': ' + S.m + ' → nada gravado; tento mais uma vez em 10 min'); return 'erro'; }",
      "          if (S.n >= (it.tb ? 3 : 2)) return fim(it, 'erro', d); S.pausa = agora() + (it.tb ? 4 : 10) * 60000; poe(it.id, S); log('⚠️ ' + (it.tb ? '18.07' : '17.96') + ': proposta ' + it.num + ': ' + S.m + ' → nada gravado; tento de novo em ' + (it.tb ? 4 : 10) + ' min'); return 'erro'; }")
troca("        if (o.r === 'ok' && S.duv && /AJUSTAR MARGEM/i.test(o.ativ)",
      "        /* 18.07: tabela ajustada → visto ao vivo em 29/12: AJUSTAR TABELA (08:53) → ANALISE CREDITO (08:55) → AGUARDA AVERB PORT (08:58), sem assinatura nova. Só vale depois da análise: ela barra o par de tabelas errado e devolve para AJUSTAR TABELA */\n        if (it.tb && o.r === 'ok') { const st7 = { sit: o.sit, ativ: o.ativ, form: o.form }; if (/^(REP|CAN)$/i.test(o.sit)) return fim(it, 'erro', Object.assign({}, D, st7, { rep: 1, m: 'o C6 reprovou depois do ajuste (' + [o.sit, o.ativ].join(' · ') + ') · ' + String(D.m || '') }));\n          if (/AJUSTAR TABELA/i.test(o.ativ)) { if (S.duv || S.an || min > 6) return fim(it, 'erro', Object.assign({}, D, st7, { m: (S.an ? 'o banco barrou o ajuste na análise e voltou para AJUSTAR TABELA: ' : S.duv ? 'cliquei em Gravar e o C6 não gravou: ' : 'o C6 disse que gravou, mas a proposta continua em AJUSTAR TABELA: ') + String(D.m || '') })); S.pausa = ag2 + 45000; poe(it.id, S); return 'esperando o banco'; }\n          if (/AN[ÁA]LISE/i.test(o.ativ) && min < 20) { S.an = 1; S.pausa = ag2 + 45000; poe(it.id, S); return 'esperando a análise do banco'; }\n          if (/CONCLU/i.test(o.form)) return fim(it, 'ok', Object.assign({}, D, st7, { link: '', m: String(D.m || '') + ' · o banco aceitou: ' + o.ativ })); }\n        if (o.r === 'ok' && S.duv && /AJUSTAR MARGEM/i.test(o.ativ)")
troca("log: m => log94('💱 17.96: proposta ' + it.num + ': ' + m)", "log: m => log94((it.tb ? '🧮 18.07' : '💱 17.96') + ': proposta ' + it.num + ': ' + m)")
troca("      setInterval(async () => { if (oc94) return; oc94 = true; try { await passoMg1796(", "      const bate1807 = () => { try { if (+GM_getValue('v1807_off', 0) || +GM_getValue('v1796_off', 0) || !/AprovacaoConsulta/i.test(location.pathname) || document.querySelector('input[type=password]')) return; if (Date.now() - (+GM_getValue('tb1807_t', 0) || 0) > 60000) GM_setValue('tb1807_t', Date.now()); } catch (e) {} };   /* 18.07: a nuvem só manda ordem de AJUSTAR TABELA se a aba do C6 com este código estiver viva */\n      setInterval(async () => { bate1807(); if (oc94) return; oc94 = true; try { await passoMg1796(")
troca("body: JSON.stringify({ t: tC92, p: P92 }) })", "body: JSON.stringify({ t: tC92, p: P92, tb: !+GM_getValue('v1807_off', 0) && Date.now() - (+GM_getValue('tb1807_t', 0) || 0) < 10 * 60000 ? 1 : 0 }) })", 2)
troca("return { versao: '17.96', desligado: !!+GM_getValue('v1796_off', 0), fila: (GM_getValue('mg_fila', []) || []).map(x => ({ id: x.id, ens: x.ens ? 1 : 0, t: x.t })),", "return { versao: '18.07', desligado: !!+GM_getValue('v1796_off', 0), tabelaDesligada: !!+GM_getValue('v1807_off', 0), bate: +GM_getValue('tb1807_t', 0) || 0, fila: (GM_getValue('mg_fila', []) || []).map(x => ({ id: x.id, tb: x.tb ? 1 : 0, ens: x.ens ? 1 : 0, t: x.t })),")
open(sai, 'w', encoding='utf-8').write(s)
print('ok fila', len(s))
