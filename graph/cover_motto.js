/* 1쪽 표지 — 송무백열(松茂柏悅) 카드(2026-11-30 사용자 지시 — '소나무 중심부를 클릭하면 다음 메세지가 멋지게, 한 번 더 클릭하면 사라지게').
   소나무 숲(graph/motion_cover.js 의 .cv-grove)의 나무를 누르면, 누른 자리에서 금빛 솔잎이 퍼지고 숲 위로 카드가 열린다.
     한자 네 글자가 차례로 내려앉으며 빛나고(글자 밑에 음 · 뜻) → 풀이 줄 → '기업경영이념으로 해석하면?' → 경영이념 문장이 낱말 단위로 떠오른다.
   한 번 더 누르면(나무 · 카드 어디든) 카드가 접히며 사라진다. 장을 떠나도 걷는다.
   기반 — GSAP(graph/deck-motion.js 가 싣는다). 동작 줄이기에서는 움직임 없이 바로 보이고 사라진다. */
(function () {
  'use strict';
  const sec = document.querySelector('.slide[data-key="cover"]');
  const G = window.gsap;
  if (!sec || !G) return;
  const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const css = document.createElement('style');
  css.textContent = `
  .cover1 .cv-grove .tr{pointer-events:visiblePainted;cursor:pointer}
  .cv-motto{position:absolute;left:410px;top:226px;width:770px;padding:26px 34px 24px;border-radius:22px;z-index:9;color:#F3F7EE;
    background:radial-gradient(ellipse at 20% 0%,rgba(140,198,63,.28),transparent 60%),linear-gradient(160deg,#0f3d26 0%,#0a2a1b 70%,#082116 100%);
    border:1.5px solid rgba(214,180,90,.75);box-shadow:0 30px 70px rgba(4,24,14,.45),0 0 0 6px rgba(214,180,90,.12),inset 0 1px 0 rgba(255,255,255,.12);
    font-family:var(--f);cursor:pointer;visibility:hidden}
  .cv-motto::before{content:'';position:absolute;inset:8px;border-radius:16px;border:1px solid rgba(214,180,90,.28);pointer-events:none}
  .cv-motto .hj{display:flex;justify-content:center;gap:34px}
  .cv-motto .hj span{display:flex;flex-direction:column;align-items:center;gap:4px}
  .cv-motto .hj b{font:900 84px/1 'Noto Serif KR','Noto Serif CJK KR','Batang','바탕',serif;letter-spacing:0;
    background:linear-gradient(180deg,#FFF4C2 0%,#E9C46A 45%,#B8862B 100%);-webkit-background-clip:text;background-clip:text;color:transparent;
    filter:drop-shadow(0 0 14px rgba(233,196,106,.45))}
  .cv-motto .hj i{font-style:normal;font-size:16px;font-weight:800;color:#CFE8B5;letter-spacing:.02em}
  .cv-motto .hj i s{text-decoration:none;color:#E9C46A;margin-right:5px}
  .cv-motto .kr{margin:16px 0 0;text-align:center;font-size:20px;white-space:nowrap;font-weight:700;line-height:1.5;color:#F3F7EE}
  .cv-motto .kr b{color:#E9C46A}
  .cv-motto .rule{height:1px;margin:16px 40px 14px;background:linear-gradient(90deg,transparent,rgba(214,180,90,.8),transparent)}
  .cv-motto .q{text-align:center}
  .cv-motto .q em{display:inline-block;font-style:normal;font-size:16px;font-weight:800;color:#0a2a1b;background:#8CC63F;padding:4px 14px;border-radius:999px;letter-spacing:.02em}
  .cv-motto blockquote{margin:12px 0 0;font-size:25px;font-weight:800;line-height:1.5;letter-spacing:-.02em;color:#fff}
  .cv-motto blockquote .w{display:inline-block;white-space:pre}
  .cv-motto blockquote .hl{color:#B9E58A}
  .cv-motto-leaf{position:absolute;width:9px;height:3px;border-radius:2px;z-index:9;pointer-events:none}`;
  document.head.appendChild(css);

  const card = document.createElement('div');
  card.className = 'cv-motto'; card.setAttribute('role', 'dialog'); card.setAttribute('aria-label', '송무백열 — 기업경영이념');
  const HJ = [['松', '송', '소나무'], ['茂', '무', '무성하다'], ['柏', '백', '잣나무'], ['悅', '열', '기뻐하다']];
  const QUOTE = '"고객과 파트너, 구성원의 성장을 시기 없이 진심으로 기뻐하며, 상생의 가치로 함께 번영한다."';
  const HL = ['고객과', '파트너,', '구성원의', '상생의', '번영한다."'];
  card.innerHTML = `<div class="hj">${HJ.map(([c, e, m]) => `<span><b>${c}</b><i><s>${e}</s>${m}</i></span>`).join('')}</div>
    <p class="kr"><b>송무백열(松茂柏悅)</b> : 소나무(松)가 무성하게(茂) 자라면 잣나무(柏)가 기뻐한다(悅)</p>
    <div class="rule"></div>
    <div class="q"><em>기업경영이념으로 해석하면?</em>
      <blockquote>${QUOTE.split(' ').map(w => `<span class="w${HL.includes(w) ? ' hl' : ''}">${w} </span>`).join('')}</blockquote></div>`;
  sec.appendChild(card);
  const chars = card.querySelectorAll('.hj b'), gloss = card.querySelectorAll('.hj i'), words = card.querySelectorAll('blockquote .w');
  const kr = card.querySelector('.kr'), rule = card.querySelector('.rule'), qq = card.querySelector('.q em');

  let open = false, tl = null;
  const K = () => sec.getBoundingClientRect().width / sec.offsetWidth || 1;
  function burst(x, y) {   // 누른 자리에서 금빛 · 연두 솔잎이 퍼진다
    if (reduce()) return;
    const cols = ['#E9C46A', '#FFF4C2', '#8CC63F', '#4C9F38', '#B9E58A'];
    for (let i = 0; i < 26; i++) {
      const d = document.createElement('i'); d.className = 'cv-motto-leaf'; d.style.background = cols[i % cols.length]; sec.appendChild(d);
      const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 110;
      G.fromTo(d, { x, y, rotation: Math.random() * 360, opacity: 1, scale: 1.2 },
        { x: x + Math.cos(a) * r, y: y + Math.sin(a) * r - 50, rotation: '+=' + (180 + Math.random() * 360), opacity: 0, scale: .4,
          duration: .9 + Math.random() * .5, ease: 'power2.out', onComplete: () => d.remove() });
    }
  }
  function show(x, y) {
    open = true; if (tl) tl.kill();
    G.set(card, { visibility: 'visible', transformOrigin: `${x - 410}px ${y - 226}px` });
    if (reduce()) { G.set([card, chars, gloss, kr, rule, qq, words], { clearProps: 'opacity,transform', opacity: 1 }); return; }
    tl = G.timeline()
      .fromTo(card, { opacity: 0, scale: .2, rotation: -3 }, { opacity: 1, scale: 1, rotation: 0, duration: .6, ease: 'back.out(1.5)' })
      .fromTo(chars, { opacity: 0, y: -60, scale: 1.6, rotationX: 90 }, { opacity: 1, y: 0, scale: 1, rotationX: 0, duration: .55, stagger: .16, ease: 'back.out(2.2)' }, .25)
      .fromTo(chars, { filter: 'drop-shadow(0 0 34px rgba(255,236,160,1))' }, { filter: 'drop-shadow(0 0 14px rgba(233,196,106,.45))', duration: .7, stagger: .16 }, .45)
      .fromTo(gloss, { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: .35, stagger: .16 }, .55)
      .fromTo(kr, { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: .5 }, 1.15)
      .fromTo(rule, { scaleX: 0 }, { scaleX: 1, duration: .6, ease: 'power2.inOut' }, 1.5)
      .fromTo(qq, { opacity: 0, scale: .5 }, { opacity: 1, scale: 1, duration: .45, ease: 'back.out(2.5)' }, 1.75)
      .fromTo(words, { opacity: 0, y: 16, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: .45, stagger: .07, ease: 'power2.out' }, 2.1)
      .to(chars, { scale: 1.08, duration: .25, stagger: .08, yoyo: true, repeat: 1, ease: 'sine.inOut' }, '+=.1');
  }
  function hide(now) {
    open = false; if (tl) tl.kill();
    if (now || reduce()) { G.set(card, { visibility: 'hidden' }); return; }
    tl = G.timeline().to(words, { opacity: 0, y: -8, duration: .2, stagger: .015 })
      .to(card, { opacity: 0, scale: .6, rotation: 2, duration: .4, ease: 'back.in(1.6)' }, .1)
      .set(card, { visibility: 'hidden' });
  }
  sec.addEventListener('cover:christmas', () => hide(true));
  sec.addEventListener('click', e => {
    const tree = e.target.closest && e.target.closest('.cv-grove .tr');
    const onCard = e.target.closest && e.target.closest('.cv-motto');
    if (!tree && !onCard) return;
    e.stopPropagation();
    if (tree?.closest('.cv-grove.christmas')) return;
    if (open) { hide(); return; }
    if (!tree) return;
    const s = sec.getBoundingClientRect(), k = K(), x = (e.clientX - s.left) / k, y = (e.clientY - s.top) / k;
    burst(x, y); show(x, y);
  });
  document.addEventListener('deck:slidechange', e => { if (open && !(e.detail && e.detail.index === 0)) hide(true); });
})();
