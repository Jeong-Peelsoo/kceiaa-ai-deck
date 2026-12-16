/* 자동 설명(2026-11-29 사용자 지시) — 그 장의 나레이션을 틀고, 문구가 들리는 시각에 레이저 · 형광펜 · 동그라미 · 영역 강조 · 확대를 실행한다.
   자료 — narr_data.js(window.AUTO_NARR, scripts/auto_narration_tts.py 산출). 원고 · 연출 줄은 plan/auto-narration/narration.md.
   화면 효과는 발표 도구(tools/present/present.js)의 presentTools.auto 가 그린다 — 자동 판서는 장별 판서와 따로 보관되고 끝나면 걷힌다.
   배경음악 — 모든 장의 배경음악 플레이어(아래 '배경음악' 절, M 키). 조작 — 화면 왼쪽 아래 '자동 설명' 단추 · N(재생 · 일시정지) · Shift+N(다음 장까지 연속 재생) · Esc(중지) · 진행 막대(누르거나 끌어 위치 옮기기). 손으로 장을 넘기면 멈춘다.
   ⚠ present.js 보다 먼저 <head> 에서 부른다 — 재생 중 Esc 를 발표 도구 · 표지 음악보다 먼저 받아야 한다. */
(function () {
  'use strict';
  const GLIDE = 420, ORBIT = 850, LEAD = 350, TAIL = 1400;
  const P = () => window.presentTools && window.presentTools.auto;
  const data = () => (window.AUTO_NARR && window.AUTO_NARR.pages) || {};
  const slides = () => document.querySelectorAll('.slide');
  const idx = () => (window.DECK && window.DECK.index ? window.DECK.index() : 0);
  const keyAt = i => { const s = slides()[i]; return s && s.dataset.key; };
  let A = null, cur = null, ci = 0, raf = 0, chain = false, ownMove = false, startTm = 0, endTm = 0;
  let paused = false, pauseAt = 0, pausedSum = 0, lp = null, mv = null, btn = null, spk = null, spm = null;
  /* 나레이션 속도(2026-12-15 사용자 지시 — 1.0 1.1 1.2 1.3 1.5 1.7 2.0 선택). 연출은 음성 시각(currentTime)을 따르므로 속도를 바꿔도 맞는다. 고른 값은 이 브라우저에 남긴다 */
  const RATES = [1, 1.1, 1.2, 1.3, 1.5, 1.7, 2], RATE_KEY = 'kh-narr-rate';
  let rate = 1; try { const v = +localStorage.getItem(RATE_KEY); if (RATES.includes(v)) rate = v; } catch (e) {}
  const rateTx = v => v.toFixed(1) + '×';
  const clock = () => (paused ? pauseAt : performance.now()) - pausedSum;

  /* ── 대상 찾기 — 그 장(section) 안의 CSS 선택자, 끝의 @n 은 n 번째만 ── */
  function els(sel) {
    const sec = slides()[idx()]; if (!sec || !sel) return [];
    const m = /^(.*?)@(\d+)$/.exec(sel.trim()), base = m ? m[1].trim() : sel.trim();
    let list = []; try { list = [...sec.querySelectorAll(base)]; } catch (e) { console.warn('[자동 설명] 선택자 오류', sel); }
    if (m) list = list[+m[2] - 1] ? [list[+m[2] - 1]] : [];
    if (!list.length) console.warn('[자동 설명] 대상 없음 —', cur && cur.key, sel);
    return list;
  }
  const union = qs => { const x0 = Math.min(...qs.map(q => q.x)), y0 = Math.min(...qs.map(q => q.y));
    return { x: x0, y: y0, w: Math.max(...qs.map(q => q.x + q.w)) - x0, h: Math.max(...qs.map(q => q.y + q.h)) - y0 }; };

  /* ── 레이저 — 대상으로 미끄러져 가서 한 바퀴 남짓 맴돌고 그 자리에 머문다. 여럿이면 차례로 들른다 ── */
  const ease = u => (u < .5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2);
  function laserVisit(qs) {
    if (!qs.length) return;
    const stops = qs.map(q => ({ c: [q.x + q.w / 2, q.y + q.h / 2], r: Math.max(6, Math.min(18, Math.min(q.w, q.h) * .32)) }));
    mv = { stops, k: 0, t0: clock(), from: lp || [stops[0].c[0] - 80, stops[0].c[1] + 50] };
    loop();
  }
  function laserStep() {
    if (!mv || paused) return;
    const pt = P(); if (!pt) return;
    const s = mv.stops[mv.k], t = clock() - mv.t0;
    let p;
    if (t < GLIDE) { const u = ease(t / GLIDE), a = [s.c[0] + s.r, s.c[1]]; p = [mv.from[0] + (a[0] - mv.from[0]) * u, mv.from[1] + (a[1] - mv.from[1]) * u]; }
    else if (t < GLIDE + ORBIT) { const u = (t - GLIDE) / ORBIT, ang = u * Math.PI * 2.4, rr = s.r * (1 - .35 * u); p = [s.c[0] + rr * Math.cos(ang), s.c[1] + rr * .75 * Math.sin(ang)]; }
    else if (mv.k < mv.stops.length - 1) { mv.from = lp; mv.k++; mv.t0 = clock(); return laserStep(); }
    else { p = lp || s.c; pt.laser(p); mv = null; return; }
    lp = p; pt.laser(p);
  }
  function laserOff() { mv = null; lp = null; const pt = P(); if (pt) pt.laserOff(); }

  /* ── 연출 한 줄 실행 ── */
  function act(c) {
    const pt = P(); if (!pt) return;
    const L = els(c.sel), rs = () => L.map(pt.rectOf);
    switch (c.act) {
      case 'laser': laserVisit(rs()); break;
      case 'hl': { let d = 0; L.forEach(el => pt.linesOf(el).forEach(q => { const ms = Math.min(900, Math.max(260, q.w * 1.1)); pt.hl(q, ms, d); d += ms * .85; })); break; }
      case 'circle': if (L.length) pt.circle(union(rs())); break;
      case 'spot': pt.unspot(); rs().forEach(q => pt.spot(q)); break;   // 강조는 옮겨 간다 — 앞 강조를 걷고 새 대상(들)만
      case 'spotu': pt.unspot(); if (L.length) pt.spot(union(rs())); break;
      case 'unspot': pt.unspot(); break;
      case 'zoom': if (L.length) { const q = union(rs()); pt.zoom({ x: q.x - 40, y: q.y - 40, w: q.w + 80, h: q.h + 80 }); } break;
      case 'unzoom': pt.unzoom(); break;
      case 'clear': pt.clear(); break;
      case 'off': laserOff(); break;
    }
  }

  /* ── 재생 ── */
  function loop() { if (!raf) raf = requestAnimationFrame(frame); }
  function frame() {
    raf = 0;
    if (A && !paused) {
      const t = A.currentTime;
      while (cur && ci < cur.cues.length && cur.cues[ci].t <= t) act(cur.cues[ci++]);
      if (btn && !drag) { btn.style.setProperty('--p', Math.min(1, t / (cur.dur || A.duration || 1)).toFixed(4)); clock2(t, cur.dur); }
    }
    laserStep();
    if (A || mv) loop();
  }
  function play(chained) {
    const i = idx(), k = keyAt(i), d = data()[k];
    if (!d) return false;
    stop(true);
    const pt = P(); if (pt) { window.presentTools.setTool('none', true); pt.reset(); }
    cur = { key: k, i, ...d }; ci = 0; chain = !!chained; paused = false; pausedSum = 0;
    if (bgmMode !== 'user') bgmStart('narr');   // 사람이 틀어 둔 곡이 있으면 그대로 둔다
    A = new Audio(d.src); A.preload = 'auto'; A.playbackRate = rate; A.defaultPlaybackRate = rate; A.preservesPitch = true;
    A.addEventListener('ended', finish);
    A.addEventListener('error', () => { console.warn('[자동 설명] 음성 파일을 읽지 못했다 —', d.src); stop(); });
    startTm = setTimeout(() => { if (!A || paused) return; const p = A.play(); if (p && p.catch) p.catch(e => { console.warn('[자동 설명] 재생 차단', e); stop(); }); }, LEAD);
    sync(); loop(); return true;
  }
  function finish() {
    if (!cur) return;
    while (ci < cur.cues.length) act(cur.cues[ci++]);
    const was = cur, goOn = chain;
    A = null; sync('done');
    endTm = setTimeout(() => {
      const pt = P(); if (pt) { pt.unspot(); pt.unzoom(); } laserOff();
      cur = null; sync();
      if (goOn && idx() === was.i && was.i + 1 < slides().length && data()[keyAt(was.i + 1)]) {
        ownMove = true; window.DECK.go(was.i + 1); ownMove = false;
        setTimeout(() => play(true), 900);   // 장 전환 · 장의 등장 효과가 자리 잡은 뒤 — 배경음악은 끊지 않는다
      } else if (bgmMode === 'narr') bgmStop(2200);
    }, TAIL);
  }
  function stop(quiet) {
    clearTimeout(startTm); clearTimeout(endTm);
    if (A) { A.pause(); A.removeAttribute('src'); A = null; }
    if (cur || mv) { const pt = P(); if (pt) pt.reset(); laserOff(); }
    cur = null; chain = false; paused = false;
    if (!quiet) { if (bgmMode === 'narr') bgmStop(); sync(); }
  }
  /* ── 탐색(2026-11-30 사용자 지시) — 진행 막대를 누르거나 끌어 그 시각으로 옮긴다.
     옮긴 시각까지의 연출 중 남아 있어야 할 상태(마지막 강조 · 확대)만 다시 세우고, 레이저 · 형광펜 · 동그라미처럼 지나가는 연출은 건너뛴다.
     재생 전 · 끝난 뒤에 누르면 그 시각부터 재생한다. */
  let drag = null;
  function seek(t) {
    if (!cur || !A) { if (!play()) return; }
    const d = cur.dur || A.duration || 0; t = Math.max(0, Math.min(d - .05, t));
    clearTimeout(endTm);
    const pt = P(); if (pt) pt.reset(); laserOff();
    let sp = null, zm = null; ci = 0;
    while (ci < cur.cues.length && cur.cues[ci].t <= t) { const c = cur.cues[ci++];
      if (/^(spot|spotu|unspot|clear)$/.test(c.act)) sp = c.act === 'clear' ? null : c;
      if (/^(zoom|unzoom|clear)$/.test(c.act)) zm = c.act === 'zoom' ? c : null; }
    if (sp && sp.act !== 'unspot') act(sp);
    if (zm) act(zm);
    const go = () => { A.currentTime = t; };
    if (A.readyState >= 1) go(); else A.addEventListener('loadedmetadata', go, { once: true });
    if (btn) { btn.style.setProperty('--p', (d ? t / d : 0).toFixed(4)); clock2(t, d); }
    loop();
  }
  function bar(e) {
    const r = btn.querySelector('.pn-bar').getBoundingClientRect(), f = Math.max(0, Math.min(1, (e.clientX - r.left) / r.width));
    const d = (cur && cur.dur) || (data()[keyAt(idx())] || {}).dur || 0;
    btn.style.setProperty('--p', f.toFixed(4)); clock2(f * d, d); return f * d;
  }
  function togglePause() {
    if (!A) return;
    if (paused) { pausedSum += performance.now() - pauseAt; paused = false; A.play(); if (bgA && bgmMode === 'narr' && !ducked) bgA.play().catch(() => {}); }
    else { pauseAt = performance.now(); paused = true; A.pause(); if (bgA && bgmMode === 'narr') bgA.pause(); }
    sync(); loop();
  }

  /* ── 배경음악(2026-11-29 사용자 지시) — 모든 장에서 쓰는 배경음악 플레이어. 화면 왼쪽 아래 '▶ ♪ 곡 이름' 줄 · M 키.
     - ▶ · ❚❚(또는 M) — 재생 · 멈춤. 곡 이름을 누르면 목록이 위로 펼쳐지고, 고르면 그 곡을 바로 튼다('없음' = 멈춤).
       장을 넘겨도 끊기지 않는다(loop). 고른 곡은 localStorage 'autoNarrBgm' 에 남는다 — 재생 여부는 남기지 않는다(브라우저가 첫 조작 전 소리를 막는다).
     - 자동 설명 — 사람이 틀어 둔 곡이 없고 곡이 골라져 있으면 나레이션 동안만 그 곡을 깔고, 끝나면 줄인다(연속 재생 중에는 끊지 않는다).
     - 양보 — 덱의 다른 배경음악(graph/audio/배경음악/ 파일 — 표지 · 10쪽 시연 · 내레이션 장 · 맺음 장의 음악)이나 소리 있는 영상 창(LNOB · 흐름 영상)이 울리는 동안만
       줄여 멈췄다가, 그치면 이어 튼다. 나레이션 · 음성(배경음악 폴더 밖 소리)과 소리 없는 NO₂ 전체 화면 영상에는 양보하지 않는다 — 함께 울린다(2026-12-01 사용자 지시).
       덱의 미디어 요소는 HTMLMediaElement.play 를 감싸 모은다(이 파일이 <head> 에서 먼저 읽히므로 덱의 Audio 를 다 본다). 음소거 · 볼륨 0 은 소리로 치지 않는다.
     - 볼륨은 덱 공용 배경음 볼륨 window.deckBgm(↑ · ↓, 기본 25). 목록은 bgm_list.js(window.AUTO_BGM). */
  const BGM_DIR = 'graph/audio/배경음악/', BGM_KEY = 'autoNarrBgm';
  const bgmList = () => window.AUTO_BGM || [];
  const bgmVol = () => (window.deckBgm ? window.deckBgm.get() : .25);
  let bgmName = ''; try { bgmName = localStorage.getItem(BGM_KEY) || ''; } catch (e) {}
  if (bgmName && !bgmList().includes(bgmName)) bgmName = '';
  let bgA = null, bgmMode = null, ducked = false, menu = null, hud = null, hudTm = 0;   // bgmMode — 'user' 사람이 틀었다 · 'narr' 자동 설명이 깔았다 · null 꺼짐
  const media = new Set();
  { const p0 = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () { media.add(this); return p0.apply(this, arguments); }; }
  const isMusic = m => { try { return decodeURIComponent(m.currentSrc || m.src || '').includes('/배경음악/'); } catch (e) { return false; } };   // 배경음악 폴더의 소리만 '다른 배경음악'
  const othersLoud = () => { for (const m of media) { if (m === bgA || m === A || m._pnOld || !isMusic(m)) continue; if (!m.paused && !m.ended && !m.muted && m.volume > .02) return true; } return false; };
  const filmLoud = () => { const D = window.DECK, bv = document.getElementById('bigvid'); return !!(D && D.filmOn && D.filmOn()) && !(bv && bv.classList.contains('on')); };   // 영상 창 — 소리 없는 NO₂ 전체 화면(#bigvid)은 빼고
  function ramp(a, to, ms, done) {
    cancelAnimationFrame(a._f); a._r = true; const v0 = a.volume, t0 = performance.now();
    const f = now => { const u = Math.min(1, (now - t0) / ms); a.volume = Math.max(0, Math.min(1, v0 + (to - v0) * u));
      if (u < 1) a._f = requestAnimationFrame(f); else { a._r = false; if (done) done(); } };
    a._f = requestAnimationFrame(f);
  }
  function bgmStart(mode) {
    if (!bgmName) return;
    bgmMode = mode;
    if (bgA && bgA._name === bgmName) { if (!ducked) { if (bgA.paused) bgA.play().catch(() => {}); ramp(bgA, bgmVol(), 700); } syncMenu(); return; }
    bgmFade(900);
    const a = bgA = new Audio(BGM_DIR + bgmName); a.loop = true; a.volume = 0; a._name = bgmName;
    if (!ducked) { const p = a.play(); if (p && p.then) p.then(() => { if (bgA === a && !ducked) ramp(a, bgmVol(), 1200); }).catch(e => { console.warn('[배경음악] 재생 차단', e); if (bgA === a) bgmStop(0); }); }
    syncMenu();
  }
  function bgmFade(ms) { const a = bgA; if (!a) return; bgA = null; a._pnOld = true; ramp(a, 0, ms, () => { a.pause(); a.removeAttribute('src'); }); }
  function bgmStop(ms = 1600) { bgmFade(ms); bgmMode = null; syncMenu(); }
  function bgmToggle() {
    if (bgmMode) { bgmStop(900); return; }
    if (!bgmName) { bgmName = bgmList()[0] || ''; try { localStorage.setItem(BGM_KEY, bgmName); } catch (e) {} }
    bgmStart('user');
  }
  function bgmPick(name) {
    bgmName = name; try { localStorage.setItem(BGM_KEY, name); } catch (e) {}
    if (name) bgmStart('user'); else bgmStop(600);
  }
  // 양보 — 다른 소리 · 영상이 울리면 줄여 멈추고, 그치면 이어 튼다
  setInterval(() => {
    if (!bgA) { ducked = false; return; }
    const quiet = othersLoud() || filmLoud();
    if (quiet && !ducked) { ducked = true; const a = bgA; ramp(a, 0, 700, () => { if (ducked && bgA === a) a.pause(); }); syncMenu(); }
    else if (!quiet && ducked && !(bgmMode === 'narr' && paused)) { ducked = false; const a = bgA; a.play().then(() => { if (bgA === a && !ducked) ramp(a, bgmVol(), 1200); }).catch(() => {}); syncMenu(); }
  }, 350);
  const label = f => f.replace(/\.(mp4|mp3|m4a)$/i, '');
  function syncMenu() {
    if (!menu) return;
    menu.classList.toggle('lift', !!btn && !btn.hidden);           // 자동 설명 단추가 있는 장이면 그 위에 선다
    menu.classList.toggle('on', !!bgmMode);
    menu.classList.toggle('duck', !!bgmMode && ducked);
    menu.querySelector('.pb-play').innerHTML = bgmMode ? '<i></i><i></i>' : '<b></b>';
    menu.querySelector('.pb-play').title = bgmMode ? (ducked ? '배경음악 멈춤 (M) — 지금은 다른 소리에 양보 중' : '배경음악 멈춤 (M)') : '배경음악 재생 (M)';
    menu.querySelector('.pb-name').textContent = bgmName ? label(bgmName) : '없음';
    menu.querySelector('.pb-vol2').textContent = Math.round(bgmVol() * 100);
    menu.querySelectorAll('[data-f]').forEach(n => n.classList.toggle('on', n.dataset.f === bgmName));
  }
  function buildMenu() {
    menu = document.createElement('div'); menu.className = 'pbgm';
    const items = ['', ...bgmList()].map(f => `<li data-f="${f}">${f ? label(f) : '없음'}</li>`).join('');
    menu.innerHTML = `<div class="pb-row"><div class="pb-sel"><button type="button" class="pb-btn" title="배경음악 고르기 — 고르면 바로 재생 / 볼륨 ↑ · ↓"><span class="pb-n">♪</span><span class="pb-name"></span><span class="pb-c">▴</span></button>
      <div class="pb-fly"><p>배경음악 — 모든 장 · 고르면 재생 · M 재생 · 멈춤 · 볼륨 <b class="pb-vol2"></b> (↑ · ↓)</p><ul>${items}</ul></div></div><button type="button" class="pb-play" aria-label="배경음악 재생 · 멈춤"></button></div>`;
    menu.addEventListener('mousedown', e => e.preventDefault());
    menu.querySelector('.pb-play').addEventListener('click', bgmToggle);
    menu.querySelector('.pb-btn').addEventListener('click', () => menu.classList.toggle('open'));
    // 목록은 곡 이름을 누를 때만 펼친다(2026-11-30 사용자 지시 — 포인터만 대도 펼쳐져 불편). 다시 누르거나 · 곡을 고르거나 · 바깥을 누르거나 · 구역을 벗어나면 접는다
    document.addEventListener('pointerdown', e => { if (!menu.contains(e.target)) menu.classList.remove('open'); }, true);
    menu.querySelector('ul').addEventListener('click', e => { const li = e.target.closest('[data-f]'); if (li) { bgmPick(li.dataset.f); menu.classList.remove('open'); } });
    document.body.appendChild(menu);
    hud = document.createElement('div'); hud.className = 'pvol'; document.body.appendChild(hud);
    if (window.deckBgm && window.deckBgm.on) window.deckBgm.on(v => {
      if (bgA && !bgA._r && !ducked) bgA.volume = v;
      syncMenu();
      hud.innerHTML = `♪ 배경음악 볼륨 <b>${Math.round(v * 100)}</b><i style="--v:${v}"></i>`; hud.classList.add('on');
      clearTimeout(hudTm); hudTm = setTimeout(() => hud.classList.remove('on'), 1300);
    });
    syncMenu();
  }

  /* ── 단추 — 자동 설명이 있는 장에서만 보인다 ── */
  /* 현재 시간 / 전체 시간(2026-11-29 사용자 지시) — 재생 전에는 0:00 / 그 장 나레이션 길이 */
  const mmss = x => { x = Math.max(0, Math.floor(x || 0)); return Math.floor(x / 60) + ':' + String(x % 60).padStart(2, '0'); };
  let lastT = '';
  function clock2(t, dur) { const s2 = mmss(t) + ' / ' + mmss(dur); if (s2 !== lastT && btn) { lastT = s2; btn.querySelector('.pn-t').textContent = s2; } }
  function sync(st) {
    if (!btn) return;
    const has = !!data()[keyAt(idx())];
    btn.hidden = !has && !cur;
    if (spk) spk.hidden = !has && !cur;
    btn.classList.toggle('run', !!A && !paused);
    btn.classList.toggle('pause', !!A && paused);
    if (!A && st !== 'done') btn.style.setProperty('--p', 0);
    if (!A) { const d = data()[keyAt(idx())] || cur; clock2(st === 'done' && cur ? cur.dur : 0, d ? d.dur : 0); }
    const m = btn.querySelector('.pn-m');
    m.textContent = A ? (paused ? '이어 듣기' : '일시정지') : '자동 설명';
    btn.querySelector('.pn-i').innerHTML = A && !paused ? '<i></i><i></i>' : '<b></b>';
    btn.title = A ? 'N — 일시정지 · 이어 듣기 / Esc — 중지' : 'N — 이 장 자동 설명 / Shift+N — 다음 장까지 연속';
    btn.querySelector('.pn-x').hidden = !A;
    syncMenu();
  }
  function build() {
    btn = document.createElement('div'); btn.className = 'pnarr'; btn.hidden = true;
    btn.innerHTML = '<button type="button" class="pn-go"><span class="pn-i"></span><span class="pn-m">자동 설명</span><span class="pn-t">0:00 / 0:00</span></button><span class="pn-bar" title="눌러서 · 끌어서 위치 옮기기"><i></i><s></s></span><button type="button" class="pn-sp" title="나레이션 속도">1.0×</button><button type="button" class="pn-x" aria-label="자동 설명 중지" title="중지 (Esc)" hidden><b></b></button>';
    btn.addEventListener('mousedown', e => e.preventDefault());   // 포커스를 쥐지 않게 — 키가 덱으로 남는다
    btn.querySelector('.pn-go').addEventListener('click', e => { if (A) togglePause(); else play(e.shiftKey); });
    btn.querySelector('.pn-x').addEventListener('click', () => stop());
    /* 속도 목록 — 단추 위로 펼친다. .pnarr 는 overflow:hidden 이라 목록은 body 에 따로 둔다 */
    const spb = btn.querySelector('.pn-sp'); spb.textContent = rateTx(rate);
    spm = document.createElement('div'); spm.className = 'pn-spm'; spm.hidden = true;
    spm.innerHTML = RATES.map(v => `<button type="button" data-r="${v}">${rateTx(v)}</button>`).join('');
    spm.addEventListener('mousedown', e => e.preventDefault());
    const markRate = () => { spb.textContent = rateTx(rate); spm.querySelectorAll('button').forEach(b => b.classList.toggle('on', +b.dataset.r === rate)); };
    spm.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return;
      rate = +b.dataset.r; try { localStorage.setItem(RATE_KEY, String(rate)); } catch (err) {}
      if (A) { A.playbackRate = rate; A.defaultPlaybackRate = rate; } markRate(); spm.hidden = true; });
    spb.addEventListener('click', e => { e.stopPropagation(); if (!spm.hidden) { spm.hidden = true; return; }
      const r = spb.getBoundingClientRect(); spm.style.left = r.left + 'px'; spm.style.bottom = (innerHeight - r.top + 6) + 'px'; markRate(); spm.hidden = false; });
    addEventListener('click', e => { if (spm && !spm.hidden && !spm.contains(e.target)) spm.hidden = true; });
    document.body.appendChild(spm);
    const pb = btn.querySelector('.pn-bar');
    pb.addEventListener('pointerdown', e => { e.preventDefault(); pb.setPointerCapture(e.pointerId); drag = bar(e); btn.classList.add('drag'); });
    pb.addEventListener('pointermove', e => { if (drag != null) drag = bar(e); });
    const up = e => { if (drag == null) return; const t = bar(e); drag = null; btn.classList.remove('drag'); seek(t); };
    pb.addEventListener('pointerup', up);
    pb.addEventListener('pointercancel', () => { drag = null; btn.classList.remove('drag'); sync(); });
    /* 나레이션 표시(2026-12-15 사용자 지시 '나레이션이 있는 페이지는 좌측 하단에 작게 반투명 스피커 아이콘') — 자동 설명이 있는 장에만 보인다.
       포인터가 다가와 자동 설명 단추가 나타나면(body.pn-near) 비켜 준다. 눌러도 자동 설명이 시작된다 */
    spk = document.createElement('button'); spk.type = 'button'; spk.className = 'pn-spk'; spk.hidden = true;
    spk.title = '이 장은 나레이션이 있습니다 — N 또는 눌러서 자동 설명'; spk.setAttribute('aria-label', '나레이션 있음 — 자동 설명 재생');
    spk.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.5h3.2L12 5.6v12.8L7.2 14.5H4z"/><path class="w" d="M15.3 9.2a4 4 0 0 1 0 5.6M17.8 6.8a7.4 7.4 0 0 1 0 10.4"/></svg>';
    spk.addEventListener('mousedown', e => e.preventDefault());
    spk.addEventListener('click', () => { if (A) togglePause(); else play(false); });
    document.body.appendChild(spk);
    document.body.appendChild(btn); buildMenu(); sync();
    /* 근처에서만 보이기(2026-11-29 사용자 지시) — 평소에는 감추고, 포인터가 두 단추를 둘러싼 구역(여백 70px) 안에 들어오면 나타낸다.
       목록을 펼쳐 둔 동안은 그 목록까지 구역에 든다. 키보드 조작으로는 나타나지 않는다. */
    const near = e => {
      let hit = false;
      [btn, menu, menu.classList.contains('open') || menu.matches(':hover') ? menu.querySelector('.pb-fly') : null, spm].forEach(n => {
        if (!n || n.hidden) return; const r = n.getBoundingClientRect(); if (!r.width) return;
        if (e.clientX > r.left - 70 && e.clientX < r.right + 70 && e.clientY > r.top - 70 && e.clientY < r.bottom + 40) hit = true; });
      document.body.classList.toggle('pn-near', hit);
      if (!hit) { menu.classList.remove('open'); if (spm) spm.hidden = true; }
    };
    addEventListener('mousemove', near, { passive: true });
    document.documentElement.addEventListener('mouseleave', () => { document.body.classList.remove('pn-near'); menu.classList.remove('open'); });
    document.addEventListener('deck:slidechange', () => { if (!ownMove && (cur || A)) stop(); sync(); });
  }
  addEventListener('keydown', e => {
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.code === 'KeyN') { e.preventDefault(); e.stopImmediatePropagation(); if (A && !e.shiftKey) togglePause(); else play(e.shiftKey); return; }
    if (e.code === 'KeyM' && !e.shiftKey) { e.preventDefault(); e.stopImmediatePropagation(); bgmToggle(); return; }
    if (e.key === 'Escape' && (A || cur)) { e.preventDefault(); e.stopImmediatePropagation(); stop(); }
  }, true);
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', build) : build();
  window.autoNarrate = { play, stop, pause: togglePause, seek, bgm: () => ({ name: bgmName, mode: bgmMode, ducked, on: !!bgA && !bgA.paused, vol: bgA ? +bgA.volume.toFixed(2) : 0 }), bgmToggle, bgmPick, state: () => ({ key: cur && cur.key, playing: !!A && !paused, paused, t: A ? A.currentTime : 0, ci }) };
})();
