/* 웨비나 판 3쪽(#s-aim) 줄 클릭 강조(2026-12-16) — 세 주제 블록 · 법 조문 줄을 누르면 그 줄에 빛이 지나가고 나머지는 옅어진다. 다시 누르거나 장을 떠나면 푼다.
   원본 판의 motion_aim.js 와 같은 조작이다(원본은 3쪽 구성이 달라 종전 파일을 쓴다). 등장 움직임은 덱의 CSS 에 있다. */
(function () {
  'use strict';
  const sec = document.getElementById('s-aim'); if (!sec) return;
  const L = [...sec.querySelectorAll('.am-c, .aim-r')];
  const clear = () => { sec.classList.remove('aim-spot'); L.forEach(e => e.classList.remove('aim-lit')); };
  L.forEach(e => {
    e.classList.add('aim-hit'); e.title = '누르면 이 항목을 강조';
    e.addEventListener('click', ev => {
      ev.stopPropagation();
      const was = e.classList.contains('aim-lit'); clear();
      if (!was) { e.classList.add('aim-lit'); sec.classList.add('aim-spot'); }
    });
  });
  document.addEventListener('deck:slidechange', clear);
})();
