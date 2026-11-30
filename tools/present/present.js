/* 발표 도구(2026-11-29 사용자 지시) — 레이저 포인터 · 펜 · 형광펜 · 손글씨 텍스트 · 도형 · 지우개 · 영역 강조 · 손전등 · 영역 확대 · 검은/흰 화면 · 경과 시간.
   덱 본문은 고치지 않고 이 파일과 present.css 를 <head> 에서 부른다.
   ⚠ <head> 에서 부르는 까닭 — 키 처리기를 덱의 다른 window capture 처리기(표지 배경음 Esc · 이전 키)보다 **먼저** 등록해야
     도구 상태의 Esc(도구 해제 · 확대 해제)가 표지 음악을 끄거나 내레이션을 멈추지 않는다. 화면 요소는 DOMContentLoaded 뒤에 만든다.
   좌표 — 판서 층은 #stage(1600×900 무대) 안에 있어 무대 단위로 저장된다. 창 크기 · 확대와 무관하게 제자리에 남는다.
   판서는 장마다 따로 두고(덱의 deck:slidechange), 새로 고침하면 사라진다(메모리 보관).
   단축키는 e.code 로 읽는다 — 한글 입력 상태에서도 P · H · T … 가 그대로 듣는다. */
(function () {
  'use strict';
  const W = 1600, H = 900, NS = 'http://www.w3.org/2000/svg';
  const COLORS = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#212121', '#ffffff'];
  const CNAME = ['빨강', '노랑', '초록', '파랑', '검정', '흰색'];
  const TOOL = {
    none: ['기본 포인터', 'V'], laser: ['레이저 포인터', 'L'], pen: ['펜', 'P'], hl: ['형광펜', 'H'], text: ['손글씨 텍스트', 'T'],
    rect: ['사각형', 'R'], ellipse: ['타원', 'O'], arrow: ['화살표', 'A'], eraser: ['지우개', 'E'],
    spot: ['영역 강조', 'S'], torch: ['손전등', 'F'], zoom: ['영역 확대', 'Z'],
  };
  const KEY = { KeyV: 'none', KeyL: 'laser', KeyP: 'pen', KeyH: 'hl', KeyT: 'text', KeyR: 'rect', KeyO: 'ellipse', KeyA: 'arrow', KeyE: 'eraser', KeyS: 'spot', KeyF: 'torch', KeyZ: 'zoom' };
  const SIZE = { pen: [3, 5, 9], hl: [16, 26, 40], rect: [3, 5, 8], ellipse: [3, 5, 8], arrow: [3, 5, 8], text: [30, 42, 60], eraser: [14, 26, 44], torch: [100, 150, 220] };
  const SHAPES = ['rect', 'ellipse', 'arrow'];
  const S = { tool: 'none', size: 1, color: { pen: 0, hl: 1, text: 3, rect: 0, ellipse: 0, arrow: 0 } };
  let stage, ink, txt, spot, holes, rims, fx, cap, bar, toastEl, helpEl, blankEl, dot, trail, ring, torchEl, timeEl;
  let drag = null, editing = null, Z = null, built = false;
  const pages = new Map();

  const cur = () => (window.DECK && window.DECK.index ? window.DECK.index() : 0);
  const svg = (tag, a) => { const n = document.createElementNS(NS, tag); if (a) for (const k in a) n.setAttribute(k, a[k]); return n; };
  const r1 = v => Math.round(v * 10) / 10;
  const editable = t => t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
  const colorOf = t => COLORS[S.color[t] != null ? S.color[t] : 0];
  // 확대 중에는 화면에서 같은 굵기로 보이도록 무대 단위 굵기를 확대 배율만큼 줄인다
  const zr = () => (Z ? Z.s / base().s : 1);
  const sz = t => SIZE[t][S.size] / zr();

  /* ── 장별 판서 ─────────────────────────────────────────────── */
  function page(i = cur()) {
    let p = pages.get(i);
    if (!p) {
      const g = svg('g'); ink.appendChild(g);
      const d = document.createElement('div'); d.className = 'ptool-page'; txt.appendChild(d);
      p = { g, d, hist: [] }; pages.set(i, p); showPage();
    }
    return p;
  }
  function showPage() {
    const i = cur();
    pages.forEach((p, k) => { const on = k === i; p.g.style.display = on ? '' : 'none'; p.d.style.display = on ? '' : 'none'; });
  }
  const items = p => [...p.g.children, ...p.d.children];

  /* ── 무대 좌표 · 확대 ──────────────────────────────────────── */
  function at(e) { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  function base() { const K = Math.min(innerWidth / W, innerHeight / H); return { s: K, tx: (innerWidth - W * K) / 2, ty: (innerHeight - H * K) / 2 }; }
  function applyT(t, anim) {
    stage.style.transition = anim ? 'transform .45s cubic-bezier(.2,.7,.2,1)' : 'none';
    stage.style.transform = `translate(${t.tx}px,${t.ty}px) scale(${t.s})`;
    clearTimeout(applyT.tm); applyT.tm = setTimeout(() => { stage.style.transition = ''; }, anim ? 480 : 0);
  }
  function zoomTo(b) {
    const B = base(), s = Math.max(B.s * 1.15, Math.min(B.s * 8, Math.min(innerWidth / b.w, innerHeight / b.h) * .96));
    Z = { s, tx: innerWidth / 2 - (b.x + b.w / 2) * s, ty: innerHeight / 2 - (b.y + b.h / 2) * s };
    applyT(Z, true); document.body.classList.add('ptool-zoomed');
  }
  function zoomOut(anim = true) {
    if (!Z) return false;
    Z = null; applyT(base(), anim); document.body.classList.remove('ptool-zoomed'); return true;
  }
  // 창 크기가 바뀌면 덱의 fitStage 가 무대를 다시 맞춘다 — 확대 상태만 걷는다
  addEventListener('resize', () => { if (Z) { Z = null; document.body.classList.remove('ptool-zoomed'); } });

  /* ── 선 · 도형 ─────────────────────────────────────────────── */
  function smooth(p) {
    if (p.length === 1) return `M${r1(p[0][0])} ${r1(p[0][1])} l.01 0`;
    let d = `M${r1(p[0][0])} ${r1(p[0][1])}`;
    for (let k = 1; k < p.length - 1; k++) d += ` Q${r1(p[k][0])} ${r1(p[k][1])} ${r1((p[k][0] + p[k + 1][0]) / 2)} ${r1((p[k][1] + p[k + 1][1]) / 2)}`;
    const l = p[p.length - 1]; return d + ` L${r1(l[0])} ${r1(l[1])}`;
  }
  const box = (a, b, sq) => {
    let w = b[0] - a[0], h = b[1] - a[1];
    if (sq) { const m = Math.max(Math.abs(w), Math.abs(h)); w = Math.sign(w || 1) * m; h = Math.sign(h || 1) * m; }
    return { x: Math.min(a[0], a[0] + w), y: Math.min(a[1], a[1] + h), w: Math.abs(w), h: Math.abs(h) };
  };
  function drawShape(n, t, a, b, sq) {
    const w = +n.dataset.w;
    if (t === 'rect') { const q = box(a, b, sq); n.setAttribute('d', `M${r1(q.x)} ${r1(q.y)}h${r1(q.w)}v${r1(q.h)}h${r1(-q.w)}z`); n._q = q; }
    if (t === 'ellipse') { const q = box(a, b, sq), rx = q.w / 2, ry = q.h / 2, cx = q.x + rx, cy = q.y + ry;
      n.setAttribute('d', `M${r1(cx - rx)} ${r1(cy)}a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(2 * rx)} 0a${r1(rx)} ${r1(ry)} 0 1 0 ${r1(-2 * rx)} 0`); n._q = q; }
    if (t === 'arrow') {
      if (sq) { const dx = b[0] - a[0], dy = b[1] - a[1], ang = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) * Math.PI / 4, L = Math.hypot(dx, dy); b = [a[0] + L * Math.cos(ang), a[1] + L * Math.sin(ang)]; }
      const ang = Math.atan2(b[1] - a[1], b[0] - a[0]), hl = 4 * w + 12, sp = .45;
      const p1 = [b[0] - hl * Math.cos(ang - sp), b[1] - hl * Math.sin(ang - sp)], p2 = [b[0] - hl * Math.cos(ang + sp), b[1] - hl * Math.sin(ang + sp)];
      const e = [b[0] - hl * .7 * Math.cos(ang), b[1] - hl * .7 * Math.sin(ang)];
      n.querySelector('.ln').setAttribute('d', `M${r1(a[0])} ${r1(a[1])}L${r1(e[0])} ${r1(e[1])}`);
      n.querySelector('.hd').setAttribute('d', `M${r1(b[0])} ${r1(b[1])}L${r1(p1[0])} ${r1(p1[1])}L${r1(p2[0])} ${r1(p2[1])}z`);
      n._seg = [a, b];
    }
  }
  function newShape(t) {
    const c = colorOf(t), w = sz(t);
    if (t === 'arrow') {
      const g = svg('g', { 'data-w': w, class: 'ptool-arrow' });
      g.appendChild(svg('path', { class: 'ln', stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round' }));
      g.appendChild(svg('path', { class: 'hd', fill: c, stroke: c, 'stroke-width': w * .6, 'stroke-linejoin': 'round' }));
      return g;
    }
    return svg('path', { 'data-w': w, stroke: c, 'stroke-width': w, fill: 'none', 'stroke-linejoin': 'round' });
  }

  /* ── 지우개 — 선 · 도형 · 글을 통째로 지운다 ──────────────── */
  function segDist(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
    let u = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0; u = Math.max(0, Math.min(1, u));
    return Math.hypot(p[0] - a[0] - u * dx, p[1] - a[1] - u * dy);
  }
  function hits(n, p, r) {
    const w = +(n.dataset.w || 0) / 2 + r;
    if (n._pts) { const q = n._pts; if (q.length === 1) return Math.hypot(p[0] - q[0][0], p[1] - q[0][1]) < w; for (let k = 1; k < q.length; k++) if (segDist(p, q[k - 1], q[k]) < w) return true; return false; }
    if (n._seg) return segDist(p, n._seg[0], n._seg[1]) < w;
    if (n._q && n.getAttribute('d') && n.getAttribute('d').includes('a')) {   // 타원 — 둘레 가까이
      const q = n._q, rx = Math.max(1, q.w / 2), ry = Math.max(1, q.h / 2), nx = (p[0] - q.x - rx) / rx, ny = (p[1] - q.y - ry) / ry;
      return Math.abs(Math.hypot(nx, ny) - 1) * Math.min(rx, ry) < w;
    }
    if (n._q) { const q = n._q; const inO = p[0] > q.x - w && p[0] < q.x + q.w + w && p[1] > q.y - w && p[1] < q.y + q.h + w;
      const inI = p[0] > q.x + w && p[0] < q.x + q.w - w && p[1] > q.y + w && p[1] < q.y + q.h - w; return inO && !inI; }
    if (n.classList && n.classList.contains('ptool-t')) return p[0] > n.offsetLeft - r && p[0] < n.offsetLeft + n.offsetWidth + r && p[1] > n.offsetTop - r && p[1] < n.offsetTop + n.offsetHeight + r;
    return false;
  }
  function erase(p, d) {
    const pg = page(), r = sz('eraser');
    items(pg).forEach(n => { if (hits(n, p, r)) { d.gone.push([n, n.parentNode, n.nextSibling]); n.remove(); } });
  }
  function clearPage(all) {
    if (all) { pages.forEach(p => { const del = items(p).map(n => [n, n.parentNode, n.nextSibling]); del.forEach(([n]) => n.remove()); if (del.length) p.hist.push({ del }); }); toast('모든 장 판서 삭제 — Ctrl+Z 로 장별 복원'); return; }
    const p = page(), del = items(p).map(n => [n, n.parentNode, n.nextSibling]);
    if (!del.length) return toast('이 장에 판서 없음');
    del.forEach(([n]) => n.remove()); p.hist.push({ del }); toast('이 장 판서 삭제 — Ctrl+Z 로 복원');
  }
  function undo() {
    commitText();
    const p = page(), h = p.hist.pop();
    if (!h) return toast('되돌릴 판서 없음');
    if (h.add) h.add.forEach(n => n.remove());
    if (h.del) h.del.slice().reverse().forEach(([n, par, nx]) => par.insertBefore(n, nx && nx.parentNode === par ? nx : null));
    if (h.mv) { const [n, x, y] = h.mv; n.style.left = x + 'px'; n.style.top = y + 'px'; }
    if (h.txt) { const [n, old] = h.txt; n.textContent = old; }
  }

  /* ── 손글씨 텍스트 — 키보드로 친 글을 손글씨 글꼴로 화면에 쓴다 ── */
  function hitText(p) { return [...page().d.children].reverse().find(n => hits(n, p, 6)); }
  function newText(p) {
    const s = SIZE.text[S.size] / zr(), n = document.createElement('div');
    n.className = 'ptool-t'; n.style.left = r1(p[0]) + 'px'; n.style.top = r1(p[1] - s * .62) + 'px'; n.style.fontSize = r1(s) + 'px'; n.style.color = colorOf('text');
    page().d.appendChild(n); startEdit(n, true);
  }
  function startEdit(n, isNew) {
    editing = n; n._new = isNew; n._old = n.textContent;
    try { n.contentEditable = 'plaintext-only'; } catch (e) { n.contentEditable = 'true'; }
    if (n.contentEditable !== 'plaintext-only') n.contentEditable = 'true';
    n.classList.add('edit'); n.spellcheck = false;
    n.addEventListener('blur', commitText, { once: true });
    requestAnimationFrame(() => {
      n.focus();
      const sel = getSelection(), rg = document.createRange(); rg.selectNodeContents(n); rg.collapse(false); sel.removeAllRanges(); sel.addRange(rg);
    });
  }
  function commitText() {
    const n = editing; if (!n) return;
    editing = null;
    n.removeAttribute('contenteditable'); n.classList.remove('edit'); n.blur();
    const t = n.textContent.replace(/\s+$/, ''), pg = pages.get(cur()) || page();
    if (n.textContent !== t) n.textContent = t;
    if (!t) { if (!n._new) pg.hist.push({ del: [[n, n.parentNode, n.nextSibling]] }); n.remove(); return; }
    if (n._new) { pg.hist.push({ add: [n] }); write(n); } else if (t !== n._old) pg.hist.push({ txt: [n, n._old] });
  }
  // 새 글을 내려놓을 때 왼쪽에서 오른쪽으로 써 내려가듯 드러낸다
  function write(n) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !n.animate) return;
    n.animate([{ clipPath: 'inset(-20% 100% -20% 0)' }, { clipPath: 'inset(-20% 0 -20% 0)' }], { duration: Math.min(1400, 180 + 45 * n.textContent.length), easing: 'ease-out' });
  }

  /* ── 영역 강조 · 손전등 ───────────────────────────────────── */
  function updSpot() { spot.classList.toggle('on', holes.querySelectorAll('rect').length > 0 || S.tool === 'torch'); }
  function addHole(q) {
    holes.appendChild(svg('rect', { x: r1(q.x), y: r1(q.y), width: r1(q.w), height: r1(q.h), rx: 14 }));
    rims.appendChild(svg('rect', { x: r1(q.x), y: r1(q.y), width: r1(q.w), height: r1(q.h), rx: 14 }));
    updSpot();
  }
  function clearSpot() { if (!holes.querySelector('rect')) return false; holes.querySelectorAll('rect').forEach(n => n.remove()); rims.innerHTML = ''; updSpot(); return true; }
  function torchAt(p) { torchEl.setAttribute('cx', r1(p[0])); torchEl.setAttribute('cy', r1(p[1])); torchEl.setAttribute('r', r1(sz('torch'))); }

  /* ── 레이저 포인터 ─────────────────────────────────────────── */
  let pts = [], raf = 0;
  function laser(p) {
    const k = 1 / zr();
    dot.setAttribute('cx', r1(p[0])); dot.setAttribute('cy', r1(p[1])); dot.setAttribute('r', r1(9 * k)); dot.style.display = '';
    trail.setAttribute('stroke-width', r1(5 * k));
    pts.push([p[0], p[1], performance.now()]); if (!raf) raf = requestAnimationFrame(tick);
  }
  function tick(now) {
    pts = pts.filter(q => now - q[2] < 220);
    trail.setAttribute('d', pts.length > 1 ? smooth(pts) : '');
    raf = pts.length > 1 ? requestAnimationFrame(tick) : 0;
  }
  function hideFx() { dot.style.display = 'none'; ring.style.display = 'none'; pts = []; trail.setAttribute('d', ''); }

  /* ── 포인터 ────────────────────────────────────────────────── */
  function down(e) {
    if (e.button !== 0) return;
    e.preventDefault();
    const p = at(e), t = S.tool;
    try { cap.setPointerCapture(e.pointerId); } catch (err) {}
    if (t === 'pen' || t === 'hl') {
      const w = sz(t), n = svg('path', { 'data-w': w, stroke: colorOf(t), 'stroke-width': w, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      if (t === 'hl') n.setAttribute('class', 'ptool-hl');
      n._pts = [p]; n.setAttribute('d', smooth(n._pts)); page().g.appendChild(n); drag = { t, n, a: p };
    } else if (SHAPES.includes(t)) {
      const n = newShape(t); page().g.appendChild(n); drawShape(n, t, p, p, e.shiftKey); drag = { t, n, a: p };
    } else if (t === 'eraser') { drag = { t, gone: [] }; erase(p, drag); }
    else if (t === 'text') {
      const h = hitText(p);
      if (editing && editing === h) return;   // 고치는 중인 글 안을 누르면 커서만 옮긴다
      commitText();
      if (h) drag = { t: 'tmove', n: h, a: p, ox: parseFloat(h.style.left), oy: parseFloat(h.style.top), moved: false };
      else newText(p);
    } else if (t === 'zoom' && Z) drag = { t: 'pan', c: [e.clientX, e.clientY], moved: false };
    else if (t === 'spot' || t === 'zoom') {
      const n = svg('rect', { class: 'ptool-sel' + (t === 'zoom' ? ' z' : ''), 'stroke-width': 2 / zr() }); fx.appendChild(n); drag = { t, n, a: p };
    }
  }
  function move(e) {
    const p = at(e), t = S.tool;
    if (t === 'laser') laser(p);
    if (t === 'torch') torchAt(p);
    if (t === 'eraser') { const r = sz('eraser'); ring.setAttribute('cx', r1(p[0])); ring.setAttribute('cy', r1(p[1])); ring.setAttribute('r', r1(r)); ring.setAttribute('stroke-width', r1(1.5 / zr())); ring.style.display = ''; }
    if (!drag) return;
    if (drag.t === 'pen' || drag.t === 'hl') {
      const ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e], q = drag.n._pts;
      if (e.shiftKey) { drag.n._pts = [drag.a, p]; }   // Shift — 곧은 선
      else (ev.length ? ev : [e]).forEach(c => { const pp = at(c), l = q[q.length - 1]; if (Math.hypot(pp[0] - l[0], pp[1] - l[1]) > 1.2 / zr()) q.push(pp); });
      drag.n.setAttribute('d', smooth(drag.n._pts));
    } else if (SHAPES.includes(drag.t)) drawShape(drag.n, drag.t, drag.a, p, e.shiftKey);
    else if (drag.t === 'eraser') erase(p, drag);
    else if (drag.t === 'tmove') {
      if (Math.hypot(p[0] - drag.a[0], p[1] - drag.a[1]) > 4) drag.moved = true;
      if (drag.moved) { drag.n.style.left = r1(drag.ox + p[0] - drag.a[0]) + 'px'; drag.n.style.top = r1(drag.oy + p[1] - drag.a[1]) + 'px'; }
    } else if (drag.t === 'pan') {
      const dx = e.clientX - drag.c[0], dy = e.clientY - drag.c[1];
      if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
      drag.c = [e.clientX, e.clientY]; Z.tx += dx; Z.ty += dy; applyT(Z, false);
    } else if (drag.n && drag.n.classList.contains('ptool-sel')) {
      const q = box(drag.a, p, false); drag.n.setAttribute('x', q.x); drag.n.setAttribute('y', q.y); drag.n.setAttribute('width', q.w); drag.n.setAttribute('height', q.h); drag.q = q;
    }
  }
  function up(e) {
    const d = drag; drag = null; if (!d) return;
    const pg = page();
    if (d.t === 'pen' || d.t === 'hl') pg.hist.push({ add: [d.n] });
    else if (SHAPES.includes(d.t)) {
      const q = d.n._q, sg = d.n._seg, tiny = q ? q.w < 4 && q.h < 4 : sg ? Math.hypot(sg[1][0] - sg[0][0], sg[1][1] - sg[0][1]) < 6 : true;
      if (tiny) d.n.remove(); else pg.hist.push({ add: [d.n] });
    } else if (d.t === 'eraser') { if (d.gone.length) pg.hist.push({ del: d.gone }); }
    else if (d.t === 'tmove') { if (d.moved) pg.hist.push({ mv: [d.n, d.ox, d.oy] }); else startEdit(d.n, false); }
    else if (d.t === 'pan') { if (!d.moved) zoomOut(); }
    else if (d.t === 'spot' || d.t === 'zoom') {
      d.n.remove(); const q = d.q;
      if (d.t === 'spot') { if (!q || q.w < 12 || q.h < 12) clearSpot(); else { if (!e.shiftKey) clearSpot(); addHole(q); } }
      else if (q && q.w > 24 && q.h > 16) zoomTo(q);
    }
  }

  /* ── 도구 선택 ─────────────────────────────────────────────── */
  function cursorFor(t) {
    if (t === 'laser' || t === 'torch' || t === 'eraser') return 'none';
    if (t === 'pen' || t === 'hl') {
      const c = colorOf(t), r = t === 'hl' ? 7 : 4;
      const s = `<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"><circle cx="12" cy="12" r="${r}" fill="${c}" fill-opacity="${t === 'hl' ? .6 : 1}" stroke="#fff" stroke-width="1.5"/><circle cx="12" cy="12" r="${r + 1.5}" fill="none" stroke="#000" stroke-opacity=".45"/></svg>`;
      return `url("data:image/svg+xml,${encodeURIComponent(s)}") 12 12, crosshair`;
    }
    if (t === 'text') return 'text';
    if (t === 'zoom') return Z ? 'grab' : 'zoom-in';
    return 'crosshair';
  }
  function setTool(t, quiet) {
    if (t === S.tool && t !== 'none') t = 'none';
    commitText(); drag = null; hideFx();
    S.tool = t;
    if (t === 'torch') { if (!torchEl.parentNode) holes.appendChild(torchEl); } else torchEl.remove();
    updSpot();
    cap.classList.toggle('on', t !== 'none'); cap.dataset.tool = t; cap.style.cursor = cursorFor(t);
    bar.querySelectorAll('[data-tool]').forEach(b => b.classList.toggle('on', b.dataset.tool === t));
    syncSwatch();
    if (!quiet) toast(`${TOOL[t][0]} · ${TOOL[t][1]}`);
  }
  function setColor(k) {
    let t = S.tool;
    if (editing) { editing.style.color = COLORS[k]; S.color.text = k; syncSwatch(); return; }
    if (S.color[t] == null) { setTool('pen', true); t = 'pen'; }
    S.color[t] = k; cap.style.cursor = cursorFor(t); syncSwatch(); toast(`${TOOL[t][0]} · ${CNAME[k]}`);
  }
  function setSize(dk) {
    S.size = Math.max(0, Math.min(2, S.size + dk));
    if (editing) editing.style.fontSize = r1(SIZE.text[S.size] / zr()) + 'px';
    syncSwatch(); toast(`굵기 · 크기 ${S.size + 1} / 3`);
  }
  function syncSwatch() {
    const t = editing ? 'text' : S.tool, k = S.color[t] != null ? S.color[t] : S.color.pen;
    bar.querySelectorAll('.ptool-sw i').forEach((n, j) => n.classList.toggle('on', j === k));
    bar.querySelectorAll('.ptool-sz i').forEach((n, j) => n.classList.toggle('on', j === S.size));
  }

  /* ── 알림 · 단축키 안내 · 검은/흰 화면 · 경과 시간 ───────── */
  function toast(m) { if (!toastEl) return; toastEl.textContent = m; toastEl.classList.add('on'); clearTimeout(toast.tm); toast.tm = setTimeout(() => toastEl.classList.remove('on'), 1300); }
  const HELP = [
    ['V', '기본 포인터(도구 해제)'], ['L', '레이저 포인터'], ['P', '펜'], ['H', '형광펜'], ['T', '손글씨 텍스트 — 클릭 후 입력 · Enter 확정 · Shift+Enter 줄바꿈 · 끌어서 이동'],
    ['R · O · A', '사각형 · 타원 · 화살표(Shift — 정사각형 · 정원 · 45° 단위)'], ['E', '지우개(획 단위)'],
    ['S', '영역 강조 — 끌어서 선택, 나머지 영역 감광(Shift — 영역 추가 · 클릭 — 해제)'], ['F', '손전등 — 포인터 주변만 밝게'],
    ['Z', '영역 확대 — 끌어서 선택 · 확대 중 끌기 — 이동 · 클릭 — 원래 크기'],
    ['1 – 6', '색(빨강 · 노랑 · 초록 · 파랑 · 검정 · 흰색)'], ['[ · ]', '굵기 · 글자 크기'], ['Ctrl+Z', '되돌리기'],
    ['Delete', '이 장 판서 삭제(Shift — 모든 장)'], ['I', '판서 표시 전환'], ['B · W', '검은 화면 · 흰 화면'],
    ['Q', '도구 막대 고정 전환'], ['Shift+Q', '도구 막대 위치 전환(왼쪽 세로 · 상단 가로)'], ['?', '단축키 안내'], ['Esc', '편집 확정 → 확대 해제 → 강조 해제 → 도구 해제'],
    ['N', '자동 설명 — 그 장의 나레이션 · 연출 재생 · 일시정지(Shift+N — 다음 장까지 연속 재생 · Esc — 중지)'],
    ['M', '배경음악 재생 · 멈춤(곡 고르기 — 왼쪽 아래 ♪ 메뉴)'], ['↑ · ↓', '배경음악 볼륨(모든 장 공용)'],
    ['우클릭', '도구 해제'], ['→ · PageDown', '장 이동(도구 사용 중에도 가능 — 판서는 장별 보관)'],
  ];
  function toggleHelp(on) { helpEl.classList.toggle('on', on == null ? !helpEl.classList.contains('on') : on); }
  function blank(m) {
    const now = blankEl.dataset.m || '';
    blankEl.dataset.m = (m && m !== now) ? m : '';
    blankEl.className = 'ptool-blank' + (blankEl.dataset.m ? ' ' + blankEl.dataset.m : '');
  }
  let t0 = 0, acc = 0, run = false;
  const elapsed = () => acc + (run ? performance.now() - t0 : 0);
  function tRun(on) { if (on === run) return; if (on) t0 = performance.now(); else acc += performance.now() - t0; run = on; tDraw(); }
  function tDraw() {
    if (!timeEl) return;
    const s = Math.floor(elapsed() / 1000), mm = String(Math.floor(s / 60)).padStart(2, '0'), ss = String(s % 60).padStart(2, '0');
    const d = new Date(), hm = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    timeEl.innerHTML = `<b>${mm}:${ss}</b><span>${hm}</span>`; timeEl.classList.toggle('run', run);
  }

  /* ── 키 ────────────────────────────────────────────────────── */
  function esc() {
    if (helpEl && helpEl.classList.contains('on')) { toggleHelp(false); return true; }
    if (drag) {   // 그리던 것을 버린다(글 옮기기는 제자리로)
      if (drag.t === 'tmove') { drag.n.style.left = drag.ox + 'px'; drag.n.style.top = drag.oy + 'px'; }
      else if (drag.n) drag.n.remove();
      drag = null; return true;
    }
    if (zoomOut()) return true;
    if (clearSpot()) return true;
    if (S.tool !== 'none') { setTool('none'); return true; }
    return false;
  }
  addEventListener('keydown', e => {
    if (!built) return;
    const t = e.target, stop = () => { e.preventDefault(); e.stopImmediatePropagation(); };
    // 손글씨 입력 중 — 모든 키를 덱으로 흘리지 않는다(글자 입력 · 한글 조합은 기본 동작이라 그대로 된다)
    if (editing && (t === editing || editing.contains(t))) {
      e.stopImmediatePropagation();
      if (e.isComposing) return;
      if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey)) { e.preventDefault(); commitText(); }
      return;
    }
    if (editable(t)) return;   // AI 질문 창 등 다른 입력란
    if (blankEl.dataset.m) { stop(); if (e.code === 'KeyB') blank('b'); else if (e.code === 'KeyW') blank('w'); else blank(''); return; }
    if (e.key === 'Escape') { if (esc()) stop(); return; }
    if (e.ctrlKey || e.metaKey) { if (e.code === 'KeyZ' && !e.shiftKey && !e.altKey) { stop(); undo(); } return; }
    if (e.altKey || e.repeat && !/^Bracket/.test(e.code)) return;
    const c = e.code;
    if (KEY[c] && !e.shiftKey) { stop(); setTool(KEY[c]); return; }
    const dg = /^(Digit|Numpad)([1-6])$/.exec(c); if (dg && !e.shiftKey) { stop(); setColor(+dg[2] - 1); return; }
    if (c === 'BracketLeft') { stop(); setSize(-1); return; }
    if (c === 'BracketRight') { stop(); setSize(1); return; }
    if (c === 'Delete') { stop(); clearPage(e.shiftKey); return; }
    if (c === 'KeyI') { stop(); const h = stage.classList.toggle('ptool-hide'); toast(h ? '판서 숨김' : '판서 표시'); return; }
    if (c === 'KeyB') { stop(); blank('b'); return; }
    if (c === 'KeyW') { stop(); blank('w'); return; }
    if (c === 'KeyQ') { stop(); if (e.shiftKey) dock(!document.body.classList.contains('ptool-top')); else pin(!bar.classList.contains('pin')); return; }
    if (c === 'Slash' && e.shiftKey || c === 'F1') { stop(); toggleHelp(); return; }
  }, true);

  /* ── 도구 막대 ─────────────────────────────────────────────── */
  const IC = {
    none: '<path d="M6 3.5l12.5 7.2-5.6 1.4-3 5.4z"/>',
    laser: '<circle cx="12" cy="12" r="3.2" fill="#ff3b3b" stroke="none"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.6 5.6l2.1 2.1M16.3 16.3l2.1 2.1M5.6 18.4l2.1-2.1M16.3 7.7l2.1-2.1"/>',
    pen: '<path d="M4 20l1.2-4.6L16.5 4.1a2 2 0 0 1 2.9 0l.5.5a2 2 0 0 1 0 2.9L8.6 18.8z"/><path d="M14.5 6l3.5 3.5"/>',
    hl: '<path d="M8.5 14.5l7.8-10a1.6 1.6 0 0 1 2.3-.2l1.1 1a1.6 1.6 0 0 1 .1 2.2l-8.4 9.6z"/><path d="M8.5 14.5l2.9 2.6-1.6 1.8H5.5z"/><path d="M3 21h9" stroke-width="3" stroke="#fdd835"/>',
    text: '<path d="M3.5 5h11M9 5v13"/><path d="M13 19c1.6-2.8 3-4.6 4-4.6.9 0-.4 3.4.7 3.4.8 0 1.5-1.2 2.8-2.6"/>',
    rect: '<rect x="4" y="6" width="16" height="12" rx="1.5"/>',
    ellipse: '<ellipse cx="12" cy="12" rx="8.5" ry="6.5"/>',
    arrow: '<path d="M5 19L18 6M10 6h8v8"/>',
    eraser: '<path d="M14.8 4.4l4.8 4.8a1.5 1.5 0 0 1 0 2.1L11 19.9H6.4l-2.9-2.9a1.5 1.5 0 0 1 0-2.1L12.7 4.4a1.5 1.5 0 0 1 2.1 0z"/><path d="M9 9l6 6M11 20h9"/>',
    spot: '<rect x="2.5" y="4" width="19" height="16" rx="2" fill="currentColor" fill-opacity=".28" stroke="none"/><rect x="7" y="8" width="10" height="8" rx="1.5" fill="#fff" stroke="none"/>',
    torch: '<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity=".25" stroke="none"/><circle cx="12" cy="12" r="4.5" fill="#fff7c2" stroke="none"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6"/>',
    undo: '<path d="M9 7L4.5 11.5 9 16"/><path d="M4.5 11.5H14a5.5 5.5 0 0 1 0 11h-2" transform="translate(0 -3)"/>',
    clear: '<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13M10 11v6M14 11v6"/>',
    eye: '<path d="M2.5 12s3.5-6.5 9.5-6.5S21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="2.8"/>',
    black: '<rect x="4" y="5" width="16" height="14" rx="1.5" fill="currentColor"/>',
    white: '<rect x="4" y="5" width="16" height="14" rx="1.5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.9v.5"/><circle cx="12" cy="17.3" r=".6" fill="currentColor"/>',
    dock: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 8.5h18" stroke-width="3"/>',
    side: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7.5 4v16" stroke-width="3"/>',
    pin: '<path d="M9 3h6l-1 6 3 3v2H7v-2l3-3zM12 14v7"/>',
  };
  const ico = k => `<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;
  /* 막대 위치 — 왼쪽 세로(기본) · 상단 가로(얇고 긴 띠). 고른 값은 localStorage 'ptoolDock' 에 남는다(2026-11-29 사용자 지시) */
  function dock(top, quiet) {
    document.body.classList.toggle('ptool-top', top);
    try { localStorage.setItem('ptoolDock', top ? 'top' : 'left'); } catch (e) {}
    const b = bar && bar.querySelector('[data-act="dock"]');
    if (b) { b.innerHTML = ico(top ? 'side' : 'dock'); b.title = (top ? '도구 막대 왼쪽 세로 배치' : '도구 막대 상단 가로 배치') + ' (Shift+Q)'; }
    if (!quiet) { holdUntil = Date.now() + 2200; bar.classList.add('show'); toast(top ? '도구 막대 상단 가로 배치' : '도구 막대 왼쪽 세로 배치'); }
  }
  let holdUntil = 0;   // 위치를 바꾼 직후에는 막대가 포인터 밖으로 옮겨져도 잠시 보인다
  function pin(on) { bar.classList.toggle('pin', on); bar.classList.toggle('show', on); toast(on ? '도구 막대 고정' : '도구 막대 자동 숨김'); }

  /* ── 자동 설명(tools/narrate/narrate.js)이 쓰는 연출 창구 — 2026-11-29 ──
     자동 판서는 장별 판서(pages)와 따로 .ptool-auto 한 층에 그린다 — 되돌리기 · 지우개 대상이 아니고, 자동 설명이 끝나거나 장을 넘기면 걷는다.
     좌표는 모두 무대 단위(1600×900). rectOf 는 확대 중에도 무대 좌표를 돌려준다. */
  let auto = null;
  const toStage = r => { const R = stage.getBoundingClientRect(), kx = W / R.width, ky = H / R.height;
    return { x: (r.left - R.left) * kx, y: (r.top - R.top) * ky, w: r.width * kx, h: r.height * ky }; };
  const drawIn = (n, ms, delay = 0) => {   // 선을 처음부터 끝까지 그어 나간다
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !n.getTotalLength) return;
    const L = n.getTotalLength(); n.style.strokeDasharray = L; n.style.strokeDashoffset = L;
    n.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: ms, delay, easing: 'cubic-bezier(.4,.1,.3,1)', fill: 'forwards' })
      .finished.then(() => { n.style.strokeDasharray = ''; n.style.strokeDashoffset = ''; }, () => {});
  };
  const AUTO = {
    rectOf(el) { return toStage(el.getBoundingClientRect()); },
    // 글 줄마다의 상자 — HTML 은 Range 의 줄 상자를 줄 단위로 합치고, SVG 는 요소 상자 하나
    linesOf(el) {
      if (el instanceof SVGElement) return [AUTO.rectOf(el)];
      const rg = document.createRange(); rg.selectNodeContents(el);
      const rs = [...rg.getClientRects()].filter(r => r.width > 2 && r.height > 2).map(toStage), out = [];
      rs.forEach(q => { const o = out.find(u => Math.abs((u.y + u.h / 2) - (q.y + q.h / 2)) < Math.min(u.h, q.h) * .5);
        if (o) { const x1 = Math.max(o.x + o.w, q.x + q.w), y1 = Math.max(o.y + o.h, q.y + q.h); o.x = Math.min(o.x, q.x); o.y = Math.min(o.y, q.y); o.w = x1 - o.x; o.h = y1 - o.y; }
        else out.push({ ...q }); });
      return out.length ? out : [AUTO.rectOf(el)];
    },
    laser(p) { laser(p); },
    laserOff() { hideFx(); },
    hl(q, ms = 500, delay = 0) {   // 형광펜 — 글 줄 높이에 맞춘 노란 띠
      const h = Math.max(10, q.h * .82), y = q.y + q.h * .55, n = svg('path', { class: 'ptool-hl', d: `M${r1(q.x - 4)} ${r1(y)}H${r1(q.x + q.w + 4)}`, stroke: COLORS[1], 'stroke-width': r1(h), fill: 'none' });
      auto.appendChild(n); drawIn(n, ms, delay); return n;
    },
    circle(q, ms = 700) {   // 손그림 동그라미 — 대상을 조금 넉넉히 두르고 끝이 살짝 겹친다
      const cx = q.x + q.w / 2, cy = q.y + q.h / 2, rx = q.w / 2 + 14, ry = q.h / 2 + 10, pts = [];
      for (let k = 0; k <= 30; k++) { const a = -2.1 + k / 30 * (Math.PI * 2 + .45), j = 1 + .035 * Math.sin(k * 1.7);
        pts.push([cx + rx * j * Math.cos(a), cy + ry * j * Math.sin(a) - k * .25]); }
      const n = svg('path', { d: smooth(pts), stroke: COLORS[0], 'stroke-width': 4, fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
      auto.appendChild(n); drawIn(n, ms); return n;
    },
    spot(q, pad = 10) { addHole({ x: q.x - pad, y: q.y - pad, w: q.w + pad * 2, h: q.h + pad * 2 }); },
    unspot() { clearSpot(); },
    zoom(q) { zoomTo(q); },
    unzoom() { zoomOut(); },
    clear() { if (auto) auto.innerHTML = ''; },
    reset() { AUTO.clear(); clearSpot(); zoomOut(); hideFx(); },
  };

  function build() {
    stage = document.getElementById('stage'); if (!stage || built) return;
    ink = svg('svg', { class: 'ptool-ink', viewBox: `0 0 ${W} ${H}` });
    txt = document.createElement('div'); txt.className = 'ptool-txt';
    spot = svg('svg', { class: 'ptool-spot', viewBox: `0 0 ${W} ${H}` });
    spot.innerHTML = `<defs><filter id="ptool-soft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="6"/></filter>
      <mask id="ptool-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/><g class="ptool-holes" fill="#000" filter="url(#ptool-soft)"></g></mask></defs>
      <rect class="ptool-dim" width="${W}" height="${H}" mask="url(#ptool-mask)"/><g class="ptool-rims"></g>`;
    holes = spot.querySelector('.ptool-holes'); rims = spot.querySelector('.ptool-rims');
    torchEl = svg('circle', { r: 150, cx: -999, cy: -999 });
    fx = svg('svg', { class: 'ptool-fx', viewBox: `0 0 ${W} ${H}` });
    trail = svg('path', { class: 'ptool-trail', fill: 'none', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' });
    dot = svg('circle', { class: 'ptool-dot', r: 7 }); ring = svg('circle', { class: 'ptool-ring', r: 26 });
    fx.append(trail, dot, ring);
    cap = document.createElement('div'); cap.className = 'ptool-cap';
    stage.append(ink, txt, spot, fx, cap);
    hideFx();
    cap.addEventListener('pointerdown', down);
    cap.addEventListener('pointermove', move);
    cap.addEventListener('pointerup', up);
    cap.addEventListener('pointercancel', up);
    cap.addEventListener('pointerleave', () => { if (!drag) hideFx(); });
    cap.addEventListener('contextmenu', e => { e.preventDefault(); drag = null; setTool('none'); });   // 우클릭 — 도구 해제
    cap.addEventListener('wheel', e => { if (S.tool === 'torch') { e.preventDefault(); setSize(e.deltaY < 0 ? 1 : -1); torchAt(at(e)); } }, { passive: false });

    bar = document.createElement('div'); bar.className = 'ptool-bar'; bar.setAttribute('role', 'toolbar'); bar.setAttribute('aria-label', '발표 도구');
    const tb = t => `<button type="button" data-tool="${t}" title="${TOOL[t][0]} (${TOOL[t][1]})" aria-label="${TOOL[t][0]}">${t === 'text' ? '<span class="ptool-ga" aria-hidden="true">가</span>' : ico(t)}</button>`;   // 손글씨 텍스트는 글자 '가'(2026-11-29 사용자 지시 — SVG <text> 는 깨져 보였다)
    const ab = (a, k, label) => `<button type="button" data-act="${a}" title="${label}" aria-label="${label}">${ico(k)}</button>`;
    bar.innerHTML = `<div class="ptool-grid">${['none', 'laser', 'pen', 'hl', 'text', 'eraser', 'rect', 'ellipse', 'arrow', 'spot', 'torch', 'zoom'].map(tb).join('')}</div>
      <div class="ptool-sep"></div>
      <div class="ptool-sw">${COLORS.map((c, j) => `<i style="background:${c}" title="${CNAME[j]} (${j + 1})" data-c="${j}"></i>`).join('')}</div>
      <div class="ptool-sz">${[0, 1, 2].map(j => `<i data-s="${j}" title="굵기 · 크기 ${j + 1} ([ · ])"><b style="width:${4 + j * 4}px;height:${4 + j * 4}px"></b></i>`).join('')}</div>
      <div class="ptool-sep"></div>
      <div class="ptool-grid">${ab('undo', 'undo', '되돌리기 (Ctrl+Z)')}${ab('clear', 'clear', '이 장 판서 삭제 (Delete)')}${ab('eye', 'eye', '판서 표시 전환 (I)')}${ab('help', 'help', '단축키 안내 (?)')}${ab('black', 'black', '검은 화면 (B)')}${ab('white', 'white', '흰 화면 (W)')}</div>
      <div class="ptool-sep"></div>
      <div class="ptool-time" title="경과 시간 — 클릭: 시작 · 정지, 두 번 클릭: 초기화 / 아래는 현재 시각"></div>
      <div class="ptool-ends"><button type="button" class="ptool-pin" data-act="dock" aria-label="도구 막대 위치 전환"></button><button type="button" class="ptool-pin" data-act="pin" title="도구 막대 고정 (Q)" aria-label="도구 막대 고정">${ico('pin')}</button></div>`;
    document.body.appendChild(bar);
    timeEl = bar.querySelector('.ptool-time');
    bar.addEventListener('mousedown', e => e.preventDefault());   // 단추가 포커스를 쥐지 않게 — Space · Enter 가 덱의 키로 남는다
    bar.addEventListener('click', e => {
      const b = e.target.closest('[data-tool],[data-act],[data-c],[data-s]'); if (!b) return;
      if (b.dataset.tool) setTool(b.dataset.tool);
      else if (b.dataset.c) setColor(+b.dataset.c);
      else if (b.dataset.s) { S.size = +b.dataset.s; setSize(0); }
      else ({ undo, clear: () => clearPage(false), eye: () => { const h = stage.classList.toggle('ptool-hide'); toast(h ? '판서 숨김' : '판서 표시'); },
        help: () => toggleHelp(), black: () => blank('b'), white: () => blank('w'), pin: () => pin(!bar.classList.contains('pin')), dock: () => dock(!document.body.classList.contains('ptool-top')) })[b.dataset.act]();
    });
    timeEl.addEventListener('click', () => { clearTimeout(timeEl.tm); timeEl.tm = setTimeout(() => tRun(!run), 220); });
    timeEl.addEventListener('dblclick', () => { clearTimeout(timeEl.tm); acc = 0; t0 = performance.now(); tDraw(); toast('경과 시간 초기화'); });
    setInterval(tDraw, 500); tDraw();

    let top0 = false; try { top0 = localStorage.getItem('ptoolDock') === 'top'; } catch (e) {}
    dock(top0, true);
    // 막대 — 손잡이(화면 왼쪽 끝 가운데, 상단 배치면 위 끝 가운데) 둘레에 포인터를 잠시 대면 나오고, 벗어나면 들어간다(Q 로 고정)
    const handle = document.createElement('div'); handle.className = 'ptool-handle'; document.body.appendChild(handle);
    // 여는 구역(2026-11-30 사용자 지시 — 근처만 스쳐도 열려 불편) — 끝 전체가 아니라 손잡이(.ptool-handle) 둘레만, 거기 0.2초 머물러야 연다
    let hideTm = 0, openTm = 0;
    addEventListener('mousemove', e => {
      document.body.classList.add('ptool-moved');
      const r = handle.getBoundingClientRect(), top = document.body.classList.contains('ptool-top');
      const edge = top ? e.clientY < 8 && e.clientX > r.left - 30 && e.clientX < r.right + 30
                       : e.clientX < 8 && e.clientY > r.top - 30 && e.clientY < r.bottom + 30;
      if (edge && !drag && !bar.classList.contains('show')) { if (!openTm) openTm = setTimeout(() => { openTm = 0; clearTimeout(hideTm); bar.classList.add('show'); }, 200); }
      else if (!edge) { clearTimeout(openTm); openTm = 0; }
    }, { passive: true });
    bar.addEventListener('mouseenter', () => clearTimeout(hideTm));
    bar.addEventListener('mouseleave', () => { if (!bar.classList.contains('pin')) hideTm = setTimeout(() => bar.classList.remove('show'), Math.max(700, holdUntil - Date.now())); });

    toastEl = document.createElement('div'); toastEl.className = 'ptool-toast'; document.body.appendChild(toastEl);
    helpEl = document.createElement('div'); helpEl.className = 'ptool-help';
    helpEl.innerHTML = `<div class="ptool-help-box"><h3>발표 도구 단축키</h3><table>${HELP.map(([k, v]) => `<tr><th>${k.split(' · ').map(x => `<kbd>${x}</kbd>`).join(' ')}</th><td>${v}</td></tr>`).join('')}</table>
      <p>화면 왼쪽 끝 가운데 파란 손잡이에 포인터를 잠시 대면 도구 막대 표시 · 판서는 장별 보관, 새로 고침 시 삭제</p></div>`;
    helpEl.addEventListener('click', () => toggleHelp(false));
    document.body.appendChild(helpEl);
    blankEl = document.createElement('div'); blankEl.className = 'ptool-blank'; blankEl.dataset.m = '';
    blankEl.addEventListener('click', () => blank(''));
    document.body.appendChild(blankEl);

    document.addEventListener('deck:slidechange', e => {
      commitText(); drag = null; clearSpot(); zoomOut(false); showPage(); hideFx(); AUTO.clear();
      if (!run && acc === 0 && e.detail && e.detail.index > 0) tRun(true);   // 표지를 넘기는 순간 경과 시간 시작
    });
    auto = svg('g', { class: 'ptool-auto' }); ink.appendChild(auto);
    built = true; setTool('none', true);
    window.presentTools = { setTool, undo, clear: clearPage, zoomOut, state: () => ({ tool: S.tool, zoomed: !!Z, pages: pages.size }), auto: AUTO };
  }
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
})();
