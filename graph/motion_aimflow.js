/* 4쪽(#s-aim-flow) 과학화 빛 연출(2026-11-28 사용자 지시 — '4페이지 열릴 때 과학화에 해당하는 부분은 빛나는 동적 효과 초반에').
   장이 켜지면 처음 약 2.6초 동안 02 과학화에 해당하는 것만 차례로 빛난다.
     1. 머리 '과학화' 낱말에 빛이 지나가고, 범례 '02 과학화' 색칸이 맥동한다.
     2. 과학화 단계 셋(3 현황조사 · 4 예측평가 · 8 사후환경영향조사)의 계단이 청색 빛무리로 차례로 번쩍인다.
     3. 그 아래 청색 지시선이 다시 그려지고, 과학화 문구(표본에서 전수로 … / 고해상도 시공간 예측 … / 모니터링 자료 축적 …)가 빛나며 떠오른다.
   끝 화면에는 빛이 남지 않는다(인쇄 · 동작 줄이기는 바로 끝 화면). 기반 graph/deck-motion.js · GSAP DrawSVG. */
(function () {
  'use strict';
  const M = window.deckMotion, sec = document.getElementById('s-aim-flow');
  if (!M || !M.gsap || !sec) return;
  const GLOW = 'drop-shadow(0 0 10px rgba(63,160,216,.95)) drop-shadow(0 0 22px rgba(79,195,200,.6))', OFF = 'drop-shadow(0 0 0px rgba(63,160,216,0)) drop-shadow(0 0 0px rgba(79,195,200,0))';
  M.timeline(sec, (g) => {
    const $$ = s => [...sec.querySelectorAll(s)];
    const steps = $$('.af-step.foc'), leads = $$('.af-ld.s2'), texts = $$('.af-sc');
    const q2 = sec.querySelector('.htop .q2'), sw = sec.querySelector('.af-lg rect:nth-of-type(2)');
    const tl = g.timeline({ defaults: { ease: 'power2.out' } });
    tl.fromTo(q2, { '--sh': '-100%' }, { '--sh': '200%', duration: .9, ease: 'power1.inOut' }, .15)
      .fromTo(q2, { scale: 1 }, { scale: 1.1, duration: .25, yoyo: true, repeat: 1, transformOrigin: '50% 70%' }, .2);
    if (sw) tl.fromTo(sw, { filter: OFF }, { keyframes: [{ filter: GLOW, duration: .25 }, { filter: OFF, duration: .6 }], repeat: 1 }, .3);
    steps.forEach((st, i) => {
      const at = .45 + i * .28;
      tl.fromTo(st, { filter: OFF }, { keyframes: [{ filter: GLOW, duration: .3 }, { filter: OFF, duration: .9, ease: 'power1.in' }] }, at);
      if (leads[i]) tl.fromTo(leads[i], { drawSVG: '0%' }, { drawSVG: '100%', duration: .3, ease: 'power1.out' }, at + .15);
      if (texts[i]) tl.fromTo(texts[i], { opacity: 0, y: -8, filter: OFF }, { keyframes: [{ opacity: 1, y: 0, filter: GLOW, duration: .35 }, { filter: OFF, duration: .9, ease: 'power1.in' }] }, at + .3);
    });
    return tl;
  });
})();
