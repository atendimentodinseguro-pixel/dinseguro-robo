    /* 16.41 (Stefany 07/12 22:25–22:30 "quero a proposta do israel digitada no c6 toda pelo robo e envio do link pelo robo… NÃO FOI O ROBO QUE FEZ SOZINHO"):
       PORTABILIDADE + REFIN C6 NO AUTORIZADOR — o robô faz SOZINHO a partir de uma ORDEM (GM 'c6port_job'), em qualquer aba: dinsC6PortPedir({...}).
       Fluxo nesta aba: abre a tela da proposta → Portabilidade · INSS · Digital · CPF → código do cliente · 01/2000 + Obter Margem → contrato (banco, nº, PMT, saldo, parcelas, data base) → Incluir
       → prazo + parcela → Calcular (port) → para cada port válida: Refinanciamento de Portabilidade 108x → Calcular → só refin da MESMA FAMÍLIA (regra 07/12 20:24)
       → escolhe a tabela pedida (ou a de maior comissão) → Tel. residencial vazio = celular → Gravar (só se a ordem trouxer gravar:1) → nº da proposta → link → aba do Botmaker/Zap manda o link.
       Nunca cancela proposta. Erro → para e registra (dinsC6PortVer()). */
    try {
      const PJ = () => GM_getValue('c6port_job', null);
      const PJset = mud => { const j = PJ(); if (!j) return null; Object.assign(j, mud, { tAt: Date.now() }); (j.hist = j.hist || []).push(new Date().toTimeString().slice(0, 5) + ' ' + (mud.estado || mud.passo || '') + (mud.erro ? ' — ' + mud.erro : '')); if (j.hist.length > 40) j.hist = j.hist.slice(-40); GM_setValue('c6port_job', j); return j; };
      const esp = ms => new Promise(r => setTimeout(r, ms));
      const ate = async (fn, ms, passo) => { const f = Date.now() + ms; while (Date.now() < f) { try { const v = fn(); if (v) return v; } catch (e) {} await esp(passo || 150); } return null; };
      const q = s => document.querySelector(s);
      const ocupado = () => { try { return W.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack(); } catch (e) { return false; } };
      const pb = async ms => { await ate(() => ocupado(), 900, 50); await ate(() => !ocupado(), ms || 30000, 120); await esp(150); };
      const num = s => { const v = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(v) ? 0 : v; };
      const brl = v => (+v || 0).toFixed(2).replace('.', ',');
      const brlP = v => (+v || 0).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      const clica = async (el, ms) => { for (let k = 0; k < 3; k++) { await ate(() => !ocupado(), 30000, 100); const e = typeof el === 'function' ? el() : el; if (!e) throw new Error('elemento sumiu'); e.click(); if (await ate(() => ocupado(), 2500, 50)) { await ate(() => !ocupado(), ms || 60000, 120); await esp(150); return true; } } return false; };
      const btn = async (suf, ms) => { const b = () => [...document.querySelectorAll('[id$="' + suf + '_dvBtn"]')].find(e => e.offsetParent) || q('[id$="' + suf + '_dvBtn"]'); if (!b()) throw new Error('botão ' + suf + ' não achado'); return clica(b, ms); };
      const sel = async (idf, re) => { const e = q('[id$="' + idf + '"]'); if (!e) throw new Error('campo ' + idf + ' não achado'); const o = [...e.options].find(o => re.test(o.text.trim()) || re.test(o.value)); if (!o) throw new Error(idf + ': opção ' + re + ' não existe'); if (e.value !== o.value) { await ate(() => !ocupado(), 30000, 120); e.value = o.value; e.dispatchEvent(new Event('change', { bubbles: true })); await pb(30000); } return o.text.trim(); };
      const txt = async (idf, v, esperaPb) => { await ate(() => !ocupado(), 30000, 120); const e = [...document.querySelectorAll('[id$="' + idf + '"]')].find(x => x.offsetParent) || q('[id$="' + idf + '"]'); if (!e) throw new Error('campo ' + idf + ' não achado'); e.focus(); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); if (esperaPb) await pb(30000); return e; };
      const val = idf => { const e = [...document.querySelectorAll('[id$="_' + idf + '_CAMPO"]')].find(x => x.offsetParent && x.value); return e ? e.value.trim() : ''; };
      const fam = nome => { const s = String(nome || ''); if (/Inval/i.test(s)) return 'INVAL'; if (/\bEsp\b|Especial/i.test(s)) return 'ESP'; const f = /Flex\s*(\d)/i.exec(s); if (f) return 'FLEX' + f[1]; if (/Normal/i.test(s)) return 'NORMAL'; return '?'; };
      const COM_PORT = { NORMAL: 1.90, ESP: 1.90, FLEX1: 0.48, INVAL: 0.24 };
      const COM_REFIN = { NORMAL: { b: 2.73, l: 4.55 }, ESP: { b: 0, l: 4.55 }, FLEX1: { b: 1.82, l: 3.64 }, FLEX2: { b: 1.37, l: 1.82 }, FLEX3: { b: 0.91, l: 0.91 }, FLEX4: { b: 0, l: 0.68 }, FLEX5: { b: 0, l: 0.46 } };
      const grade = fim => { const g = q('table[id$="' + fim + '"]'); if (!g) return []; return [...g.querySelectorAll('tr')].filter(tr => tr.querySelector('input[type=checkbox]')).map(tr => { const c = [...tr.querySelectorAll('td')].map(td => td.innerText.trim()); const tits = [...tr.querySelectorAll('[title]')].map(e => e.title).filter(Boolean); const cod = c.find(x => /^\d{5,7}$/.test(x)) || ''; const k = c.indexOf(cod); const nome = tits[0] || c[k + 1] || '';
        return { cod, nome, fam: fam(nome), taxa: num(c[k + 2]), parcela: num(c[k + 3]), solicitado: num(c[k + 4]), cliente: num(c[k + 5]), erro: tits.slice(1).filter(t => t !== nome).join(' ; '), ckId: tr.querySelector('input[type=checkbox]').id, marcada: tr.querySelector('input[type=checkbox]').checked }; }); };
      const SP = 'UcSimulacaoSnt_FIJanela1_FIJanelaPanel1_', RP = 'UcSimulacaoSntRefinPortabilidade_FIJanela1_FIJanelaPanel1_';
      const GP = 'JnSimulacao_' + SP + 'grdCondicoes', GR = 'JnRefinRenegPortabilidade_' + RP + 'grdCondicoes';
      const calcula = async (pref, g) => { await btn(pref + 'UcBtnCalc_btnCalcular', 120000); let r = await ate(() => { const x = grade(g); return x.length ? x : null; }, 4000); if (!r) { await btn(pref + 'UcBtnCalc_btnCalcular', 120000); r = await ate(() => { const x = grade(g); return x.length ? x : null; }, 30000); } return r || []; };
      const marcaSo = async (g, cod) => { for (const t of grade(g)) { const quer = t.cod === String(cod); if (t.marcada !== quer) await clica(() => q('#' + t.ckId), 40000); } return grade(g).some(t => t.cod === String(cod) && t.marcada); };
      const rodaPort = async j => {
        const alertas = []; W.alert = m => { alertas.push(String(m)); }; W.confirm = m => { alertas.push('confirm: ' + m); return true; };
        const cpf = String(j.cpf || '').replace(/\D/g, '').padStart(11, '0'); const P = 'UcDIni_';
        await ate(() => q('[id$="' + P + 'cboTipoOperacao_CAMPO"]'), 20000);
        await sel(P + 'cboTipoOperacao_CAMPO', /^Portabilidade$/i); await sel(P + 'cboGrupoConvenio_CAMPO', /^INSS$/i);
        const dig = q('[id$="' + P + 'rblTpFormalizacao_1"]'); if (dig && !dig.checked) { dig.click(); await pb(20000); }
        await txt(P + 'txtCPF_CAMPO', cpf);
        const lk = await ate(() => { for (const f of document.querySelectorAll('iframe')) { try { const a = f.contentDocument.querySelector('a[href*="lnkCodigo"]'); if (a) return a; } catch (e) {} } return null; }, 15000);
        if (!lk) throw new Error('cliente sem cadastro no C6 (não abriu "Clientes Cadastrados") — cadastro à mão é com a Stefany');
        lk.click(); await ate(() => ocupado(), 3000, 50); await ate(() => !ocupado(), 30000, 100);
        const matr = await ate(() => { const e = [...document.querySelectorAll('input[id*="UcDIni_"]')].find(x => /Matricula/i.test(x.id) && x.value.trim()); return e && e.value.trim(); }, 20000); if (!matr) throw new Error('o C6 não carregou a matrícula');
        PJset({ passo: 'cliente carregado (matrícula …' + String(matr).slice(-4) + ')' });
        await pb(20000); await txt(P + 'txtDataContraCheque_CAMPO', '01/2000'); await btn(P + 'btnObterMargem', 40000);
        await txt('JnC_txtBanco_CAMPO', String(j.banco), true);
        await txt('JnC_txtNrContrato_CAMPO', String(j.contrato)); await txt('JnC_txtValorParcela_CAMPO', brl(j.parcela)); await txt('JnC_txtValorQuitacaoDivida_CAMPO', brl(j.saldo)); await txt('JnC_txtQtdeParc_CAMPO', String(j.parcelas)); await txt('JnC_txtDtBaseOperOriginal_CAMPO', String(j.dataBase || ''));
        await clica(() => q('a[id$="JnC_lbkIncluir"]'), 40000);
        if (!await ate(() => [...document.querySelectorAll('td')].some(td => !td.children.length && td.innerText.trim() === String(j.contrato)), 8000)) throw new Error('o C6 não incluiu o contrato na lista');
        PJset({ passo: 'contrato incluído' });
        const pz = q('[id$="' + SP + 'cbxPrazo_CAMPO"]'); const pO = pz && [...pz.options].find(x => +x.text.trim() === +j.parcelas); if (pO && pz.value !== pO.value) { pz.value = pO.value; pz.dispatchEvent(new Event('change', { bubbles: true })); await pb(20000); }
        await txt(SP + 'txtVlrParcela_CAMPO', brl(j.parcela)); await ate(() => ocupado(), 1200, 50); await ate(() => !ocupado(), 20000, 100);
        const portas = await calcula(SP, GP); if (!portas.length) throw new Error('o C6 não devolveu tabelas de portabilidade');
        const portOk = portas.filter(t => t.parcela > 0 && !t.erro && t.fam !== 'INVAL' && (!j.port || t.cod === String(j.port)));
        if (!portOk.length) throw new Error(j.port ? 'a tabela de port ' + j.port + ' não veio válida' : 'nenhuma tabela de port válida');
        const comb = [];
        for (const pt of portOk) {
          await marcaSo(GP, pt.cod);
          const rf = q('[id$="JnRefinDePort_cboRefinanciarPortab"]'); if (rf && !rf.checked) await clica(() => q('[id$="JnRefinDePort_cboRefinanciarPortab"]'), 40000);
          const rz = q('[id$="' + RP + 'cbxPrazo_CAMPO"]'); const rO = rz && [...rz.options].find(x => +x.text.trim() === (+j.prazoRefin || 108)); if (rO && rz.value !== rO.value) { rz.value = rO.value; rz.dispatchEvent(new Event('change', { bubbles: true })); await pb(20000); }
          await txt(RP + 'txtVlrParcela_CAMPO', brl(j.parcela)); await ate(() => ocupado(), 1200, 50); await ate(() => !ocupado(), 20000, 100);
          const refs = await calcula(RP, GR);
          for (const r of refs.filter(r => r.fam === pt.fam && r.cliente > 0 && !r.erro && (!j.refin || r.cod === String(j.refin)))) { const cr = COM_REFIN[r.fam] || {}; comb.push({ port: pt.cod, portNome: pt.nome, fam: pt.fam, refin: r.cod, refinNome: r.nome, troco: r.cliente, com: Math.round(+j.saldo * (COM_PORT[pt.fam] || 0) + (+j.saldo * (cr.b || 0) + r.cliente * (cr.l || 0))) / 100 }); }
        }
        if (!comb.length) throw new Error('nenhuma combinação port + refin da mesma família' + (j.port ? ' (' + j.port + '/' + (j.refin || '?') + ')' : ''));
        comb.sort((a, b) => b.com - a.com); const esc = comb[0];
        PJset({ estado: 'simulado', comb, escolhida: esc, passo: 'escolhida ' + esc.port + ' + ' + esc.refin + ' troco ' + brl(esc.troco) });
        if (!j.gravar) return;
        if (j.trocoMin && esc.troco + 0.01 < +j.trocoMin) throw new Error('troco caiu para ' + brl(esc.troco) + ' (ordem pedia ' + brl(j.trocoMin) + ') — não gravei');
        if (!await marcaSo(GP, esc.port)) throw new Error('port ' + esc.port + ' não ficou marcada');
        const rz2 = await calcula(RP, GR); const rr = rz2.find(t => t.cod === esc.refin); if (!rr || rr.cliente <= 0) throw new Error('refin ' + esc.refin + ' sumiu no recálculo');
        if (!await marcaSo(GR, esc.refin)) throw new Error('refin ' + esc.refin + ' não ficou marcada');
        if (!val('txtTelResidencial')) { const d = val('txtDddTelCelular'), c = val('txtTelCelular'); if (d && c) { await txt('txtDddTelResidencial_CAMPO', d); await txt('txtTelResidencial_CAMPO', c); } }
        const cel = '55' + val('txtDddTelCelular') + val('txtTelCelular').replace(/\D/g, '');
        PJset({ passo: 'gravando', celC6: cel });
        alertas.length = 0; await btn('JnBotoes_UcBotoes_btnGravar', 180000); await esp(2500);
        const nums = [...new Set((document.body.innerText.match(/\b9\d{8}\b/g) || []))].filter(n => !/^9\d{4}0{4}$/.test(n));
        const links = [...document.querySelectorAll('a[href],input')].map(e => String(e.href || e.value || '')).filter(u => /^https?:\/\//.test(u) && /formaliz|assin|c6consig|c6bank|link/i.test(u) && !/WebAutorizador/i.test(u));
        const aviso = alertas.join(' | ').slice(0, 500);
        if (!nums.length && alertas.length) throw new Error('o C6 não gravou: ' + aviso);
        PJset({ estado: links.length ? 'link' : 'gravado', propostas: nums, link: links[0] || '', avisoGravar: aviso, posGravar: document.body.innerText.replace(/https?:\/\/\S+/g, '[url]').replace(/\s+/g, ' ').slice(0, 1500) });
      };
      W.dinsC6PortRodaAqui = async () => { const j = PJ(); if (!j) return 'sem ordem'; PJset({ estado: 'rodando', tIni: Date.now() }); try { await rodaPort(PJ()); } catch (e) { PJset({ estado: 'erro', erro: String(e && e.message || e) }); } return PJ(); };
      (async () => { try {
        const j = PJ(); if (!j) return; const rid = sessionStorage.getItem('dins_port_run');
        if (j.estado === 'abrindo' && rid === j.id) { if (document.querySelector('input[type=password]')) return; if (!/PropostaSintetizada/i.test(location.pathname)) { const u = RF.url(); if (u) location.href = u; return; } sessionStorage.removeItem('dins_port_run'); await esp(1500); await W.dinsC6PortRodaAqui(); return; }
        if (j.estado === 'rodando' && Date.now() - (+j.tIni || 0) > 3 * 60000) PJset({ estado: 'erro', erro: 'a aba do C6 recarregou no meio — mande de novo com dinsC6PortRefazer()' });
      } catch (e) {} })();
      setInterval(() => { try { const j = PJ(); if (!j || j.estado !== 'novo') return; if (document.querySelector('input[type=password]')) return; const u = RF.url(); if (!u) return;
        sessionStorage.setItem('dins_port_run', j.id); PJset({ estado: 'abrindo', tAbre: Date.now() }); location.href = u; } catch (e) {} }, 15000);
    } catch (e) {}
