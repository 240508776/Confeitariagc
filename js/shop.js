(function () {
  'use strict';

  const D = window.GC;
  const ENTRADA = D.entrada;          // 0.5 = sinal de 50%
  const DIAS_DOCES = D.diasDoces;     // antecedência mínima de doces
  const CART_KEY = 'gc-cart-v1';      // mesmas chaves do site anterior: carrinhos salvos continuam valendo
  const FORM_KEY = 'gc-form-v1';

  /* ---------- Utilidades ---------- */
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });
  const money = (v) => brl.format(v).replace(/ /g, ' ');
  const cents = (v) => Math.round(v * 100);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => String(s).normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* modo privado */ } };
  const load = (k) => { try { const r = localStorage.getItem(k); return r ? JSON.parse(r) : null; } catch (e) { return null; } };  const IMGS = {
  "bolo-caseiro":"./Fotos/bolo-caseiro.jpg.webp",
  "bolo-caseiro-sm":"./Fotos/bolo-caseiro.jpg.webp",
  "bolo-caseiro-thumb":"./Fotos/bolo-caseiro.jpg.webp",
  "alfajor":"./Fotos/alfajor.jpeg",
  "cupcakes":"./Fotos/doces3.jpeg",
  "doces-trufados":"./Fotos/docinhos2.jpeg",
  "copinho":"./Fotos/copinho.jpeg",
  "suspiro":"./Fotos/suspiro.jpeg",
  "brownie":"./Fotos/brownie.jpeg",
  "bolo-festa-1-sm":"./Fotos/bolo1.jpeg",
  "bolo-festa-1-thumb":"./Fotos/bolo1.jpeg",
  "bolo-festa-1":"./Fotos/bolo1.jpeg",
  "bolo-festa-2-sm":"./Fotos/bolo2.jpeg",
  "bolo-festa-2-thumb":"./Fotos/bolo2.jpeg",
  "bolo-festa-2":"./Fotos/bolo2.jpeg",
  "doces-1-sm":"./Fotos/Docinhos.jpeg",
  "doces-1-thumb":"./Fotos/Docinhos.jpeg",
  "doces-1":"./Fotos/Docinhos.jpeg",
  "doces-2-sm":"./Fotos/docinhos2.jpeg",
  "doces-2-thumb":"./Fotos/docinhos2.jpeg",
  "doces-2":"./Fotos/docinhos2.jpeg",
  "logo-sm":"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1' y1='0' y2='1'%3E%3Cstop stop-color='%23f7e3de'/%3E%3Cstop offset='1' stop-color='%23d6a59c'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23g)'/%3E%3Ccircle cx='400' cy='300' r='180' fill='%23fff8f4' opacity='.55'/%3E%3Cpath d='M180 400c90-120 150-170 220-120s110 90 220 60v180H180z' fill='%23a45d52' opacity='.38'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' font-family='Arial' font-size='52' fill='%234b2418'%3EGostinho%3C/text%3E%3C/svg%3E",
  "logo":"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 600'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1' y1='0' y2='1'%3E%3Cstop stop-color='%23f7e3de'/%3E%3Cstop offset='1' stop-color='%23d6a59c'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='800' height='600' fill='url(%23g)'/%3E%3Ccircle cx='400' cy='300' r='180' fill='%23fff8f4' opacity='.55'/%3E%3Cpath d='M180 400c90-120 150-170 220-120s110 90 220 60v180H180z' fill='%23a45d52' opacity='.38'/%3E%3Ctext x='50%25' y='50%25' text-anchor='middle' dominant-baseline='middle' font-family='Arial' font-size='52' fill='%234b2418'%3EGostinho%3C/text%3E%3C/svg%3E",
  "salgados-sm":"./Fotos/salgados.jpeg",
  "salgados-thumb":"./Fotos/salgados.jpeg",
  "salgados":"./Fotos/salgados.jpeg"
}; const img = (name) => IMGS[name];

  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2400);
  }

  /* ---------- Diálogos ---------- */
  function openDlg(d) {
    if (!d.open) d.showModal();
    document.documentElement.classList.add('lock');
  }
  document.addEventListener('close', () => {
    if (!$('dialog[open]')) document.documentElement.classList.remove('lock');
  }, true);

  /* ==========================================================================
     CATÁLOGO
     ========================================================================== */
  const registry = {};   // produtos por unidade (chave -> item do carrinho)

  const PIN = '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.6-9.3-9A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.3 6c-2.3 4.4-9.3 9-9.3 9Z"/></svg>';
  const ALT = {
    'doces-1': 'Doces artesanais cobertos de chocolate em forminhas rosa',
    'doces-2': 'Doces artesanais de coco e ninho em forminhas azuis',
    'salgados': 'Salgados dourados e crocantes: canudinhos e bolinhas fritas',
    'bolo-festa-1': 'Bolo de festa branco decorado com pérolas douradas, laço e topper dourado',
    'bolo-festa-2': 'Bolo de festa de dois andares, verde e branco, com flores brancas e topper dourado'
  };
  const GAL_LABEL = { 'doces-1': 'Doces', 'doces-2': 'Doces', 'salgados': 'Salgados', 'bolo-festa-1': 'Bolos de festa', 'bolo-festa-2': 'Bolos de festa' };

  function media(name, tag) {
    if (!name) {
      return '<div class="pmedia is-logo"><img src="' + img('logo') + '" alt="" width="440" height="440" loading="lazy" decoding="async"><span class="ptag">' + esc(tag) + '</span></div>';
    }
    return '<div class="pmedia"><img src="' + img(name + '-sm') + '" alt="' + esc(ALT[name] || '') + '" loading="lazy" decoding="async"><span class="ptag">' + esc(tag) + '</span></div>';
  }

  function renderCatalog() {
    const out = [];

    /* Doces */
    let h = '<section class="cat-block" id="doces" data-cat="doces"><h3 class="cat-title">Doces</h3>' +
      '<p class="cat-note">Doces por cento e por unidade. Pedidos com ' + DIAS_DOCES + ' dias de antecedência.</p><div class="pgrid">';
    D.centos.forEach((c) => {
      const q = [c.nome, c.desc, 'doces cento', c.sabores.join(' ')].join(' ');
      h += '<article class="pcard pcard-wide pcard-cento' + (c.id === 'tradicional' ? ' pcard-tradicional' : '') + '" style="grid-column:1/-1" data-q="' + esc(norm(q)) + '">' + media(c.img, 'Cento') +
        '<div class="pbody"><h4>' + esc(c.nome) + '</h4><p class="pdesc">' + esc(c.desc) + '</p>' +
        '<div class="pflavors pflavors-list"><b>Sabores:</b><ul>' + c.sabores.map((s) => '<li>' + esc(s) + '</li>').join('') + '</ul></div>' +
        '<div class="pfoot"><p class="price"><small>Cento</small>' + money(c.preco) + '</p>' +
        '<button class="btn btn-primary" type="button" data-config="cento" data-id="' + esc(c.id) + '">Escolher sabores</button></div></div></article>';
    });
    h += '<article class="pcard ucard" style="grid-column:1/-1" data-rows="1"><div class="ucard-head"><h3>Doces por unidade</h3><p>Escolha a quantidade de cada um.</p></div><ul class="ulist">';
    D.unidades.forEach((u) => {
      const key = 'u:' + u.nome;
      registry[key] = { key: key, group: 'doces', title: u.nome, detail: 'Unidade', price: u.preco };
      h += '<li class="urow" data-q="' + esc(norm(u.nome + ' unidade doces')) + '"><img class="urow-photo" src="' + img(u.img) + '" alt="' + esc(u.nome) + '" loading="lazy" decoding="async"><span class="urow-info"><span class="nm">' + esc(u.nome) + '</span><span class="up">' + money(u.preco) + ' <small>(unidade)</small></span></span>' +
        '<span class="stepper" data-key="' + esc(key) + '"><button type="button" data-act="dec" aria-label="Diminuir ' + esc(u.nome) + '">−</button><output aria-live="polite">0</output><button type="button" data-act="inc" aria-label="Aumentar ' + esc(u.nome) + '">+</button></span></li>';
    });
    h += '</ul></article></div></section>';
    out.push(h);

    /* Bolos caseiros */
    const b = D.bolosCaseiros;
    const minB = Math.min.apply(null, b.coberturas.map((c) => c.preco));
    const qb = ['bolo caseiro bolos', b.desc, b.sabores.join(' '), b.coberturas.map((c) => c.nome).join(' ')].join(' ');
    out.push('<section class="cat-block" id="bolos-caseiros" data-cat="bolos"><h3 class="cat-title">Bolos caseiros</h3>' +
      '<p class="cat-note">Sabor, qualidade e muito carinho em cada pedido.</p><div class="pgrid">' +
      '<article class="pcard pcard-wide" style="grid-column:1/-1" data-q="' + esc(norm(qb)) + '">' + media(b.img, 'Caseiro') +
      '<div class="pbody"><h4>Bolo caseiro</h4><p class="pdesc">' + esc(b.desc) + '</p>' +
      '<p class="pflavors"><b>Sabores:</b> ' + esc(b.sabores.join(' · ')) + '</p>' +
      '<p class="pflavors"><b>Coberturas:</b> ' + esc(b.coberturas.map((c) => c.nome + ' ' + money(c.preco)).join(' · ')) + '</p>' +
      '<div class="pfoot"><p class="price"><small>A partir de</small>' + money(minB) + '</p>' +
      '<button class="btn btn-primary" type="button" data-config="bolo">Escolher sabor e cobertura</button></div></div></article></div></section>');

    /* Salgados */
    const s = D.salgados;
    const qs = ['salgados cento', s.desc, s.sabores.join(' ')].join(' ');
    out.push('<section class="cat-block" id="salgados" data-cat="salgados"><h3 class="cat-title">Salgados</h3>' +
      '<p class="cat-note">Sempre fresquinhos e feitos com muito carinho.</p><div class="pgrid">' +
      '<article class="pcard pcard-wide flip" style="grid-column:1/-1" data-q="' + esc(norm(qs)) + '">' + media(s.img, 'Cento') +
      '<div class="pbody"><h4>Salgados</h4><p class="pdesc">' + esc(s.desc) + '</p>' +
      '<p class="pflavors"><b>Sabores:</b> ' + esc(s.sabores.join(' · ')) + '</p>' +
      '<p class="pflavors">A divisão dos sabores dentro do cento é combinada com você no WhatsApp.</p>' +
      '<div class="pfoot"><p class="price"><small>Cento</small>' + money(s.preco) + '</p>' +
      '<button class="btn btn-primary" type="button" data-config="salgado">Escolher sabores</button></div></div></article></div></section>');

    /* Bolos de festa */
    const f = D.festa;
    const qf = ['bolo de festa festa', f.massas.join(' '), f.recheios.join(' '), 'topper glitter tamanho'].join(' ');
    h = '<section class="cat-block" id="bolos-festa" data-cat="festa"><h3 class="cat-title">Bolos de festa</h3>' +
      '<p class="cat-note">Tamanho, sabores, recheios e muito mais!</p>' +
      '<div class="festa-banner" data-follow="1">' + f.imgs.map((n) => '<img src="' + img(n) + '" alt="' + esc(ALT[n]) + '" loading="lazy" decoding="async">').join('') + '</div>' +
      '<div class="sizes-grid">';
    f.tamanhos.forEach((t) => {
      h += '<article class="scard" data-q="' + esc(norm(qf + ' ' + t.cm + ' cm ' + t.fatias + ' fatias')) + '">' +
        '<p class="cm">' + t.cm + '<small>cm</small></p><p class="fat">rende ' + t.fatias + ' fatias</p>' +
        '<p class="price">' + money(t.preco) + '</p>' +
        '<button class="btn btn-primary" type="button" data-config="festa" data-size="' + t.cm + '">Montar meu bolo</button></article>';
    });
    h += '</div><div class="festa-rules" data-follow="1"><h4>Observações</h4><ul>' +
      '<li>50% de entrada no ato da encomenda e o restante na entrega do bolo.</li>' +
      '<li>Em caso de desistência da encomenda 24 horas antes da entrega, não haverá devolução do valor de 50% pago.</li>' +
      '<li>Glitter à parte.</li><li>1 topper grátis.</li><li>Até dois sabores de recheios.</li></ul></div></section>';
    out.push(h);

    $('#catalog').innerHTML = out.join('');
  }

  /* Filtro por categoria + busca */
  const state = { filter: 'todos' };
  function totalItems() { return $$('#catalog [data-q]').length; }

  function applyFilter() {
    const q = norm($('#busca').value.trim());
    let shown = 0;
    $$('#catalog .cat-block').forEach((block) => {
      const catOk = state.filter === 'todos' || block.dataset.cat === state.filter;
      let any = false;
      $$('[data-q]', block).forEach((el) => {
        const ok = catOk && (!q || el.dataset.q.indexOf(q) !== -1);
        el.hidden = !ok;
        if (ok) { any = true; shown++; }
      });
      /* cartão de lista por unidade: aparece se alguma linha aparecer */
      const uc = $('[data-rows]', block);
      if (uc) uc.hidden = !$$('.urow', uc).some((r) => !r.hidden);
      $$('[data-follow]', block).forEach((el) => { el.hidden = !any; });
      block.hidden = !any;
    });
    $('#noResults').hidden = shown > 0;
    $('#resultCount').textContent = shown === 0 ? '' :
      (q || state.filter !== 'todos') ? 'Mostrando ' + shown + ' de ' + totalItems() + ' produtos' : '';
    $$('#filters .fchip').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === state.filter)));
  }
  function setFilter(f) { state.filter = f; applyFilter(); }

  /* ==========================================================================
     PERSONALIZAR PRODUTO (diálogo)
     ========================================================================== */
  const cfgDlg = $('#cfgDlg');
  let cfg = null;

  const chips = (name, list, type) => list.map((x) =>
    '<label class="chip"><input type="' + type + '" name="' + name + '" value="' + esc(x) + '"><span>' + esc(x) + '</span></label>').join('');
  const picked = (name) => $$('#cfgForm input[name="' + name + '"]:checked').map((i) => i.value);

  function openConfig(kind, id, size) {
    cfg = { kind: kind, id: id };
    const body = $('#cfgBody'); let html = '', title = '', cat = '', max = 20;

    if (kind === 'cento') {
      const c = D.centos.find((x) => x.id === id);
      title = c.nome; cat = 'Doces · cento'; cfg.price = c.preco; cfg.c = c;
      html = '<fieldset class="opt-group"><legend>Sabores <span class="opt-note">(escolha um ou mais)</span></legend><div class="chips">' + chips('sabor', c.sabores, 'checkbox') + '</div></fieldset>' +
        '<p class="note">A divisão dos sabores dentro do cento é combinada com você no WhatsApp.</p>';
    } else if (kind === 'bolo') {
      const b = D.bolosCaseiros;
      title = 'Bolo caseiro'; cat = 'Bolos caseiros'; cfg.price = null;
      html = '<fieldset class="opt-group"><legend>Sabor</legend><div class="chips">' + chips('sabor', b.sabores, 'radio') + '</div></fieldset>' +
        '<fieldset class="opt-group"><legend>Cobertura</legend><div class="chips">' +
        b.coberturas.map((c) => '<label class="chip"><input type="radio" name="cob" value="' + c.id + '"><span>' + esc(c.nome) + ' · ' + money(c.preco) + '</span></label>').join('') + '</div></fieldset>';
    } else if (kind === 'salgado') {
      const s = D.salgados;
      title = 'Salgados'; cat = 'Salgados · cento'; cfg.price = s.preco;
      html = '<fieldset class="opt-group"><legend>Sabores <span class="opt-note">(escolha um ou mais)</span></legend><div class="chips">' + chips('sabor', s.sabores, 'checkbox') + '</div></fieldset>' +
        '<p class="note">A divisão dos sabores dentro do cento é combinada com você no WhatsApp.</p>';
    } else if (kind === 'festa') {
      const f = D.festa; max = 5;
      title = 'Bolo de festa'; cat = 'Bolos de festa'; cfg.price = null;
      html = '<fieldset class="opt-group"><legend>Tamanho e valor</legend><div class="sizes">' +
        f.tamanhos.map((t) => '<label class="size"><input type="radio" name="tam" value="' + t.cm + '"' + (String(t.cm) === String(size) ? ' checked' : '') + '><span><b>' + t.cm + ' cm</b><em>rende ' + t.fatias + ' fatias</em><strong>' + money(t.preco) + '</strong></span></label>').join('') + '</div></fieldset>' +
        '<fieldset class="opt-group"><legend>Massa</legend><div class="chips">' + chips('massa', f.massas, 'radio') + '</div></fieldset>' +
        '<fieldset class="opt-group"><legend>Recheio <span class="opt-note">(até dois sabores)</span></legend><div class="chips">' + chips('rech', f.recheios, 'checkbox') + '</div></fieldset>' +
        '<div class="field"><label for="topper">Nome ou tema do topper <span class="opt">(1 grátis)</span></label><input type="text" id="topper" maxlength="80" placeholder="Ex.: Parabéns, Ana!"></div>' +
        '<label class="check"><input type="checkbox" id="glitter">Quero glitter (cobrado à parte)</label>' +
        '<ul class="festa-rules" style="padding:14px 18px"><li>50% de entrada no ato da encomenda e o restante na entrega.</li><li>Desistência 24 horas antes da entrega: sem devolução dos 50% pagos.</li></ul>';
    }

    $('#cfgTitle').textContent = title;
    $('#cfgCat').textContent = cat;
    body.innerHTML = html;
    const q = $('#cfgQty'); q.dataset.max = max; $('output', q).textContent = '1';
    $('#cfgErr').textContent = '';
    updateCfgPrice();
    openDlg(cfgDlg);
    body.scrollTop = 0;
  }

  function cfgUnitPrice() {
    if (!cfg) return null;
    if (cfg.kind === 'bolo') {
      const cb = picked('cob')[0]; const c = D.bolosCaseiros.coberturas.find((x) => x.id === cb);
      return c ? c.preco : null;
    }
    if (cfg.kind === 'festa') {
      const t = picked('tam')[0]; const z = D.festa.tamanhos.find((x) => String(x.cm) === t);
      return z ? z.preco : null;
    }
    return cfg.price;
  }
  function updateCfgPrice() {
    const p = cfgUnitPrice(), n = parseInt($('#cfgQty output').textContent, 10) || 1;
    const unit = { cento: 'o cento', salgado: 'o cento', bolo: 'cada', festa: 'cada' }[cfg.kind];
    $('#cfgPrice').textContent = p == null ? (cfg.kind === 'bolo' ? 'Valor conforme a cobertura' : 'Valor conforme o tamanho') : money(p) + ' ' + unit;
    $('#cfgTotal').textContent = p == null ? '—' : money(p * n);
  }

  $('#cfgBody').addEventListener('change', (e) => {
    if (cfg && cfg.kind === 'festa' && e.target.name === 'rech') {
      const sel = picked('rech');
      $$('#cfgForm input[name="rech"]').forEach((i) => { i.disabled = sel.length >= 2 && !i.checked; });
      $('#cfgErr').textContent = '';
    }
    $('#cfgErr').textContent = '';
    updateCfgPrice();
  });
  $('#cfgForm').addEventListener('submit', (e) => e.preventDefault());

  $('#cfgAdd').addEventListener('click', () => {
    const err = (m) => { $('#cfgErr').textContent = m; };
    const qty = parseInt($('#cfgQty output').textContent, 10) || 1;
    let item;
    if (cfg.kind === 'cento') {
      const s = picked('sabor'); if (!s.length) return err('Escolha ao menos um sabor.');
      item = { key: 'c:' + cfg.id + ':' + s.join('|'), group: 'doces', title: cfg.c.nome + ' (cento)', detail: 'Sabores: ' + s.join(', '), price: cfg.c.preco };
    } else if (cfg.kind === 'bolo') {
      const sb = picked('sabor')[0], cb = picked('cob')[0];
      if (!sb) return err('Escolha o sabor do bolo.');
      if (!cb) return err('Escolha a cobertura (ou sem cobertura).');
      const cob = D.bolosCaseiros.coberturas.find((x) => x.id === cb);
      item = { key: 'b:' + sb + ':' + cb, group: 'bolos', title: 'Bolo caseiro de ' + sb, detail: cob.id === 'sem' ? 'Sem cobertura' : 'Cobertura de ' + cob.nome, price: cob.preco };
    } else if (cfg.kind === 'salgado') {
      const ss = picked('sabor'); if (!ss.length) return err('Escolha ao menos um sabor.');
      item = { key: 's:' + ss.join('|'), group: 'salgados', title: 'Salgados (cento)', detail: 'Sabores: ' + ss.join(', '), price: D.salgados.preco };
    } else {
      const tam = picked('tam')[0], mas = picked('massa')[0], rec = picked('rech');
      if (!tam) return err('Escolha o tamanho do bolo.');
      if (!mas) return err('Escolha a massa.');
      if (!rec.length) return err('Escolha ao menos um recheio (até dois).');
      if (rec.length > 2) return err('Escolha até dois sabores de recheio.');
      const sz = D.festa.tamanhos.find((x) => String(x.cm) === tam);
      const top = $('#topper').value.trim(), gl = $('#glitter').checked;
      let det = 'Massa: ' + mas + ' · Recheio: ' + rec.join(' + ') + ' · ' + sz.fatias + ' fatias';
      det += top ? ' · Topper: ' + top : ' · Topper grátis';
      if (gl) det += ' · Glitter (à parte)';
      item = { key: 'f:' + tam + ':' + mas + ':' + rec.join('|') + ':' + top + ':' + gl, group: 'festa', title: 'Bolo de festa ' + sz.cm + ' cm', detail: det, price: sz.preco, extra: gl };
    }
    addItem(item, qty);
    cfgDlg.close();
    toast('Adicionado ao pedido ✓');
  });

  /* ==========================================================================
     CARRINHO
     ========================================================================== */
  let cart = [];
  (function restore() {
    const saved = load(CART_KEY);
    if (Array.isArray(saved)) {
      cart = saved.filter((i) => i && typeof i.key === 'string' && typeof i.title === 'string' && i.qty > 0 && isFinite(i.price))
        .map((i) => Object.assign({}, i, { qty: Math.min(99, Math.floor(i.qty)) }));
    }
  })();

  const find = (key) => cart.find((i) => i.key === key) || null;
  function addItem(item, qty) {
    const ex = find(item.key);
    if (ex) ex.qty = Math.min(99, ex.qty + qty); else { item.qty = qty; cart.push(item); }
    commit();
  }
  function change(key, delta) {
    const ex = find(key);
    if (ex) { ex.qty = Math.min(99, ex.qty + delta); if (ex.qty <= 0) cart.splice(cart.indexOf(ex), 1); }
    else if (delta > 0 && registry[key]) cart.push(Object.assign({}, registry[key], { qty: 1 }));
    commit();
  }
  const totalCents = () => cart.reduce((s, i) => s + cents(i.price) * i.qty, 0);
  const count = () => cart.reduce((s, i) => s + i.qty, 0);
  const hasGroup = (g) => cart.some((i) => i.group === g);
  function commit() { store(CART_KEY, cart); render(); }

  function thumbOf(i) {
    if (i.group === 'bolos') return img('bolo-caseiro-thumb');
    if (i.group === 'salgados') return img('salgados-thumb');
    if (i.group === 'festa') return img('bolo-festa-1-thumb');
    if (i.key.indexOf('c:') === 0) { const c = D.centos.find((x) => x.id === i.key.split(':')[1]); if (c) return img(c.img + '-thumb'); }
    return img('doces-1-thumb');
  }

  /* datas */
  const z2 = (n) => String(n).padStart(2, '0');
  const localISO = (d) => d.getFullYear() + '-' + z2(d.getMonth() + 1) + '-' + z2(d.getDate());
  function minDate() { const d = new Date(); if (hasGroup('doces')) d.setDate(d.getDate() + DIAS_DOCES); return localISO(d); }
  const brDate = (iso) => { const p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
  const isoValid = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(new Date(s + 'T12:00:00'));

  function summary() {
    const subtotal = totalCents();
    const localidade = $('#localidade').value;
    const delivery = checked('receb') === 'Entrega' ? cents(D.taxasEntrega[localidade] || 0) : 0;
    const t = subtotal + delivery, ent = Math.round(t * ENTRADA);
    return { subtotal: subtotal / 100, delivery: delivery / 100, t: t / 100, ent: ent / 100, rest: (t - ent) / 100 };
  }

  function render() {
    const n = count(), S = summary();
    $('#navCount').textContent = n;
    $('#bar').hidden = n === 0;
    document.body.classList.toggle('has-bar', n > 0);
    $('#barItems').textContent = n + (n === 1 ? ' item' : ' itens');
    $('#barTotal').textContent = 'Total ' + money(S.t) + ' · Sinal ' + money(S.ent);

    $('#lines').innerHTML = cart.map((i) =>
      '<li class="litem"><img src="' + thumbOf(i) + '" alt="" width="64" height="64">' +
      '<div class="litem-main"><div class="litem-h"><span>' + esc(i.title) + '</span><span>' + money(i.price * i.qty) + '</span></div>' +
      (i.detail ? '<div class="litem-d">' + esc(i.detail) + '</div>' : '') +
      '<div class="litem-u">' + money(i.price) + ' cada</div></div>' +
      '<div class="litem-f"><span class="stepper" data-key="' + esc(i.key) + '"><button type="button" data-act="dec" aria-label="Diminuir quantidade de ' + esc(i.title) + '">−</button><output aria-live="polite">' + i.qty + '</output><button type="button" data-act="inc" aria-label="Aumentar quantidade de ' + esc(i.title) + '">+</button></span>' +
      '<button class="link" type="button" data-remove="' + esc(i.key) + '" aria-label="Remover ' + esc(i.title) + '">Remover</button></div></li>').join('');

    const extra = cart.some((i) => i.extra);
    $('#sum').innerHTML =
      '<div><span>Subtotal (' + n + (n === 1 ? ' item' : ' itens') + ')</span><span>' + money(S.subtotal) + '</span></div>' +
      (S.delivery ? '<div><span>Taxa de entrega (' + esc($('#localidade').value) + ')</span><span>' + money(S.delivery) + '</span></div>' : '') +
      '<div class="total"><span>Total</span><span>' + money(S.t) + '</span></div>' +
      '<div class="sinal"><span>Sinal de 50% (no ato da encomenda)</span><span>' + money(S.ent) + '</span></div>' +
      '<div class="rest"><span>Restante (50%) na entrega</span><span>' + money(S.rest) + '</span></div>' +
      (extra ? '<div class="small"><span>Glitter é cobrado à parte; o valor é confirmado no WhatsApp.</span></div>' : '');

    const rules = [];
    if (hasGroup('festa')) rules.push('Bolos de festa: em caso de desistência 24 horas antes da entrega, não há devolução dos 50% pagos.');
    if (checked('receb') === 'Entrega') rules.push('A taxa de entrega é cobrada à parte e varia conforme a localidade.');
    rules.push('Trabalhamos com 50% de entrada no ato da encomenda e o restante na entrega.');
    $('#rulesNote').textContent = rules.join(' ');
    $('#miniSum').innerHTML = '<span>Subtotal <b>' + money(S.subtotal) + '</b></span>' +
      (S.delivery ? '<span>Entrega <b>' + money(S.delivery) + '</b></span>' : '') +
      '<span>Total <b>' + money(S.t) + '</b></span><span>Sinal 50% <b>' + money(S.ent) + '</b></span><span>Restante <b>' + money(S.rest) + '</b></span>';

    /* sincroniza steppers do catálogo */
    $$('#catalog .stepper[data-key]').forEach((st) => {
      const it = find(st.dataset.key), q = it ? it.qty : 0;
      $('output', st).textContent = q;
      $('[data-act="dec"]', st).disabled = q === 0;
    });

    $('#data').min = minDate();
    $('#dataHint').textContent = hasGroup('doces') ? 'Doces: pedidos com ' + DIAS_DOCES + ' dias de antecedência (a partir de ' + brDate(minDate()) + ').' : '';

    if (n === 0 && cartDlg.open) showStep(0);
    else if (n > 0 && step === 0) showStep(1);
    updateMessage();
  }

  /* ---------- Gaveta: etapas ---------- */
  const cartDlg = $('#cartDlg');
  let step = 0;
  function showStep(s) {
    step = cart.length ? s : 0;
    $('#emptyBox').hidden = step !== 0;
    $('#viewCart').hidden = step !== 1;
    $('#form').hidden = step !== 2;
    $('#backBtn').hidden = step !== 2;
    $('#steps').hidden = step === 0;
    $$('#steps li').forEach((li) => {
      const n = +li.dataset.step;
      if (n === step) li.setAttribute('aria-current', 'step'); else li.removeAttribute('aria-current');
      li.classList.toggle('done', n < step);
    });
    $('#cartTitle').textContent = step === 2 ? 'Seus dados' : 'Meu pedido';
    $('#drBody').scrollTop = 0;
  }
  function openCart() { showStep(cart.length ? 1 : 0); openDlg(cartDlg); }

  /* ==========================================================================
     FORMULÁRIO
     ========================================================================== */
  const checked = (name) => { const i = $('input[name="' + name + '"]:checked'); return i ? i.value : ''; };
  function formData() {
    return {
      nome: $('#nome').value.trim(), tel: $('#tel').value.trim(),
      receb: checked('receb') || 'Entrega', end: $('#end').value.trim(), localidade: $('#localidade').value,
      data: $('#data').value, hora: $('#hora').value,
      pag: checked('pag'), obs: $('#obs').value.trim()
    };
  }

  /* telefone brasileiro */
  function maskPhone(v) {
    let d = v.replace(/\D/g, '');
    if (d.length > 11 && d.indexOf('55') === 0) d = d.slice(2);
    d = d.slice(0, 11);
    if (!d) return '';
    if (d.length < 3) return '(' + d;
    if (d.length <= 6) return '(' + d.slice(0, 2) + ') ' + d.slice(2);
    if (d.length <= 10) return '(' + d.slice(0, 2) + ') ' + d.slice(2, 6) + '-' + d.slice(6);
    return '(' + d.slice(0, 2) + ') ' + d.slice(2, 7) + '-' + d.slice(7);
  }
  function phoneOk(v) {
    let d = v.replace(/\D/g, '');
    if ((d.length === 12 || d.length === 13) && d.indexOf('55') === 0) d = d.slice(2);
    if (d.length < 10 || d.length > 11) return false;
    const ddd = +d.slice(0, 2);
    if (ddd < 11 || ddd > 99 || d[1] === '0') return false;
    if (d.length === 11) return d[2] === '9';       // celular
    return /[2-5]/.test(d[2]);                      // fixo
  }

  function check(f) {
    const e = {};
    if (f.nome.length < 2 || !/\S+/.test(f.nome)) e.nome = 'Informe seu nome.';
    if (!f.tel) e.tel = 'Informe seu telefone com DDD.';
    else if (!phoneOk(f.tel)) e.tel = 'Telefone inválido. Use o formato (85) 98888-7777.';
    if (f.receb === 'Entrega' && f.end.length < 5) e.end = 'Informe o endereço de entrega.';
    if (f.receb === 'Entrega' && !f.localidade) e.localidade = 'Selecione a localidade para calcular a taxa de entrega.';
    if (!f.data) e.data = 'Escolha a data.';
    else if (!isoValid(f.data)) e.data = 'Data inválida.';
    else if (f.data < minDate()) e.data = hasGroup('doces')
      ? 'Doces precisam de ' + DIAS_DOCES + ' dias de antecedência. Escolha a partir de ' + brDate(minDate()) + '.'
      : 'Escolha uma data a partir de hoje.';
    if (!f.pag) e.pag = 'Escolha a forma de pagamento.';
    return e;
  }
  const ORDER = ['nome', 'tel', 'end', 'localidade', 'data', 'pag'];
  function showErrors(errs, only) {
    ORDER.forEach((k) => {
      if (only && only.indexOf(k) === -1) return;
      const box = $('[data-f="' + k + '"]'); if (!box) return;
      const msg = errs[k] || '';
      $('.err', box).textContent = msg;
      const inp = $('input[type=text], input[type=tel], input[type=date], select', box);
      if (inp) { if (msg) inp.setAttribute('aria-invalid', 'true'); else inp.removeAttribute('aria-invalid'); }
    });
  }
  function toggleEnd() {
    const visible = checked('receb') === 'Entrega';
    $('#endBox').hidden = !visible;
    $('#localidadeBox').hidden = !visible;
  }

  const form = $('#form');
  form.addEventListener('input', (e) => {
    if (e.target.id === 'tel') e.target.value = maskPhone(e.target.value);
    toggleEnd();
    /* revalida só o que já estava com erro, para não incomodar enquanto digita */
    const bad = ORDER.filter((k) => $('[data-f="' + k + '"] .err').textContent);
    if (bad.length) showErrors(check(formData()), bad);
    $('#formMsg').textContent = '';
    store(FORM_KEY, formData());
    updateMessage();
  });
  form.addEventListener('change', (e) => {
    if (e.target.id === 'localidade' || e.target.name === 'receb') {
      store(FORM_KEY, formData());
      render();
    }
    if (e.target.name === 'receb' || e.target.name === 'pag' || e.target.id === 'data' || e.target.id === 'localidade') {
      const bad = ORDER.filter((k) => $('[data-f="' + k + '"] .err').textContent);
      if (bad.length) showErrors(check(formData()), bad);
    }
  });
  form.addEventListener('focusout', (e) => {
    const box = e.target.closest('[data-f]');
    if (box && ORDER.indexOf(box.dataset.f) !== -1 && (e.target.value || '').length) showErrors(check(formData()), [box.dataset.f]);
  });
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const errs = check(formData());
    showErrors(errs);
    const first = ORDER.find((k) => errs[k]);
    if (first) {
      $('#formMsg').textContent = 'Confira os campos destacados para continuar.';
      const box = $('[data-f="' + first + '"]');
      const target = $('input:not([type=radio]), input[type=radio], select', box);
      if (target) target.focus();
      box.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    $('#formMsg').textContent = '';
    openReview();
  });

  /* restaura dados do formulário */
  (function restoreForm() {
    const f0 = load(FORM_KEY); if (!f0) return;
    ['nome', 'end', 'localidade', 'hora', 'obs'].forEach((k) => { if (typeof f0[k] === 'string') $('#' + k).value = f0[k]; });
    if (typeof f0.tel === 'string') $('#tel').value = maskPhone(f0.tel);
    if (typeof f0.data === 'string' && isoValid(f0.data) && f0.data >= localISO(new Date())) $('#data').value = f0.data;
    $$('input[name="receb"]').forEach((i) => { i.checked = i.value === f0.receb; });
    if (!checked('receb')) $('input[name="receb"][value="Entrega"]').checked = true;
    $$('input[name="pag"]').forEach((i) => { i.checked = i.value === f0.pag; });
  })();
  toggleEnd();

  /* ==========================================================================
     MENSAGEM / REVISÃO / WHATSAPP
     ========================================================================== */
  function buildMessage(orderNumber) {
    const f = formData(), S = summary(), L = [];
    L.push('*Novo pedido – Gostinho Caseiro*' + (orderNumber ? ' — ' + orderNumber : ''), '');
    L.push('*Cliente:* ' + (f.nome || '(informar)'));
    if (f.tel) L.push('*Telefone:* ' + f.tel);
    L.push('*Recebimento:* ' + f.receb + (f.receb === 'Entrega' && f.end ? ' – ' + f.end : ''));
    if (f.receb === 'Entrega' && f.localidade) L.push('*Localidade:* ' + f.localidade);
    L.push('*Data:* ' + (f.data ? brDate(f.data) : '(informar)') + (f.hora ? ' às ' + f.hora : ''));
    L.push('*Pagamento:* ' + (f.pag || '(informar)'), '');
    L.push('*Itens do pedido*');
    cart.forEach((i) => {
      L.push('• ' + i.qty + 'x ' + i.title + ' – ' + money(i.price * i.qty));
      if (i.detail) L.push('   ' + i.detail);
    });
    L.push('', '*Subtotal:* ' + money(S.subtotal));
    if (S.delivery) L.push('*Taxa de entrega (' + f.localidade + '):* ' + money(S.delivery));
    L.push('*Total:* ' + money(S.t));
    L.push('*Entrada (50%):* ' + money(S.ent));
    L.push('*Restante na entrega (50%):* ' + money(S.rest));
    if (cart.some((i) => i.extra)) L.push('_Glitter cobrado à parte, valor a combinar._');
    if (f.obs) L.push('', '*Observações:* ' + f.obs);
    L.push('', '_Pedido enviado pelo site; sujeito à confirmação da confeitaria._');
    return L.join('\n');
  }
  const waUrl = (text) => 'https://wa.me/' + D.whatsapp + '?text=' + encodeURIComponent(text);
  function updateMessage() { $('#send').href = waUrl(buildMessage()); }

  const revDlg = $('#reviewDlg');
  function openReview() {
    const f = formData(), S = summary();
    $('#revEyebrow').textContent = 'Última etapa'; $('#revTitle').textContent = 'Confira seu pedido';
    $('#revFootSend').hidden = false; $('#revFootDone').hidden = true;
    $('#revBody').innerHTML =
      '<div class="rev-block"><h3>Itens</h3><ul class="rev-items">' + cart.map((i) =>
        '<li><span>' + i.qty + '× ' + esc(i.title) + (i.detail ? '<small>' + esc(i.detail) + '</small>' : '') + '</span><span>' + money(i.price * i.qty) + '</span></li>').join('') + '</ul></div>' +
      '<div class="rev-block"><h3>Valores</h3><dl><dt>Subtotal</dt><dd>' + money(S.subtotal) + '</dd>' +
      (S.delivery ? '<dt>Taxa de entrega (' + esc(f.localidade) + ')</dt><dd>' + money(S.delivery) + '</dd>' : '') +
      '<dt>Total</dt><dd>' + money(S.t) + '</dd><dt>Sinal de 50%</dt><dd>' + money(S.ent) + '</dd><dt>Restante na entrega</dt><dd>' + money(S.rest) + '</dd></dl>' +
      (cart.some((i) => i.extra) ? '<p class="opt-note">Glitter cobrado à parte, valor a combinar.</p>' : '') + '</div>' +
      '<div class="rev-block"><h3>Seus dados</h3><dl>' +
        '<dt>Nome</dt><dd>' + esc(f.nome) + '</dd><dt>Telefone</dt><dd>' + esc(f.tel) + '</dd>' +
        '<dt>Recebimento</dt><dd>' + esc(f.receb) + '</dd>' +
        (f.receb === 'Entrega' ? '<dt>Endereço</dt><dd>' + esc(f.end) + '</dd><dt>Localidade</dt><dd>' + esc(f.localidade) + '</dd>' : '') +
        '<dt>Data</dt><dd>' + brDate(f.data) + (f.hora ? ' às ' + esc(f.hora) : '') + '</dd>' +
        '<dt>Pagamento</dt><dd>' + esc(f.pag) + '</dd>' +
        (f.obs ? '<dt>Observações</dt><dd>' + esc(f.obs) + '</dd>' : '') + '</dl></div>' +
      '<p class="warn"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.1"/></svg>' +
      '<span>Seu pedido ainda <b>não está confirmado</b>. Ele será enviado pelo WhatsApp e só vale depois da resposta da confeitaria. Aguarde o retorno para combinar o sinal de 50%.</span></p>';
    updateMessage();
    openDlg(revDlg);
    $('#revBody').scrollTop = 0;
  }

  let sentOrderSaved = false;
  $('#send').addEventListener('click', () => {
    if (!sentOrderSaved) {
      try {
        const f = formData(), S = summary();
        const saved = load('gc-local-orders');
        const orders = Array.isArray(saved) ? saved : [];
        let nextId = Number(localStorage.getItem('gc-local-next-id') || '1');
        if (!Number.isFinite(nextId) || nextId < 1) nextId = 1;
        const orderNumber = 'GC-' + String(nextId).padStart(5, '0');
        orders.unshift({
          id: nextId,
          orderNumber,
          customer_name: f.nome,
          phone: f.tel,
          fulfillment: f.receb,
          address: f.receb === 'Entrega' ? f.end : '',
          delivery_locality: f.receb === 'Entrega' ? f.localidade : '',
          delivery_fee: S.delivery,
          delivery_date: f.data,
          delivery_time: f.hora,
          payment_method: f.pag,
          notes: f.obs,
          items: cart.map((i) => ({ qty: i.qty, title: i.title, detail: i.detail || '', price: i.price })),
          total: S.t,
          paid: 0,
          status: 'Aguardando confirmação',
          created_at: new Date().toISOString()
        });
        store('gc-local-orders', orders);
        localStorage.setItem('gc-local-next-id', String(nextId + 1));
        sentOrderSaved = true;
        $('#send').href = waUrl(buildMessage(orderNumber));
      } catch (e) {
        toast('Não foi possível registrar o pedido no painel.');
      }
    }
    setTimeout(() => {
      $('#revEyebrow').textContent = 'Quase lá'; $('#revTitle').textContent = 'Pedido encaminhado';
      $('#revBody').innerHTML =
        '<div class="done-box"><span class="okmark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg></span>' +
        '<h3>O WhatsApp abriu com o seu pedido</h3>' +
        '<p>Para concluir, <b>toque em enviar</b> na conversa com a confeitaria.</p>' +
        '<p class="warn" style="text-align:left"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v5M12 16.5v.1"/></svg><span>Atenção: o pedido <b>só é confirmado depois da resposta da confeitaria</b>. Guarde a conversa para combinar o sinal de 50%.</span></p>' +
        '<p>Se o WhatsApp não abriu, volte e use “Copiar pedido”.</p></div>';
      $('#revFootSend').hidden = true; $('#revFootDone').hidden = false;
      $('#revBody').scrollTop = 0;
      $('#finishBtn').focus();
    }, 200);
  });
  $('#finishBtn').addEventListener('click', () => {
    cart = []; commit(); revDlg.close(); cartDlg.close();
    localStorage.removeItem(FORM_KEY);
    form.reset();
    $$('input[name="receb"]').forEach((i) => { i.checked = i.value === 'Entrega'; });
    $$('input[name="pag"]').forEach((i) => { i.checked = false; });
    toggleEnd();
    showErrors({});
    sentOrderSaved = false;
    toast('Pedido limpo. Obrigada pela encomenda! 💗');
  });

  /* Copiar pedido */
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise((res, rej) => {
      const ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;top:0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy') ? res() : rej(); } catch (e) { rej(e); } finally { ta.remove(); }
    });
  }

  /* ==========================================================================
     EVENTOS GLOBAIS
     ========================================================================== */
  document.addEventListener('click', (e) => {
    const t = e.target;
    let b;

    if ((b = t.closest('[data-act]'))) {
      const st = b.closest('.stepper'), d = b.dataset.act === 'inc' ? 1 : -1;
      if (st.dataset.key) { change(st.dataset.key, d); return; }
      const out = $('output', st), min = +st.dataset.min || 1, max = +st.dataset.max || 99;
      out.textContent = Math.min(max, Math.max(min, (parseInt(out.textContent, 10) || 1) + d));
      if (st.id === 'cfgQty') updateCfgPrice();
      return;
    }
    if ((b = t.closest('[data-remove]'))) { const it = find(b.dataset.remove); if (it) { cart.splice(cart.indexOf(it), 1); commit(); toast('Item removido'); } return; }
    if ((b = t.closest('[data-config]'))) { openConfig(b.dataset.config, b.dataset.id, b.dataset.size); return; }
    if (t.closest('[data-open-cart]')) { openCart(); return; }
    if ((b = t.closest('[data-close]'))) {
      const dlg = b.closest('dialog'); if (dlg) dlg.close();
      if (b.dataset.goto) { const el = $(b.dataset.goto); if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 60); }
      return;
    }
    if ((b = t.closest('[data-lb]'))) { openLightbox(b); return; }
    if ((b = t.closest('.cat[data-filter]'))) { $('#busca').value = ''; setFilter(b.dataset.filter); return; }
    if ((b = t.closest('.fchip'))) { setFilter(b.dataset.filter); return; }
    /* clique no fundo escurecido fecha o diálogo */
    if (t.tagName === 'DIALOG' && t.open) t.close();
  });

  if ($('#busca')) $('#busca').addEventListener('input', applyFilter);
  if ($('#clearSearch') && $('#busca')) $('#clearSearch').addEventListener('click', () => { $('#busca').value = ''; setFilter('todos'); $('#busca').focus(); });
  $('#toForm').addEventListener('click', () => showStep(2));
  $('#backBtn').addEventListener('click', () => showStep(1));
  $('#clearBtn').addEventListener('click', () => { if (confirm('Limpar todos os itens do pedido?')) { cart = []; commit(); toast('Pedido limpo'); } });
  $('#copyBtn').addEventListener('click', () => {
    copyText(buildMessage()).then(() => toast('Pedido copiado ✓'), () => toast('Não foi possível copiar. Use o botão do WhatsApp.'));
  });

  /* menu mobile */
  const menuBtn = $('#menuBtn'), nav = $('#nav');
  if (menuBtn && nav) {
    function closeMenu() {
      nav.classList.remove('open');
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.setAttribute('aria-label', 'Abrir menu');
    }
    menuBtn.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    });
    nav.addEventListener('click', (e) => { if (e.target.closest('a')) closeMenu(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('open')) { closeMenu(); menuBtn.focus(); } });
    document.addEventListener('click', (e) => { if (nav.classList.contains('open') && !e.target.closest('.site-header')) closeMenu(); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 900) closeMenu(); });
  }

  /* galeria + lightbox */
  const GALLERY = ['bolo-festa-2', 'doces-1', 'salgados', 'doces-2', 'bolo-festa-1'];
  if ($('#gallery')) $('#gallery').innerHTML = GALLERY.map((n, i) =>
    '<li><button class="gitem" type="button" data-lb="' + n + '" aria-label="Ampliar foto: ' + esc(ALT[n]) + '">' +
    '<img src="' + img(i === 0 ? n : n + '-sm') + '" alt="' + esc(ALT[n]) + '" loading="lazy" decoding="async"><span>' + GAL_LABEL[n] + '</span></button></li>').join('');
  function openLightbox(b) {
    const n = b.dataset.lb;
    $('#lbImg').src = img(n); $('#lbImg').alt = ALT[n]; $('#lbCap').textContent = ALT[n];
    openDlg($('#lightbox'));
  }

  /* depoimentos (só com avaliações reais cadastradas em data.js) */
  if (Array.isArray(D.depoimentos) && D.depoimentos.length && $('#reviews') && $('#avaliacoes')) {
    $('#reviews').innerHTML = D.depoimentos.map((r) =>
      '<li><figure class="review" style="margin:0"><blockquote>“' + esc(r.texto) + '”</blockquote><figcaption>' + esc(r.nome) + '</figcaption></figure></li>').join('');
    $('#avaliacoes').hidden = false; $('#navAval').hidden = false;
  }

  /* links de contato */
  const greet = 'Olá! Vim pelo site do Gostinho Caseiro e gostaria de fazer uma encomenda.';
  const fab = $('#fab');
  if (fab) fab.href = waUrl(greet);
  if ($('#ftWa')) { $('#ftWa').href = waUrl(greet); $('#ftWa').textContent = D.whatsappLabel; }
  if ($('#ftIg')) { $('#ftIg').href = D.instagram.url; $('#ftIg').textContent = D.instagram.handle; }
  if ($('#ano')) $('#ano').textContent = new Date().getFullYear();

  /* ---------- Início ---------- */
  if ($('#catalog')) { renderCatalog(); applyFilter(); }
  /* links diretos (#doces etc.) sempre mostram tudo */
  window.addEventListener('hashchange', () => {
    if (/^#(doces|bolos-caseiros|salgados|bolos-festa)$/.test(location.hash) && state.filter !== 'todos') { $('#busca').value = ''; setFilter('todos'); }
  });
  render();
})();