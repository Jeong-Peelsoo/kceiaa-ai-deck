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
    const parts = { trunk: [], br: [], leaf: [], sway, x, y, ord, kind, back, H };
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
  tl.call(() => { grove.tick = groveDance(trees); G.ticker.add(grove.tick); });
  grove.tws.push(tl);
}
function clearGrove() { (grove.tws || []).forEach(t => t.kill()); grove.tws = [];
  if (grove.tick) { window.gsap.ticker.remove(grove.tick); grove.tick = null; }
  (grove.extra || []).forEach(e => e.remove()); grove.extra = null;
  if (window.sdgGlobe && window.sdgGlobe.drive) window.sdgGlobe.drive(null);   // 쳇바퀴로 돌리던 지구본 띠를 놓는다
  if (grove.svg) grove.svg.remove(); grove.svg = null; }

/* 숲의 움직임 — 바람과 음악(2026-11-29 사용자 지시 '베이스가 울릴 때 쿵 하는 떨림, 비트에 맞춰 살랑살랑 춤')
   음악이 없을 때 — 나무마다 다른 주기로 밑동을 축으로 천천히 흔들린다(종전의 바람).
   표지 배경음악(window.__coverBgm)이 울릴 때 — 재생 위치로 graph/cover_beat.js(window.COVER_BEAT, scripts/build_cover_beat.py 가 곡을 미리 분석한 시간표)를 읽는다.
     춤   박자 격자 네 박에 한 번 좌우로 왕복한다(베이스 타격 하나에 한쪽). 이웃 나무와 위상이 조금씩 어긋나 물결처럼 넘어간다.
     쿵   베이스 타격마다 밑동을 축으로 살짝 내려앉았다(세로 눌림 · 가로 퍼짐) 돌아오며 잔떨림이 0.3초쯤 남는다. 세기는 타격의 세기를 따른다.
   덱은 file:// 로 열려 재생 중인 소리를 Web Audio 로 읽지 못한다(분석값이 0) — 그래서 미리 뽑은 시간표를 쓴다.
   음악이 켜지고 꺼질 때(Esc · 장 이동의 페이드)는 두 움직임이 1초 남짓 사이에 섞여 넘어간다. 곡이 되풀이되거나 처음으로 되감기면 시간표도 처음부터 읽는다. */
/* 안무와 독무(같은 날 이어진 사용자 지시 — '가끔은 칼군무, 두세 무리로 나눠 다른 느낌으로, 절정에서 뒤에 있던 나무 한 그루가 앞으로 나와 독무를 추고 백댄서로 돌아간다')
     안무 마디(여덟 박)마다 그 마디의 세기(COVER_BEAT.bars)로 하나를 고른다 — 마디 첫 반 박 사이에 앞 마디의 안무에서 섞여 넘어간다.
       물결 wave      네 박에 한 번 좌우 왕복. 이웃 나무와 위상이 어긋나 물결처럼 넘어간다(기본).
       칼군무 unison   모든 나무가 같은 각 · 같은 순간에 꺾어 멈추고 두 박마다 함께 뛴다 — 세기가 가장 큰 마디와 네 마디마다 한 번.
       무리별 groups   앞줄 소나무는 크게 느리게, 앞줄 잣나무는 제자리 뛰기, 뒷줄은 두 배 빠르게 작게 — 고역이 빠진 마디.
       주고받기 call    왼쪽 무리와 오른쪽 무리가 반 마디씩 번갈아 추고 쉬는 쪽은 멈춰 선다 — 저역이 옅은 마디.
       잔잔 calm      세기가 거의 없는 마디(도입 · 끝) — 바람만.
     독무 절정 구간(COVER_BEAT.solo)에 뒷줄 소나무 한 그루(SOLO)가 네 박에 걸쳐 앞으로 걸어 나와(커지고 또렷해지며 맨 앞에 그려진다) 발밑 조명을 받고 춘다
          — 마디마다 크게 꺾으며 뛰기 → 한 바퀴 돌기 → 두 배 빠른 흔들기 → 가장 높이 뛰고 돌며 마무리. 나머지는 작은 칼군무로 받친다. 끝나면 네 박에 걸쳐 제자리로 돌아간다.
          음악이 꺼지면(Esc) 독무 중이어도 제자리로 돌아간다. */
function groveDance(trees) {
  const B = window.COVER_BEAT, beats = B ? B.beats : [], kicks = B ? B.kicks : [], per0 = B ? 60 / B.bpm : .4;
  const NB = B && B.bar ? B.bar.beats : 8, B0 = B && B.bar ? B.bar.first : 0, E = B && B.bars, SO = B && B.solo;
  const SOLO = 2, so = trees[SOLO], NS = 'http://www.w3.org/2000/svg';   // 독무 — 뒷줄 가운데 소나무
  const xs = trees.map(p => p.x).sort((a, b) => a - b), xm = (xs[5] + xs[6]) / 2;
  const home = so.sway.nextSibling, svg = so.sway.parentNode;
  const lamp = document.createElementNS(NS, 'ellipse');   // 독무 발밑 조명
  lamp.setAttribute('fill', '#ffd84d'); lamp.setAttribute('opacity', '0'); svg.insertBefore(lamp, svg.firstChild);
  const fr = v => v - Math.floor(v), sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const snap = v => Math.sign(v) * Math.pow(Math.abs(v), .4);   // 꺾어 멈추는 맛 — 끝에서 오래 머문다
  const jump = (q, n, h) => { const f = fr(q / n); return 4 * h * f * (1 - f); };   // n 박마다 한 번 뛰어 박 위에 내려앉는다
  const modeOf = b => { if (!E || b < 0 || b >= E.rms.length || E.rms[b] < 30) return 'calm';
    if (SO && b >= SO[0] && b < SO[1]) return 'solo';
    if (E.rms[b] >= 93 || b % 4 === 0) return 'unison';
    if (E.hi[b] < 45) return 'groups';
    if (E.low[b] < 72) return 'call';
    return 'wave'; };
  // 한 나무의 한 안무 — [기울기(도), 뛰는 높이(px)]. q = 마디 안의 박(0 ~ NB), ph = 곡 처음부터의 박
  const move = (m, p, n, ph, q) => {
    const k = p.back ? .7 : 1;
    switch (m) {
      case 'wave': return [k * ((2.6 + (n % 3) * .5) * Math.sin(Math.PI * ph / 2 - n * .45) + .7 * Math.sin(Math.PI * ph + n)), 0];
      case 'unison': return [k * 4.4 * snap(Math.sin(Math.PI * q / 2)), k * jump(q, 2, 5)];
      case 'solo': return [k * 2.4 * snap(Math.sin(Math.PI * q / 2)), 0];
      case 'groups':
        if (p.back) return [1.9 * Math.sin(Math.PI * q), 0];
        return p.kind === 'pine' ? [4.6 * Math.sin(Math.PI * q / 4 + .3), 0] : [-1.2 * Math.sin(Math.PI * q / 2), jump(q, 2, 7)];
      case 'call': { const half = NB / 2, mine = (p.x < xm) === (fr(q / NB) < .5), f = fr(q / half), w = sm(f * 4) * sm((1 - f) * 4);
        return mine ? [k * 5 * w * snap(Math.sin(Math.PI * q)), k * w * jump(q, 2, 4)] : [0, 0]; }
      default: return [0, 0];
    }
  };
  let mix = 0, bi = 0, ki = 0, last = -1, kT = -9, kS = 0, front = false, mode = 'calm', dim = false;
  const tick = () => {
    const now = performance.now() / 1000, bg = window.__coverBgm;
    const on = !!(B && bg && !bg.paused && bg.volume > .01);
    mix += ((on ? 1 : 0) - mix) * .05;
    let ph = 0, env = 0, shake = 0, q = 0, m1 = 'calm', m0 = 'calm', u = 1, sp = 0, sq = 0;
    if (on) {
      const t = bg.currentTime;
      if (t < last) { bi = 0; ki = 0; kT = -9; }   // 되풀이 · 되감기
      last = t;
      while (bi < beats.length - 1 && beats[bi + 1] <= t) bi++;
      ph = bi + (t - beats[bi]) / ((beats[bi + 1] || beats[bi] + per0) - beats[bi]);   // 박 수(소수)
      while (ki < kicks.length && kicks[ki][0] <= t) { kT = kicks[ki][0]; kS = kicks[ki][1]; ki++; }
      const dt = t - kT;
      if (dt < 1) { env = (.45 + .55 * kS) * Math.exp(-dt / .13); shake = env * Math.sin(2 * Math.PI * 13 * dt); }
      const bar = Math.floor((ph - B0) / NB); q = ph - B0 - bar * NB; m1 = modeOf(bar); m0 = modeOf(bar - 1); u = sm(q / .5);
      if (SO) { sq = ph - B0 - SO[0] * NB; const len = (SO[1] - SO[0]) * NB;   // sq — 독무 시작부터의 박. 네 박 전에 나서고, 끝난 뒤 네 박에 걸쳐 돌아간다
        sp = sq < 0 ? sm((sq + 4) / 4) : sq < len ? 1 : 1 - sm((sq - len) / 4); }
    }
    mode = m1; sp *= mix;
    if ((sp > .3) !== front) { front = !front; svg.insertBefore(so.sway, front ? null : home); }   // 앞으로 나서면 맨 앞에 그린다
    const live = (m1 === 'calm' ? u : 0) + (m0 === 'calm' ? 1 - u : 0);   // 잔잔한 마디에서는 바람이 돌아온다
    trees.forEach((p, n) => {
      const back = p.back ? .7 : 1, sgn = n % 2 ? 1 : -1;   // 뒷줄(먼 나무)은 작게
      const wind = sgn * (1.2 + (n % 3) * .4) * Math.sin(now * Math.PI / (2.4 + (n % 4) * .5) + n);
      const a = move(m0, p, n, ph, q + NB), b = move(m1, p, n, ph, q);
      let rot = wind * (1 - mix * .75 * (1 - live)) + mix * (a[0] + (b[0] - a[0]) * u + sgn * shake * .5);
      let hop = mix * (a[1] + (b[1] - a[1]) * u), S = 1, flip = 1, my = 0, hit = 1;
      if (n === SOLO) {
        if (sp > 0) {
          let r = 0, h = 0;
          if (sp < 1) { r = 5 * Math.sin(2 * Math.PI * ph); h = jump(ph, 1, 4); }   // 걸어 나오고 들어가는 걸음
          else { const sb = Math.floor(sq / NB), c = sq - sb * NB;
            if (sb >= SO[1] - SO[0] - 1) { r = 11 * snap(Math.sin(Math.PI * c / 2)); h = jump(c, 2, 17); if (c >= 6) flip = Math.cos(2 * Math.PI * sm((c - 6) / 1.6)); }   // 마무리
            else if (sb % 3 === 0) { r = 8.5 * snap(Math.sin(Math.PI * c / 2)); h = jump(c, 2, 10); }
            else if (sb % 3 === 1) { r = 5 * Math.sin(Math.PI * c); h = jump(c, 2, 6); flip = Math.cos(2 * Math.PI * sm(fr(c / 4) * 1.25)); }
            else { r = 6 * snap(Math.sin(Math.PI * c / 4)) + 5 * Math.sin(2 * Math.PI * c); h = jump(c, 1, 5); } }
          rot += (r - rot) * sp; hop += (h - hop) * sp; S = 1 + .55 * sp; my = 16 * sp; hit = 1 + .8 * sp;
          lamp.setAttribute('cx', p.x.toFixed(1)); lamp.setAttribute('cy', (p.y + my + 2).toFixed(1));
          lamp.setAttribute('rx', (p.H * .42 * sp * (1 - hop / 90)).toFixed(1)); lamp.setAttribute('ry', (p.H * .055 * sp).toFixed(1));
        }
        p.sway.setAttribute('opacity', (.5 + .5 * sp).toFixed(2)); lamp.setAttribute('opacity', (.55 * sp).toFixed(2));
      } else if (sp > 0 || dim) p.sway.setAttribute('opacity', ((p.back ? .5 : 1) * (1 - .25 * sp)).toFixed(2));   // 독무 동안 백댄서는 옅어져 독무가 도드라진다(화면도 어두워진다 — 아래 shade)
      const sy = 1 - mix * env * .05 * back * hit, sx = 1 + mix * env * .028 * back * hit, dx = mix * shake * 1.3 * back;
      p.sway.setAttribute('transform', `translate(${(p.x + dx).toFixed(2)} ${(p.y + my - hop).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${(S * sx * flip).toFixed(4)} ${(S * sy).toFixed(4)}) translate(${(-p.x).toFixed(2)} ${(-p.y).toFixed(2)})`);
    });
    dim = sp > 0;
    squirrels(on && SO ? sq : -999, (SO ? SO[1] - SO[0] : 0) * NB, ph, env, mix, sp);
  };

  /* 절정의 무대 — 다람쥐 둘 · 쳇바퀴 네온 · 어두운 화면 · 스포트라이트(2026-11-29 사용자 지시, 같은 날 순서를 고침)
     '절정이 시작할 때 다람쥐가 먼저 나와 팝핀을 추다가, 소나무 독무가 등장할 때 화면을 조금 어둡게 하고, 다람쥐 둘은 지구를 도는 17색 원을 쳇바퀴처럼
      매우 빠르게 돌려 17색 네온이 빠르게 돌며 빛나고, 독무 소나무에 스포트라이트를 비추고, 다람쥐는 다시 O 로 들어간다.'
     모든 자세는 독무 시작부터의 박(sq) 하나로 정한다 — 되감기 · 되풀이에도 같은 화면이다. PRE = 독무 앞 네 마디(이 곡에서는 절정이 시작하는 17마디, 54.4초).
       −PRE−7 ~ −PRE−4박  SDGs 로고의 O 구멍에서 하나씩 고개를 내민다      −PRE−4 ~ −PRE박  깡충깡충 무대(독무 자리 양옆)로 뛰어간다
       −PRE ~ −5박        칼군무 팝핀 → 헤드스핀 → 팝핀(다른 자세) → 팝핀      −5 ~ 0박  지구본 둘레 띠 아래쪽으로 뛰어올라 탄다(소나무가 걸어 나오고 화면이 어두워진다)
       0 ~ 독무 끝         띠 안쪽 바닥에서 쳇바퀴를 달린다 — 띠가 두 박에 한 바퀴로 돌고 네온으로 빛난다(sdgGlobe.drive). 처음 · 끝 두 박은 가속 · 감속
       끝 ~ +4박          O 로 뛰어 돌아간다(화면이 밝아진다)      +4 ~ +5박  구멍으로 쏙 들어간다
     어둠(shade, z-index 5) — 화면을 덮는 어두운 막. 독무 소나무 위의 빛기둥과 지구본 둘레 띠 자리는 마스크로 뚫어 그곳만 밝다(스포트라이트 · 네온).
     다람쥐(top, z-index 6) — 막보다 위라 어두워지지 않고, 서명 줄 · 로고 앞을 지나간다. 음악이 꺼지면 모두 걷힌다. 지구본이 없으면(WebGL 없음) 다람쥐는 무대에 남아 춘다. */
  const sec = svg.parentNode, mark = sec.querySelector('.sdgmark'), gcv = sec.querySelector('canvas.sdgglobe');
  const layer = z => { const e = document.createElementNS(NS, 'svg'); e.setAttribute('class', 'cv-grove'); e.setAttribute('aria-hidden', 'true'); e.style.zIndex = z; sec.appendChild(e); return e; };
  const shade = layer(5), top = layer(6);
  grove.extra = [shade, top];
  const SQ = [-1, 1].map(side => {   // side — 독무 소나무의 왼쪽(−1) · 오른쪽(1). 그림은 오른쪽을 보고 서 있고 발끝이 원점이다
    const g = document.createElementNS(NS, 'g'); g.setAttribute('opacity', '0'); top.appendChild(g);
    g.innerHTML = '<g class="po">'
      + '<g class="tl"><path d="M-5-6C-27-2-32-34-13-41C-1-44 2-30-7-27C-16-23-14-11-5-11Z" fill="#c9772e"/><path d="M-9-10C-22-12-24-30-13-36" fill="none" stroke="#e7a45c" stroke-width="3" stroke-linecap="round"/></g>'
      + '<g class="ab"><path d="M0 0V8" stroke="#8a4a16" stroke-width="3.2" stroke-linecap="round"/></g>'
      + '<ellipse cx="0" cy="-13" rx="8" ry="11" fill="#b8651f"/><ellipse cx="3" cy="-11.5" rx="4.6" ry="7.6" fill="#f6dfb8"/>'
      + '<ellipse cx="3" cy="-2" rx="6.5" ry="3" fill="#8a4a16"/>'
      + '<g class="hd"><path d="M-5-32l1-8l5 5Z" fill="#8a4a16"/><circle cx="2" cy="-28" r="7.6" fill="#b8651f"/><ellipse cx="6" cy="-26" rx="4" ry="3.2" fill="#f6dfb8"/>'
      + '<circle cx="4.6" cy="-29.4" r="1.5" fill="#1b1b1b"/><circle cx="9.6" cy="-27" r="1.1" fill="#3a2414"/></g>'
      + '<g class="aa"><path d="M0 0V8" stroke="#9a5218" stroke-width="3.2" stroke-linecap="round"/></g></g>';
    const q = c => g.querySelector('.' + c);
    return { side, g, po: q('po'), tl: q('tl'), ab: q('ab'), aa: q('aa'), hd: q('hd') };
  });
  const lerp = (a, b, u) => a + (b - a) * u, PRE = 4 * NB;
  // 팝핀 자세 — 박마다 하나: [몸 기울기, 앞팔, 뒷팔(0 = 아래 · −90 = 앞 · −180 = 위), 머리 x, 세로 배율]
  const POP = [[[-14, -150, 20, -3, .9], [0, -90, -90, 0, 1.04], [14, 20, -150, 3, .9], [0, -60, -120, 0, 1.06]],
    [[0, -90, 90, 0, 1], [10, -180, 0, 2, .92], [0, 90, -90, 0, 1], [-10, 0, -180, -2, .92]]];
  let O = null, W = null, dark = null, warm = null, wheelOn = false, a0 = 0;
  function measure() {   // 로고의 O(767×400 그림에서 중심 (253, 309) · 안 반지름 50.8) · 지구본(캔버스 반폭 = 지구 반지름 × 1.25, 띠 = 1.062 ~ 1.13) · 어둠의 마스크
    const s = sec.getBoundingClientRect(), r = mark.getBoundingClientRect(), k = s.width / sec.offsetWidth || 1;
    O = { x: (r.left - s.left + r.width * 253 / 767) / k, y: (r.top - s.top + r.height * 309 / 400) / k, r: r.width * 50.8 / 767 / k };
    W = null;
    if (gcv && window.sdgGlobe && window.sdgGlobe.drive && gcv.classList.contains('ready')) { const c = gcv.getBoundingClientRect();
      W = { x: (c.left + c.width / 2 - s.left) / k, y: (c.top + c.height / 2 - s.top) / k, R: c.width / k / 2 / 1.25 }; }
    const gy = so.y + 18, ax = so.x - 80, f = v => v.toFixed(1), beam = `M${f(ax - 20)} -60H${f(ax + 20)}L${f(so.x + 140)} ${f(gy)}H${f(so.x - 140)}Z`;
    shade.innerHTML = '<defs><filter id="cvShadeBlur" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1800" height="1100"><feGaussianBlur stdDeviation="15"/></filter>'
      + '<mask id="cvShadeMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900"><rect width="1600" height="900" fill="#fff"/><g filter="url(#cvShadeBlur)">'
      + `<path d="${beam}" fill="#000"/><ellipse cx="${f(so.x)}" cy="${f(gy)}" rx="140" ry="28" fill="#000"/>`
      + (W ? `<circle cx="${f(W.x)}" cy="${f(W.y)}" r="${f(W.R * 1.12)}" fill="none" stroke="#000" stroke-width="${f(W.R * .2)}"/>` : '') + '</g></mask></defs>'
      + '<rect width="1600" height="900" fill="#020814" mask="url(#cvShadeMask)" opacity="0"/>'
      + `<g filter="url(#cvShadeBlur)" opacity="0"><path d="${beam}" fill="#ffe9a0"/><ellipse cx="${f(so.x)}" cy="${f(gy)}" rx="140" ry="28" fill="#ffe9a0"/></g>`;
    dark = shade.children[1]; warm = shade.children[2];
  }
  function squirrels(sq, len, ph, env, mix, sp) {
    const act = mark && sq > -PRE - 7.2 && sq < len + 5.2 && mix > .02, GL = window.sdgGlobe;
    if (!act) { if (O) { SQ.forEach(s => s.g.setAttribute('opacity', '0')); dark.setAttribute('opacity', '0'); warm.setAttribute('opacity', '0'); O = null; }
      if (wheelOn) { wheelOn = false; GL.drive(null); } return; }
    if (!O) measure();
    dark.setAttribute('opacity', (.5 * sp).toFixed(3)); warm.setAttribute('opacity', (.2 * sp).toFixed(3));
    if (W && sq > -.5 && sq < len + .6) {   // 쳇바퀴 — 두 박에 한 바퀴(시계 방향). 처음 두 박에 빨라지고 끝 두 박에 느려진다
      if (!wheelOn) { wheelOn = true; a0 = GL.ring(); }
      const s = Math.max(0, Math.min(len, sq)), w = Math.PI, d = s - len + 2;
      const th = s < 2 ? w * s * s / 4 : d < 0 ? w * (s - 1) : w * (len - 3) + w * (d - d * d / 4);
      GL.drive(a0 + th, sm(sq / 1.5) * (1 - sm((sq - len + 1) / 1.5)) * (1 + .5 * env) * mix);
    } else if (wheelOn) { wheelOn = false; GL.drive(null); }
    const gy = so.y + 22, oy = O.y + O.r * .9;   // 무대 바닥(독무 소나무 발치보다 조금 앞) · 구멍 안에 선 자리
    SQ.forEach((s, i) => {
      const hx = so.x + s.side * 60, lag = i * .5, phi = (i ? 1 : -1) * .13;   // phi — 쳇바퀴 맨 아래에서 벌어진 각
      const wx = W ? W.x + (W.R * 1.062 - 2) * Math.sin(phi) : hx, wy = W ? W.y + (W.R * 1.062 - 2) * Math.cos(phi) : gy;
      let x = hx, y = gy, hop = 0, S = 1.3, face = -s.side, flip = 1, tilt = 0, inv = 0, aa = -20, ab = 20, hdx = 0, sy = 1, op = 1, rg = 0, tail = 7 * Math.sin(Math.PI * ph);
      const run = v => { tilt = 14; aa = -90 + 50 * Math.sin(2 * Math.PI * ph * v); ab = -90 - 50 * Math.sin(2 * Math.PI * ph * v); tail = -18 + 10 * Math.sin(2 * Math.PI * ph * v); };
      if (sq < -PRE - 4) { const u = sm((sq + PRE + 7 - lag * 1.6) / 1.2);   // 고개 내밀기
        x = O.x; y = oy; S = .5 * u; op = u; face = -1; tilt = 9 * Math.sin(Math.PI * ph + i); aa = -150; ab = -150;
      } else if (sq < -PRE) { const u = sm((sq + PRE + 4 - lag * .3) / (4 - lag * .3));   // O → 무대
        x = lerp(O.x, hx, u); y = lerp(oy, gy, sm(u * 5)); S = lerp(.5, 1.3, sm(u * 4));
        if (u > 0 && u < 1) { hop = jump(ph, 1, 9) * sm(u * 8) * sm((1 - u) * 8); face = -1; run(1); }
      } else if (sq < -5 || (!W && sq < len)) {   // 무대의 춤
        const d = sq + PRE, sb = Math.floor(d / NB), c = d - sb * NB;
        if (sb % 2 === 0 || (W && sb === PRE / NB - 1)) {   // 칼군무 팝핀 — 박의 첫머리에 다음 자세로 딱 끊어 넘어가고 잔떨림이 남는다
          const T = POP[(sb >> 1) % 2], n = Math.floor(c), f = c - n, e = 1 - Math.exp(-f * 16), a = T[(n + 3) % 4], b = T[n % 4], jolt = Math.exp(-f * 9) * Math.sin(f * 44);
          tilt = lerp(a[0], b[0], e) + 2.5 * jolt; aa = lerp(a[1], b[1], e); ab = lerp(a[2], b[2], e); hdx = lerp(a[3], b[3], e) + jolt; sy = lerp(a[4], b[4], e);
          if (n % 4 === 3) hop = jump(c, 1, 6);
        } else {   // 헤드스핀 — 반 박에 물구나무, 한 박에 한 바퀴, 마디 끝 반 박에 일어선다
          const u = sm(c / .5) * (1 - sm((c - NB + .5) / .5));
          inv = 180 * u; flip = u > .5 ? Math.cos(2 * Math.PI * c) : 1; aa = lerp(-20, -175 + 14 * Math.sin(4 * Math.PI * c), u); ab = lerp(20, -185 - 14 * Math.sin(4 * Math.PI * c), u);
          tail = lerp(tail, 24 * Math.sin(4 * Math.PI * c), u); hop = -4 * u;
        }
      } else if (sq < 0) { const u = sm((sq + 5 - lag * .3) / (4.7 - lag * .3));   // 무대 → 쳇바퀴: 달리다 훌쩍 뛰어오른다
        x = lerp(hx, wx, u); y = lerp(gy, wy, u * u); hop = jump(ph, 1, 9) * sm(u * 8) * sm((1 - u) * 5) + 50 * Math.sin(Math.PI * u) * u; face = 1; rg = -phi * 57.3 * u; run(1);
      } else if (sq < len) {   // 쳇바퀴 달리기 — 띠가 빨라지는 만큼 발이 빨라진다
        x = wx; y = wy; rg = -phi * 57.3; face = 1; run(2); tilt = 20; hop = jump(ph + lag, .5, 4);
      } else { const u = sm((sq - len - lag * .3) / (4 - lag * .3)), gone = sq - len - 4;   // → O, 구멍으로 쏙
        x = lerp(wx, O.x, u); y = lerp(wy, oy, u); S = lerp(1.3, .5, sm((u - .55) / .45)); rg = -phi * 57.3 * (1 - u); face = O.x >= wx ? 1 : -1;
        if (u > 0 && u < 1) { hop = jump(ph, 1, 8) * sm(u * 8) * sm((1 - u) * 8) + 26 * Math.sin(Math.PI * u); run(1); }
        if (gone > 0) { const v = sm(gone); S = .5 * (1 - v); y = oy - 10 * Math.sin(Math.PI * Math.min(1, gone * 1.4)) * (1 - v); op = 1 - v * v; }
      }
      const k = S * (1 - env * .07 * mix) * sy, w = S * (1 + env * .04 * mix);
      s.g.setAttribute('opacity', (op * Math.min(1, mix * 1.5)).toFixed(2));
      s.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - hop).toFixed(1)}) rotate(${rg.toFixed(1)}) scale(${(w * face * flip).toFixed(3)} ${k.toFixed(3)})`);
      s.po.setAttribute('transform', `rotate(${(tilt + inv).toFixed(1)} 0 -20)`);
      s.tl.setAttribute('transform', `rotate(${tail.toFixed(1)} -6 -8)`);
      s.hd.setAttribute('transform', `translate(${hdx.toFixed(1)} 0)`);
      s.aa.setAttribute('transform', `translate(4 -19) rotate(${aa.toFixed(1)})`); s.ab.setAttribute('transform', `translate(1 -19) rotate(${ab.toFixed(1)})`);
    });
  }
  tick.state = () => ({ mix, mode, front });   // 점검용
  return tick;
}
