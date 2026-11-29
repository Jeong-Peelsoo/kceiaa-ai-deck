/* 1쪽 표지 동적 효과(2026-11-28 사용자 지시 — '이 덱의 내용을 고려하여 아주 재미나게').
   이야기 — 제목이 서고, 'AI 자동화 · 과학화' 줄은 AI 가 글자를 풀어 읽듯(해독) 무작위 글자에서 제 글자로 맞춰진다.
           목차 여섯 절의 번호 칩이 튀어 오르고, 칩마다 빛점이 지구본(지속가능한 발전 · SDGs)으로 날아가 닿을 때 지구가 번쩍인다
           — 여섯 절의 내용이 결국 지속가능한 발전으로 모인다는 3쪽 메시지의 예고. 지구본 자체의 도입(회전 · 띠 그리기)은 graph/sdg_globe.js.
   2026-11-28 사용자 지시로 고침 — 쏘기가 끝나면 SDG 엠블럼의 O(17색 바퀴)가 지구 둘레 띠에 꼭 맞는 크기로 드러났다가 번쩍하고
   로고의 O 자리로 줄어들며 옮겨 앉는다(그때 로고가 나타난다). 그 뒤로는 몇 초마다 로고의 O 에서 새싹(나뭇잎 둘)이 쑥 돋았다 진다.
   목차 번호 1 ~ 6 은 차례로 반짝이기를 되풀이한다(CSS — 덱 HTML 의 cvSheen · cvGlow). 종전의 '몇 초마다 빛점 하나' 연출은 걷었다.
   기반 — graph/deck-motion.js(GSAP 타임라인 · 켜짐 감시) · GSAP SplitText · MotionPath. 동작 줄이기 · ?print 에서는 끝 화면을 바로 보인다. */
(function () {
  'use strict';
  const M = window.deckMotion, G = window.gsap;
  const sec = document.querySelector('.slide[data-key="cover"]');
  if (!M || !G || !sec || !window.SplitText) return;
  const h1 = sec.querySelector('h1.doctitle'), l2 = sec.querySelector('.cv-l2');
  const chips = [...sec.querySelectorAll('.toc li .n')], cv = sec.querySelector('canvas.sdgglobe');

  /* 빛점 층 — 장 전체를 덮는 투명 층. 좌표는 1600×900 무대 좌표로 잰다(무대 배율 K 로 나눈다) */
  const fx = document.createElement('div'); fx.className = 'cv-fx'; fx.setAttribute('aria-hidden', 'true'); sec.appendChild(fx);
  const K = () => sec.getBoundingClientRect().width / sec.offsetWidth || 1;
  const ctr = el => { const s = sec.getBoundingClientRect(), r = el.getBoundingClientRect(), k = K();
    return { x: (r.left + r.width / 2 - s.left) / k, y: (r.top + r.height / 2 - s.top) / k, w: r.width / k }; };
  const live = new Set();   // 날고 있는 빛점(장을 떠나면 모두 걷는다)
  function spark(chip, o = {}) {
    if (!cv || M.reduce()) return;
    const a = ctr(chip), g = ctr(cv), col = getComputedStyle(chip).backgroundColor;
    const R = g.w * .36, ang = (o.ang ?? (Math.random() * 1.4 - .7));   // 지구 한가운데가 아니라 원판 안 아무 자리로 떨어진다
    const end = { x: g.x + R * Math.sin(ang) * .8, y: g.y - R * Math.cos(ang) * .55 };
    const mid = { x: (a.x + end.x) / 2, y: Math.min(a.y, end.y) - 120 - Math.random() * 140 };   // 위로 솟았다 떨어지는 포물선
    const size = o.size || 14, n = o.tail ?? 5, dur = o.dur || 1.05;
    for (let k = 0; k <= n; k++) {   // k = 0 머리, 1.. 꼬리(작고 흐리게, 조금씩 늦게)
      const d = document.createElement('i'); d.className = 'cv-dot';
      const s = size * (1 - k * .14);
      Object.assign(d.style, { width: s + 'px', height: s + 'px', marginLeft: -s / 2 + 'px', marginTop: -s / 2 + 'px',
        background: col, boxShadow: k ? 'none' : `0 0 14px 4px ${col}`, opacity: k ? .55 - k * .08 : 1 });
      fx.appendChild(d);
      const tw = G.to(d, { duration: dur, delay: (o.delay || 0) + k * .035, ease: 'power1.in',
        motionPath: { path: [a, mid, end], curviness: 1.25 },
        scale: .35, onComplete: () => { d.remove(); live.delete(tw);
          if (!k) { window.sdgGlobe && window.sdgGlobe.pulse(o.boost ?? .7); ripple(end, col); } } });
      G.set(d, { x: a.x, y: a.y }); live.add(tw);
    }
  }
  function ripple(p, col) {   // 닿은 자리에 번지는 동그라미 하나
    const r = document.createElement('i'); r.className = 'cv-rip'; r.style.borderColor = col; fx.appendChild(r);
    const tw = G.fromTo(r, { x: p.x, y: p.y, scale: .2, opacity: .9 }, { scale: 2.6, opacity: 0, duration: .7, ease: 'power2.out',
      onComplete: () => { r.remove(); live.delete(tw); } });
    live.add(tw);
  }
  /* SDG 바퀴 — 로고(image/sdg_logo.png 767×400)의 O: 중심 (253, 309) · 바깥 반지름 88.8 · 안 반지름 50.8 px. 목표 1 이 12시에서 시계 방향으로 시작한다 */
  const LOGO = { w: 767, h: 400, cx: 253, cy: 309, r: 88.8 }, SDG = ['#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B', '#A21942', '#FD6925',
    '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'];
  const NS = 'http://www.w3.org/2000/svg';
  function wheelSvg() {   // 반지름 100 바퀴(안 57.2) — 칸 사이 틈 2.6°
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '-100 -100 200 200'); sv.setAttribute('class', 'cv-wheel');
    const P = (r, a) => (r * Math.sin(a)).toFixed(2) + ' ' + (-r * Math.cos(a)).toFixed(2);
    SDG.forEach((c, k) => {
      const g = 1.3 * Math.PI / 180, a0 = 2 * Math.PI * k / 17 + g, a1 = 2 * Math.PI * (k + 1) / 17 - g, R = 100, r = 57.2;
      const e = document.createElementNS(NS, 'path');
      e.setAttribute('d', 'M' + P(R, a0) + 'A' + R + ' ' + R + ' 0 0 1 ' + P(R, a1) + 'L' + P(r, a1) + 'A' + r + ' ' + r + ' 0 0 0 ' + P(r, a0) + 'Z');
      e.setAttribute('fill', c); sv.appendChild(e);
    });
    return sv;
  }
  const logoO = () => { const m = sec.querySelector('.sdgmark'), s = sec.getBoundingClientRect(), r = m.getBoundingClientRect(), k = K();
    return { x: (r.left - s.left + r.width * LOGO.cx / LOGO.w) / k, y: (r.top - s.top + r.height * LOGO.cy / LOGO.h) / k, R: r.width * LOGO.r / LOGO.w / k }; };
  function wheel() {
    if (!cv || M.reduce() || !sec.querySelector('.sdgmark')) return;
    const g = ctr(cv), o = logoO(), R0 = g.w / 2 * (1.13 / 1.25);   // 지구본 둘레 띠 바깥 반지름(sdg_globe.js 의 RING / EXT)
    const wv = wheelSvg(); fx.appendChild(wv);
    const a0 = (window.sdgGlobe ? window.sdgGlobe.ring() : 0) * 180 / Math.PI;   // 지구 띠와 칸이 맞게 같은 각에서 시작
    G.set(wv, { x: g.x, y: g.y, width: 200, height: 200, xPercent: -50, yPercent: -50, scale: R0 / 100, rotation: a0, opacity: 0 });
    const tl = G.timeline({ onComplete: () => { wv.remove(); live.delete(tl); } });
    tl.to(wv, { opacity: 1, duration: .35, ease: 'power2.out' })
      .to(wv, { rotation: a0 + 12, duration: .8, ease: 'none' }, 0)
      .to(wv, { keyframes: [{ filter: 'brightness(1.9) drop-shadow(0 0 22px #ffffff)', duration: .12 }, { filter: 'brightness(1) drop-shadow(0 0 0px #ffffff)', duration: .35 }] }, .6)
      .call(() => window.sdgGlobe && window.sdgGlobe.pulse(1.1), null, .62)
      .to(wv, { x: o.x, y: o.y, scale: o.R / 100, rotation: Math.ceil((a0 + 12) / 360) * 360 + 360, duration: .95, ease: 'power3.inOut' }, .8)
      .to(sec.querySelector('.sdgmark'), { opacity: 1, duration: .3 }, 1.6)   // 로고는 바퀴가 앉는 순간에 드러난다(바퀴 연출이 늦어도 맞물리게 여기서)
      .to(wv, { opacity: 0, duration: .25 }, 1.8);
    live.add(tl);
  }
  function sprout() {   // 로고 O 둘레 아무 자리에서 새싹 — 줄기가 그려지고 잎 둘이 펴져 흔들리다 진다
    if (M.reduce() || !sec.querySelector('.sdgmark')) return;
    const o = logoO(), ang = -70 + Math.random() * 140, rad = ang * Math.PI / 180;   // 위쪽 반원(아래는 글자 · 지면에 묻힌다)
    const sv = document.createElementNS(NS, 'svg'); sv.setAttribute('viewBox', '-30 -60 60 62'); sv.setAttribute('class', 'cv-sprout');
    sv.innerHTML = '<path class="st" d="M0 0C1-12-2-22 0-34" fill="none" stroke="#3F7E44" stroke-width="3" stroke-linecap="round"/>'
      + '<path class="lf" d="M0-24C-8-26-20-34-24-48C-10-46-2-38 0-24Z" fill="#56C02B"/>'
      + '<path class="lf" d="M0-32C6-36 18-40 24-54C10-54 2-46 0-32Z" fill="#4C9F38"/>';
    fx.appendChild(sv);
    const S = o.R / 27;   // 로고 크기에 맞춘 배율
    G.set(sv, { x: o.x + o.R * .96 * Math.sin(rad), y: o.y - o.R * .96 * Math.cos(rad), width: 60, height: 62, xPercent: -50, yPercent: -97,
      transformOrigin: '50% 97%', rotation: ang, scale: S });
    const st = sv.querySelector('.st'), L = sv.querySelectorAll('.lf');
    const tl = G.timeline({ onComplete: () => { sv.remove(); live.delete(tl); } });
    tl.fromTo(st, { drawSVG: '0%' }, { drawSVG: '100%', duration: .35, ease: 'power2.out' })
      .fromTo(L, { scale: 0, svgOrigin: '0 -28' }, { scale: 1, duration: .55, stagger: .1, ease: 'back.out(3)' }, .2)
      .to(sv, { rotation: ang + 8, duration: .5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, .5)
      .to(sv, { opacity: 0, scale: S * .6, duration: .45, ease: 'power2.in' }, 2.4);
    live.add(tl);
  }
  const clear = () => { live.forEach(t => t.kill()); live.clear(); fx.replaceChildren(); };

  /* 2행 해독 — 글자마다 무작위 글자를 거쳐 왼쪽부터 제 글자로 맞춰진다. 진행률 하나로 계산하므로 되감기 · 끝으로 건너뛰기에도 같은 화면이다 */
  const HAN = '가나다라마바사아자차카타파하환경영향평가대기수질소음생태예측조사학습모델데이터'.split(''), LAT = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  let l2c = [], l2t = [];
  function decode(p) {
    l2c.forEach((c, i) => {
      const t = l2t[i]; if (t === ' ' || t === '·') { c.style.opacity = p > i / l2c.length * .5 ? 1 : 0; return; }
      const seen = p > i / l2c.length * .45, done = p >= .32 + i / l2c.length * .66;
      c.style.opacity = seen ? 1 : 0;
      if (done || p >= 1) { if (c.textContent !== t) c.textContent = t; c.classList.remove('scr'); }
      else if (seen) { const pool = /[A-Z]/.test(t) ? LAT : HAN; c.textContent = pool[(Math.random() * pool.length) | 0]; c.classList.add('scr'); }
    });
  }

  const TL = M.timeline(sec, (g) => {
    const split = new SplitText(h1, { type: 'chars', charsClass: 'cv-ch' });
    l2c = [...l2.querySelectorAll('.cv-ch')]; l2t = l2c.map(c => c.textContent);
    l2c.forEach(c => { if (l2t[l2c.indexOf(c)] !== ' ') c.style.minWidth = c.offsetWidth + 'px'; });   // 해독 중 글자 폭이 바뀌어 줄이 출렁이지 않게
    const scan = document.createElement('i'); scan.className = 'cv-scan'; scan.setAttribute('aria-hidden', 'true'); l2.appendChild(scan);
    const l1 = split.chars.filter(c => !l2.contains(c) && !c.closest('em')), l3 = split.chars.filter(c => c.closest('em'));
    const dec = { p: 0 };
    const tl = g.timeline({ defaults: { ease: 'power3.out' } });
    tl.from(l1, { yPercent: 90, rotationX: -85, opacity: 0, transformOrigin: '50% 100%', duration: .55, stagger: .035, ease: 'back.out(2)' }, .1)
      .fromTo(dec, { p: 0 }, { p: 1, duration: 1.25, ease: 'none', onUpdate: () => decode(dec.p) }, .42)
      .fromTo(scan, { left: '0%', opacity: 0 }, { left: '100%', opacity: 1, duration: 1.1, ease: 'power1.inOut' }, .5)
      .to(scan, { opacity: 0, duration: .25 }, 1.55)
      .from(l3, { y: -46, scale: 1.7, opacity: 0, duration: .6, stagger: .055, ease: 'back.out(3)' }, 1.25)
      .from(sec.querySelector('.evtinfo'), { y: 12, opacity: 0, duration: .45 }, 1.6)
      .from(sec.querySelectorAll('.toc li'), { x: -42, opacity: 0, duration: .5, stagger: .08 }, 1.45)
      .from(chips, { scale: 0, rotation: -200, duration: .6, stagger: .08, ease: 'back.out(2.6)' }, 1.5)
      .call(() => chips.forEach((c, k) => spark(c, { delay: k * .11, ang: -.9 + k * .36, boost: .45 })), null, 2.15)
      .from(sec.querySelector('.herosign'), { y: 18, opacity: 0, duration: .5 }, 2.3)
      .from(sec.querySelector('.kceiaa-logo'), { y: 10, opacity: 0, duration: .75, ease: 'power2.out' }, 2.53)
      .call(wheel, null, 3.85)   // 마지막 빛점이 닿은 뒤 — 엠블럼 O 가 지구 띠 크기로 드러나 번쩍하고 로고 자리로(약 2초)
      .call(() => grove(false), null, 5.75)   // 로고가 앉은 뒤 — 건화 로고에서 소나무 숲이 뻗어 나간다(약 2.6초)
      .set(sec.querySelector('.sdgmark'), { opacity: 0 }, 0)
      .set(sec.querySelector('.sdgmark'), { opacity: 1 }, 7.5);   // 바퀴 연출이 없을 때(동작 줄이기 · 인쇄 · WebGL 없음)의 끝 화면 — 평소에는 바퀴가 먼저 드러낸다
    return tl;
  });

  /* 장에 머무는 동안의 잔잔한 움직임(2026-11-28 사용자 지시)
     제목 — 글자는 움직이지 않고, 6 ~ 10초에 한 번 아주 옅은 빛 한 줄기가 제목 위를 비스듬히 '쉿' 지나간다(등장 연출이 끝난 2.6초부터, 같은 날 사용자 지시로 물결을 걷었다).
     서명 줄 '(주)건화 환경평가부 정필수 상무' — 소나무 숲이 다 자라면(grove 가 cvSignFx 를 부른다) 글자가 차례로 튀어 오르며 연두로 빛나고
     밑줄이 그어졌다 걷힌다. 그 뒤 8초 남짓마다 '(주)건화 환경평가부'에 빛이 한 번 지나간다. */
  const amb = []; let signSplit = null, signUl = null, titleT = 0, glint = null;
  const killAmb = () => { amb.forEach(t => t.kill()); amb.length = 0;
    G.set([...h1.querySelectorAll('.cv-ch')].concat(signSplit ? signSplit.chars : []), { clearProps: 'color,transform' });
    if (glint) G.set(glint, { xPercent: 0 }); };
  function titleIdle() {
    if (!sec.classList.contains('on')) return;
    if (!glint) { const w = document.createElement('i'); w.className = 'cv-tglint'; w.setAttribute('aria-hidden', 'true');
      glint = document.createElement('i'); w.appendChild(glint); h1.appendChild(w); }
    const pass = () => {
      amb.push(G.fromTo(glint, { xPercent: 0 }, { xPercent: 740, duration: 1.3, ease: 'power1.inOut' }));
      amb.push(G.delayedCall(6 + Math.random() * 4, pass));
    };
    amb.push(G.delayedCall(.8, pass));
  }
  window.cvSignFx = () => {
    if (M.reduce() || !sec.classList.contains('on')) return;
    const sp = sec.querySelector('.herosign span'); if (!sp) return;
    if (!signSplit) {
      signSplit = new SplitText(sp, { type: 'chars', charsClass: 'cv-sc' });
      signUl = document.createElement('i'); signUl.className = 'cv-sign-ul'; signUl.setAttribute('aria-hidden', 'true'); sp.querySelector('.kh').appendChild(signUl);
    }
    const kh = signSplit.chars.filter(c => c.closest('.kh')), nm = signSplit.chars.filter(c => !c.closest('.kh'));
    const col = getComputedStyle(kh[0]).color;
    const tl = G.timeline();
    tl.to(kh, { keyframes: [{ y: -10, color: '#90c31f', duration: .22, ease: 'power2.out' }, { y: 0, color: col, duration: .5, ease: 'bounce.out' }], stagger: .045 })
      .to(nm, { keyframes: [{ y: -7, duration: .18, ease: 'power2.out' }, { y: 0, duration: .4, ease: 'bounce.out' }], stagger: .05 }, .5)
      .fromTo(signUl, { scaleX: 0, transformOrigin: '0% 50%', opacity: 1 }, { scaleX: 1, duration: .6, ease: 'power2.inOut' }, .1)
      .to(signUl, { scaleX: 0, transformOrigin: '100% 50%', duration: .5, ease: 'power2.in' }, 1.7);
    amb.push(tl);
    const again = G.timeline({ repeat: -1, repeatDelay: 7.5, delay: 4 });
    again.to(kh, { keyframes: [{ color: '#90c31f', y: -3, duration: .25 }, { color: col, y: 0, duration: .45 }], stagger: .05 });
    amb.push(again);
  };

  /* 장에 머무는 동안 — 로고 O 에서 4 ~ 9초 간격으로 새싹(첫 새싹은 들어선 뒤 7초) */
  let idle = 0;
  const next = first => { idle = setTimeout(() => { if (!document.hidden) sprout(); next(); }, first ? 7000 : 4000 + Math.random() * 5000); };
  const enter = () => { clearTimeout(idle); clearTimeout(titleT);
    if (!M.reduce()) { next(true); titleT = setTimeout(titleIdle, 2600); } else grove(true); };
  const leave = () => { clearTimeout(idle); clearTimeout(titleT); killAmb(); clear(); clearGrove(); };
  M.on(sec, enter, leave);

  /* 표지에서 이전(← · ↑ · PageUp · Backspace · 아래 ◀ 단추) — 표지 동적 효과를 처음부터 다시(2026-11-28 사용자 지시).
     표지는 첫 장이라 이전으로 넘어갈 장이 없다. 같은 키에 걸린 배경음악 다시 틀기(덱 HTML 의 표지 배경음악 스크립트)와 함께 돈다.
     지구본 도입(sdg_globe.js) · 목차 칩 반짝임(CSS 애니메이션)도 처음으로 돌린다. 입력 칸(AI 질문 등)에서 누른 키는 무시한다. */
  const replay = () => {
    if (!sec.classList.contains('on') || !TL) return;
    leave(); TL.leave();
    window.sdgGlobe && window.sdgGlobe.replay && window.sdgGlobe.replay();
    sec.getAnimations({ subtree: true }).forEach(a => { if (a.animationName && /^cv/.test(a.animationName)) a.currentTime = 0; });
    TL.enter(); enter();
  };
  window.cvReplay = replay;
  addEventListener('keydown', e => {
    if (!['ArrowLeft', 'ArrowUp', 'PageUp', 'Backspace'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    replay();
  }, { capture: true });
  addEventListener('click', e => { if (e.target.closest && e.target.closest('.nav .pv')) replay(); }, { capture: true });
})();

/* ── 송무백열(松茂柏悅) 소나무 숲(2026-11-28 사용자 지시) ─────────────────────────────
   '소나무가 무성하니 잣나무가 기뻐한다' — (주)건화의 회사 정신. 표지 건화 로고의 초록 표장에서 소나무 한 그루가 솟고,
   로고 왼쪽(지구 아래 빈자리)으로 소나무 · 잣나무가 차례로 뻗어 나가 숲을 이룬 뒤 바람에 천천히 흔들린다.
   소나무 = 휜 붉은 줄기 + 가로로 층진 솔잎 덩어리(한국 소나무 그림의 꼴), 잣나무 = 곧은 줄기 + 원뿔로 쌓인 층.
   나무 자리는 로고 그림(image/logo-kunhwa-header-retina-en-2.png 940×565)의 크기에 맞춰 잰다 — 표장 윗변 (0.80, 0.08), 글자 밑선 0.79.
   장을 떠나면 숲을 걷고, 다시 들어서면 처음부터 자란다. 동작 줄이기 · 인쇄에서는 다 자란 숲을 바로 그린다. */
function grove(still) {
  const M = window.deckMotion, G = window.gsap, sec = document.querySelector('.slide[data-key="cover"]');
  const img = sec && sec.querySelector('.herosign img');
  if (!M || !G || !img || !sec.classList.contains('on')) return;
  if (!img.complete || !img.naturalWidth) { img.addEventListener('load', () => grove(still), { once: true }); return; }
  clearGrove();
  const NS = 'http://www.w3.org/2000/svg', s = sec.getBoundingClientRect(), r = img.getBoundingClientRect(), k = s.width / sec.offsetWidth || 1;
  const h = r.height / k, w = h * 940 / 565, lx = (r.left - s.left) / k, ty = (r.top - s.top) / k, by = ty + .79 * h;
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'cv-grove'); svg.setAttribute('aria-hidden', 'true');
  sec.appendChild(svg);
  // 나무 — [종류, 밑동 x, 밑동 y, 높이, 기울기, 뒷줄, 자라는 차례]. 로고 표장에서 한 그루가 솟고 왼쪽으로 앞줄 · 뒷줄이 번갈아 뻗어 나간다.
  //   뒷줄은 작고 옅게(거리감) 앞줄 뒤에 그린다. 기울기는 지구 쪽(오른쪽)으로 넘어가지 않게 주로 왼쪽이다.
  const T = [
    ['pine', lx - .28 * w, by - 5, 150, .08, 1, 1.5], ['fir', lx - .72 * w, by - 6, 152, 0, 1, 2.5], ['pine', lx - 1.12 * w, by - 5, 122, -.1, 1, 3.5],
    ['fir', lx - 1.55 * w, by - 5, 116, 0, 1, 4.5], ['pine', lx - 1.98 * w, by - 4, 88, .08, 1, 5.5],
    ['pine', lx + .80 * w, ty + .1 * h, 140, -.24, 0, 0], ['fir', lx - .08 * w, by, 128, 0, 0, 1], ['pine', lx - .5 * w, by, 180, -.12, 0, 2],
    ['fir', lx - .93 * w, by, 106, 0, 0, 3], ['pine', lx - 1.33 * w, by, 142, .1, 0, 4], ['pine', lx - 1.76 * w, by, 102, -.14, 0, 5], ['fir', lx - 2.12 * w, by, 72, 0, 0, 6]];
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const a in at) e.setAttribute(a, typeof at[a] === 'number' ? +at[a].toFixed(1) : at[a]); parent.appendChild(e); return e; };
  const bez = (p, t) => { const u = 1 - t; return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]); };
  const trees = T.map(([kind, x, y, H, lean, back, ord], n) => {
    let sd = 1 + n * 7919; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);   // 나무마다 고정된 무작위(늘 같은 숲)
    const sway = el('g', { class: 'tr', opacity: back ? .5 : 1 }, svg), g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, sway);
    const parts = { trunk: [], br: [], leaf: [], sway, x, y, ord };
    if (kind === 'pine') {
      const dir = lean > 0 ? 1 : -1;   // 줄기가 휘는 쪽
      const P = [[0, 0], [-dir * .10 * H, -.3 * H], [dir * .16 * H + lean * H * .4, -.58 * H], [lean * H, -.9 * H]];
      parts.trunk.push(el('path', { d: `M0 0C${P[1]} ${P[2]} ${P[3]}`.replace(/,/g, ' '), fill: 'none', stroke: '#7b3f25', 'stroke-width': Math.max(3, H * .055), 'stroke-linecap': 'round' }, g));
      const pad = (cx, cy, rx) => {   // 솔잎 덩어리 — 구름처럼 울퉁불퉁하게: 그늘 다섯 · 몸 넷 · 빛 셋 · 새순 둘
        const p = el('g', {}, g);
        const row = (m, dy, sx, sy, col, spread) => { for (let i = 0; i < m; i++) {
          const f = m === 1 ? 0 : i / (m - 1) * 2 - 1;
          el('ellipse', { cx: cx + f * rx * spread + (rnd() - .5) * rx * .12, cy: cy + dy * rx + (rnd() - .5) * rx * .06 + Math.abs(f) * rx * .07,
            rx: rx * sx * (.85 + rnd() * .3), ry: rx * sy * (.85 + rnd() * .3), fill: col }, p); } };
        row(5, .06, .36, .22, '#1e4d2c', .72);
        row(4, -.06, .32, .2, '#2e6e3c', .6);
        row(3, -.17, .24, .13, '#4c9f38', .45);
        row(2, -.24, .12, .06, '#8cc63f', .35);
        parts.leaf.push(p);
      };
      [[.36, -dir], [.5, dir], [.64, -dir], [.77, dir]].forEach(([t, side], i) => {
        const [tx, ty2] = bez(P, t), px = tx + side * H * (.26 - i * .035), py = ty2 - H * (.05 + rnd() * .03);
        parts.br.push(el('path', { d: `M${tx.toFixed(1)} ${ty2.toFixed(1)}Q${((tx + px) / 2).toFixed(1)} ${(ty2 - H * .03).toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`, fill: 'none', stroke: '#7b3f25', 'stroke-width': Math.max(2, H * .03), 'stroke-linecap': 'round' }, g));
        pad(px, py, H * (.2 - i * .015));
      });
      pad(P[3][0] + dir * H * .04, P[3][1] - H * .01, H * .27);   // 우듬지
      pad(P[3][0] - dir * H * .1, P[3][1] + H * .06, H * .16);
    } else {
      parts.trunk.push(el('path', { d: `M0 0L0 ${(-.96 * H).toFixed(1)}`, fill: 'none', stroke: '#6a3a22', 'stroke-width': Math.max(3, H * .045), 'stroke-linecap': 'round' }, g));
      for (let i = 0; i < 6; i++) {   // 아래 층부터 — 폭은 좁아지고, 가장자리가 세 갈래로 처진 원뿔
        const yb = -H * (.16 + i * .13), ww = H * (.31 - i * .045), th = H * .25, q = ww / 3;
        const d = `M${-ww} ${yb}Q${-2 * q} ${yb - H * .05} ${-q} ${yb + H * .012}Q0 ${yb - H * .06} ${q} ${yb + H * .012}Q${2 * q} ${yb - H * .05} ${ww} ${yb}L0 ${yb - th}Z`;
        parts.leaf.push(el('path', { d: d.replace(/-?\d+\.\d+/g, v => (+v).toFixed(1)), fill: i % 2 ? '#2a7049' : '#1d5a3c' }, g));
      }
      parts.leaf.push(el('path', { d: `M0 ${(-.97 * H).toFixed(1)}l${(-H * .05).toFixed(1)} ${(H * .14).toFixed(1)}h${(H * .1).toFixed(1)}Z`, fill: '#3c8a52' }, g));   // 꼭대기 순
    }
    return parts;
  });
  grove.trees = trees; grove.svg = svg; grove.tws = [];
  if (still || M.reduce()) return;
  const tl = G.timeline();
  trees.forEach(p => {
    const at = p.ord * .28;
    tl.fromTo(p.trunk, { drawSVG: '0%' }, { drawSVG: '100%', duration: .55, ease: 'power2.out' }, at)
      .fromTo(p.br, { drawSVG: '0%' }, { drawSVG: '100%', duration: .3, stagger: .07, ease: 'power1.out' }, at + .28)
      .fromTo(p.leaf, { scale: 0, transformOrigin: '50% 80%' }, { scale: 1, duration: .5, stagger: .07, ease: 'back.out(2.2)' }, at + .32);
  });
  // 다 자라면 바람 — 나무마다 다른 주기로 밑동을 축으로 천천히
  tl.call(() => window.cvSignFx && window.cvSignFx());   // 숲이 다 자랐다 — 서명 줄 차례
  tl.call(() => trees.forEach((p, n) => grove.tws.push(G.to(p.sway, { rotation: (n % 2 ? 1 : -1) * (1.2 + (n % 3) * .4), svgOrigin: `${p.x} ${p.y}`,
    duration: 2.4 + (n % 4) * .5, yoyo: true, repeat: -1, ease: 'sine.inOut' }))));
  grove.tws.push(tl);
}
function clearGrove() { (grove.tws || []).forEach(t => t.kill()); grove.tws = []; if (grove.svg) grove.svg.remove(); grove.svg = null; }
