/* 3쪽(#s-aim) 메시지 강조 동적 효과(2026-11-28 사용자 지시 — '메세지 전달이 명료하도록').
   ⚠ 화면 전체는 종전 CSS 등장(aimUp, 1초 안)으로 바로 다 보인다(2026-11-27 지시 — 등장 지연 단축). 이 파일은 그 위에 '읽는 순서'만 얹는다.
   읽는 순서(낭독 순서와 같다)
     1. 머리 — '자동화'가 한 단 물러나고 '과학화'에 빛이 지나간다(자동화를 넘어 과학화로).
     2. 01 자동화 — 본연의 업무 여덟 항목이 차례로 짚인다.
     3. 02 과학화 — 01 의 '본연의 업무'와 02 의 '본연의 업무'에 같은 형광 밑줄(그 업무 = 이 업무), 줄 전체에 빛, '더 과학적으로' 밑줄이 그어진다.
     4. 03 자산화 — 화살표가 기술자의 자료 · 경험 · 지식에서 'AI 학습 자료 · 지식 기반'으로 밀려가고, 그 낱말에 금빛이 지나간다(전문가 경험 → AI 학습 자산).
     5. 법 제4조 — 제2호 '과학적'에 청색 형광 밑줄(02 과학화와 같은 색 = 같은 말), 오른쪽 결론이 앞으로 나선다. 제3호도 짚는다.
     6. 아래 화살표가 다시 그려지고 제1호 '지속가능한 발전'에 금색 형광 밑줄, 상자가 한 번 빛난다 — 궁극 목표.
   형광 밑줄(.mk)은 끝 화면에 남는다(인쇄 · 동작 줄이기에서도 같은 끝 화면). */
(function () {
  'use strict';
  const M = window.deckMotion, sec = document.getElementById('s-aim');
  if (!M || !M.gsap || !sec) return;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  M.timeline(sec, (g) => {
    const tl = g.timeline({ defaults: { ease: 'power2.out' } });
    const mk = (el, at, d = .45) => tl.fromTo(el, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: d, ease: 'power2.inOut' }, at);
    const shine = (el, at, d = .9) => tl.fromTo(el, { '--sh': '-60%' }, { '--sh': '160%', duration: d, ease: 'power1.inOut' }, at);
    const beam = (row, at) => { const b = document.createElement('i'); b.className = 'aim-beam'; b.setAttribute('aria-hidden', 'true'); row.appendChild(b);
      tl.fromTo(b, { xPercent: -110, opacity: 1 }, { xPercent: 260, duration: .9, ease: 'power1.inOut' }, at).set(b, { opacity: 0 }); };

    // 1. 머리
    tl.to($('.htop .q1'), { opacity: .6, duration: .5 }, .75);
    shine($('.htop .q2'), .8);
    tl.fromTo($('.htop .q2'), { scale: 1 }, { scale: 1.06, duration: .25, yoyo: true, repeat: 1, transformOrigin: '50% 70%' }, .85);
    // 2. 01 자동화 — 업무 항목을 차례로
    tl.to($$('.aim-m.m1 .sub .w'), { keyframes: [{ color: '#1f5fbf', y: -4, duration: .14 }, { color: '#313F5D', y: 0, duration: .24 }], stagger: .07 }, 1.3);
    mk($('.aim-m.m1 .txt .mk'), 1.25);
    // 3. 02 과학화
    mk($('.aim-m.key .txt .mk'), 2.05);
    beam($('.aim-m.key'), 2.1);
    tl.fromTo($('.aim-m.key .txt em'), { backgroundSize: 'auto, 0% 4px' }, { backgroundSize: 'auto, 100% 4px', duration: .55, ease: 'power2.inOut' }, 2.45);
    tl.fromTo($('.aim-m.key .tag'), { scale: 1 }, { scale: 1.12, duration: .22, yoyo: true, repeat: 1, transformOrigin: '0% 60%' }, 2.1);
    // 4. 03 자산화
    tl.fromTo($('.aim-m.m3 .txt .arr'), { x: -14, opacity: .2 }, { keyframes: [{ x: 10, opacity: 1, duration: .3 }, { x: 0, duration: .25 }], ease: 'power2.out' }, 2.85);
    shine($('.aim-m.m3 .txt b'), 3.05);
    // 5. 제2호 · 제3호
    mk($('.aim-r.core q .mk'), 3.55);
    beam($('.aim-r.core'), 3.6);
    tl.fromTo($('.aim-r.core strong'), { x: 0 }, { x: 10, duration: .25, yoyo: true, repeat: 1 }, 3.95);
    tl.fromTo($$('.aim-law > .aim-r')[1].querySelector('strong'), { x: 0 }, { x: 8, duration: .22, yoyo: true, repeat: 1 }, 4.45);
    // 6. 화살표 → 제1호
    tl.fromTo($$('.aim-dn path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .4, stagger: .2, ease: 'power1.inOut' }, 4.75);
    tl.fromTo($('.aim-dn svg'), { y: -6 }, { y: 0, duration: .5, ease: 'bounce.out' }, 5.05);
    mk($('.aim-r.top q .mk'), 5.3, .55);
    tl.fromTo($('.aim-r.top'), { boxShadow: '0 0 0 0 rgba(34,46,107,0)' }, { keyframes: [{ boxShadow: '0 0 0 7px rgba(34,46,107,.16)', duration: .35 }, { boxShadow: '0 0 0 0 rgba(34,46,107,0)', duration: .6 }] }, 5.4);
    tl.fromTo($('.aim-r.top strong'), { scale: 1 }, { scale: 1.08, duration: .25, yoyo: true, repeat: 1, transformOrigin: '0% 60%' }, 5.55);
    return tl;
  });

  /* ── 줄 클릭(2026-11-28 사용자 지시 — '첫 줄부터 마지막 줄까지 마우스 클릭하면 해당 줄에 동적 효과') ──
     머리 제목부터 제1호까지 열 줄. 누른 줄에 빛이 지나가고 그 줄의 강조(형광 밑줄 · 빛 · 화살표 …)가 다시 재생되며,
     나머지 줄은 옅어져 그 줄만 남는다(집중 표시, .aim-spot · .aim-lit — 덱 전역에 .lit 규칙이 있어 이름을 달리했다). 같은 줄을 다시 누르거나 장을 떠나면 집중 표시를 푼다.
     ⚠ 옅게 하기는 filter 로 한다 — 줄 요소에는 CSS 등장 애니메이션(aimUp, fill both)이 opacity 를 쥐고 있어 opacity 를 바꿀 수 없다. */
  const G = M.gsap, law = $$('.aim-law > .aim-r');
  const mk2 = el => G.fromTo(el, { backgroundSize: '0% 100%' }, { backgroundSize: '100% 100%', duration: .5, ease: 'power2.inOut' });
  const shine2 = el => G.fromTo(el, { '--sh': '-100%' }, { '--sh': '200%', duration: .9, ease: 'power1.inOut' });
  const pop = (el, s = 1.08, o = '0% 60%') => G.fromTo(el, { scale: 1 }, { scale: s, duration: .22, yoyo: true, repeat: 1, ease: 'power2.out', transformOrigin: o });
  const nudge = (el, x = 10) => G.fromTo(el, { x: 0 }, { x, duration: .24, yoyo: true, repeat: 1, ease: 'power2.out' });
  const LINES = [
    [$('.htop'), () => { G.fromTo($('.htop .q1'), { opacity: 1 }, { opacity: .6, duration: .5 }); shine2($('.htop .q2')); pop($('.htop .q2'), 1.1, '50% 70%'); }],
    [$('.aim-m.m1 .txt'), () => { mk2($('.aim-m.m1 .txt .mk')); pop($('.aim-m.m1 .txt .mk'), 1.06, '50% 70%'); }],
    [$('.aim-m.m1 .sub'), () => G.to($$('.aim-m.m1 .sub .w'), { keyframes: [{ color: '#1f5fbf', y: -5, duration: .14 }, { color: '#313F5D', y: 0, duration: .26 }], stagger: .08 })],
    [$('.aim-m.key'), () => { mk2($('.aim-m.key .txt .mk')); pop($('.aim-m.key .tag'), 1.12);
      G.fromTo($('.aim-m.key .txt em'), { backgroundSize: 'auto, 0% 4px' }, { backgroundSize: 'auto, 100% 4px', duration: .55, delay: .2, ease: 'power2.inOut' }); }],
    [$('.aim-m.m3'), () => { G.fromTo($('.aim-m.m3 .txt .arr'), { x: -14, opacity: .2 }, { keyframes: [{ x: 12, opacity: 1, duration: .3 }, { x: 0, duration: .25 }] });
      shine2($('.aim-m.m3 .txt b')); }],
    [$('.aim-lh'), () => G.fromTo($('.aim-lh'), { backgroundSize: '0% 3px' }, { backgroundSize: '100% 3px', duration: .6, ease: 'power2.inOut', yoyo: true, repeat: 1, repeatDelay: .9 })],
    [law[0], () => { mk2($('.aim-r.core q .mk')); nudge($('.aim-r.core strong')); }],
    [law[1], () => nudge(law[1].querySelector('strong'), 8)],
    [$('.aim-dn'), () => { G.fromTo($$('.aim-dn path'), { drawSVG: '0%' }, { drawSVG: '100%', duration: .4, stagger: .2, ease: 'power1.inOut' });
      G.fromTo($('.aim-dn svg'), { y: -8 }, { y: 0, duration: .6, delay: .3, ease: 'bounce.out' }); }],
    [law[2], () => { mk2($('.aim-r.top q .mk')); pop($('.aim-r.top strong'));
      G.fromTo(law[2], { boxShadow: '0 0 0 0 rgba(34,46,107,0)' }, { keyframes: [{ boxShadow: '0 0 0 7px rgba(34,46,107,.16)', duration: .35 }, { boxShadow: '0 0 0 0 rgba(34,46,107,0)', duration: .6 }] }); }]];
  let lit = null;
  const unspot = () => { sec.classList.remove('aim-spot'); LINES.forEach(([e]) => e.classList.remove('aim-lit')); lit = null; };
  LINES.forEach(([e, fx], i) => {
    if (!e) return;
    e.classList.add('aim-hit'); e.title = '누르면 이 줄을 강조';
    const wrap = document.createElement('i'); wrap.className = 'aim-hitfx'; wrap.setAttribute('aria-hidden', 'true');
    const b = document.createElement('i'); b.className = 'aim-beam'; wrap.appendChild(b); e.appendChild(wrap);
    e.addEventListener('click', ev => {
      ev.stopPropagation();
      if (lit === e) { unspot(); return; }
      LINES.forEach(([o]) => o && o.classList.toggle('aim-lit', o === e)); sec.classList.add('aim-spot'); lit = e;
      if (M.reduce()) return;
      G.fromTo(b, { xPercent: -110, opacity: 1 }, { xPercent: 300, duration: .9, ease: 'power1.inOut', onComplete: () => G.set(b, { opacity: 0 }) });
      fx();
    });
  });
  M.on(sec, null, unspot);
})();
