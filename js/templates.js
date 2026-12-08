/* Shubh Biodata: template library.
   A sheet is A4 at 96dpi (794 x 1123). Every ornament is drawn here as SVG, so the
   designs are original, scale perfectly and export cleanly to PDF/JPG.
   Text never goes inside SVG (SVG-as-image can't use web fonts during export). */
(function () {
  const W = 794, H = 1123;
  const n1 = x => Math.round(x * 10) / 10;
  const rad = d => d * Math.PI / 180;

  /* ---------- paints ---------- */
  const GOLD = ['#7a5512', '#c79a34', '#f6e3a2', '#bd8b2a', '#8a6417'];
  const ROSE = ['#8a5446', '#c88d7c', '#f6d7ca', '#b97767', '#8a5446'];
  const SILVER = ['#5f6672', '#b7bdc6', '#f4f5f7', '#9fa6b1', '#5f6672'];
  const grad = (id, st) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="150" y2="110" spreadMethod="reflect">${st.map((c, i) => `<stop offset="${(i / (st.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join('')}</linearGradient>`;
  const grain = (id, op = .07) => `<filter id="${id}" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" stitchTiles="stitch"/><feColorMatrix values="0 0 0 0 .35 0 0 0 0 .25 0 0 0 0 .15 0 0 0 ${op} 0"/></filter>`;
  const svg = (id, v, defs, body) => `<svg class="deco" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg"><defs>${grad('g-' + id, v.gold || GOLD)}${grain('n-' + id)}${defs || ''}</defs>${body}</svg>`;
  const paper = (id, fill, x = 0, y = 0, w = W, h = H) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#n-${id})"/>`;
  const four = (g, ix, iy = ix) => `<g transform="translate(${ix} ${iy})">${g}</g><g transform="translate(${W - ix} ${iy}) scale(-1 1)">${g}</g><g transform="translate(${ix} ${H - iy}) scale(1 -1)">${g}</g><g transform="translate(${W - ix} ${H - iy}) scale(-1 -1)">${g}</g>`;

  /* ---------- ornaments ---------- */
  const petal = (r0, len, w) => `M${n1(r0)} 0C${n1(r0 + len * .35)} ${n1(-w)} ${n1(r0 + len * .8)} ${n1(-w * .55)} ${n1(r0 + len)} 0C${n1(r0 + len * .8)} ${n1(w * .55)} ${n1(r0 + len * .35)} ${n1(w)} ${n1(r0)} 0Z`;

  /* quarter mandala fan that sits in a corner, opening into +x +y */
  const fan = (g, r) => {
    let s = `<path d="M0 0H${n1(r * .17)}A${n1(r * .17)} ${n1(r * .17)} 0 0 1 0 ${n1(r * .17)}Z" fill="${g}"/>`;
    [[.18, .3, 4, .13, 1], [.5, .27, 7, .085, 0], [.8, .2, 11, .055, 1]].forEach(([a, l, n, w, f]) => {
      for (let k = 0; k < n; k++) s += `<path d="${petal(r * a, r * l, r * w)}" transform="rotate(${n1(90 * (k + .5) / n)})" fill="${f ? g : 'none'}" stroke="${g}" stroke-width="1.3"/>`;
    });
    [.18, .49, .79, 1.01].forEach(k => s += `<path d="M${n1(r * k)} 0A${n1(r * k)} ${n1(r * k)} 0 0 1 0 ${n1(r * k)}" fill="none" stroke="${g}" stroke-width="${k > 1 ? 2.2 : 1.2}"/>`);
    for (let k = 0; k <= 14; k++) { const t = rad(90 * k / 14); s += `<circle cx="${n1(Math.cos(t) * r * 1.07)}" cy="${n1(Math.sin(t) * r * 1.07)}" r="2.4" fill="${g}"/>`; }
    return s;
  };

  const mandala = (cx, cy, r, g, op = 1) => {
    let s = `<g transform="translate(${cx} ${cy})" opacity="${op}">`;
    [[.14, .26, 8, .1, 1], [.42, .26, 16, .075, 0], [.7, .26, 24, .055, 1]].forEach(([a, l, n, w, f], j) => {
      for (let k = 0; k < n; k++) s += `<path d="${petal(r * a, r * l, r * w)}" transform="rotate(${n1(360 * k / n + j * 11)})" fill="${f ? g : 'none'}" stroke="${g}" stroke-width="1.2"/>`;
    });
    [.14, .41, .69, .97].forEach(k => s += `<circle r="${n1(r * k)}" fill="none" stroke="${g}" stroke-width="1.2"/>`);
    for (let k = 0; k < 48; k++) { const t = rad(7.5 * k); s += `<circle cx="${n1(Math.cos(t) * r * 1.03)}" cy="${n1(Math.sin(t) * r * 1.03)}" r="1.8" fill="${g}"/>`; }
    return s + `<circle r="${n1(r * .07)}" fill="${g}"/></g>`;
  };

  const beads = (x, y, w, h, c, gap = 9, sw = 3.2, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="${sw}" stroke-dasharray="0 ${gap}" stroke-linecap="round"/>`;
  const frame = (x, y, w, h, c, sw = 1.5, rx = 0) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="none" stroke="${c}" stroke-width="${sw}"/>`;

  /* card with scalloped edge (closed path, traversed clockwise so every scallop bulges outward) */
  const scallop = (x, y, w, h, s) => {
    const nx = Math.round(w / s), ny = Math.round(h / s), sx = w / nx, sy = h / ny;
    let d = `M${x} ${y}`;
    for (let i = 0; i < nx; i++) d += `a${n1(sx / 2)} ${n1(sx / 2)} 0 0 1 ${n1(sx)} 0`;
    for (let i = 0; i < ny; i++) d += `a${n1(sy / 2)} ${n1(sy / 2)} 0 0 1 0 ${n1(sy)}`;
    for (let i = 0; i < nx; i++) d += `a${n1(sx / 2)} ${n1(sx / 2)} 0 0 1 ${n1(-sx)} 0`;
    for (let i = 0; i < ny; i++) d += `a${n1(sy / 2)} ${n1(sy / 2)} 0 0 1 0 ${n1(-sy)}`;
    return d + 'Z';
  };

  /* Mughal (ogee) arch */
  const arch = (x, y, w, h, ah) => `M${x} ${y + h}V${y + ah}C${x} ${n1(y + ah * .42)} ${n1(x + w * .37)} ${n1(y + ah * .48)} ${x + w / 2} ${y}C${n1(x + w * .63)} ${n1(y + ah * .48)} ${x + w} ${n1(y + ah * .42)} ${x + w} ${y + ah}V${y + h}Z`;
  const finial = (x, y, g) => `<path d="M${x} ${y - 30}C${x - 7} ${y - 18} ${x - 7} ${y - 10} ${x} ${y - 4}C${x + 7} ${y - 10} ${x + 7} ${y - 18} ${x} ${y - 30}Z" fill="${g}"/><circle cx="${x}" cy="${y - 36}" r="4" fill="${g}"/><path d="M${x - 14} ${y - 2}H${x + 14}" stroke="${g}" stroke-width="2.4"/>`;

  const PAISLEY = 'M0 40C-28 40-34 6-16-14C-2-30 22-34 18-58C40-36 38 8 20 28C13 36 7 40 0 40Z';
  const paisley = (x, y, s, rot, fill, line, dot) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="${PAISLEY}" fill="${fill}" stroke="${line}" stroke-width="2.2"/>
    <path d="${PAISLEY}" transform="translate(0 7) scale(.6)" fill="none" stroke="${line}" stroke-width="2"/>
    <circle cx="-2" cy="16" r="5" fill="${dot}"/><circle cx="-14" cy="0" r="2.6" fill="${line}"/><circle cx="-9" cy="-12" r="2.6" fill="${line}"/><circle cx="3" cy="-22" r="2.6" fill="${line}"/></g>`;

  const leaf = (x, y, len, rot, c, vein) => `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})"><path d="M0 0C${n1(len * .3)} ${n1(-len * .2)} ${n1(len * .72)} ${n1(-len * .17)} ${n1(len)} 0C${n1(len * .72)} ${n1(len * .17)} ${n1(len * .3)} ${n1(len * .2)} 0 0Z" fill="${c}"/>${vein ? `<path d="M3 0H${n1(len * .88)}" stroke="${vein}" stroke-width=".9"/>` : ''}</g>`;

  /* soft watercolour bloom: translucent layered petals */
  const bloom = (x, y, r, cols, turn = 0) => {
    let s = `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${turn})">`;
    [[1, 7, .5], [.8, 6, .55], [.6, 6, .6], [.4, 5, .75]].forEach(([k, n, op], L) => {
      for (let i = 0; i < n; i++) s += `<ellipse cx="0" cy="${n1(-r * k * .46)}" rx="${n1(r * k * .5)}" ry="${n1(r * k * .52)}" fill="${cols[L]}" opacity="${op}" transform="rotate(${n1(i * 360 / n + L * 19)})"/>`;
    });
    return s + `<circle r="${n1(r * .16)}" fill="${cols[4]}" opacity=".85"/><circle r="${n1(r * .07)}" fill="${cols[3]}"/></g>`;
  };
  const sprig = (x, y, len, rot, c) => {
    let s = `<g transform="translate(${n1(x)} ${n1(y)}) rotate(${n1(rot)})"><path d="M0 0Q${n1(len * .5)} ${n1(-len * .08)} ${len} 0" stroke="${c}" stroke-width="1.6" fill="none"/>`;
    for (let t = .12; t < 1; t += .14) s += `<ellipse cx="${n1(len * t)}" cy="${t * 100 % 2 < 1 ? -9 : 9}" rx="8" ry="9.5" fill="${c}" opacity=".75"/>`;
    return s + `<ellipse cx="${len + 6}" cy="0" rx="8" ry="7" fill="${c}" opacity=".75"/></g>`;
  };
  const posy = (v, k = 1) => {
    const B = [v.f1, v.f2, v.f3, v.f4, v.f5];
    return `${sprig(30, 300, 150, -62, v.lf2)}${sprig(250, 40, 130, -8, v.lf2)}
      ${leaf(150, 150, 120, 30, v.lf, v.lf2)}${leaf(110, 200, 110, 70, v.lf2, v.lf)}${leaf(230, 110, 105, 8, v.lf, v.lf2)}${leaf(60, 140, 90, 95, v.lf, v.lf2)}
      ${bloom(92, 92, 82 * k, B)}${bloom(212, 52, 52 * k, B, 30)}${bloom(48, 222, 46 * k, B, 60)}
      <circle cx="290" cy="72" r="9" fill="${v.f3}" opacity=".7"/><circle cx="305" cy="92" r="6" fill="${v.f2}" opacity=".8"/>
      <circle cx="82" cy="300" r="9" fill="${v.f3}" opacity=".7"/><circle cx="64" cy="318" r="6" fill="${v.f2}" opacity=".8"/>`;
  };

  /* marigold (genda) */
  const genda = (x, y, r, a, b) => {
    let s = `<g transform="translate(${n1(x)} ${n1(y)})"><circle r="${r}" fill="${a}"/>`;
    for (let i = 0; i < 12; i++) { const t = rad(i * 30); s += `<circle cx="${n1(Math.cos(t) * r * .76)}" cy="${n1(Math.sin(t) * r * .76)}" r="${n1(r * .34)}" fill="${b}"/>`; }
    for (let i = 0; i < 8; i++) { const t = rad(i * 45 + 20); s += `<circle cx="${n1(Math.cos(t) * r * .4)}" cy="${n1(Math.sin(t) * r * .4)}" r="${n1(r * .3)}" fill="${a}"/>`; }
    return s + `<circle r="${n1(r * .2)}" fill="${b}"/><circle cx="${n1(-r * .35)}" cy="${n1(-r * .4)}" r="${n1(r * .22)}" fill="#fff" opacity=".28"/></g>`;
  };
  const ladi = (x, y0, n, r, a, b, lf) => {
    let s = `<path d="M${x} ${y0 - 20}V${n1(y0 + n * r * 1.85)}" stroke="#7c2d12" stroke-width="1.5"/>`;
    for (let i = 0; i < n; i++) {
      const y = y0 + i * r * 1.85;
      if (i % 4 === 3) { s += leaf(x, y, r * 1.8, 35, lf) + leaf(x, y, r * 1.8, 145, lf); continue; }
      s += genda(x, y, r, i % 2 ? a : b, i % 2 ? b : a);
    }
    const e = n1(y0 + n * r * 1.85);
    for (let k = -3; k <= 3; k++) s += `<path d="M${x} ${e}L${x + k * 3} ${e + 26}" stroke="#be123c" stroke-width="1.6"/>`;
    return s + `<circle cx="${x}" cy="${e}" r="5" fill="#be123c"/>`;
  };

  const bell = (x, y, s, g, chain = 60) => `<path d="M${x} ${y - chain}V${y - 22 * s}" stroke="${g}" stroke-width="2" stroke-dasharray="4 2"/>
    <g transform="translate(${x} ${y}) scale(${s})"><circle cy="-25" r="4" fill="none" stroke="${g}" stroke-width="2"/>
    <path d="M-14 0C-14-15-8-21 0-21C8-21 14-15 14 0L19 8H-19Z" fill="${g}"/><rect x="-21" y="7" width="42" height="4" rx="2" fill="${g}"/><circle cy="15" r="4" fill="${g}"/></g>`;

  const diya = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M0-6C-7-14-4-25 0-34C4-25 7-14 0-6Z" fill="#f59e0b"/><path d="M0-8C-3-13-2-19 0-24C2-19 3-13 0-8Z" fill="#fde68a"/>
    <path d="M-26 0C-22 15 22 15 26 0Z" fill="${g}"/><ellipse cy="0" rx="26" ry="5" fill="${g}"/><path d="M-26 0C-30-2-34-6-34-10" stroke="${g}" stroke-width="3" fill="none"/></g>`;

  const lotus = (x, y, s, a, b, line = '#fff') => {
    const p = (rot, len, w, c) => `<path d="M0 0C${-w} ${-len * .4} ${-w * .55} ${-len * .85} 0 ${-len}C${w * .55} ${-len * .85} ${w} ${-len * .4} 0 0Z" fill="${c}" stroke="${line}" stroke-width="1" transform="rotate(${rot})"/>`;
    return `<g transform="translate(${n1(x)} ${n1(y)}) scale(${s})">${p(-72, 40, 15, b)}${p(72, 40, 15, b)}${p(-46, 50, 17, b)}${p(46, 50, 17, b)}${p(-22, 58, 18, a)}${p(22, 58, 18, a)}${p(0, 64, 19, a)}</g>`;
  };
  const pad = (x, y, r, c, vein) => {
    let s = `<g transform="translate(${n1(x)} ${n1(y)}) scale(1 .36)"><path d="M0 0L${r} ${n1(-r * .14)}A${r} ${r} 0 1 1 ${r} ${n1(r * .14)}Z" fill="${c}"/>`;
    for (let i = 1; i < 9; i++) { const t = rad(i * 40); s += `<path d="M0 0L${n1(Math.cos(t) * r * .9)} ${n1(Math.sin(t) * r * .9)}" stroke="${vein}" stroke-width="2.4"/>`; }
    return s + '</g>';
  };

  const feather = (x, y, rot, s) => {
    let b = '';
    for (let i = 0; i <= 34; i++) {
      const t = i / 34, yy = 150 - t * 175, w = Math.sin(t * Math.PI) * 50 * (t < .85 ? 1 : .5);
      b += `<path d="M0 ${n1(yy)}Q${n1(-w * .6)} ${n1(yy - 10)} ${n1(-w)} ${n1(yy - 22)}M0 ${n1(yy)}Q${n1(w * .6)} ${n1(yy - 10)} ${n1(w)} ${n1(yy - 22)}" stroke="${i % 2 ? '#3f8f4e' : '#5aa469'}" stroke-width="1.1" fill="none" opacity=".85"/>`;
    }
    return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 170Q3 60 0-30" stroke="#8a6a2a" stroke-width="2" fill="none"/>${b}
      <ellipse cy="-6" rx="32" ry="42" fill="#b07d2b"/><ellipse cy="-4" rx="26" ry="35" fill="#3f8f4e"/><ellipse cy="-1" rx="19" ry="26" fill="#0e7490"/>
      <path d="M0 18C-14 10-15-12 0-20C15-12 14 10 0 18Z" fill="#1e3a8a"/><ellipse cy="-2" rx="5" ry="8" fill="#0b1d4d"/></g>`;
  };

  const kolam = (c) => {
    let s = '';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4 - i; j++) s += `<circle cx="${20 + i * 22}" cy="${20 + j * 22}" r="2.4" fill="${c}"/>`;
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3 - i; j++) s += `<rect x="${22 + i * 22}" y="${22 + j * 22}" width="18" height="18" rx="7" fill="none" stroke="${c}" stroke-width="1.6" transform="rotate(45 ${31 + i * 22} ${31 + j * 22})"/>`;
    return s + `<path d="M6 110C6 40 40 6 110 6" fill="none" stroke="${c}" stroke-width="1.8"/><path d="M14 110C14 48 48 14 110 14" fill="none" stroke="${c}" stroke-width="1" stroke-dasharray="2 4"/>`;
  };

  const toran = (v) => {
    let s = `<path d="M10 16Q200 40 397 18Q594 40 784 16" stroke="#7c2d12" stroke-width="2.4" fill="none"/>`;
    for (let i = 0, x = 22; x < 776; x += 21, i++) {
      const y = 16 + Math.sin((x / 397) * Math.PI) * 14 * (x < 397 ? 1 : 1);
      if (i % 6 === 3) { s += genda(x, y + 10, 10, '#ea580c', '#fbbf24') + genda(x, y + 30, 9, '#f59e0b', '#fde68a'); continue; }
      const len = 54 + (i % 3) * 9, g = i % 2 ? v.lf : v.lf2;
      s += `<g transform="translate(${x} ${n1(y)}) rotate(${i % 2 ? 7 : -7})"><path d="M0 0C-12 ${len * .35}-10 ${len * .78} 0 ${len}C10 ${len * .78} 12 ${len * .35} 0 0Z" fill="${g}"/><path d="M0 4V${len - 5}" stroke="#bbf7d0" stroke-width="1" opacity=".6"/></g>`;
    }
    return s;
  };

  /* Mughal ogee trellis with a small four-petal flower in every cell */
  const flower4 = (x, y, c) => `<g transform="translate(${x} ${y})"><ellipse cy="-7" rx="3.6" ry="6.5" fill="${c}"/><ellipse cy="7" rx="3.6" ry="6.5" fill="${c}"/><ellipse cx="-7" rx="6.5" ry="3.6" fill="${c}"/><ellipse cx="7" rx="6.5" ry="3.6" fill="${c}"/><circle r="2.4" fill="${c}"/></g>`;
  const damaskDef = (id, c, op) => `<pattern id="${id}" width="80" height="120" patternUnits="userSpaceOnUse"><g opacity="${op}">
    <path d="M40 0C40 32 2 28 2 60C2 92 40 88 40 120M40 0C40 32 78 28 78 60C78 92 40 88 40 120" fill="none" stroke="${c}" stroke-width="1.6"/>
    ${flower4(40, 60, c)}${flower4(0, 0, c)}${flower4(80, 0, c)}${flower4(0, 120, c)}${flower4(80, 120, c)}
    <circle cx="40" cy="22" r="2" fill="${c}"/><circle cx="40" cy="98" r="2" fill="${c}"/></g></pattern>`;
  const jaaliDef = (id, c, op, s = 34) => `<pattern id="${id}" width="${s}" height="${s}" patternUnits="userSpaceOnUse"><g fill="none" stroke="${c}" stroke-width="1.1" opacity="${op}"><circle r="${s / 2}"/><circle cx="${s}" r="${s / 2}"/><circle cy="${s}" r="${s / 2}"/><circle cx="${s}" cy="${s}" r="${s / 2}"/><circle cx="${s / 2}" cy="${s / 2}" r="${s / 2}"/></g></pattern>`;
  const gopuramDef = (id, a, b, c) => `<pattern id="${id}" width="26" height="24" patternUnits="userSpaceOnUse"><rect width="26" height="24" fill="${a}"/><path d="M0 24L13 4L26 24Z" fill="${c}"/><path d="M7 24L13 13L19 24Z" fill="${b}"/></pattern>`;

  const paisleyBand = (y, h, v, flip) => {
    let s = `<rect x="0" y="${y}" width="${W}" height="${h}" fill="${v.band}"/>
      <path d="M0 ${y + 6}H${W}M0 ${y + h - 6}H${W}" stroke="${v.c3}" stroke-width="2" stroke-dasharray="0 8" stroke-linecap="round"/>`;
    for (let i = 0, x = 34; x < W; x += 62, i++) s += paisley(x, y + h / 2 + 4, .62, (flip ? 180 : 0) + (i % 2 ? 22 : -22) + (i % 2 ? 180 : 0), i % 2 ? v.p2 : v.p1, v.c3, v.p3);
    return s;
  };

  /* ---------- ornaments for the second collection ---------- */
  /* Kerala nilavilakku (brass lamp) */
  const vilakku = (x, y, s, g) => `<g transform="translate(${x} ${y}) scale(${s})">
    ${[-22, 0, 22].map(dx => `<path d="M${dx} -118C${dx - 5} -128 ${dx - 2} -138 ${dx} -146C${dx + 2} -138 ${dx + 5} -128 ${dx} -118Z" fill="#f59e0b"/><path d="M${dx} -120C${dx - 2} -125 ${dx - 1} -130 ${dx} -134C${dx + 1} -130 ${dx + 2} -125 ${dx} -120Z" fill="#fde68a"/>`).join('')}
    <path d="M-34 -116C-30 -104 30 -104 34 -116Z" fill="${g}"/><ellipse cy="-116" rx="34" ry="4" fill="${g}"/>
    <circle cy="-150" r="4" fill="${g}"/><path d="M0 -146L-5 -156H5Z" fill="${g}"/>
    <rect x="-3.5" y="-104" width="7" height="78" fill="${g}"/>
    ${[-92, -70, -48].map(yy => `<ellipse cy="${yy}" rx="9" ry="4" fill="${g}"/>`).join('')}
    <path d="M-20 -26C-16 -16 16 -16 20 -26Z" fill="${g}"/><path d="M-30 0C-30 -10-14 -16 0 -16C14 -16 30 -10 30 0Z" fill="${g}"/><rect x="-34" y="0" width="68" height="5" rx="2" fill="${g}"/></g>`;
  const kasavuRow = (y, x0, x1, g, c) => {
    let s = '';
    for (let x = x0, i = 0; x <= x1; x += 18, i++) s += i % 3 === 1 ? `<path d="M${x} ${y - 6}L${x + 5} ${y}L${x} ${y + 6}L${x - 5} ${y}Z" fill="${g}"/>` : `<circle cx="${x}" cy="${y}" r="${i % 3 ? 2 : 3}" fill="${i % 3 ? c : g}"/>`;
    return s;
  };

  /* Islamic eight-point star trellis */
  const girihDef = (id, c, op) => `<pattern id="${id}" width="64" height="64" patternUnits="userSpaceOnUse"><g fill="none" stroke="${c}" stroke-width="1.2" opacity="${op}">
    <rect x="20" y="20" width="24" height="24"/><rect x="20" y="20" width="24" height="24" transform="rotate(45 32 32)"/>
    <path d="M32 15V0M32 49V64M15 32H0M49 32H64M20 20L8 8M44 20L56 8M20 44L8 56M44 44L56 56"/>
    <rect x="-12" y="-12" width="24" height="24" transform="rotate(45 0 0)"/><rect x="52" y="-12" width="24" height="24" transform="rotate(45 64 0)"/>
    <rect x="-12" y="52" width="24" height="24" transform="rotate(45 0 64)"/><rect x="52" y="52" width="24" height="24" transform="rotate(45 64 64)"/></g></pattern>`;
  const lantern = (x, y, s, g, chain = 80) => `<path d="M${x} ${y - chain}V${y - 34 * s}" stroke="${g}" stroke-width="1.6"/>
    <g transform="translate(${x} ${y}) scale(${s})"><circle cy="4" r="26" fill="#fde68a" opacity=".22"/>
    <path d="M-10 -34H10L16 -22H-16Z" fill="${g}"/><circle cy="-38" r="4" fill="none" stroke="${g}" stroke-width="2"/>
    <path d="M-16 -22L-20 14L-10 30H10L20 14L16 -22Z" fill="#fff4c7" stroke="${g}" stroke-width="2.4"/>
    <path d="M-6 -22V30M6 -22V30M-18 -4H18" stroke="${g}" stroke-width="1.3"/><path d="M-10 30L0 44L10 30Z" fill="${g}"/><circle cy="48" r="3" fill="${g}"/></g>`;
  const crescentStar = (x, y, g) => `<path d="M${x - 4} ${y - 20}A15 15 0 1 0 ${x + 8} ${y + 6}A12 12 0 1 1 ${x - 4} ${y - 20}Z" fill="${g}"/>
    <path d="M${x + 9} ${y - 14}l2.4 5 5.4.6-4 3.8 1 5.4-4.8-2.6-4.8 2.6 1-5.4-4-3.8 5.4-.6z" fill="${g}"/>`;

  /* calla lily spray */
  const calla = (x, y, rot, s, line, spadix, stem) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">
    <path d="M0 0Q-6 70 -2 150" stroke="${stem}" stroke-width="3.2" fill="none"/>
    <path d="M0 0C-9-18-3-48 16-66C20-50 30-36 48-31C32-20 14-9 0 0Z" fill="#fff" stroke="${line}" stroke-width="1.8"/>
    <path d="M16 -66C12-48 10-30 4-6" fill="none" stroke="${line}" stroke-width="1" opacity=".6"/>
    <path d="M7 -10Q12 -26 17 -40" stroke="${spadix}" stroke-width="4" stroke-linecap="round"/></g>`;
  const lilySpray = v => `${leaf(40, 210, 150, -62, v.lf, v.lf2)}${leaf(70, 240, 120, -30, v.lf2, v.lf)}${sprig(20, 120, 140, 8, v.lf)}${sprig(120, 20, 130, 70, v.lf2)}
    ${calla(110, 120, -30, 1.15, v.c3, '#e9c46a', v.lf)}${calla(150, 150, 10, 1, v.c3, '#e9c46a', v.lf2)}${calla(70, 165, -62, .9, v.c3, '#e9c46a', v.lf)}
    ${[[210, 70], [228, 92], [190, 52], [56, 250], [36, 270]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${3 + i % 2}" fill="${v.c3}" opacity=".7"/>`).join('')}`;

  /* Bengali alpona: white swirl band on the red sari border, plus corner motifs */
  const alponaBand = (len, c) => {
    let s = `<path d="M0 0`;
    for (let x = 0; x < len; x += 40) s += `Q${x + 10} -12 ${x + 20} 0T${x + 40} 0`;
    s += `" fill="none" stroke="${c}" stroke-width="2"/>`;
    for (let x = 20; x < len; x += 40) s += `<circle cx="${x}" cy="0" r="3" fill="${c}"/><circle cx="${x - 10}" cy="-9" r="1.8" fill="${c}"/><circle cx="${x + 10}" cy="9" r="1.8" fill="${c}"/>`;
    return s;
  };
  const alponaCorner = (c, r) => {
    let s = '';
    for (let k = 0; k < 6; k++) s += `<path d="${petal(r * .1, r * .55, r * .13)}" transform="rotate(${n1(90 * (k + .5) / 6)})" fill="none" stroke="${c}" stroke-width="2"/>`;
    s += `<path d="M${r * .7} 0A${r * .7} ${r * .7} 0 0 1 0 ${r * .7}" fill="none" stroke="${c}" stroke-width="2"/>`;
    for (let k = 0; k <= 9; k++) { const t = rad(90 * k / 9); s += `<path d="M${n1(Math.cos(t) * r * .78)} ${n1(Math.sin(t) * r * .78)}q${n1(Math.cos(t) * 10)} ${n1(Math.sin(t) * 10)} ${n1(Math.cos(t + .9) * 9)} ${n1(Math.sin(t + .9) * 9)}" fill="none" stroke="${c}" stroke-width="1.6"/><circle cx="${n1(Math.cos(t) * r * .95)}" cy="${n1(Math.sin(t) * r * .95)}" r="2.4" fill="${c}"/>`; }
    return s + `<circle r="${r * .08}" fill="${c}"/>`;
  };

  /* Art Deco sunburst and stepped corners */
  const sunburst = (g, r) => {
    let s = '';
    for (let k = 0; k <= 12; k++) { const t = rad(90 * k / 12), L = k % 2 ? r * .7 : r; s += `<path d="M${n1(Math.cos(t) * r * .18)} ${n1(Math.sin(t) * r * .18)}L${n1(Math.cos(t) * L)} ${n1(Math.sin(t) * L)}" stroke="${g}" stroke-width="${k % 2 ? 1 : 1.8}"/>`; }
    return s + [.18, .26].map(k => `<path d="M${n1(r * k)} 0A${n1(r * k)} ${n1(r * k)} 0 0 1 0 ${n1(r * k)}" fill="none" stroke="${g}" stroke-width="1.6"/>`).join('');
  };
  const steps = g => `<path d="M0 60V0H60M10 60V10H60M20 60V20H60M0 0L20 20" fill="none" stroke="${g}" stroke-width="1.6"/><rect x="26" y="26" width="8" height="8" fill="${g}" transform="rotate(45 30 30)"/>`;
  const decoFan = (x, y, r, g) => {
    let s = `<g transform="translate(${x} ${y})">`;
    for (let k = 0; k <= 16; k++) { const t = rad(180 * k / 16); s += `<path d="M${n1(Math.cos(t) * r * .3)} ${n1(Math.sin(t) * r * .3)}L${n1(Math.cos(t) * r)} ${n1(Math.sin(t) * r)}" stroke="${g}" stroke-width="${k % 2 ? 1 : 1.8}"/>`; }
    return s + [.3, .55, 1].map(k => `<path d="M${-r * k} 0A${r * k} ${r * k} 0 0 0 ${r * k} 0" fill="none" stroke="${g}" stroke-width="1.6"/>`).join('') + '</g>';
  };

  /* ---------- templates ---------- */
  window.TEMPLATES = [
    { id: 'maharani', name: 'Maharani', tag: 'Royal', layout: 'classic', hs: 'flourish', photo: 'arch', nameStyle: 'script',
      v: { c1: '#7c0a1e', c2: '#5e0c19', c3: '#b8892d', ink: '#2b1712', panel: '#fdf6e8', fh: "'Cinzel Decorative', 'Cinzel', serif", fb: "'Cormorant Garamond', serif", fn: "'Great Vibes', cursive", pad: '196px 118px 92px' },
      pals: [{ n: 'Ruby' }, { n: 'Emerald', c1: '#0b4d3b', c2: '#0a3a2d' }, { n: 'Royal blue', c1: '#13285e', c2: '#0f1f47' }, { n: 'Wine', c1: '#4a1035', c2: '#370b27' }],
      deco: (v, id) => svg(id, v, jaaliDef('j-' + id, v.c3, .22),
        `<rect width="${W}" height="${H}" fill="${v.c1}"/><rect width="${W}" height="${H}" fill="url(#j-${id})"/>
        ${frame(16, 16, W - 32, H - 32, `url(#g-${id})`, 3)}${beads(25, 25, W - 50, H - 50, `url(#g-${id})`, 10, 3.4)}${frame(33, 33, W - 66, H - 66, `url(#g-${id})`, 1.2)}
        <path d="${arch(62, 74, W - 124, H - 128, 190)}" fill="${v.panel}" stroke="url(#g-${id})" stroke-width="4"/>
        <path d="${arch(62, 74, W - 124, H - 128, 190)}" filter="url(#n-${id})"/>
        <path d="${arch(72, 88, W - 144, H - 152, 180)}" fill="none" stroke="url(#g-${id})" stroke-width="1.2"/>
        ${finial(W / 2, 74, `url(#g-${id})`)}
        ${mandala(W / 2, H - 54, 190, v.c3, .12)}
        <g transform="translate(36 36)">${fan(`url(#g-${id})`, 96)}</g><g transform="translate(${W - 36} 36) scale(-1 1)">${fan(`url(#g-${id})`, 96)}</g>
        ${four(`<circle r="5" fill="url(#g-${id})"/>`, 25)}`) },

    { id: 'jharokha', name: 'Jharokha', tag: 'Royal', layout: 'classic', hs: 'flourish', photo: 'arch', nameStyle: 'script',
      v: { c1: '#6d1a2b', c2: '#55121f', c3: '#b8892d', ink: '#2a1a14', bg: '#fbf5ea', fh: "'Cinzel', serif", fb: "'Cormorant Garamond', serif", fn: "'Pinyon Script', cursive", pad: '214px 122px 86px' },
      pals: [{ n: 'Maroon' }, { n: 'Sage', c1: '#3f5a45', c2: '#2f4434', bg: '#f6f7f0' }, { n: 'Dusty rose', c1: '#8c3b52', c2: '#6d2c3f', bg: '#fcf3f3' }, { n: 'Navy', c1: '#1d2f5a', c2: '#152242', bg: '#f6f6f2' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}
        <path d="${arch(46, 44, W - 92, H - 80, 236)}" fill="none" stroke="url(#g-${id})" stroke-width="5"/>
        <path d="${arch(58, 62, W - 116, H - 110, 222)}" fill="none" stroke="url(#g-${id})" stroke-width="1.3"/>
        <path d="${arch(66, 74, W - 132, H - 126, 214)}" fill="none" stroke="${v.c1}" stroke-width=".8" stroke-dasharray="1 5" stroke-linecap="round"/>
        ${finial(W / 2, 44, `url(#g-${id})`)}
        ${bell(150, 190, 1, `url(#g-${id})`, 100)}${bell(W - 150, 190, 1, `url(#g-${id})`, 100)}
        ${[...Array(9)].map((_, i) => lotus(120 + i * 69.25, H - 44, .3, v.c1, v.c3)).join('')}
        ${mandala(W / 2, 250, 140, v.c3, .1)}
        <g transform="translate(0 ${H}) scale(1 -1)"><g transform="translate(0 0)">${fan(`url(#g-${id})`, 70)}</g></g><g transform="translate(${W} ${H}) scale(-1 -1)">${fan(`url(#g-${id})`, 70)}</g>`) },

    { id: 'blossom', name: 'Blossom', tag: 'Floral', layout: 'classic', hs: 'leaf', photo: 'oval', nameStyle: 'script',
      v: { c1: '#a8435a', c2: '#7c3043', c3: '#c98e7e', ink: '#3a2a2e', bg: '#fffdfb', fh: "'Playfair Display', serif", fb: "'Lora', serif", fn: "'Great Vibes', cursive", gold: ROSE, pad: '140px 92px 150px',
        f1: '#fbe3df', f2: '#f6c3c1', f3: '#ec9ea3', f4: '#d9728a', f5: '#f9d77e', lf: '#9cb59a', lf2: '#6f8f74' },
      pals: [{ n: 'Blush' },
        { n: 'Lavender', c1: '#6d4a8f', c2: '#563a72', f1: '#efe6f7', f2: '#dccbef', f3: '#bfa5e0', f4: '#9a7cc7', f5: '#f6e7a8' },
        { n: 'Peach', c1: '#b5532f', c2: '#8e3f22', f1: '#fde9dc', f2: '#fbcfb3', f3: '#f6a882', f4: '#e47e57', f5: '#f9d77e' },
        { n: 'Powder blue', c1: '#36598c', c2: '#28456d', gold: SILVER, f1: '#e6eef8', f2: '#c9daf0', f3: '#9fbde3', f4: '#6f97cc', f5: '#f6e7a8' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}${frame(28, 28, W - 56, H - 56, `url(#g-${id})`, 1.6, 14)}${frame(36, 36, W - 72, H - 72, `url(#g-${id})`, .8, 10)}
        <g>${posy(v)}</g><g transform="translate(${W} ${H}) scale(-.66)">${posy(v)}</g>
        ${[[640, 140], [700, 220], [600, 70], [150, 960], [90, 1040], [230, 1060]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${2 + i % 3}" fill="url(#g-${id})"/>`).join('')}`) },

    { id: 'emerald', name: 'Emerald Jaali', tag: 'Royal', layout: 'classic', hs: 'ribbon', photo: 'circle', nameStyle: 'serif',
      v: { c1: '#0d4a3a', c2: '#0b3b2e', c3: '#b8892d', ink: '#1d2622', panel: '#fffaf0', fh: "'Cinzel', serif", fb: "'EB Garamond', serif", fn: "'Cinzel Decorative', serif", pad: '190px 104px 104px' },
      pals: [{ n: 'Emerald' }, { n: 'Midnight', c1: '#14213d', c2: '#0f1a30' }, { n: 'Maroon', c1: '#6b0f1a', c2: '#520b14' }, { n: 'Teal', c1: '#0f5257', c2: '#0b3f43' }],
      deco: (v, id) => svg(id, v, damaskDef('d-' + id, v.c3, .2),
        `<rect width="${W}" height="${H}" fill="${v.c1}"/><rect width="${W}" height="${H}" fill="url(#d-${id})"/>
        <path d="${scallop(52, 64, W - 104, H - 116, 22)}" fill="${v.panel}" stroke="url(#g-${id})" stroke-width="2.4"/>
        ${frame(70, 82, W - 140, H - 152, `url(#g-${id})`, 2)}${frame(77, 89, W - 154, H - 166, `url(#g-${id})`, .8)}
        ${four(paisley(0, 0, .7, -45, 'none', `url(#g-${id})`, v.c1), 112, 124)}
        <circle cx="${W / 2}" cy="74" r="62" fill="${v.c1}" stroke="url(#g-${id})" stroke-width="3"/>${mandala(W / 2, 74, 50, `url(#g-${id})`)}`) },

    { id: 'kovil', name: 'Kovil Bells', tag: 'South Indian', layout: 'classic', hs: 'ribbon', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#8e1b1b', c2: '#6f1414', c3: '#c99a32', ink: '#2a1610', bg: '#fff8ea', band2: '#0b6e4f', fh: "'Cinzel', serif", fb: "'Lora', serif", fn: "'Cinzel', serif", lf: '#15803d', lf2: '#166534', pad: '150px 112px 120px' },
      pals: [{ n: 'Maroon & green' }, { n: 'Rani pink', c1: '#a3134f', c2: '#7f0f3e', band2: '#c99a32' }, { n: 'Mustard', c1: '#9a5b06', c2: '#7a4805', band2: '#8e1b1b' }, { n: 'Peacock blue', c1: '#0c4a6e', c2: '#083550', band2: '#b45309' }],
      deco: (v, id) => svg(id, v, gopuramDef('t-' + id, v.c1, v.band2, `url(#g-${id})`),
        `${paper(id, v.bg)}
        <rect x="0" y="0" width="44" height="${H}" fill="${v.c1}"/><rect x="${W - 44}" y="0" width="44" height="${H}" fill="${v.c1}"/>
        <rect x="10" y="0" width="24" height="${H}" fill="url(#t-${id})" transform="rotate(0)"/><rect x="${W - 34}" y="0" width="24" height="${H}" fill="url(#t-${id})"/>
        <rect x="44" y="0" width="4" height="${H}" fill="${v.band2}"/><rect x="${W - 48}" y="0" width="4" height="${H}" fill="${v.band2}"/>
        <rect x="48" y="0" width="2" height="${H}" fill="url(#g-${id})"/><rect x="${W - 50}" y="0" width="2" height="${H}" fill="url(#g-${id})"/>
        <g transform="translate(24 0) scale(.94 1)">${toran(v)}</g>
        ${bell(96, 130, .95, `url(#g-${id})`, 70)}${bell(W - 96, 130, .95, `url(#g-${id})`, 70)}
        <g transform="translate(52 ${H - 2}) scale(1 -1)">${kolam(v.c1)}</g><g transform="translate(${W - 52} ${H - 2}) scale(-1 -1)">${kolam(v.c1)}</g>
        ${diya(W / 2, H - 30, .9, `url(#g-${id})`)}`) },

    { id: 'haldi', name: 'Genda Phool', tag: 'Festive', layout: 'classic', hs: 'flourish', photo: 'circle', nameStyle: 'script',
      v: { c1: '#b4400c', c2: '#8a300a', c3: '#d4a017', ink: '#2a1a0e', bg: '#fff7dc', bg2: '#ffffff', fh: "'Playfair Display', serif", fb: "'Lora', serif", fn: "'Great Vibes', cursive", lf: '#3f7d3a', a: '#ea580c', b: '#fbbf24', pad: '198px 128px 120px' },
      pals: [{ n: 'Haldi' }, { n: 'Mehendi', c1: '#3f6212', c2: '#2f4a0d', bg: '#f3f8e3', a: '#ea580c', b: '#facc15' }, { n: 'Rani pink', c1: '#a3134f', c2: '#7f0f3e', bg: '#fff0f5', a: '#db2777', b: '#fbbf24' }],
      deco: (v, id) => svg(id, v, `<radialGradient id="r-${id}" cx=".5" cy=".45" r=".7"><stop offset="0" stop-color="${v.bg2}"/><stop offset="1" stop-color="${v.bg}"/></radialGradient>`,
        `<rect width="${W}" height="${H}" fill="url(#r-${id})"/><rect width="${W}" height="${H}" filter="url(#n-${id})"/>
        ${ladi(28, 18, 22, 11, v.a, v.b, v.lf)}${ladi(60, 18, 14, 10, v.b, v.a, v.lf)}${ladi(92, 18, 7, 9, v.a, v.b, v.lf)}
        ${ladi(W - 28, 18, 22, 11, v.a, v.b, v.lf)}${ladi(W - 60, 18, 14, 10, v.b, v.a, v.lf)}${ladi(W - 92, 18, 7, 9, v.a, v.b, v.lf)}
        <path d="M110 14Q${W / 2} 120 ${W - 110} 14" stroke="#7c2d12" stroke-width="1.4" fill="none"/>
        ${[...Array(21)].map((_, i) => { const t = (i + .5) / 21, x = 110 + t * (W - 220), y = 14 + 4 * t * (1 - t) * 106 * .5 * 2 * .5; return genda(x, y + 2, 10, i % 2 ? v.a : v.b, i % 2 ? v.b : v.a); }).join('')}
        ${frame(124, 158, W - 248, H - 212, `url(#g-${id})`, 1.4, 6)}
        ${[...Array(5)].map((_, i) => diya(W / 2 + (i - 2) * 80, H - 22, .62, `url(#g-${id})`)).join('')}`) },

    { id: 'pichwai', name: 'Pichwai Lotus', tag: 'Art', layout: 'classic', hs: 'flourish', photo: 'arch', nameStyle: 'script',
      v: { c1: '#0f4c5c', c2: '#0b3945', c3: '#c99a32', ink: '#1c2a2e', bg: '#fbf6ea', water: '#0f4c5c', water2: '#0b3945', pk: '#f3a6b8', pk2: '#e27794', pad: '96px 100px 272px', fh: "'Marcellus', serif", fb: "'Lora', serif", fn: "'Great Vibes', cursive" },
      pals: [{ n: 'Teal' }, { n: 'Indigo', c1: '#2b2f77', c2: '#1f2259', water: '#2b2f77', water2: '#1f2259' }, { n: 'Forest', c1: '#1f4d2b', c2: '#163a20', water: '#1f4d2b', water2: '#163a20' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}${frame(22, 22, W - 44, H - 44, `url(#g-${id})`, 3)}${frame(30, 30, W - 60, H - 60, `url(#g-${id})`, 1)}
        <path d="M30 ${H - 250}Q200 ${H - 268} 397 ${H - 252}T${W - 30} ${H - 252}V${H - 30}H30Z" fill="${v.water}"/>
        ${[0, 1, 2, 3].map(i => `<path d="M30 ${H - 210 + i * 46}Q120 ${H - 220 + i * 46} 210 ${H - 210 + i * 46}T390 ${H - 210 + i * 46}T570 ${H - 210 + i * 46}T${W - 30} ${H - 210 + i * 46}" stroke="${v.water2}" stroke-width="2" fill="none" opacity=".8"/>`).join('')}
        ${[[110, H - 175, 62], [300, H - 120, 56], [520, H - 165, 66], [690, H - 95, 54], [150, H - 70, 50], [430, H - 55, 46]].map(([x, y, r]) => pad(x, y, r, '#2f855a', '#276749')).join('')}
        ${[[120, H - 196, .85], [330, H - 138, .7], [530, H - 188, .9], [690, H - 112, .6], [440, H - 70, .55]].map(([x, y, s]) => lotus(x, y, s, v.pk, v.pk2)).join('')}
        ${[[220, H - 160], [620, H - 140], [70, H - 120]].map(([x, y]) => `<path d="M${x} ${y + 40}Q${x + 6} ${y + 10} ${x} ${y - 10}" stroke="#2f855a" stroke-width="2" fill="none"/><path d="M${x} ${y - 10}C${x - 9} ${y - 22} ${x - 4} ${y - 34} ${x} ${y - 40}C${x + 4} ${y - 34} ${x + 9} ${y - 22} ${x} ${y - 10}Z" fill="${v.pk2}"/>`).join('')}
        ${[...Array(10)].map((_, i) => lotus(76 + i * 71.3, 58, .26, v.pk2, v.pk, 'none')).join('')}<path d="M48 64H${W - 48}" stroke="url(#g-${id})" stroke-width="1.2"/>`) },

    { id: 'regal', name: 'Regal Monogram', tag: 'Modern luxe', layout: 'band', hs: 'icon', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#13285e', c2: '#13285e', c3: '#b8892d', ink: '#141a2b', bg: '#ffffff', fh: "'Cinzel', serif", fb: "'EB Garamond', serif", fn: "'Cinzel', serif", pad: '0' },
      pals: [{ n: 'Navy' }, { n: 'Black', c1: '#141414', c2: '#141414' }, { n: 'Wine', c1: '#5a1027', c2: '#5a1027' }, { n: 'Bottle green', c1: '#0f3d2e', c2: '#0f3d2e' }],
      deco: (v, id) => svg(id, v, damaskDef('d-' + id, v.c1, .07),
        `<rect width="${W}" height="${H}" fill="${v.bg}"/><rect width="${W}" height="${H}" fill="url(#d-${id})"/>
        <rect width="${W}" height="252" fill="${v.c1}"/>${[...Array(37)].map((_, i) => `<circle cx="${i * 22}" cy="252" r="11" fill="${v.c1}"/>`).join('')}
        <path d="M0 262Q${W / 2} 262 ${W} 262" stroke="url(#g-${id})" stroke-width="1.2" stroke-dasharray="0 7" stroke-linecap="round"/>
        ${frame(22, 22, W - 44, 196, `url(#g-${id})`, 1.2)}${frame(18, 282, W - 36, H - 302, `url(#g-${id})`, 1.6)}${frame(25, 289, W - 50, H - 316, `url(#g-${id})`, .7)}
        ${four(`<path d="M0 0H40M0 0V40" stroke="url(#g-${id})" stroke-width="3"/>`, 30, 30)}`) },

    { id: 'mayura', name: 'Mayura', tag: 'Royal', layout: 'side', hs: 'line', photo: 'arch', nameStyle: 'script',
      v: { c1: '#0f4c5c', c2: '#0f4c5c', c3: '#c99a32', ink: '#13262b', bg: '#f7fbf9', panel: '#0f4c5c', pt: '#f6fbf9', fh: "'Playfair Display', serif", fb: "'Lora', serif", fn: "'Great Vibes', cursive", pad: '0' },
      pals: [{ n: 'Peacock' }, { n: 'Royal purple', c1: '#4b2470', c2: '#4b2470', panel: '#4b2470', bg: '#faf7fc' }, { n: 'Bottle green', c1: '#14532d', c2: '#14532d', panel: '#14532d', bg: '#f6faf6' }],
      deco: (v, id) => svg(id, v, jaaliDef('j-' + id, v.c3, .16),
        `<rect width="${W}" height="${H}" fill="${v.bg}"/><rect x="270" width="${W - 270}" height="${H}" fill="url(#j-${id})" opacity=".55"/>
        <rect width="270" height="${H}" fill="${v.panel}"/><rect width="270" height="${H}" fill="url(#j-${id})"/>
        <rect x="270" width="4" height="${H}" fill="url(#g-${id})"/>${frame(14, 14, 242, H - 28, `url(#g-${id})`, 1.2)}
        ${frame(290, 18, W - 308, H - 36, `url(#g-${id})`, 1.2)}
        ${feather(70, H - 190, -28, .95)}${feather(135, H - 205, -4, 1.05)}${feather(200, H - 185, 22, .92)}
        <g transform="translate(${W - 18} 18) scale(-1 1)">${fan(`url(#g-${id})`, 74)}</g><g transform="translate(${W - 18} ${H - 18}) scale(-1 -1)">${fan(`url(#g-${id})`, 74)}</g>`) },

    { id: 'minimal', name: 'Minimal Gold', tag: 'Modern', layout: 'side', hs: 'icon', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#1f2933', c2: '#1f2933', c3: '#b08a3e', ink: '#1f2933', bg: '#ffffff', panel: '#f4f1ea', pt: '#1f2933', fh: "'Cormorant Garamond', serif", fb: "'Montserrat', sans-serif", fn: "'Cormorant Garamond', serif", pad: '0' },
      pals: [{ n: 'Sand' }, { n: 'Sage', panel: '#e9efe7', c1: '#2f4a3a', c2: '#2f4a3a' }, { n: 'Blush', panel: '#f7ebe8', c1: '#5b2a35', c2: '#5b2a35' }, { n: 'Slate', panel: '#e8ecf1', c1: '#1e2a3b', c2: '#1e2a3b', gold: SILVER, c3: '#8b95a5' }],
      deco: (v, id) => svg(id, v, '',
        `<rect width="${W}" height="${H}" fill="${v.bg}"/><rect width="270" height="${H}" fill="${v.panel}"/>
        <path d="M270 40V${H - 40}" stroke="url(#g-${id})" stroke-width="1.2"/>
        <path d="M30 30H90M30 30V90" stroke="url(#g-${id})" stroke-width="1.4" fill="none"/><path d="M${W - 30} ${H - 30}H${W - 90}M${W - 30} ${H - 30}V${H - 90}" stroke="url(#g-${id})" stroke-width="1.4" fill="none"/>`) },

    { id: 'damask', name: 'Rose Damask', tag: 'Elegant', layout: 'classic', hs: 'flourish', photo: 'oval', nameStyle: 'script',
      v: { c1: '#8a4a57', c2: '#6e3743', c3: '#c48b7d', ink: '#3a2a2d', bg: '#f6e7e2', panel: '#fffdfb', gold: ROSE, fh: "'Playfair Display', serif", fb: "'Cormorant Garamond', serif", fn: "'Alex Brush', cursive", pad: '128px 108px 112px' },
      pals: [{ n: 'Rose gold' }, { n: 'Champagne', c1: '#7a5a1e', c2: '#5f4515', bg: '#efe6d3', gold: GOLD }, { n: 'Silver', c1: '#3e4a5c', c2: '#2f3946', bg: '#e9ecf0', gold: SILVER }, { n: 'Mint', c1: '#2f6b5b', c2: '#245245', bg: '#e3f1ec', gold: GOLD }],
      deco: (v, id) => svg(id, v, damaskDef('d-' + id, v.c1, .13),
        `<rect width="${W}" height="${H}" fill="${v.bg}"/><rect width="${W}" height="${H}" fill="url(#d-${id})"/>
        <rect x="50" y="50" width="${W - 100}" height="${H - 100}" fill="${v.panel}"/>
        ${frame(50, 50, W - 100, H - 100, `url(#g-${id})`, 3)}${frame(60, 60, W - 120, H - 120, `url(#g-${id})`, 1)}${beads(68, 68, W - 136, H - 136, `url(#g-${id})`, 8, 2.2)}
        ${four(fan(`url(#g-${id})`, 64), 60)}`) },

    { id: 'kalamkari', name: 'Kalamkari Paisley', tag: 'Art', layout: 'classic', hs: 'ribbon', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#23305e', c2: '#1a2448', c3: '#d4a017', ink: '#231d17', bg: '#fbf4e6', band: '#23305e', p1: '#b2382c', p2: '#d4a017', p3: '#fbf4e6', fh: "'Marcellus', serif", fb: "'Lora', serif", fn: "'Marcellus', serif", pad: '150px 96px 150px' },
      pals: [{ n: 'Indigo' }, { n: 'Madder red', c1: '#8e2a20', c2: '#6c1f17', band: '#8e2a20', p1: '#23305e', p2: '#d4a017' }, { n: 'Black & mustard', c1: '#1d1d1b', c2: '#1d1d1b', band: '#1d1d1b', p1: '#c2410c', p2: '#d4a017' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}${paisleyBand(0, 92, v)}${paisleyBand(H - 92, 92, v, true)}
        <rect x="0" y="92" width="16" height="${H - 184}" fill="${v.band}"/><rect x="${W - 16}" y="92" width="16" height="${H - 184}" fill="${v.band}"/>
        <path d="M24 92V${H - 92}M${W - 24} 92V${H - 92}" stroke="${v.p1}" stroke-width="2"/>
        ${mandala(W / 2, H / 2 + 60, 250, v.c1, .06)}`) },

    { id: 'kasavu', name: 'Kasavu', tag: 'South Indian', layout: 'classic', hs: 'flourish', photo: 'arch', nameStyle: 'script',
      v: { c1: '#7a1f1f', c2: '#5e1717', c3: '#b8892d', ink: '#2a1d12', bg: '#fbf6e8', ln: '#7a1f1f', fh: "'Cinzel', serif", fb: "'Cormorant Garamond', serif", fn: "'Pinyon Script', cursive", pad: '128px 100px 170px' },
      pals: [{ n: 'Gold & maroon' }, { n: 'Gold & green', c1: '#1f5a3a', c2: '#174a2f', ln: '#1f5a3a' }, { n: 'Gold & blue', c1: '#1d3a6b', c2: '#152c52', ln: '#1d3a6b' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}
        <rect x="16" y="16" width="${W - 32}" height="${H - 32}" fill="none" stroke="url(#g-${id})" stroke-width="18"/>
        ${frame(31, 31, W - 62, H - 62, v.ln, 3)}${frame(38, 38, W - 76, H - 76, `url(#g-${id})`, 1.4)}
        <g>${kasavuRow(62, 70, W - 70, `url(#g-${id})`, v.ln)}</g><path d="M60 76H${W - 60}" stroke="url(#g-${id})" stroke-width="1"/>
        <g>${kasavuRow(H - 62, 70, W - 70, `url(#g-${id})`, v.ln)}</g><path d="M60 ${H - 76}H${W - 60}" stroke="url(#g-${id})" stroke-width="1"/>
        ${vilakku(W / 2, H - 82, .62, `url(#g-${id})`)}
        ${four(`<path d="M0 0H34M0 0V34" stroke="${v.ln}" stroke-width="2.4"/><circle cx="12" cy="12" r="4" fill="url(#g-${id})"/>`, 50, 86)}`) },

    { id: 'noor', name: 'Noor', tag: 'Islamic', layout: 'classic', hs: 'flourish', photo: 'arch', nameStyle: 'script', sym: 'none', inv: 'bismillah',
      v: { c1: '#0b4a3c', c2: '#093b30', c3: '#c9a23b', ink: '#1d2420', panel: '#fdf8ec', fh: "'Cinzel', serif", fb: "'EB Garamond', serif", fn: "'Great Vibes', cursive", pad: '214px 118px 92px' },
      pals: [{ n: 'Emerald' }, { n: 'Midnight', c1: '#14244a', c2: '#0f1b38' }, { n: 'Plum', c1: '#4a1840', c2: '#381230' }, { n: 'Teal', c1: '#0c4f57', c2: '#093d43' }],
      deco: (v, id) => svg(id, v, girihDef('q-' + id, v.c3, .35),
        `<rect width="${W}" height="${H}" fill="${v.c1}"/><rect width="${W}" height="${H}" fill="url(#q-${id})"/>
        ${frame(18, 18, W - 36, H - 36, `url(#g-${id})`, 2.4)}${frame(26, 26, W - 52, H - 52, `url(#g-${id})`, 1)}
        <path d="${arch(70, 84, W - 140, H - 140, 200)}" fill="${v.panel}" stroke="url(#g-${id})" stroke-width="4"/>
        <path d="${arch(70, 84, W - 140, H - 140, 200)}" filter="url(#n-${id})"/>
        <path d="${arch(81, 98, W - 162, H - 165, 190)}" fill="none" stroke="url(#g-${id})" stroke-width="1.1"/>
        ${crescentStar(W / 2 - 2, 52, `url(#g-${id})`)}
        ${lantern(150, 170, 1.05, `url(#g-${id})`, 150)}${lantern(W - 150, 170, 1.05, `url(#g-${id})`, 150)}${lantern(96, 110, .7, `url(#g-${id})`, 90)}${lantern(W - 96, 110, .7, `url(#g-${id})`, 90)}
        ${mandala(W / 2, H - 56, 170, v.c3, .1)}`) },

    { id: 'lily', name: 'Lily & Lace', tag: 'Elegant', layout: 'classic', hs: 'leaf', photo: 'oval', nameStyle: 'script', sym: 'cross', inv: 'love',
      v: { c1: '#3f5a4f', c2: '#33493f', c3: '#9aa89f', ink: '#2b3330', bg: '#fffefb', gold: SILVER, lf: '#9cb59a', lf2: '#6f8f74', fh: "'Playfair Display', serif", fb: "'Cormorant Garamond', serif", fn: "'Pinyon Script', cursive", pad: '150px 96px 150px' },
      pals: [{ n: 'Sage' }, { n: 'Navy', c1: '#24345a', c2: '#1c2947' }, { n: 'Blush', c1: '#8a4a5a', c2: '#6e3a48', gold: ROSE, c3: '#c9a19a' }, { n: 'Gold', c1: '#5a4a24', c2: '#46391b', gold: GOLD, c3: '#c9a23b' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}
        <path d="${scallop(30, 30, W - 60, H - 60, 18)}" fill="none" stroke="url(#g-${id})" stroke-width="1.6"/>
        ${beads(42, 42, W - 84, H - 84, `url(#g-${id})`, 9, 2.6)}${frame(50, 50, W - 100, H - 100, `url(#g-${id})`, .8)}
        <g>${lilySpray(v)}</g><g transform="translate(${W} ${H}) scale(-.85)">${lilySpray(v)}</g>`) },

    { id: 'lalpaar', name: 'Lal Paar', tag: 'Bengali', layout: 'classic', hs: 'ribbon', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#b3121f', c2: '#8c0e18', c3: '#c99a32', ink: '#2a1510', bg: '#fffdf7', fh: "'Cinzel', serif", fb: "'Lora', serif", fn: "'Cinzel', serif", pad: '118px 116px 120px' },
      pals: [{ n: 'Lal (red)' }, { n: 'Sindoor', c1: '#c2410c', c2: '#9a330a' }, { n: 'Maroon', c1: '#7a0f1f', c2: '#5e0b17' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}
        <rect x="0" y="0" width="${W}" height="${H}" fill="none" stroke="${v.c1}" stroke-width="88"/>
        <rect x="44" y="44" width="${W - 88}" height="${H - 88}" fill="none" stroke="url(#g-${id})" stroke-width="3"/>
        <rect x="50" y="50" width="${W - 100}" height="${H - 100}" fill="none" stroke="${v.c1}" stroke-width="1"/>
        <g transform="translate(24 22)">${alponaBand(W - 48, '#fff')}</g><g transform="translate(24 ${H - 22})">${alponaBand(W - 48, '#fff')}</g>
        <g transform="translate(22 48) rotate(90)">${alponaBand(H - 96, '#fff')}</g><g transform="translate(${W - 22} 48) rotate(90)">${alponaBand(H - 96, '#fff')}</g>
        ${four(alponaCorner(v.c1, 100), 50)}
        ${mandala(W / 2, H / 2 + 80, 230, v.c1, .05)}`) },

    { id: 'deconoir', name: 'Deco Noir', tag: 'Modern luxe', layout: 'classic', hs: 'line', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#d4af37', c2: '#cdb27a', c3: '#b8892d', ink: '#efe6d2', bg: '#0f0f11', fh: "'Poiret One', 'Cinzel', serif", fb: "'EB Garamond', serif", fn: "'Cinzel Decorative', serif", pad: '176px 104px 104px' },
      pals: [{ n: 'Noir' }, { n: 'Emerald noir', bg: '#0b261e' }, { n: 'Navy noir', bg: '#0d1729' }, { n: 'Wine noir', bg: '#26090f' }],
      deco: (v, id) => svg(id, v, '',
        `<rect width="${W}" height="${H}" fill="${v.bg}"/>
        ${frame(22, 22, W - 44, H - 44, `url(#g-${id})`, 2.2)}${frame(32, 32, W - 64, H - 64, `url(#g-${id})`, .8)}${frame(40, 40, W - 80, H - 80, `url(#g-${id})`, .8)}
        ${four(steps(`url(#g-${id})`), 40)}
        ${four(sunburst(`url(#g-${id})`, 105), 40).replace(/<g transform/g, '<g opacity=".45" transform')}
        ${decoFan(W / 2, 40, 110, `url(#g-${id})`)}
        <path d="M${W / 2 - 150} ${H - 70}H${W / 2 + 150}M${W / 2 - 110} ${H - 62}H${W / 2 + 110}M${W / 2 - 70} ${H - 54}H${W / 2 + 70}" stroke="url(#g-${id})" stroke-width="1.4"/>
        <path d="M${W / 2} ${H - 96}L${W / 2 + 10} ${H - 84}L${W / 2} ${H - 72}L${W / 2 - 10} ${H - 84}Z" fill="url(#g-${id})"/>`) },

    { id: 'ivory', name: 'Ivory Classic', tag: 'Minimal', layout: 'classic', hs: 'center', photo: 'rect', nameStyle: 'script',
      v: { c1: '#2f2a26', c2: '#5c4a3d', c3: '#b08a3e', ink: '#2f2a26', bg: '#fdfaf3', fh: "'Cormorant Garamond', serif", fb: "'EB Garamond', serif", fn: "'Pinyon Script', cursive", pad: '96px 96px 90px' },
      pals: [{ n: 'Gold' }, { n: 'Silver', c3: '#9aa1aa', gold: SILVER }, { n: 'Burgundy', c1: '#6b1d2e', c2: '#6b1d2e' }, { n: 'Navy', c1: '#1e2f52', c2: '#1e2f52' }],
      deco: (v, id) => svg(id, v, '',
        `${paper(id, v.bg)}${frame(34, 34, W - 68, H - 68, `url(#g-${id})`, 1.4)}${frame(41, 41, W - 82, H - 82, `url(#g-${id})`, .6)}
        ${[[W / 2, 34], [W / 2, H - 34], [34, H / 2], [W - 34, H / 2]].map(([x, y]) => `<rect x="${x - 6}" y="${y - 6}" width="12" height="12" fill="${v.bg}" stroke="url(#g-${id})" stroke-width="1.2" transform="rotate(45 ${x} ${y})"/>`).join('')}`) },

    { id: 'pearl', name: 'Pearl', tag: 'Minimal', layout: 'classic', hs: 'center', photo: 'circle', nameStyle: 'serif',
      v: { c1: '#1f2937', c2: '#4b5563', c3: '#c8a96a', ink: '#1f2937', bg: '#ffffff', fh: "'Montserrat', sans-serif", fb: "'Montserrat', sans-serif", fn: "'Cormorant Garamond', serif", pad: '92px 92px 88px' },
      pals: [{ n: 'Champagne' }, { n: 'Navy', c1: '#1e3a5f', c2: '#1e3a5f' }, { n: 'Emerald', c1: '#14532d', c2: '#14532d' }, { n: 'Rose', c1: '#7a3b4a', c2: '#7a3b4a', c3: '#c9a19a', gold: ROSE }],
      deco: (v, id) => svg(id, v, '',
        `<rect width="${W}" height="${H}" fill="${v.bg}"/>${frame(28, 28, W - 56, H - 56, '#e5e7eb', 1.2)}
        ${beads(40, 40, W - 80, H - 80, `url(#g-${id})`, 14, 3)}
        <path d="M${W / 2 - 40} 62H${W / 2 + 40}M${W / 2 - 40} ${H - 62}H${W / 2 + 40}" stroke="url(#g-${id})" stroke-width="2"/>`) },

    { id: 'blushline', name: 'Blush Line', tag: 'Minimal', layout: 'classic', hs: 'center', photo: 'oval', nameStyle: 'script',
      v: { c1: '#8a4a57', c2: '#6e3743', c3: '#c48b7d', ink: '#3a2a2d', bg: '#fbf0ec', panel: '#fffdfc', gold: ROSE, fh: "'Playfair Display', serif", fb: "'Lora', serif", fn: "'Great Vibes', cursive", pad: '112px 100px 100px' },
      pals: [{ n: 'Blush' }, { n: 'Lavender', c1: '#5b4a8a', c2: '#493b70', bg: '#f3effa', c3: '#a99bd0', gold: SILVER }, { n: 'Mint', c1: '#2f6b5b', c2: '#245245', bg: '#eaf4ef', c3: '#9cb59a', gold: GOLD }, { n: 'Sand', c1: '#6b5233', c2: '#553f25', bg: '#f4ede2', c3: '#c9a96e', gold: GOLD }],
      deco: (v, id) => svg(id, v, '',
        `<rect width="${W}" height="${H}" fill="${v.bg}"/>
        <rect x="40" y="40" width="${W - 80}" height="${H - 80}" rx="22" fill="${v.panel}"/>
        <rect x="52" y="52" width="${W - 104}" height="${H - 104}" rx="16" fill="none" stroke="url(#g-${id})" stroke-width="1.2"/>
        <g transform="translate(${W / 2} 74)" fill="none" stroke="url(#g-${id})" stroke-width="1.3">
          <path d="M-60 0H60"/><path d="M0 0C-6-10-18-14-28-12C-22-4-12 0 0 0ZM0 0C6-10 18-14 28-12C22-4 12 0 0 0Z" fill="url(#g-${id})" stroke="none"/><circle r="3" fill="url(#g-${id})" stroke="none"/></g>`) },

    { id: 'linen', name: 'Linen', tag: 'Minimal', layout: 'side', hs: 'center', photo: 'rect', nameStyle: 'serif',
      v: { c1: '#3a3530', c2: '#3a3530', c3: '#b9a27a', ink: '#2f2b27', bg: '#ffffff', panel: '#efe9df', pt: '#3a3530', fh: "'Cormorant Garamond', serif", fb: "'EB Garamond', serif", fn: "'Cormorant Garamond', serif", pad: '0' },
      pals: [{ n: 'Linen' }, { n: 'Stone', panel: '#e9e8e4', c3: '#9aa1aa', gold: SILVER }, { n: 'Sky', panel: '#e6eef5', c1: '#23395b', c2: '#23395b', pt: '#23395b' }, { n: 'Sage', panel: '#e7eee5', c1: '#2f4a3a', c2: '#2f4a3a', pt: '#2f4a3a' }],
      deco: (v, id) => svg(id, v, '',
        `<rect width="${W}" height="${H}" fill="${v.bg}"/><rect width="270" height="${H}" fill="${v.panel}"/>
        <path d="M270 0V${H}" stroke="url(#g-${id})" stroke-width="1"/>${frame(20, 20, W - 40, H - 40, `url(#g-${id})`, .8)}`) }


  ];

  /* Font styles people can pick instead of a design's own fonts.
     fh = headings, fb = details, fn = the name, ns = script or serif name size.
     Telugu, Hindi and Tamil labels keep their own Indic fonts. */
  window.FONT_STYLES = [
    { id: '', name: 'Design default' },
    { id: 'royal', name: 'Royal', fh: "'Cinzel', serif", fb: "'Cormorant Garamond', serif", fn: "'Great Vibes', cursive", ns: 'script' },
    { id: 'classic', name: 'Classic', fh: "'Playfair Display', serif", fb: "'Lora', serif", fn: "'Playfair Display', serif", ns: 'serif' },
    { id: 'elegant', name: 'Elegant script', fh: "'Cormorant Garamond', serif", fb: "'Cormorant Garamond', serif", fn: "'Pinyon Script', cursive", ns: 'script' },
    { id: 'traditional', name: 'Traditional', fh: "'Marcellus', serif", fb: "'EB Garamond', serif", fn: "'Marcellus', serif", ns: 'serif' },
    { id: 'graceful', name: 'Graceful', fh: "'Playfair Display', serif", fb: "'EB Garamond', serif", fn: "'Alex Brush', cursive", ns: 'script' },
    { id: 'modern', name: 'Modern', fh: "'Montserrat', sans-serif", fb: "'Montserrat', sans-serif", fn: "'Montserrat', sans-serif", ns: 'serif' },
    { id: 'soft', name: 'Soft modern', fh: "'Poppins', sans-serif", fb: "'Poppins', sans-serif", fn: "'Great Vibes', cursive", ns: 'script' },
    { id: 'deco', name: 'Art Deco', fh: "'Poiret One', serif", fb: "'EB Garamond', serif", fn: "'Cinzel Decorative', serif", ns: 'serif' }
  ];

  /* placeholder portrait for sample previews only */
  window.SAMPLE_PHOTO = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 380"><defs><linearGradient id="a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#efe3d6"/><stop offset="1" stop-color="#d9c4ad"/></linearGradient></defs><rect width="300" height="380" fill="url(#a)"/><circle cx="150" cy="150" r="66" fill="#b98f6e"/><path d="M84 150c0-52 30-86 66-86s66 34 66 86c-10-30-34-48-66-48s-56 18-66 48z" fill="#3b2a22"/><path d="M30 380c6-90 58-140 120-140s114 50 120 140z" fill="#8c3b52"/><path d="M110 250l40 60 40-60" fill="none" stroke="#d4a017" stroke-width="5"/></svg>`);

  /* small header symbols, drawn with explicit colours (export can't resolve currentColor) */
  window.SYMBOLS = {
    none: () => '',
    om: () => '<span class="glyph">ॐ</span>',
    swastik: c => `<svg viewBox="0 0 60 60" width="44" height="44"><g stroke="${c}" stroke-width="5" fill="none" stroke-linecap="round"><path d="M30 8V52M8 30H52M30 8H48M52 30V48M30 52H12M8 30V12"/></g><g fill="${c}"><circle cx="19" cy="19" r="3.4"/><circle cx="41" cy="19" r="3.4"/><circle cx="19" cy="41" r="3.4"/><circle cx="41" cy="41" r="3.4"/></g></svg>`,
    kalash: c => `<svg viewBox="0 0 60 60" width="48" height="48"><g fill="${c}"><path d="M18 30h24c3 12-3 22-12 22s-15-10-12-22z"/><rect x="20" y="25" width="20" height="5" rx="2"/><circle cx="30" cy="15" r="7"/><path d="M30 22c-8-2-16 2-20 6 6 1 13-1 20-4zM30 22c8-2 16 2 20 6-6 1-13-1-20-4z"/><rect x="22" y="52" width="16" height="4" rx="2"/></g></svg>`,
    diya: c => `<svg viewBox="0 0 70 50" width="56" height="40"><path d="M35 26C27 18 30 7 35-2C40 7 43 18 35 26Z" fill="#f59e0b"/><path d="M35 24C31 19 32 13 35 7C38 13 39 19 35 24Z" fill="#fde68a"/><path d="M9 30C13 45 57 45 61 30Z" fill="${c}"/><ellipse cx="35" cy="30" rx="26" ry="5" fill="${c}"/></svg>`,
    khanda: () => '<span class="glyph">☬</span>',
    crescent: () => '<span class="glyph">☪</span>',
    cross: () => '<span class="glyph">✝</span>'
  };

  /* small line icons for 'icon' heading style */
  window.ICONS = {
    personal: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21c0-4 3.6-7 8-7s8 3 8 7',
    family: 'M8 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM16 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM2 20c0-3 2.7-5.5 6-5.5s6 2.5 6 5.5M12 20c0-3 1.8-5.5 4-5.5s6 2.5 6 5.5',
    horoscope: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
    contact: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z',
    aboutSec: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z'
  };
})();
