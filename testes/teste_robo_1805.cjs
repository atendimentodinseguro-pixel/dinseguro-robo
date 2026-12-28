// Teste da 18.05: a aba do C6 solta o filtro por nome depois da vigia do AVERBE JÁ. uso: node testes/teste_robo_1805.cjs   (CORE=<arquivo> testa outra cópia)
const fs = require('fs'), path = require('path'); const s = fs.readFileSync(process.env.CORE || path.join(__dirname, '..', 'dinseguro-core.js'), 'utf8');
let ok = 0, er = 0; const T = (n, c, i) => { if (c) ok++; else { er++; console.log('ERRO:', n, i === undefined ? '' : i); } };
const bloco = s.split('/* 1805-INI */')[1].split('/* 1805-FIM */')[0]; const solta = new Function(bloco + '; return solta1805;')();
const base = { off: 0, sel: 'Nr. Proposta', txt: '', temBt: true, temNr: true, n: 0 };
const D = m => solta(Object.assign({}, base, m));

// a decisão
T('estado normal (Nr. Proposta, campo vazio) → segue como era', D({}) === 'segue');
T('busca em Nome Cliente com o nome do cliente → volta o seletor', D({ sel: 'Nome Cliente', txt: 'FULANO DE TAL' }) === 'seletor');
T('busca em Nome Cliente com o campo vazio → volta o seletor também', D({ sel: 'Nome Cliente', txt: '' }) === 'seletor');
T('outro tipo de busca (CPF) → volta o seletor', D({ sel: 'CPF', txt: '123' }) === 'seletor');
T('seletor já em Nr. Proposta e sobrou texto (o nome ou um número) → limpa e pesquisa', D({ txt: 'FULANO DE TAL' }) === 'limpa' && D({ txt: '980000001' }) === 'limpa');
T('campo só com espaços conta como vazio', D({ txt: '   ' }) === 'segue');
T('3 trocas de seletor sem pegar → para de tentar (segue como era)', D({ sel: 'Nome Cliente', txt: 'X', n: 3 }) === 'segue' && D({ sel: 'Nome Cliente', txt: 'X', n: 2 }) === 'seletor');
T('o seletor não tem a opção Nr. Proposta → não mexe', D({ sel: 'Nome Cliente', txt: 'X', temNr: false }) === 'segue');
T('sem o botão de pesquisar → não mexe', D({ sel: 'Nome Cliente', txt: 'X', temBt: false }) === 'segue' && D({ txt: 'X', temBt: false }) === 'segue');
T('sem o seletor ou sem o campo na tela → não mexe', D({ sel: null }) === 'segue' && D({ txt: null }) === 'segue');
T('v1805_off = 1 → como era, sempre', D({ off: 1, sel: 'Nome Cliente', txt: 'X' }) === 'segue' && D({ off: 1, txt: 'X' }) === 'segue');
T('entrada vazia ou quebrada → segue', solta(null) === 'segue' && solta(undefined) === 'segue' && solta({}) === 'segue');

// a sequência real depois de uma vigia: Nome Cliente + nome → seletor → (seletor em Nr. Proposta, nome ainda no campo) → limpa → (campo vazio) → segue
{ let tela = { sel: 'Nome Cliente', txt: 'FULANO DE TAL' }, n = 0; const passos = [];
  for (let i = 0; i < 4; i++) { const p = D(Object.assign({ n }, tela)); passos.push(p); if (p === 'seletor') { n++; tela.sel = 'Nr. Proposta'; } else if (p === 'limpa') { tela.txt = ''; n = 0; } }
  T('depois da vigia: seletor → limpa → segue → segue', passos.join(',') === 'seletor,limpa,segue,segue', passos.join(',')); }
// tela em que a troca do seletor não pega: tenta 3 vezes e desiste
{ let n = 0; const passos = []; for (let i = 0; i < 5; i++) { const p = D({ sel: 'Nome Cliente', txt: 'X', n }); passos.push(p); if (p === 'seletor') n++; }
  T('seletor que não troca: 3 tentativas e depois segue', passos.join(',') === 'seletor,seletor,seletor,segue,segue', passos.join(',')); }

// o encaixe no relógio da esteira: um bloco À FRENTE do 16.24, que fica letra por letra como era
const V16 = "if (!st && !ativos.length && ag33 - tRef > 4 * 60000) { sessionStorage.setItem('dins_c6_ref', String(ag33)); sessionStorage.setItem('dins_c6_pg', '0'); sessionStorage.removeItem('dins_c6_pg1');";
const i16 = s.indexOf(V16), i05 = s.indexOf("if (!st && !ativos.length && ag33 - tRef > 4 * 60000) { try { const s05 ="); const tr = s.slice(i05, i16);
T('o 16.24 continua letra por letra, 1 vez', i16 > 0 && s.split(V16).length === 2);
T('o bloco novo existe 1 vez e vem logo antes do 16.24', i05 > 0 && i05 < i16 && i16 - i05 < 2600 && s.split("{ try { const s05 =").length === 2, i16 - i05);
T('o bloco novo fecha antes do 16.24 (chaves casadas)', (tr.match(/\{/g) || []).length === (tr.match(/\}/g) || []).length, [(tr.match(/\{/g) || []).length, (tr.match(/\}/g) || []).length]);
T('usa os mesmos três controles da rotina de documento e da vigia', tr.includes("#ctl00_Cph_AprCons_cbxPesquisaPor_CAMPO") && tr.includes("#ctl00_Cph_AprCons_txtPesquisa_CAMPO") && tr.includes("#btnPesquisar_txt"));
T("'seletor': troca o seletor, avisa a página e volta sem marcar a releitura", /if \(p05 === 'seletor'\) \{[^}]*s05\.value = 'Nr\. Proposta'; s05\.dispatchEvent\(new Event\('change', \{ bubbles: true \}\)\); return; \}/.test(tr) && !/if \(p05 === 'seletor'\) \{[^}]*dins_c6_ref/.test(tr));
T("'limpa': marca a releitura, zera a página, limpa o campo e clica em Pesquisar", /if \(p05 === 'limpa'\) \{[^}]*'dins_c6_ref'[^}]*'dins_c6_pg', '0'[^}]*t05\.value = ''; setTimeout\(\(\) => b05\.click\(\), 300\); return; \}/.test(tr));
T('a chave de desligar é lida', tr.includes("off: +GM_getValue('v1805_off', 0)"));
T('o 16.24 de sempre vem depois (rótulo Nr. Proposta: e Atualizar)', s.indexOf('/^Nr\\. Proposta:$/', i16) > i16 && s.indexOf('/^Atualizar$/i', i16) > i16);
T('nada de Cancelar, Reprova, Gravar ou link de atividade no trecho novo', !/Cancel|Reprov|Gravar|AVERBE/i.test(tr.replace(/\/\* 18\.05:[^*]*\*\//, '')));
T('o teste da 17.90 continua valendo (a leitura da esteira não mudou)', s.includes("if (!st && !ativos.length && ag33 - tRef > 4 * 60000) { sessionStorage.setItem('dins_c6_ref', String(ag33));") && s.includes("GM_setValue('esteira_c62', C); GM_setValue('esteira_c62_t', tRef);"));
T('a vigia em si não mudou (pesquisar por Nome Cliente continua igual)', s.includes("const pesquisar = nome => { if (sel.value !== 'Nome Cliente') { sel.value = 'Nome Cliente'; sel.dispatchEvent(new Event('change', { bubbles: true })); return; } txt.value = nome; setTimeout(() => bt.click(), 300); };"));
T('versão 18.05 e a 18.04 continua marcada', /const VERSAO = '18\.05';/.test(s) && s.includes("const VERSAO_18_04 = '18.04';") && s.includes("const VERSAO_18_03 = '18.03';"));
console.log('18.05: ' + ok + ' certos · ' + er + ' errados'); process.exit(er ? 1 : 0);
