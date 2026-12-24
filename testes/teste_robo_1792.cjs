/* 17.92: documento do C6 — "Este arquivo já está adicionado para Anexação." O robô não põe mais o mesmo arquivo duas vezes na janela
   de upload, não adiciona de novo o que já está na lista e guarda o aviso do C6 antes de cada Adicionar. Roda os trechos reais do
   dinseguro-core.js numa janela de upload de mentira. Dados falsos.
   Uso: node testes/teste_robo_1792.cjs [arquivo]  — o arquivo opcional serve para testar o teste com defeito plantado. */
const fs = require('fs'); const core = fs.readFileSync(process.argv[2] || __dirname + '/../dinseguro-core.js', 'utf8');
const corta = (a, b) => { const i = core.indexOf(a), f = core.indexOf(b, i); if (i < 0 || f < 0) throw new Error('trecho não achado: ' + a); return core.slice(i, f + b.length); };
const BLOCO = corta('/* 1792-ARQ-INI */', '/* 1792-ARQ-FIM */');
const { semDup, jaNaLista, avJa, pend, poe } = new Function(BLOCO + '; return { semDup: semDup1792, jaNaLista: jaNaLista1792, avJa: avJa1792, pend: pend1792, poe: poeArqs1792 };')();
let bad = 0, bons = 0; const T = (n, c, x) => { console.log((c ? 'ok   ' : 'ERRO ') + n, c ? '' : JSON.stringify(x)); if (c) bons++; else bad++; };
const AVISO = 'Este arquivo já está adicionado para Anexação.';
const arq = (nome, size) => ({ name: nome, size: size || 50000 });

// ───── a janela de upload de mentira ─────
// O "C6" guarda a lista de arquivos pendentes; cada Adicionar recarrega a janela (janela nova = aviso do navegador de verdade outra vez);
// arquivo com nome que já está na lista é recusado com a caixa de aviso. modo 'clique': o aviso sai na janela onde se clicou;
// modo 'carga': o aviso sai na janela nova, ao carregar (não dá para calar antes).
const mundo = (o = {}) => { let lidas = 0; const S = { lista: [...(o.lista || [])], avisos: [], nativos: 0, cliques: 0, relogio: 1000000, logs: [], calou: 0, postos: [], eventos: [] };
  const nova = () => { const d = { nativo: !o.calado, input: { files: null, dispatchEvent: e => { S.eventos.push(e.type + (d.input.files && d.input.files.length === 1 ? '' : '!semArquivo')); } } };
    Object.defineProperty(d, 'body', { get: () => { lidas++; const some = o.leituras > 0 && lidas > o.leituras; return o.semCorpo ? null : { innerText: 'Upload de Arquivos  Adicionar  Anexar  ' + (o.anexados || []).map(n => n + '  Anexado').join('  ') + '  ' + (some ? [] : S.lista).map(n => (o.semNome ? '' : n + '  ') + (o.palavra || 'Pendente')).join('  ') }; } });
    d.querySelector = sel => (sel === 'input[type=file]' && !o.semCampo) ? d.input : null; return d; };
  let jan = nova(); const avisa = (d, m) => { if (d.nativo) S.nativos++; else S.avisos.push({ t: S.relogio, m }); };
  const X = { arqs: o.arqs, on: o.on !== false, num: '980000001', upD: () => jan, botao: d => (o.semBotao ? null : { d }),
    clica: b => { S.cliques++; const f = b.d.input.files && b.d.input.files[0]; const nome = String((f && f.name) || ''); S.postos.push(nome);
      if (S.lista.some(x => x.toLowerCase() === nome.toLowerCase())) { if (o.modo === 'carga') { jan = nova(); avisa(jan, AVISO); } else { avisa(b.d, AVISO); jan = nova(); } }
      else { S.lista.push(nome); jan = nova(); } },
    semAviso: () => { S.calou++; jan.nativo = false; }, avs: () => S.avisos, agora: () => S.relogio, log: m => S.logs.push(String(m)),
    esp: async ms => { S.relogio += ms; }, ate: async (fn, ms, pa) => { const fim = S.relogio + ms; while (S.relogio < fim) { const v = fn(); if (v) return v; S.relogio += (pa || 300); } return null; },
    novoDT: () => { const L = []; return { items: { add: f => L.push(f) }, get files() { return L; } }; }, ev: tp => ({ type: tp }) };
  return { S, X, t0: S.relogio }; };
const roda = async o => { const M = mundo(o); const r = await poe(M.X); return { r, S: M.S, seg: Math.round((M.S.relogio - M.t0) / 1000) }; };

(async () => {
  // ───── 1. as funções pequenas ─────
  const A = arq('documento-1.jpg'), B = arq('documento-2.jpg');
  T('mesmo arquivo duas vezes vira um só', semDup([A, A]).length === 1 && semDup([A, A])[0] === A);
  T('dois arquivos diferentes ficam os dois, na ordem', semDup([A, B]).length === 2 && semDup([A, B])[0] === A && semDup([A, B])[1] === B);
  T('mesmo nome com tamanho diferente não é o mesmo arquivo', semDup([arq('documento-1.jpg', 100), arq('documento-1.jpg', 200)]).length === 2);
  T('nome igual com maiúscula/minúscula e mesmo tamanho é o mesmo', semDup([arq('Documento-1.JPG', 9), arq('documento-1.jpg', 9)]).length === 1);
  T('lista vazia, nula ou com buraco não quebra', semDup([]).length === 0 && semDup(null).length === 0 && semDup([null, A, undefined]).length === 1);
  T('nome já na lista da janela: acha (sem ligar para maiúsculas)', jaNaLista('Upload de Arquivos  DOCUMENTO-1.JPG  Pendente', 'documento-1.jpg') === true);
  T('outro arquivo na lista: não confunde', jaNaLista('Upload  documento-1.jpg  Pendente', 'documento-2.jpg') === false && jaNaLista('Upload  documento-1.pdf  Pendente', 'documento-1.jpg') === false);
  T('janela sem texto ou nome vazio/curto: não acha', jaNaLista('', 'documento-1.jpg') === false && jaNaLista(null, 'documento-1.jpg') === false && jaNaLista('a.j Pendente', '') === false && jaNaLista('x.j Pendente', 'x.j') === false);
  T('nome na janela mas nada Pendente: não é arquivo na fila', jaNaLista('Upload  documento-1.jpg  Aguardando', 'documento-1.jpg') === false && jaNaLista('Upload  documento-1.jpg', 'documento-1.jpg') === false);
  T('janela que mostra algum Anexado (anexo antigo): não pula, mesmo com o nome e um Pendente', jaNaLista('Upload  documento-1.jpg  Anexado  documento-2.jpg  Pendente', 'documento-2.jpg') === false && jaNaLista('Upload  documento-1.jpg  Anexado', 'documento-1.jpg') === false);
  T('o botão Anexar da janela não é confundido com Anexado', jaNaLista('Upload de Arquivos  Adicionar  Anexar  documento-1.jpg  Pendente', 'documento-1.jpg') === true);
  T('só o Pendente, sem o nome do arquivo: não pula', jaNaLista('Upload  outro.pdf  Pendente', 'documento-1.jpg') === false);
  T('aviso do C6 depois do clique: reconhece (com e sem acento)', avJa([{ t: 100, m: AVISO }], 100) === true && avJa([{ t: 100, m: 'Este arquivo ja esta adicionado para Anexacao.' }], 50) === true);
  T('aviso de antes do clique não conta', avJa([{ t: 99, m: AVISO }], 100) === false);
  T('outro aviso do C6 não conta', avJa([{ t: 200, m: '1 arquivo foi anexado com sucesso' }], 100) === false && avJa([{ t: 200, m: 'O registro está sendo utilizado' }], 100) === false);
  T('lista de avisos vazia ou estragada não quebra', avJa(null, 0) === false && avJa(undefined, 0) === false && avJa([null, {}], 0) === false && avJa('x', 0) === false);
  T('conta os Pendente da janela', pend('a Pendente b pendente c') === 2 && pend('') === 0 && pend(null) === 0);

  // ───── 2. o cliente mandou UM arquivo ─────
  let V = await roda({ arqs: [A, A], on: false, modo: 'clique' });
  T('ANTES (chave desligada): o mesmo arquivo ia duas vezes e o C6 abria a caixa de aviso de verdade', V.S.cliques === 2 && V.S.nativos === 1 && V.S.calou === 0 && V.S.lista.length === 1, V.S);
  T('ANTES: e o robô ainda esperava 20 s pelo 2º arquivo', V.seg >= 22, V.seg);
  V = await roda({ arqs: [A, A], on: false, modo: 'carga' });
  T('ANTES, com o aviso saindo ao carregar a janela: a mesma caixa de verdade', V.S.cliques === 2 && V.S.nativos === 1, V.S);
  for (const modo of ['clique', 'carga']) { V = await roda({ arqs: [A, A], modo });
    T('AGORA (' + modo + '): o arquivo entra uma vez só, sem caixa de aviso nenhuma', V.S.cliques === 1 && V.S.nativos === 0 && V.S.avisos.length === 0 && V.S.lista.length === 1 && V.r.pus === 1 && V.r.ja === 0 && V.r.rec === 0 && !V.r.erro, { r: V.r, S: V.S });
    T('AGORA (' + modo + '): em 2 s, sem esperar os 20 s', V.seg <= 3, V.seg); }
  V = await roda({ arqs: [A] });
  T('um arquivo só na lista (como fica com a 17.92 ligada): 1 clique', V.S.cliques === 1 && V.r.pus === 1 && V.S.nativos === 0, V.S);

  // ───── 3. frente e verso ─────
  V = await roda({ arqs: [A, B] });
  T('dois arquivos: entram os dois, na ordem, sem aviso', V.S.cliques === 2 && V.S.postos.join() === 'documento-1.jpg,documento-2.jpg' && V.S.lista.length === 2 && V.S.nativos === 0 && V.r.pus === 2 && V.seg <= 5, { r: V.r, S: V.S, seg: V.seg });
  V = await roda({ arqs: [A, B], on: false });
  T('dois arquivos com a chave desligada: igual ao de antes (sem calar aviso)', V.S.cliques === 2 && V.S.lista.length === 2 && V.S.calou === 0 && V.S.nativos === 0, V.S);
  V = await roda({ arqs: [A, B] });
  T('o aviso do C6 é calado ANTES de cada Adicionar (uma vez por arquivo)', V.S.calou === 2, V.S.calou);
  T('cada arquivo é posto no campo (um por vez) e a tela é avisada (input e change) antes do clique', V.S.eventos.join() === 'input,change,input,change', V.S.eventos);
  T('espera a tela entre um passo e outro (0,8 s depois de escolher, 1,2 s depois de adicionar)', V.seg === 4, V.seg);

  // ───── 4. o arquivo já ficou na lista numa tentativa anterior ─────
  for (const modo of ['clique', 'carga']) { V = await roda({ arqs: [A, B], lista: ['documento-1.jpg', 'documento-2.jpg'], modo });
    T('os dois já na lista (' + modo + '): não adiciona de novo, sem clique e sem caixa de aviso', V.S.cliques === 0 && V.S.nativos === 0 && V.r.pus === 0 && V.r.ja === 2 && !V.r.erro && V.S.lista.length === 2, { r: V.r, S: V.S });
    T('…e deixa escrito no diário, com o nome do arquivo', V.S.logs.length === 2 && /17\.92: o arquivo "documento-1\.jpg" já está na lista da janela de upload da proposta 980000001/.test(V.S.logs[0]), V.S.logs); }
  V = await roda({ arqs: [A, B], lista: ['documento-1.jpg'] });
  T('só o 1º já na lista: pula o 1º e adiciona o 2º', V.S.cliques === 1 && V.S.postos.join() === 'documento-2.jpg' && V.S.lista.length === 2 && V.r.pus === 1 && V.r.ja === 1 && V.S.nativos === 0, { r: V.r, S: V.S });
  V = await roda({ arqs: [A, B], lista: ['documento-1.jpg', 'documento-2.jpg'], on: false, modo: 'clique' });
  T('ANTES: com os dois já na lista eram 2 caixas de aviso de verdade e 40 s de espera', V.S.cliques === 2 && V.S.nativos === 2 && V.seg >= 40, { S: V.S, seg: V.seg });
  // a janela não mostra o nome do arquivo (só "Pendente"): o robô tenta, o C6 recusa, e o aviso é guardado em vez de abrir a caixa
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'], semNome: true, modo: 'clique' });
  T('janela sem o nome do arquivo: o aviso do C6 é GUARDADO (não abre a caixa) e o robô segue sem esperar 20 s', V.S.cliques === 1 && V.S.nativos === 0 && V.S.avisos.length === 1 && V.r.rec === 1 && V.r.pus === 1 && !V.r.erro && V.seg <= 3, { r: V.r, S: V.S, seg: V.seg });
  T('…e o diário diz que o C6 avisou', V.S.logs.some(x => /17\.92: o C6 avisou que "documento-1\.jpg" já está adicionado na proposta 980000001/.test(x)), V.S.logs);
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'], semNome: true, modo: 'carga' });
  T('LIMITE CONHECIDO: janela sem o nome E aviso saindo ao carregar → a caixa ainda abre (não há como calar antes); o robô segue depois dos 20 s', V.S.nativos === 1 && V.r.pus === 1 && !V.r.erro && V.seg >= 20, { r: V.r, S: V.S, seg: V.seg });

  // ───── 5. não clica em Anexar sem ter o que anexar ─────
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'], leituras: 2 });   // a janela mostra a lista só nas 2 primeiras leituras (as da conferência do nome); depois, vazia
  T('pulou o arquivo e, no fim, a janela não mostra mais nada Pendente: ERRO, para não clicar em Anexar à toa', !!V.r.erro && /nenhum arquivo Pendente — não cliquei em Anexar/.test(V.r.erro) && V.S.cliques === 0, V.r);
  V = await roda({ arqs: [A, B], lista: ['documento-1.jpg'], leituras: 2 });
  T('pulou um, adicionou o outro e a janela não mostra Pendente: segue (adicionou algo — quem confere é o passo do Anexar, como antes)', !V.r.erro && V.r.pus === 1 && V.r.ja === 1 && V.S.cliques === 1, V.r);
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'] });
  T('pulou o arquivo e ele continua Pendente na janela: segue para o Anexar', !V.r.erro && V.r.pus === 0 && V.r.ja === 1 && V.S.cliques === 0, V.r);
  V = await roda({ arqs: [A, B], lista: ['documento-1.jpg'], palavra: 'Aguardando' });
  T('nome na janela sem a palavra Pendente: não pula — tenta como antes, com o aviso guardado, e segue', !V.r.erro && V.S.cliques === 2 && V.r.pus === 2 && V.r.rec === 1 && V.r.ja === 0 && V.S.nativos === 0, { r: V.r, S: V.S });
  // anexo ANTIGO com o mesmo nome (o banco pediu o documento de novo): o arquivo novo tem que entrar
  V = await roda({ arqs: [A], anexados: ['documento-1.jpg'] });
  T('anexo antigo com o mesmo nome na janela (Anexado): o arquivo novo É adicionado', V.S.cliques === 1 && V.r.pus === 1 && V.r.ja === 0 && V.r.rec === 0 && V.S.lista.length === 1 && V.S.nativos === 0 && !V.r.erro, { r: V.r, S: V.S });
  V = await roda({ arqs: [A, B], anexados: ['rg-antigo.jpg'], lista: ['documento-1.jpg'], modo: 'clique' });
  T('janela com anexo antigo E o arquivo já Pendente: não pula (não dá para ter certeza) — tenta, o C6 recusa e o aviso é guardado', V.S.cliques === 2 && V.r.rec === 1 && V.r.pus === 2 && V.S.nativos === 0 && V.S.lista.length === 2 && !V.r.erro, { r: V.r, S: V.S });
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'], semNome: true, on: false, calado: true });
  T('com a chave desligada o aviso guardado por outra rotina não muda nada: espera os 20 s como antes', V.r.rec === 0 && V.r.pus === 1 && V.seg >= 20 && V.S.logs.length === 0, { r: V.r, seg: V.seg });
  V = await roda({ arqs: [A], lista: ['documento-1.jpg'], palavra: 'Aguardando', on: false });
  T('com a chave desligada essa conferência não existe', !V.r.erro && V.S.cliques === 1, V.r);

  // ───── 6. erros de tela, como antes ─────
  V = await roda({ arqs: [A, B], semCampo: true });
  T('sem o campo de arquivo: o mesmo erro de antes, sem clicar', V.r.erro === 'o campo de arquivo sumiu da janela de upload' && V.S.cliques === 0, V.r);
  V = await roda({ arqs: [A, B], semBotao: true });
  T('sem o botão Adicionar: o mesmo erro de antes', V.r.erro === 'o botão Adicionar não apareceu na janela de upload' && V.S.cliques === 0, V.r);
  V = await roda({ arqs: [], on: true });
  T('sem arquivo nenhum: não faz nada', V.S.cliques === 0 && V.r.pus === 0 && !V.r.erro, V.r);

  // ───── 7. o que o trecho NÃO faz ─────
  T('nunca Excluir, nunca Anexar/Aprova/Gravar daqui, nenhum clique direto, nada de rede nem de memória do robô', !/Excluir|Aprova|Gravar|\.click\(|fetch\(|GM_|location\.|sessionStorage|localStorage/.test(BLOCO.replace(/\/\*[\s\S]*?\*\//g, '')));
  T('o único botão procurado é o Adicionar', (BLOCO.match(/X\.botao\(/g) || []).length === 1 && /X\.botao\(up, \/\^Adicionar\$\/i\)/.test(BLOCO));
  T('cala o aviso antes do clique (ordem no código)', BLOCO.indexOf('if (X.on) X.semAviso();') > 0 && BLOCO.indexOf('if (X.on) X.semAviso();') < BLOCO.indexOf('X.clica(ad);'));

  // ───── 8. encaixe no robô ─────
  T('um arquivo só não é mais repetido (só com a chave desligada)', core.includes("const on92 = !+GM_getValue('v1792_off', 0); if (arqs.length === 1 && !on92) arqs.push(arqs[0]);") && !core.includes('} if (arqs.length === 1) arqs.push(arqs[0]);'));
  T('a rotina do documento chama o trecho novo, uma vez, com as peças de sempre', (core.match(/await poeArqs1792\(\{/g) || []).length === 1 && core.includes("const R92 = await poeArqs1792({ arqs, on: on92, num, upD: upD49, botao: botao27, clica: clica27, semAviso: semAviso27, avs: () => W.__av27, esp: esp27, ate: ate27, agora: () => Date.now(),") && core.includes("if (R92.erro) return { r: 'erro', d: R92.erro };"));
  T('o laço antigo saiu da rotina', !core.includes("for (const f of arqs) { up = upD49();"));
  T('depois de pôr os arquivos a rotina segue igual: pega a janela, cala o aviso e clica em Anexar', /if \(R92\.erro\) return \{ r: 'erro', d: R92\.erro \};[^\n]*\n\s*up = upD49\(\); semAviso27\(\); const an = botao27\(up, \/\^Anexar\$\/i\);/.test(core));
  T('o trecho fica antes da rotina que o usa', core.indexOf('/* 1792-ARQ-FIM */') < core.indexOf('const parteB27 = async') && core.indexOf('/* 1792-ARQ-INI */') > core.indexOf("if (location.host === 'c6.c6consig.com.br' && window.top === window)"));
  T('versão', /const VERSAO(_17_92)? = '17\.92';/.test(core) && core.includes("const VERSAO_17_91 = '17.91';") && /GM v1792_off = 1 desliga/.test(core) && (core.match(/globalThis\.__ver1790 = VERSAO;/g) || []).length === 1);

  console.log('\n17.92: ' + bons + ' certos · ' + bad + ' errados'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('ERRO no teste: ' + (e && e.stack || e)); process.exit(1); });
