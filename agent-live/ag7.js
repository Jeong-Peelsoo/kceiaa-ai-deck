/* 웨비나 판 1장 AI 자동화 — 'AI 에이전트 작업 실황 v7 · v8' 장(section.slide.ag7) 구동 (2026-12-01, 2026-12-07 v8 지역개황도면 넘김 더함)
   장 마크업은 scripts/build_agent_live.py 가 Shadow DOM 으로 넣는다. 이 파일은 v7 의 assets/deck.js · live.js · vplayer.js 를
   웨비나 판 엔진(window.DECK · window.conceptSteppers)에 맞춰 옮긴 것이다 — 연출 규칙은 v7 그대로다.
   · 장에 들어오면 타이핑 → 단계 → 결과 연출(data-seq), 숫자 세기(.count), 녹화 영상 자동 재생 + 로그 동기화, 전후 비교 가림막
   · 전체 화면 영상 장(.vfull) — 장면 끝에서 멈춤, 다음 키(→ · PageDown · Space · ▶ 단추) = 다음 장면, 마지막 장면 뒤에 다음 장.
     이전 키 = 이 장면 처음 → 이전 장면 → 이전 장. 웨비나 판 단계 넘김 장치(conceptSteppers)로 건다
   · 이 장들에서만 — K 재생 · 멈춤, J / L 5초 뒤로 · 앞으로, R 다시 재생, P 영상 멈춤(Ctrl · Alt 와 함께면 무시) */
(function(){
  const PRINT = /print=1/.test(location.search);
  const ALL = [...document.querySelectorAll('section.slide')];
  const items = [...document.querySelectorAll('section.slide.ag7')].map(h => {
    if (!h.shadowRoot) {   // 선언형 Shadow DOM 을 모르는 브라우저 — 템플릿을 손으로 붙인다
      const t = h.querySelector('template[shadowrootmode]');
      if (t) { h.attachShadow({ mode: 'open' }).appendChild(t.content); t.remove(); }
    }
    const root = h.shadowRoot, s = root && root.querySelector('.slide');
    return s ? { h, root, s, k: ALL.indexOf(h) } : null;
  }).filter(Boolean);
  if (!items.length) return;
  const $$ = sel => items.flatMap(it => [...it.root.querySelectorAll(sel)].map(el => ({ el, it })));
  const curItem = () => items.find(it => it.h.classList.contains('on'));

  /* 쪽 번호 — v7 발(.foot .r)에 웨비나 판 번호 */
  const tot = (document.getElementById('tot') || {}).textContent || ALL.length;
  items.forEach(it => { const r = it.s.querySelector('.foot .r'); if (r) r.textContent = `${window.DECK ? window.DECK.pno(it.k) : it.k + 1} / ${tot}`; });

  /* ── deck.js — 장 진입 연출 ── */
  let token = 0;
  const sleep = (ms, t) => new Promise(res => setTimeout(() => res(t === token), PRINT ? 0 : ms));
  function fmtN(v, el){
    const d = +(el.dataset.dec || 0); let s = v.toFixed(d);
    if (!el.dataset.raw) { const p = s.split('.'); p[0] = p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ','); s = p.join('.'); }
    return s;
  }
  function reset(s){
    s.querySelectorAll('.bub.u[data-text]').forEach(b => { b.classList.remove('done'); b.querySelector('.tx').textContent = ''; });
    s.querySelectorAll('.steps li').forEach(li => li.className = '');
    s.querySelectorAll('.term .ln').forEach(l => l.classList.remove('on'));
    s.querySelectorAll('.reveal').forEach(r => r.classList.remove('on'));
    s.querySelectorAll('.count').forEach(c => c.textContent = fmtN(0, c));
  }
  function counters(s, t){
    s.querySelectorAll('.count').forEach(c => {
      const to = +c.dataset.to, dur = PRINT ? 0 : +(c.dataset.dur || 1600), t0 = performance.now() + (+(c.dataset.delay || 0));
      if (!dur) { c.textContent = fmtN(to, c); return; }
      const step = now => { if (t !== token) return; const p = Math.max(0, Math.min(1, (now - t0) / dur)); const e = 1 - Math.pow(1 - p, 3);
        c.textContent = fmtN(to * e, c); if (p < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  }
  async function typeBub(b, t){
    const tx = b.querySelector('.tx'), full = b.dataset.text, sp = +(b.dataset.speed || 22);
    if (PRINT) { tx.textContent = full; b.classList.add('done'); return; }
    for (let i = 1; i <= full.length; i++) { if (t !== token) return; tx.textContent = full.slice(0, i); await sleep(sp, t); }
    b.classList.add('done');
  }
  async function play(s){
    const t = ++token; reset(s); counters(s, t);
    s.querySelectorAll('.reveal[data-free]').forEach((r, i) => setTimeout(() => { if (t === token) r.classList.add('on'); }, PRINT ? 0 : (+(r.dataset.free) || i * 120)));
    for (const el of [...s.querySelectorAll('[data-seq]')]) {
      if (t !== token) return;
      const w = +(el.dataset.wait || 0); if (w) await sleep(w, t);
      if (el.matches('.bub.u[data-text]')) await typeBub(el, t);
      else if (el.matches('.steps')) { const dt = +(el.dataset.dt || 650);
        for (const li of [...el.children]) { if (t !== token) return; li.className = 'run'; await sleep(dt, t); li.className = 'ok'; } }
      else if (el.matches('.term')) { const dt = +(el.dataset.dt || 260);
        for (const l of el.querySelectorAll('.ln')) { if (t !== token) return; l.classList.add('on'); await sleep(+(l.dataset.d || dt), t); } }
      else { el.classList.add('on'); await sleep(+(el.dataset.dt || 220), t); }
    }
  }
  // 슬라이드쇼(.kb) — 보이는 장만 넘긴다
  $$('.kb').forEach(({ el: kb }) => {
    const imgs = [...kb.querySelectorAll('img')]; if (!imgs.length) return;
    imgs[0].classList.add('on'); if (imgs.length < 2) return;
    const pg = document.createElement('div'); pg.className = 'pager'; imgs.forEach(() => pg.appendChild(document.createElement('i'))); kb.appendChild(pg);
    let k = 0; const dots = [...pg.children]; dots[0].classList.add('on');
    const go = n => { imgs[k].classList.remove('on'); dots[k].classList.remove('on'); k = (n + imgs.length) % imgs.length; imgs[k].classList.add('on'); dots[k].classList.add('on'); };
    kb.addEventListener('click', () => go(k + 1));
    if (!PRINT) setInterval(() => { if (kb.closest('.slide.on')) go(k + 1); }, +(kb.dataset.ms || 3800));
  });
  // 지역개황도면 7종(.mapv + .mtabs, 2026-12-07 v8 사례 2) — v8 본문 끝 스크립트를 옮김. 장이 보일 때만 2.6초마다 넘기고, 장에 들어오면 첫 도면부터, 항목을 누르면 그 도면
  $$('.mapv').forEach(({ el: v }) => {
    const sl = v.closest('.slide'), im = [...v.querySelectorAll('img')], tb = [...sl.querySelectorAll('.mtabs li')];
    const bar = v.querySelector('.mbar i'), cap = v.querySelector('.mcap'), nm = tb.map(t => t.querySelector('b').textContent), D = 2600;
    let k = 0, t0 = performance.now(), was = false;
    const set = i => { k = i; im.forEach((m, j) => m.classList.toggle('on', j === i)); tb.forEach((m, j) => m.classList.toggle('on', j === i));
      cap.textContent = '(그림) ' + nm[i] + ' — 진천읍 일원'; t0 = performance.now(); };
    tb.forEach((t, i) => t.addEventListener('click', e => { e.stopPropagation(); set(i); }));
    const f = now => { const on = sl.classList.contains('on'); if (on && !was) set(0); was = on;
      if (on && !PRINT) { const p = (now - t0) / D; bar.style.width = Math.min(100, p * 100) + '%'; if (p >= 1) set((k + 1) % im.length); }
      requestAnimationFrame(f); };
    requestAnimationFrame(f);
  });

  /* ── live.js — 녹화 영상 자동 재생 · 로그 동기화 · 전후 비교 ── */
  const vids = $$('video[data-auto]');
  const fmtT = s => { s = Math.max(0, s); const m = Math.floor(s / 60), r = (s - m * 60); return (m ? m + '분 ' : '') + r.toFixed(1) + '초'; };
  function sync(v, root){
    const id = v.dataset.sync; if (!id) return;
    const term = root.getElementById(id); if (!term) return;
    const t = v.currentTime * (+(v.dataset.rate || 1)); let last = null;
    term.querySelectorAll('.ln[data-t]').forEach(l => { const on = (+l.dataset.t) <= t + 0.05; l.classList.toggle('on', on); l.classList.remove('cur'); if (on) last = l; });
    if (last) { last.classList.add('cur'); const box = term.querySelector('.scroll') || term;
      const top = last.offsetTop - box.clientHeight + 60; if (top > box.scrollTop) box.scrollTop = top; }
    const bar = root.querySelector(`.vbar[data-for="${v.id}"] i`); if (bar && v.duration) bar.style.width = (100 * v.currentTime / v.duration) + '%';
    const clk = root.querySelector(`.vclock[data-for="${v.id}"]`); if (clk) clk.textContent = fmtT(t);
  }
  vids.forEach(({ el: v, it }) => {
    v.muted = true; v.playsInline = true;
    v.addEventListener('timeupdate', () => sync(v, it.root));
    v.addEventListener('seeked', () => sync(v, it.root));
    v.addEventListener('ended', () => { if (v.dataset.loop === '1') setTimeout(() => { if (v.closest('.slide.on')) { v.currentTime = 0; v.play().catch(() => {}); } }, 2500); });
    v.addEventListener('click', () => { v.paused ? v.play().catch(() => {}) : v.pause(); });
    if (PRINT) v.addEventListener('loadedmetadata', () => { v.currentTime = Math.max(0, v.duration - 0.1); });
  });
  function liveShow(){
    vids.forEach(({ el: v }) => {
      const vis = !!v.closest('.slide.on');
      if (vis && !PRINT) { if (v.dataset.started !== '1') { v.dataset.started = '1'; v.currentTime = 0; const d = +(v.dataset.delay || 600);
        setTimeout(() => { if (v.closest('.slide.on')) v.play().catch(() => {}); }, d); } }
      else if (!vis) { v.pause(); v.dataset.started = '0'; }
    });
    if (PRINT) $$('.term .ln[data-t]:not(.on)').forEach(({ el }) => el.classList.add('on'));
  }
  $$('.ba').forEach(({ el: ba }) => {
    const top = ba.querySelector('.top'), h = ba.querySelector('.handle');
    const set = p => { top.style.clipPath = `inset(0 ${100 - p}% 0 0)`; h.style.left = p + '%'; };
    let auto = true; const t0 = performance.now();
    ba.addEventListener('mousemove', e => { auto = false; const r = ba.getBoundingClientRect(); set(Math.max(0, Math.min(100, 100 * (e.clientX - r.left) / r.width))); });
    ba.addEventListener('mouseleave', () => { auto = true; });
    const loop = now => { if (auto && ba.closest('.slide.on')) set(50 + 45 * Math.sin((now - t0) / 1400)); requestAnimationFrame(loop); };
    if (PRINT) set(50); else requestAnimationFrame(loop);
  });

  /* ── vplayer.js — 전체 화면 영상 장(장면 단위 재생) ── */
  const players = [];
  const fmt = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
  const circ = '①②③④⑤⑥⑦⑧⑨⑩⑪⑫';
  items.filter(it => it.s.classList.contains('vfull')).forEach(it => {
    const sl = it.s, v = sl.querySelector('video'), rate = +(v.dataset.rate || 1);
    const ch = JSON.parse(sl.dataset.ch).map(([t, l]) => ({ t: t / rate, l }));   // 실제 초 → 영상 초
    const cap = sl.querySelector('.vcap'), hint = sl.querySelector('.vhint'), ctl = sl.querySelector('.vctl');
    const tl = sl.querySelector('.tl'), fill = tl.querySelector('.fill'), tm = sl.querySelector('.tm');
    const pp = sl.querySelector('.pp'), chs = sl.querySelector('.chs'), stopBox = sl.querySelector('.stop input');
    const P = { it, sl, v, ch, cur: 0, stopAt: null, waiting: false, stopBox };
    players.push(P);
    /* 장면별 나레이션(2026-12-01, agent-live/narr/narr.js) — 장면이 바뀌면 그 장면 토막을 읽고, 영상 장면과 낭독이 모두 끝나면 다음 장면으로 저절로 넘어간다 */
    const NR = window.AG7_NARR && window.AG7_NARR[v.id];
    if (NR) {
      P.narr = NR; P.nk = -1; P.audioDone = true;
      P.au = new Audio(); P.au.preload = 'auto';
      const vol = () => (window.deckNarr ? window.deckNarr.get() : 1);
      if (window.deckNarr && window.deckNarr.on) window.deckNarr.on(x => { P.au.volume = x; });
      P.au.addEventListener('ended', () => { P.audioDone = true; P.ui(); autoNext(P); });
      P.say = k => {
        P.nk = k; const c = NR.find(x => x.i === k);
        P.au.pause(); if (!c) { P.audioDone = true; return; }
        P.audioDone = false; P.au.src = c.src; P.au.volume = vol();
        try { P.au.currentTime = 0; } catch (e) {}
        P.au.play().catch(() => { P.audioDone = true; });
      };
    }
    ch.forEach((c, i) => {
      const b = document.createElement('button'); b.innerHTML = `<em>${circ[i] || i + 1}</em>${c.l}`;
      b.addEventListener('click', e => { e.stopPropagation(); playChapter(P, i); }); chs.appendChild(b);
      const mk = document.createElement('i'); mk.className = 'mk'; mk.dataset.i = i; tl.appendChild(mk);
    });
    const placeMarks = () => { if (!v.duration) return; tl.querySelectorAll('.mk').forEach(m => m.style.left = (100 * ch[+m.dataset.i].t / v.duration) + '%'); };
    v.addEventListener('loadedmetadata', () => { placeMarks(); if (PRINT) v.currentTime = Math.min(v.duration - 0.2, +(sl.dataset.printT || v.duration * 0.8)); });
    if (v.readyState >= 1) placeMarks();
    const idxAt = t => { let k = 0; ch.forEach((c, i) => { if (c.t <= t + 0.005) k = i; }); return k; };
    P.idxAt = idxAt;
    P.ui = () => {
      const t = v.currentTime, d = v.duration || 1, k = idxAt(t);
      P.cur = k; fill.style.width = (100 * t / d) + '%';
      if (P.narr && P.live && k !== P.nk && !v.paused) P.say(k);   // 장면이 바뀌었다(장면 단추 · 재생바 · 멈춤 끔 포함) — 그 장면 토막
      tm.textContent = `${fmt(t * rate)} / ${fmt(d * rate)}`;
      cap.innerHTML = `<b>${circ[k] || k + 1}</b>${ch[k].l}`;
      [...chs.children].forEach((b, i) => { b.classList.toggle('on', i === k); b.classList.toggle('done', i < k); });
      pp.textContent = v.paused ? '▶' : '❚❚';
      sl.classList.toggle('paused', v.paused);
      const last = (k === ch.length - 1) && (v.ended || t >= d - 0.15);
      hint.textContent = last ? '다음 장 →' : '▶ 다음 장면 — 클릭 또는 →';
      hint.classList.toggle('on', (P.waiting && (!P.narr || P.audioDone)) || (last && (!P.narr || P.audioDone)));   // 낭독 중에는 '다음 장면' 표시를 걷는다
    };
    const tick = () => {   // 장면 끝에서 정확히 멈추기 — 재생 중에만 매 프레임 확인
      if (!v.paused) {
        if (stopBox.checked && P.stopAt != null && v.currentTime >= P.stopAt - 0.05) { v.pause(); v.currentTime = Math.max(0, P.stopAt - 0.08); P.waiting = true; autoNext(P); }
        P.ui();
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    ['timeupdate', 'seeked', 'pause', 'play', 'ended'].forEach(e => v.addEventListener(e, P.ui));
    v.addEventListener('ended', () => { P.waiting = false; P.ui(); });
    v.addEventListener('click', () => { if (!next(P)) window.DECK && window.DECK.go(it.k + 1); });
    pp.addEventListener('click', e => { e.stopPropagation(); toggle(P); });
    stopBox.addEventListener('change', () => { if (!stopBox.checked) P.stopAt = null; else P.stopAt = ch[P.cur + 1] ? ch[P.cur + 1].t : null; });
    ctl.addEventListener('click', e => e.stopPropagation());
    let drag = false;
    const IDLE_MS = 800;
    P.wake = () => {
      sl.classList.add('awake');
      clearTimeout(P.idleT);
      P.idleT = setTimeout(() => { if (!drag) sl.classList.remove('awake'); }, IDLE_MS);
    };
    P.sleep = () => { clearTimeout(P.idleT); sl.classList.remove('awake'); };
    const seek = e => { const r = tl.getBoundingClientRect(); const p = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
      v.currentTime = p * (v.duration || 0); const k = idxAt(v.currentTime); P.stopAt = stopBox.checked && ch[k + 1] ? ch[k + 1].t : null; P.waiting = false; P.ui(); };
    tl.addEventListener('pointerdown', e => { drag = true; tl.setPointerCapture(e.pointerId); P.wake(); seek(e); });
    tl.addEventListener('pointermove', e => { if (drag) { P.wake(); seek(e); } });
    tl.addEventListener('pointerup', () => { drag = false; P.wake(); });
    ['mousemove', 'pointerdown', 'wheel'].forEach(ev => sl.addEventListener(ev, P.wake, { passive: true }));
    sl.addEventListener('mouseleave', () => { if (!drag) P.sleep(); });
  });
  function playChapter(P, i){
    const { v, ch } = P; i = Math.max(0, Math.min(ch.length - 1, i));
    v.currentTime = ch[i].t + 0.01; P.cur = i; P.waiting = false;
    P.stopAt = P.stopBox.checked && ch[i + 1] ? ch[i + 1].t : null;
    clearTimeout(P.autoT); if (P.narr) P.say(i);
    v.play().catch(() => {}); P.ui();
  }
  /* 나레이션 영상 — 장면이 멈춤 자리에 닿았고 낭독도 끝났으면 0.7초 뒤 다음 장면(마지막 장면이면 멈춰 '다음 장' 표시) */
  function autoNext(P){
    if (!P.narr || !P.audioDone || !P.waiting || !P.it.h.classList.contains('on')) return;
    if (P.cur >= P.ch.length - 1) return;
    const k = P.cur; clearTimeout(P.autoT);
    P.autoT = setTimeout(() => { if (P.waiting && P.cur === k && P.audioDone && P.it.h.classList.contains('on')) playChapter(P, k + 1); }, 700);
  }
  function toggle(P){ const v = P.v;
    if (v.paused) { if (P.waiting && (!P.narr || P.audioDone)) return next(P); v.play().catch(() => {}); if (P.au && !P.audioDone) P.au.play().catch(() => {}); }
    else { v.pause(); if (P.au) P.au.pause(); } }
  function next(P){
    const { v, ch } = P;
    if (P.cur < ch.length - 1) { playChapter(P, P.cur + 1); return true; }
    if (!(v.ended || v.currentTime >= (v.duration || 0) - 0.15)) { if (v.paused) v.play().catch(() => {}); else v.currentTime = Math.max(0, (v.duration || 0) - 0.1); return true; }
    return false;
  }
  function prev(P){
    const { v, ch } = P;
    if (v.currentTime - ch[P.cur].t > 1.2) { playChapter(P, P.cur); return true; }
    if (P.cur > 0) { playChapter(P, P.cur - 1); return true; }
    return false;
  }
  window.__ag7 = { state: () => players.map(P => ({ id: P.v.id, k: P.it.k, cur: P.cur, narr: !!P.narr, speaking: !!(P.au && !P.au.paused), audioDone: P.audioDone })) };   // 점검용(scripts/check_agent_live.mjs)
  /* 웨비나 판 단계 넘김 장치 — 다음 · 이전 키와 ◀ ▶ 단추가 먼저 장면을 넘긴다(넘길 장면이 없으면 false → 장을 넘긴다) */
  window.conceptSteppers = window.conceptSteppers || {};
  players.forEach(P => { window.conceptSteppers[P.it.k] = { step: d => P.it.h.classList.contains('on') && (d > 0 ? next(P) : prev(P)), enter(){} }; });
  /* 설명 장의 단계 → 영상 장의 그 장면으로(v7 마크업의 onclick="vpJump('vp_…', n)") */
  window.vpJump = (id, i) => {
    const P = players.find(p => p.v.id === id); if (!P) return;
    if (P.it.h.classList.contains('on')) { playChapter(P, i); return; }
    P.jumpTo = i; window.DECK && window.DECK.go(P.it.k);
  };
  function vpShow(){
    document.body.classList.toggle('ag7-video', players.some(P => P.it.h.classList.contains('on')));
    players.forEach(P => {
      const vis = P.it.h.classList.contains('on');
      if (vis && !P.live) { P.live = true; P.sleep(); if (PRINT) return;
        const i = P.jumpTo || 0; P.jumpTo = null;
        setTimeout(() => { if (P.it.h.classList.contains('on')) playChapter(P, i); }, 500); }
      else if (!vis && P.live) { P.live = false; P.sleep(); P.v.pause(); P.waiting = false; clearTimeout(P.autoT); if (P.au) { P.au.pause(); P.audioDone = true; P.nk = -1; } }
    });
  }

  /* ── 장 전환 — 웨비나 판 장(host)의 on 을 v7 장에 옮기고 연출을 건다 ── */
  function onShow(){
    items.forEach(it => {
      const vis = it.h.classList.contains('on'), was = it.s.classList.contains('on');
      if (vis !== was) { it.s.classList.toggle('on', vis); if (vis) play(it.s); }
    });
    liveShow(); vpShow();
  }
  const mo = new MutationObserver(onShow);
  items.forEach(it => mo.observe(it.h, { attributes: true, attributeFilter: ['class'] }));
  onShow();

  /* ── 이 장들에서만 쓰는 글쇠 ── */
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.altKey || e.metaKey) return;
    const tg = e.target; if (tg && (tg.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName))) return;
    const it = curItem(); if (!it) return;
    const k = e.key.toLowerCase(), P = players.find(p => p.it === it);
    if (P) {
      P.wake();
      if (k === 'k') { toggle(P); e.preventDefault(); }
      else if (k === 'j') { P.v.currentTime = Math.max(0, P.v.currentTime - 5); P.waiting = false; e.preventDefault(); }
      else if (k === 'l') { P.v.currentTime = Math.min(P.v.duration || 0, P.v.currentTime + 5); P.waiting = false; e.preventDefault(); }
      else if (k === 'r') { playChapter(P, 0); e.preventDefault(); }
      return;
    }
    if (k === 'r') { play(it.s); it.root.querySelectorAll('video[data-auto]').forEach(v => { v.currentTime = 0; v.play().catch(() => {}); }); e.preventDefault(); }
    else if (k === 'p') { it.root.querySelectorAll('video[data-auto]').forEach(v => v.paused ? v.play().catch(() => {}) : v.pause()); e.preventDefault(); }
  });
})();
