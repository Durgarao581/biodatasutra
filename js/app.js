{
  const $ = s => document.querySelector(s);
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const T = id => TEMPLATES.find(t => t.id === id) || TEMPLATES[0];
  const KEY = 'shubh-biodata-v2';

  /* ---------- state ---------- */
  /* Field layout: section order, field order, custom fields/sections, hidden fields and renamed labels */
  const defLayout = () => ({ secs: SECTIONS.map(S => ({ id: S.id, fields: S.fields.slice() })), custom: {}, hidden: {}, labels: {} });
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  /* Designs made for a particular faith bring their own symbol and blessing line, until the user picks their own */
  function applyFaith(t) {
    if (t.sym || t.inv) { if (st.faith !== false) { st.sym = t.sym || st.sym; if (t.inv) { st.invId = t.inv; st.inv = null; } st.faith = true; } }
    else if (st.faith === true) { st.sym = 'om'; st.invId = 'ganesha'; st.inv = null; st.faith = undefined; }
  }
  /* Anonymous usage events: never send biodata details */
  let shareFile = null;
  const track = (name, params) => { try { if (window.gtag) gtag('event', name, params || {}); } catch (e) {} };
  const blank = () => ({ credit: true, font: '', lay: defLayout(), tpl: 'maharani', pal: 0, lang: 'en', invId: 'ganesha', inv: null, ttl: '', sym: 'om', shape: '', accent: '', photo: '', pz: 1, px: 50, py: 50, par: 0, sample: true, data: {} });
  let st = blank();
  try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && s.data) st = Object.assign(blank(), s); } catch (e) {}
  /* Older saves kept extra details as "Label: value" lines: turn them into real custom fields */
  function migrate() {
    if (!st.lay || !Array.isArray(st.lay.secs)) st.lay = defLayout();
    ['custom', 'hidden', 'labels'].forEach(k => { if (!st.lay[k]) st.lay[k] = {}; });
    if (st.data && st.data.extra) {
      const P = st.lay.secs.find(x => x.id === 'personal') || st.lay.secs[0];
      String(st.data.extra).split('\n').map(l => l.trim()).filter(Boolean).forEach(l => {
        const i = l.indexOf(':'), k = uid('c');
        st.lay.custom[k] = { label: i > 0 ? l.slice(0, i).trim() : l };
        st.data[k] = i > 0 ? l.slice(i + 1).trim() : '';
        if (P) P.fields.push(k);
      });
      delete st.data.extra;
    }
  }
  migrate();
  let saveT;
  const save = () => { clearTimeout(saveT); saveT = setTimeout(() => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }, 400); };

  const L = (k, lang) => (LABELS[k] && LABELS[k][lang]) || k;
  const isProse = id => !!(SECTIONS.find(x => x.id === id) || {}).prose;
  const fLabel = (lay, k, lang) => (lay.labels[k] || '').trim() || (lay.custom[k] ? (lay.custom[k].label || '').trim() || 'New field' : L(k, lang));
  const sTitle = (lay, id, lang) => (lay.labels[id] || '').trim() || (lay.custom[id] ? (lay.custom[id].label || '').trim() || 'New section' : L(id, lang));
  const invText = s => s.inv !== null ? s.inv : (INVOCATIONS.find(i => i.id === s.invId) || INVOCATIONS[0])[s.lang];

  /* ---------- sheet rendering ---------- */
  function look(s) {
    const t = T(s.tpl), base = Object.assign({}, t.v, t.pals[s.pal] || t.pals[0]), v = Object.assign({}, base);
    const F = s.font && FONT_STYLES.find(f => f.id === s.font);
    if (F) { v.fh = F.fh; v.fb = F.fb; v.fn = F.fn; v.ns = F.ns; }
    if (s.accent) { v.c1 = v.c2 = s.accent; ['panel', 'water', 'band'].forEach(k => { if (base[k] && base[k] === base.c1) v[k] = s.accent; }); }
    return [t, v];
  }
  const flo = (c, flip) => `<svg width="70" height="14" viewBox="0 0 70 14"><g ${flip ? 'transform="translate(70 0) scale(-1 1)"' : ''}><path d="M2 7H44" stroke="${c}" stroke-width="1.3"/><path d="M44 7C50 1 58 1 60 6C61 10 56 12 54 9" fill="none" stroke="${c}" stroke-width="1.3"/><circle cx="66" cy="7" r="2.6" fill="${c}"/><circle cx="2" cy="7" r="1.6" fill="${c}"/></g></svg>`;
  const lf = (c, flip) => `<svg width="34" height="16" viewBox="0 0 34 16"><g ${flip ? 'transform="translate(34 0) scale(-1 1)"' : ''}><path d="M2 8H30" stroke="${c}" stroke-width="1.2"/><path d="M12 8C14 2 20 1 24 2C22 6 18 8 12 8ZM18 8C20 13 26 14 30 13C27 9 23 8 18 8Z" fill="${c}"/></g></svg>`;
  const ico = (id, c) => `<svg width="20" height="20" viewBox="0 0 24 24"><path d="${ICONS[id] || 'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01'}" fill="none" stroke="${c}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const rule = c => `<div class="rule"><svg width="250" height="16" viewBox="0 0 250 16"><g transform="translate(0 1)">${flo(c).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><path d="M125 2L131 8L125 14L119 8Z" fill="${c}"/><g transform="translate(180 1)">${flo(c, 1).replace(/^<svg[^>]*>|<\/svg>$/g, '')}</g><path d="M74 8H112M138 8H176" stroke="${c}" stroke-width="1"/></svg></div>`;
  const heading = (hs, id, text, v) => {
    const x = `<span>${esc(text)}</span>`;
    if (hs === 'flourish') return `<div class="h3 fl">${flo(v.c3)}${x}${flo(v.c3, 1)}</div>`;
    if (hs === 'leaf') return `<div class="h3 lf">${lf(v.c3)}${x}${lf(v.c3, 1)}</div>`;
    if (hs === 'ribbon') return `<div class="h3 rb">${x}</div>`;
    if (hs === 'center') return `<div class="h3 ct">${x}</div>`;
    if (hs === 'icon') return `<div class="h3 ic">${ico(id, v.c3)}${x}</div>`;
    return `<div class="h3 ln">${x}</div>`;
  };

  function sheetHTML(s, data, sampleMode) {
    const [t, v] = look(s), lang = s.lang, LG = LANGS[lang];
    const vars = Object.entries({ c1: v.c1, c2: v.c2, c3: v.c3, ink: v.ink, fh: v.fh, fb: v.fb, fn: v.fn, pad: v.pad, pt: v.pt || '#fff' })
      .map(([k, x]) => `--${k}:${x}`).join(';') + (LG.fh ? `;--lfh:${LG.fh};--lfb:${LG.fb}` : '');

    const extra = String(data.extra || '').split('\n').map(l => l.trim()).filter(Boolean).map(l => {
      const i = l.indexOf(':'); return i > 0 ? [l.slice(0, i).trim(), l.slice(i + 1).trim()] : [l, ''];
    });
    const lay = s.lay || defLayout(), ids = lay.secs.map(x => x.id);
    const row = (lb, val) => `<div class="row"><span class="lb">${esc(lb)}</span><span class="cl">:</span><span class="val">${esc(val)}</span></div>`;
    const sec = (id, skip = []) => {
      const S = lay.secs.find(x => x.id === id); if (!S) return null;
      const prose = isProse(id);
      const fs = S.fields.filter(f => !lay.hidden[f] && !skip.includes(f) && String(data[f] || '').trim());
      let body = prose ? fs.map(f => `<p><b>${esc(fLabel(lay, f, lang))}:</b> ${esc(data[f])}</p>`).join('') : fs.map(f => row(fLabel(lay, f, lang), data[f])).join('');
      let n = fs.length;
      if (id === 'personal' && !prose) { body += extra.map(([a, b]) => row(a, b)).join(''); n += extra.length; }
      return body ? { id, html: body, n, prose } : null;
    };
    const hsFor = inPanel => inPanel && t.hs === 'icon' ? 'icon' : t.hs;
    const wrap = (x, pre = '', inPanel) => x ? `<div class="sec ${x.prose ? 'prose' : ''}">${heading(hsFor(inPanel), x.id, sTitle(lay, x.id, lang), v)}${pre}${x.html}</div>` : '';
    /* Sections print in the user's order; two short neighbours share a row */
    const flow = (list, skipName, phIn = '', phTop = '') => {
      const xs = list.map(id => sec(id, id === 'personal' && skipName ? ['name'] : [])).filter(Boolean);
      const short = x => x && !x.prose && x.id !== 'personal' && x.n <= 4;
      let out = '', placed = !phIn;
      for (let i = 0; i < xs.length; i++) {
        const a = xs[i], b = xs[i + 1];
        if (short(a) && short(b)) { out += `<div class="duo">${wrap(a)}${wrap(b)}</div>`; i++; continue; }
        if (a.id === 'personal' && !placed) { out += wrap(a, phIn); placed = true; continue; }
        out += wrap(a);
      }
      return (placed ? '' : phTop) + out;
    };
    const PAN = ['horoscope', 'contact'];

    const inv = invText(s), sym = (SYMBOLS[s.sym] || SYMBOLS.none)(v.c3);
    const hd = (rl = true) => `<div class="hd">${sym ? `<div class="sym">${sym}</div>` : ''}${inv ? `<div class="inv">${esc(inv)}</div>` : ''}
      <div class="ttl">${esc(s.ttl || L('title', lang))}</div>${rl ? rule(v.c3) : ''}</div>`;
    const photo = s.photo || (sampleMode ? SAMPLE_PHOTO : '');
    const shape = s.shape || t.photo;
    const own = !!s.photo, pz = own ? +s.pz || 1 : 1;
    const ph = (extraCls = '') => photo ? `<div class="ph ${shape} ${extraCls}" data-z="${pz}" data-ar="${own ? +s.par || 0 : 0}" style="background-image:url('${photo}');background-position:${own ? +s.px : 50}% ${own ? +s.py : 50}%"></div>` : '';
    const nmCls = (v.ns || t.nameStyle) === 'script' ? '' : 'serif';
    const name = data.name ? `<div class="nm ${nmCls}">${esc(data.name)}</div>` : '';

    let inner;
    if (t.layout === 'side') {
      inner = `<div class="in side"><div class="pan fit">${ph()}${name}${ids.filter(id => PAN.includes(id)).map(id => wrap(sec(id), '', 1)).join('')}</div>
        <div class="main fit">${hd()}${ids.filter(id => !PAN.includes(id)).map(id => wrap(sec(id, id === 'personal' ? ['name'] : []))).join('')}</div></div>`;
    } else if (t.layout === 'band') {
      const init = data.name ? Array.from(String(data.name).trim())[0] : '';
      const lead = photo ? ph() : (init ? `<div class="mono">${esc(init)}</div>` : '');
      inner = `<div class="in bandl"><div class="band">${hd()}</div>
        <div class="top">${lead}<div class="nmw">${name}${data.occupation ? `<div class="sub">${esc(data.occupation)}</div>` : ''}</div></div>
        <div class="body fit">${flow(ids, true)}</div></div>`;
    } else {
      inner = `<div class="in classic fit">${hd(!name)}${name}${name ? rule(v.c3) : ''}${flow(ids, !!name, ph(), ph('top'))}</div>`;
    }
    const credit = s.credit === false ? '' : '<div class="credit"><span>Made free at biodata.rupify.co.in</span></div>';
    return `<div class="sheet l-${t.layout}" data-lang="${lang}" style="${esc(vars).replace(/&#39;/g, "'")}">${t.deco(v, t.id + (s.pal || 0))}${inner}${credit}</div>`;
  }

  /* Zoom works like "cover" made bigger: the side that fills the frame grows by the zoom factor */
  function zoomPhotos(sheet) {
    sheet.querySelectorAll('.ph').forEach(p => {
      const z = +p.dataset.z || 1, ar = +p.dataset.ar;
      if (z === 1 || !ar || !p.offsetHeight) { p.style.backgroundSize = ''; return; }
      p.style.backgroundSize = ar > p.offsetWidth / p.offsetHeight ? `auto ${z * 100}%` : `${z * 100}% auto`;
    });
  }

  /* Shrink text until every column fits on one page */
  function fit(sheet) {
    zoomPhotos(sheet);
    const boxes = [...sheet.querySelectorAll('.fit')];
    const ok = () => boxes.every(b => b.scrollHeight <= b.clientHeight + 1);
    let k = 1; sheet.style.setProperty('--k', k);
    while (!ok() && k > 0.7) { k = +(k - 0.025).toFixed(3); sheet.style.setProperty('--k', k); }
  }

  /* Scale an A4 sheet into any box */
  const scalers = new Set();
  const ro = new ResizeObserver(es => es.forEach(e => {
    const sh = e.target.firstElementChild; if (sh) sh.style.transform = `scale(${e.target.clientWidth / 794})`;
  }));
  function mount(box, html) {
    box.innerHTML = html;
    const sh = box.firstElementChild;
    sh.style.transform = `scale(${box.clientWidth / 794})`;
    fit(sh);
    if (!scalers.has(box)) { scalers.add(box); ro.observe(box); }
  }
  const dataFor = s => s.sample ? SAMPLE : s.data;
  const render = s => sheetHTML(s, dataFor(s), s.sample);

  /* ---------- hero + gallery ---------- */
  /* back-left: Telugu, back-right: Tamil, front: English */
  const fanSpec = [['blossom', 'te', 'venkatesa', 'om'], ['kovil', 'ta', 'ganesha', 'kalash'], ['maharani', 'en', 'ganesha', 'om']];
  $('#fan').innerHTML = fanSpec.map(() => '<div class="card"><div class="scaler"></div></div>').join('');
  const fanBoxes = [...document.querySelectorAll('#fan .scaler')];
  const tags = ['All', ...new Set(TEMPLATES.map(t => t.tag))];
  $('#tags').innerHTML = tags.map((g, i) => `<button type="button" class="chip" data-g="${esc(g)}" aria-pressed="${i === 0}">${esc(g)}</button>`).join('');
  $('#gallery').innerHTML = TEMPLATES.map((t, i) => `<div class="tcard${i >= 6 ? ' x' : ''}" data-t="${t.id}" data-g="${esc(t.tag)}" data-p="0">
    <button type="button" class="pick" aria-label="Use ${esc(t.name)}"><div class="scaler"></div></button>
    <div class="meta"><div><b>${esc(t.name)}</b><span>${esc(t.tag)} · ${t.pals.length} colours</span></div>
    <div class="dots">${t.pals.map((p, i) => { const c = p.c1 || t.v.c1; return `<button type="button" class="dot" data-p="${i}" aria-label="${esc(p.n)}" title="${esc(p.n)}" aria-pressed="${i === 0}" style="background:${c}"></button>`; }).join('')}</div></div></div>`).join('');
  const drawCard = c => { const t = T(c.dataset.t); mount(c.querySelector('.scaler'), sheetHTML(Object.assign(blank(), { tpl: t.id, pal: +c.dataset.p }, t.sym ? { sym: t.sym } : {}, t.inv ? { invId: t.inv } : {}), SAMPLE, true)); };
  /* Gallery cards are drawn only when they scroll near the screen. This keeps the first load light on
     budget phones, and the fonts of designs nobody looks at are never downloaded. */
  const lazy = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    lazy.unobserve(e.target); e.target.dataset.drawn = '1'; drawCard(e.target);
  }), { rootMargin: '400px 0px' }) : null;
  function drawShowcase(redraw) {
    fanSpec.forEach(([id, lang, inv, sym], i) => mount(fanBoxes[i], sheetHTML(Object.assign(blank(), { tpl: id, lang, invId: inv, sym }), SAMPLE, true)));
    document.querySelectorAll('#gallery .tcard').forEach(c => {
      if (!lazy || c.dataset.drawn) { if (!redraw || c.dataset.drawn || !lazy) { c.dataset.drawn = '1'; drawCard(c); } }
      else if (!redraw) lazy.observe(c);
    });
  }
  $('#tags').addEventListener('click', e => {
    const b = e.target.closest('.chip'); if (!b) return;
    document.querySelectorAll('#tags .chip').forEach(c => c.setAttribute('aria-pressed', c === b));
    document.querySelectorAll('#gallery .tcard').forEach(c => c.hidden = b.dataset.g !== 'All' && c.dataset.g !== b.dataset.g);
    $('#gallery').classList.toggle('short', b.dataset.g === 'All' && !$('#gallery').dataset.all);
  });
  $('#moreDesigns').textContent = `Show all ${TEMPLATES.length} designs`;
  $('#moreDesigns').addEventListener('click', () => { $('#gallery').classList.remove('short'); $('#gallery').dataset.all = '1'; track('show_all_designs'); });
  $('#gallery').addEventListener('click', e => {
    const card = e.target.closest('.tcard'); if (!card) return;
    const dot = e.target.closest('.dot');
    if (dot) { card.dataset.drawn = '1'; if (lazy) lazy.unobserve(card); card.dataset.p = dot.dataset.p; card.querySelectorAll('.dot').forEach(d => d.setAttribute('aria-pressed', d === dot)); drawCard(card); return; }
    if (!e.target.closest('.pick')) return;
    st.tpl = card.dataset.t; st.pal = +card.dataset.p; st.accent = ''; st.shape = ''; applyFaith(T(st.tpl)); syncControls(); draw(); save();
    track('select_design', { design: st.tpl, colour: T(st.tpl).pals[st.pal].n, from: 'gallery' });
    if (mk.dataset.view !== 'form') setView('form', false);
    $('#make').scrollIntoView({ behavior: 'smooth' });
  });

  /* ---------- form ---------- */
  const help = { dob: '14 March 1997', tob: '6:42 AM', height: `5' 4"`, income: '₹12 LPA', siblings: '1 younger brother', phone: '+91 …' };
  const openSecs = new Set(['personal', 'horoscope', 'family']);
  let renaming = null;
  const IB = (a, label, txt, off) => `<button type="button" class="ib" data-a="${a}" aria-label="${label}" title="${label}" ${off ? 'disabled' : ''}>${txt}</button>`;
  function fillValues() { document.querySelectorAll('#fields [data-f]').forEach(el => el.value = st.sample ? '' : (st.data[el.dataset.f] || '')); }
  function buildForm() {
    const lay = st.lay;
    $('#fields').innerHTML = lay.secs.map((S, si) => {
      const prose = isProse(S.id), cs = !!lay.custom[S.id];
      const vis = S.fields.filter(f => !lay.hidden[f]), hid = S.fields.filter(f => lay.hidden[f]);
      const fields = vis.map((f, fi) => {
        const cf = !!lay.custom[f], big = prose || f === 'address';
        const hint = cf ? '' : (prose ? SAMPLE[f] : help[f] || '');
        const ctl = big ? `<textarea id="in-${f}" data-f="${f}" placeholder="${esc(hint)}"></textarea>` : `<input id="in-${f}" data-f="${f}" placeholder="${esc(hint)}">`;
        return `<div class="fld ${big ? 'wide' : ''}" data-k="${f}" data-s="${S.id}">
          <div class="fh"><label class="fl" for="in-${f}">${esc(fLabel(lay, f, 'en'))}</label><span class="fc">${IB('fup', 'Move up', '↑', fi === 0)}${IB('fdown', 'Move down', '↓', fi === vis.length - 1)}${IB('fren', 'Rename', '✎')}${cf ? IB('fdel', 'Delete field', '✕') : IB('fhide', 'Hide field', '✕')}</span></div>
          <input class="ren" data-ren="${f}" aria-label="New name for this field" value="${esc(cf ? lay.custom[f].label : (lay.labels[f] || ''))}" placeholder="${cf ? 'Field name, e.g. Mother tongue' : 'New name (empty = ' + esc(L(f, 'en')) + ')'}" ${renaming === f ? '' : 'hidden'}>
          ${ctl}</div>`;
      }).join('');
      return `<details class="panel" data-s="${S.id}" ${openSecs.has(S.id) ? 'open' : ''}>
        <summary><span class="st">${esc(sTitle(lay, S.id, 'en'))}</span><span class="sc">${IB('sup', 'Move section up', '↑', si === 0)}${IB('sdown', 'Move section down', '↓', si === lay.secs.length - 1)}${IB('sren', 'Rename section', '✎')}${cs ? IB('sdel', 'Delete section', '✕') : ''}</span></summary>
        <input class="ren sren" data-ren="${S.id}" aria-label="New name for this section" value="${esc(cs ? lay.custom[S.id].label : (lay.labels[S.id] || ''))}" placeholder="${cs ? 'Section name, e.g. Property details' : 'New name (empty = ' + esc(L(S.id, 'en')) + ')'}" ${renaming === S.id ? '' : 'hidden'}>
        <div class="f">${fields || '<p class="hint wide">No fields yet.</p>'}</div>
        ${hid.length ? `<p class="hint">Hidden: ${hid.map(f => `<button type="button" class="chip mini" data-a="fshow" data-k="${f}">${esc(fLabel(lay, f, 'en'))} ↺</button>`).join(' ')}</p>` : ''}
        <button type="button" class="btn alt add" data-a="fadd">+ Add field</button>
      </details>`;
    }).join('') + `<div class="row2"><button type="button" class="btn alt" data-a="sadd">+ Add section</button><button type="button" class="btn alt" data-a="reset">Reset fields and order</button></div>
      <p class="hint">Renamed and custom labels print exactly as you type them, in any language.</p>`;
    fillValues();
    if (renaming) { const el = document.querySelector(`#fields [data-ren="${renaming}"]`); if (el) { el.focus(); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); } renaming = null; }
  }
  $('#fields').addEventListener('toggle', e => { const d = e.target; if (d.dataset && d.dataset.s) d.open ? openSecs.add(d.dataset.s) : openSecs.delete(d.dataset.s); }, true);
  $('#fields').addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.dataset.ren) { e.preventDefault(); e.target.hidden = true; } });
  $('#fields').addEventListener('click', e => {
    const b = e.target.closest('[data-a]'); if (!b) return;
    e.preventDefault();
    const lay = st.lay, a = b.dataset.a, fld = b.closest('.fld'), det = b.closest('details');
    const k = b.dataset.k || (fld && fld.dataset.k), sid = det && det.dataset.s;
    const S = lay.secs.find(x => x.id === sid);
    const move = dir => {
      const vis = S.fields.filter(f => !lay.hidden[f]), i = vis.indexOf(k), j = i + dir;
      if (j < 0 || j >= vis.length) return false;
      const p = S.fields.indexOf(vis[i]), q = S.fields.indexOf(vis[j]); [S.fields[p], S.fields[q]] = [S.fields[q], S.fields[p]]; return true;
    };
    switch (a) {
      case 'fup': case 'fdown': if (!move(a === 'fup' ? -1 : 1)) return; break;
      case 'fren': case 'sren': {
        const el = a === 'fren' ? fld.querySelector('.ren') : det.querySelector('.sren');
        el.hidden = !el.hidden; if (a === 'sren') det.open = true; if (!el.hidden) el.focus(); return;
      }
      case 'fhide': lay.hidden[k] = true; toast('Field hidden. Find it under "Hidden" to bring it back.'); break;
      case 'fshow': delete lay.hidden[k]; break;
      case 'fdel': S.fields = S.fields.filter(f => f !== k); delete lay.custom[k]; delete st.data[k]; break;
      case 'fadd': { const nk = uid('c'); lay.custom[nk] = { label: '' }; S.fields.push(nk); renaming = nk; break; }
      case 'sup': case 'sdown': {
        const i = lay.secs.indexOf(S), j = i + (a === 'sup' ? -1 : 1); if (j < 0 || j >= lay.secs.length) return;
        [lay.secs[i], lay.secs[j]] = [lay.secs[j], lay.secs[i]]; break;
      }
      case 'sdel': S.fields.forEach(f => { delete lay.custom[f]; delete st.data[f]; }); lay.secs = lay.secs.filter(x => x !== S); delete lay.custom[sid]; break;
      case 'sadd': { const nk = uid('s'); lay.custom[nk] = { label: '' }; lay.secs.push({ id: nk, fields: [] }); openSecs.add(nk); renaming = nk; break; }
      case 'reset': st.lay = defLayout(); toast('Fields and order reset'); break;
      default: return;
    }
    buildForm(); draw(); save();
  });

  $('#chips').innerHTML = TEMPLATES.map(t => `<button type="button" class="chip" data-t="${t.id}"><i style="background:linear-gradient(135deg,${t.v.c1} 50%,${t.v.c3} 50%)"></i>${esc(t.name)}</button>`).join('');
  const drawPals = () => { const t = T(st.tpl); $('#pals').innerHTML = t.pals.map((p, i) => `<button type="button" class="chip" data-p="${i}" aria-pressed="${i === st.pal && !st.accent}"><i style="background:${p.c1 || t.v.c1}"></i>${esc(p.n)}</button>`).join(''); };
  $('#fonts').innerHTML = FONT_STYLES.map(f => `<button type="button" class="chip font" data-font="${f.id}" style="${f.fh ? `font-family:${esc(f.fh)}` : ''}"><span class="aa" style="${f.fn ? `font-family:${esc(f.fn)}` : ''}">Aa</span>${esc(f.name)}</button>`).join('');
  $('#fonts').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; st.font = c.dataset.font; track('select_font', { font: st.font || 'default' }); syncControls(); draw(); save(); });
  $('#pals').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; st.pal = +c.dataset.p; st.accent = ''; syncControls(); draw(); save(); });
  $('#lang').innerHTML = Object.entries(LANGS).map(([k, l]) => `<option value="${k}">${esc(l.name)}</option>`).join('');
  $('#invSel').innerHTML = INVOCATIONS.map(i => `<option value="${i.id}">${esc(i.label)}</option>`).join('') + '<option value="custom">My own text</option>';

  function syncControls() {
    document.querySelectorAll('#chips .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.t === st.tpl));
    $('#lang').value = st.lang; $('#sym').value = st.sym; $('#shape').value = st.shape;
    $('#accent').value = st.accent || look(Object.assign({}, st, { accent: '' }))[1].c1;
    drawPals();
    $('#credit').checked = st.credit !== false;
    document.querySelectorAll('#fonts .chip').forEach(c => c.setAttribute('aria-pressed', c.dataset.font === (st.font || '')));
    $('#invSel').value = st.inv !== null ? 'custom' : st.invId;
    $('#inv').value = invText(st); $('#ttl').value = st.ttl;
    $('#ttl').placeholder = L('title', st.lang);
    fillValues();
    $('#samp').classList.toggle('on', st.sample);
    syncPhoto();
  }

  let raf;
  function draw() { shareFile = null; cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { mount($('#pvBox'), render(st)); $('#samp').classList.toggle('on', st.sample); }); }

  $('#chips').addEventListener('click', e => { const c = e.target.closest('.chip'); if (!c) return; st.tpl = c.dataset.t; st.pal = 0; st.accent = ''; st.shape = ''; applyFaith(T(st.tpl)); track('select_design', { design: st.tpl, from: 'maker' }); syncControls(); draw(); save(); });
  $('#lang').addEventListener('change', e => { st.lang = e.target.value; track('select_language', { language: st.lang }); syncControls(); draw(); save(); });
  $('#invSel').addEventListener('change', e => { st.faith = false; const v = e.target.value; if (v === 'custom') st.inv = $('#inv').value; else { st.invId = v; st.inv = null; } syncControls(); draw(); save(); });
  $('#inv').addEventListener('input', e => { st.faith = false; st.inv = e.target.value; $('#invSel').value = 'custom'; draw(); save(); });
  $('#ttl').addEventListener('input', e => { st.ttl = e.target.value; draw(); save(); });
  $('#sym').addEventListener('change', e => { st.faith = false; st.sym = e.target.value; draw(); save(); });
  $('#shape').addEventListener('change', e => { st.shape = e.target.value; draw(); save(); });
  $('#accent').addEventListener('input', e => { st.accent = e.target.value; drawPals(); draw(); save(); });
  $('#fields').addEventListener('input', e => {
    const r = e.target.dataset.ren;
    if (r) {
      const lay = st.lay, val = e.target.value;
      if (lay.custom[r]) lay.custom[r].label = val; else if (val.trim()) lay.labels[r] = val; else delete lay.labels[r];
      const fld = e.target.closest('.fld');
      if (fld) fld.querySelector('.fl').textContent = fLabel(lay, r, 'en'); else e.target.closest('details').querySelector('.st').textContent = sTitle(lay, r, 'en');
      draw(); save(); return;
    }
    const f = e.target.dataset.f; if (!f) return;
    if (st.sample) { st.sample = false; st.data = {}; }
    st.data[f] = e.target.value; draw(); save();
  });
  $('#loadSample').addEventListener('click', () => { st.sample = false; st.data = Object.assign({}, SAMPLE); migrate(); buildForm(); syncControls(); draw(); save(); });
  /* Clearing is one tap, so it can always be undone for a few seconds */
  const refresh = () => { buildForm(); syncControls(); draw(); };
  $('#clearAll').addEventListener('click', () => {
    const before = JSON.stringify(st);
    st = blank(); st.sample = false; $('#photo').value = '';
    try { localStorage.removeItem(KEY); } catch (e) {}
    refresh();
    toast('Everything cleared', 'Undo', () => { st = Object.assign(blank(), JSON.parse(before)); refresh(); save(); toast('Restored'); });
  });

  /* Photo: shrink to 700px so it stays light, keep only in this browser */
  $('#photo').addEventListener('change', e => {
    const file = e.target.files[0]; if (!file) return;
    const img = new Image(), url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, 700 / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      st.photo = c.toDataURL('image/jpeg', 0.88); st.par = c.width / c.height; st.pz = 1; st.px = 50; st.py = 50;
      URL.revokeObjectURL(url); syncPhoto(); draw(); save();
    };
    img.onerror = () => toast('That file could not be read as a photo');
    img.src = url;
  });
  $('#rmPhoto').addEventListener('click', () => { st.photo = ''; $('#photo').value = ''; syncPhoto(); draw(); save(); });
  /* Zoom and move the photo inside its frame */
  function syncPhoto() { $('#phAdj').hidden = !st.photo; $('#pz').value = st.pz || 1; $('#px').value = st.px ?? 50; $('#py').value = st.py ?? 50; }
  ['pz', 'px', 'py'].forEach(k => $('#' + k).addEventListener('input', e => { st[k] = +e.target.value; draw(); save(); }));
  /* Photos saved before zoom existed: measure them once */
  if (st.photo && !st.par) { const im = new Image(); im.onload = () => { st.par = im.width / im.height; draw(); save(); }; im.src = st.photo; }

  /* ---------- downloads ---------- */
  const toastEl = $('#toast'); let toastT;
  /* A message, optionally with one action button (such as Undo) that stays up a little longer */
  function toast(m, act, fn) {
    toastEl.textContent = m;
    if (act) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = act;
      b.addEventListener('click', () => { clearTimeout(toastT); toastEl.classList.remove('on', 'act'); fn(); });
      toastEl.appendChild(b);
    }
    toastEl.classList.toggle('act', !!act); toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove('on', 'act'), act ? 7000 : 2600);
  }
  const fileBase = () => {
    const n = String(dataFor(st).name || 'marriage').trim().replace(/[^\p{L}\p{N}]+/gu, '-').replace(/^-|-$/g, '').slice(0, 40) || 'marriage';
    return `${n}-biodata`;
  };
  function saveBlob(blob, name) {
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  /* Draw the sheet onto a canvas. scale 2 suits phone screens; 3 (about 290 dpi on A4) suits print.
     With withText, also note where each word sits, for the PDF's hidden text layer. */
  async function capture(scale = 2, withText = false) {
    if (!window.html2canvas) throw new Error('lib');
    const cap = $('#cap'); cap.innerHTML = render(st);
    const sh = cap.firstElementChild; await document.fonts.ready; fit(sh);
    try {
      const words = withText ? wordBoxes(sh) : null;
      const canvas = await html2canvas(sh, { scale, useCORS: true, backgroundColor: '#ffffff', logging: false, width: 794, height: 1123, windowWidth: 1200 });
      return { canvas, words };
    } finally { cap.innerHTML = ''; }
  }

  /* Every word on the sheet with its box, in sheet pixels (794 x 1123). Only words the PDF's
     built-in font can spell (English and other Latin text); Telugu, Hindi and Tamil stay picture-only. */
  const PLAIN = /^[\x21-\x7E\u00A1-\u00FF]+$/;
  function wordBoxes(sh) {
    const o = sh.getBoundingClientRect(), out = [], r = document.createRange();
    const walk = document.createTreeWalker(sh, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      if (n.parentElement.closest('svg, .credit')) continue;
      const re = /\S+/g;
      for (let m; (m = re.exec(n.data));) {
        const t = m[0].replace(/₹/g, 'Rs.').replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/[–—]/g, '-');
        if (!PLAIN.test(t)) continue;
        r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect(); if (!b.width || !b.height) continue;
        const x = b.left - o.left, y = b.top - o.top, p = out[out.length - 1];
        /* Words of one line in one text become one run, so copied text keeps its spaces */
        if (p && p.n === n && Math.abs(p.y - y) < 1) { p.t += ' ' + t; p.w = x + b.width - p.x; continue; }
        out.push({ t, x, y, w: b.width, h: b.height, n });
      }
    }
    return out;
  }

  function makePDF({ canvas, words }) {
    const pdf = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4', compress: true });
    const name = String(dataFor(st).name || '').trim();
    pdf.setProperties({ title: (name ? name + ' – ' : '') + L('title', st.lang), subject: 'Marriage biodata', creator: 'BiodataSutra (biodata.rupify.co.in)' });
    pdf.addImage(canvas.toDataURL('image/jpeg', 0.9), 'JPEG', 0, 0, 210, 297, undefined, 'FAST');
    /* Invisible text over the picture, so the PDF can be searched and its text (a phone number, say) copied */
    const k = 210 / 794;
    pdf.setFont('helvetica', 'normal');
    (words || []).forEach(w => {
      const size = w.h * k * 2.83465 * 0.72; /* line box height in mm, to points, to a matching font size */
      pdf.setFontSize(size);
      const tw = pdf.getTextWidth(w.t);
      pdf.text(w.t, w.x * k, (w.y + w.h * 0.78) * k, { renderingMode: 'invisible', charSpace: tw && w.t.length > 1 ? (w.w * k - tw) / (w.t.length - 1) : 0 });
    });
    return pdf;
  }

  function wordHTML(s, data, blankForm) {
    const v = look(s)[1], c1 = v.c1, c2 = v.c2, c3 = v.c3, lang = s.lang;
    const lay = s.lay || defLayout();
    const tbl = S => {
      const fs = S.fields.filter(f => !lay.hidden[f] && (blankForm || String(data[f] || '').trim()));
      if (!fs.length) return '';
      const rows = fs.map(f => `<tr><td class="lb">${esc(fLabel(lay, f, lang))}</td><td>: ${blankForm ? '' : esc(data[f]).replace(/\n/g, '<br>')}</td></tr>`).join('');
      return `<h2>${esc(sTitle(lay, S.id, lang))}</h2><table width="100%">${rows}</table>`;
    };
    const inv = invText(s);
    return `<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">
<head><meta charset="utf-8"><title>${esc(L('title', lang))}</title><style>
@page{size:21cm 29.7cm;margin:1.8cm}
body{font-family:'Nirmala UI','Noto Serif','Times New Roman',serif;font-size:12pt;color:#222}
.inv{text-align:center;color:${c2};margin:0}
h1{text-align:center;color:${c1};font-size:24pt;margin:4pt 0 10pt;border-bottom:2pt solid ${c3};padding-bottom:6pt}
h2{color:${c1};font-size:14pt;border-bottom:1pt solid ${c3};margin:14pt 0 4pt}
td{padding:3pt 4pt;vertical-align:top}.lb{width:38%;font-weight:bold;color:${c2}}
.ph{border:1.5pt dashed ${c3};width:4cm;height:5cm;text-align:center;vertical-align:middle;color:#888;font-size:10pt}
</style></head><body>
${inv ? `<p class="inv">${esc(inv)}</p>` : ''}<h1>${esc(s.ttl || L('title', lang))}</h1>
<table width="100%"><tr><td>${tbl(lay.secs[0] || { id: '', fields: [] })}</td><td width="4.4cm" align="right" valign="top"><table><tr><td class="ph">Paste photo here</td></tr></table></td></tr></table>
${lay.secs.slice(1).map(tbl).join('')}
</body></html>`;
  }

  document.querySelectorAll('[data-dl]').forEach(b => b.addEventListener('click', async () => {
    const kind = b.dataset.dl;
    track('download', { format: kind, design: st.tpl, language: st.lang, font: st.font || 'default', sample: !!st.sample });
    if (st.sample && kind !== 'print') toast('Downloading the sample. Type your own details first to replace it.');
    try {
      if (kind === 'doc') { saveBlob(new Blob(['﻿', wordHTML(st, dataFor(st), false)], { type: 'application/msword' }), fileBase() + '.doc'); return; }
      if (kind === 'print') {
        const pa = $('#printArea'); pa.innerHTML = render(st); pa.style.display = 'block'; fit(pa.firstElementChild); pa.style.display = '';
        await document.fonts.ready; window.print(); return;
      }
      b.disabled = true; const label = b.textContent; b.textContent = 'Preparing…';
      try {
        if (kind === 'jpg') {
          const { canvas } = await capture(2);
          canvas.toBlob(bl => saveBlob(bl, fileBase() + '.jpg'), 'image/jpeg', 0.92);
        } else {
          /* Print quality first; a phone short on memory falls back to the lighter size */
          let shot; try { shot = await capture(3, true); } catch (e) { shot = await capture(2, true); }
          makePDF(shot).save(fileBase() + '.pdf');
        }
        toast('Downloaded');
      } finally { b.disabled = false; b.textContent = label; }
    } catch (e) { toast('Download failed. Check your connection and try again.'); }
  }));

  $('#credit').addEventListener('change', e => { st.credit = e.target.checked; track('credit_line', { on: st.credit }); draw(); save(); });

  /* Share the biodata image straight to WhatsApp (or any app) on phones.
     Making the image takes a moment, so if the browser refuses to open the share sheet afterwards,
     the image is kept and one more tap shares it. */
  $('#shareWa').addEventListener('click', async () => {
    const b = $('#shareWa'), label = b.innerHTML;
    const text = 'Marriage biodata, made free at https://biodata.rupify.co.in';
    try {
      if (!shareFile) {
        if (st.sample) toast('Sharing the sample. Type your own details first to replace it.');
        b.disabled = true; b.textContent = 'Preparing…';
        const { canvas } = await capture(2);
        const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.92));
        shareFile = new File([blob], fileBase() + '.jpg', { type: 'image/jpeg' });
        b.disabled = false; b.innerHTML = label;
      }
      if (navigator.canShare && navigator.canShare({ files: [shareFile] })) {
        try {
          await navigator.share({ files: [shareFile], text });
          track('share', { method: 'share_sheet', design: st.tpl, language: st.lang }); shareFile = null;
        } catch (e) {
          if (e.name === 'NotAllowedError') { b.textContent = 'Tap again to share'; return; }
          if (e.name !== 'AbortError') throw e;
          shareFile = null;
        }
      } else {
        saveBlob(shareFile, shareFile.name); shareFile = null;
        toast('Image saved. Open WhatsApp and attach it from your photos or downloads.');
        track('share', { method: 'download_fallback', design: st.tpl, language: st.lang });
      }
      b.innerHTML = label;
    } catch (e) { b.disabled = false; b.innerHTML = label; shareFile = null; toast('Could not prepare the image. Check your connection and try again.'); }
  });

  /* Blank Word formats, one per language */
  $('#wbtns').innerHTML = Object.entries(LANGS).map(([k, l]) => `<button type="button" class="btn" data-w="${k}"><span>${esc(LABELS.title[k])}<small>${esc(l.name)} · Word</small></span></button>`).join('');
  $('#wbtns').addEventListener('click', e => {
    const b = e.target.closest('[data-w]'); if (!b) return;
    const s = Object.assign(blank(), { lang: b.dataset.w, tpl: st.tpl, lay: st.lay });
    saveBlob(new Blob(['﻿', wordHTML(s, {}, true)], { type: 'application/msword' }), `marriage-biodata-format-${b.dataset.w}.doc`);
  });

  /* ---------- phones: form or preview ---------- */
  const mk = $('#make'), mbarBtn = $('#mbarBtn');
  let inMaker = false;
  function setView(v, scroll = true) {
    mk.dataset.view = v;
    document.querySelectorAll('.mtab').forEach(b => b.setAttribute('aria-pressed', b.dataset.view === v));
    if (v === 'preview') draw(); /* the preview was hidden, so measure and fit it again now it shows */
    if (scroll && matchMedia('(max-width:900px)').matches) mk.scrollIntoView({ block: 'start' });
    syncMbar();
  }
  function syncMbar() {
    mbarBtn.textContent = !inMaker ? 'Make my biodata' : mk.dataset.view === 'form' ? 'Preview and download' : 'Edit details';
  }
  document.querySelectorAll('.mtab').forEach(b => b.addEventListener('click', () => { setView(b.dataset.view); track('maker_view', { view: b.dataset.view }); }));
  mbarBtn.addEventListener('click', () => {
    if (!inMaker) { setView('form'); return; }
    setView(mk.dataset.view === 'form' ? 'preview' : 'form');
    track('maker_view', { view: mk.dataset.view, from: 'bar' });
  });
  if ('IntersectionObserver' in window) new IntersectionObserver(es => { inMaker = es[0].isIntersecting; syncMbar(); }, { rootMargin: '-40% 0px -40% 0px' }).observe(mk);

  /* ---------- start ---------- */
  buildForm(); syncControls(); draw(); drawShowcase();
  document.fonts.ready.then(() => { draw(); drawShowcase(true); });
}
