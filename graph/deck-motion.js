/* deck-motion.js — 장이 켜질 때 동적 효과를 거는 공용 도우미(2026-11-28 구축).
   덱은 file:// 로 USB 에서 열리므로 라이브러리는 모두 이 폴더 안 사본이다(graph/vendor/gsap/, graph/vendor/three-r170.iife.js).

   세 가지 층
     1. CSS — 장(.slide)에 .on 이 붙으면 도는 @keyframes · transition. 이 파일이 필요 없다(11 ~ 16쪽 · 65쪽 일러스트가 이 방식).
     2. WAAPI — deckMotion.reveal(장, 대상, 설정): 장이 켜질 때 대상들을 차례로(stagger) 나타낸다. 라이브러리 없음.
     3. GSAP — deckMotion.timeline(장, 만들기): 장이 켜질 때 처음부터 재생, 떠나면 멈추고 처음으로. 나레이션에 맞춘 여러 단계 장면용.
               플러그인 — DrawSVG(선 그리기) · MotionPath(경로 이동) · MorphSVG(모양 바꾸기) · SplitText(글자 분할) · CustomEase(가속 곡선).
     (3차원은 기존대로 data-three-src 로 three-r170 을 늦게 불러 쓴다.)

   공통 규칙
     - 장은 요소 · 선택자 · data-key 문자열('aim-flow') 중 무엇으로 줘도 된다.
     - 장이 켜졌는지는 .slide 의 .on 으로 본다(MutationObserver) — 덱 엔진을 고치지 않는다.
     - 동작 줄이기 설정 · ?print(인쇄) 에서는 움직이지 않고 끝 상태를 바로 보인다.
     - 움직임은 transform · opacity · stroke-dashoffset 위주로 둔다.

   예
     deckMotion.reveal('participation', '.fr-big li', { y: 18, dur: 420, stagger: 90 });
     deckMotion.timeline('aim-flow', (g, sec) => g.timeline()
       .from(sec.querySelectorAll('.af-step'), { y: 30, opacity: 0, stagger: .08, duration: .4 })
       .from(sec.querySelector('.af-loop'), { drawSVG: 0, duration: .8 }, '<.2'));
*/
(function () {
  'use strict';
  const PRINT = new URLSearchParams(location.search).has('print');
  const REDUCE = () => PRINT || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const G = window.gsap;
  if (G) {   // 있는 플러그인만 등록한다(파일을 빼도 깨지지 않게)
    const P = ['DrawSVGPlugin', 'MotionPathPlugin', 'MorphSVGPlugin', 'SplitText', 'CustomEase'].map(n => window[n]).filter(Boolean);
    if (P.length) G.registerPlugin(...P);
  }

  const find = s => {
    if (!s) return null;
    if (s instanceof Element) return s.closest('.slide') || s;
    return document.querySelector(`.slide[data-key="${s}"]`) || document.querySelector(s);
  };
  const isOn = sec => sec.classList.contains('on');

  /* 장마다 켜짐 · 꺼짐 처리를 모아 둔다 */
  const hooks = new Map();   // sec → [{ enter, leave }]
  function watch(sec, h) {
    if (!hooks.has(sec)) {
      hooks.set(sec, []);
      let was = isOn(sec);
      new MutationObserver(() => {
        const now = isOn(sec); if (now === was) return; was = now;
        hooks.get(sec).forEach(x => (now ? x.enter : x.leave)());
      }).observe(sec, { attributes: true, attributeFilter: ['class'] });
    }
    hooks.get(sec).push(h);
    if (isOn(sec)) h.enter();   // 등록할 때 이미 켜져 있으면 바로
  }

  /* 2. WAAPI 순차 등장 */
  function reveal(s, targets, o = {}) {
    const sec = find(s); if (!sec) return null;
    const els = () => typeof targets === 'string' ? [...sec.querySelectorAll(targets)] : [].concat(targets);
    const y = o.y ?? 16, x = o.x ?? 0, dur = o.dur ?? 420, stagger = o.stagger ?? 80, delay = o.delay ?? 0, ease = o.ease || 'cubic-bezier(.2,.7,.2,1)';
    let anims = [];
    const enter = () => {
      anims.forEach(a => a.cancel());
      if (REDUCE()) { anims = []; return; }
      anims = els().map((el, i) => el.animate(
        [{ opacity: 0, transform: `translate(${x}px, ${y}px)` }, { opacity: 1, transform: 'none' }],
        { duration: dur, delay: delay + i * stagger, easing: ease, fill: 'backwards' }));
    };
    const leave = () => { anims.forEach(a => a.cancel()); anims = []; };
    watch(sec, { enter, leave });
    return { enter, leave };
  }

  /* 3. GSAP 타임라인 */
  function timeline(s, build) {
    const sec = find(s); if (!sec || !G) return null;
    let tl = null;
    const make = () => { if (!tl) { tl = build(G, sec); if (tl && tl.pause) tl.pause(0); } return tl; };
    const enter = () => { const t = make(); if (!t) return; if (REDUCE()) t.progress(1).pause(); else t.restart(); };
    const leave = () => { if (tl) tl.pause(0); };
    watch(sec, { enter, leave });
    return { get tl() { return make(); }, enter, leave };
  }

  /* 1 · 공통 — 켜짐 · 꺼짐에 직접 걸기 */
  function on(s, enter, leave) { const sec = find(s); if (sec) watch(sec, { enter: enter || (() => {}), leave: leave || (() => {}) }); }

  window.deckMotion = { reveal, timeline, on, reduce: REDUCE, gsap: G || null, version: '2026-11-28' };
})();
