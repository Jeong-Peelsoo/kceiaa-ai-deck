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
    if (!['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;   // ↑ 는 배경음 볼륨만(2026-11-29 사용자 지시 — 표지 리셋에서 뺌)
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
  const isXmasDeck = !!window.createCoverChristmas;
  const trees = T.map(([kind, x, y, H, lean, back, ord], n) => {
    let sd = 1 + n * 7919; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);   // 나무마다 고정된 무작위(늘 같은 숲)
    const sway = el('g', { class: 'tr', opacity: back ? .5 : 1 }, svg), g = el('g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, sway);
    const parts = { trunk: [], br: [], leaf: [], snowAnchors: [], sway, treeG: g, x, y, ord, kind, back, H, lean };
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
        parts.snowAnchors.push({ x: cx, y: cy - rx * .2, rx, kind: 'pine' });
        if (isXmasDeck) {
          // 소나무 솔잎 덩어리 위에 포근하게 쌓인 눈 이불 (은은한 하늘빛 그림자 + 뽀얀 흰 눈)
          const sg = el('g', { class: 'tr-snow' }, p);
          el('path', {
            d: `M${(cx - rx * .76).toFixed(1)} ${(cy - rx * .11).toFixed(1)}Q${(cx - rx * .36).toFixed(1)} ${(cy - rx * .36).toFixed(1)} ${cx.toFixed(1)} ${(cy - rx * .30).toFixed(1)}`
              + `Q${(cx + rx * .38).toFixed(1)} ${(cy - rx * .37).toFixed(1)} ${(cx + rx * .76).toFixed(1)} ${(cy - rx * .11).toFixed(1)}`
              + `Q${(cx + rx * .42).toFixed(1)} ${(cy - rx * .04).toFixed(1)} ${cx.toFixed(1)} ${(cy - rx * .09).toFixed(1)}`
              + `Q${(cx - rx * .42).toFixed(1)} ${(cy - rx * .04).toFixed(1)} ${(cx - rx * .76).toFixed(1)} ${(cy - rx * .11).toFixed(1)}Z`,
            fill: '#dceeff', opacity: '.92'
          }, sg);
          el('path', {
            d: `M${(cx - rx * .68).toFixed(1)} ${(cy - rx * .15).toFixed(1)}Q${(cx - rx * .32).toFixed(1)} ${(cy - rx * .39).toFixed(1)} ${cx.toFixed(1)} ${(cy - rx * .33).toFixed(1)}`
              + `Q${(cx + rx * .34).toFixed(1)} ${(cy - rx * .40).toFixed(1)} ${(cx + rx * .68).toFixed(1)} ${(cy - rx * .15).toFixed(1)}`
              + `Q${(cx + rx * .30).toFixed(1)} ${(cy - rx * .12).toFixed(1)} ${cx.toFixed(1)} ${(cy - rx * .16).toFixed(1)}`
              + `Q${(cx - rx * .30).toFixed(1)} ${(cy - rx * .12).toFixed(1)} ${(cx - rx * .68).toFixed(1)} ${(cy - rx * .15).toFixed(1)}Z`,
            fill: '#ffffff', opacity: '.96'
          }, sg);
        }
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
        const tierG = isXmasDeck ? el('g', {}, g) : null;
        const leafPath = el('path', { d: d.replace(/-?\d+\.\d+/g, v => (+v).toFixed(1)), fill: i % 2 ? '#2a7049' : '#1d5a3c' }, tierG || g);
        parts.snowAnchors.push({ x: 0, y: yb - th * .52, rx: ww * .82, yb, ww, th, tier: i, kind: 'fir' });
        if (isXmasDeck) {
          // 잣나무 각 층 가지 끝과 경사면에 소복이 쌓인 눈
          const sw = ww * .78, yt = yb - th, ym = yb - th * .44;
          el('path', {
            d: `M${(-sw).toFixed(1)} ${ym.toFixed(1)}L0 ${yt.toFixed(1)}L${sw.toFixed(1)} ${ym.toFixed(1)}`
              + `Q${(sw * .55).toFixed(1)} ${(ym + th * .18).toFixed(1)} ${(sw * .22).toFixed(1)} ${(ym + th * .06).toFixed(1)}`
              + `Q0 ${(ym + th * .20).toFixed(1)} ${(-sw * .22).toFixed(1)} ${(ym + th * .06).toFixed(1)}`
              + `Q${(-sw * .55).toFixed(1)} ${(ym + th * .18).toFixed(1)} ${(-sw).toFixed(1)} ${ym.toFixed(1)}Z`,
            fill: '#e6f3ff', opacity: '.92', class: 'tr-snow'
          }, tierG);
          el('path', {
            d: `M${(-sw * .84).toFixed(1)} ${(ym - th * .06).toFixed(1)}L0 ${yt.toFixed(1)}L${(sw * .84).toFixed(1)} ${(ym - th * .06).toFixed(1)}`
              + `Q${(sw * .40).toFixed(1)} ${(ym + th * .08).toFixed(1)} 0 ${(ym + th * .04).toFixed(1)}`
              + `Q${(-sw * .40).toFixed(1)} ${(ym + th * .08).toFixed(1)} ${(-sw * .84).toFixed(1)} ${(ym - th * .06).toFixed(1)}Z`,
            fill: '#ffffff', opacity: '.96', class: 'tr-snow'
          }, tierG);
          parts.leaf.push(tierG);
        } else {
          parts.leaf.push(leafPath);
        }
      }
      const tip = el('path', { d: `M0 ${(-.97 * H).toFixed(1)}l${(-H * .05).toFixed(1)} ${(H * .14).toFixed(1)}h${(H * .1).toFixed(1)}Z`, fill: '#3c8a52' }, g);   // 꼭대기 순
      parts.leaf.push(tip);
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
     독무 절정 구간(COVER_BEAT.solo)에 뒷줄 소나무 한 그루(SOLO)가 네 박에 걸쳐 앞으로 걸어 나오며 의인화 소나무 춤꾼(머리 우듬지 · 눈썹과 표정 · 휘어지는 줄기 허리 ·
          어깨-팔꿈치-손목 솔가지 두 팔 · 골반-무릎-발목 뿌리 두 다리)으로 깨어나 스포트라이트를 받으며 현란하게 그루브를 탄다
          — 1마디 락킹 트월 · 포인트와 일렉트릭 부갈루 암·바디 웨이브 · 찰스턴 무릎 → 2마디 양방향 문워크 슬라이드 · 360도 스핀 · 토스탠드 프리즈
          → 3마디 힙합 러닝맨 · 크리스크로스 셔플 · 딥 스쿼트 업락 → 4마디 더블타임 하이프 킥 · 토네이도 더블 스핀 · 공중 스플릿 점프 · 슈퍼스타 피날레 포즈.
          나머지 나무는 은은한 실루엣 칼군무로 받치고, 끝나면 인사 뒤 네 박에 걸쳐 다시 소나무 모습으로 접히며 뒷줄 제자리로 돌아간다.
          음악이 꺼지면(Esc) 독무 중이어도 제자리로 돌아간다. */
function groveDance(trees) {
  const B = window.COVER_BEAT, beats = B ? B.beats : [], kicks = B ? B.kicks : [], per0 = B ? 60 / B.bpm : .4;
  const NB = B && B.bar ? B.bar.beats : 8, B0 = B && B.bar ? B.bar.first : 0, E = B && B.bars, SO = B && B.solo;
  const SOLO = 2, so = trees[SOLO], NS = 'http://www.w3.org/2000/svg';   // 독무 — 뒷줄 가운데 소나무
  const xs = trees.map(p => p.x).sort((a, b) => a - b), xm = (xs[5] + xs[6]) / 2;
  const home = so.sway.nextSibling, svg = so.sway.parentNode;
  const xmas = window.createCoverChristmas ? window.createCoverChristmas({ trees, so, svg, sec: svg.parentNode, NS, B, NB }) : null;
  const treeHits = xmas && B && B.treeKicks;
  let treeIndex = 0;
  const lamp = xmas ? null : document.createElementNS(NS, 'ellipse');   // 독무 발밑 조명
  if (lamp) { lamp.setAttribute('fill', '#ffd84d'); lamp.setAttribute('opacity', '0'); svg.insertBefore(lamp, svg.firstChild); }
  const soloRig = xmas ? null : createPineSolo(so, NS);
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
  let mix = 0, bi = 0, ki = 0, last = -1, kT = -9, kS = 0, front = false, mode = 'calm', dim = false, soloPose = null;
  // 렉 방지(2026-12-13): 크리스마스 장면에서 다 자란 나무는 그루마다 합성 층이다(CSS svg.xm-grown g.tr) — 같은 opacity 를 매 프레임 다시 쓰면 그 층을 다시 그릴 수 있어 값이 바뀔 때만 쓴다
  const setOp = (p, v) => { if (p.sway.getAttribute('opacity') !== v) p.sway.setAttribute('opacity', v); };
  const tick = () => {
    const now = performance.now() / 1000, bg = window.__coverBgm, ca = window.__coverAudio;
    const carolOn = !!(ca && ca.isCarol && ca.isCarol());
    const on = !!(B && bg && !bg.paused && bg.volume > .01);
    mix += ((on ? 1 : 0) - mix) * .05;
    let ph = 0, env = 0, shake = 0, bass = 0, q = 0, m1 = 'calm', m0 = 'calm', u = 1, sp = 0, sq = 0, kickHit = 0;
    if (on) {
      const t = bg.currentTime;
      if (t < last) { bi = 0; ki = 0; treeIndex = 0; kT = -9; }   // 되풀이 · 되감기
      last = t;
      while (bi < beats.length - 1 && beats[bi + 1] <= t) bi++;
      ph = bi + (t - beats[bi]) / ((beats[bi + 1] || beats[bi] + per0) - beats[bi]);   // 박 수(소수)
      while (ki < kicks.length && kicks[ki][0] <= t) {
        kT = kicks[ki][0]; kS = kicks[ki][1];
        if (t - kT < .28) kickHit = Math.max(kickHit, kS);
        ki++;
      }
      const dt = t - kT;
      if (dt < 1) { env = (.45 + .55 * kS) * Math.exp(-dt / .13); shake = env * Math.sin(2 * Math.PI * 13 * dt); }
      if (B.lo && B.fps) { const li = Math.min((B.lo.length >> 1) - 1, Math.max(0, (t * B.fps) | 0)); bass = (+B.lo.slice(li * 2, li * 2 + 2)) / 99; }
      const bar = Math.floor((ph - B0) / NB); q = ph - B0 - bar * NB; m1 = modeOf(bar); m0 = modeOf(bar - 1); u = sm(q / .5);
      if (SO) { sq = ph - B0 - SO[0] * NB; const len = (SO[1] - SO[0]) * NB;   // sq — 독무 시작부터의 박. 네 박 전에 나서고, 끝난 뒤 네 박에 걸쳐 돌아간다
        sp = sq < 0 ? sm((sq + 4) / 4) : sq < len ? 1 : 1 - sm((sq - len) / 4); }
    }
    mode = carolOn ? 'carol' : m1; sp = xmas ? 0 : sp * mix;
    if (!xmas && (sp > .3) !== front) { front = !front; svg.insertBefore(so.sway, front ? null : home); }   // 앞으로 나서면 맨 앞에 그린다
    const live = (m1 === 'calm' ? u : 0) + (m0 === 'calm' ? 1 - u : 0);   // 잔잔한 마디에서는 바람이 돌아온다
    const sLen = (SO ? SO[1] - SO[0] : 4) * NB;
    // 산타 안무는 기존 박자를 유지하고, 두 수종과 가지에서 떨어지는 눈만 실제 킥에 맞춘다.
    let treeEnv = env, treeShake = shake;
    if (treeHits && on) {
      kickHit = treeEnv = treeShake = 0;
      while (treeIndex < treeHits.length && treeHits[treeIndex][0] <= last) {
        const [at, strength] = treeHits[treeIndex++];
        if (last - at < .1) kickHit = strength;
      }
      if (treeIndex) {
        const [at, strength] = treeHits[treeIndex - 1];
        const age = last - at;
        // 첫 30 ms 동안 눌림을 유지하고 다음 연타 전에 복귀한다.
        treeEnv = Math.sqrt(strength) * Math.exp(-Math.max(0, age - .03) / .068);
        treeShake = treeEnv * Math.sin(2 * Math.PI * 10 * age);
      }
    }
    if (xmas && kickHit > .15 && xmas.onBassKick) xmas.onBassKick(kickHit);
    const xmRes = xmas ? xmas.update(on && SO ? sq : -999, sLen, ph, env, shake, bass, mix, now) : 0;
    const xmDim = typeof xmRes === 'object' ? (xmRes.dim || 0) : xmRes;
    const xmGrow = typeof xmRes === 'object' ? (xmRes.treeGrow || 0) : 0;
    const xmLift = typeof xmRes === 'object' ? !!xmRes.liftTrees : false;
    if (xmas) svg.style.zIndex = xmLift ? '6' : '';
    // 나무가 다 자라면(크기가 더 바뀌지 않으면) 그루마다 합성 층으로 둔다 — 덱 CSS 의 svg.xm-grown
    if (xmas && svg.classList.contains('xm-grown') !== (xmGrow >= .999)) svg.classList.toggle('xm-grown', xmGrow >= .999);
    if (window.attachCoverCinema && svg.classList.contains('christmas') !== xmLift) {
      svg.classList.toggle('christmas', xmLift);
      if (xmLift) svg.dispatchEvent(new Event('cover:christmas', { bubbles: true }));
    }
    trees.forEach((p, n) => {
      const back = p.back ? .7 : 1, sgn = n % 2 ? 1 : -1;   // 뒷줄(먼 나무)은 작게
      const wind = sgn * (1.2 + (n % 3) * .4) * Math.sin(now * Math.PI / (2.4 + (n % 4) * .5) + n);
      const a = move(m0, p, n, ph, q + NB), b = move(m1, p, n, ph, q);
      let rot = wind * (1 - mix * .75 * (1 - live)) + mix * (a[0] + (b[0] - a[0]) * u + sgn * treeShake * .5);
      let hop = mix * (a[1] + (b[1] - a[1]) * u), S = 1, flip = 1, my = 0, hit = 1;
      if (xmGrow > .001) {
        // 캐럴 피날레 — 소나무 · 잣나무가 더 크고 웅장한 크리스마스 트리로 자라며 잔잔한 겨울 바람에 살랑인다
        const growScale = p.back ? .32 : (p.kind === 'fir' ? .52 : .44);
        S = 1 + xmGrow * growScale;
        rot = wind * .65 * xmGrow + rot * (1 - xmGrow);
        hop *= 1 - xmGrow;
        hit *= 1 - xmGrow;
      }
      if (!xmas && n === SOLO) {
        if (sp > .004) {
          const morph = sm(sp / .34);   // 0 ~ .34 사이에서 일반 소나무 → 의인화 춤꾼으로 부드럽게 깨어난다
          soloPose = soloRig.update(sq, sLen, NB, ph, env, shake, bass, sp, morph);
          rot *= 1 - morph; hop *= 1 - morph; S = 1 + .58 * sp; my = 22 * sp; hit = 1 - .65 * morph;
          const lx = p.x + soloPose.stageX * S * .9;
          lamp.setAttribute('cx', lx.toFixed(1)); lamp.setAttribute('cy', (p.y + my + 3).toFixed(1));
          lamp.setAttribute('rx', (p.H * .48 * sp * (1 - Math.min(.45, soloPose.airY / 55))).toFixed(1)); lamp.setAttribute('ry', (p.H * .065 * sp).toFixed(1));
        } else {
          soloPose = null; soloRig.hide();
        }
        setOp(p, (.5 + .5 * sp).toFixed(2)); lamp.setAttribute('opacity', (.62 * sp).toFixed(2));
      } else if (xmas && (xmDim > 0 || xmGrow > 0 || dim)) {
        const baseOp = p.back ? (.5 + .30 * xmGrow) : 1;
        const dimAmt = xmDim * (1 - xmGrow);
        setOp(p, (baseOp * (1 - .38 * dimAmt)).toFixed(2));
      } else if (sp > 0 || dim) setOp(p, ((p.back ? .5 : 1) * (1 - .48 * sp)).toFixed(2));   // 독무 동안 백댄서는 더 은은해져 독무 소나무의 팔다리 동작이 선명히 읽힌다
      const sy = 1 - mix * treeEnv * .05 * back * hit, sx = 1 + mix * treeEnv * .028 * back * hit, dx = mix * treeShake * 1.3 * back * hit;
      p.sway.setAttribute('transform', `translate(${(p.x + dx).toFixed(2)} ${(p.y + my - hop).toFixed(2)}) rotate(${rot.toFixed(3)}) scale(${(S * sx * flip).toFixed(4)} ${(S * sy).toFixed(4)}) translate(${(-p.x).toFixed(2)} ${(-p.y).toFixed(2)})`);
    });
    dim = xmas ? (xmDim > 0 || xmGrow > 0) : sp > 0;
    if (!xmas) squirrels(on && SO ? sq : -999, sLen, ph, env, mix, sp);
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
  const shade = xmas ? null : layer(5), top = xmas ? null : layer(6);
  grove.extra = xmas ? xmas.layers : [shade, top];
  const SQ = xmas ? [] : [-1, 1].map(side => createSquirrelRig(side, top, NS));
  const lerp = (a, b, u) => a + (b - a) * u, PRE = 4 * NB;
  // 토이맨 · 킹터팅 칼군무 각도표 — [왼위팔, 왼아래팔, 오른위팔, 오른아래팔, 몸기울기, 머리x, 앉기] (0° = 아래, 음수 = 왼쪽, 양수 = 오른쪽, ±180° = 위)
  const TOY = [
    [-90, -180, 90, 180, 0, 0, 0], [-90, 0, 90, 0, 0, 0, 1.8], [-90, -180, 90, 0, 7, 2.4, .8], [-90, 0, 90, 180, -7, -2.4, .8],
    [-48, 88, 48, -88, 0, 0, 2.2], [-132, 136, 132, -136, 0, 0, 0], [-96, -22, 96, 22, 0, 2.2, 2.8], [-56, -158, 56, 158, 0, 0, -1]];
  const TUT = [
    [-90, -180, 90, 0, -5, -2.6, 1.2], [-90, 0, 90, 180, 5, 2.6, 1.2], [0, -90, 90, 180, -6, 2.4, 2.0], [-90, -180, 0, 90, 6, -2.4, 2.0],
    [-125, -90, 125, 90, 0, 0, .6], [-50, 90, 50, -90, 0, -2.5, 2.4], [-90, 90, 90, 180, 7, 2.6, 1.4], [-90, -180, 90, -90, -7, -2.6, 1.4]];
  let O = null, W = null, dark = null, warm = null, wheelOn = false, a0 = 0;
  function measure() {   // 로고의 O(767×400 그림에서 중심 (253, 309) · 안 반지름 50.8) · 지구본(캔버스 반폭 = 지구 반지름 × 1.25, 띠 = 1.062 ~ 1.13) · 어둠의 마스크 + 다람쥐 실사 털 그라데이션
    const s = sec.getBoundingClientRect(), r = mark.getBoundingClientRect(), k = s.width / sec.offsetWidth || 1;
    O = { x: (r.left - s.left + r.width * 253 / 767) / k, y: (r.top - s.top + r.height * 309 / 400) / k, r: r.width * 50.8 / 767 / k };
    W = null;
    if (gcv && window.sdgGlobe && window.sdgGlobe.drive && gcv.classList.contains('ready')) { const c = gcv.getBoundingClientRect();
      W = { x: (c.left + c.width / 2 - s.left) / k, y: (c.top + c.height / 2 - s.top) / k, R: c.width / k / 2 / 1.25 }; }
    const gy = so.y + 18, ax = so.x - 80, f = v => v.toFixed(1), beam = `M${f(ax - 20)} -60H${f(ax + 20)}L${f(so.x + 140)} ${f(gy)}H${f(so.x - 140)}Z`;
    shade.innerHTML = '<defs><filter id="cvShadeBlur" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1800" height="1100"><feGaussianBlur stdDeviation="15"/></filter>'
      + '<radialGradient id="sqFurBody" cx="38%" cy="30%" r="70%"><stop offset="0%" stop-color="#e79b4e"/><stop offset="52%" stop-color="#b8611e"/><stop offset="88%" stop-color="#7b390d"/><stop offset="100%" stop-color="#512206"/></radialGradient>'
      + '<radialGradient id="sqFurHead" cx="40%" cy="28%" r="70%"><stop offset="0%" stop-color="#edb268"/><stop offset="50%" stop-color="#be6722"/><stop offset="88%" stop-color="#7d3a0e"/><stop offset="100%" stop-color="#522306"/></radialGradient>'
      + '<linearGradient id="sqFurBelly" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#fffaf0"/><stop offset="62%" stop-color="#f6e0ba"/><stop offset="100%" stop-color="#dbb989"/></linearGradient>'
      + '<linearGradient id="sqFurTail" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f3b369"/><stop offset="44%" stop-color="#c66d24"/><stop offset="84%" stop-color="#833c0f"/><stop offset="100%" stop-color="#4f2106"/></linearGradient>'
      + '<linearGradient id="sqFurLimb" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#682f0b"/><stop offset="46%" stop-color="#c36d27"/><stop offset="100%" stop-color="#79370d"/></linearGradient>'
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
      const hx = so.x + s.side * 62, lag = i * .5, phi = (i ? 1 : -1) * .13;   // phi — 쳇바퀴 맨 아래에서 벌어진 각
      const wx = W ? W.x + (W.R * 1.062 - 2) * Math.sin(phi) : hx, wy = W ? W.y + (W.R * 1.062 - 2) * Math.cos(phi) : gy;
      // 기본 정면 자세(yaw = 0 정면, +π/2 오른쪽 측면, −π/2 왼쪽 측면, π 뒷면 — 어느 각도에서도 scaleX 납작해짐 없이 3D 원통 부피 유지)
      let x = hx, y = gy, hop = 0, S = 1.32, yaw = 0, rg = 0, op = 1, tilt = 0, inv = 0, spin = 0;
      let hipX = 0, crouch = 1 + .8 * Math.pow(Math.sin(Math.PI * ph), 2), chestPop = 0, hdx = 0, hdy = 0, hdTilt = 0;
      let laU = -32, laE = -55, raU = 32, raE = 55, lfx = -5.4, lfy = 0, rfx = 5.4, rfy = 0, tailWag = 8 * Math.sin(Math.PI * ph), brow = 0;
      const runPose = (v, dir) => {
        const w = Math.sin(2 * Math.PI * ph * v), c2 = Math.cos(2 * Math.PI * ph * v);
        yaw = dir * 1.52; tilt = dir * 15; crouch = 1.6 + 1.2 * Math.abs(w);
        laU = dir * (78 + 46 * w); laE = dir * (112 + 40 * w);
        raU = dir * (78 - 46 * w); raE = dir * (112 - 40 * w);
        lfx = dir * (-2 + 6.8 * -w); lfy = -4.8 * Math.max(0, -c2);
        rfx = dir * (-2 + 6.8 * w); rfy = -4.8 * Math.max(0, c2);
        tailWag = -dir * (14 + 9 * w); hdy = -1.2 * Math.abs(w);
      };
      if (sq < -PRE - 4) { const u = sm((sq + PRE + 7 - lag * 1.6) / 1.2);   // O 구멍에서 고개 내밀기(입체 3/4 정면)
        x = O.x; y = oy; S = .52 * u; op = u; yaw = -.52; tilt = 7 * Math.sin(Math.PI * ph + i);
        laU = -135; laE = -155; raU = 125; raE = 150; tailWag = 10 * Math.sin(Math.PI * ph);
      } else if (sq < -PRE) { const u = sm((sq + PRE + 4 - lag * .3) / (4 - lag * .3));   // O → 무대로 깡충깡충
        x = lerp(O.x, hx, u); y = lerp(oy, gy, sm(u * 5)); S = lerp(.52, 1.44, sm(u * 4));
        if (u > 0 && u < 1) { hop = jump(ph, 1, 9) * sm(u * 8) * sm((1 - u) * 8); runPose(1, -1); }
      } else if (sq < -5 || (!W && sq < len)) {   // 무대 위 칼군무 팝핀 · 입체 3D 헤드스핀(두 마리가 한 몸처럼 100% 칼각 동기화)
        S = 1.44;
        const d = sq + PRE, sb = Math.floor(d / NB), c = d - sb * NB;
        if (sb === 0) {   // 1마디 — 프레즈노 히트·락(0~4박) + 더블타임 토이맨·로봇 직각 칼군무(4~8박)
          if (c < 4) {
            const n = Math.floor(c), f = c - n, e = 1 - Math.exp(-f * 22), pop = Math.exp(-f * 10) * Math.sin(f * 52);
            const sgn = n % 2 ? 1 : -1, p0 = -sgn;
            const uS = lerp(p0, sgn, e);
            yaw = .22 * uS; hipX = 3.4 * uS; tilt = -7.5 * uS + 2.2 * pop; crouch = 2.4 + 1.8 * Math.exp(-f * 8);
            chestPop = 2.6 * Math.exp(-f * 7) + .8 * pop;
            laU = lerp(p0 < 0 ? -32 : -76, sgn < 0 ? -32 : -76, e); laE = lerp(p0 < 0 ? -28 : 88, sgn < 0 ? -28 : 88, e) + 5 * pop;
            raU = lerp(p0 > 0 ? 32 : 76, sgn > 0 ? 32 : 76, e); raE = lerp(p0 > 0 ? 28 : -88, sgn > 0 ? 28 : -88, e) - 5 * pop;
            lfx = -6.8 + (sgn > 0 ? -1.8 : .6); lfy = sgn > 0 ? -1.6 * Math.exp(-f * 5) : 0;
            rfx = 6.8 + (sgn < 0 ? 1.8 : -.6); rfy = sgn < 0 ? -1.6 * Math.exp(-f * 5) : 0;
            hdx = 2.8 * uS + 1.1 * pop; hdTilt = -6 * uS; brow = -7; tailWag = -11 * uS;
          } else {
            const u = c - 4, st = Math.min(7, Math.floor(u * 2)), f = u * 2 - st, e = 1 - Math.exp(-f * 26), pop = Math.exp(-f * 11) * Math.sin(f * 56);
            const A = TOY[(st + 7) % 8], B2 = TOY[st];
            laU = lerp(A[0], B2[0], e); laE = lerp(A[1], B2[1], e) + 4 * pop;
            raU = lerp(A[2], B2[2], e); raE = lerp(A[3], B2[3], e) - 4 * pop;
            tilt = lerp(A[4], B2[4], e) + 1.8 * pop; hdx = lerp(A[5], B2[5], e) + pop;
            crouch = 1.8 + lerp(A[6], B2[6], e); chestPop = 2.8 * Math.exp(-f * 9);
            yaw = .14 * (st % 2 ? 1 : -1); lfx = -6.6; rfx = 6.6; brow = -8;
            if (st === 7) hop = jump(u, .5, 6.5);
            tailWag = 10 * (st % 2 ? 1 : -1);
          }
        } else if (sb === 1 && W) {   // 2마디 — 진정한 입체 3D 비보이 헤드스핀(와이드 V-스플릿 → 피겨4 가속 스핀 → 킵업 프리즈)
          if (c < .65) {   // 물구나무 진입
            const u = sm(c / .65);
            inv = 180 * u; hop = 5 * Math.sin(Math.PI * u) - 2.4 * u; yaw = .5 * u;
            laU = lerp(-32, -135, u); laE = lerp(-55, -160, u); raU = lerp(32, 135, u); raE = lerp(55, 160, u);
            lfx = lerp(-6, -10.5, u); rfx = lerp(6, 10.5, u);
          } else if (c < 6.85) {   // 원통·구형 부피 그대로 360도 회전(앞배 → 옆코·볼 → 등 줄무늬·복슬꼬리 → 옆면 → 정면)
            const u = c - .65, tuck = sm((c - 3.9) / .55);
            inv = 180; hop = -2.5; spin = 1;
            // 전반(0.65~4.0박) 와이드 V-스플릿 1.25바퀴/박 → 후반(4.0~6.85박) 팔다리 모으며 2.1바퀴/박 가속!
            yaw = .5 + 2 * Math.PI * (1.25 * Math.min(u, 3.35) + 2.1 * Math.max(0, u - 3.35));
            laU = lerp(-72, -38, tuck); laE = lerp(42, 82, tuck);
            raU = lerp(72, 38, tuck); raE = lerp(-42, -82, tuck);
            lfx = lerp(-11.2, -3.2, tuck); lfy = lerp(1.5, -2.5, tuck);
            rfx = lerp(11.2, 6.8, tuck); rfy = lerp(1.5, 4.2, tuck);
            crouch = lerp(.5, 2.2, tuck); tailWag = 14 * Math.sin(yaw); brow = -6;
          } else {   // 킵업 스프링 점프 → 비보이 팔짱 프리즈 착지!
            const u = (c - 6.85) / 1.15, flipUp = sm(Math.min(1, u / .55)), lock = sm((u - .5) / .2);
            inv = 180 * (1 - flipUp); hop = 9.5 * Math.sin(Math.PI * Math.min(1, u / .62)) * (1 - lock * .8);
            yaw = -s.side * .28 * lock; tilt = -s.side * 6 * lock;
            crouch = 1.5 + 2.6 * lock * Math.exp(-Math.max(0, u - .55) * 6);
            chestPop = 3.2 * lock; laU = lerp(-120, -42, lock); laE = lerp(-140, 86, lock);
            raU = lerp(120, 42, lock); raE = lerp(140, -86, lock);
            lfx = -7.2; rfx = 7.2; brow = -9 * lock; tailWag = s.side * 12;
          }
        } else if (sb === 2) {   // 3마디 — 8분음표 킹터팅 칼군무(0~4박) + 두 마리 연결 도미노 웨이브(4~6박) + 스트로브 팝핀(6~8박)
          if (c < 4) {
            const st = Math.min(7, Math.floor(c * 2)), f = c * 2 - st, e = 1 - Math.exp(-f * 26), pop = Math.exp(-f * 11) * Math.sin(f * 54);
            const A = TUT[(st + 7) % 8], B2 = TUT[st];
            laU = lerp(A[0], B2[0], e); laE = lerp(A[1], B2[1], e) + 4 * pop;
            raU = lerp(A[2], B2[2], e); raE = lerp(A[3], B2[3], e) - 4 * pop;
            tilt = lerp(A[4], B2[4], e); hdx = lerp(A[5], B2[5], e) + 1.2 * pop;
            crouch = 1.6 + lerp(A[6], B2[6], e); chestPop = 2.6 * Math.exp(-f * 9);
            hipX = (st % 2 ? 2.6 : -2.6) * e; lfx = -6.8; rfx = 6.8; brow = -7; tailWag = (st % 2 ? -10 : 10);
          } else if (c < 6) {   // 왼쪽 다람쥐 → 오른쪽 다람쥐로 이어지는 크루 연결 일렉트릭 웨이브!
            const u = c - 4, off = i * 1.35, Wv = k => Math.sin(Math.PI * u * 2.4 - off - k * .65);
            yaw = .18 * Wv(2); hipX = 3.8 * Wv(3.2); crouch = 2.4 + 1.8 * Wv(4);
            chestPop = 3.2 * Math.max(0, Wv(2)); tilt = 6.5 * Wv(2.2);
            laU = -88 + 28 * Wv(0); laE = -92 + 42 * Wv(-.6);
            raU = 88 - 28 * Wv(3.4); raE = 92 - 42 * Wv(4.0);
            hdx = -2.8 * Wv(1.6); hdTilt = 7 * Wv(1.8); lfx = -7; rfx = 7; tailWag = 14 * Wv(4.5);
          } else {   // 4연타 스트로브 히트 업!
            const u = c - 6, st = Math.min(3, Math.floor(u * 2)), f = u * 2 - st, pop = Math.exp(-f * 10) * Math.sin(f * 58);
            const lv = st / 3;
            crouch = lerp(4.6, .6, lv) + 1.2 * Math.abs(pop); chestPop = 3.5 * Math.exp(-f * 8);
            laU = lerp(-42, -138, lv); laE = lerp(75, -162, lv) + 6 * pop;
            raU = lerp(42, 138, lv); raE = lerp(-75, 162, lv) - 6 * pop;
            if (st === 3) { hop = jump(u, .5, 5.5); rfy = -4.5; }
            hdx = 1.6 * pop; hdTilt = (st % 2 ? -7 : 7); lfx = -7; rfx = 7; brow = -9;
          }
        } else {   // 4마디 앞 3박(64.0~65.2초) — 칼군무 피날레 히트 뒤 중앙 독무 소나무를 가리키며 소개!
          const st = Math.min(2, Math.floor(c)), f = c - st, e = 1 - Math.exp(-f * 22), pop = Math.exp(-f * 10) * Math.sin(f * 50);
          if (st < 2) {
            const sgn = st % 2 ? 1 : -1;
            yaw = .24 * sgn; hipX = 3.2 * sgn; tilt = -7 * sgn; crouch = 2.2; chestPop = 3 * Math.exp(-f * 8);
            laU = sgn < 0 ? -135 : -48; laE = sgn < 0 ? -158 : 84;
            raU = sgn > 0 ? 135 : 48; raE = sgn > 0 ? 158 : -84;
            hdx = 2.4 * sgn + pop; lfx = -6.8; rfx = 6.8; brow = -7;
          } else {   // 두 마리가 안쪽(독무 소나무 자리)으로 몸을 틀며 멋지게 팔 뻗어 소개 포즈!
            const dir = -s.side;
            yaw = dir * .48 * e; tilt = -dir * 8 * e; hipX = -dir * 3 * e; crouch = 2.6; chestPop = 3.4;
            laU = dir < 0 ? -118 : -46; laE = dir < 0 ? -132 : 76;
            raU = dir > 0 ? 118 : 46; raE = dir > 0 ? 132 : -76;
            hdTilt = -dir * 8; brow = -5; tailWag = -dir * 13;
          }
        }
      } else if (sq < 0) { const u = sm((sq + 5 - lag * .3) / (4.7 - lag * .3));   // 무대 → 쳇바퀴: 달리다 훌쩍 뛰어오른다
        x = lerp(hx, wx, u); y = lerp(gy, wy, u * u); S = lerp(1.44, 1.32, u); hop = jump(ph, 1, 9) * sm(u * 8) * sm((1 - u) * 5) + 50 * Math.sin(Math.PI * u) * u;
        rg = -phi * 57.3 * u; runPose(1, 1);
      } else if (sq < len) {   // 쳇바퀴 달리기 — 띠가 빨라지는 만큼 네 발/두 발 도약이 빨라진다
        x = wx; y = wy; rg = -phi * 57.3; runPose(2, 1); tilt = 20; hop = jump(ph + lag, .5, 4);
      } else { const u = sm((sq - len - lag * .3) / (4 - lag * .3)), gone = sq - len - 4;   // → O, 구멍으로 쏙
        const dir = O.x >= wx ? 1 : -1;
        x = lerp(wx, O.x, u); y = lerp(wy, oy, u); S = lerp(1.32, .5, sm((u - .55) / .45)); rg = -phi * 57.3 * (1 - u); yaw = dir * 1.45;
        if (u > 0 && u < 1) { hop = jump(ph, 1, 8) * sm(u * 8) * sm((1 - u) * 8) + 26 * Math.sin(Math.PI * u); runPose(1, dir); }
        if (gone > 0) { const v = sm(gone); S = .5 * (1 - v); y = oy - 10 * Math.sin(Math.PI * Math.min(1, gone * 1.4)) * (1 - v); op = 1 - v * v; yaw = -.5; }
      }
      const k = S * (1 - env * .06 * mix), w = S * (1 + env * .035 * mix);
      s.g.setAttribute('opacity', (op * Math.min(1, mix * 1.5)).toFixed(2));
      s.g.setAttribute('transform', `translate(${x.toFixed(1)} ${(y - hop).toFixed(1)}) rotate(${rg.toFixed(1)}) scale(${w.toFixed(3)} ${k.toFixed(3)})`);
      s.render({ yaw, tilt, inv, spin, hipX, crouch, chestPop, hdx, hdy, hdTilt, laU, laE, raU, raE, lfx, lfy, rfx, rfy, tailWag, brow, env: env * mix, ph });
    });
  }
  tick.state = () => ({ mix, mode, front, solo: soloPose, xmas: xmas ? xmas.state() : null });   // 점검용
  return tick;
}

/* ── 실사풍 입체 3D 투영 다람쥐(2026-11-29 사용자 지시 — '다람쥐도 2d라서 헤드스핀할때 납작한 모습 보이는데 더 실사처럼하고 춤도 더 칼 군무 같은 팝핀 댄스 더 잘 추도록') ──
   scaleX 뒤집기(cos 0 에서 종이처럼 납작해짐)를 전혀 쓰지 않고, 구형 머리와 원통형 몸통 부피를 유지한 채 회전각(yaw)에 따라
   주둥이 · 볼주머니 · 윤기 있는 아몬드 눈 · 귀 끝 털술 · 크림색 배 · 다람쥐 등 줄무늬 5줄 · 복슬복슬한 S자 꼬리 · 2관절 팔다리가
   실제 앞뒤 가림 순서(z-order)를 바꾸며 돌아간다. */
function createSquirrelRig(side, parent, NS) {
  const el = (tag, at, p) => { const e = document.createElementNS(NS, tag); for (const a in at) e.setAttribute(a, at[a]); p.appendChild(e); return e; };
  const g = el('g', { opacity: '0' }, parent);
  const shd = el('ellipse', { cx: '0', cy: '1.6', rx: '9.5', ry: '2.5', fill: '#1f1408', opacity: '.28' }, g);
  const spinG = el('ellipse', { cx: '0', cy: '1.3', rx: '13.5', ry: '2.8', fill: 'none', stroke: '#ffd98e', 'stroke-width': '1.35', 'stroke-dasharray': '14 9 8 11', 'stroke-linecap': 'round', opacity: '0' }, g);

  const po = el('g', { class: 'po' }, g);
  const tailBack = el('g', {}, po), limbBack = el('g', {}, po), bodyG = el('g', {}, po), headG = el('g', {}, po), limbFront = el('g', {}, po), tailFront = el('g', {}, po);

  // 복슬복슬한 다층 실사 꼬리(어느 각도에서도 최소 두께 12 이상 유지 — 절대 납작해지지 않는다)
  const tlG = el('g', {}, tailBack);
  const tlOuter = el('path', { fill: 'url(#sqFurTail)', stroke: '#4a2006', 'stroke-width': '.95', 'stroke-linejoin': 'round' }, tlG);
  const tlMid = el('path', { fill: 'none', stroke: '#eba659', 'stroke-width': '3.4', 'stroke-linecap': 'round', opacity: '.65' }, tlG);
  const tlTip = el('circle', { r: '4.4', fill: '#f6c382', opacity: '.55' }, tlG);

  const mkLeg = sgn => {
    const lg = el('g', {}, limbFront);
    const lo = el('path', { fill: 'none', stroke: '#431c05', 'stroke-width': '6.0', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
    const lm = el('path', { fill: 'none', stroke: 'url(#sqFurLimb)', 'stroke-width': '4.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
    const paw = el('ellipse', { rx: '4.3', ry: '1.9', fill: '#6e320c', stroke: '#3b1804', 'stroke-width': '.8' }, lg);
    return { sgn, g: lg, lo, lm, paw, front: true };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // 몸통(입체 밤갈색 털 + 크림색 가슴·배 + 등 줄무늬 5줄)
  const torso = el('ellipse', { cy: '-12.6', rx: '8', ry: '10.8', fill: 'url(#sqFurBody)', stroke: '#471e05', 'stroke-width': '.9' }, bodyG);
  const belly = el('ellipse', { cy: '-12', rx: '5', ry: '7.8', fill: 'url(#sqFurBelly)' }, bodyG);
  const chestTuft = el('path', { d: 'M-3.2-18.8Q0-16.5 3.2-18.8Q1.6-15.8 0-16.2Q-1.6-15.8-3.2-18.8Z', fill: '#fffaf0', opacity: '.85' }, bodyG);
  const stripes = el('g', { opacity: '0' }, bodyG);
  const stDark = [-1, 0, 1].map(() => el('path', { fill: 'none', stroke: '#2b1103', 'stroke-width': '1.7', 'stroke-linecap': 'round' }, stripes));
  const stLight = [-1, 1].map(() => el('path', { fill: 'none', stroke: '#f3d49b', 'stroke-width': '1.2', 'stroke-linecap': 'round' }, stripes));

  const mkArm = sgn => {
    const ag = el('g', {}, limbFront);
    const ao = el('path', { fill: 'none', stroke: '#3e1904', 'stroke-width': '5.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
    const am = el('path', { fill: 'none', stroke: 'url(#sqFurLimb)', 'stroke-width': '4.1', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
    const ah = el('path', { fill: 'none', stroke: '#f0b675', 'stroke-width': '1.15', 'stroke-linecap': 'round', opacity: '.75' }, ag);
    const paw = el('circle', { r: '2.4', fill: '#5c2809', stroke: '#f2c894', 'stroke-width': '.65' }, ag);
    return { sgn, g: ag, ao, am, ah, paw, front: true };
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // 입체 머리(뒷귀 · 두개골 · 앞귀 · 볼주머니 · 주둥이 · 코 · 수염 · 윤기 있는 두 눈 · 눈썹)
  const hd = el('g', {}, headG);
  const earBackG = el('g', {}, hd);
  const skull = el('ellipse', { cx: '0', cy: '0', rx: '7.9', ry: '7.4', fill: 'url(#sqFurHead)', stroke: '#471e05', 'stroke-width': '.9' }, hd);
  const headStripe = el('path', { d: 'M0-6.8V-1.5', fill: 'none', stroke: '#3a1805', 'stroke-width': '1.5', 'stroke-linecap': 'round', opacity: '.55' }, hd);
  const earFrontG = el('g', {}, hd);
  const mkEar = sgn => {
    const eg = el('g', {}, earFrontG);
    el('path', { d: 'M-2.4 1.2C-3-3.2-1.2-6.4.4-6.8C2-6.2 2.8-2.8 2.2 1.2Z', fill: '#8a4112', stroke: '#3d1904', 'stroke-width': '.8' }, eg);
    const inn = el('path', { d: 'M-1.1.6C-1.4-2-.5-4.2.3-4.5C1.1-4 1.4-1.8 1 .6Z', fill: '#dfa085' }, eg);
    el('path', { d: 'M.3-6.6L.7-8.4M-.2-6.4L-.4-7.9', fill: 'none', stroke: '#4a2006', 'stroke-width': '.85', 'stroke-linecap': 'round' }, eg);
    return { sgn, g: eg, inn, front: true };
  };
  const earL = mkEar(-1), earR = mkEar(1);

  const faceG = el('g', {}, hd);
  const cheekL = el('ellipse', { rx: '3.2', ry: '2.5', fill: '#f6dfc0', opacity: '.92' }, faceG);
  const cheekR = el('ellipse', { rx: '3.2', ry: '2.5', fill: '#f6dfc0', opacity: '.92' }, faceG);
  const snout = el('ellipse', { rx: '3.5', ry: '2.7', fill: '#f7e4c8' }, faceG);
  const mouth = el('path', { fill: 'none', stroke: '#4a2006', 'stroke-width': '1.0', 'stroke-linecap': 'round' }, faceG);
  const nose = el('ellipse', { rx: '1.35', ry: '1.0', fill: '#261209' }, faceG);
  const whisk = el('path', { fill: 'none', stroke: '#5a351e', 'stroke-width': '.55', 'stroke-linecap': 'round', opacity: '.7' }, faceG);
  const mkEye = sgn => {
    const eg = el('g', {}, faceG);
    const eb = el('ellipse', { rx: '1.85', ry: '2.1', fill: '#140c07', stroke: '#f7e4c8', 'stroke-width': '.45' }, eg);
    el('circle', { cx: '-.52', cy: '-.68', r: '.62', fill: '#ffffff' }, eg);
    el('circle', { cx: '.45', cy: '.58', r: '.28', fill: '#ffffff', opacity: '.8' }, eg);
    const br = el('path', { d: 'M-2.1-2.5Q0-3.2 2.1-2.3', fill: 'none', stroke: '#2f1203', 'stroke-width': '1.25', 'stroke-linecap': 'round' }, eg);
    return { sgn, g: eg, eb, br };
  };
  const eyeL = mkEye(-1), eyeR = mkEye(1);

  const D2R = Math.PI / 180;
  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  function ik2(ox, oy, tx, ty, l1, l2, bend) {
    let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || .001;
    const mn = Math.abs(l1 - l2) + .3, mx = l1 + l2 - .1;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } else if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
    const ux = dx / d, uy = dy / d;
    return [ox + a * ux - h * uy, oy + a * uy + h * ux, ox + dx, oy + dy];
  }
  let tlInFront = false;

  function render(P) {
    const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
    const bx = P.hipX, by = -12.4 + P.crouch * .65;
    po.setAttribute('transform', `rotate(${(P.tilt + P.inv).toFixed(1)} 0 -19.2)`);

    // 바닥 그림자 & 헤드스핀 원근 수평 회전 링
    shd.setAttribute('rx', (9.5 - P.spin * 2.2).toFixed(1));
    if (P.spin > .05) {
      spinG.setAttribute('opacity', (.8 * P.spin).toFixed(2));
      spinG.setAttribute('stroke-dashoffset', (-P.yaw * 14).toFixed(1));
    } else spinG.setAttribute('opacity', '0');

    // 앞뒤 깊이 정렬(꼬리 · 다리 · 팔 · 귀)
    const wantTlFront = cy < -.12;
    if (wantTlFront !== tlInFront) { tlInFront = wantTlFront; (wantTlFront ? tailFront : tailBack).appendChild(tlG); }
    [legL, legR].forEach(lg => { const wf = lg.sgn * sy >= -.12; if (wf !== lg.front) { lg.front = wf; (wf ? limbFront : limbBack).appendChild(lg.g); } });
    [armL, armR].forEach(ag => { const wf = ag.sgn * sy >= -.08; if (wf !== ag.front) { ag.front = wf; (wf ? limbFront : limbBack).appendChild(ag.g); } });

    // 입체 복슬 꼬리 — 측면에서는 S자 곡선으로 뻗고, 정면·후면에서도 풍성한 깃털 폭(±6.4)을 유지한다
    const tx0 = bx - sy * 4.8, ty0 = by + 4.8;
    const reach = -sy * 14.5 + (Math.abs(sy) < .35 ? (side * 3.5 + P.tailWag * .28) : P.tailWag * .18);
    const tw = 6.2 + 1.8 * Math.abs(sy);
    const c1x = tx0 + reach * .95, c1y = ty0 - 13, tipX = tx0 + reach * .68, tipY = ty0 - 27.5;
    tlOuter.setAttribute('d', `M${(tx0 - 2.6).toFixed(1)} ${ty0.toFixed(1)}C${(c1x - tw).toFixed(1)} ${(c1y + 2).toFixed(1)} ${(tipX - tw * .95).toFixed(1)} ${(tipY + 5).toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)}`
      + `C${(tipX + tw * .95).toFixed(1)} ${(tipY + 5).toFixed(1)} ${(c1x + tw * .82).toFixed(1)} ${(c1y + 3).toFixed(1)} ${(tx0 + 2.6).toFixed(1)} ${ty0.toFixed(1)}Z`);
    tlMid.setAttribute('d', `M${tx0.toFixed(1)} ${(ty0 - 2).toFixed(1)}Q${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tipX.toFixed(1)} ${(tipY + 2.5).toFixed(1)}`);
    tlTip.setAttribute('cx', tipX.toFixed(1)); tlTip.setAttribute('cy', (tipY + 3.6).toFixed(1));

    // 원통형 몸통 · 크림색 배 · 다람쥐 등 줄무늬 5줄
    const trx = 7.9 - .45 * Math.abs(sy) + P.chestPop * .22, try0 = 10.6 - P.crouch * .28 + P.chestPop * .18;
    torso.setAttribute('cx', bx.toFixed(1)); torso.setAttribute('cy', by.toFixed(1));
    torso.setAttribute('rx', trx.toFixed(2)); torso.setAttribute('ry', try0.toFixed(2));
    if (cy > -.28) {
      const bv = sm((cy + .28) / .45);
      belly.setAttribute('display', ''); chestTuft.setAttribute('display', '');
      belly.setAttribute('cx', (bx + sy * 3.9).toFixed(1)); belly.setAttribute('cy', (by + .5).toFixed(1));
      belly.setAttribute('rx', Math.max(.9, 5.1 * Math.max(.18, cy + .22)).toFixed(2)); belly.setAttribute('ry', (try0 * .74).toFixed(2));
      belly.setAttribute('opacity', bv.toFixed(2));
      chestTuft.setAttribute('transform', `translate(${(bx + sy * 3.6).toFixed(1)} ${(by + 12.2 - try0 * .62).toFixed(1)}) scale(${Math.max(.3, bv).toFixed(2)} 1)`);
    } else { belly.setAttribute('display', 'none'); chestTuft.setAttribute('display', 'none'); }

    if (cy < .38) {   // 측면 ~ 뒷면에서 자연스럽게 돌아 나오는 다람쥐 등 줄무늬!
      const sv = sm((.38 - cy) / .55), scx = bx - sy * 4.2, spW = Math.max(.35, -cy + .35);
      stripes.setAttribute('opacity', sv.toFixed(2));
      stDark.forEach((p, idx) => { const dx = (idx - 1) * 2.5 * spW;
        p.setAttribute('d', `M${(scx + dx).toFixed(1)} ${(by - try0 * .72).toFixed(1)}Q${(scx + dx - sy * 1.1).toFixed(1)} ${by.toFixed(1)} ${(scx + dx).toFixed(1)} ${(by + try0 * .68).toFixed(1)}`); });
      stLight.forEach((p, idx) => { const dx = (idx ? 1.25 : -1.25) * spW;
        p.setAttribute('d', `M${(scx + dx).toFixed(1)} ${(by - try0 * .66).toFixed(1)}Q${(scx + dx - sy * 1.1).toFixed(1)} ${by.toFixed(1)} ${(scx + dx).toFixed(1)} ${(by + try0 * .62).toFixed(1)}`); });
    } else stripes.setAttribute('opacity', '0');

    // 두 뒷다리(2관절 IK + 긴 다람쥐 발)
    const drawLeg = (lg, fx0, fy0) => {
      const ox = bx + lg.sgn * 4.6 * cy, oy = by + 6.4;
      const fx = fx0 * (Math.abs(cy) * .65 + .35) + sy * (Math.abs(cy) < .4 ? fx0 * .55 : 0), fy = fy0 - 1.4;
      const bend = Math.abs(sy) > .38 ? -Math.sign(sy) * .85 : lg.sgn * .55;
      const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 8.6, 8.2, bend);
      const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
      lg.lo.setAttribute('d', d); lg.lm.setAttribute('d', d);
      const px = ex + (Math.abs(sy) > .35 ? Math.sign(sy) * 2.2 : lg.sgn * 1.1);
      lg.paw.setAttribute('cx', px.toFixed(1)); lg.paw.setAttribute('cy', (ey + .6).toFixed(1));
    };
    drawLeg(legL, P.lfx, P.lfy); drawLeg(legR, P.rfx, P.rfy);

    // 두 팔(어깨 → 팔꿈치 → 앞발, 팝핀 · 터팅 직각 각도 표현)
    const drawArm = (ag, uDeg, eDeg) => {
      const sx0 = bx + ag.sgn * 6.5 * cy + sy * 1.2, sy0 = by - 6.6 - P.chestPop * .35;
      const uR = uDeg * D2R, eR = eDeg * D2R;
      const projX = Math.abs(cy) * .72 + .28;
      const ex = sx0 + 9.0 * Math.sin(uR) * (P.spin > .2 ? projX : 1) + (P.spin > .2 ? sy * 2.5 : 0), ey = sy0 + 9.0 * Math.cos(uR);
      const wx = ex + 8.6 * Math.sin(eR) * (P.spin > .2 ? projX : 1) + (P.spin > .2 ? sy * 1.8 : 0), wy = ey + 8.6 * Math.cos(eR);
      const d = `M${sx0.toFixed(1)} ${sy0.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${wx.toFixed(1)} ${wy.toFixed(1)}`;
      ag.ao.setAttribute('d', d); ag.am.setAttribute('d', d);
      ag.ah.setAttribute('d', `M${(sx0 + .4).toFixed(1)} ${(sy0 - .5).toFixed(1)}L${(ex + .4).toFixed(1)} ${(ey - .5).toFixed(1)}L${(wx + .3).toFixed(1)} ${(wy - .4).toFixed(1)}`);
      ag.paw.setAttribute('cx', wx.toFixed(1)); ag.paw.setAttribute('cy', wy.toFixed(1));
    };
    drawArm(armL, P.laU, P.laE); drawArm(armR, P.raU, P.raE);

    // 입체 머리 · 회전 귀 · 볼주머니 · 주둥이 · 윤기 눈
    const hcx = bx + P.hdx + sy * 1.1, hcy = by - 15.2 + P.hdy - P.chestPop * .25;
    hd.setAttribute('transform', `translate(${hcx.toFixed(1)} ${hcy.toFixed(1)}) rotate(${P.hdTilt.toFixed(1)})`);
    headStripe.setAttribute('transform', `translate(${(-sy * 2.6).toFixed(1)} 0)`);
    [earL, earR].forEach(er => {
      const a = P.yaw + er.sgn * .64, es = Math.sin(a), ec = Math.cos(a), wf = ec >= -.15;
      if (wf !== er.front) { er.front = wf; (wf ? earFrontG : earBackG).appendChild(er.g); }
      er.g.setAttribute('transform', `translate(${(5.3 * es).toFixed(1)} ${(-5.6 - .7 * ec).toFixed(1)}) rotate(${(er.sgn * 14 * cy + sy * 8).toFixed(1)})`);
      er.inn.setAttribute('opacity', Math.max(0, ec).toFixed(2));
    });

    if (cy > -.24) {
      const fv = sm((cy + .24) / .35);
      faceG.setAttribute('display', ''); faceG.setAttribute('opacity', fv.toFixed(2));
      const mx = sy * 5.2, nx = sy * 7.2;
      cheekL.setAttribute('cx', (-3.5 * cy + sy * 3.8).toFixed(1)); cheekL.setAttribute('cy', '2.1');
      cheekR.setAttribute('cx', (3.5 * cy + sy * 3.8).toFixed(1)); cheekR.setAttribute('cy', '2.1');
      snout.setAttribute('cx', mx.toFixed(1)); snout.setAttribute('cy', '1.6');
      snout.setAttribute('rx', (3.4 - .4 * Math.abs(sy)).toFixed(2));
      nose.setAttribute('cx', nx.toFixed(1)); nose.setAttribute('cy', '.7');
      mouth.setAttribute('d', `M${(mx - 1.4).toFixed(1)} 2.8Q${mx.toFixed(1)} 4.1 ${(mx + 1.5).toFixed(1)} 2.7`);
      whisk.setAttribute('d', `M${(mx - 2.6).toFixed(1)} 1.8L${(mx - 7.8).toFixed(1)} .9M${(mx - 2.6).toFixed(1)} 2.5L${(mx - 7.5).toFixed(1)} 2.8`
        + `M${(mx + 2.6).toFixed(1)} 1.8L${(mx + 7.8).toFixed(1)} .9M${(mx + 2.6).toFixed(1)} 2.5L${(mx + 7.5).toFixed(1)} 2.8`);
      [eyeL, eyeR].forEach(ey => {
        const a = P.yaw + ey.sgn * .48, es = Math.sin(a), ec = Math.cos(a);
        if (ec > -.08) {
          ey.g.setAttribute('display', '');
          ey.g.setAttribute('transform', `translate(${(5.8 * es).toFixed(2)} -1.1)`);
          ey.eb.setAttribute('rx', (1.85 * Math.max(.48, ec)).toFixed(2));
          ey.br.setAttribute('transform', `rotate(${(ey.sgn * P.brow).toFixed(1)})`);
        } else ey.g.setAttribute('display', 'none');
      });
    } else faceG.setAttribute('display', 'none');
  }

  return { side, g, render };
}

/* ── 독무 의인화 소나무(2026-11-29 사용자 지시 — '솔로 춤출 때 더 사람처럼 의인화하여 음악에 맞춰 팔다리와 머리가 현란하고 디테일하게 그루브 타면서 춤추게') ──
   평소에는 뒷줄 소나무(so.treeG) 그대로 서 있다가, 독무 4박 전에 걸어 나올 때 뿌리가 두 다리(허벅지 · 정강이 · 솔잎 발목 · 나무뿌리 부츠)로 갈라지고,
   옆가지가 두 팔(어깨 · 팔꿈치 · 손목 · 솔잎 소매 · 세 갈래 나뭇가지 손가락)로 펼쳐지며, S자 붉은 소나무 줄기는 유연한 척추 · 가슴 · 골반이 되고,
   우듬지는 3단 솔잎 구름 머리와 송진빛 나무 얼굴(솔잎 눈썹 · 눈동자 · 윙크 · 표정 입)로 깨어난다.
   모든 관절은 독무 박(sq) · 곡 박(ph) · 베이스 연속 세기(COVER_BEAT.lo) · 킥 타격(env · shake)의 순수 함수라 어느 시각으로 건너뛰어도 같은 자세다. */
function createPineSolo(so, NS) {
  const el = (tag, at, parent) => { const e = document.createElementNS(NS, tag); for (const a in at) e.setAttribute(a, at[a]); parent.appendChild(e); return e; };
  let sd = 9377; const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
  const pad = (parent, cx, cy, rx, rim) => {   // 한국 소나무 구름 솔잎 덩어리(숲과 같은 4단 색 + 스포트라이트 림 하이라이트)
    const g = el('g', {}, parent);
    const row = (m, dy, sx, sy, col, sp) => { for (let i = 0; i < m; i++) {
      const f = m === 1 ? 0 : i / (m - 1) * 2 - 1;
      el('ellipse', { cx: (cx + f * rx * sp + (rnd() - .5) * rx * .1).toFixed(1), cy: (cy + dy * rx + (rnd() - .5) * rx * .05 + Math.abs(f) * rx * .06).toFixed(1),
        rx: (rx * sx * (.88 + rnd() * .24)).toFixed(1), ry: (rx * sy * (.88 + rnd() * .24)).toFixed(1), fill: col }, g); } };
    row(5, .07, .37, .23, '#183f23', .72);
    row(4, -.05, .33, .20, '#2b6b3a', .60);
    row(3, -.16, .25, .14, '#4c9f38', .46);
    row(2, -.24, .14, .07, '#8cc63f', .34);
    if (rim) el('ellipse', { cx: (cx - rx * .12).toFixed(1), cy: (cy - rx * .27).toFixed(1), rx: (rx * .18).toFixed(1), ry: (rx * .055).toFixed(1), fill: '#c8f560', opacity: '.65' }, g);
    return g;
  };

  const root = el('g', { class: 'pine-solo', transform: `translate(${so.x.toFixed(1)} ${so.y.toFixed(1)})`, display: 'none' }, so.sway);
  const shdG = el('g', {}, root), backG = el('g', {}, root), torsoG = el('g', {}, root), headG = el('g', {}, root), frontG = el('g', {}, root), fxG = el('g', {}, root);
  const shL = el('ellipse', { cy: '2', rx: '9', ry: '2.6', fill: '#241908', opacity: '.28' }, shdG);
  const shR = el('ellipse', { cy: '2', rx: '9', ry: '2.6', fill: '#241908', opacity: '.28' }, shdG);

  const mkLeg = side => {
    const g = el('g', {}, frontG);
    const lo = el('path', { fill: 'none', stroke: '#2c1308', 'stroke-width': '9.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const lm = el('path', { fill: 'none', stroke: '#7b3f25', 'stroke-width': '6.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const lh = el('path', { fill: 'none', stroke: '#a85c39', 'stroke-width': '2.1', 'stroke-linecap': 'round' }, g);
    const kn = el('circle', { r: '3.5', fill: '#5e2e19', stroke: '#9e5433', 'stroke-width': '1' }, g);
    const cf = pad(g, 0, 0, 7.6, false);
    const ft = el('g', {}, g);
    el('path', { d: 'M-3.6-2.2C-4.4 1-3.4 3.2-1 3.2L8 3.2C10.5 3.2 10.8.5 8.2-.7L2.4-2.5Z', fill: '#562814', stroke: '#261006', 'stroke-width': '1.3' }, ft);
    el('path', { d: 'M.6 1.5H7.5', fill: 'none', stroke: '#a85c39', 'stroke-width': '1.5', 'stroke-linecap': 'round' }, ft);
    return { side, g, lo, lm, lh, kn, cf, ft, front: true };
  };
  const legL = mkLeg(-1), legR = mkLeg(1);

  // 척추 · 가슴 · 솔잎 허리춤
  const spOut = el('path', { fill: 'none', stroke: '#2c1308', 'stroke-width': '16.8', 'stroke-linecap': 'round' }, torsoG);
  const spBody = el('path', { fill: 'none', stroke: '#7b3f25', 'stroke-width': '13.6', 'stroke-linecap': 'round' }, torsoG);
  const spChest = el('path', { fill: 'none', stroke: '#874629', 'stroke-width': '15.4', 'stroke-linecap': 'round' }, torsoG);
  const spHi = el('path', { fill: 'none', stroke: '#ad613d', 'stroke-width': '3.8', 'stroke-linecap': 'round' }, torsoG);
  const bark = [0, 1, 2].map(() => el('path', { fill: 'none', stroke: '#4d2310', 'stroke-width': '1.5', 'stroke-linecap': 'round' }, torsoG));
  const sash = el('g', {}, torsoG); pad(sash, 0, 2, 16.5, true);

  const mkArm = side => {
    const g = el('g', {}, frontG);
    const ao = el('path', { fill: 'none', stroke: '#2c1308', 'stroke-width': '8.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const am = el('path', { fill: 'none', stroke: '#7b3f25', 'stroke-width': '5.5', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
    const ah = el('path', { fill: 'none', stroke: '#ad613d', 'stroke-width': '1.8', 'stroke-linecap': 'round' }, g);
    const ek = el('circle', { r: '3', fill: '#5e2e19', stroke: '#9e5433', 'stroke-width': '.9' }, g);
    const p1 = pad(g, 0, 0, 9.5, false), p2 = pad(g, 0, 0, 8.2, true);
    const hd = el('g', {}, g);
    el('circle', { cx: '0', cy: '2.2', r: '3.3', fill: '#8c482b', stroke: '#2c1308', 'stroke-width': '1.2' }, hd);
    const f1 = el('path', { fill: 'none', stroke: '#9e5433', 'stroke-width': '2.3', 'stroke-linecap': 'round' }, hd);
    const f2 = el('path', { fill: 'none', stroke: '#7b3f25', 'stroke-width': '2.1', 'stroke-linecap': 'round' }, hd);
    const f3 = el('path', { fill: 'none', stroke: '#7b3f25', 'stroke-width': '2.0', 'stroke-linecap': 'round' }, hd);
    el('ellipse', { cx: '0', cy: '.5', rx: '2.2', ry: '1.3', fill: '#63b437' }, hd);
    return { side, g, ao, am, ah, ek, p1, p2, hd, f1, f2, f3, front: true, hp: -1 };
  };
  const armL = mkArm(-1), armR = mkArm(1);

  // 목 · 소나무 머리 · 표정 · 3단 우듬지 헤어
  const nkOut = el('path', { fill: 'none', stroke: '#2c1308', 'stroke-width': '9.6', 'stroke-linecap': 'round' }, headG);
  const nk = el('path', { fill: 'none', stroke: '#6c351d', 'stroke-width': '6.8', 'stroke-linecap': 'round' }, headG);
  const hdBox = el('g', {}, headG);
  const crBack = pad(hdBox, 0, -18, 22, false);
  el('ellipse', { cx: '0', cy: '-9.5', rx: '10.4', ry: '11.2', fill: '#7b3f25', stroke: '#2c1308', 'stroke-width': '1.6' }, hdBox);
  const backBark = el('path', { d: 'M-3.2-16Q-1.2-9.5-3.2-3M3.2-15.5Q4.4-9.5 2.4-3', fill: 'none', stroke: '#4d2310', 'stroke-width': '1.6', 'stroke-linecap': 'round', opacity: '0' }, hdBox);
  const face = el('g', {}, hdBox);
  el('ellipse', { cx: '0', cy: '-8.6', rx: '8.3', ry: '8.6', fill: '#d18c5a' }, face);
  el('ellipse', { cx: '-4.8', cy: '-6.5', rx: '2.1', ry: '1.2', fill: '#e89862', opacity: '.7' }, face);
  el('ellipse', { cx: '4.8', cy: '-6.5', rx: '2.1', ry: '1.2', fill: '#e89862', opacity: '.7' }, face);
  const mkEye = ex => {
    const g = el('g', { transform: `translate(${ex} -9.4)` }, face);
    const op = el('g', {}, g);
    el('ellipse', { rx: '2.35', ry: '2.65', fill: '#fffaf0', stroke: '#2c1308', 'stroke-width': '.8' }, op);
    const pu = el('circle', { r: '1.45', fill: '#1a110b' }, op);
    const gl = el('circle', { cx: '-.55', cy: '-.75', r: '.62', fill: '#ffffff' }, op);
    const wk = el('path', { d: 'M-2.4.3Q0-2.1 2.4.3', fill: 'none', stroke: '#2c1308', 'stroke-width': '1.7', 'stroke-linecap': 'round', display: 'none' }, g);
    return { op, pu, gl, wk };
  };
  const eyeL = mkEye(-3.4), eyeR = mkEye(3.4);
  const browL = el('path', { d: 'M-6.2-13.2Q-3.4-14.8-1.1-13.3', fill: 'none', stroke: '#194a25', 'stroke-width': '2.4', 'stroke-linecap': 'round' }, face);
  const browR = el('path', { d: 'M1.1-13.3Q3.4-14.8 6.2-13.2', fill: 'none', stroke: '#194a25', 'stroke-width': '2.4', 'stroke-linecap': 'round' }, face);
  const mSmile = el('path', { fill: 'none', stroke: '#3b190b', 'stroke-width': '1.8', 'stroke-linecap': 'round' }, face);
  const mOh = el('ellipse', { cx: '0', cy: '-4.2', rx: '2.3', ry: '2.7', fill: '#3b190b', stroke: '#f3b386', 'stroke-width': '.7', display: 'none' }, face);
  const crL = pad(hdBox, -15, -16, 15.5, true), crR = pad(hdBox, 15, -16, 15.5, true), crTop = pad(hdBox, -1, -24, 28.5, true);

  // 리듬 스파크 · 흩날리는 솔잎 8개(결정론적 위치)
  const sparks = Array.from({ length: 8 }, (_, i) => el('ellipse', { rx: i % 2 ? '4.4' : '3.2', ry: i % 2 ? '1.3' : '1.5',
    fill: i % 3 === 0 ? '#ffe57f' : i % 2 ? '#9be344' : '#4c9f38', opacity: '0' }, fxG));

  const sm = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const fr = v => v - Math.floor(v), lerp = (a, b, u) => a + (b - a) * u;
  const snap = v => Math.sign(v) * Math.pow(Math.abs(v), .42);
  const jump = (q, n, h) => { const f = fr(q / n); return 4 * h * f * (1 - f); };
  const D2R = Math.PI / 180;

  // 2관절 해석적 IK — bend(-1 ~ 1)가 연속값이라 무릎 방향 전환 때 튀지 않고 정면 단축 원근이 저절로 나온다
  function ik2(ox, oy, tx, ty, l1, l2, bend) {
    let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || .001;
    const mn = Math.abs(l1 - l2) + .5, mx = l1 + l2 - .15;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } else if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
    const ux = dx / d, uy = dy / d;
    return [ox + a * ux - h * uy, oy + a * uy + h * ux, ox + dx, oy + dy];
  }

  const TREE = { stageX: 0, airY: 0, yaw: 0, lfx: -1.6, lfy: 0, lHeel: 0, bendL: .22, rfx: 1.6, rfy: 0, rHeel: 0, bendR: -.22,
    hipX: -2, hipDrop: 1, hipTilt: 0, chestX: -4.5, chestPop: 0, chestTilt: -3, shL: 0, shR: 0,
    laU: -78, laE: -96, laW: 0, lHand: 0, raU: 74, raE: 92, raW: 0, rHand: 0,
    neckX: 0, headNod: 0, headTilt: -4, lookX: 0, lookY: 0, browL: 0, browR: 0, wink: 0, mouth: 0, spark: 0, grv: 0 };
  const KEYS = Object.keys(TREE);
  const base = o => Object.assign({}, TREE, { lfx: -10.5, rfx: 10.5, bendL: .48, bendR: -.48, hipX: 0, hipDrop: 4.5, chestX: 0, chestTilt: 0, headTilt: 0, mouth: .4, grv: 1 }, o);
  const mixP = (a, b, u) => { if (u <= 0) return a; if (u >= 1) return b; const o = {};
    for (let i = 0; i < KEYS.length; i++) { const k = KEYS[i]; o[k] = k === 'lHand' || k === 'rHand' ? (u < .5 ? a[k] : b[k]) : a[k] + (b[k] - a[k]) * u; }
    return o; };

  // 문워크 한 구간 — 지탱 발(뒤꿈치 들림)은 무대 바닥 한 점에 못 박히고, 미끄러지는 발(평발)과 몸이 뒤로 미끄러진다
  function moonPose(u, dir, x0) {
    const V = 10.5, stageX = x0 - dir * V * u, s = Math.floor(u), f = u - s, even = s % 2 === 0;
    const sw = sm(f / .18) * sm((1 - f) / .18);
    const pX = dir * (4.5 - V * (f - .5)), pH = .2 + .8 * sw, sX = dir * 7.8 * Math.cos(Math.PI * f);
    const isL = even ? (dir < 0) : (dir > 0);
    return base({
      stageX, yaw: dir * .72,
      lfx: isL ? pX : sX, lHeel: isL ? pH : 0, bendL: -dir * .88,
      rfx: isL ? sX : pX, rHeel: isL ? 0 : pH, bendR: -dir * .88,
      hipX: -dir * 2.2, hipDrop: 3.6 + 1.6 * Math.sin(2 * Math.PI * u), hipTilt: dir * 4,
      chestX: dir * 4.4, chestPop: 2.2, chestTilt: -dir * 4,
      laU: dir < 0 ? -112 : -36 - 28 * Math.sin(Math.PI * u), laE: dir < 0 ? 104 : -68 - 22 * Math.sin(Math.PI * u), lHand: dir < 0 ? 0 : 2,
      raU: dir > 0 ? 112 : 36 + 28 * Math.sin(Math.PI * u), raE: dir > 0 ? -104 : 68 + 22 * Math.sin(Math.PI * u), rHand: dir > 0 ? 0 : 2,
      neckX: dir * 4.8 * snap(Math.sin(2 * Math.PI * u)), headNod: 2.6 * Math.pow(Math.sin(Math.PI * u), 2),
      headTilt: dir * 6, lookX: dir * .85, browL: -6, browR: -6, mouth: .35, grv: .65
    });
  }

  // 구간별 순수 안무 포즈(sq 박 기준)
  function choreo(sq, len, NB) {
    if (sq < 0) {   // 걸어 나오기 4박 — 스웨거 워킹 + 마지막 반 박 점프 전 코일 프리퍼레이션
      const s = Math.max(0, sq + 4), w = Math.sin(Math.PI * s), walk = base({
        lfx: -9.5 + 2.4 * Math.cos(Math.PI * s), lfy: -7.5 * Math.max(0, w),
        rfx: 9.5 + 2.4 * Math.cos(Math.PI * s), rfy: -7.5 * Math.max(0, -w),
        hipX: 4.8 * w, hipTilt: 5.5 * w, hipDrop: 3.6 + 2.2 * Math.abs(w),
        chestX: -3.2 * w, chestPop: 1.8, chestTilt: -4 * w, shL: 2.6 * w, shR: -2.6 * w,
        laU: -34 + 32 * w, laE: -74 + 44 * w, raU: 34 + 32 * w, raE: 74 + 44 * w,
        headTilt: -6.5 * w, headNod: 2.5 * Math.pow(w, 2), lookX: .35 * w, browL: -5, browR: 5, mouth: .45, grv: .8
      });
      if (s > 3.1) return mixP(walk, base({ lfx: -12.5, rfx: 12.5, hipDrop: 9.8, chestPop: -1.5, laU: -48, laE: -138, lHand: 2, raU: 48, raE: 138, rHand: 2, headNod: 4, browL: -8, browR: -8, mouth: .2, grv: .5 }), sm((s - 3.1) / .8));
      return walk;
    }
    if (sq >= len) {   // 인사하며 뒷줄로 복귀 4박
      const s = Math.min(4, sq - len), w = Math.sin(Math.PI * s), wave = sm(1.8 - s);
      return base({
        lfx: -8.5 + 2 * Math.cos(Math.PI * s), lfy: -6 * Math.max(0, w),
        rfx: 8.5 + 2 * Math.cos(Math.PI * s), rfy: -6 * Math.max(0, -w),
        hipX: 3.5 * w, hipDrop: 3.2, chestPop: 2 * wave,
        laU: -36 + 20 * w, laE: -70 + 25 * w,
        raU: lerp(36 + 20 * w, 136, wave), raE: lerp(70 + 25 * w, 150 + 28 * Math.sin(4 * Math.PI * s), wave),
        headTilt: -8 * wave, wink: wave > .4 ? 1 : 0, mouth: .6 * wave, grv: .55
      });
    }
    const sb = Math.min(3, Math.max(0, Math.floor(sq / NB))), c = sq - sb * NB;
    if (sb === 0) {   // 1마디 — 락킹 트월 · 포인트 + 부갈루 암·바디 웨이브 + 찰스턴 무릎 · 숄더 심미
      if (c < 2) {
        const tw = c < .86 ? 1 - sm(c / .86) : 0, f = Math.max(0, c - .86), j = c >= .86 ? Math.exp(-f * 9) * Math.sin(f * 42) : 0;
        return base({
          lfx: -13.5, lHeel: .85 * sm(c * 2), bendL: .68, rfx: 10.5, bendR: -.36,
          hipX: 7.8 * sm(c * 2.2), hipTilt: 9 * sm(c * 2.2), hipDrop: 5.2 + 2.5 * Math.abs(j),
          chestX: -3.2 + 2.2 * j, chestPop: 3.8 + 2 * j, chestTilt: -6,
          laU: -50, laE: 58, lHand: 2,
          raU: lerp(138, 98, tw) + 4 * j, raE: 154 - 360 * tw + 5 * j, rHand: c >= .82 ? 1 : 0,
          neckX: -4.4 * Math.sin(2 * Math.PI * c), headTilt: -11, lookX: .9, lookY: -.35,
          browL: -8, browR: 10, wink: c > .9 && c < 1.78 ? 1 : 0, mouth: .65, spark: c >= .86 ? Math.exp(-f * 3) : 0
        });
      }
      if (c < 4) {
        const u = c - 2, tw = u < .86 ? 1 - sm(u / .86) : 0, f = Math.max(0, u - .86), j = u >= .86 ? Math.exp(-f * 9) * Math.sin(f * 42) : 0;
        const tap = u < .82 ? Math.sin(Math.PI * u / .82) : 0;
        return base({
          lfx: -10.5, bendL: .36, rfx: lerp(13.5, -2.5, tap), rfy: -6.5 * tap, rHeel: u >= .82 ? .85 : 0, bendR: -.68,
          hipX: -7.8 * sm(u * 2), hipTilt: -9 * sm(u * 2), hipDrop: 5.2 + 2.5 * Math.abs(j),
          chestX: 3.2 - 2.2 * j, chestPop: 3.8 + 2 * j, chestTilt: 6,
          laU: lerp(-140, -98, tw) - 4 * j, laE: -154 + 360 * tw - 5 * j, lHand: u >= .82 ? 1 : 0,
          raU: 50, raE: -58, rHand: 2,
          neckX: 4.4 * Math.sin(2 * Math.PI * u), headTilt: 11, lookX: -.9, lookY: -.35,
          browL: 10, browR: -8, mouth: .85, spark: u >= .86 ? Math.exp(-f * 3) : 0
        });
      }
      if (c < 6) {
        const u = c - 4, W = k => Math.sin(Math.PI * u * 2.2 - k * .78);
        return base({
          stageX: 5 * Math.sin(Math.PI * u), lfx: -13, rfx: 13, bendL: .52 + .28 * W(5), bendR: -.52 + .28 * W(5),
          hipX: 8 * W(4.2), hipTilt: 8.5 * W(4.2), hipDrop: 5.8 + 3.4 * W(5),
          chestX: 6.8 * W(3.1), chestPop: 3.8 * W(3), chestTilt: -6 * W(3.1),
          shL: -4 * Math.max(0, W(2.4)), shR: -4 * Math.max(0, W(3.8)),
          laU: -88 + 28 * W(2), laE: -92 + 38 * W(1), laW: 44 * W(0), lHand: 0,
          raU: 88 - 28 * W(4.4), raE: 92 - 38 * W(5.2), raW: -44 * W(6), rHand: 0,
          neckX: -5.2 * W(2.3), headTilt: 8.5 * W(2.5), lookX: .75 * W(3), browL: 6 * W(2), browR: -6 * W(2), mouth: .5, grv: .85
        });
      }
      const u = c - 6, sw = Math.sin(2 * Math.PI * u), op = sm((u - .95) / .25);
      return base({
        lfx: -12.5, rfx: 12.5, lHeel: .7 * Math.max(0, sw), rHeel: .7 * Math.max(0, -sw),
        bendL: .82 * sw, bendR: .82 * sw, hipDrop: 6.8 + 2.6 * Math.abs(sw), hipX: -6.5 * sw, hipTilt: -7.5 * sw,
        chestPop: 2.5 + 3 * op, shL: 4.2 * Math.sin(4 * Math.PI * u), shR: -4.2 * Math.sin(4 * Math.PI * u),
        laU: lerp(26, -126, op), laE: lerp(104, -152, op), laW: 22 * sw, lHand: op > .5 ? 0 : 2,
        raU: lerp(-26, 126, op), raE: lerp(-104, 152, op), raW: -22 * sw, rHand: op > .5 ? 0 : 2,
        neckX: 3.8 * sw, headTilt: -8 * sw - 6 * op, browL: 8 * op, browR: 8 * op, mouth: op > .4 ? 1 : .55,
        spark: u >= 1 ? Math.exp(-(u - 1) * 2.8) : 0
      });
    }
    if (sb === 1) {   // 2마디 — 양방향 문워크 슬라이드 + 360도 휩 스핀 + 마이클 잭슨 토스탠드 프리즈
      if (c < 3.2) return moonPose(c, -1, -10);
      if (c < 6.0) { const p = moonPose(c - 3.2, 1, 23.6); return c < 3.55 ? mixP(moonPose(3.2, -1, -10), p, sm((c - 3.2) / .35)) : p; }
      if (c < 7.0) {
        const u = c - 6, su = sm(u);
        return base({
          stageX: -5.8 * (1 - su), airY: 4.5 * Math.sin(Math.PI * u), yaw: .72 * (1 - su) + 2 * Math.PI * su,
          lfx: -3.6, rfx: 3.6, lHeel: .75, rHeel: .75, bendL: .4, bendR: -.4, hipDrop: 4.2,
          chestPop: 3.5, laU: -36, laE: 78, lHand: 2, raU: 36, raE: -78, rHand: 2,
          headTilt: -5, mouth: .85, spark: .8, grv: .45
        });
      }
      const u = c - 7;
      return base({
        stageX: 0, yaw: 2 * Math.PI - .24,
        lfx: -3.8, rfx: 4.2, lHeel: 1, rHeel: 1, bendL: .9, bendR: .9,
        hipX: -4, hipDrop: 9.2, hipTilt: -5, chestX: 4.4, chestPop: 4.8, chestTilt: -7,
        laU: -112, laE: 104, lHand: 0, raU: 166, raE: 176, rHand: 1,
        neckX: -2.5, headTilt: -12, lookX: .65, lookY: -.3, browL: -7, browR: 10, wink: 1, mouth: 1,
        spark: Math.exp(-u * 2.2), grv: .35
      });
    }
    if (sb === 2) {   // 3마디 — 힙합 러닝맨 + 크리스크로스 점프 셔플 + 딥 스쿼트 터팅 그루브
      if (c < 4) {
        const n = Math.floor(c), f = c - n, alt = n % 2, dir = alt ? 1 : -1;
        const lift = f < .46 ? Math.sin(Math.PI * f / .46) : 0, sl = f >= .46 ? sm((f - .46) / .32) : 0;
        const ax = dir * (2.5 * lift + 12.5 * sl), ay = -18.5 * lift, bx = -dir * 12.5 * sl;
        return base({
          stageX: 5.5 * Math.sin(Math.PI * c / 2), yaw: dir * .4,
          lfx: alt ? bx : ax, lfy: alt ? 0 : ay, lHeel: alt ? .7 * sl : .5 * lift, bendL: -dir * .82,
          rfx: alt ? ax : bx, rfy: alt ? ay : 0, rHeel: alt ? .5 * lift : .7 * sl, bendR: -dir * .82,
          hipDrop: 4.5 + 4.6 * sl, hipX: -dir * 3.5 * sl, chestPop: 5 * sl, chestX: dir * 3.8 * sl,
          laU: lerp(-38, -68, sl), laE: lerp(126, 42, sl), lHand: 2,
          raU: lerp(38, 68, sl), raE: lerp(-126, -42, sl), rHand: 2,
          headNod: 4.8 * sl - 1.5 * lift, neckX: dir * 4.2 * sl, headTilt: -dir * 7 * lift, lookX: dir * .65,
          browL: -7 * sl, browR: -7 * sl, mouth: sl > .3 ? .85 : .4, spark: sl > .55 ? .5 : 0, grv: .9
        });
      }
      if (c < 6) {
        const u = c - 4, p = Math.cos(2 * Math.PI * u), sw = Math.sin(2 * Math.PI * u), wOut = .5 + .5 * p;
        return base({
          airY: jump(u, .5, 6.2),
          lfx: p >= 0 ? -15 * p - 2 : 7.5 * -p, rfx: p >= 0 ? 15 * p + 2 : -7.5 * -p,
          bendL: .58 * p, bendR: -.58 * p, hipDrop: 4.2 + 2.8 * (1 - Math.abs(p)), hipTilt: 9 * sw,
          chestPop: 3.5, chestTilt: -7.5 * sw,
          laU: lerp(26, -108, wOut), laE: lerp(52, -138, wOut), laW: 42 * Math.sin(4 * Math.PI * u), lHand: 0,
          raU: lerp(-26, 108, wOut), raE: lerp(-52, 138, wOut), raW: -42 * Math.sin(4 * Math.PI * u), rHand: 0,
          headTilt: -11 * sw, neckX: 4.5 * sw, browL: 8, browR: 8, mouth: .85, spark: .4
        });
      }
      const u = c - 6, sw = Math.sin(2 * Math.PI * u), ts = snap(sw);
      return base({
        lfx: -15.5, rfx: 15.5, bendL: .68, bendR: -.68,
        hipDrop: 10.6 + 2.8 * Math.sin(4 * Math.PI * u), hipX: 8.5 * sw, hipTilt: 9.5 * sw,
        chestX: -5.5 * sw, chestPop: 3.4, chestTilt: -6 * sw, shL: -3.5 * ts, shR: 3.5 * ts,
        laU: -92, laE: -90 + 82 * ts, laW: 28 * ts, lHand: 1,
        raU: 92, raE: 90 + 82 * ts, raW: 28 * ts, rHand: 1,
        neckX: 5.2 * ts, headTilt: -9 * ts, lookX: .85 * ts, browL: -8 * ts, browR: 8 * ts, mouth: .6
      });
    }
    // 4마디(최고조 클라이막스) — 더블타임 셔플 킥 · 와이드 하이프 펌프 → 토네이도 더블 스핀 → 공중 스플릿 스타 점프 → 슈퍼스타 피날레 포즈
    if (c < 3) {
      const n = Math.floor(c), f = c - n, sgn = n % 2 ? 1 : -1, kk = Math.sin(Math.PI * f);
      return base({
        stageX: -sgn * 9 * kk, airY: jump(c, .5, 5),
        lfx: sgn < 0 ? -8 - 16 * kk : -5.5, lfy: sgn < 0 ? -15 * kk : 0, bendL: sgn < 0 ? .18 : .52,
        rfx: sgn > 0 ? 8 + 16 * kk : 5.5, rfy: sgn > 0 ? -15 * kk : 0, bendR: sgn > 0 ? -.18 : -.52,
        hipDrop: 4, hipTilt: -sgn * 10 * kk, chestPop: 4.5, chestTilt: sgn * 8 * kk,
        shL: -3.8 * Math.sin(4 * Math.PI * c), shR: 3.8 * Math.sin(4 * Math.PI * c),
        laU: -124 + 16 * Math.sin(2 * Math.PI * c), laE: -152 + 28 * Math.sin(4 * Math.PI * c), laW: 32 * Math.sin(4 * Math.PI * c), lHand: 0,
        raU: 124 + 16 * Math.sin(2 * Math.PI * c), raE: 152 + 28 * Math.sin(4 * Math.PI * c), raW: -32 * Math.sin(4 * Math.PI * c), rHand: 0,
        headTilt: sgn * 12 * kk, headNod: 3.2 * Math.pow(Math.sin(2 * Math.PI * c), 2), neckX: -sgn * 3.5 * kk,
        browL: 9, browR: 9, mouth: 1, spark: .8
      });
    }
    if (c < 5.4) {
      if (c < 3.5) {
        const u = sm((c - 3) / .5);
        return base({ lfx: -13.5, rfx: 13.5, hipDrop: 4 + 10.5 * u, yaw: -.55 * u, chestTilt: -8 * u,
          laU: -108, laE: -62, raU: -24, raE: -88, headTilt: -10 * u, browL: -8, browR: -8, mouth: .4, grv: .6 });
      }
      const u = (c - 3.5) / 1.9, su = sm(u);
      return base({
        airY: 7.5 * Math.sin(Math.PI * u), yaw: -.55 * (1 - su) + 4 * Math.PI * su,
        lfx: -2, lHeel: .92, bendL: .35, rfx: 6.8, rfy: -11.5 * Math.sin(Math.PI * u), bendR: -.88,
        hipDrop: 3.5, chestPop: 4.5, laU: -32, laE: 80, lHand: 2, raU: 32, raE: -80, rHand: 2,
        headTilt: -4, mouth: 1, spark: .95, grv: .35
      });
    }
    if (c < 7.0) {
      const u = (c - 5.4) / 1.6, arc = 4 * u * (1 - u);
      return base({
        airY: 25 * arc, yaw: 4 * Math.PI,
        lfx: -6 - 11.5 * arc, lfy: -10.5 * arc, bendL: .88,
        rfx: 7 + 19.5 * arc, rfy: -18.5 * arc, bendR: -.12,
        hipDrop: 4.5 * (1 - arc), hipTilt: -9 * arc, chestPop: 5.5 * arc, chestTilt: -8 * arc,
        laU: -118, laE: -142, lHand: 0, raU: 136, raE: 162, rHand: 1,
        headTilt: -13 * arc, lookX: .45, lookY: -.5, browL: 10, browR: 10, mouth: 1, spark: 1, grv: .3
      });
    }
    const u = c - 7, land = Math.exp(-u * 6);
    return base({
      yaw: 4 * Math.PI - .12, lfx: -13.8, rfx: 13.8, rHeel: .78, bendL: .55, bendR: -.68,
      hipDrop: 5 + 6.8 * land, hipX: 5.8, hipTilt: 8.5, chestX: -2.6, chestPop: 5, chestTilt: -6.5,
      laU: -50, laE: 58, lHand: 2, raU: 136, raE: 162, rHand: 1,
      neckX: -2.2, headTilt: -11, lookX: .45, lookY: -.2, browL: -6, browR: 10, wink: u > .1 ? 1 : 0, mouth: .75,
      spark: Math.exp(-u * 1.6), grv: .3
    });
  }

  // 구간 경계를 부드럽게 이어 붙이고(±0.11박 블렌드) 나무 모습(TREE)과 깨어난 춤꾼 사이를 보간한다
  function evalPose(sq, len, NB) {
    const p = choreo(sq, len, NB);
    const awake = sq < 0 ? sm((sq + 3.85) / 1.45) : sq > len ? 1 - sm((sq - len - 1.35) / 2.25) : 1;
    return mixP(TREE, p, awake);
  }

  function setHandPose(arm, mode) {
    if (arm.hp === mode) return;
    arm.hp = mode;
    if (mode === 1) {   // 락킹 · 디스코 포인트(검지 나뭇가지 쭉 뻗기)
      arm.f1.setAttribute('d', 'M0 3.2L.4 11.2');
      arm.f2.setAttribute('d', 'M-1.8 3.2Q-2.6 5.2-1.2 5.6');
      arm.f3.setAttribute('d', 'M2 3Q3.4 4.8 1.8 5.4');
    } else if (mode === 2) {   // 힙합 주먹
      arm.f1.setAttribute('d', 'M0 3.2Q.4 5.4-.4 5.6');
      arm.f2.setAttribute('d', 'M-1.8 3Q-2.4 5.1-1.1 5.3');
      arm.f3.setAttribute('d', 'M1.9 3Q2.6 5 1.2 5.2');
    } else {   // 그루브 펼친 손
      arm.f1.setAttribute('d', 'M0 3.2L.2 9.4');
      arm.f2.setAttribute('d', 'M-1.6 3L-4.2 8.2');
      arm.f3.setAttribute('d', 'M1.8 2.8L4.8 7.4');
    }
  }

  function setDepth(item, wantFront) {
    if (item.front !== wantFront) { item.front = wantFront; (wantFront ? frontG : backG).appendChild(item.g); }
  }

  let shown = false;
  function hide() {
    if (!shown) return;
    shown = false; root.setAttribute('display', 'none');
    so.treeG.setAttribute('display', ''); so.treeG.setAttribute('opacity', '1');
  }

  function update(sq, len, NB, ph, env, shake, bass, sp, morph) {
    if (!shown) { shown = true; root.setAttribute('display', ''); }
    if (morph >= .995) so.treeG.setAttribute('display', 'none');
    else { so.treeG.setAttribute('display', ''); so.treeG.setAttribute('opacity', (1 - morph).toFixed(3)); }
    root.setAttribute('opacity', morph.toFixed(3));

    // 구간 경계 매끄럽게(앞뒤 0.09박 평균 블렌드) + 우듬지 2차 지연 샘플(sq - 0.16박)
    const P = mixP(evalPose(sq - .08, len, NB), evalPose(sq + .08, len, NB), .5);
    const L = evalPose(sq - .18, len, NB);
    const g = P.grv * morph;

    // 상시 음악 그루브 레이어 — 150 BPM 비트 바운스 · 8분/16분 폴리리듬 · 50fps 저역(bass) · 킥 타격(env) · 13Hz 팝 잔떨림(shake)
    const pock = Math.pow(Math.sin(Math.PI * ph), 2), s1 = Math.sin(Math.PI * ph), c1 = Math.cos(Math.PI * ph), s2 = Math.sin(2 * Math.PI * ph), s4 = Math.sin(4 * Math.PI * ph);
    const airY = P.airY * morph;
    const hipDrop = P.hipDrop + g * (2.8 * pock + .9 * Math.max(0, s2) + 2.0 * bass + 3.4 * env);
    const hipX = P.hipX + g * (2.6 * s1 + 1.1 * s2), hipTilt = P.hipTilt + g * (2.8 * c1 + 1.2 * s2);
    const chestX = P.chestX + g * (-2.1 * s1 + .9 * Math.cos(2 * Math.PI * ph) + 1.6 * shake);
    const chestPop = P.chestPop + g * (3.0 * env + 1.4 * bass + 1.3 * Math.max(0, s2));
    const chestTilt = P.chestTilt + g * (-2.5 * c1);
    const shLy = P.shL + g * (1.8 * s2 + .7 * s4 - 2.0 * env), shRy = P.shR + g * (-1.8 * s2 - .7 * s4 - 2.0 * env);
    const neckX = P.neckX + g * (2.3 * Math.sin(2 * Math.PI * ph - .55) + .8 * s4);
    const headNod = P.headNod + g * (2.6 * pock + .8 * Math.pow(Math.sin(2 * Math.PI * ph), 2) + 2.0 * env);
    const headTilt = P.headTilt + g * (3.6 * Math.sin(Math.PI * ph - .35) + 1.4 * s2);
    const laW = P.laW + g * (16 * Math.sin(2 * Math.PI * ph - .9) + 7 * s4), raW = P.raW - g * (16 * Math.sin(2 * Math.PI * ph - .9) - 7 * s4);

    const cyw = Math.cos(P.yaw), syw = Math.sin(P.yaw);   // 2.5D 회전 투영(cos > 0 앞면, cos < 0 뒷면)
    const sx = P.stageX * morph;

    // 골반 · 척추 · 어깨 중심 좌표
    const hx = sx + hipX, hy = -42 + hipDrop - airY;
    const cx = sx + chestX + syw * 2.2, cy = hy - 31 - chestPop * .55 + Math.abs(chestTilt) * .08;
    const mx = (hx + cx) * .5 - chestPop * .45 * (Math.abs(syw) > .25 ? Math.sign(syw) : 1) + syw * 1.8, my = (hy + cy) * .5 - chestPop * .35;

    // 앞뒤 깊이 정렬(360도 스핀 · 옆돌기 · 다리 교차 시 실제 앞뒤 가림)
    setDepth(legL, syw <= .15); setDepth(legR, syw >= -.15);
    setDepth(armL, syw <= .08); setDepth(armR, syw >= -.08);

    // 두 다리(2관절 IK + 뒤꿈치 팝 + 뿌리 부츠 + 바닥 접촉 그림자)
    const drawLeg = (leg, fx0, fy0, heel, bend) => {
      const ox = hx + leg.side * 6.4 * cyw, oy = hy - leg.side * hipTilt * .22;
      const fDir = Math.abs(syw) > .34 ? Math.sign(syw) : leg.side;
      const fx = sx + fx0, fy = fy0 - airY;
      const ax = fx + fDir * 2.4 * heel, ay = fy - 3 - 6.2 * heel;
      const [kx, ky, ex, ey] = ik2(ox, oy, ax, ay, 23, 22, bend);
      const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
      leg.lo.setAttribute('d', d); leg.lm.setAttribute('d', d);
      leg.lh.setAttribute('d', `M${(ox + .9).toFixed(1)} ${oy.toFixed(1)}L${(kx + .9).toFixed(1)} ${ky.toFixed(1)}L${(ex + .7).toFixed(1)} ${ey.toFixed(1)}`);
      leg.kn.setAttribute('cx', kx.toFixed(1)); leg.kn.setAttribute('cy', ky.toFixed(1));
      leg.cf.setAttribute('transform', `translate(${ex.toFixed(1)} ${(ey - 2.2).toFixed(1)})`);
      const pitch = heel * 46 + (fy0 < -1 ? -18 : 0);
      leg.ft.setAttribute('transform', `translate(${ex.toFixed(1)} ${ey.toFixed(1)}) scale(${(fDir * .92).toFixed(2)} 1) rotate(${pitch.toFixed(1)})`);
      const sh = leg.side < 0 ? shL : shR, hgt = Math.max(0, -(fy0 - airY));
      sh.setAttribute('cx', fx.toFixed(1));
      sh.setAttribute('rx', (9.5 * Math.max(.35, 1 - hgt / 36)).toFixed(1));
      sh.setAttribute('opacity', (.28 * morph * Math.max(.2, 1 - hgt / 34)).toFixed(2));
    };
    drawLeg(legL, P.lfx, P.lfy, P.lHeel, P.bendL);
    drawLeg(legR, P.rfx, P.rfy, P.rHeel, P.bendR);

    // 척추 · 가슴 · 거북등 수피 · 솔잎 허리춤
    const sd2 = `M${hx.toFixed(1)} ${hy.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)}`;
    spOut.setAttribute('d', sd2); spBody.setAttribute('d', sd2);
    spChest.setAttribute('d', `M${((mx + cx) * .5).toFixed(1)} ${((my + cy) * .5).toFixed(1)}L${cx.toFixed(1)} ${cy.toFixed(1)}`);
    spHi.setAttribute('d', `M${(hx + 2.2 * cyw + 2 * syw).toFixed(1)} ${(hy - 2).toFixed(1)}Q${(mx + 2.4 * cyw + 2.5 * syw).toFixed(1)} ${my.toFixed(1)} ${(cx + 2.2 * cyw + 2 * syw).toFixed(1)} ${(cy + 2).toFixed(1)}`);
    for (let i = 0; i < 3; i++) {
      const u = .25 + i * .26, bx = (1 - u) * (1 - u) * hx + 2 * (1 - u) * u * mx + u * u * cx + syw * 3.2 * (i % 2 ? .7 : 1.1);
      const by = (1 - u) * (1 - u) * hy + 2 * (1 - u) * u * my + u * u * cy;
      bark[i].setAttribute('d', `M${(bx - 3.2).toFixed(1)} ${by.toFixed(1)}Q${bx.toFixed(1)} ${(by - 1.8 - chestPop * .18).toFixed(1)} ${(bx + 3.2).toFixed(1)} ${by.toFixed(1)}`);
    }
    sash.setAttribute('transform', `translate(${hx.toFixed(1)} ${hy.toFixed(1)}) rotate(${hipTilt.toFixed(1)})`);

    // 두 팔(어깨 → 팔꿈치 → 손목 → 세 갈래 나뭇가지 손 + 솔잎 소매 패드)
    const drawArm = (arm, shY, uDeg, eDeg, wDeg, hMode) => {
      const sx0 = cx + arm.side * 11.8 * cyw + syw * 1.6, sy0 = cy + 2 + shY + arm.side * chestTilt * .28;
      const uR = uDeg * D2R, eR = eDeg * D2R;
      const ex = sx0 + 18.5 * Math.sin(uR), ey = sy0 + 18.5 * Math.cos(uR);
      const wx = ex + 17.5 * Math.sin(eR), wy = ey + 17.5 * Math.cos(eR);
      const d = `M${sx0.toFixed(1)} ${sy0.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${wx.toFixed(1)} ${wy.toFixed(1)}`;
      arm.ao.setAttribute('d', d); arm.am.setAttribute('d', d);
      arm.ah.setAttribute('d', `M${(sx0 + .7).toFixed(1)} ${(sy0 - .6).toFixed(1)}L${(ex + .7).toFixed(1)} ${(ey - .6).toFixed(1)}L${(wx + .5).toFixed(1)} ${(wy - .5).toFixed(1)}`);
      arm.ek.setAttribute('cx', ex.toFixed(1)); arm.ek.setAttribute('cy', ey.toFixed(1));
      arm.p1.setAttribute('transform', `translate(${((sx0 + ex) * .52).toFixed(1)} ${((sy0 + ey) * .52 - 1.5).toFixed(1)}) rotate(${(-uDeg * .35).toFixed(1)})`);
      arm.p2.setAttribute('transform', `translate(${((ex + wx) * .58).toFixed(1)} ${((ey + wy) * .58 - 1.5).toFixed(1)}) rotate(${(-eDeg * .35).toFixed(1)})`);
      setHandPose(arm, hMode);
      arm.hd.setAttribute('transform', `translate(${wx.toFixed(1)} ${wy.toFixed(1)}) rotate(${(-(eDeg + wDeg)).toFixed(1)})`);
    };
    drawArm(armL, shLy, P.laU, P.laE, laW, P.lHand);
    drawArm(armR, shRy, P.raU, P.raE, raW, P.rHand);

    // 목 · 머리 · 2.5D 얼굴 표정 · 3단 우듬지 2차 탄성 바운스
    const hdx = cx + neckX + headTilt * .22, hdy = cy - 11.5 + headNod;
    const nd = `M${cx.toFixed(1)} ${(cy - 1.5).toFixed(1)}L${hdx.toFixed(1)} ${(hdy - 2).toFixed(1)}`;
    nkOut.setAttribute('d', nd); nk.setAttribute('d', nd);
    hdBox.setAttribute('transform', `translate(${hdx.toFixed(1)} ${hdy.toFixed(1)}) rotate(${headTilt.toFixed(1)})`);
    if (cyw > -.08) {
      const fv = sm((cyw + .08) / .32);
      face.setAttribute('display', ''); face.setAttribute('opacity', (fv * morph).toFixed(2));
      face.setAttribute('transform', `translate(${(syw * 4.4).toFixed(1)} 0) scale(${Math.max(.28, Math.abs(cyw)).toFixed(2)} 1)`);
      backBark.setAttribute('opacity', '0');
      const lx = Math.max(-1.1, Math.min(1.1, P.lookX * 1.1)), ly = Math.max(-1, Math.min(1, P.lookY));
      [eyeL, eyeR].forEach((ey, idx) => {
        const wk = idx === 1 && P.wink > .5;
        ey.op.setAttribute('display', wk ? 'none' : ''); ey.wk.setAttribute('display', wk ? '' : 'none');
        if (!wk) { ey.pu.setAttribute('cx', lx.toFixed(2)); ey.pu.setAttribute('cy', ly.toFixed(2));
          ey.gl.setAttribute('cx', (lx - .55).toFixed(2)); ey.gl.setAttribute('cy', (ly - .75).toFixed(2)); }
      });
      browL.setAttribute('transform', `translate(0 ${(-Math.abs(P.browL) * .08).toFixed(1)}) rotate(${P.browL.toFixed(1)} -3.6 -13.6)`);
      browR.setAttribute('transform', `translate(0 ${(-Math.abs(P.browR) * .08).toFixed(1)}) rotate(${(-P.browR).toFixed(1)} 3.6 -13.6)`);
      if (P.mouth > .78) {
        mSmile.setAttribute('display', 'none'); mOh.setAttribute('display', '');
        mOh.setAttribute('ry', (1.9 + 1.2 * P.mouth + .6 * env).toFixed(2));
      } else {
        mOh.setAttribute('display', 'none'); mSmile.setAttribute('display', '');
        const lift = 1.2 + 2.4 * P.mouth;
        mSmile.setAttribute('d', `M-3.1-4.6Q0 ${(-4.6 + lift).toFixed(1)} 3.2 ${(-5.1 - .4 * P.mouth).toFixed(1)}`);
      }
    } else {
      face.setAttribute('display', 'none'); backBark.setAttribute('opacity', (.85 * morph).toFixed(2));
    }
    const cLagX = (L.neckX - P.neckX) * .55, cLagY = (P.airY - L.airY) * .28 - 1.8 * env - 1.2 * pock * g;
    const cRot = (L.headTilt - headTilt) * .45;
    crBack.setAttribute('transform', `translate(${(cLagX * .6).toFixed(1)} ${(cLagY * .6).toFixed(1)})`);
    crL.setAttribute('transform', `translate(${(cLagX - 1.2 * env).toFixed(1)} ${(cLagY * .85).toFixed(1)}) rotate(${(cRot - 4 * env).toFixed(1)} -15 -16)`);
    crR.setAttribute('transform', `translate(${(cLagX + 1.2 * env).toFixed(1)} ${(cLagY * .85).toFixed(1)}) rotate(${(cRot + 4 * env).toFixed(1)} 15 -16)`);
    crTop.setAttribute('transform', `translate(${(cLagX * 1.25).toFixed(1)} ${(cLagY * 1.15).toFixed(1)}) rotate(${(cRot * 1.2).toFixed(1)} 0 -24)`);

    // 그루브 스파크 · 흩날리는 솔잎 파티클(큰 동작 · 킥 강조 때 방사)
    const spk = Math.min(1, (P.spark + .35 * env * g) * morph);
    for (let i = 0; i < sparks.length; i++) {
      if (spk < .08) { sparks[i].setAttribute('opacity', '0'); continue; }
      const f = fr(ph * .5 + i * .137), ang = (-1.35 + i / (sparks.length - 1) * 2.7) + .25 * Math.sin(ph + i);
      const rad = 26 + 38 * f;
      const px = cx + Math.sin(ang) * rad * 1.15, py = cy - 12 - Math.cos(ang) * rad * .85 + 8 * f * f;
      sparks[i].setAttribute('cx', px.toFixed(1)); sparks[i].setAttribute('cy', py.toFixed(1));
      sparks[i].setAttribute('transform', `rotate(${(ang * 57.3 + f * 160).toFixed(0)} ${px.toFixed(1)} ${py.toFixed(1)})`);
      sparks[i].setAttribute('opacity', (spk * 4 * f * (1 - f)).toFixed(2));
    }

    return { stageX: sx, airY, yaw: +P.yaw.toFixed(2), hipDrop: +hipDrop.toFixed(1), laE: +P.laE.toFixed(0), raE: +P.raE.toFixed(0) };
  }

  return { root, update, hide };
}
