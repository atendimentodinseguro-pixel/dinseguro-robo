/* C6 PORTABILIDADE + REFIN PELO ROBÔ DO CHROME — pela TELA (cliques reais), igual ao refin 14.47 que já funciona (Stefany 07/12/2026 22:24 "resolva agora").
   Rodar na aba do Autorizador logada, com a página UI.PropostaSintetizada.aspx aberta: await dinsC6PortDom({cpf, banco, contrato, parcela, saldo, parcelas, dataBase, prazoRefin})
   Regra da Stefany (07/12 20:24): refin SÓ na MESMA FAMÍLIA da port (Normal↔Normal, Esp↔Esp, Flex N↔Flex N). NUNCA GRAVA. */
(function () {
  const W = (typeof unsafeWindow !== 'undefined') ? unsafeWindow : window;
  const esp = ms => new Promise(r => setTimeout(r, ms));
  const ate = async (fn, ms, passo) => { const f = Date.now() + ms; while (Date.now() < f) { try { const v = fn(); if (v) return v; } catch (e) {} await esp(passo || 150); } return null; };
  const q = s => document.querySelector(s);
  const ocupado = () => { try { return W.Sys.WebForms.PageRequestManager.getInstance().get_isInAsyncPostBack(); } catch (e) { return false; } };
  const pb = async ms => { await ate(() => ocupado(), 900, 50); await ate(() => !ocupado(), ms || 30000, 120); await esp(150); };
  const num = s => { const v = parseFloat(String(s || '').replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '')); return isNaN(v) ? 0 : v; };
  const brl = v => (+v || 0).toFixed(2).replace('.', ',');
  const clica = async (el, ms) => { for (let k = 0; k < 3; k++) { await ate(() => !ocupado(), 30000, 100); const e = typeof el === 'function' ? el() : el; if (!e) throw new Error('elemento sumiu'); e.click(); if (await ate(() => ocupado(), 2500, 50)) { await ate(() => !ocupado(), ms || 60000, 120); await esp(150); return true; } } return false; };
  const btn = async (suf, ms) => { const b = () => q('[id$="' + suf + '_dvBtn"]'); if (!b()) throw new Error('botão ' + suf + ' não achado'); return clica(b, ms); };
  const sel = async (idf, re) => { const e = q('[id$="' + idf + '"]'); if (!e) throw new Error('campo ' + idf + ' não achado'); const o = [...e.options].find(o => re.test(o.text.trim()) || re.test(o.value)); if (!o) throw new Error(idf + ': opção ' + re + ' não existe'); if (e.value !== o.value) { await ate(() => !ocupado(), 30000, 120); e.value = o.value; e.dispatchEvent(new Event('change', { bubbles: true })); await pb(30000); } return o.text.trim(); };
  const txt = async (idf, v, esperaPb) => { await ate(() => !ocupado(), 30000, 120); const e = q('[id$="' + idf + '"]'); if (!e) throw new Error('campo ' + idf + ' não achado'); e.focus(); e.value = v; e.dispatchEvent(new Event('change', { bubbles: true })); e.blur(); if (esperaPb) await pb(30000); return e; };
  const fam = nome => { const s = String(nome || ''); if (/Inval/i.test(s)) return 'INVAL'; if (/\bEsp\b|Especial/i.test(s)) return 'ESP'; const f = /Flex\s*(\d)/i.exec(s); if (f) return 'FLEX' + f[1]; if (/Normal/i.test(s)) return 'NORMAL'; return '?'; };
  const COM_PORT = { NORMAL: 1.90, ESP: 1.90, FLEX1: 0.48, INVAL: 0.24 };
  const COM_REFIN = { NORMAL: { b: 2.73, l: 4.55 }, ESP: { b: 0, l: 4.55 }, FLEX1: { b: 1.82, l: 3.64 }, FLEX2: { b: 1.37, l: 1.82 }, FLEX3: { b: 0.91, l: 0.91 }, FLEX4: { b: 0, l: 0.68 }, FLEX5: { b: 0, l: 0.46 } };
  function grade(fim) { const g = q('table[id$="' + fim + '"]'); if (!g) return []; return [...g.querySelectorAll('tr')].filter(tr => tr.querySelector('input[type=checkbox]')).map(tr => { const c = [...tr.querySelectorAll('td')].map(td => td.innerText.trim()); const tits = [...tr.querySelectorAll('[title]')].map(e => e.title).filter(Boolean); const cod = c.find(x => /^\d{5,7}$/.test(x)) || ''; const k = c.indexOf(cod); const nome = tits[0] || c[k + 1] || '';
    return { cod, nome, fam: fam(nome), taxa: num(c[k + 2]), parcela: num(c[k + 3]), solicitado: num(c[k + 4]), cliente: num(c[k + 5]), erro: tits.slice(1).filter(t => t !== nome).join(' ; '), ckId: tr.querySelector('input[type=checkbox]').id, marcada: tr.querySelector('input[type=checkbox]').checked }; }); }
  W.dinsC6PortDom = async o => {
    const T0 = Date.now(), TT = []; const mk = n => TT.push(n + ' ' + ((Date.now() - T0) / 1000).toFixed(1) + 's');
    const cpf = String(o.cpf || '').replace(/\D/g, '').padStart(11, '0'); const P = 'UcDIni_';
    try {
      if (!/PropostaSintetizada/i.test(location.pathname)) throw new Error('abra a tela de proposta (UI.PropostaSintetizada) nesta aba primeiro');
      await ate(() => q('[id$="' + P + 'cboTipoOperacao_CAMPO"]'), 20000);
      await sel(P + 'cboTipoOperacao_CAMPO', /^Portabilidade$/i); mk('portabilidade');
      await sel(P + 'cboGrupoConvenio_CAMPO', /^INSS$/i); mk('INSS');
      const dig = q('[id$="' + P + 'rblTpFormalizacao_1"]'); if (dig && !dig.checked) { dig.click(); await pb(20000); } mk('digital');
      await txt(P + 'txtCPF_CAMPO', cpf);
      const lk = await ate(() => { for (const f of document.querySelectorAll('iframe')) { try { const a = f.contentDocument.querySelector('a[href*="lnkCodigo"]'); if (a) return a; } catch (e) {} } return null; }, 15000);
      if (!lk) throw new Error('cliente sem cadastro no C6 (não abriu "Clientes Cadastrados")');
      lk.click(); await ate(() => ocupado(), 3000, 50); await ate(() => !ocupado(), 30000, 100);
      const matr = await ate(() => { const e = [...document.querySelectorAll('input[id*="UcDIni_"]')].find(x => /Matricula/i.test(x.id) && x.value.trim()); return e && e.value.trim(); }, 20000); if (!matr) throw new Error('o C6 não carregou a matrícula'); mk('cliente');
      await pb(20000); await txt(P + 'txtDataContraCheque_CAMPO', '01/2000'); await btn(P + 'btnObterMargem', 40000); mk('obter margem');
      await txt('JnC_txtBanco_CAMPO', String(o.banco), true); mk('banco');
      await txt('JnC_txtNrContrato_CAMPO', String(o.contrato)); await txt('JnC_txtValorParcela_CAMPO', brl(o.parcela)); await txt('JnC_txtValorQuitacaoDivida_CAMPO', brl(o.saldo)); await txt('JnC_txtQtdeParc_CAMPO', String(o.parcelas)); await txt('JnC_txtDtBaseOperOriginal_CAMPO', String(o.dataBase || ''));
      await clica(() => q('a[id$="JnC_lbkIncluir"]'), 40000); mk('incluir contrato');
      if (!await ate(() => [...document.querySelectorAll('td')].some(td => !td.children.length && td.innerText.trim() === String(o.contrato)), 8000)) throw new Error('o C6 não incluiu o contrato na lista');
      const SP = 'UcSimulacaoSnt_FIJanela1_FIJanelaPanel1_';
      const pz = q('[id$="' + SP + 'cbxPrazo_CAMPO"]'); const pO = pz && [...pz.options].find(x => +x.text.trim() === +o.parcelas); if (pO && pz.value !== pO.value) { pz.value = pO.value; pz.dispatchEvent(new Event('change', { bubbles: true })); await pb(20000); }
      await txt(SP + 'txtVlrParcela_CAMPO', brl(o.parcela)); await ate(() => ocupado(), 1200, 50); await ate(() => !ocupado(), 20000, 100); mk('parcela port');
      await btn(SP + 'UcBtnCalc_btnCalcular', 120000);
      let portas = await ate(() => { const g = grade('JnSimulacao_' + SP + 'grdCondicoes'); return g.length ? g : null; }, 4000);
      if (!portas) { await btn(SP + 'UcBtnCalc_btnCalcular', 120000); portas = await ate(() => { const g = grade('JnSimulacao_' + SP + 'grdCondicoes'); return g.length ? g : null; }, 30000); }
      if (!portas) throw new Error('o C6 não devolveu tabelas de portabilidade (2 tentativas)'); mk('calcular port');
      const portOk = portas.filter(t => t.parcela > 0 && !t.erro && t.fam !== 'INVAL');
      const RP = 'UcSimulacaoSntRefinPortabilidade_FIJanela1_FIJanelaPanel1_'; const res = [];
      for (const pt of portOk) {
        await clica(() => q('#' + pt.ckId), 40000); mk('marcou port ' + pt.cod);
        const rf = q('[id$="JnRefinDePort_cboRefinanciarPortab"]'); if (rf && !rf.checked) { await clica(() => q('[id$="JnRefinDePort_cboRefinanciarPortab"]'), 40000); mk('refin ligado'); }
        const rz = q('[id$="' + RP + 'cbxPrazo_CAMPO"]'); const rO = rz && [...rz.options].find(x => +x.text.trim() === (+o.prazoRefin || 108)); if (rO && rz.value !== rO.value) { rz.value = rO.value; rz.dispatchEvent(new Event('change', { bubbles: true })); await pb(20000); }
        await txt(RP + 'txtVlrParcela_CAMPO', brl(o.parcela)); await ate(() => ocupado(), 1200, 50); await ate(() => !ocupado(), 20000, 100);
        await btn(RP + 'UcBtnCalc_btnCalcular', 120000);
        let refs = await ate(() => { const g = grade('JnRefinRenegPortabilidade_' + RP + 'grdCondicoes'); return g.length ? g : null; }, 4000);
        if (!refs) { await btn(RP + 'UcBtnCalc_btnCalcular', 120000); refs = await ate(() => { const g = grade('JnRefinRenegPortabilidade_' + RP + 'grdCondicoes'); return g.length ? g : null; }, 30000); }
        refs = refs || []; mk('calcular refin (port ' + pt.cod + ')');
        const mesma = refs.filter(r => r.fam === pt.fam); const val = mesma.filter(r => r.cliente > 0 && !r.erro);
        const cP = COM_PORT[pt.fam] || 0;
        res.push({ port: { cod: pt.cod, nome: pt.nome, fam: pt.fam, taxa: pt.taxa, comRS: Math.round(+o.saldo * cP) / 100 },
          refinMesmaFamilia: val.map(r => { const cr = COM_REFIN[r.fam] || {}; return { cod: r.cod, nome: r.nome, taxa: r.taxa, troco: r.cliente, comRefinRS: Math.round((+o.saldo * (cr.b || 0) + r.cliente * (cr.l || 0))) / 100 }; }),
          recusadas: mesma.filter(r => !(r.cliente > 0 && !r.erro)).map(r => ({ cod: r.cod, erro: r.erro || 'troco zero' })),
          outrasFamilias: refs.filter(r => r.fam !== pt.fam && r.cliente > 0 && !r.erro).map(r => ({ cod: r.cod, fam: r.fam, troco: r.cliente })) });
      }
      const out = { ok: 1, gravado: false, aviso: 'NÃO GRAVADO — gravar só com o OK da Stefany', matricula: String(matr).slice(-4), portas: portas.map(t => ({ cod: t.cod, nome: t.nome, fam: t.fam, taxa: t.taxa, erro: t.erro })), combinacoes: res, tempos: TT };
      W.__c6portRes = out; return out;
    } catch (e) { const out = { ok: 0, erro: String((e && e.message) || e), tempos: TT }; W.__c6portRes = out; return out; }
  };

  /* GRAVAR (Stefany 07/12 22:25 "quero a proposta do israel digitada no c6 toda pelo robo e envio do link pelo robo" + 22:27 "Vai ser na tabela especial").
     Marca a port e o refin pedidos (mesma família), confere o troco e clica Gravar. Alertas do C6 são capturados (não travam a aba). */
  W.dinsC6PortGravar = async o => {
    const TT = [], T0 = Date.now(); const mk = n => TT.push(n + ' ' + ((Date.now() - T0) / 1000).toFixed(1) + 's');
    const alertas = []; const a0 = W.alert, c0 = W.confirm; W.alert = m => { alertas.push(String(m)); }; W.confirm = m => { alertas.push('confirm: ' + m); return true; };
    try {
      const SP = 'UcSimulacaoSnt_FIJanela1_FIJanelaPanel1_', RP = 'UcSimulacaoSntRefinPortabilidade_FIJanela1_FIJanelaPanel1_';
      const GP = 'JnSimulacao_' + SP + 'grdCondicoes', GR = 'JnRefinRenegPortabilidade_' + RP + 'grdCondicoes';
      for (const t of grade(GP)) { const quer = t.cod === String(o.port); if (t.marcada !== quer) await clica(() => q('#' + t.ckId), 40000); }
      if (!grade(GP).some(t => t.cod === String(o.port) && t.marcada)) throw new Error('tabela de port ' + o.port + ' não ficou marcada'); mk('port ' + o.port);
      await btn(RP + 'UcBtnCalc_btnCalcular', 120000); await ate(() => grade(GR).length, 20000);
      const rr = grade(GR).find(t => t.cod === String(o.refin)); if (!rr) throw new Error('tabela de refin ' + o.refin + ' não apareceu');
      if (fam(rr.nome) !== fam((grade(GP).find(t => t.cod === String(o.port)) || {}).nome)) throw new Error('refin ' + o.refin + ' não é da mesma família da port');
      if (o.trocoMin && rr.cliente + 0.01 < +o.trocoMin) throw new Error('troco caiu para ' + brl(rr.cliente) + ' (esperado ' + brl(o.trocoMin) + ')');
      for (const t of grade(GR)) { const quer = t.cod === String(o.refin); if (t.marcada !== quer) await clica(() => q('#' + t.ckId), 40000); }
      if (!grade(GR).some(t => t.cod === String(o.refin) && t.marcada)) throw new Error('tabela de refin ' + o.refin + ' não ficou marcada'); mk('refin ' + o.refin + ' troco ' + brl(rr.cliente));
      if (!o.gravar) return { ok: 1, pronto: 1, gravado: false, troco: rr.cliente, tempos: TT };
      await btn('JnBotoes_UcBotoes_btnGravar', 180000); mk('gravar');
      await esp(2500);
      const txt0 = document.body.innerText; const nums = [...new Set((txt0.match(/\b98\d{7}\b/g) || []))];
      const msgs = [...document.querySelectorAll('[id*="lblMensagem"],[id*="Mensagem"],[class*="erro"],[class*="Erro"],.validation-summary-errors')].map(e => e.innerText.trim()).filter(Boolean).slice(0, 6);
      const out = { ok: nums.length ? 1 : 0, gravado: !!nums.length, propostas: nums, alertas, msgs, troco: rr.cliente, tempos: TT, url: location.pathname };
      W.__c6gravRes = out; return out;
    } catch (e) { const out = { ok: 0, erro: String((e && e.message) || e), alertas, tempos: TT }; W.__c6gravRes = out; return out; }
    finally { setTimeout(() => { W.alert = a0; W.confirm = c0; }, 60000); }
  };
})();
