/* 1쪽 표지 웨비나 판 크리스마스 트리 인터랙션(2026-12-13 사용자 지시).
   크리스마스 트리를 클릭하면:
     1) 안나와 크리스토프가 트리 꼭대기에 걸터앉아 다리를 흔들며 반갑게 손인사
     2) 스벤(왼쪽)과 올라프(오른쪽)가 트리 뒤에서 빼꼼 고개를 내민 뒤 걸어 나와 신나게 인사하고 다시 트리 뒤로 돌아간다.
   cover_santa.js 의 createCoverChristmas 안에서 attachCoverFrozenTree(trees, groveSvg, NS, playAuroraSfx) 로 연결한다.
   cover_cinema.js 의 원형 거울 영상과 같은 트리 클릭을 공유하되, 트리가 자란 뒤(treeGrow > 0.35)에는 언제든 즉시 동작한다. */
(function () {
  'use strict';

  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const easeOutBack = u => {
    u = clamp(u, 0, 1);
    const c1 = 1.70158, c3 = c1 + 1;
    return 1 + c3 * Math.pow(u - 1, 3) + c1 * Math.pow(u - 1, 2);
  };

  function svgEl(NS, tag, at, parent) {
    const e = document.createElementNS(NS, tag);
    for (const a in at) e.setAttribute(a, at[a]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function injectDefs(groveSvg, NS) {
    let defs = groveSvg.querySelector('defs');
    if (!defs) {
      defs = svgEl(NS, 'defs', {}, null);
      groveSvg.insertBefore(defs, groveSvg.firstChild);
    }
    if (defs.querySelector('#ftAnnaCape')) return defs;
    const tmp = document.createElementNS(NS, 'svg');
    tmp.innerHTML = `<defs>
      <linearGradient id="ftSkin" x1="20%" y1="0%" x2="80%" y2="100%">
        <stop offset="0%" stop-color="#fff0e4"/><stop offset="55%" stop-color="#fbd9c4"/><stop offset="100%" stop-color="#e5b396"/>
      </linearGradient>
      <linearGradient id="ftAnnaHair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#dc7b40"/><stop offset="50%" stop-color="#b44f24"/><stop offset="100%" stop-color="#7c2e12"/>
      </linearGradient>
      <linearGradient id="ftAnnaCape" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#e63b88"/><stop offset="52%" stop-color="#b6185f"/><stop offset="100%" stop-color="#6d0b37"/>
      </linearGradient>
      <linearGradient id="ftAnnaSkirt" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#2f70ba"/><stop offset="55%" stop-color="#1c4a87"/><stop offset="100%" stop-color="#112c54"/>
      </linearGradient>
      <linearGradient id="ftKrisHair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#fbe39c"/><stop offset="55%" stop-color="#deb04d"/><stop offset="100%" stop-color="#a57922"/>
      </linearGradient>
      <linearGradient id="ftKrisCoat" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#686f7a"/><stop offset="55%" stop-color="#454b54"/><stop offset="100%" stop-color="#292d34"/>
      </linearGradient>
      <linearGradient id="ftFur" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#faf7f0"/><stop offset="58%" stop-color="#e0d9cc"/><stop offset="100%" stop-color="#b9b0a0"/>
      </linearGradient>
      <radialGradient id="ftSnow" cx="35%" cy="28%" r="70%">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="62%" stop-color="#edf7ff"/><stop offset="100%" stop-color="#bddaf2"/>
      </radialGradient>
      <linearGradient id="ftCarrot" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffb44c"/><stop offset="50%" stop-color="#f26d16"/><stop offset="100%" stop-color="#b84208"/>
      </linearGradient>
      <linearGradient id="ftSvenBody" x1="15%" y1="0%" x2="85%" y2="100%">
        <stop offset="0%" stop-color="#9e8572"/><stop offset="55%" stop-color="#76604f"/><stop offset="100%" stop-color="#4c3b30"/>
      </linearGradient>
      <linearGradient id="ftSvenMane" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f5eedf"/><stop offset="60%" stop-color="#dcd0ba"/><stop offset="100%" stop-color="#b4a48c"/>
      </linearGradient>
      <radialGradient id="ftSparkGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fffce0" stop-opacity="1"/><stop offset="45%" stop-color="#9eeeff" stop-opacity=".55"/><stop offset="100%" stop-color="#9eeeff" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    while (tmp.firstChild.firstChild) defs.appendChild(tmp.firstChild.firstChild);
    return defs;
  }

  /* ── 1. 안나 리그 (트리 위에 걸터앉아 두 다리를 살랑살랑 흔들며 손인사) ──
     로컬 원점 (0, 0) = 트리 가지 위에 걸터앉는 엉덩이/좌석 중심.
     다리: y = 0 → +38, 상체·머리: y = 0 → -74. */
  // 손목 회전과 손가락 실루엣은 팔의 궤적과 별도로 움직인다.
  function wavingHand(el,parent,side,size) {
    const wrist = el('g',{},parent);
    const palm = el('g',{transform:`scale(${side*size} ${size})`},wrist);
    el('path',{d:'M-2 2Q-3 0 -3 -3L-2.5 -6Q-2 -7 -1.5 -6L-1.3 -3.5L-1 -7Q-.35 -8 .1 -7L.25 -3.6L.8 -6.6Q1.6 -7.3 1.8 -6.2L1.6 -3L2.4 -5Q3.2 -5.6 3.3 -4.6L2.8 -.8L4.3 -2Q5.8 -2.1 5 -1L2 2Z',fill:'url(#ftSkin)',stroke:'#a66047','stroke-width':.44},palm);
    el('path',{d:'M-2 1Q0 2 2 1M-1 -2Q1 -2 2 0',fill:'none',stroke:'#cc8e70','stroke-width':.45},palm);
    return (x,y,wave)=>wrist.setAttribute('transform',`translate(${x} ${y}) rotate(${wave})`);
  }

  function createAnnaRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'ft-anna' }, parent);

    // 등 뒤 마젠타 겨울 망토 (바람에 살랑)
    const capeBack = el('path', { fill: 'url(#ftAnnaCape)', stroke: '#5d092e', 'stroke-width': '1.0', 'stroke-linejoin': 'round' }, g);

    // 걸터앉아 아래로 드리운 두 다리 (검정 겨울 부츠 + 금빛 테두리 — 무릎을 굽혀 가지 위에 걸터앉은 실루엣)
    el('ellipse', { cx: '0', cy: '10', rx: '16', ry: '4.2', fill: '#0b2238', opacity: '.34' }, g);
    const mkLeg = (ox, sgn) => {
      const lg = el('g', { transform: `translate(${ox} 8)` }, g);
      el('path', { d: 'M-3.4 0L-4.0 17L3.4 17L4.0 0Z', fill: '#192a47', stroke: '#0e182a', 'stroke-width': '.7' }, lg);
      el('path', { d: 'M-4.4 14L-5.0 26C-5.0 28.8 -3.2 30.2 0.8 30.2L8.4 30.2C10.8 30.2 11.0 26.8 8.4 25.6L4.2 24.0L3.8 14Z', fill: '#1d1c22', stroke: '#0c0b0e', 'stroke-width': '.9' }, lg);
      el('path', { d: 'M-4.2 15.6Q0 17.6 4.0 15.6', fill: 'none', stroke: '#f0c659', 'stroke-width': '1.3', 'stroke-linecap': 'round' }, lg);
      el('path', { d: 'M-4.0 28.8H8.6', fill: 'none', stroke: '#524f5e', 'stroke-width': '1.1', 'stroke-linecap': 'round' }, lg);
      return { g: lg, ox, sgn };
    };
    const legL = mkLeg(-6.0, -1), legR = mkLeg(6.0, 1);

    // 앉은 자세의 로열 블루 주름 치마 + 로즈말링 자수 밑단
    el('path', {
      d: 'M-14.5 -10C-19.5 -2 -22 7 -18.5 12.5Q-8 16.5 0 14.2Q8 16.5 18.5 12.5C22 7 19.5 -2 14.5 -10Z',
      fill: 'url(#ftAnnaSkirt)', stroke: '#0d2244', 'stroke-width': '1.1', 'stroke-linejoin': 'round'
    }, g);
    el('path', { d: 'M-17 9.6Q-8 13.6 0 11.4Q8 13.6 17 9.6', fill: 'none', stroke: '#e84d8a', 'stroke-width': '1.8', 'stroke-linecap': 'round' }, g);
    el('path', { d: 'M-15.5 7.4Q-8 11.2 0 9.0Q8 11.2 15.5 7.4', fill: 'none', stroke: '#72d4c8', 'stroke-width': '1.0', 'stroke-dasharray': '2.4 3.2', 'stroke-linecap': 'round' }, g);

    // 상체 그룹 (살짝 기우뚱 · 숨쉬기)
    const upper = el('g', {}, g);

    // 오른팔 (트리 가지/크리스토프 쪽에 살포시 짚는 팔)
    const armR = el('path', { d: 'M9.5 -35Q17 -24 14.5 -10', fill: 'none', stroke: '#86d2f5', 'stroke-width': '5.2', 'stroke-linecap': 'round' }, upper);
    const handR = el('circle', { cx: '14.5', cy: '-9.5', r: '3.0', fill: 'url(#ftSkin)', stroke: '#c78c70', 'stroke-width': '.6' }, upper);

    // 짙은 네이비 코르셋 + 아렌델 로즈말링 금·청록 꽃무늬 + 연하늘 블라우스 칼라
    el('path', { d: 'M-11 -39Q0 -42 11 -39L13 -10Q0 -6 -13 -10Z', fill: '#1a2338', stroke: '#0c1220', 'stroke-width': '1.0', 'stroke-linejoin': 'round' }, upper);
    el('path', { d: 'M-9 -38Q0 -34 9 -38L7 -32Q0 -29 -7 -32Z', fill: '#9ce0ff', stroke: '#5fa8cf', 'stroke-width': '.6' }, upper);
    // 코르셋 앞면 장식
    el('path', { d: 'M-5 -28Q0 -32 5 -28M-6 -20Q0 -25 6 -20M0 -31V-13', fill: 'none', stroke: '#f0c659', 'stroke-width': '1.1', 'stroke-linecap': 'round' }, upper);
    el('circle', { cx: '0', cy: '-24', r: '2.1', fill: '#e84d8a' }, upper);
    el('circle', { cx: '-4.2', cy: '-17', r: '1.3', fill: '#64d1c2' }, upper);
    el('circle', { cx: '4.2', cy: '-17', r: '1.3', fill: '#64d1c2' }, upper);

    // 마젠타 숄더 망토 앞여밈 + 황금 브로치 + 폼폼 테두리
    el('path', { d: 'M-13.5 -39Q0 -32 13.5 -39L15 -29Q0 -22 -15 -29Z', fill: 'url(#ftAnnaCape)', stroke: '#6b0c37', 'stroke-width': '.9' }, upper);
    el('circle', { cx: '0', cy: '-34.5', r: '2.4', fill: '#ffd86b', stroke: '#9c6c10', 'stroke-width': '.7' }, upper);
    for (const px of [-11, -6, 0, 6, 11]) {
      el('circle', { cx: px, cy: px === 0 ? -25.2 : Math.abs(px) === 6 ? -26.2 : -28.0, r: '1.5', fill: '#ff8cc2' }, upper);
    }

    // 왼팔 (반갑게 흔드는 팔!)
    const armL = el('path', { fill: 'none', stroke: '#86d2f5', 'stroke-width': '5.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, upper);
    const armLTrim = el('path', { fill: 'none', stroke: '#1b4a87', 'stroke-width': '1.2', 'stroke-linecap': 'round' }, upper);
    const handL = wavingHand(el,upper,1,1);

    // 목
    el('rect', { x: '-3.0', y: '-47', width: '6.0', height: '9', rx: '2.5', fill: 'url(#ftSkin)' }, upper);

    // 머리 그룹
    const head = el('g', { transform: 'translate(0 -56)' }, upper);
    // 뒷머리
    el('ellipse', { cx: '0', cy: '-1', rx: '12.5', ry: '12.2', fill: 'url(#ftAnnaHair)', stroke: '#69260e', 'stroke-width': '.9' }, head);
    // 양갈래 땋은 머리 (안나의 트레이드마크!)
    const braidL = el('g', { transform: 'translate(-10 6)' }, head);
    const braidR = el('g', { transform: 'translate(10 6)' }, head);
    const buildBraid = (bg, sgn) => {
      for (let i = 0; i < 6; i++) {
        el('ellipse', {
          cx: (sgn * (i * .45)).toFixed(1),
          cy: (i * 3.8).toFixed(1),
          rx: (3.3 - i * .22).toFixed(1),
          ry: '2.5',
          fill: 'url(#ftAnnaHair)',
          stroke: '#6e280f',
          'stroke-width': '.55'
        }, bg);
      }
      // 리본 묶음 + 끝머리
      el('rect', { x: (sgn * 2.4 - 2.3).toFixed(1), y: '21.5', width: '4.6', height: '2.2', rx: '1', fill: '#57c9b8' }, bg);
      el('path', { d: `M${(sgn * 2.4 - 1.6).toFixed(1)} 23.5Q${(sgn * 2.6).toFixed(1)} 29 ${(sgn * 2.4 + 2.0).toFixed(1)} 23.5Z`, fill: 'url(#ftAnnaHair)' }, bg);
    };
    buildBraid(braidL, -1);
    buildBraid(braidR, 1);

    // 얼굴
    el('path', { d: 'M-10.2 -3.5Q-10.5 6 -4.5 9.5Q0 12.2 4.5 9.5Q10.5 6 10.2 -3.5Q0 -15 -10.2 -3.5Z', fill: 'url(#ftSkin)', stroke: '#c98f74', 'stroke-width': '.7' }, head);
    // 발그레한 볼 + 귀여운 주근깨
    el('ellipse', { cx: '-6.2', cy: '2.8', rx: '2.8', ry: '1.6', fill: '#f47b8c', opacity: '.48' }, head);
    el('ellipse', { cx: '6.2', cy: '2.8', rx: '2.8', ry: '1.6', fill: '#f47b8c', opacity: '.48' }, head);
    for (const [fx, fy] of [[-5.6, 2.2], [-4.3, 2.8], [5.6, 2.2], [4.3, 2.8]]) {
      el('circle', { cx: fx, cy: fy, r: '.42', fill: '#b87050', opacity: '.65' }, head);
    }

    // 큰 초롱초롱한 청록 눈 (깜빡임 지원)
    const eyesG = el('g', {}, head);
    const mkEye = sgn => {
      const eg = el('g', { transform: `translate(${sgn * 4.3} -.6)` }, eyesG);
      el('ellipse', { cx: '0', cy: '0', rx: '2.6', ry: '2.1', fill: '#ffffff' }, eg);
      el('circle', { cx: sgn * .2, cy: '.2', r: '1.75', fill: '#1f7a7c' }, eg);
      el('circle', { cx: sgn * .2, cy: '.1', r: '1.0', fill: '#141926' }, eg);
      el('circle', { cx: '-.7', cy: '-.8', r: '.65', fill: '#ffffff' }, eg);
      el('path', { d: `M${-sgn * 2.8} -1.2Q0 -3.6 ${sgn * 3.1} -1.5`, fill: 'none', stroke: '#2b1812', 'stroke-width': '1.2', 'stroke-linecap': 'round' }, eg);
      el('path', { d: `M${-sgn * 2.4} -4.2Q0 -5.6 ${sgn * 2.6} -4.0`, fill: 'none', stroke: '#8c3b1b', 'stroke-width': '1.0', 'stroke-linecap': 'round' }, eg);
      return eg;
    };
    mkEye(-1); mkEye(1);
    const blinkL = el('path', { d: 'M-6.8 -.4Q-4.3 1.2 -1.8 -.4', fill: 'none', stroke: '#2b1812', 'stroke-width': '1.3', 'stroke-linecap': 'round', opacity: '0' }, head);
    const blinkR = el('path', { d: 'M1.8 -.4Q4.3 1.2 6.8 -.4', fill: 'none', stroke: '#2b1812', 'stroke-width': '1.3', 'stroke-linecap': 'round', opacity: '0' }, head);

    el('path',{d:'M-8 -4Q-5 -6 -2 -4.7M2 -4.5Q5 -6 8 -4',stroke:'#843d25','stroke-width':.92,fill:'none'},head);
    el('path',{d:'M-.5 -1L-1.4 2.3L.6 3L.2 1Z',fill:'#d08c6a',opacity:.5},head);
    el('path',{d:'M-9 0Q-9 7 0 10Q-6 7 -9 0',fill:'#b9635c',opacity:.36},head);
    // 코 & 환한 웃는 입
    el('path', { d: 'M-.7 2.4Q0 3.2 .8 2.4', fill: 'none', stroke: '#c8836b', 'stroke-width': '.75', 'stroke-linecap': 'round' }, head);
    el('path', { d: 'M-3.4 4.8Q0 8.5 3.4 4.8Q0 5.6 -3.4 4.8Z', fill: '#c83e5d', stroke: '#8c1f3a', 'stroke-width': '.5' }, head);
    el('path', { d: 'M-2.2 5.3Q0 6.2 2.2 5.3', fill: 'none', stroke: '#ffffff', 'stroke-width': '.85', 'stroke-linecap': 'round' }, head);

    // 앞머리 + 안나의 상징인 흰 브릿지 한 가닥!
    el('path', {
      d: 'M-11.2 -2Q-12.5 -12.5 -2 -14.2Q8 -15.5 11.4 -4.5Q12.2 -1 10.2 1.5Q9.2 -6.5 4.2 -8.2Q-2 -6.5 -6.2 -7.6Q-9.5 -5.5 -10.2 1.2Z',
      fill: 'url(#ftAnnaHair)', stroke: '#69260e', 'stroke-width': '.7'
    }, head);
    el('path',{d:'M-10 -5Q-10 -11 -2 -13M-8 -8Q-3 -8 2 -12M-9 -7Q-4 -6 2 -10M6 -11Q10 -9 11 -3',fill:'none',stroke:'#ffbe7a','stroke-width':.65,opacity:.75},head);
    // 흰 브릿지 (White streak)
    el('path', { d: 'M3.2 -12.8Q7.5 -10.2 9.2 -3.6Q7.2 -6.4 3.0 -8.4Z', fill: '#f6fbff', opacity: '.94' }, head);

    function render(t, waveBoost = 0) {
      // 걸터앉은 두 다리가 번갈아 살랑살랑 흔들림
      const swingL = -6 + Math.sin(t * 3.2) * 20;
      const swingR = 6 + Math.sin(t * 3.2 + 1.9) * 20;
      legL.g.setAttribute('transform', `translate(${legL.ox} 8) rotate(${swingL.toFixed(1)})`);
      legR.g.setAttribute('transform', `translate(${legR.ox} 8) rotate(${swingR.toFixed(1)})`);

      // 상체 살짝 기우뚱 + 망토 살랑
      const lean = 3.2 + Math.sin(t * 1.9) * 2.4;
      upper.setAttribute('transform', `rotate(${lean.toFixed(1)} 0 -10)`);
      const flap = Math.sin(t * 3.4) * 4.5;
      capeBack.setAttribute('d', `M-13 -36C${(-25 - flap).toFixed(1)} -18 ${(-27 - flap * 1.2).toFixed(1)} 2 ${(-20 - flap * .7).toFixed(1)} 16Q0 21 ${(20 + flap * .5).toFixed(1)} 14C${(24 + flap * .8).toFixed(1)} 0 ${(22 + flap * .6).toFixed(1)} -18 13 -36Z`);

      // 왼팔 반갑게 흔들기
      const wv = Math.sin(t * 5.2 + waveBoost * .8) * (11 + waveBoost * 7);
      const sx = -11, sy = -34;
      const ex = -22, ey = -45 + wv * .22;
      const hx = -26 + wv * .55, hy = -62 - Math.abs(wv) * .18;
      const dArm = `M${sx} ${sy}L${ex} ${ey}L${hx} ${hy}`;
      armL.setAttribute('d', dArm);
      armLTrim.setAttribute('d', `M${(hx - 2).toFixed(1)} ${(hy + 4).toFixed(1)}L${(hx + 2).toFixed(1)} ${(hy + 5).toFixed(1)}`);
      handL(hx,hy,-12 + wv*1.8);

      // 고개 & 양갈래 땋은 머리 살랑
      const hTilt = -4 + Math.sin(t * 2.2) * 4.5;
      head.setAttribute('transform', `translate(0 -56) rotate(${hTilt.toFixed(1)})`);
      braidL.setAttribute('transform', `translate(-10 6) rotate(${(-hTilt * .6 + Math.sin(t * 3.0) * 3.5).toFixed(1)})`);
      braidR.setAttribute('transform', `translate(10 6) rotate(${(-hTilt * .6 - Math.sin(t * 3.0 + .6) * 3.5).toFixed(1)})`);

      // 자연스러운 눈 깜빡임
      const blinkCycle = t % 3.6;
      const isBlink = blinkCycle > 3.44 && blinkCycle < 3.56;
      eyesG.setAttribute('opacity', isBlink ? '0' : '1');
      blinkL.setAttribute('opacity', isBlink ? '1' : '0');
      blinkR.setAttribute('opacity', isBlink ? '1' : '0');
    }

    return { g, render };
  }

  /* ── 2. 크리스토프 리그 (안나 옆 트리 위에 나란히 걸터앉아 부츠를 흔들며 환하게 손인사) ── */
  function createKristoffRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'ft-kristoff' }, parent);

    // 걸터앉아 아래로 드리운 두 다리 (짙은 바지 + 털 달린 겨울 부츠 — 가지 위에 걸터앉은 실루엣)
    el('ellipse', { cx: '0', cy: '11', rx: '18', ry: '4.6', fill: '#0b2238', opacity: '.34' }, g);
    const mkLeg = (ox, sgn) => {
      const lg = el('g', { transform: `translate(${ox} 8)` }, g);
      el('path', { d: 'M-4.4 0L-4.8 17L4.4 17L4.8 0Z', fill: '#2c3038', stroke: '#15181e', 'stroke-width': '.8' }, lg);
      // 털 부츠 발목 커프스
      el('ellipse', { cx: '0', cy: '15.5', rx: '5.6', ry: '2.8', fill: 'url(#ftFur)', stroke: '#9e9688', 'stroke-width': '.7' }, lg);
      // 튼튼한 갈색 겨울 부츠
      el('path', { d: 'M-5.0 16L-5.6 28C-5.6 31.2 -3.4 32.6 1.2 32.6L10.2 32.6C12.8 32.6 13.0 28.8 10.0 27.4L5.0 25.2L4.6 16Z', fill: '#573c28', stroke: '#2c1c11', 'stroke-width': '.95' }, lg);
      el('path', { d: 'M-4.6 31.0H10.2', fill: 'none', stroke: '#2a1c12', 'stroke-width': '1.4', 'stroke-linecap': 'round' }, lg);
      return { g: lg, ox, sgn };
    };
    const legL = mkLeg(-7.0, -1), legR = mkLeg(7.0, 1);

    // 앉은 자세의 튜닉 밑단 (털 트리밍)
    el('path', { d: 'M-16 -10L-19 10Q0 15 19 10L16 -10Z', fill: 'url(#ftKrisCoat)', stroke: '#1f2329', 'stroke-width': '1.0' }, g);
    el('path', { d: 'M-19.5 8Q0 13.5 19.5 8Q20.5 13 17.5 14.5Q0 19 -17.5 14.5Q-20.5 13 -19.5 8Z', fill: 'url(#ftFur)', stroke: '#a39a8c', 'stroke-width': '.8' }, g);

    const upper = el('g', {}, g);

    // 왼팔 (안나 쪽 트리 가지를 짚고 편안히 기댄 팔)
    el('path', { d: 'M-13 -40Q-21 -26 -17 -10', fill: 'none', stroke: '#4c525c', 'stroke-width': '6.8', 'stroke-linecap': 'round' }, upper);
    el('circle', { cx: '-17', cy: '-9.5', r: '3.5', fill: '#35261c', stroke: '#1a120d', 'stroke-width': '.7' }, upper);

    // 넓은 어깨의 사미족 스타일 겨울 튜닉 + 붉은 허리띠 + 털 칼라
    el('path', { d: 'M-15.5 -44Q0 -47 15.5 -44L17 -10Q0 -6 -17 -10Z', fill: 'url(#ftKrisCoat)', stroke: '#1f2329', 'stroke-width': '1.1', 'stroke-linejoin': 'round' }, upper);
    // 가슴 V자 털 여밈 + 앞트임
    el('path', { d: 'M-14 -43L-4 -29L0 -26L4 -29L14 -43Q0 -47 -14 -43Z', fill: 'url(#ftFur)', stroke: '#a69d8f', 'stroke-width': '.8' }, upper);
    el('line', { x1: '0', y1: '-26', x2: '0', y2: '-8', stroke: '#23272e', 'stroke-width': '1.3' }, upper);
    // 붉은 직조 허리띠 (크리스토프의 트레이드마크!)
    el('path', { d: 'M-16.5 -14.5Q0 -10.5 16.5 -14.5L17 -8.5Q0 -4.5 -17 -8.5Z', fill: '#c92a35', stroke: '#7a1219', 'stroke-width': '.8' }, upper);
    el('path', { d: 'M-14 -11.5Q0 -8 14 -11.5', fill: 'none', stroke: '#ffd670', 'stroke-width': '1.1', 'stroke-dasharray': '2.5 3.5' }, upper);
    // 어깨 털 장식
    el('ellipse', { cx: '-13.5', cy: '-40', rx: '4.5', ry: '2.8', fill: 'url(#ftFur)', stroke: '#a69d8f', 'stroke-width': '.6' }, upper);
    el('ellipse', { cx: '13.5', cy: '-40', rx: '4.5', ry: '2.8', fill: 'url(#ftFur)', stroke: '#a69d8f', 'stroke-width': '.6' }, upper);

    // 오른팔 (활기차게 손인사하는 팔!)
    const armR = el('path', { fill: 'none', stroke: '#4c525c', 'stroke-width': '6.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, upper);
    const cuffR = el('circle', { r: '3.8', fill: 'url(#ftFur)', stroke: '#9f9789', 'stroke-width': '.7' }, upper);
    const handR = wavingHand(el,upper,-1,1.16);

    // 목
    el('rect', { x: '-3.8', y: '-53', width: '7.6', height: '10', rx: '3', fill: 'url(#ftSkin)' }, upper);

    // 머리 그룹
    const head = el('g', { transform: 'translate(0 -63)' }, upper);
    // 뒷머리 (풍성한 금발)
    el('ellipse', { cx: '0', cy: '-2', rx: '13.2', ry: '12.5', fill: 'url(#ftKrisHair)', stroke: '#876018', 'stroke-width': '.85' }, head);
    // 듬직한 얼굴형
    el('path', { d: 'M-10.5 -4Q-10.8 5.5 -5.8 10.2Q0 12.6 5.8 10.2Q10.8 5.5 10.5 -4Q0 -15 -10.5 -4Z', fill: 'url(#ftSkin)', stroke: '#c48a6f', 'stroke-width': '.75' }, head);
    el('ellipse', { cx: '-6.5', cy: '2.8', rx: '2.5', ry: '1.4', fill: '#eb8080', opacity: '.35' }, head);
    el('ellipse', { cx: '6.5', cy: '2.8', rx: '2.5', ry: '1.4', fill: '#eb8080', opacity: '.35' }, head);

    // 친근한 눈
    const eyesG = el('g', {}, head);
    const mkEye = sgn => {
      const eg = el('g', { transform: `translate(${sgn * 4.5} -.8)` }, eyesG);
      el('ellipse', { cx: '0', cy: '0', rx: '2.5', ry: '1.85', fill: '#ffffff' }, eg);
      el('circle', { cx: -sgn * .2, cy: '.1', r: '1.5', fill: '#5b4228' }, eg);
      el('circle', { cx: -sgn * .2, cy: '.1', r: '.85', fill: '#181410' }, eg);
      el('circle', { cx: '-.6', cy: '-.7', r: '.55', fill: '#ffffff' }, eg);
      el('path', { d: `M${-sgn * 2.6} -3.8Q0 -5.2 ${sgn * 2.8} -3.6`, fill: 'none', stroke: '#9c7224', 'stroke-width': '1.4', 'stroke-linecap': 'round' }, eg);
      return eg;
    };
    mkEye(-1); mkEye(1);
    const blinkL = el('path', { d: 'M-6.8 -.6Q-4.5 .9 -2.2 -.6', fill: 'none', stroke: '#3a2718', 'stroke-width': '1.2', 'stroke-linecap': 'round', opacity: '0' }, head);
    const blinkR = el('path', { d: 'M2.2 -.6Q4.5 .9 6.8 -.6', fill: 'none', stroke: '#3a2718', 'stroke-width': '1.2', 'stroke-linecap': 'round', opacity: '0' }, head);

    el('path',{d:'M-9 1Q-8 11 0 11Q8 11 9 1Q6 7 4 7Q0 10 -4 7Z',fill:'#9b6847',opacity:.25},head);
    el('path',{d:'M-1 -2L-2.3 2.7L0 3.8L2.1 2.5L.6 1Z',fill:'#c37856',opacity:.48},head);
    el('path',{d:'M-7 -1.8Q-5 -3.4 -2 -1.9M2 -1.9Q5 -3.5 7 -1.8',fill:'none',stroke:'#674225','stroke-width':.7},eyesG);
    // 듬직한 코 & 시원한 미소
    el('path', { d: 'M-1.1 2.8Q0 3.8 1.2 2.8', fill: 'none', stroke: '#bf7f63', 'stroke-width': '.9', 'stroke-linecap': 'round' }, head);
    el('path', { d: 'M-4.2 5.4Q0 9.4 4.4 5.2Q0 6.2 -4.2 5.4Z', fill: '#9f343c', stroke: '#691b22', 'stroke-width': '.55' }, head);
    el('path', { d: 'M-3.0 5.9Q0 6.9 3.2 5.8', fill: 'none', stroke: '#ffffff', 'stroke-width': '1.0', 'stroke-linecap': 'round' }, head);

    el('path',{d:'M-12 -6L-10 2L-8 -7M11 -7L10 2L8 -8',fill:'url(#ftKrisHair)'},head);
    // 옆으로 자연스럽게 넘긴 크리스토프 금발 앞머리
    el('path', {
      d: 'M-12.2 -1.5C-14.2 -11 -7.5 -17.5 1.5 -16.8C10.2 -16.2 14.5 -10 12.6 -1.5C11.5 -6.2 8.2 -9.2 3.5 -9.6C-1.5 -7.0 -6.2 -6.8 -9.8 -8.2C-10.8 -5.5 -11.2 -3 -12.2 -1.5Z',
      fill: 'url(#ftKrisHair)', stroke: '#876018', 'stroke-width': '.75', 'stroke-linejoin': 'round'
    }, head);
    el('path', { d: 'M-7 -12.5Q0 -15.5 7.5 -11.8M-4 -10.5Q2 -12.8 8.5 -8.5', fill: 'none', stroke: '#fff3c4', 'stroke-width': '.9', 'stroke-linecap': 'round', opacity: '.75' }, head);

    el('path',{d:'M-12 -8Q-5 -5 4 -13Q2 -7 -5 -5L-3 -7Q-9 -4 -12 -8M3 -10Q9 -9 11 -4L10 -9Z',fill:'url(#ftKrisHair)',stroke:'#bc842d','stroke-width':.45},head);
    for (let i=-3;i<=3;i++) {
      el('path',{d:`M${i*3.4} -44l-1 4 2 -1 1 3`,stroke:'#fff3d6','stroke-width':.85,opacity:.74,fill:'none'},upper);
    }
    function render(t, waveBoost = 0) {
      const swingL = -5 + Math.sin(t * 2.5 + .7) * 16;
      const swingR = 5 + Math.sin(t * 2.5 + 2.6) * 16;
      legL.g.setAttribute('transform', `translate(${legL.ox} 8) rotate(${swingL.toFixed(1)})`);
      legR.g.setAttribute('transform', `translate(${legR.ox} 8) rotate(${swingR.toFixed(1)})`);

      const lean = -2.8 + Math.sin(t * 1.65 + .9) * 2.2;
      upper.setAttribute('transform', `rotate(${lean.toFixed(1)} 0 -10)`);

      // 오른팔 반갑게 흔들기
      const wv = Math.sin(t * 4.6 + waveBoost * .8 + .8) * (12 + waveBoost * 7);
      const sx = 14, sy = -38;
      const ex = 26, ey = -48 + wv * .2;
      const hx = 30 - wv * .52, hy = -67 - Math.abs(wv) * .16;
      armR.setAttribute('d', `M${sx} ${sy}L${ex} ${ey}L${hx} ${hy}`);
      cuffR.setAttribute('cx', (hx - (hx - ex) * .22).toFixed(1));
      cuffR.setAttribute('cy', (hy - (hy - ey) * .22).toFixed(1));
      handR(hx,hy,12 - wv*1.8);

      const hTilt = 3.5 + Math.sin(t * 1.9 + 1.1) * 4.0;
      head.setAttribute('transform', `translate(0 -63) rotate(${hTilt.toFixed(1)})`);

      const blinkCycle = (t + 1.7) % 4.1;
      const isBlink = blinkCycle > 3.94 && blinkCycle < 4.06;
      eyesG.setAttribute('opacity', isBlink ? '0' : '1');
      blinkL.setAttribute('opacity', isBlink ? '1' : '0');
      blinkR.setAttribute('opacity', isBlink ? '1' : '0');
    }

    return { g, render };
  }

  /* ── 3. 올라프 리그 (트리 뒤에서 빼꼼 나와 통통 뛰며 나뭇가지 팔을 흔드는 눈사람!) ──
     로컬 원점 (0, 0) = 발바닥, 키 약 88px. */
  function createOlafRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'ft-olaf' }, parent);

    const shd = el('ellipse', { cx: '0', cy: '2', rx: '19', ry: '4.8', fill: '#081a33', opacity: '.34' }, g);
    const body = el('g', {}, g);

    // 둥근 눈덩이 발 둘
    const footL = el('ellipse', { cx: '-8.5', cy: '-3.5', rx: '6.8', ry: '4.5', fill: 'url(#ftSnow)', stroke: '#9ab9d4', 'stroke-width': '.9' }, body);
    const footR = el('ellipse', { cx: '8.5', cy: '-3.5', rx: '6.8', ry: '4.5', fill: 'url(#ftSnow)', stroke: '#9ab9d4', 'stroke-width': '.9' }, body);

    // 아래 큰 눈덩이 (배)
    el('ellipse', { cx: '0', cy: '-19', rx: '18.5', ry: '15.2', fill: 'url(#ftSnow)', stroke: '#9ab9d4', 'stroke-width': '1.0' }, body);
    // 중간 눈덩이 (가슴)
    el('ellipse', { cx: '0', cy: '-39.5', rx: '13.2', ry: '11.0', fill: 'url(#ftSnow)', stroke: '#9ab9d4', 'stroke-width': '.95' }, body);

    // 숯 단추 3개 (올라프의 시그니처!)
    el('ellipse', { cx: '0', cy: '-40.5', rx: '2.8', ry: '2.5', fill: '#23262c' }, body);
    el('ellipse', { cx: '-.4', cy: '-24.0', rx: '3.2', ry: '2.8', fill: '#23262c' }, body);
    el('ellipse', { cx: '.4', cy: '-14.2', rx: '3.0', ry: '2.6', fill: '#23262c' }, body);

    // 나뭇가지 양팔 (손가락 가지 3개씩!)
    const armL = el('g', {}, body);
    const armLPath = el('path', { fill: 'none', stroke: '#5d3a1e', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armL);
    const armR = el('g', {}, body);
    const armRPath = el('path', { fill: 'none', stroke: '#5d3a1e', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, armR);

    // 머리 그룹 (긴 타원형 눈 머리 + 당근 코 + 대왕 앞니 + 나뭇가지 머리카락 3가닥)
    const head = el('g', { transform: 'translate(0 -61)' }, body);
    // 나뭇가지 머리카락 3가닥
    el('path', { d: 'M-2 -15Q-6 -24 -9 -27M0 -15.5Q0 -25 2 -30M2.5 -15Q7 -23 11 -25', fill: 'none', stroke: '#4d2e16', 'stroke-width': '1.8', 'stroke-linecap': 'round' }, head);
    // 올라프 특유의 살짝 길쭉한 볼록 눈 머리
    el('path', {
      d: 'M-10.5 -10C-13.5 -2 -14.2 8 -9.5 13.5C-4.5 17.5 4.5 17.5 9.5 13.5C14.2 8 13.5 -2 10.5 -10C7.5 -16.5 -7.5 -16.5 -10.5 -10Z',
      fill: 'url(#ftSnow)', stroke: '#9ab9d4', 'stroke-width': '1.0'
    }, head);
    // 환하게 벌린 입 + 시그니처 대왕 앞니 1개!
    el('path', { d: 'M-8.2 4.5Q0 14.5 8.2 4.5Q0 6.8 -8.2 4.5Z', fill: '#2c1e26', stroke: '#1b1117', 'stroke-width': '.7' }, head);
    el('rect', { x: '-3.1', y: '5.5', width: '6.2', height: '4.2', rx: '1.1', fill: '#ffffff', stroke: '#cfdbe6', 'stroke-width': '.4' }, head);

    // 큰 눈과 익살스러운 갈색 눈썹
    el('ellipse', { cx: '-4.2', cy: '-4.2', rx: '3.2', ry: '3.6', fill: '#ffffff', stroke: '#8ca9c4', 'stroke-width': '.6' }, head);
    el('ellipse', { cx: '4.2', cy: '-4.2', rx: '3.2', ry: '3.6', fill: '#ffffff', stroke: '#8ca9c4', 'stroke-width': '.6' }, head);
    el('circle', { cx: '-3.8', cy: '-3.9', r: '1.6', fill: '#19181d' }, head);
    el('circle', { cx: '3.8', cy: '-3.9', r: '1.6', fill: '#19181d' }, head);
    el('circle', { cx: '-4.4', cy: '-4.7', r: '.6', fill: '#ffffff' }, head);
    el('circle', { cx: '3.2', cy: '-4.7', r: '.6', fill: '#ffffff' }, head);
    el('path', { d: 'M-7.5 -9.5Q-4.2 -11.8 -1.2 -9.2M1.2 -9.2Q4.2 -11.8 7.5 -9.5', fill: 'none', stroke: '#5c3c22', 'stroke-width': '1.5', 'stroke-linecap': 'round' }, head);

    // 밝은 주황색 당근 코!
    el('path', { d: 'M-1.5 -1.4L13.5 1.8L-1.2 3.2Z', fill: 'url(#ftCarrot)', stroke: '#9e3806', 'stroke-width': '.75', 'stroke-linejoin': 'round' }, head);
    el('path', { d: 'M2.5 -.2L2.2 2.4M6.2 .5L5.9 2.2M9.5 1.1L9.3 2.0', fill: 'none', stroke: '#b84208', 'stroke-width': '.65', 'stroke-linecap': 'round' }, head);

    function render(t, walkAmt = 0, excite = 0) {
      // 신나는 통통 바운스 + 뒤뚱뒤뚱 걸음
      const hopFreq = walkAmt > .1 ? 7.8 : 4.4;
      const hopH = (walkAmt > .1 ? 10 : 5.5) + excite * 11;
      const hop = Math.abs(Math.sin(t * hopFreq)) * hopH;
      const waddle = Math.sin(t * hopFreq) * (walkAmt > .1 ? 7.5 : 4.2);
      body.setAttribute('transform', `translate(0 ${(-hop).toFixed(1)}) rotate(${waddle.toFixed(1)} 0 -22)`);
      shd.setAttribute('rx', (19 - hop * .25).toFixed(1));
      shd.setAttribute('opacity', (.34 * Math.max(.35, 1 - hop / 32)).toFixed(2));

      footL.setAttribute('cy', (-3.5 - Math.max(0, Math.sin(t * hopFreq)) * 3.5 * (walkAmt > .1 ? 1 : .4)).toFixed(1));
      footR.setAttribute('cy', (-3.5 - Math.max(0, -Math.sin(t * hopFreq)) * 3.5 * (walkAmt > .1 ? 1 : .4)).toFixed(1));

      // 나뭇가지 양팔 흔들기!
      const wL = Math.sin(t * (6.2 + excite * 3)) * (13 + excite * 6);
      const wR = Math.sin(t * (6.2 + excite * 3) + 1.2) * (13 + excite * 6);
      const lx = -31, ly = -56 + wL;
      const rx = 31, ry = -56 + wR;
      armLPath.setAttribute('d', `M-11 -40L-21 -47L${lx.toFixed(1)} ${ly.toFixed(1)}M${lx.toFixed(1)} ${ly.toFixed(1)}L${(lx - 5).toFixed(1)} ${(ly - 4).toFixed(1)}M${lx.toFixed(1)} ${ly.toFixed(1)}L${(lx - 6).toFixed(1)} ${(ly + 2).toFixed(1)}M${lx.toFixed(1)} ${ly.toFixed(1)}L${(lx - 2).toFixed(1)} ${(ly - 6).toFixed(1)}`);
      armRPath.setAttribute('d', `M11 -40L21 -47L${rx.toFixed(1)} ${ry.toFixed(1)}M${rx.toFixed(1)} ${ry.toFixed(1)}L${(rx + 5).toFixed(1)} ${(ry - 4).toFixed(1)}M${rx.toFixed(1)} ${ry.toFixed(1)}L${(rx + 6).toFixed(1)} ${(ry + 2).toFixed(1)}M${rx.toFixed(1)} ${ry.toFixed(1)}L${(rx + 2).toFixed(1)} ${(ry - 6).toFixed(1)}`);

      const hTilt = Math.sin(t * 3.1) * 7.5;
      head.setAttribute('transform', `translate(0 -61) rotate(${hTilt.toFixed(1)})`);
    }

    return { g, render };
  }

  /* ── 4. 스벤 리그 (트리 뒤에서 빼꼼 나와 씩씩하게 걸어 나와 반기는 순록!) ──
     로컬 원점 (0, 0) = 발굽 바닥, 오른쪽(+x)을 기본으로 바라보며 scaleX(-1) 로 반전 가능.
     루돌프와 확실히 구분되도록 잿빛 갈색 털 · 풍성한 크림색 목 갈기 · 커다란 뿔 · 사미족 마구 · 유쾌한 혀 내민 미소! */
  function createSvenRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'ft-sven' }, parent);

    const shd = el('ellipse', { cx: '0', cy: '2.5', rx: '34', ry: '6.5', fill: '#081a33', opacity: '.34' }, g);
    const po = el('g', {}, g);

    // 뒷다리(먼 쪽)
    const legBL = el('g', {}, po);
    const legBLp = el('path', { fill: 'none', stroke: '#4c3c31', 'stroke-width': '7.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legBL);
    const hoofBL = el('ellipse', { rx: '4.5', ry: '3.2', fill: '#1f1916' }, legBL);

    const legFL = el('g', {}, po);
    const legFLp = el('path', { fill: 'none', stroke: '#4c3c31', 'stroke-width': '7.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legFL);
    const hoofFL = el('ellipse', { rx: '4.4', ry: '3.2', fill: '#1f1916' }, legFL);

    // 복슬한 크림색 꼬리
    const tail = el('path', { fill: '#f2eadb', stroke: '#5b483a', 'stroke-width': '1.0', 'stroke-linejoin': 'round' }, po);

    // 튼튼한 몸통 + 밝은 배 + 사미족 스타일 붉은·파랑 마구 띠
    el('ellipse', { cx: '-2', cy: '-42', rx: '27', ry: '15.5', fill: 'url(#ftSvenBody)', stroke: '#3c2e24', 'stroke-width': '1.2' }, po);
    el('ellipse', { cx: '-1', cy: '-35', rx: '19', ry: '6.8', fill: '#c4b49e', opacity: '.72' }, po);
    // 사미족 마구 띠 (가슴 & 등)
    el('path', { d: 'M12 -53Q18 -42 13 -31', fill: 'none', stroke: '#b82530', 'stroke-width': '4.8', 'stroke-linecap': 'round' }, po);
    el('path', { d: 'M12 -53Q18 -42 13 -31', fill: 'none', stroke: '#f5d26b', 'stroke-width': '1.2', 'stroke-dasharray': '2.4 3.4' }, po);
    el('path', { d: 'M-10 -56Q-8 -42 -11 -29', fill: 'none', stroke: '#22588c', 'stroke-width': '3.8', 'stroke-linecap': 'round' }, po);

    // 앞쪽 다리 (가까운 쪽)
    const legBR = el('g', {}, po);
    const legBRp = el('path', { fill: 'none', stroke: '#7a6352', 'stroke-width': '8.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legBR);
    const hoofBR = el('ellipse', { rx: '4.8', ry: '3.4', fill: '#221c18' }, legBR);

    const legFR = el('g', {}, po);
    const legFRp = el('path', { fill: 'none', stroke: '#7a6352', 'stroke-width': '8.0', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, legFR);
    const hoofFR = el('ellipse', { rx: '4.6', ry: '3.4', fill: '#221c18' }, legFR);

    // 스벤의 트레이드마크: 목을 감싸는 풍성하고 복슬복슬한 크림색 갈기!
    el('path', {
      d: 'M10 -55C18 -64 26 -62 29 -51C34 -44 31 -32 23 -28C16 -25 10 -31 8 -38C5 -45 6 -51 10 -55Z',
      fill: 'url(#ftSvenMane)', stroke: '#7c6d5a', 'stroke-width': '1.0', 'stroke-linejoin': 'round'
    }, po);
    el('path', { d: 'M14 -46Q21 -43 25 -47M12 -39Q20 -36 26 -40', fill: 'none', stroke: '#ffffff', 'stroke-width': '1.1', 'stroke-linecap': 'round', opacity: '.65' }, po);

    // 목에서 가슴까지 겹쳐지는 갈기
    for (let row=0;row<3;row++) {
      for (let i=0;i<7;i++) {
        const x=8+i*3.4, y=-55+row*7+Math.sin(i*.6)*3;
        el('path',{d:`M${x} ${y}q0 5 ${1+i*.45} ${8+Math.sin(i*2)}q-1 -4 2 -7`,fill:i%2?'#efdfc2':'#fff2dc',stroke:'#aa9279','stroke-width':.45,opacity:.74},po);
      }
    }
    // 머리 + 커다란 순록 뿔 + 쫑긋 귀 + 정겨운 큰 갈색 주둥이 & 혀!
    const head = el('g', { transform: 'translate(26 -66)' }, po);
    // 웅장한 두 갈래 순록 뿔
    const antD1 = 'M-4 -10C-10 -22 -16 -32 -12 -44M-10 -24L-22 -26M-13 -33L-4 -39M-13 -38L-22 -42';
    const antD2 = 'M4 -10C10 -23 18 -33 15 -45M11 -25L23 -27M14 -34L5 -40M15 -39L24 -43';
    for (const d of [antD1, antD2]) {
      el('path', { d, fill: 'none', stroke: '#2c1e14', 'stroke-width': '4.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, head);
      el('path', { d, fill: 'none', stroke: '#6c4f38', 'stroke-width': '2.6', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, head);
    }
    for(const side of [-1,1]) {
      const rack=el('g',{transform:`scale(${side} 1)`},head);
      el('path',{d:'M5 -13Q17 -32 13 -45Q20 -38 14 -27L22 -29L26 -34Q25 -25 13 -24L8 -13Z',fill:'#a37950',stroke:'#64432e','stroke-width':.7},rack);
      el('path',{d:'M6 -15Q14 -28 15 -37M14 -26L21 -28',stroke:'#efd4a3','stroke-width':.85,fill:'none'},rack);
    }
    // 팔랑이는 두 귀
    const earL = el('path', { d: 'M-8 -7C-17 -12 -20 -6 -13 -1Z', fill: '#7d6554', stroke: '#3c2e24', 'stroke-width': '.9' }, head);
    const earR = el('path', { d: 'M7 -8C14 -14 19 -9 12 -3Z', fill: '#7d6554', stroke: '#3c2e24', 'stroke-width': '.9' }, head);
    // 머리 본체 + 밝은 주둥이
    el('ellipse', { cx: '1', cy: '-1', rx: '12.5', ry: '10.8', fill: 'url(#ftSvenBody)', stroke: '#3c2e24', 'stroke-width': '1.1' }, head);
    el('ellipse', { cx: '12.5', cy: '3.2', rx: '10.5', ry: '7.2', fill: '#d6c6b2', stroke: '#5a4638', 'stroke-width': '.95' }, head);
    // 짙은 갈색 큼직한 순록 코 (루돌프 빨간 코와 확실히 다름!)
    el('ellipse', { cx: '20.5', cy: '1.2', rx: '4.6', ry: '3.8', fill: '#3a2820', stroke: '#1c120d', 'stroke-width': '.8' }, head);
    el('ellipse', { cx: '19.4', cy: '0', rx: '1.6', ry: '1.0', fill: '#8a7265', opacity: '.72' }, head);
    // 해맑게 웃는 입 + 쏘옥 내민 귀여운 분홍 혀!
    el('path', { d: 'M8 6.8Q14 11.2 19.5 6.8', fill: 'none', stroke: '#3c2820', 'stroke-width': '1.4', 'stroke-linecap': 'round' }, head);
    const tongue = el('path', { d: 'M12.5 8.5Q15.2 14.5 17.5 8.8Z', fill: '#f2798f', stroke: '#b5455c', 'stroke-width': '.7' }, head);
    // 정겨운 큰 눈
    el('ellipse', { cx: '5.2', cy: '-3.5', rx: '3.2', ry: '3.5', fill: '#ffffff', stroke: '#3c2e24', 'stroke-width': '.6' }, head);
    el('circle', { cx: '6.0', cy: '-3.3', r: '1.8', fill: '#2a1c12' }, head);
    el('circle', { cx: '5.3', cy: '-4.2', r: '.7', fill: '#ffffff' }, head);
    el('path', { d: 'M1.8 -8.2Q5.2 -10.5 8.6 -8.0', fill: 'none', stroke: '#3c281c', 'stroke-width': '1.4', 'stroke-linecap': 'round' }, head);

    el('path',{d:'M-9 -8Q-6 -15 -1 -16L-3 -12L3 -15L1 -12L7 -12L2 -8L-3 -6Z',fill:'#886546',stroke:'#5d422d','stroke-width':.65},head);
    el('path',{d:'M-6 -8L-2 -12M-2 -9L2 -12M1 -9L4 -11',stroke:'#ebcf9a','stroke-width':.7},head);
    el('ellipse',{cx:22,cy:2,rx:1.5,ry:1,fill:'#190f0c'},head);
    el('path',{d:'M10 3L6 4M11 4L7 6M12 5L9 7',stroke:'#73513b','stroke-width':.55},head);
    const lid=el('path',{d:'M1.7 -3.5Q5 -10 8.7 -3.5Q5.3 4 1.7 -3.5',fill:'#917155',opacity:0},head);
    let bounce = 0;
    function setLeg(pathEl, hoofEl, ox, oy, swing, lift) {
      const kx = ox + swing * .55 + (ox<0 ? -3.6 : 2.7), ky = oy + 17 - lift * .35;
      const ex = ox + swing, ey = oy + 34 - lift + bounce;
      pathEl.setAttribute('d', `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`);
      hoofEl.setAttribute('cx', ex.toFixed(1));
      hoofEl.setAttribute('cy', (ey + 1.5).toFixed(1));
    }

    function render(t, walkAmt = 0, excite = 0) {
      const trot = t * 9.5;
      bounce = Math.abs(Math.sin(trot))*3*walkAmt + (1-walkAmt)*(.6+.55*Math.sin(t*2.7)+excite);
      lid.setAttribute('opacity', Math.max(0,1-Math.abs(t%3.7-2.1)/.13));
      po.setAttribute('transform', `translate(0 ${(-bounce).toFixed(1)})`);
      shd.setAttribute('rx', (34 - bounce * .5).toFixed(1));

      if (walkAmt > .05) {
        const s1 = Math.sin(trot) * 14 * walkAmt, l1 = Math.max(0, Math.cos(trot)) * 11 * walkAmt;
        const s2 = -s1, l2 = Math.max(0, -Math.cos(trot)) * 11 * walkAmt;
        setLeg(legBLp, hoofBL, -18, -36, s2, l2);
        setLeg(legBRp, hoofBR, -13, -36, s1, l1);
        setLeg(legFLp, hoofFL, 11, -36, s1, l1);
        setLeg(legFRp, hoofFR, 16, -36, s2, l2);
      } else {
        // 제자리에서 신나게 앞발 톡톡!
        const paw = Math.max(0, Math.sin(t * 4.2)) * (6 + excite * 7);
        setLeg(legBLp, hoofBL, -18, -36, -2, 0);
        setLeg(legBRp, hoofBR, -13, -36, 1, 0);
        setLeg(legFLp, hoofFL, 11, -36, 0, 0);
        setLeg(legFRp, hoofFR, 16, -36, paw * .9, paw);
      }

      // 꼬리 살랑살랑
      const tw = Math.sin(t * 9.2) * 5;
      tail.setAttribute('d', `M-27 -44Q-36 ${(-54 + tw).toFixed(1)} -32 ${(-59 + tw).toFixed(1)}Q-24 -52 -25 -40Z`);

      // 고개 끄덕끄덕 + 귀 팔랑 + 혀 달랑
      const nod = Math.sin(t * 3 + excite*.6) * (6.5 + excite * 4);
      head.setAttribute('transform', `translate(26 ${(-66 + Math.sin(t * 3.0) * 2).toFixed(1)}) rotate(${nod.toFixed(1)})`);
      const earW = Math.sin(t * 5.6) * 6;
      earL.setAttribute('transform', `rotate(${earW.toFixed(1)} -8 -7)`);
      earR.setAttribute('transform', `rotate(${(-earW).toFixed(1)} 7 -8)`);
      tongue.setAttribute('transform', `rotate(${(Math.sin(t * 7.5) * 8).toFixed(1)} 15 8.5)`);
    }

    return { g, render };
  }

  /* ── 5. 메인 크리스마스 트리 인터랙션 컨트롤러 ── */
  window.attachCoverFrozenTree = function attachCoverFrozenTree(trees, groveSvg, NS, onMagicSfx) {
    if (!trees?.length || !groveSvg) return null;
    const defs = injectDefs(groveSvg, NS);

    // 1) 트리 뒤 층 (스벤 & 올라프 — 트리 뒤에서 빼꼼 나와 걸어 나옴!)
    const behindLayer = svgEl(NS, 'g', { class: 'xm-frozen-behind', opacity: '0', style: 'pointer-events:none' }, null);
    groveSvg.insertBefore(behindLayer, defs.nextSibling);

    // 2) 트리 앞/위 층 (안나 & 크리스토프 — 트리 꼭대기에 걸터앉음 + 마법 반짝이)
    const overLayer = svgEl(NS, 'g', { class: 'xm-frozen-over', opacity: '0', style: 'pointer-events:none' }, groveSvg);

    const svenWrap = svgEl(NS, 'g', { opacity: '0' }, behindLayer);
    const olafWrap = svgEl(NS, 'g', { opacity: '0' }, behindLayer);
    const pairWrap = svgEl(NS, 'g', { opacity: '0' }, overLayer);
    const annaWrap = svgEl(NS, 'g', {}, pairWrap);
    const krisWrap = svgEl(NS, 'g', {}, pairWrap);
    const fxWrap = svgEl(NS, 'g', {}, overLayer);

    const sven = createSvenRig(svenWrap, NS);
    const olaf = createOlafRig(olafWrap, NS);
    const anna = createAnnaRig(annaWrap, NS);
    const kristoff = createKristoffRig(krisWrap, NS);

    // 트리 위 마법 반짝이 & 눈꽃 파티클 14개
    const sparkles = Array.from({ length: 14 }, (_, i) => {
      const isHeart = i === 0 || i === 7;
      const d = isHeart
        ? 'M0 2C-4 -2 -5 -6 -2 -7C0 -8 0 -5 0 -5C0 -5 0 -8 2 -7C5 -6 4 -2 0 2Z'
        : 'M0 -5L1.4 -1.4L5 0L1.4 1.4L0 5L-1.4 1.4L-5 0L-1.4 -1.4Z';
      return {
        e: svgEl(NS, 'path', {
          d,
          fill: isHeart ? '#ff9ec8' : (i % 3 === 0 ? '#fff4a8' : i % 2 ? '#aef4ff' : '#ffffff'),
          opacity: '0'
        }, fxWrap),
        ph: i * .47,
        ang: (i / 14) * Math.PI * 2,
        rad: 26 + (i % 4) * 18,
        isHeart
      };
    });

    // 숲의 가로 범위와 바닥선 계산
    const frontTrees = trees.filter(p => !p.back);
    const tallFrontTrees = frontTrees.filter(p => p.H >= 120);
    const defaultPerchTree = tallFrontTrees.reduce((best, p) => (!best || p.H > best.H ? p : best), trees[7] || trees[0]);
    const groveMinX = Math.min(...trees.map(p => p.x));
    const groveMaxX = Math.max(...trees.map(p => p.x));
    const groundY = Math.max(...frontTrees.map(p => p.y)) + 2;

    function pickPerchTree(clicked) {
      if (clicked && !clicked.back && clicked.H >= 120) return clicked;
      if (!clicked || !tallFrontTrees.length) return defaultPerchTree;
      return tallFrontTrees.reduce((best, p) => (Math.abs(p.x - clicked.x) < Math.abs(best.x - clicked.x) ? p : best), defaultPerchTree);
    }

    function getTreePerchPos(p, treeGrow) {
      const growScale = p.back ? .32 : (p.kind === 'fir' ? .52 : .44);
      const S = 1 + treeGrow * growScale;
      let localX = 0, localY = -p.H * .82;
      if (p.kind === 'pine' && p.snowAnchors && p.snowAnchors.length) {
        let topA = p.snowAnchors[0];
        for (let i = 1; i < p.snowAnchors.length; i++) {
          if (p.snowAnchors[i].y < topA.y) topA = p.snowAnchors[i];
        }
        localX = topA.x;
        localY = topA.y - topA.rx * .02;
      } else if (p.kind === 'fir') {
        localX = 0;
        localY = -p.H * .76;
      }
      return { x: p.x + localX * S, y: p.y + localY * S };
    }

    // 트리 클릭 히트 영역 (cover_cinema.js 와 공존: 트리가 자란 뒤 treeGrow > 0.35 이면 즉시 클릭 가능!)
    let ready = false;
    let startTime = -1;
    let burstTime = -1;
    let lastNow = performance.now() / 1000;
    let activeTree = defaultPerchTree;
    let hidden = true;
    const SHOW_DUR = 16.5;

    function trigger(clickedTree) {
      if (!ready) return;
      const now = lastNow || (performance.now() / 1000);
      if (startTime >= 0) {
        const et = now - startTime;
        if (et < SHOW_DUR - 2.6) {
          // 이미 나와 있는 동안 다시 클릭하면 반갑게 앙코르 반응 + 체류 시간 연장!
          burstTime = now;
          if (clickedTree) activeTree = pickPerchTree(clickedTree);
          if (et > 8.5) startTime = now - 3.2;
          return;
        }
      }
      activeTree = pickPerchTree(clickedTree);
      startTime = now;
      burstTime = now;
      // 효과음은 여기서 내지 않는다(2026-12-13 사용자 지시) — 왼쪽 클릭은 엘사 연출도 함께 시작하고(graph/cover_cinema.js), 샤르르 효과음은 엘사가 팔을 펼칠 때 한 번만 난다(cover_santa.js)
    }

    const hitPaths = trees.map(p => {
      const hit = svgEl(NS, 'path', {
        class: 'ft-tree-hit',
        d: `M0 ${(-1.12 * p.H).toFixed(1)}L${(-.38 * p.H).toFixed(1)} 0H${(.38 * p.H).toFixed(1)}Z`,
        fill: 'transparent',
        style: 'pointer-events:none;cursor:pointer'
      }, p.treeG);
      p.treeG.addEventListener('pointerdown', e => {
        if (!ready) return;
        e.stopPropagation();
      }, true);
      p.treeG.addEventListener('click', e => {
        if (!ready) return;
        e.stopPropagation();
        // 트리 오른쪽 절반은 가위손(cover_scissor.js) 차례 — 겨울왕국 인물은 바로 걷는다
        if (window.coverTreeSide && window.coverTreeSide(p, e) === 'right') { hideNow(); return; }
        trigger(p);
      }, true);
      return hit;
    });

    function setReady(val) {
      if (ready === val) return;
      ready = val;
      for (let i = 0; i < hitPaths.length; i++) {
        hitPaths[i].style.pointerEvents = ready ? 'all' : 'none';
      }
    }

    function hideNow() {
      if (!hidden) {
        behindLayer.setAttribute('opacity', '0');
        overLayer.setAttribute('opacity', '0');
        svenWrap.setAttribute('opacity', '0');
        olafWrap.setAttribute('opacity', '0');
        pairWrap.setAttribute('opacity', '0');
        hidden = true;
      }
      startTime = -1;
      burstTime = -1;
    }

    function render(treeGrow, master, now) {
      lastNow = now || (performance.now() / 1000);
      const canClick = treeGrow > .35 && master > .4;
      setReady(canClick);

      if (treeGrow <= .02 || master <= .01) {
        hideNow();
        return { active: false };
      }

      if (startTime < 0) {
        if (!hidden) hideNow();
        return { active: false };
      }

      const et = lastNow - startTime;
      if (et >= SHOW_DUR) {
        hideNow();
        return { active: false };
      }

      hidden = false;
      behindLayer.setAttribute('opacity', master.toFixed(3));
      overLayer.setAttribute('opacity', master.toFixed(3));

      const encoreU = burstTime >= 0 ? clamp(1 - (lastNow - burstTime) / 1.4, 0, 1) : 0;

      // ── 1) 안나 & 크리스토프: 트리 꼭대기에 걸터앉기 ──
      const perch = getTreePerchPos(activeTree, treeGrow);
      const breezeRot = Math.sin(lastNow * 1.45) * 1.8;

      let pairOp = 1, pairYOff = 0, pairScale = 1;
      if (et < 1.35) {
        const u = sm(et / 1.15);
        pairOp = sm(et / .45);
        pairYOff = lerp(-68, 0, easeOutBack(u));
        pairScale = lerp(.72, 1.0, easeOutBack(u));
      } else if (et > SHOW_DUR - 2.2) {
        const u = sm((et - (SHOW_DUR - 2.2)) / 2.2);
        pairOp = 1 - sm((et - (SHOW_DUR - 1.5)) / 1.4);
        pairYOff = lerp(0, -56, u);
        pairScale = lerp(1.0, .78, u);
      }

      pairWrap.setAttribute('opacity', pairOp.toFixed(3));
      pairWrap.setAttribute('transform', `translate(${perch.x.toFixed(1)} ${(perch.y + pairYOff).toFixed(1)}) rotate(${breezeRot.toFixed(2)}) scale(${pairScale.toFixed(3)})`);
      annaWrap.setAttribute('transform', 'translate(-24 2) scale(1.24)');
      krisWrap.setAttribute('transform', 'translate(25 4) scale(1.26)');
      anna.render(et, encoreU);
      kristoff.render(et, encoreU);

      // ── 2) 스벤: 왼쪽 트리 뒤에서 빼꼼 → 걸어 나와 앞쪽 눈밭에서 인사 → 다시 트리 뒤로 ──
      const svenHideX = groveMinX + 68;
      const svenPeekX = groveMinX - 4;
      const svenOutX = groveMinX - 93;
      let svenX = svenHideX, svenOp = 0, svenWalk = 0, svenDir = -1, svenFront = false;
      if (et < .25) {
        svenOp = 0;
      } else if (et < 1.15) {
        // 트리 뒤에서 뿔과 주둥이 빼꼼!
        const u = sm((et - .25) / .9);
        svenX = lerp(svenHideX, svenPeekX, u);
        svenOp = sm((et - .25) / .45);
        svenWalk = .35;
        svenDir = -1;
      } else if (et < 2.75) {
        // 트리 뒤에서 왼쪽 눈밭으로 걸어 나옴
        const u = sm((et - 1.15) / 1.6);
        svenX = lerp(svenPeekX, svenOutX, u);
        svenOp = 1;
        svenWalk = 1 - sm((et - 2.4) / .35);
        svenDir = -1;
      } else if (et < SHOW_DUR - 2.8) {
        // 트리 옆 앞쪽으로 한 걸음 나와 얼굴·뿔·혀가 모두 환하게 보이도록 인사!
        svenX = svenOutX;
        svenOp = 1;
        svenWalk = 0;
        svenDir = 1;
        svenFront = true;
      } else {
        // 다시 트리 뒤로 총총 돌아감
        const u = sm((et - (SHOW_DUR - 2.8)) / 2.2);
        svenX = lerp(svenOutX, svenHideX, u);
        svenOp = 1 - sm((et - (SHOW_DUR - 1.1)) / .9);
        svenWalk = 1;
        svenDir = 1;
      }
      const svenTargetLayer = svenFront ? overLayer : behindLayer;
      if (svenWrap.parentNode !== svenTargetLayer) {
        if (svenFront) overLayer.insertBefore(svenWrap, pairWrap);
        else behindLayer.appendChild(svenWrap);
      }
      svenWrap.setAttribute('opacity', svenOp.toFixed(3));
      svenWrap.setAttribute('transform', `translate(${svenX.toFixed(1)} ${groundY.toFixed(1)}) scale(${(svenDir * 1.54).toFixed(3)} 1.54)`);
      sven.render(et, svenWalk, encoreU);

      // ── 3) 올라프: 오른쪽 트리 뒤에서 빼꼼 → 통통 튀며 걸어 나와 인사 → 다시 트리 뒤로 ──
      const olafHideX = groveMaxX - 48;
      const olafPeekX = groveMaxX + 4;
      const olafOutX = groveMaxX + 52;
      let olafX = olafHideX, olafOp = 0, olafWalk = 0;
      if (et < .45) {
        olafOp = 0;
      } else if (et < 1.3) {
        // 트리 뒤에서 당근 코 빼꼼!
        const u = sm((et - .45) / .85);
        olafX = lerp(olafHideX, olafPeekX, u);
        olafOp = sm((et - .45) / .4);
        olafWalk = .4;
      } else if (et < 2.9) {
        // 트리 뒤에서 오른쪽 눈밭으로 뒤뚱뒤뚱 통통 나옴!
        const u = sm((et - 1.3) / 1.6);
        olafX = lerp(olafPeekX, olafOutX, u);
        olafOp = 1;
        olafWalk = 1 - sm((et - 2.55) / .35);
      } else if (et < SHOW_DUR - 2.6) {
        // 트리 옆에서 두 나뭇가지 팔을 흔들며 반갑게 인사!
        olafX = olafOutX;
        olafOp = 1;
        olafWalk = 0;
      } else {
        // 다시 트리 뒤로 통통 돌아감
        const u = sm((et - (SHOW_DUR - 2.6)) / 2.2);
        olafX = lerp(olafOutX, olafHideX, u);
        olafOp = 1 - sm((et - (SHOW_DUR - 1.0)) / .9);
        olafWalk = 1;
      }
      olafWrap.setAttribute('opacity', olafOp.toFixed(3));
      olafWrap.setAttribute('transform', `translate(${olafX.toFixed(1)} ${(groundY + 2).toFixed(1)}) scale(1.12)`);
      olaf.render(et, olafWalk, encoreU);

      // ── 4) 트리 위 반짝이 & 따뜻한 눈꽃 하트 파티클 ──
      for (let i = 0; i < sparkles.length; i++) {
        const sp = sparkles[i];
        const age = ((et * .75 + sp.ph) % 2.4) / 2.4;
        const burst = encoreU * .75;
        const px = perch.x + Math.cos(sp.ang + et * .55) * (sp.rad + age * 28 + burst * 24);
        const py = perch.y - 26 + Math.sin(sp.ang) * (sp.rad * .55) - age * (sp.isHeart ? 54 : 34);
        const op = Math.sin(age * Math.PI) * pairOp * (sp.isHeart ? .85 : .78);
        const sc = (.55 + .55 * Math.sin(age * Math.PI)) * (1 + burst * .35);
        sp.e.setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sc.toFixed(2)})`);
        sp.e.setAttribute('opacity', op.toFixed(2));
      }

      return { active: true, elapsed: +et.toFixed(2), perchTree: trees.indexOf(activeTree) };
    }

    return { render, trigger, hide: hideNow };
  };
})();
