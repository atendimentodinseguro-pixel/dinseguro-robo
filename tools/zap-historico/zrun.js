/* Relatório do Zap Responder → pasta "LOTE ZAP RESPONDER" (um zip só), no mesmo modelo do LOTE BOTMAKER.
   Roda numa aba do próprio endereço das mídias (s3.zapresponder.com.br), depois de carregar o gerador (BMG).
   Passos: await ZX.carrega(arquivoGz) → await ZX.baixa(6) → await ZX.gera() → await ZX.zip() → ZX.salva() */
(function (G) {
  const B = G.BMG; const fmt = B.fmt;
  const Z = G.ZX = { st: { fase: 'parado' }, falhas: [], blobs: new Map(), imgs: {}, brutos: [], PASTA: 'LOTE ZAP RESPONDER' };
  const gunzip = async blob => new Response(blob.stream().pipeThrough(new DecompressionStream('gzip'))).text();
  Z.carrega = async blob => { const d = JSON.parse(await gunzip(blob)); Z.convs = d.convs; Z.midias = d.midias; Z.st = { fase: 'carregado', clientes: Z.convs.length, mensagens: Z.convs.reduce((a, c) => a + c.msgs.length, 0), midias: Object.keys(Z.midias).length }; return Z.st; };
  // imagem → JPEG de no máximo 900 x 1200 para ir dentro do PDF
  Z.jpeg = async blob => { try { const bmp = await createImageBitmap(blob); const k = Math.min(1, 900 / bmp.width, 1200 / bmp.height); const w = Math.max(1, Math.round(bmp.width * k)), h = Math.max(1, Math.round(bmp.height * k)); const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.drawImage(bmp, 0, 0, w, h); if (bmp.close) bmp.close(); const b = await new Promise(r => cv.toBlob(r, 'image/jpeg', 0.75)); return { w, h, data: new Uint8Array(await b.arrayBuffer()) }; } catch (e) { return null; } };
  const endereco = u => /%[0-9A-Fa-f]{2}/.test(u) ? u : encodeURI(u);
  Z.baixa = async nTrab => {
    const st = Z.st; st.fase = 'baixando mídia'; const urls = Object.keys(Z.midias).filter(u => !Z.blobs.has(u)); st.midiaTotal = Object.keys(Z.midias).length; st.midiaFeita = Z.blobs.size; st.midiaFalhou = 0; st.midiaBytes = st.midiaBytes || 0; st.imgSemLeitura = 0; let i = 0;
    const trab = async () => { while (i < urls.length && !Z.parar) { const u = urls[i++]; try { let r = null, erro = ''; for (let t = 0; t < 3 && !r; t++) { try { const x = await fetch(endereco(u)); if (x.ok) r = x; else { erro = 'HTTP ' + x.status; if (x.status === 404 || x.status === 403) break; } } catch (e) { erro = String(e && e.message || e); } if (!r) await new Promise(k => setTimeout(k, 800)); }
        if (!r) throw new Error(erro); const b = await r.blob(); if (!b.size) throw new Error('vazio'); Z.blobs.set(u, b); st.midiaBytes += b.size;
        if (Z.midias[u].tipo === 'image') { const j = await Z.jpeg(b); if (j) Z.imgs[u] = j; else st.imgSemLeitura++; }
      } catch (e) { st.midiaFalhou++; Z.falhas.push('mídia ' + Z.midias[u].tipo + ': ' + String(e && e.message || e).slice(0, 60)); } st.midiaFeita++; } };
    await Promise.all(Array.from({ length: nTrab || 6 }, trab)); st.fase = 'mídia pronta'; return st;
  };
  const csvC = v => String(v == null ? '' : v).replace(/[\r\n]+/g, ' ').replace(/;/g, ',');
  Z.gera = async () => {
    const st = Z.st; st.fase = 'gerando'; const usados = new Set(); Z.arqs = []; Z.lista = []; st.gerFeitas = 0; st.paginas = 0; st.gerErros = 0; const enc = new TextEncoder();
    for (const c of Z.convs) { try {
        const base = B.arq(c.nome, c.tel); let arq = base, k = 2; while (usados.has(arq.toLowerCase())) arq = base + ' (' + (k++) + ')'; usados.add(arq.toLowerCase()); c.arq = arq;
        const mid = {}; const img = {}; for (const u of Object.keys(c.midia)) { if (Z.blobs.has(u)) mid[u] = c.midia[u]; if (Z.imgs[u]) img[u] = Z.imgs[u]; }
        const cc = Object.assign({}, c, { midia: mid, img });
        Z.arqs.push({ nome: 'conversas-html/' + arq + '.html', dado: enc.encode(B.html(cc)) }); const p = B.pdf(cc); Z.arqs.push({ nome: 'conversas-pdf/' + arq + '.pdf', dado: p.bytes }); st.paginas += p.paginas; c.pags = p.paginas;
        let a = c.msgs[0].creationTime, b = a; for (const m of c.msgs) { if (m.creationTime < a) a = m.creationTime; if (m.creationTime > b) b = m.creationTime; }
        Z.lista.push({ nome: c.nome, tel: c.tel, tags: c.tags, n: c.msgs.length, ini: fmt(a), fim: fmt(b), fimIso: b, arq }); st.gerFeitas++;
      } catch (e) { st.gerErros++; Z.falhas.push('conversa: ' + String(e && e.message || e).slice(0, 80)); }
      if (st.gerFeitas % 100 === 0) await new Promise(r => setTimeout(r, 0)); }
    // índice (mesma tabela do LOTE BOTMAKER)
    const L = Z.lista.slice().sort((x, y) => x.fimIso < y.fimIso ? 1 : x.fimIso > y.fimIso ? -1 : 0); const e = B.esc;
    const linha = x => '<tr><td>' + e(x.nome) + '</td><td>' + e(x.tel) + '</td><td>' + (x.tags || []).map(t => '<span class="tg">' + e(t) + '</span>').join('') + '</td><td>' + x.n + '</td><td>' + x.ini + '</td><td>' + x.fim + '</td><td><a href="conversas-html/' + encodeURIComponent(x.arq) + '.html" target="_blank">Conversa</a> · <a href="conversas-pdf/' + encodeURIComponent(x.arq) + '.pdf" target="_blank">PDF</a></td></tr>';
    const cab = '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Conversas Zap Responder</title><style>body{font:14px Arial,Helvetica,sans-serif;margin:20px;color:#111}h1{font-size:22px;color:#2f4ff0;margin:0 0 4px}input{font-size:15px;padding:9px 12px;width:420px;max-width:90%;margin:10px 0 14px;border:1.5px solid #2f4ff0;border-radius:18px;outline:0}table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:7px 10px;border-bottom:1px solid #e3e3e6;vertical-align:top}th{background:#2f4ff0;color:#fff;position:sticky;top:0}tr:hover td{background:#f1f1f2}a{color:#2f4ff0;font-weight:700;text-decoration:none}.tg{display:inline-block;background:#dfe3f6;border-radius:10px;padding:0 8px;margin:1px 3px 1px 0;font-size:12px;color:#2f4ff0}</style></head><body><h1>Conversas Zap Responder</h1><div>' + L.length.toLocaleString('pt-BR') + ' clientes, do atendimento mais recente para o mais antigo</div><input id="q" placeholder="Buscar por nome, telefone ou etiqueta"><table><thead><tr><th>Nome</th><th>Telefone</th><th>Etiquetas</th><th>Mensagens</th><th>Primeira</th><th>Última</th><th>Abrir</th></tr></thead><tbody id="tb">';
    const fim = '</tbody></table><script>var q=document.getElementById("q"),rs=document.getElementById("tb").rows;q.oninput=function(){var v=q.value.toLowerCase();for(var i=0;i<rs.length;i++)rs[i].style.display=rs[i].textContent.toLowerCase().indexOf(v)<0?"none":""}</' + 'script></body></html>';
    Z.arqs.push({ nome: 'indice.html', dado: enc.encode(cab + L.map(linha).join('') + fim) });
    Z.arqs.push({ nome: 'indice-clientes.csv', dado: enc.encode('\uFEFF' + ['nome;telefone;etiquetas;mensagens;primeira mensagem;ultima mensagem;arquivo'].concat(L.map(x => [x.nome, x.tel, (x.tags || []).join(', '), x.n, x.ini, x.fim, x.arq].map(csvC).join(';'))).join('\r\n')) });
    Z.arqs.push({ nome: 'LEIA-ME.txt', dado: enc.encode(Z.leiame || '') });
    st.fase = 'conversas geradas'; st.indiceClientes = L.length; return st;
  };
  // ---- zip sem compressão (mídia, PDF e JPEG já são comprimidos) ----
  const TAB = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  const crc32 = u => { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = TAB[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
  Z.zip = async () => {
    const st = Z.st; st.fase = 'fechando o zip'; const enc = new TextEncoder(); const partes = []; const central = []; let off = 0; const agora = new Date(); const hora = (agora.getHours() << 11) | (agora.getMinutes() << 5) | (agora.getSeconds() >> 1), data = ((agora.getFullYear() - 1980) << 9) | ((agora.getMonth() + 1) << 5) | agora.getDate();
    const itens = Z.arqs.map(a => ({ nome: a.nome, dado: a.dado }));
    for (const [u, b] of Z.blobs) itens.push({ nome: Z.midias[u].loc, blob: b });
    for (const b of Z.brutos) itens.push({ nome: 'dados-brutos/' + b.nome, blob: b.blob });
    st.zipTotal = itens.length; st.zipFeitos = 0; const vistos = new Set();
    for (const it of itens) { const nome = Z.PASTA + '/' + it.nome; if (vistos.has(nome.toLowerCase())) { Z.falhas.push('nome repetido no zip: ' + it.nome.slice(0, 60)); continue; } vistos.add(nome.toLowerCase());
      const u8 = it.dado || new Uint8Array(await it.blob.arrayBuffer()); const crc = crc32(u8); const n = enc.encode(nome);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, hora, true); h.setUint16(12, data, true); h.setUint32(14, crc, true); h.setUint32(18, u8.length, true); h.setUint32(22, u8.length, true); h.setUint16(26, n.length, true); h.setUint16(28, 0, true);
      partes.push(new Uint8Array(h.buffer), n, it.blob || u8);
      const c = new DataView(new ArrayBuffer(46)); c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true); c.setUint16(12, hora, true); c.setUint16(14, data, true); c.setUint32(16, crc, true); c.setUint32(20, u8.length, true); c.setUint32(24, u8.length, true); c.setUint16(28, n.length, true); c.setUint32(42, off, true);
      central.push(new Uint8Array(c.buffer), n); off += 30 + n.length + u8.length; st.zipFeitos++; if (st.zipFeitos % 200 === 0) await new Promise(r => setTimeout(r, 0)); }
    if (off > 0xFFFFFFF0 || st.zipFeitos > 65000) throw new Error('zip grande demais para este formato');
    let tc = 0; for (const p of central) tc += p.length; const f = new DataView(new ArrayBuffer(22)); f.setUint32(0, 0x06054b50, true); f.setUint16(8, st.zipFeitos, true); f.setUint16(10, st.zipFeitos, true); f.setUint32(12, tc, true); f.setUint32(16, off, true);
    Z.zipBlob = new Blob(partes.concat(central, [new Uint8Array(f.buffer)]), { type: 'application/zip' }); st.zipBytes = Z.zipBlob.size; st.fase = 'zip pronto'; return st;
  };
  Z.salva = nome => { const a = document.createElement('a'); a.href = URL.createObjectURL(Z.zipBlob); a.download = nome || (Z.PASTA + '.zip'); (document.body || document.documentElement).appendChild(a); a.click(); a.remove(); return 'baixando ' + a.download; };
})(typeof window !== 'undefined' ? window : globalThis);
