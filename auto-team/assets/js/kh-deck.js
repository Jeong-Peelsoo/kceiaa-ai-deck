/* ==========================================================================
   KH Deck — 의존성 없는 발표 엔진 (file:// 로 더블클릭해도 동작)
   ──────────────────────────────────────────────────────────────────────────
   조작   → Space PageDown : 다음(단계 → 슬라이드)   ← PageUp : 이전   ※ 클릭으로는 넘기지 않는다(발표덱 수정) · 마우스 옆 단추 앞으로 = 다음, 뒤로 = 이전(2026-11-28)
          Home/End : 처음/끝   숫자+Enter : 해당 쪽     F : 전체화면
          ※ Enter 로는 넘기지 않는다. 영상 장에서는 Enter 만 영상을 화면 가득 열어 재생하고(다음 키는 그대로 넘긴다), Esc 로 닫는다(발표덱 수정 2026-11-09)
          O : 전체 보기        P : 발표자 화면(메모·타이머·다음 장)
          B / . : 화면 가리기  H : 도움말 표시줄
   URL    #/5 → 5쪽으로 바로    ?print → 인쇄용(모든 단계 펼침)
   ========================================================================== */
(function () {
  "use strict";
  const W = 1920, H = 1080;
  const qs = (s, el = document) => el.querySelector(s);
  const qsa = (s, el = document) => Array.from(el.querySelectorAll(s));
  const params = new URLSearchParams(location.search);
  const IS_PRESENTER = params.has("presenter");
  const IS_PRINT = params.has("print");
  const BRAND = "KH-AI · BIM Conference 2026";

  /* ---------- 1. 레이아웃 크롬 생성 ---------- */
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }

  function buildChrome(slide, idx, total) {
    const d = slide.dataset, layout = d.layout || "content";
    const page = el("div", "chrome-page", String(idx + 1));
    if (layout === "content") {
      if (d.chapter) slide.prepend(el("div", "chrome-num", d.chapter));
      if (d.title) slide.prepend(el("div", "chrome-title", d.title));
      slide.prepend(el("div", "chrome-brand", d.brand || BRAND));
      slide.prepend(el("div", "chrome-rule"));
      if (d.subtitle) slide.appendChild(el("div", "chrome-sub", d.subtitle)); else slide.classList.add("no-sub");
      if (d.message) {
        const badge = el("img", "chrome-msg-badge"); badge.src = assetBase + "img/check-badge.png"; badge.alt = "";
        const msg = el("div", "chrome-msg", d.message);
        if (d.messageAnim !== "none") { msg.dataset.anim = "wipe"; msg.style.setProperty("--d", "250ms"); badge.dataset.anim = "pop"; badge.style.setProperty("--d", "650ms"); }
        slide.appendChild(msg); slide.appendChild(badge);
      }
    } else if (layout === "cover" || layout === "closing") {
      if (layout === "cover") {
        const logo = el("img", "cover-logo"); logo.src = assetBase + "img/kunhwa-logo.png"; logo.alt = "kunhwa";
        slide.appendChild(logo);
      }
    } else if (layout === "index") {
      if (!qs(".index-corner", slide)) { const c = el("img", "index-corner"); c.src = assetBase + "img/index-corner.jpg"; c.alt = ""; slide.prepend(c); }
      if (!qs(".index-eyebrow", slide)) slide.appendChild(el("div", "index-eyebrow", d.brand || BRAND));
      if (!qs(".index-title", slide)) slide.appendChild(el("div", "index-title", d.title || "INDEX"));
      slide.appendChild(el("div", "index-rule"));
      const toc = qs(".toc", slide);
      if (toc) toc.style.setProperty("--rows", Math.max(4, Math.ceil(toc.children.length / 2)));
    }
    slide.appendChild(page);
  }

  /* ---------- 2. 아이콘 / 원그래프 / 막대 / 순차등장 ---------- */
  function renderIcons(root) {
    const lib = window.KH_ICONS || {};
    qsa("[data-icon]", root).forEach(i => {
      const svg = lib[i.dataset.icon];
      if (!svg) { console.warn("[kh-deck] 없는 아이콘:", i.dataset.icon, "→ tools/build_icons.py 로 추가"); return; }
      i.classList.add("ico");
      i.innerHTML = `<svg viewBox="0 0 256 256" aria-hidden="true">${svg}</svg>`;
    });
  }

  const PALETTE = { navy: "#222E6B", teal: "#3FA0A3", sky: "#76A9ED", gray: "#727482", slate: "#313F5D", deep: "#678BC6" };
  function renderPies(root) {
    qsa(".kh-pie", root).forEach(box => {
      if (box.dataset.built) return; box.dataset.built = 1;
      const vals = box.dataset.values.split(",").map(Number);
      const cols = (box.dataset.colors || "navy,teal,sky,gray").split(",").map(c => PALETTE[c.trim()] || c.trim());
      const hide = (box.dataset.hideLabels || "").split(",").map(Number);
      const sum = vals.reduce((a, b) => a + b, 0), R = 50, r = 25, C = 2 * Math.PI * r;
      let acc = 0, circles = "", labels = "";
      vals.forEach((v, k) => {
        const frac = v / sum, start = acc / sum; acc += v;
        circles += `<circle r="${r}" cx="50" cy="50" fill="none" stroke="${cols[k % cols.length]}" stroke-width="${R}"
          stroke-dasharray="0 ${C}" data-len="${frac * C}" transform="rotate(${start * 360 - 90} 50 50)"
          style="transition: stroke-dasharray 900ms cubic-bezier(.2,.7,.2,1) ${k * 160}ms"/>`;
        const mid = (start + frac / 2) * 2 * Math.PI - Math.PI / 2, lr = Number(box.dataset.labelRadius || 0.6) * R;
        if (!hide.includes(k + 1))
          labels += `<span class="pie-label" data-anim="fade" style="--d:${600 + k * 160}ms;left:${50 + lr * Math.cos(mid)}%;top:${50 + lr * Math.sin(mid)}%">${v}${box.dataset.suffix ?? "%"}</span>`;
      });
      box.innerHTML = `<svg viewBox="0 0 100 100">${circles}</svg>${labels}`;
    });
  }
  function playPies(root, on) {
    qsa(".kh-pie circle", root).forEach(c => {
      const C = 2 * Math.PI * 25;
      c.setAttribute("stroke-dasharray", on ? `${c.dataset.len} ${C}` : `0 ${C}`);
    });
  }
  function playBars(root, on) {
    qsa(".bar", root).forEach(b => {
      const max = Number(b.closest(".bars")?.dataset.max || 100);
      const f = qs(".fill", b); if (f) f.style.width = on ? (Number(b.dataset.value) / max * 100) + "%" : "0";
    });
  }
  function countUp(elm) {
    const to = Number(elm.dataset.count), dec = Number(elm.dataset.decimals || 0), dur = Number(elm.dataset.duration || 1200);
    const t0 = performance.now(), from = Number(elm.dataset.from || 0);
    const fmt = v => v.toLocaleString("ko-KR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    cancelAnimationFrame(elm._raf);
    const tick = t => { const p = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      elm.textContent = fmt(from + (to - from) * e); if (p < 1) elm._raf = requestAnimationFrame(tick); };
    elm._raf = requestAnimationFrame(tick);
  }
  function showFinalCounts(root) {
    qsa("[data-count]", root).forEach(c => { const d = Number(c.dataset.decimals || 0);
      c.textContent = Number(c.dataset.count).toLocaleString("ko-KR", { minimumFractionDigits: d, maximumFractionDigits: d }); });
  }
  function prepStagger(root) {
    qsa("[data-stagger]", root).forEach(box => {
      const gap = Number(box.dataset.stagger || 90), base = Number(box.dataset.staggerStart || 0), anim = box.dataset.staggerAnim || "fade-up";
      Array.from(box.children).forEach((c, k) => { if (!c.dataset.anim) c.dataset.anim = anim; c.style.setProperty("--d", (base + k * gap) + "ms"); });
    });
    qsa(".step", root).forEach(s => { if (!s.dataset.anim) s.dataset.anim = "fade-up"; });
  }

  /* ---------- 3. 상태 / 이동 ---------- */
  let slides = [], cur = 0, deck, assetBase = "assets/";
  const steps = s => qsa(".step", s).sort((a, b) => (Number(a.dataset.step || 0) - Number(b.dataset.step || 0)));
  const shownSteps = s => qsa(".step.is-in", s).length;

  function inStepOrStatic(e) { return !e.closest(".step") || e.closest(".step").classList.contains("is-in"); }
  function activateEffects(s, on) {
    qsa("[data-anim]", s).forEach(e => { if (!e.classList.contains("step")) e.classList.toggle("is-in", on); });
    if (on) {
      requestAnimationFrame(() => {
        playPies(s, true); playBars(s, true);
        qsa("[data-count]", s).forEach(c => { if (inStepOrStatic(c)) countUp(c); });
      });
    } else { playPies(s, false); playBars(s, false); }
  }
  function setStep(s, n) {
    steps(s).forEach((st, k) => {
      const on = k < n; const was = st.classList.contains("is-in");
      st.classList.toggle("is-in", on); st.classList.toggle("is-last", k === n - 1);
      if (on && !was) { qsa("[data-count]", st).forEach(countUp); playPies(st, true); playBars(st, true); }
      if (!on) { playPies(st, false); playBars(st, false); }
    });
    s.dataset.stepNow = n;
  }
  function syncToc() {          // 목차 슬라이드를 복사해 data-toc="N" 을 주면 장 간지로 쓴다 (N번 강조, 나머지 흐리게)
    const marker = slides[cur]?.dataset.toc;
    qsa(".toc", slides[cur]).forEach(toc => qsa("li", toc).forEach((li, k) => {
      li.classList.toggle("is-current", marker != null && Number(marker) === k + 1);
      li.classList.toggle("is-dim", marker != null && Number(marker) !== k + 1);
    }));
  }

  function go(n, stepMode = "start", silent = false) {
    n = Math.max(0, Math.min(slides.length - 1, n));
    const prev = slides[cur], next = slides[n];
    if (prev && prev !== next) { prev.classList.remove("is-active"); activateEffects(prev, false); if (prev.dataset.film) { filmUnload(); prev._filmSeen = false; } }
    clearTimeout(filmPreT);
    // 영상 장에 들어서면 들어오는 전환 · 차례로 뜨는 대표 화면이 끝난 뒤(FILM_IN_MS) 받는다(2026-12-03 — 21쪽은 들어서자마자 재생본이 화면 갱신을 약 2초 붙잡았다). 그 전에 영상을 열면 filmOpen 이 곧바로 받는다
    if (next.dataset.film) { const f = filmEl(); if (f && f.dataset.src && f.dataset.src !== next.dataset.film) filmUnload(); filmPreT = setTimeout(() => { if (slides[cur] === next) filmLoad(next); }, FILM_IN_MS); }
    // data-film-preload 영상 장(6쪽 서론 영상)은 바로 앞 장(5쪽 도입 멘트)에서 미리 받는다(2026-11-25) — 재생본이 3D 장면을 예열하는 데 몇 초가 걸려, 6쪽에서 곧바로 다음 키를 눌러도 기다리지 않게.
    // 들어서자마자 받으면 예열이 이 창의 화면 갱신을 2초씩 붙잡아 앞 장의 들어오는 전환(4쪽 → 5쪽 세로 띠)이 중간에 멈춘다 — 전환 · 글이 끝난 FILM_PRE_MS 뒤에 받는다
    // 값은 몇 장 앞에서 받을지다(빈 값 = 1). 6쪽 영상은 3 — 멈춰 있는 3쪽 목차에서 받아 4 · 5쪽의 움직이는 그림과 겹치지 않게 한다(2026-12-03 사용자 지적 '5쪽 지구가 끊긴다'). 이미 받은 것은 비우지 않고 둔다
    else { const nx = slides.slice(n + 1, n + 9).find((s, k) => s.dataset.film && s.dataset.filmPreload != null && k < (Number(s.dataset.filmPreload) || 1)), far = nx && slides.indexOf(nx) - n > 1 && n === slides.indexOf(nx) - Number(nx.dataset.filmPreload);
      if (nx) { const f = filmEl(); if (filmOn || (f && f.dataset.src && f.dataset.src !== nx.dataset.film)) filmUnload(); filmPreT = setTimeout(() => { if (slides[cur] === next) filmLoad(nx); }, far ? 700 : FILM_PRE_MS); }
      else filmUnload(); }   // 미리 받은 채 다른 장으로 건너뛰면 비운다
    cur = n; next.classList.add("is-active");
    setStep(next, stepMode === "end" ? steps(next).length : 0);
    activateEffects(next, false);
    void next.offsetWidth;                       // 애니메이션 재시작
    activateEffects(next, true);
    if (location.hash !== "#/" + (n + 1)) history.replaceState(null, "", "#/" + (n + 1));
    const pg = qs(".progress"); if (pg) pg.style.width = ((n + 1) / slides.length * 100) + "%";
    syncToc();
    if (!silent) broadcast();
  }
  /* 영상 장(data-film="영상 경로") — 발표덱 수정(2026-11-09 사용자 지시). ppt-kseia-20261118 덱의 영상 장 방식이다.
     장에는 소개 · 썸네일만 두고, Enter · 재생 단추로 화면 가득한 영상 층(#film)을 열어 바로 재생한다.
     열려 있는 동안  Enter · Space = 재생 / 정지   Esc = 닫고 장으로 돌아온다
     → ↓ PageDown = 소리 · 화면을 물리고 그 장으로 돌아온다(filmExit, 2026-11-11 — 종전엔 다음 장)   다른 키는 무시한다.
     영상은 그 장에 들어서면 미리 받고, 장을 떠나면 비운다(숨은 WebGL 이 덱 전환을 버벅이게 하지 않게).
     재생본과는 postMessage({ khv }) 로 주고받는다 — 발표자 화면 동기화의 { kh } 와 섞이지 않게 필드를 따로 둔다.
     영상 층에 포커스가 있으면 키가 재생본으로 가므로, 재생본은 Enter · Space · F 만 직접 받고 나머지(Esc 등)를 덱으로 넘긴다. */
  let filmOn = false, filmPreT = 0; const FILM_PRE_MS = 3200, FILM_IN_MS = 1400;
  const filmEl = () => qs("#film");
  // khv = 서론 영상(5쪽) 규약 · film = 도입 영상(8쪽, EIA 덱에서 옮긴 globe-intro-film.html) 규약 — 서로 모르는 필드는 무시한다(2026-11-10). 도입 영상은 play(시작) · stop(멈추고 처음으로)만 안다
  function filmPost(cmd) { const f = filmEl(); try { f && f.contentWindow && f.contentWindow.postMessage({ khv: cmd, film: cmd === "pause" ? "stop" : "play" }, "*"); } catch (e) {} }
  function filmLoad(s) { const f = filmEl(); if (f && f.dataset.src !== s.dataset.film) { f.dataset.src = s.dataset.film; f.src = s.dataset.film; if (!filmOn) { f.tabIndex = -1; f.inert = true; } } }
  function filmUnload() { const f = filmEl(); if (filmOn) filmClose(); if (f && f.dataset.src) { f.dataset.src = ""; f.src = "about:blank"; f.inert = true; } }
  function filmOpen(s) {
    const f = filmEl(); if (!f || !s || !s.dataset.film) return;
    filmLoad(s); filmOn = true; s._filmSeen = true;
    f.inert = false; f.removeAttribute("tabindex");
    f.classList.add("on"); document.body.classList.add("film-on");
    filmPost("play"); f.onload = () => { if (filmOn) filmPost("play"); };   // 아직 읽는 중이면 다 읽은 뒤에 한 번 더
    try { f.contentWindow.focus(); } catch (e) { f.focus(); }
  }
  function filmClose() {
    const f = filmEl(); filmOn = false; filmPost("pause");
    if (f) { f.classList.remove("on"); f.tabIndex = -1; f.inert = true; } document.body.classList.remove("film-on"); window.focus();
  }
  /* 영상 층에서 다음 키(→ ↓ PageDown · 리모컨 '다음') — 2026-11-10 사용자 지시. 영상이 끝난 뒤 다음을 누르면
     배경음악이 FILM_FADE 동안 물러나고 화면도 검게 잦아든 뒤 영상 층이 닫혀 그 장(5 · 8 · 11쪽)으로 돌아온다(2026-11-11 사용자 지시 — 종전엔 다음 장으로 넘어갔다).
     재생본에는 { khv:"fadeout", film:"fadeout", ms } 를 보낸다 — 세 재생본(5 · 8 · 11쪽)이 소리를 스스로 줄인다. */
  const FILM_FADE = 1800;
  let filmExiting = false;
  function filmExit() {
    const f = filmEl(); if (!f || filmExiting) return;
    filmExiting = true;
    try { f.contentWindow.postMessage({ khv: "fadeout", film: "fadeout", ms: FILM_FADE }, "*"); } catch (e) {}
    f.style.setProperty("--film-fade", FILM_FADE + "ms"); f.classList.add("out");
    setTimeout(() => {
      filmExiting = false;
      if (filmOn) filmClose();                       // 그 장으로 돌아온다 — 다음 장으로 넘기지 않는다(2026-11-11 사용자 지시). 넘기기는 장에서 다음 키로
      setTimeout(() => f.classList.remove("out"), 500);   // 층이 걷힌(.35s) 뒤에 밝기를 되돌린다 — 일찍 되돌리면 옛 화면이 비친다
    }, FILM_FADE);
  }
  // 영상이 끝나면 재생본이 { khv:"ended" } 를 올린다 — 다음 키 없이 같은 방식으로 물러나 그 장으로 돌아온다(2026-11-10 · 11-11 사용자 지시)
  addEventListener("message", e => { const d = e.data || {}; const f = filmEl(); if (d.khv === "ended" && filmOn && f && e.source === f.contentWindow) filmExit(); });
  addEventListener("message", e => { const d = e.data || {}; if (d.khv === "key") onKey({ key: d.key, target: document.body, preventDefault() {} }); });
  function next() {
    const s = slides[cur], k = shownSteps(s);
    if (k < steps(s).length) { setStep(s, k + 1); broadcast(); } else if (cur < slides.length - 1) { if (!IS_PRESENTER && s._leave && s._leave()) return; go(cur + 1); }   // _leave — 장이 스스로 나가는 연출을 하고 끝에 go() 를 부른다(2쪽 kh-team-orbit.js, 2026-12-03)
  }
  function prev() {
    const s = slides[cur], k = shownSteps(s);
    if (k > 0) { setStep(s, k - 1); broadcast(); } else if (cur > 0) go(cur - 1, "end");
  }

  /* ---------- 4. 크기 맞춤 ---------- */
  function fit(d = deck, box = null) {
    const bw = box ? box.clientWidth : innerWidth, bh = box ? box.clientHeight : innerHeight;
    const k = Math.min(bw / W, bh / H);
    d.style.transform = `translate(${(bw - W * k) / 2 - (box ? 0 : bw / 2)}px, ${(bh - H * k) / 2 - (box ? 0 : bh / 2)}px) scale(${k})`;
  }

  /* ---------- 5. 발표자 화면 동기화 ---------- */
  let popup = null;
  function broadcast() {
    const msg = { kh: 1, cur, step: shownSteps(slides[cur]) };
    try { popup && !popup.closed && popup.postMessage(msg, "*"); } catch (e) {}
    try { window.opener && window.opener.postMessage(msg, "*"); } catch (e) {}
  }
  window.addEventListener("message", e => {
    const m = e.data; if (!m || !m.kh) return;
    if (m.cur !== cur) go(m.cur, "start", true);
    setStep(slides[cur], m.step);
    if (IS_PRESENTER) presenterUpdate();
  });
  function openPresenter() {
    const url = location.href.split("#")[0].replace(/[?&]presenter/, "") + (location.search ? "&" : "?") + "presenter#/" + (cur + 1);
    popup = window.open(url, "kh-presenter", "width=1400,height=860");
  }

  let pvNext, pvT0 = Date.now();
  function presenterInit() {
    document.body.classList.add("presenter");
    const pv = el("div", "pv");
    const curBox = el("div", "pv-cur"), nextWrap = el("div", ""), nextBox = el("div", "pv-next"), notes = el("div", "pv-notes"), bar = el("div", "pv-bar");
    nextWrap.innerHTML = `<div class="pv-label">다음</div>`; nextWrap.appendChild(nextBox);
    bar.innerHTML = `<span>경과 <b id="pv-time">00:00</b></span><span>현재 <b id="pv-page"></b></span><span id="pv-clock"></span>
      <span style="margin-left:auto;font-size:16px">→/← 이동 · R 타이머 초기화 · 이 창에서 넘겨도 본 화면이 따라옵니다</span>`;
    pv.append(curBox, nextWrap, notes, bar); document.body.appendChild(pv);
    curBox.appendChild(deck);
    pvNext = deck.cloneNode(true); pvNext.classList.add("pv-clone"); nextBox.appendChild(pvNext);
    qsa("[data-anim]", pvNext).forEach(e => e.classList.add("is-in"));
    playPies(pvNext, true); playBars(pvNext, true); showFinalCounts(pvNext);
    const refit = () => { fit(deck, curBox); fit(pvNext, nextBox); };
    addEventListener("resize", refit); setTimeout(refit, 50);
    setInterval(() => {
      const s = Math.floor((Date.now() - pvT0) / 1000);
      qs("#pv-time").textContent = String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
      qs("#pv-clock").textContent = new Date().toLocaleTimeString("ko-KR", { hour: "2-digit", minute: "2-digit" });
    }, 500);
    presenterUpdate();
  }
  function presenterUpdate() {
    if (!IS_PRESENTER) return;
    const s = slides[cur], ns = qsa(".slide", pvNext);
    ns.forEach((x, k) => x.classList.toggle("is-active", k === Math.min(cur + 1, ns.length - 1)));
    const n = qs(".notes", s);
    qs(".pv-notes").textContent = n ? n.textContent.trim().replace(/\n\s+/g, "\n") : "(메모 없음 — 슬라이드 안에 <aside class=\"notes\"> 로 적는다)";
    const st = steps(s).length;
    qs("#pv-page").textContent = `${cur + 1} / ${slides.length}` + (st ? `  (단계 ${shownSteps(s)}/${st})` : "");
  }

  /* ---------- 6. 입력 ---------- */
  // MS Edge · 한글 IME · 다양한 무선 프리젠터(레이저포인터) 대응 — e.key 가 "Process"/"Unidentified"/레거시 이름이어도 e.code · e.keyCode 로 판별
  const NEXT_KEYS = new Set(["ArrowRight", "ArrowDown", "PageDown", " ", "Spacebar", "Right", "Down", "BrowserForward", "MediaTrackNext"]);
  const PREV_KEYS = new Set(["ArrowLeft", "ArrowUp", "PageUp", "Backspace", "Left", "Up", "BrowserBack", "MediaTrackPrevious"]);
  const NEXT_CODES = new Set(["ArrowRight", "ArrowDown", "PageDown", "Space", "BrowserForward", "MediaTrackNext"]);
  const PREV_CODES = new Set(["ArrowLeft", "ArrowUp", "PageUp", "Backspace", "BrowserBack", "MediaTrackPrevious"]);
  const NEXT_KC = new Set([34, 39, 40, 32, 167, 176]);
  const PREV_KC = new Set([33, 37, 38, 8, 166, 177]);
  function keyDir(e) {
    if (!e) return 0;
    if (NEXT_KEYS.has(e.key) || NEXT_CODES.has(e.code) || NEXT_KC.has(e.keyCode)) return 1;
    if (PREV_KEYS.has(e.key) || PREV_CODES.has(e.code) || PREV_KC.has(e.keyCode)) return -1;
    return 0;
  }
  let typed = "";
  function onKey(e) {
    if (e.target && e.target.closest && e.target.closest("input,textarea,[contenteditable]")) return;
    if (document.body.classList.contains("show-hud")) {
      const hud = qs(".hud");
      if (hud) hud.textContent = `→ 다음 · ← 이전 · F 전체화면 · H 닫기   [입력감지 key=${JSON.stringify(e.key)} code=${JSON.stringify(e.code)} keyCode=${e.keyCode}]`;
    }
    const k = e.key, dir = keyDir(e);
    // 발표덱 수정(2026-11-09 사용자 지시): Enter 로는 넘기지 않는다(숫자+Enter 쪽 이동만 남긴다).
    const isNext = dir === 1;
    if (filmOn) {                                    // 영상 층이 열려 있다
      if (filmExiting) { e.preventDefault(); return; }   // 물러나는 중 — 다른 키를 받지 않는다
      if (k === "Escape" || e.code === "Escape" || e.keyCode === 27) filmClose();
      else if (k === "Enter" || k === " " || e.code === "Space" || e.keyCode === 13 || e.keyCode === 32) filmPost("toggle");
      else if (isNext) filmExit();                    // → ↓ PageDown — 소리 · 화면을 물리고 그 장으로 돌아온다(2026-11-11)
      e.preventDefault(); return;
    }
    const s = slides[cur];
    if (s && s.dataset.film && (k === "Enter" || e.keyCode === 13) && !typed) { e.preventDefault(); filmOpen(s); return; }   // 영상 장 — Enter 로만 연다. 다음 키는 그대로 넘긴다(2026-11-09 사용자 지시)
    // data-film-next 를 단 영상 장(6쪽 서론 영상 · 11쪽 지반 시연 · 21쪽 융합 영상)은 다음 키로도 연다 — 그 장에 들어와 처음 한 번만. 영상을 보고 돌아온 뒤의 다음 키는 다음 장으로 넘긴다(2026-11-25 사용자 지시)
    if (s && s.dataset.film && s.dataset.filmNext != null && !s._filmSeen && isNext && !IS_PRESENTER) { e.preventDefault(); filmOpen(s); return; }
    if (isNext) { e.preventDefault(); next(); }
    else if (dir === -1) { e.preventDefault(); prev(); }
    else if (k === "Home" || e.code === "Home" || e.keyCode === 36) go(0); else if (k === "End" || e.code === "End" || e.keyCode === 35) go(slides.length - 1, "end");
    else if (/^[0-9]$/.test(k)) { typed += k; clearTimeout(onKey._t); onKey._t = setTimeout(() => typed = "", 1500); return; }
    else if (k === "Enter" && typed) { go(Number(typed) - 1); typed = ""; }
    else if (k === "f" || k === "F") { document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen(); }
    else if (k === "o" || k === "O") toggleOverview();
    else if ((k === "p" || k === "P") && !IS_PRESENTER) openPresenter();
    else if (k === "r" || k === "R") pvT0 = Date.now();
    else if (k === "b" || k === "B" || k === ".") { document.body.style.filter = document.body.style.filter ? "" : "brightness(0)"; }
    else if (k === "h" || k === "H") document.body.classList.toggle("show-hud");
    else if (k === "Escape" && document.body.classList.contains("overview")) toggleOverview();
    if (IS_PRESENTER) presenterUpdate();
  }
  function toggleOverview() {
    const on = document.body.classList.toggle("overview");
    if (on) {
      deck.style.transform = "";
      document.body.style.setProperty("--ov-zoom", ((innerWidth - 44 - 3 * 22 - 20) / 4 / W).toFixed(4));
      slides.forEach(s => { qsa("[data-anim]", s).forEach(e => e.classList.add("is-in")); playPies(s, true); playBars(s, true); showFinalCounts(s); });
      slides[cur].scrollIntoView({ block: "center" });
    }
    else { fit(); go(cur); }
  }

  /* ---------- 7. 시작 ---------- */
  function init() {
    deck = qs(".deck");
    const me = qsa("script").find(s => /kh-deck\.js/.test(s.src));
    if (me) assetBase = me.src.replace(/js\/kh-deck\.js.*$/, "");
    slides = qsa(".slide", deck);
    slides.forEach((s, i) => buildChrome(s, i, slides.length));
    renderIcons(document); renderPies(document); prepStagger(document);

    if (IS_PRINT) {                                             // 인쇄 미리보기: 전부 펼친다
      document.documentElement.classList.add("print-mode");
      slides.forEach(s => { s.classList.add("is-active"); qsa("[data-anim]", s).forEach(e => e.classList.add("is-in")); playPies(s, true); playBars(s, true);
        showFinalCounts(s); });
      deck.style.transform = "none"; document.body.style.overflow = "auto";
      Object.assign(deck.style, { position: "static" }); slides.forEach(s => Object.assign(s.style, { position: "relative", marginBottom: "20px" }));
      return;
    }
    if (!IS_PRESENTER) {
      document.body.appendChild(el("div", "progress"));
      document.body.appendChild(el("div", "hud", "→ 다음 · ← 이전 · F 전체화면 · O 전체보기 · P 발표자화면 · B 가리기 · 숫자+Enter 이동"));
      if (deck.dataset.progress === "on") document.body.classList.add("show-progress");
      fit(); addEventListener("resize", () => { if (!document.body.classList.contains("overview")) fit(); });
      deck.addEventListener("click", e => {
        if (document.body.classList.contains("overview")) { const s = e.target.closest(".slide"); if (s) { toggleOverview(); go(slides.indexOf(s)); } return; }
        // 발표덱 수정(2026-11-07 사용자 지시): 클릭으로 넘기지 않는다 — 방향키 · PageUp/PageDown(리모컨)으로만 넘긴다.
      });
      // 마우스 옆 단추(뒤로 · 앞으로, 2026-11-28 사용자 지시) — 뒤로 = 이전, 앞으로 = 다음. 방향키와 똑같이 처리한다(단계 → 장, 영상 장 · 영상 층 포함).
      // 브라우저는 이 단추를 button 3 · 4 로 받고 놓을 때 페이지 뒤로 · 앞으로 가기를 한다 — mousedown · mouseup 둘 다 기본 동작을 막고 mouseup 에서 한 번만 넘긴다.
      const sideKey = b => b === 3 ? "ArrowLeft" : b === 4 ? "ArrowRight" : null;
      addEventListener("mousedown", e => { if (sideKey(e.button)) e.preventDefault(); }, true);
      addEventListener("mouseup", e => { const k = sideKey(e.button); if (!k) return; e.preventDefault(); e.stopPropagation(); onKey({ key: k, target: document.body, preventDefault() {} }); }, true);
      addEventListener("auxclick", e => { if (sideKey(e.button)) e.preventDefault(); }, true);
      let tx = null;
      addEventListener("touchstart", e => tx = e.touches[0].clientX, { passive: true });
      addEventListener("touchend", e => { if (tx == null) return; const dx = e.changedTouches[0].clientX - tx; if (Math.abs(dx) > 50) dx < 0 ? next() : prev(); tx = null; });
    }
    const f0 = filmEl(); if (f0) { f0.tabIndex = -1; f0.inert = true; }
    addEventListener("keydown", onKey);
    window.addEventListener("beforeprint", () => slides.forEach(s => { qsa("[data-anim]", s).forEach(e => e.classList.add("is-in")); playPies(s, true); playBars(s, true); showFinalCounts(s); }));
    const h = /#\/(\d+)/.exec(location.hash);
    if (IS_PRESENTER) presenterInit();
    const startAt = h ? Number(h[1]) - 1 : 0;
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => { go(startAt, "start", IS_PRESENTER); window.focus(); });
    window.KHDeck = { go, next, prev, keyDir, filmOpen: () => filmOpen(slides[cur]), filmClose, get index() { return cur; }, get slides() { return slides; } };
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
