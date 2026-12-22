/* Montagem das conversas do Botmaker no modelo "visual do Botmaker" (página + PDF).
   Roda no navegador (window.BMG) e no Node (globalThis.BMG) para teste. */
(function (G) {
  const BMG = {};
  const AG = G.BMG_AG || {};   // { idDoAgente: 'Nome' } — definido na aba antes de carregar (não fica no repositório)
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const p2 = n => String(n).padStart(2, '0');
  const fmt = iso => { const t = Date.parse(iso); if (isNaN(t)) return ''; const d = new Date(t - 3 * 3600000); return p2(d.getUTCDate()) + '/' + p2(d.getUTCMonth() + 1) + '/' + String(d.getUTCFullYear()).slice(2) + ' ' + p2(d.getUTCHours()) + ':' + p2(d.getUTCMinutes()) + ':' + p2(d.getUTCSeconds()); };
  BMG.fmt = fmt; BMG.esc = esc;
  const periodo = M => { if (!M.length) return ''; let a = M[0].creationTime, b = a; for (const m of M) { if (m.creationTime < a) a = m.creationTime; if (m.creationTime > b) b = m.creationTime; } return fmt(a) + ' a ' + fmt(b); };
  const ORIGEM = G.BMG_ORIGEM || 'Botmaker';
  const quem = m => m.from === 'bot' ? 'Bot' : m.from === 'agent' ? ('Agente' + (AG[m.agentId] ? ' ' + AG[m.agentId] : '')) : '';
  BMG.quem = quem;

  // nome do arquivo: "<nome limpo> - <telefone>" (sem emoji nem símbolo); sem nome aproveitável → só o telefone
  BMG.nomeLimpo = nome => { let n = String(nome || '').replace(/[\uFE00-\uFE0F\u200B-\u200D\u2060-\u2064]/g, '').replace(/[^\p{L}\p{M}\p{N}'. ]/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, 50).trim(); n = n.replace(/^[.\s]+/, '');   // nome de arquivo não pode começar com ponto (o índice antigo também tira)
    return /[\p{L}\p{N}]/u.test(n) ? n : ''; };
  BMG.arq = (nome, tel) => { const n = BMG.nomeLimpo(nome); return n ? n + ' - ' + tel : String(tel); };

  // texto do WhatsApp → HTML
  const txtHtml = t => {
    let s = esc(String(t || ''));
    s = s.replace(/(https?:\/\/[^\s<]+)/g, u => '<a href="' + u + '" target="_blank">' + u + '</a>');
    s = s.replace(/(^|[^*\w])\*([^*\s](?:[^*\n]*[^*\s])?)\*(?=$|[\s.,;!?)])/gm, '$1<b>$2</b>');
    return s.replace(/\r?\n/g, '<br>');
  };
  BMG.txtHtml = txtHtml;

  const CSS = 'body{margin:0;background:#fff;font:14px/1.4 Arial,Helvetica,sans-serif;color:#111}.wrap{max-width:840px;margin:0 auto;padding:14px}.head{background:#f1f1f2;border-radius:14px;padding:16px 20px;margin-bottom:14px}.head .n{font-size:26px;font-weight:700;color:#2f4ff0}.head .g{display:flex;gap:30px;flex-wrap:wrap;margin-top:10px}.head .g b{display:block;font-size:13px}.head .g span{font-family:Consolas,monospace;font-size:13px}.tg span{display:inline-block;background:#dfe3f6;border-radius:10px;padding:1px 9px;margin:8px 5px 0 0;font-size:12px;color:#2f4ff0}.chat{background:#f1f1f2;border-radius:14px;padding:16px}.chat:after{content:"";display:block;clear:both}.sess{clear:both;text-align:center;color:#667;font-size:12px;padding:12px 0 6px}.m{clear:both;max-width:70%;padding:8px 12px 5px;border-radius:9px;margin:5px 0;overflow-wrap:anywhere}.l{float:left;background:#e6e7eb}.r{float:right;background:#2f4ff0;color:#fff}.w{font-weight:700;color:#2f4ff0;font-size:13px}.t{font-size:10px;text-align:right;color:#555;margin-top:2px}.r .t{color:#dfe4ff}.r a{color:#fff}.x{font-size:11px;color:#667}.r .x{color:#dfe4ff}.bt{clear:both;float:left;margin:0 0 8px}.bt span{display:inline-block;border:1.5px solid #2f4ff0;border-radius:16px;padding:5px 12px;margin:3px 6px 3px 0;font-size:13px;color:#2f4ff0;background:#fff}.m img{max-width:300px;max-height:380px;border-radius:6px;display:block;margin:4px 0}.m video{max-width:320px;max-height:380px;border-radius:6px;display:block;margin:4px 0;background:#000}.m audio{width:280px;display:block;margin:4px 0}.f{display:inline-block;background:rgba(0,0,0,.08);padding:6px 10px;border-radius:6px;text-decoration:none;color:inherit;margin:3px 0}';

  const urlRel = p => '../' + String(p).split('/').map(encodeURIComponent).join('/').replace(/%20/g, '%20');
  // conv: { nome, tel, canal, tags[], msgs[], arq, midia: { url: 'midia/x.jpg' | 'videos-padrao/y.mp4' } }
  BMG.html = conv => {
    const M = conv.msgs; const o = [];
    o.push('<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + esc((conv.nome ? conv.nome + ' - ' : '') + conv.tel) + '</title><style>' + CSS + '</style></head><body><div class="wrap"><div class="head"><div class="n">' + esc(conv.nome || conv.tel) + '</div><div class="g"><div><b>ID do canal</b><span>' + esc(conv.canal) + '</span></div><div><b>ID de contato</b><span>' + esc(conv.tel) + '</span></div><div><b>Mensagens</b><span>' + M.length + '</span></div><div><b>Período</b><span>' + periodo(M) + '</span></div></div>');
    if (conv.tags && conv.tags.length) o.push('<div class="tg">' + conv.tags.map(t => '<span>' + esc(t) + '</span>').join('') + '</div>');
    o.push('</div><div class="chat">');
    let sess = null;
    for (const m of M) {
      if (m.sessionId !== sess) { sess = m.sessionId; o.push('<div class="sess">Atendimento iniciado em ' + fmt(m.sessionCreationTime || m.creationTime) + (m.sessLabel ? ' · ' + esc(m.sessLabel) : '') + '</div>'); }
      if (m.from === 'system') { o.push('<div class="sess">' + txtHtml((m.content || {}).text || '') + ' · ' + fmt(m.creationTime) + '</div>'); continue; }
      const c = m.content || {}; const lado = m.from === 'user' ? 'r' : 'l'; const q = quem(m);
      let corpo = ''; const tp = c.type; const url = c.media && c.media.url; const loc = url ? (conv.midia && conv.midia[url]) : null; const src = loc ? urlRel(loc) : (url ? esc(url) : '');
      const cap = c.text || (c.media && c.media.caption) || ''; const leg = cap ? '<div>' + txtHtml(cap) + '</div>' : '';
      if (tp === 'image' && url) corpo = '<a href="' + src + '" target="_blank"><img loading="lazy" src="' + src + '"></a>' + leg;
      else if (tp === 'video' && url) corpo = '<video controls preload="metadata" src="' + src + '"></video>' + leg;
      else if (tp === 'audio' && url) corpo = '<audio controls preload="none" src="' + src + '"></audio>' + leg;
      else if (url) corpo = '<a class="f" href="' + src + '" target="_blank">📄 Abrir arquivo</a>' + leg;
      else if (tp === 'button-click') corpo = '<div>⚡ ' + txtHtml(c.selectedButton || c.text || '') + '</div>';
      else if (c.text) corpo = leg;
      else corpo = '<div class="x">[' + esc(tp || 'mensagem') + ']</div>';
      o.push('<div class="m ' + lado + '">' + (q ? '<div class="w">' + esc(q) + '</div>' : '') + corpo + '<div class="t">' + fmt(m.creationTime) + '</div></div>');
      if (Array.isArray(c.buttons) && c.buttons.length) o.push('<div class="bt">' + c.buttons.map(b => '<span>' + esc(typeof b === 'string' ? b : (b && (b.text || b.title)) || '') + '</span>').join('') + '</div>');
    }
    o.push('</div></div></body></html>');
    return o.join('');
  };

  // ================= PDF (mesmo desenho do modelo: A4, Helvetica, balões) =================
  const HW = {"n":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,350,556,350,222,556,333,1000,556,556,333,1000,667,333,1000,350,611,350,350,222,222,333,333,350,556,1000,333,1000,500,333,944,350,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],"b":[0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,350,556,350,278,556,500,1000,556,556,333,1000,667,333,1000,350,611,350,350,278,278,500,500,350,556,1000,333,1000,556,333,944,350,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556]};
  const CP = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
  // texto → só os caracteres que a fonte padrão do PDF tem (emoji e símbolos saem)
  const win = t => { const s = String(t == null ? '' : t).replace(/\u274C/g, '[x]').normalize('NFC'); let o = ''; for (const ch of s) { const c = ch.codePointAt(0); if (c === 10) o += '\n'; else if (c === 9) o += ' '; else if (c >= 32 && c < 127) o += ch; else if (c >= 160 && c <= 255) o += ch; else if (CP[c]) o += String.fromCharCode(CP[c]); } return o; };
  const tw = (s, f, z) => { const w = HW[f]; let n = 0; for (let i = 0; i < s.length; i++) n += w[s.charCodeAt(i)] || 556; return n * z / 1000; };
  const pe = s => s.replace(/[\\()]/g, m => '\\' + m);
  const n1 = v => (Math.round(v * 10) / 10).toFixed(1);
  const quebra = (t, f, z, max) => { const out = []; for (const par of String(t).split('\n')) { if (!par.trim()) { out.push(''); continue; } let lin = ''; for (let w of par.split(' ')) { while (tw(w, f, z) > max) { let k = w.length; while (k > 1 && tw(w.slice(0, k), f, z) > max - (lin ? tw(lin + ' ', f, z) : 0)) k--; if (lin && tw(lin + ' ' + w.slice(0, k), f, z) > max) { out.push(lin); lin = ''; continue; } out.push((lin ? lin + ' ' : '') + w.slice(0, k)); lin = ''; w = w.slice(k); } const cand = lin ? lin + ' ' + w : w; if (lin && tw(cand, f, z) > max) { out.push(lin); lin = w; } else lin = cand; } out.push(lin); } return out; };
  const rr = (x0, y0, x1, y1, r) => { const k = r * 0.4477; const a = n1; return a(x0 + r) + ' ' + a(y0) + ' m ' + a(x1 - r) + ' ' + a(y0) + ' l ' + a(x1 - k) + ' ' + a(y0) + ' ' + a(x1) + ' ' + a(y0 + k) + ' ' + a(x1) + ' ' + a(y0 + r) + ' c ' + a(x1) + ' ' + a(y1 - r) + ' l ' + a(x1) + ' ' + a(y1 - k) + ' ' + a(x1 - k) + ' ' + a(y1) + ' ' + a(x1 - r) + ' ' + a(y1) + ' c ' + a(x0 + r) + ' ' + a(y1) + ' l ' + a(x0 + k) + ' ' + a(y1) + ' ' + a(x0) + ' ' + a(y1 - k) + ' ' + a(x0) + ' ' + a(y1 - r) + ' c ' + a(x0) + ' ' + a(y0 + r) + ' l ' + a(x0) + ' ' + a(y0 + k) + ' ' + a(x0 + k) + ' ' + a(y0) + ' ' + a(x0 + r) + ' ' + a(y0) + ' c h'; };
  const T = (f, z, cor, x, y, s) => 'BT /' + (f === 'b' ? 'F2' : 'F1') + ' ' + z + ' Tf ' + cor + ' rg 1 0 0 1 ' + n1(x) + ' ' + n1(y) + ' Tm (' + pe(s) + ') Tj ET';
  const AZ = '0.18 0.31 0.94', CZ = '0.35 0.35 0.4', LK = '0.1 0.25 0.75';
  const X0 = 32, X1 = 563, TOPO = 812, FUNDO = 36, MAXT = 340, PASSO = 12.35;
  const ROT = { image: 'imagem', video: 'vídeo', audio: 'áudio' };

  // conv.img: { url: { w, h, data: Uint8Array (JPEG) } } — opcional
  BMG.pdf = conv => {
    const M = conv.msgs; const pags = [[]]; const anots = [[]]; const imgs = []; const imgIdx = new Map();
    let cur = 0; // topo livre da página atual
    const P = () => pags[pags.length - 1];
    const nova = () => { pags.push([]); anots.push([]); cur = TOPO; };
    const cabe = h => cur - h >= FUNDO;
    // cabeçalho
    { const p = P(); const nome = win(conv.nome || '') || String(conv.tel); let zn = 17; while (zn > 9 && tw(nome, 'b', zn) > X1 - X0) zn -= 0.5; p.push(T('b', zn, AZ, X0, 790, nome));
      p.push(T('b', 8.5, '0 0 0', X0, 772, 'ID do canal')); p.push(T('b', 8.5, '0 0 0', 314, 772, 'ID de contato')); p.push(T('b', 8.5, '0 0 0', 444, 772, 'Mensagens'));
      let canal = win(conv.canal || ''); let zc = 8.5; while (zc > 5 && tw(canal, 'n', zc) > 314 - X0 - 8) zc -= 0.5;
      p.push(T('n', zc, '0.2 0.2 0.2', X0, 761, canal)); p.push(T('n', 8.5, '0.2 0.2 0.2', 314, 761, win(conv.tel))); p.push(T('n', 8.5, '0.2 0.2 0.2', 444, 761, String(M.length)));
      p.push(T('n', 8, CZ, X0, 748, win('Período: ' + periodo(M))));
      let y = 737; const et = quebra(win('Etiquetas: ' + ((conv.tags || []).join(', ') || '-')), 'n', 8, X1 - X0); for (const l of et) { p.push(T('n', 8, CZ, X0, y, l)); y -= 10; }
      y += 10; p.push('0.8 0.8 0.83 RG 0.6 w ' + n1(X0) + ' ' + n1(y - 8) + ' m ' + n1(X1) + ' ' + n1(y - 8) + ' l S'); cur = y - 8; }
    const balao = (m, linhasTxt, extra, continua) => {
      // extra: { tipo, url, loc, img } ; linhasTxt: linhas já quebradas
      const dir = m.from === 'user'; const q = continua ? '' : win(quem(m)); const hora = fmt(m.creationTime);
      const corT = dir ? '1 1 1' : '0 0 0', corH = dir ? '0.85 0.88 1' : CZ, corL = dir ? '1 1 1' : LK;
      let larg = tw(hora, 'n', 6); if (q) larg = Math.max(larg, tw(q, 'b', 8.5)); for (const l of linhasTxt) larg = Math.max(larg, tw(l, 'n', 9.5));
      let h = 0; const ops = []; // ops recebem (xTxt, yTopo)
      let y = 0; // deslocamento para baixo a partir do topo
      if (q) { y = 15.1; const yy = y; ops.push((x, t) => T('b', 8.5, AZ, x, t - yy, q)); }
      let primeiro = true;
      if (extra) {
        const rot = '» Abrir ' + (ROT[extra.tipo] || 'arquivo') + ' (clique aqui)'; const salvo = win('Salvo em: ' + (extra.loc || 'endereço original do ' + ORIGEM));
        if (extra.img) { let w = 225, hh = extra.img.h * 225 / extra.img.w; if (hh > 300) { hh = 300; w = extra.img.w * 300 / extra.img.h; } const yi = (q ? y + 4 : 8) + hh; const nomeI = extra.img.nome; ops.push((x, t) => 'q ' + n1(w) + ' 0 0 ' + n1(hh) + ' ' + n1(x) + ' ' + n1(t - yi) + ' cm /' + nomeI + ' Do Q'); y = yi; larg = Math.max(larg, w); }
        y += (y ? 11 : 15.5); const yl = y; const wl = tw(win(rot), 'b', 9); ops.push((x, t, an) => { if (extra.url) an.push({ r: [x, t - yl - 2.5, x + wl, t - yl + 9.2], u: extra.url }); return T('b', 9, corL, x, t - yl, win(rot)); });
        y += 9.2; const ys = y; ops.push((x, t) => T('n', 6.5, corH, x, t - ys, salvo)); larg = Math.max(larg, wl, tw(salvo, 'n', 6.5)); primeiro = false;
      }
      for (const l of linhasTxt) { y += primeiro ? (q ? 11.5 : 15.5) : PASSO; primeiro = false; const yt = y; if (l) ops.push((x, t) => T('n', 9.5, corT, x, t - yt, l)); }
      if (primeiro) y += q ? 2 : 6; // balão só com rótulo
      y += extra && !linhasTxt.length ? 9.9 : 10.8; const yh = y; h = y + 4;
      larg = Math.min(larg, X1 - X0 - 16);
      return { h, des: (topo, p, an) => { const xa = dir ? X1 - larg - 16 : X0, xb = dir ? X1 : X0 + larg + 16; p.push((dir ? AZ : '0.9 0.905 0.92') + ' rg ' + rr(xa, topo - h, xb, topo, 7) + ' f'); for (const f of ops) p.push(f(xa + 8, topo, an)); p.push(T('n', 6, corH, xb - 8 - tw(hora, 'n', 6), topo - yh, hora)); } };
    };
    const poe = b => { if (!cabe(b.h)) nova(); b.des(cur, P(), anots[anots.length - 1]); cur -= b.h + 5; };
    let sess = null;
    for (const m of M) {
      if (m.sessionId !== sess) { sess = m.sessionId; const s = win('Atendimento iniciado em ' + fmt(m.sessionCreationTime || m.creationTime) + (m.sessLabel ? ' - ' + m.sessLabel : '')); if (!cabe(18 + 6 + 40)) nova(); const yb = cur - 18 + (cur === TOPO ? 8 : 0); P().push(T('n', 7.5, '0.4 0.4 0.45', 297.5 - tw(s, 'n', 7.5) / 2, yb, s)); cur = yb - 6; }
      const c = m.content || {}; const url = c.media && c.media.url; const tp = c.type;
      if (m.from === 'system') { const ls = quebra(win(String(c.text || '').replace(/\s*\n\s*/g, ' ') + '  -  ' + fmt(m.creationTime)), 'n', 7, X1 - X0 - 60); for (const l of ls) { if (!cabe(10 + 4)) nova(); const yy = cur - 9; P().push(T('n', 7, '0.45 0.45 0.5', 297.5 - tw(l, 'n', 7) / 2, yy, l)); cur = yy - 1; } cur -= 4; continue; }
      let txt = ''; let extra = null;
      if (url) { const loc = conv.midia && conv.midia[url]; let img = null; if (tp === 'image' && conv.img && conv.img[url]) { const d = conv.img[url]; if (!imgIdx.has(url)) { imgIdx.set(url, 'Im' + (imgs.length + 1)); imgs.push(d); } img = { w: d.w, h: d.h, nome: imgIdx.get(url) }; } extra = { tipo: tp, url, loc, img }; txt = c.text || (c.media && c.media.caption) || ''; }
      else if (tp === 'button-click') txt = '» ' + (c.selectedButton || c.text || '');
      else if (c.text) txt = c.text;
      else txt = '[' + (tp || 'mensagem') + ']';
      const wt = win(txt); let linhas = wt.trim() || (!extra && wt.length) ? quebra(wt, 'n', 9.5, MAXT) : (extra ? [] : ['']);
      // balão maior que a página → divide
      const MAXL = extra && extra.img ? 20 : 55; let prim = true;
      do { const parte = linhas.slice(0, MAXL); linhas = linhas.slice(MAXL); poe(balao(m, parte, prim ? extra : null, !prim)); prim = false; } while (linhas.length);
      if (Array.isArray(c.buttons) && c.buttons.length) {
        const bs = c.buttons.map(b => win(typeof b === 'string' ? b : (b && (b.text || b.title)) || '').trim() || '-'); let x = X0 + 2; let topo = cur - 1; if (!cabe(1 + 14 + 2)) { nova(); topo = cur - 1; }
        for (const b of bs) { let s = b; while (s.length > 3 && tw(s, 'n', 8) > X1 - X0 - 20) s = s.slice(0, -2); const w = tw(s, 'n', 8) + 16; if (x + w > X1 && x > X0 + 2) { x = X0 + 2; topo -= 18; if (topo - 14 < FUNDO) { cur = topo; nova(); topo = cur - 1; } }
          P().push('q 1 1 1 rg ' + AZ + ' RG 0.8 w ' + rr(x, topo - 14, x + w, topo, 7) + ' B Q'); P().push(T('n', 8, AZ, x + 8, topo - 10, s)); x += w + 5; }
        cur = topo - 14 - 2 - 5;
      }
    }
    // ---- escreve o arquivo ----
    const partes = []; let tam = 0; const offs = [0]; const enc = s => { const u = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; };
    const emite = x => { const u = typeof x === 'string' ? enc(x) : x; partes.push(u); tam += u.length; };
    const obj = (n, corpo) => { offs[n] = tam; emite(n + ' 0 obj\n'); if (typeof corpo === 'string') emite(corpo); else for (const c of corpo) emite(c); emite('\nendobj\n'); };
    emite('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n');
    const nImg = imgs.length; const base = 5 + nImg; // 1 catálogo, 2 páginas, 3 F1, 4 F2, 5.. imagens
    let prox = base; const pagObj = []; const contObj = []; const anObj = [];
    for (let i = 0; i < pags.length; i++) { pagObj.push(prox++); contObj.push(prox++); anObj.push(anots[i].map(() => prox++)); }
    obj(1, '<< /Type /Catalog /Pages 2 0 R >>');
    obj(2, '<< /Type /Pages /Kids [' + pagObj.map(n => n + ' 0 R').join(' ') + '] /Count ' + pags.length + ' >>');
    obj(3, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    obj(4, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    imgs.forEach((d, i) => obj(5 + i, ['<< /Type /XObject /Subtype /Image /Width ' + d.w + ' /Height ' + d.h + ' /ColorSpace /' + (d.cinza ? 'DeviceGray' : 'DeviceRGB') + ' /BitsPerComponent 8 /Filter /DCTDecode /Length ' + d.data.length + ' >>\nstream\n', d.data, '\nendstream']));
    const xo = nImg ? ' /XObject << ' + imgs.map((d, i) => '/Im' + (i + 1) + ' ' + (5 + i) + ' 0 R').join(' ') + ' >>' : '';
    for (let i = 0; i < pags.length; i++) {
      const num = (i + 1) + ' / ' + pags.length; const fundo = '0.945 0.945 0.95 rg ' + rr(14, 14, 581, 828, 10) + ' f';
      const cont = [fundo].concat(pags[i], [T('n', 6.5, '0.5 0.5 0.5', X1 - tw(num, 'n', 6.5), 19, num)]).join('\n') + '\n';
      obj(pagObj[i], '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >>' + xo + ' >> /Contents ' + contObj[i] + ' 0 R' + (anObj[i].length ? ' /Annots [' + anObj[i].map(n => n + ' 0 R').join(' ') + ']' : '') + ' >>');
      obj(contObj[i], '<< /Length ' + cont.length + ' >>\nstream\n' + cont + 'endstream');
      anots[i].forEach((a, k) => obj(anObj[i][k], '<< /Type /Annot /Subtype /Link /Rect [' + a.r.map(n1).join(' ') + '] /Border [0 0 0] /A << /S /URI /URI (' + pe(win(a.u)) + ') >> >>'));
    }
    const xref = tam; let x = 'xref\n0 ' + prox + '\n0000000000 65535 f \n'; for (let n = 1; n < prox; n++) x += String(offs[n]).padStart(10, '0') + ' 00000 n \n';
    emite(x + 'trailer\n<< /Size ' + prox + ' /Root 1 0 R >>\nstartxref\n' + xref + '\n%%EOF\n');
    const out = new Uint8Array(tam); let o = 0; for (const u of partes) { out.set(u, o); o += u.length; } return { bytes: out, paginas: pags.length };
  };
  // lê largura/altura de um JPEG (para o teste no Node; no navegador a imagem passa pelo canvas)
  BMG.jpegDim = u => { let i = 2; while (i < u.length) { if (u[i] !== 0xFF) { i++; continue; } const mk = u[i + 1]; if (mk >= 0xC0 && mk <= 0xCF && mk !== 0xC4 && mk !== 0xC8 && mk !== 0xCC) return { h: (u[i + 5] << 8) | u[i + 6], w: (u[i + 7] << 8) | u[i + 8], comps: u[i + 9] }; i += 2 + ((u[i + 2] << 8) | u[i + 3]); } return null; };

  G.BMG = BMG;
})(typeof window !== 'undefined' ? window : globalThis);
