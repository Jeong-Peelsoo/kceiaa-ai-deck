/* 1쪽 표지 LNOB 슬로건(2026-11-30 사용자 지시) — 지구본 정중앙을 누르면 'LNOB · Leave No One Behind · 누구도 소외되지 않는다' 가 지구본 위에 나타난다.
   누르는 자리 — 지구 원반 중심에서 지구 반지름 × HIT 안(캔버스 반폭 = 지구 반지름 × 1.25, graph/sdg_globe.js 의 EXT). 그 자리 위에서는 손가락 모양 포인터.
   연출 — 지구본 번쩍임(sdgGlobe.pulse) · 17색 충격파와 빛점 → 짙은 막 → LNOB 네 글자 → 가는 줄 → 영문(머리글자 강조) → 한글 슬로건 → 빛 한 줄.
   다시 누르면(지구 원반 어디든) 걷힌다. 장을 벗어나거나 표지를 다시 재생(이전 키)하면 바로 걷힌다. 동작 줄이기에서는 끝 상태만 보인다.
   꼴(CSS)은 덱 <style> 의 '.cover1 .lnob' 규칙. 발표 도구가 켜져 있으면 그 덮개가 누름을 받으므로 여기로 오지 않는다. */
(function () {
  'use strict';
  const cv = document.querySelector('.cover1 canvas.sdgglobe'); if (!cv) return;
  const sec = cv.closest('section.slide'), box = cv.parentNode, G = window.gsap;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const EXT = 1.25, HIT = .3;
  const SDG = ['#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B', '#A21942', '#FD6925',
    '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'];

  const el = document.createElement('div');
  el.className = 'lnob'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="lnob-veil"></div><div class="lnob-fx"></div><div class="lnob-txt">'
    + '<div class="lnob-big"><span>L</span><span>N</span><span>O</span><span>B</span></div><i class="lnob-rule"></i>'
    + '<div class="lnob-en"><span><b>L</b>eave</span> <span><b>N</b>o</span> <span><b>O</b>ne</span> <span><b>B</b>ehind</span></div>'
    + '<div class="lnob-ko">누구도 소외되지 않는다</div></div>';
  box.appendChild(el);
  const $ = s => el.querySelector(s), $$ = s => [...el.querySelectorAll(s)];
  let shown = false, tl = null;

  function place() {   // 캔버스 자리 · 크기를 그대로 따른다(sdg_globe.js 의 size() 가 정한 값)
    const s = parseFloat(cv.style.width) || Math.min(box.clientWidth, box.clientHeight);
    Object.assign(el.style, { left: cv.style.left || (box.clientWidth - s) + 'px', top: cv.style.top || '0px', width: s + 'px', height: s + 'px' });
    el.style.setProperty('--s', s + 'px');
  }
  function hitAt(e) {   // 지구 원반 중심에서 떨어진 거리 ÷ 지구 반지름
    if (!cv.classList.contains('ready')) return 9;
    const r = cv.getBoundingClientRect(), R = r.width / 2 / EXT;
    return Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) / R;
  }
  function burst() {   // 17색 충격파 셋과 바깥으로 튀는 빛점 열일곱
    const fx = $('.lnob-fx'); fx.textContent = '';
    for (let i = 0; i < 3; i++) {
      const w = document.createElement('i'); w.className = 'lnob-wave'; fx.appendChild(w);
      G.fromTo(w, { scale: .06, opacity: .95, rotate: i * 40 }, { scale: 1.02 + i * .1, opacity: 0, rotate: i * 40 + 90, duration: 1.25, delay: i * .16, ease: 'expo.out', onComplete: () => w.remove() });
    }
    SDG.forEach((c, i) => {
      const d = document.createElement('i'); d.className = 'lnob-spark'; d.style.background = c; d.style.boxShadow = `0 0 12px 3px ${c}`; fx.appendChild(d);
      const a = (i / 17) * Math.PI * 2 - Math.PI / 2, k = parseFloat(el.style.width) * (.3 + .07 * (i % 3));
      G.fromTo(d, { x: 0, y: 0, scale: 1.4, opacity: 1 }, { x: Math.cos(a) * k, y: Math.sin(a) * k, scale: .3, opacity: 0, duration: 1.1, ease: 'power3.out', delay: .04, onComplete: () => d.remove() });
    });
  }
  function show() {
    shown = true; place(); el.classList.add('on');
    sec.classList.add('lnob-mark');   // 오른쪽 아래 SDGs 엠블럼도 함께 밝힌다(2026-12-13 사용자 지시) — 꼴은 덱 <style> 의 '.cover1.lnob-mark .sdgmark'
    window.sdgGlobe && window.sdgGlobe.pulse && window.sdgGlobe.pulse(1.4);
    if (!G || RM) { G && G.set($$('.lnob-veil, .lnob-big span, .lnob-rule, .lnob-en > span, .lnob-ko'), { clearProps: 'all' }); el.classList.add('done'); return; }
    tl && tl.kill(); burst();
    tl = G.timeline()
      .fromTo($('.lnob-veil'), { opacity: 0, scale: .6 }, { opacity: 1, scale: 1, duration: .7, ease: 'power2.out' }, .05)
      .fromTo($$('.lnob-big span'), { opacity: 0, scale: 2.6, y: -8, filter: 'blur(14px)' },
        { opacity: 1, scale: 1, y: 0, filter: 'blur(0px)', duration: .75, ease: 'expo.out', stagger: .11 }, .28)
      .fromTo($('.lnob-rule'), { scaleX: 0, opacity: 1 }, { scaleX: 1, duration: .6, ease: 'power3.inOut' }, .82)
      .fromTo($$('.lnob-en > span'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: .5, ease: 'power3.out', stagger: .08 }, 1.0)
      .fromTo($$('.lnob-en b'), { scale: 1 }, { scale: 1.28, duration: .18, yoyo: true, repeat: 1, ease: 'power2.out', stagger: .08 }, 1.25)
      .fromTo($('.lnob-ko'), { opacity: 0, y: 18, letterSpacing: '.32em', filter: 'blur(8px)' },
        { opacity: 1, y: 0, letterSpacing: '-.01em', filter: 'blur(0px)', duration: 1, ease: 'power3.out' }, 1.45)
      .add(() => { G.set($$('.lnob-big span, .lnob-ko'), { clearProps: 'filter' }); el.classList.add('done'); }, 2.4);   // 흐림을 걷어 CSS 빛무리(drop-shadow)로 돌린다
  }
  function hide(now) {
    if (!shown) return; shown = false; tl && tl.kill(); tl = null;
    sec.classList.remove('lnob-mark');
    const end = () => { if (shown) return; el.classList.remove('on', 'done'); $('.lnob-fx').textContent = ''; G && G.set($$('.lnob-veil, .lnob-big span, .lnob-rule, .lnob-en > span, .lnob-en b, .lnob-ko'), { clearProps: 'all' }); el.style.opacity = ''; };
    if (now || !G || RM) { end(); return; }
    G.to(el, { opacity: 0, duration: .45, ease: 'power2.in', onComplete: end });
  }

  sec.addEventListener('click', e => {
    const d = hitAt(e);
    if (shown) { if (d < 1) { e.stopPropagation(); hide(); } return; }
    if (d < HIT) { e.stopPropagation(); show(); }
  });
  sec.addEventListener('pointermove', e => {
    const d = hitAt(e), on = shown ? d < 1 : d < HIT;
    if (on !== sec.classList.contains('lnob-hot')) sec.classList.toggle('lnob-hot', on);
  });
  new MutationObserver(() => { if (!sec.classList.contains('on')) hide(true); }).observe(sec, { attributes: true, attributeFilter: ['class'] });
  // 표지 다시 재생(이전 키 · 이전 단추, graph/motion_cover.js 와 같은 자리)에서도 걷는다
  addEventListener('keydown', e => {
    if (!sec.classList.contains('on') || !['ArrowLeft', 'PageUp', 'Backspace'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target; if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    hide(true);
  }, { capture: true });
  addEventListener('click', e => { if (e.target.closest && e.target.closest('.nav .pv')) hide(true); }, { capture: true });
  addEventListener('resize', () => { if (shown) place(); });
})();
