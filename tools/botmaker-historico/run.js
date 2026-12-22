/* Extração do histórico do Botmaker — monta as conversas novas na pasta LOTE BOTMAKER (roda na aba go.botmaker.com/robots.txt, depois do bmg.js).
   Entradas na janela: __root (pasta LOTE BOTMAKER), __msgs (mensagens novas), __old { chatId: [mensagens antigas] }, __chats { chatId: dados }, __listas (as 8 listas do índice antigo).
   Passos: BMX.prepara() → await BMX.mapaAntigo() → await BMX.midia() → await BMX.gera() → await BMX.indice(). Cada passo deixa o andamento em BMX.st. Nada é apagado. */
(function () {
  const BMG = window.BMG; const fmt = BMG.fmt;
  const X = window.BMX = { st: { fase: 'parado' }, convs: [], mapa: {}, imgs: {}, falhas: [] };
  const ordena = (a, b) => a.creationTime < b.creationTime ? -1 : a.creationTime > b.creationTime ? 1 : 0;
  const texto = async (dir, nome) => { try { return await (await (await dir.getFileHandle(nome)).getFile()).text(); } catch (e) { return null; } };
  const grava = async (dir, nome, dado) => { const fh = await dir.getFileHandle(nome, { create: true }); const w = await fh.createWritable(); await w.write(dado); await w.close(); };
  const urlsDe = L => { const o = []; for (const m of L) { const u = m.content && m.content.media && m.content.media.url; if (u) o.push({ u, m }); } return o; };

  // 1) junta mensagens novas + antigas por conversa e acha a linha de cada conversa no índice antigo (mesmo telefone e mesma 1ª mensagem)
  X.prepara = () => {
    const st = X.st = { fase: 'preparando' };
    const porChat = new Map(); const poe = m => { const id = m.chat && m.chat.chatId; if (!id || !m.id) return; if (!porChat.has(id)) porChat.set(id, new Map()); porChat.get(id).set(m.id, m); };
    for (const m of window.__msgs) poe(m); for (const id of Object.keys(window.__old || {})) for (const m of window.__old[id]) poe(m);
    const comNova = new Set(window.__msgs.map(m => m.chat && m.chat.chatId).filter(Boolean));
    const porTel = new Map(); const usados = new Set();
    window.__listas.forEach((L, li) => L.forEach((e, ei) => { usados.add(String(e.arq).toLowerCase()); if (!porTel.has(e.tel)) porTel.set(e.tel, []); porTel.get(e.tel).push({ e, li, ei, usado: false }); }));
    const convs = []; const s = { total: 0, continuam: 0, novas: 0, igualAoAntigo: 0, menorQueAntigo: 0, antigaSemHistorico: 0 };
    const ids = [...comNova].sort();
    for (const id of ids) {
      const L = [...porChat.get(id).values()].sort(ordena); const c = (window.__chats || {})[id] || {};
      const tel = String(L[0].chat.contactId || ''); const nome = ((c.firstName || '') + ' ' + (c.lastName || '')).trim(); const ini = fmt(L[0].creationTime);
      const cand = porTel.get(tel) || []; let ant = cand.find(x => !x.usado && x.e.ini === ini) || null;
      if (ant && L.length < ant.e.n) { s.menorQueAntigo++; ant = null; }   // nunca troca um arquivo por outro com menos mensagens
      const criadaAntes = c.creationTime && Date.parse(c.creationTime) < Date.parse('2026-12-01T03:00:00.000Z'); if (!ant && criadaAntes && !(window.__old || {})[id]) s.antigaSemHistorico++;
      let arq;
      if (ant) { ant.usado = true; arq = ant.e.arq; if (L.length === ant.e.n) s.igualAoAntigo++; s.continuam++; }
      else { const base = BMG.arq(nome, tel); arq = base; let k = 2; while (usados.has(arq.toLowerCase())) arq = base + ' (' + (k++) + ')'; usados.add(arq.toLowerCase()); s.novas++; }
      convs.push({ id, arq, nome, tel, canal: String(L[0].chat.channelId || ''), tags: (c.tags || []).slice().sort(), msgs: L, ant, midia: {}, img: {} });
      s.total++;
    }
    X.convs = convs; Object.assign(st, s, { fase: 'preparado', mensagens: convs.reduce((a, c) => a + c.msgs.length, 0) }); return st;
  };

  // 2) conversas que já tinham arquivo: reaproveita a mídia antiga (lê a página antiga e casa, na ordem, com as mensagens antigas que têm mídia)
  X.mapaAntigo = async () => {
    const st = X.st; st.fase = 'lendo páginas antigas'; st.antLidas = 0; st.antCasadas = 0; st.antNaoCasou = 0;
    const dH = await window.__root.getDirectoryHandle('conversas-html');
    const re = /<img loading="lazy" src="([^"]+)"|<video controls preload="metadata" src="([^"]+)"|<audio controls preload="none" src="([^"]+)"|<a class="f" href="([^"]+)"/g;
    for (const c of X.convs) { if (!c.ant) continue; const fimAnt = Date.parse(c.ant.e.fimIso); const meus = urlsDe(c.msgs.filter(m => Date.parse(m.creationTime) <= fimAnt)); if (!meus.length) continue;
      const h = await texto(dH, c.arq + '.html'); st.antLidas++; if (!h) { st.antNaoCasou++; continue; }
      // casa por tipo (imagem, vídeo, áudio, arquivo), na ordem de cada tipo: mensagens do mesmo segundo podem estar em outra ordem na página antiga
      const ant = { image: [], video: [], audio: [], file: [] }; let m; re.lastIndex = 0; while ((m = re.exec(h))) (m[1] ? ant.image : m[2] ? ant.video : m[3] ? ant.audio : ant.file).push(m[1] || m[2] || m[3] || m[4]);
      const meusT = { image: [], video: [], audio: [], file: [] }; for (const x of meus) (meusT[x.m.content.type] || meusT.file).push(x);
      let casou = 0, falhou = 0; for (const k of Object.keys(ant)) { if (ant[k].length !== meusT[k].length) { falhou += meusT[k].length; continue; } meusT[k].forEach((x, i) => { const s = ant[k][i]; if (s.startsWith('../')) { let p = s.slice(3); try { p = decodeURIComponent(p); } catch (e) {} c.midia[x.u] = p; if (!X.mapa[x.u]) X.mapa[x.u] = p; casou++; } }); }
      if (falhou) st.antNaoCasou++; else st.antCasadas++; }
    st.fase = 'páginas antigas lidas'; return st;
  };

  const slug = t => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 80);
  const tituloDaUrl = u => { try { const b = decodeURIComponent(new URL(u).pathname.split('/').pop()); const sem = b.replace(/\.[A-Za-z0-9]{2,5}$/, ''); const b64 = sem.split('-').pop().replace(/-/g, '+').replace(/_/g, '/'); const bin = atob(b64); const u8 = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u8[i] = bin.charCodeAt(i); return new TextDecoder('utf-8', { fatal: true }).decode(u8); } catch (e) { return ''; } };
  const extDe = (u, tipo, mime) => { let e = ''; try { e = (new URL(u).pathname.split('.').pop() || '').toLowerCase(); } catch (x) {} if (!/^[a-z0-9]{2,5}$/.test(e)) e = ({ image: 'jpeg', video: 'mp4', audio: 'ogg', file: 'pdf' })[tipo] || 'bin'; return e; };
  // imagem → JPEG de no máximo 900 x 1200 para ir dentro do PDF
  X.jpeg = async blob => { try { const bmp = await createImageBitmap(blob); const k = Math.min(1, 900 / bmp.width, 1200 / bmp.height); const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k)); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(bmp, 0, 0, w, h); if (bmp.close) bmp.close(); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.75)); return { w, h, data: new Uint8Array(await b.arrayBuffer()) }; } catch (e) { return null; } };

  // 3) baixa a mídia que ainda não está na pasta
  X.midia = async () => {
    const st = X.st; st.fase = 'baixando mídia'; const root = window.__root; const dM = await root.getDirectoryHandle('midia'); const dV = await root.getDirectoryHandle('videos-padrao');
    const padrao = new Map(); let maxN = 0; for await (const nome of dV.keys()) { const m = /^(\d{3})-(.+)\.mp4$/i.exec(nome); if (m) { padrao.set(m[2].toLowerCase(), nome); maxN = Math.max(maxN, +m[1]); } }
    const fila = new Map(); const usos = new Map();
    for (const c of X.convs) for (const { u, m } of urlsDe(c.msgs)) { usos.set(u, (usos.get(u) || 0) + 1); if (c.midia[u] || X.mapa[u]) continue; if (!fila.has(u)) fila.set(u, { u, tipo: m.content.type, de: m.from }); }
    X.usos = usos; const itens = [...fila.values()]; st.midiaTotal = itens.length; st.midiaFeita = 0; st.midiaFalhou = 0; st.midiaReaproveitada = 0; let seq = +(X.seq || 0);
    let i = 0; const trab = async () => { while (i < itens.length && !X.parar) { const it = itens[i++]; try {
        let loc = '';
        if (it.tipo === 'video' && it.de !== 'user') { const sl = slug(tituloDaUrl(it.u)) || 'video'; const ja = padrao.get(sl.toLowerCase()); if (ja) { X.mapa[it.u] = 'videos-padrao/' + ja; st.midiaReaproveitada++; st.midiaFeita++; continue; } const nome = String(++maxN).padStart(3, '0') + '-' + sl + '.mp4'; padrao.set(sl.toLowerCase(), nome); const r = await fetch(it.u); if (!r.ok) throw new Error('HTTP ' + r.status); await grava(dV, nome, await r.blob()); loc = 'videos-padrao/' + nome; }
        else { const r = await fetch(it.u); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.blob(); const nome = 'dez26-' + (ROTULO[it.tipo] || 'file') + '-' + String(++seq).padStart(5, '0') + '.' + extDe(it.u, it.tipo); await grava(dM, nome, b); loc = 'midia/' + nome; if (it.tipo === 'image') { const j = await X.jpeg(b); if (j) X.imgs[it.u] = j; } }
        X.mapa[it.u] = loc; st.midiaFeita++;
      } catch (e) { st.midiaFalhou++; st.midiaFeita++; X.falhas.push('mídia ' + it.tipo + ': ' + String(e && e.message || e).slice(0, 60)); } } };
    await Promise.all([trab(), trab(), trab(), trab()]); X.seq = seq;
    try { const dB = await root.getDirectoryHandle('dados-brutos'); await grava(dB, 'midia-dez26.json', JSON.stringify(X.mapa)); } catch (e) {}
    st.fase = 'mídia pronta'; return st;
  };
  const ROTULO = { image: 'image', video: 'video', audio: 'audio', file: 'file' };

  // 4) gera a página e o PDF de cada conversa
  X.gera = async (de, ate) => {
    const st = X.st; st.fase = 'gerando'; const root = window.__root; const dH = await root.getDirectoryHandle('conversas-html'); const dP = await root.getDirectoryHandle('conversas-pdf'); const dirs = {};
    const L = X.convs.slice(de || 0, ate || X.convs.length); st.gerTotal = L.length; st.gerFeitas = st.gerFeitas || 0; st.gerErros = st.gerErros || 0; st.paginas = st.paginas || 0;
    for (const c of L) { if (X.parar) break; if (c.feito) continue; try {
        for (const { u, m } of urlsDe(c.msgs)) { if (!c.midia[u] && X.mapa[u]) c.midia[u] = X.mapa[u]; if (m.content.type !== 'image' || c.img[u]) continue;
          if (X.imgs[u]) { c.img[u] = X.imgs[u]; continue; }
          const loc = c.midia[u]; if (!loc) continue; try { const [pasta, ...resto] = loc.split('/'); const d = dirs[pasta] || (dirs[pasta] = await root.getDirectoryHandle(pasta)); const f = await (await d.getFileHandle(resto.join('/'))).getFile(); const j = await X.jpeg(f); if (j) { c.img[u] = j; if ((X.usos && X.usos.get(u) || 0) > 2) X.imgs[u] = j; } } catch (e) {} }
        await grava(dH, c.arq + '.html', BMG.html(c)); const p = BMG.pdf(c); await grava(dP, c.arq + '.pdf', p.bytes); st.paginas += p.paginas; c.pags = p.paginas; c.feito = true; c.img = {}; st.gerFeitas++;
      } catch (e) { st.gerErros++; X.falhas.push('conversa ' + st.gerFeitas + ': ' + String(e && e.message || e).slice(0, 80)); } }
    st.fase = X.parar ? 'parado a pedido' : 'conversas geradas'; return st;
  };

  // 4b) igual ao gera, em várias filas ao mesmo tempo (6 filas: ~1,3 conversa por segundo). Quem falhar por disputa de arquivo fica sem "feito": rode de novo com 1 fila.
  X.geraPar = async nTrab => {
    const st = X.st; st.fase = 'gerando'; const root = window.__root; const dH = await root.getDirectoryHandle('conversas-html'); const dP = await root.getDirectoryHandle('conversas-pdf'); const dirs = {};
    const L = X.convs; st.gerTotal = L.length; st.gerFeitas = st.gerFeitas || 0; st.gerErros = st.gerErros || 0; st.paginas = st.paginas || 0; let i = 0;
    const trab = async () => { while (i < L.length && !X.parar) { const c = L[i++]; if (c.feito || c.fazendo) continue; c.fazendo = true; try {
        for (const { u, m } of urlsDe(c.msgs)) { if (!c.midia[u] && X.mapa[u]) c.midia[u] = X.mapa[u]; if (m.content.type !== 'image' || c.img[u]) continue;
          if (X.imgs[u]) { c.img[u] = X.imgs[u]; continue; }
          const loc = c.midia[u]; if (!loc) continue; try { const ps = loc.split('/'); let d = root; for (let k = 0; k < ps.length - 1; k++) { const ch = ps.slice(0, k + 1).join('/'); d = dirs[ch] || (dirs[ch] = await d.getDirectoryHandle(ps[k])); } const f = await (await d.getFileHandle(ps[ps.length - 1])).getFile(); const j = await X.jpeg(f); if (j) { c.img[u] = j; if ((X.usos && X.usos.get(u) || 0) > 2) X.imgs[u] = j; } } catch (e) { st.imgNaoLida = (st.imgNaoLida || 0) + 1; } }
        await grava(dH, c.arq + '.html', BMG.html(c)); const p = BMG.pdf(c); await grava(dP, c.arq + '.pdf', p.bytes); st.paginas += p.paginas; c.pags = p.paginas; c.feito = true; c.img = {}; st.gerFeitas++;
      } catch (e) { st.gerErros++; X.falhas.push('conversa: ' + String(e && e.message || e).slice(0, 80)); } c.fazendo = false; } };
    await Promise.all(Array.from({ length: nTrab || 4 }, trab)); st.fase = X.parar ? 'parado a pedido' : 'conversas geradas'; return st;
  };

  // histórico antigo de conversas que já existiam antes: vem dos dados brutos da própria pasta (dados-brutos/meses), sem usar a API
  X.antigoLocal = async ids => { const quer = new Set(ids); const porChat = {}; const dm = await (await window.__root.getDirectoryHandle('dados-brutos')).getDirectoryHandle('meses'); const nomes = []; for await (const n of dm.keys()) if (/^mensagens-(\d{4}-\d{2}|ultimos-3-dias)\.json$/.test(n)) nomes.push(n); nomes.sort();
    for (const n of nomes) { const f = await (await dm.getFileHandle(n)).getFile(); if (f.size < 10) continue; let j = JSON.parse(await f.text()); for (const m of j) { const id = m.chat && m.chat.chatId; if (id && quer.has(id)) (porChat[id] || (porChat[id] = [])).push(m); } j = null; await new Promise(r => setTimeout(r, 50)); }
    window.__old = window.__old || {}; for (const id of Object.keys(porChat)) window.__old[id] = (window.__old[id] || []).concat(porChat[id]); return { conversas: Object.keys(porChat).length, mensagens: Object.values(porChat).reduce((a, l) => a + l.length, 0) }; };

  // depois do mapaAntigo e da midia: vídeo enviado pelo robô/atendente tem o nome no próprio endereço, então o arquivo certo em videos-padrao sai do título e não da posição.
  // Motivo: a hora das mensagens só vai até o segundo e a API não devolve sempre na mesma ordem as mensagens do mesmo segundo; casar pela posição troca os vídeos de uma rajada entre si.
  // Arquivo (PDF) do robô mandado em rajada tem o mesmo problema: conferir pelo tamanho (baixar o endereço e comparar com os arquivos candidatos) e passar o certo em "certos" { url: 'midia/arquivo.pdf' }.
  X.acertaMidia = async certos => { const dV = await window.__root.getDirectoryHandle('videos-padrao'); const padrao = new Map(); for await (const n of dV.keys()) { const m = /^(\d{3})-(.+)\.mp4$/i.exec(n); if (m) padrao.set(m[2].toLowerCase(), 'videos-padrao/' + n); }
    const esperado = u => { const sl = slug(tituloDaUrl(u)); return sl ? padrao.get(sl.toLowerCase()) || '' : ''; }; let corrigidos = 0; const refazer = new Set();
    for (const c of X.convs) for (const { u, m } of urlsDe(c.msgs)) { let t = (certos || {})[u] || ''; if (!t && m.content.type === 'video' && m.from !== 'user') t = esperado(u); if (!t) continue; X.mapa[u] = t; if (c.midia[u] !== t) { if (c.feito) refazer.add(c.id); c.midia[u] = t; corrigidos++; } }
    for (const c of X.convs) if (refazer.has(c.id)) c.feito = false; return { corrigidos, refazer: refazer.size }; };

  // 5) índice: mesma tabela do modelo, refeita a partir das listas (com as conversas novas/atualizadas)
  const linhaDe = e => '<tr><td>' + BMG.esc(e.nome) + '</td><td>' + BMG.esc(e.tel) + '</td><td>' + (e.tags || []).map(t => '<span class="tg">' + BMG.esc(t) + '</span>').join('') + '</td><td>' + e.n + '</td><td>' + e.ini + '</td><td>' + e.fim + '</td><td><a href="conversas-html/' + encodeURIComponent(e.arq) + '.html" target="_blank">Conversa</a> · <a href="conversas-pdf/' + encodeURIComponent(e.arq) + '.pdf" target="_blank">PDF</a></td></tr>';
  const csvC = v => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/;/g, ',');   // igual ao índice antigo: sem aspas
  const linhaCsv = e => [e.nome, e.tel, (e.tags || []).join(', '), e.n, e.ini, e.fim, e.arq].map(csvC).join(';');
  X.montaIndice = (listas, cabeca, cauda) => { const todos = [].concat(...listas); todos.sort((a, b) => a.fimIso < b.fimIso ? 1 : a.fimIso > b.fimIso ? -1 : 0); return { html: cabeca + todos.map(linhaDe).join('') + cauda, n: todos.length, todos }; };
  // confere se a tabela refeita a partir das listas antigas sai igual à que está na pasta (antes de mexer)
  X.confereIndice = async () => { const h = await texto(window.__root, 'indice.html'); if (!h) return { erro: 'sem indice.html' }; const a = h.indexOf('<tbody id="tb">') + 15, b = h.lastIndexOf('</tbody>'); const r = X.montaIndice(window.__listas, h.slice(0, a), h.slice(b)); let i = 0; while (i < h.length && h[i] === r.html[i]) i++; const csv = await texto(window.__root, 'indice-clientes.csv'); const linhas = csv ? csv.replace(/^\uFEFF/, '').split(/\r?\n/) : []; const asc = r.todos; let j = 0; while (j < asc.length && linhas[j + 1] === linhaCsv(asc[j])) j++; return { igual: r.html === h, tam: h.length, meu: r.html.length, primeiraDif: i, csvLinhas: linhas.length - 1, csvIguaisAte: j, csvFimLinha: csv && /\r\n/.test(csv) ? 'CRLF' : 'LF', csvTerminaComQuebra: !!csv && /\n$/.test(csv) }; };
  X.indice = async () => {
    const st = X.st; st.fase = 'índice'; const root = window.__root; const h = await texto(root, 'indice.html'); const csv = await texto(root, 'indice-clientes.csv'); if (!h) throw new Error('sem indice.html');
    if (!(await texto(root, 'indice-ate-02-12-2026.html'))) await grava(root, 'indice-ate-02-12-2026.html', h); if (csv && !(await texto(root, 'indice-clientes-ate-02-12-2026.csv'))) await grava(root, 'indice-clientes-ate-02-12-2026.csv', await (await root.getFileHandle('indice-clientes.csv')).getFile());
    const listas = window.__listas.map(L => L.slice()); let trocadas = 0, acrescentadas = 0;
    for (const c of X.convs) { if (!c.feito) continue; const M = c.msgs; const e = { nome: c.nome, tel: c.tel, tags: c.tags, n: M.length, ini: fmt(M[0].creationTime), fim: fmt(M[M.length - 1].creationTime), fimIso: M[M.length - 1].creationTime, arq: c.arq }; if (c.ant) { listas[c.ant.li][c.ant.ei] = e; trocadas++; } else { listas[7].push(e); acrescentadas++; } }
    const a = h.indexOf('<tbody id="tb">') + 15, b = h.lastIndexOf('</tbody>'); let cabeca = h.slice(0, a); const r = X.montaIndice(listas, '', '');
    cabeca = cabeca.replace(/<div>[\d.]+ clientes?,/, '<div>' + r.n.toLocaleString('pt-BR') + ' clientes,');
    await grava(root, 'indice.html', cabeca + r.html + h.slice(b));
    if (csv) { const nl = /\r\n/.test(csv) ? '\r\n' : '\n'; const cab = csv.replace(/^\uFEFF/, '').split(/\r?\n/)[0]; await grava(root, 'indice-clientes.csv', new Blob(['\uFEFF' + [cab].concat(r.todos.map(linhaCsv)).join(nl)], { type: 'text/csv' })); }
    X.listasNovas = listas; Object.assign(st, { fase: 'índice pronto', indiceClientes: r.n, trocadas, acrescentadas }); return st;
  };
  // guarda as listas novas no navegador (com cópia das antigas), para o robô antigo da montagem continuar coerente
  X.guardaListas = async () => { const db = await new Promise((ok, er) => { const r = indexedDB.open('bmHist2'); r.onsuccess = () => ok(r.result); r.onerror = () => er(r.error); }); const put = (k, v) => new Promise((ok, er) => { const t = db.transaction('k', 'readwrite'); t.objectStore('k').put(v, k); t.oncomplete = () => ok(); t.onerror = () => er(t.error); }); const get = k => new Promise(ok => { const r = db.transaction('k', 'readonly').objectStore('k').get(k); r.onsuccess = () => ok(r.result); });
    for (let i = 0; i < 8; i++) { if (!(await get('lista-' + i + '-ate-02-12-2026'))) await put('lista-' + i + '-ate-02-12-2026', window.__listas[i]); await put('lista-' + i, X.listasNovas[i]); } db.close(); return 'listas guardadas'; };
})();
