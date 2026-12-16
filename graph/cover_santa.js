/* 1쪽 표지 웨비나 판 크리스마스 피날레(2026-12-07 사용자 지시).
   정필수-EIA-AI동향_웨비나.html 에서만 싣는다 — 원본 덱(정필수-EIA-AI동향_원본.html)의 다람쥐 · 소나무 인간 연출은 그대로 둔다.
   이야기 (COVER_BEAT 박자 시간표 기준, sq = 독무 기준 박, 1박 = 0.4초, 1마디 = 8박 = 3.2초):
     -36 ~ -32박 (52.8~54.4초)  겨울 밤하늘과 눈 무대가 서서히 열리며 첫 함박눈이 내리기 시작한다
     -32 ~ -28박 (54.4~56.0초)  산타할아버지가 오른쪽 눈보라 속에서 스웨거 스텝으로 중앙 무대에 등장
     -28 ~ -14박 (56.0~61.6초)  산타 단독 팝핀댄스 — 프레즈노 히트 · 토이맨 로봇 · 부갈루 웨이브 · 루돌프 호출 포즈
     -14 ~  -6박 (61.6~64.8초)  루돌프 2마리가 선물 가득한 눈썰매를 끌고 왼쪽에서 입장 → 썰매 정차, 루돌프 좌우 포진
      -6 ~  14박 (64.8~72.8초)  산타 센터 + 루돌프 양옆 칼군무 팝핀 — 프레즈노 · 토이맨 · 킹터팅 · 3인 동시 웨이브 · 스트로브 히트
      14 ~  26박 (72.8~77.6초)  클라이막스 — 산타 입체 3D 헤드스핀(와이드 V-스플릿 → 피겨4 가속 스핀 → 킵업 프리즈), 루돌프 양옆 하이프 응원
      26 ~  39박 (77.6~82.8초)  산타가 썰매에 올라타고 루돌프 2마리가 끄는 눈썰매가 황금 별빛을 뿌리며 함박눈 쏟아지는 밤하늘로 비상, 화면 밖으로 퇴장
      39 ~  48박 (82.8~86.4초)  함박눈이 펑펑 쏟아지는 겨울 밤하늘로 마무리 (루프 직전 부드럽게 정리)
   캐럴이 시작되면 첫 10초간 하늘을 한 바퀴 돌고 가까이에서 인사한다.
   모든 위치와 자세는 박(sq · ph)과 시각의 순수 함수(눈송이도 결정론적 배치 + 연속 흘러내림)라 어느 시각으로 건너뛰어도 같은 장면이 나온다. */
(function () {
  'use strict';

  const D2R = Math.PI / 180;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const fr = v => v - Math.floor(v);
  const lerp = (a, b, u) => a + (b - a) * u;
  const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const snap = v => Math.sign(v) * Math.pow(Math.abs(v), .38);
  const jump = (q, n, h) => { const f = fr(q / n); return 4 * h * f * (1 - f); };

  function ik2(ox, oy, tx, ty, l1, l2, bend) {
    let dx = tx - ox, dy = ty - oy, d = Math.hypot(dx, dy) || .001;
    const mn = Math.abs(l1 - l2) + .4, mx = l1 + l2 - .15;
    if (d > mx) { dx *= mx / d; dy *= mx / d; d = mx; } else if (d < mn) { dx *= mn / d; dy *= mn / d; d = mn; }
    const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)) * bend;
    const ux = dx / d, uy = dy / d;
    return [ox + a * ux - h * uy, oy + a * uy + h * ux, ox + dx, oy + dy];
  }

  // 렉 방지(2026-12-13): 같은 값을 매 프레임 다시 쓰면 그 층을 다시 그리게 될 수 있어 값이 바뀔 때만 쓴다
  function put(e, k, v) { if (e.getAttribute(k) !== v) e.setAttribute(k, v); }
  // 렉 방지(2026-12-13): 미리 그린 스프라이트(캔버스)를 ImageBitmap 으로 바꿔 둔다 — 캔버스를 원본으로 drawImage 하면 찍을 때마다 원본의 스냅숏을 떠 GPU 로 다시 올린다
  //   (눈송이 840개 = 프레임마다 840번). ImageBitmap 은 한 번만 올라간다. 바뀌기 전(비동기)에는 캔버스를 그대로 쓴다.
  function bake(canvas, set) { if (window.createImageBitmap) window.createImageBitmap(canvas).then(set, () => {}); return canvas; }

  function svgEl(NS, tag, at, parent) {
    const e = document.createElementNS(NS, tag);
    for (const a in at) e.setAttribute(a, at[a]);
    if (parent) parent.appendChild(e);
    return e;
  }

  // 토이맨 · 킹터팅 칼군무 각도표 (산타 센터 + 루돌프 좌우가 100% 동기화해 쓰는 정밀 직각 표)
  // [왼위팔, 왼아래팔, 오른위팔, 오른아래팔, 몸기울기, 머리x, 앉기] (0° = 아래, 음수 = 왼쪽, 양수 = 오른쪽, ±180° = 위)
  const TOY = [
    [-90, -180, 90, 180, 0, 0, 0], [-90, 0, 90, 0, 0, 0, 2.2], [-90, -180, 90, 0, 7, 3.2, 1.0], [-90, 0, 90, 180, -7, -3.2, 1.0],
    [-48, 88, 48, -88, 0, 0, 2.6], [-134, 136, 134, -136, 0, 0, 0], [-96, -18, 96, 18, 0, 2.8, 3.2], [-56, -158, 56, 158, 0, 0, -1.2]
  ];
  const TUT = [
    [-90, -180, 90, 0, -6, -3.4, 1.4], [-90, 0, 90, 180, 6, 3.4, 1.4], [0, -90, 90, 180, -7, 3.0, 2.4], [-90, -180, 0, 90, 7, -3.0, 2.4],
    [-125, -90, 125, 90, 0, 0, .8], [-48, 90, 48, -90, 0, -3.2, 2.8], [-90, 90, 90, 180, 7, 3.2, 1.6], [-90, -180, 90, -90, -7, -3.2, 1.6]
  ];

  /* ── 입체 3D 산타할아버지 리그 ────────────────────────────────────────────────────────
     scaleX 납작 뒤집기 없이 구형 머리 · 원통형 빨간 외투 · 풍성한 흰 수염 · 3D 회전 벨트 버클 ·
     2관절 팔(흰 털소매 · 벙어리장갑) · 2관절 IK 다리(검정 털부츠) · 탄성 방울 모자가 yaw 에 따라 입체 회전한다.
     로컬 좌표: 발바닥 y = 0, 정수리 y ≈ -116, 모자 끝 y ≈ -136. 헤드스핀 회전축 = (0, -58). */
  function createSantaRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'xmas-santa', opacity: '0' }, parent);
    const shd = el('ellipse', { cx: '0', cy: '2.5', rx: '24', ry: '5.5', fill: '#071429', opacity: '.34' }, g);
    const spinRing1 = el('ellipse', { cx: '0', cy: '1.5', rx: '38', ry: '8.5', fill: 'none', stroke: '#ffe484', 'stroke-width': '2.8', 'stroke-dasharray': '22 14 10 16', 'stroke-linecap': 'round', opacity: '0' }, g);
    const spinRing2 = el('ellipse', { cx: '0', cy: '1.5', rx: '54', ry: '11.5', fill: 'none', stroke: '#9be7ff', 'stroke-width': '2.0', 'stroke-dasharray': '14 18 8 14', 'stroke-linecap': 'round', opacity: '0' }, g);

    const po = el('g', {}, g);
    const limbBack = el('g', {}, po);
    const legsG = el('g', {}, po);
    const bodyG = el('g', {}, po);
    const headG = el('g', {}, po);
    const limbFront = el('g', {}, po);
    const fxG = el('g', {}, g);

    // 헤드스핀/팝핀 스파크 파티클 10개
    const sparks = Array.from({ length: 10 }, (_, i) => el('path', {
      d: i % 2 ? 'M0-4.5L1.3-1.3L4.5 0L1.3 1.3L0 4.5L-1.3 1.3L-4.5 0L-1.3-1.3Z' : 'M-2.8 0A2.8 2.8 0 1 0 2.8 0A2.8 2.8 0 1 0 -2.8 0',
      fill: i % 3 === 0 ? '#fff3a8' : i % 2 ? '#ffffff' : '#9ee8ff', opacity: '0'
    }, fxG));

    // 다리 (빨간 바지 + 흰 털 발목 + 검정 겨울 부츠 — 항상 외투(bodyG) 안쪽(legsG)에서 나오도록 배치)
    const mkLeg = sgn => {
      const lg = el('g', {}, legsG);
      const lo = el('path', { fill: 'none', stroke: '#4c070c', 'stroke-width': '15.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
      const lm = el('path', { fill: 'none', stroke: 'url(#xmRedLimb)', 'stroke-width': '12.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
      const cuff = el('ellipse', { rx: '7.4', ry: '3.8', fill: 'url(#xmFur)', stroke: '#cfdbe8', 'stroke-width': '.9' }, lg);
      const boot = el('g', {}, lg);
      el('path', { d: 'M-6.5-6.5L-6.8 2.4C-6.8 5.2-4.6 6.4-1.2 6.4L10.8 6.4C13.8 6.4 14.5 2.4 11.4.4L5.5-2.8L5.2-6.5Z', fill: 'url(#xmBoot)', stroke: '#101520', 'stroke-width': '1.3' }, boot);
      el('path', { d: 'M-5.2 4.6H11.2', fill: 'none', stroke: '#3a465c', 'stroke-width': '1.5', 'stroke-linecap': 'round' }, boot);
      el('path', { d: 'M1.2-.2C4.5 0 7.6 1.2 9.4 2.4', fill: 'none', stroke: '#6c7c96', 'stroke-width': '1.2', 'stroke-linecap': 'round', opacity: '.65' }, boot);
      return { sgn, g: lg, lo, lm, cuff, boot, front: true };
    };
    const legL = mkLeg(-1), legR = mkLeg(1);

    // 몸통 (풍성한 빨간 산타 외투 + 흰 털 밑단 + 앞 흰 털 띠 + 가죽 벨트 + 금 버클)
    const coat = el('path', { fill: 'url(#xmCoat)', stroke: '#5d090f', 'stroke-width': '1.6', 'stroke-linejoin': 'round' }, bodyG);
    const coatHi = el('ellipse', { fill: '#ff7070', opacity: '.22' }, bodyG);
    const hemFur = el('path', { fill: 'url(#xmFur)', stroke: '#c7d5e6', 'stroke-width': '1.1', 'stroke-linejoin': 'round' }, bodyG);
    const centerStrip = el('rect', { rx: '3.6', fill: 'url(#xmFur)', stroke: '#cfdbe8', 'stroke-width': '.8' }, bodyG);
    const beltBand = el('path', { fill: 'none', stroke: '#1b1d24', 'stroke-width': '7.6', 'stroke-linecap': 'round' }, bodyG);
    const buckleG = el('g', {}, bodyG);
    el('rect', { x: '-6.4', y: '-5.2', width: '12.8', height: '10.4', rx: '2.2', fill: 'none', stroke: 'url(#xmGold)', 'stroke-width': '2.6' }, buckleG);
    el('rect', { x: '-2.6', y: '-2.6', width: '5.2', height: '5.2', rx: '.8', fill: '#1b1d24' }, buckleG);
    el('line', { x1: '-5.5', y1: '0', x2: '0', y2: '0', stroke: '#ffe792', 'stroke-width': '1.6', 'stroke-linecap': 'round' }, buckleG);
    const collarFur = el('ellipse', { rx: '16.5', ry: '5.8', fill: 'url(#xmFur)', stroke: '#c9d7e8', 'stroke-width': '1.0' }, bodyG);

    // 팔 (빨간 소매 + 흰 털 커프스 + 짙은 초록/검정 벙어리 장갑)
    const mkArm = sgn => {
      const ag = el('g', {}, limbFront);
      const ao = el('path', { fill: 'none', stroke: '#52080d', 'stroke-width': '13.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
      const am = el('path', { fill: 'none', stroke: 'url(#xmRedLimb)', 'stroke-width': '10.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
      const ah = el('path', { fill: 'none', stroke: '#ff7d7d', 'stroke-width': '2.2', 'stroke-linecap': 'round', opacity: '.45' }, ag);
      const cuff = el('circle', { r: '6.2', fill: 'url(#xmFur)', stroke: '#c8d6e8', 'stroke-width': '.9' }, ag);
      const glove = el('g', {}, ag);
      el('ellipse', { cx: '0', cy: '2.4', rx: '5.4', ry: '5.6', fill: '#1b4a2c', stroke: '#0c2616', 'stroke-width': '1.2' }, glove);
      el('ellipse', { cx: sgn * -4.2, cy: '1.2', rx: '2.6', ry: '2.1', fill: '#225c38', stroke: '#0c2616', 'stroke-width': '.9' }, glove);
      el('path',{d:'M-3 3Q-2 7 2 6M-2 0L1 1',fill:'none',stroke:'#87c499','stroke-width':.85,'stroke-linecap':'round',opacity:.74},glove);
      el('ellipse', { cx: '-1.2', cy: '.5', rx: '1.8', ry: '1.2', fill: '#479460', opacity: '.45' }, glove);
      return { sgn, g: ag, ao, am, ah, cuff, glove, front: true };
    };
    const armL = mkArm(-1), armR = mkArm(1);

    // 머리 (구형 두상 · 뒷머리카락 · 불그스레 얼굴 · 안경과 반짝이는 눈 · 빨간 코 · 풍성한 수염 & 콧수염 · 산타 모자 + 방울)
    const hd = el('g', {}, headG);
    const backHair = el('ellipse', { cx: '0', cy: '1.5', rx: '15.8', ry: '14.2', fill: 'url(#xmFur)', stroke: '#c7d5e6', 'stroke-width': '1.0' }, hd);
    const skull = el('circle', { cx: '0', cy: '0', r: '14.8', fill: 'url(#xmSkin)', stroke: '#b26b4a', 'stroke-width': '1.0' }, hd);
    const faceG = el('g', {}, hd);
    const cheekL = el('ellipse', { rx: '4.1', ry: '2.7', fill: '#f26d70', opacity: '.58' }, faceG);
    const cheekR = el('ellipse', { rx: '4.1', ry: '2.7', fill: '#f26d70', opacity: '.58' }, faceG);
    const beardG = el('g', {}, faceG);
    const beardShape = el('path', { fill: 'url(#xmFur)', stroke: '#c6d5e6', 'stroke-width': '1.0', 'stroke-linejoin': 'round' }, beardG);
    const beardHi = el('path', { fill: '#ffffff', opacity: '.72' }, beardG);
    const mouth = el('path', { fill: '#941b25', stroke: '#5a0e14', 'stroke-width': '.8' }, faceG);
    const mustL = el('path', { fill: '#ffffff', stroke: '#c8d6e8', 'stroke-width': '.85', 'stroke-linejoin': 'round' }, faceG);
    const mustR = el('path', { fill: '#ffffff', stroke: '#c8d6e8', 'stroke-width': '.85', 'stroke-linejoin': 'round' }, faceG);
    const nose = el('ellipse', { rx: '3.6', ry: '2.9', fill: 'url(#xmSantaNose)', stroke: '#a93a3a', 'stroke-width': '.7' }, faceG);
    const noseHi = el('ellipse', { rx: '1.2', ry: '.8', fill: '#ffffff', opacity: '.72' }, faceG);
    const mkEye = sgn => {
      const eg = el('g', {}, faceG);
      const lens = el('circle', { r: '3.7', fill: 'rgba(220,244,255,.28)', stroke: '#d8a63c', 'stroke-width': '1.05' }, eg);
      const eb = el('ellipse', { rx: '1.8', ry: '2.2', fill: '#171214' }, eg);
      el('circle', { cx: '-.5', cy: '-.7', r: '.65', fill: '#ffffff' }, eg);
      const br = el('path', { d: 'M-3.8-4.5Q0-6.2 3.8-4.2', fill: 'none', stroke: '#ffffff', 'stroke-width': '2.4', 'stroke-linecap': 'round' }, eg);
      return { sgn, g: eg, lens, eb, br };
    };
    const eyeL = mkEye(-1), eyeR = mkEye(1);
    const bridge = el('line', { y1: '-3.0', y2: '-3.0', stroke: '#d8a63c', 'stroke-width': '1.0' }, faceG);

    // 산타 모자 (빨간 원뿔 + 흰 털 테두리 + 찰랑이는 흰 방울)
    const hatG = el('g', {}, hd);
    const hatCone = el('path', { fill: 'url(#xmCoat)', stroke: '#5c0910', 'stroke-width': '1.3', 'stroke-linejoin': 'round' }, hatG);
    const hatBrim = el('path', { d: 'M-16.8-7.6Q0-13.2 16.8-7.6Q17.8-2.4 14.5-1.5Q0-6.2-14.5-1.5Q-17.8-2.4-16.8-7.6Z', fill: 'url(#xmFur)', stroke: '#c5d4e6', 'stroke-width': '1.0' }, hatG);
    const hatPom = el('circle', { r: '5.8', fill: 'url(#xmFur)', stroke: '#c5d4e6', 'stroke-width': '.95' }, hatG);

    // 수염의 결은 고개를 돌릴 때 얼굴 폭을 따라간다.
    const curls = el('g', {fill:'none','stroke-linecap':'round'}, beardG);
    for(let i=-5;i<=5;i++){
      const x = i*2.45, y = 25 - Math.abs(i)*1.9;
      el('path',{d:`M${x} 10 Q${x+1.6} 14 ${x*.72} ${y-3} t-1 2`,stroke:'#a5b8d1','stroke-width':.82,opacity:.62}, curls);
      el('path',{d:`M${x-.8} 9 Q${x+1} 15 ${x*.64} ${y}`,stroke:'#fff','stroke-width':1.05}, curls);
    }
    el('path',{d:'M-15 -5Q-12 -8 -9 -6T-3 -7T3 -7T9 -6T15 -5',fill:'none',stroke:'white','stroke-width':1.7,'stroke-linecap':'round'},hatG);
    el('path',{d:'M-12 -10Q-10 -18 -4 -21L-8 -12Z',fill:'#ffaca1',opacity:.42},hatG);

    function render(P) {
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
      const bx = P.hipX, by = -52 + P.crouch * 1.45;
        // 회전 중에는 모자 정수리를 지면에 고정하고 몸만 기울인다.
      const crownY = by - 39 + P.hdy - P.chestPop*.8 - 27.8;
      const pivotX = bx + P.hdx + sy*1.6 + sy*6;
      if (P.spin > 0) {
        po.setAttribute('transform', `rotate(${180+P.tilt}) translate(${-pivotX} ${-crownY})`);
      } else
      po.setAttribute('transform', `rotate(${(P.tilt + P.inv).toFixed(1)} 0 -58)`);

      // 바닥 그림자 & 헤드스핀 회전 링
      shd.setAttribute('rx', (P.seated > .5 ? 0 : (24 - P.spin * 6)).toFixed(1));
      shd.setAttribute('opacity', (P.seated > .5 ? 0 : .34 * Math.max(.25, 1 - P.hop / 45)).toFixed(2));
      if (P.spin > .05) {
        spinRing1.setAttribute('opacity', (.88 * P.spin).toFixed(2));
        spinRing1.setAttribute('stroke-dashoffset', (-P.yaw * 24).toFixed(1));
        spinRing2.setAttribute('opacity', (.62 * P.spin).toFixed(2));
        spinRing2.setAttribute('stroke-dashoffset', (P.yaw * 32).toFixed(1));
      } else {
        spinRing1.setAttribute('opacity', '0');
        spinRing2.setAttribute('opacity', '0');
      }

      // 앞뒤 깊이 정렬 — 두 다리는 항상 외투(bodyG) 뒤(legsG)에 두어 상의 외투 밖으로 삐져나오지 않게 하고,
      // 두 다리끼리의 앞뒤만 yaw 에 맞춰 정렬한다.
      if (sy >= 0) {
        if (legsG.lastChild !== legR.g) legsG.appendChild(legR.g);
      } else {
        if (legsG.lastChild !== legL.g) legsG.appendChild(legL.g);
      }
      [armL, armR].forEach(ag => {
        const wf = Math.abs(P.yaw) < .4 || ag.sgn * sy >= -.08;
        if (wf !== ag.front) { ag.front = wf; (wf ? limbFront : limbBack).appendChild(ag.g); }
      });

      // 두 다리 (썰매 탑승 시 숨김)
      const showLegs = P.seated < .65;
      const drawLeg = (lg, fx0, fy0) => {
        lg.g.setAttribute('display', showLegs ? '' : 'none');
        if (!showLegs) return;
        const ox = bx + lg.sgn * 9.0 * cy, oy = by + 18.5;
        const fx = P.spin ? fx0*cy + sy*lg.sgn*9 : fx0 * (Math.abs(cy) * .68 + .32) + sy * (Math.abs(cy) < .4 ? fx0 * .45 : 0);
        const fy = fy0 - 5.5;
        const bend = Math.abs(sy) > .38 ? -Math.sign(sy) * .68 : -lg.sgn * .26;
        const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 18.5, 18.5, bend);
        const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
        lg.lo.setAttribute('d', d); lg.lm.setAttribute('d', d);
        lg.cuff.setAttribute('cx', ex.toFixed(1)); lg.cuff.setAttribute('cy', (ey - 4.2).toFixed(1));
        const fDir = Math.abs(sy) > .34 ? Math.sign(sy) : lg.sgn;
        const pitch = fy0 < -4 ? -16 : 0;
        lg.boot.setAttribute('transform', `translate(${ex.toFixed(1)} ${(ey + 1).toFixed(1)}) scale(${(fDir * .95).toFixed(2)} 1) rotate(${pitch.toFixed(1)})`);
      };
      drawLeg(legL, P.lfx, P.lfy);
      drawLeg(legR, P.rfx, P.rfy);

      // 원통형 빨간 산타 외투 + 밑단 털 + 중앙 털 띠 + 가죽 벨트 + 금 버클
      const wTop = 18.5 + P.chestPop * .55, wBot = 25.5 + P.spin * 4.5 + P.chestPop * .4;
      const yTop = by - 25.5 - P.chestPop * .6, yBot = by + 20.5;
      coat.setAttribute('d', `M${(bx - wTop).toFixed(1)} ${(yTop + 4).toFixed(1)}Q${bx.toFixed(1)} ${(yTop - 5).toFixed(1)} ${(bx + wTop).toFixed(1)} ${(yTop + 4).toFixed(1)}`
        + `C${(bx + wBot + 2).toFixed(1)} ${(by + 2).toFixed(1)} ${(bx + wBot + 3).toFixed(1)} ${(yBot - 3).toFixed(1)} ${(bx + wBot).toFixed(1)} ${yBot.toFixed(1)}`
        + `Q${bx.toFixed(1)} ${(yBot + 7).toFixed(1)} ${(bx - wBot).toFixed(1)} ${yBot.toFixed(1)}`
        + `C${(bx - wBot - 3).toFixed(1)} ${(yBot - 3).toFixed(1)} ${(bx - wBot - 2).toFixed(1)} ${(by + 2).toFixed(1)} ${(bx - wTop).toFixed(1)} ${(yTop + 4).toFixed(1)}Z`);
      coatHi.setAttribute('cx', (bx - 6 + sy * 4).toFixed(1)); coatHi.setAttribute('cy', (by - 6).toFixed(1));
      coatHi.setAttribute('rx', '8.5'); coatHi.setAttribute('ry', '13');

      hemFur.setAttribute('d', `M${(bx - wBot - 1.5).toFixed(1)} ${(yBot - 3).toFixed(1)}Q${bx.toFixed(1)} ${(yBot + 3.5).toFixed(1)} ${(bx + wBot + 1.5).toFixed(1)} ${(yBot - 3).toFixed(1)}`
        + `Q${(bx + wBot + 3).toFixed(1)} ${(yBot + 4.5).toFixed(1)} ${(bx + wBot - 1).toFixed(1)} ${(yBot + 6).toFixed(1)}`
        + `Q${bx.toFixed(1)} ${(yBot + 11.5).toFixed(1)} ${(bx - wBot + 1).toFixed(1)} ${(yBot + 6).toFixed(1)}`
        + `Q${(bx - wBot - 3).toFixed(1)} ${(yBot + 4.5).toFixed(1)} ${(bx - wBot - 1.5).toFixed(1)} ${(yBot - 3).toFixed(1)}Z`);

      if (cy > -.28) {
        const sv = sm((cy + .28) / .42), sx0 = bx + sy * 17.5, sw = 7.4 * Math.max(.32, cy);
        centerStrip.setAttribute('display', ''); centerStrip.setAttribute('opacity', sv.toFixed(2));
        centerStrip.setAttribute('x', (sx0 - sw / 2).toFixed(1)); centerStrip.setAttribute('y', (yTop + 2).toFixed(1));
        centerStrip.setAttribute('width', sw.toFixed(1)); centerStrip.setAttribute('height', (yBot - yTop + 2).toFixed(1));
      } else centerStrip.setAttribute('display', 'none');

      const beltY = by + 6.5;
      const bw = wTop + (wBot - wTop) * .68;
      beltBand.setAttribute('d', `M${(bx - bw).toFixed(1)} ${beltY.toFixed(1)}Q${bx.toFixed(1)} ${(beltY + (cy > 0 ? 4.2 : -2.5)).toFixed(1)} ${(bx + bw).toFixed(1)} ${beltY.toFixed(1)}`);
      if (cy > -.22) {
        const bv = sm((cy + .22) / .35);
        buckleG.setAttribute('display', ''); buckleG.setAttribute('opacity', bv.toFixed(2));
        buckleG.setAttribute('transform', `translate(${(bx + sy * (bw - 2.5)).toFixed(1)} ${(beltY + 2.2 * Math.max(0, cy)).toFixed(1)}) scale(${Math.max(.32, cy).toFixed(2)} 1)`);
      } else buckleG.setAttribute('display', 'none');

      collarFur.setAttribute('cx', bx.toFixed(1)); collarFur.setAttribute('cy', (yTop + 2.5).toFixed(1));

      // 두 팔 (어깨 → 팔꿈치 → 손목 + 흰 털 커프스 + 벙어리장갑)
      const drawArm = (ag, uDeg, eDeg) => {
        const sx0 = bx + ag.sgn * 18.2 * cy + sy * 2.4, sy0 = yTop + 6.5 - P.chestPop * .35;
        const uR = uDeg * D2R, eR = eDeg * D2R;
        const projX = P.spin > .2 ? cy : 1;
        const ex = sx0 + 21.5 * Math.sin(uR) * projX + (P.spin > .2 ? sy * 4 : 0), ey = sy0 + 21.5 * Math.cos(uR);
        const wx = ex + 19.5 * Math.sin(eR) * projX + (P.spin > .2 ? sy * 3 : 0), wy = ey + 19.5 * Math.cos(eR);
        const d = `M${sx0.toFixed(1)} ${sy0.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${wx.toFixed(1)} ${wy.toFixed(1)}`;
        ag.ao.setAttribute('d', d); ag.am.setAttribute('d', d);
        ag.ah.setAttribute('d', `M${(sx0 + .7).toFixed(1)} ${(sy0 - .8).toFixed(1)}L${(ex + .7).toFixed(1)} ${(ey - .8).toFixed(1)}L${(wx + .5).toFixed(1)} ${(wy - .6).toFixed(1)}`);
        ag.cuff.setAttribute('cx', (wx - (wx - ex) * .12).toFixed(1)); ag.cuff.setAttribute('cy', (wy - (wy - ey) * .12).toFixed(1));
        ag.glove.setAttribute('transform', `translate(${wx.toFixed(1)} ${wy.toFixed(1)}) rotate(${(-eDeg).toFixed(1)})`);
      };
      drawArm(armL, P.laU, P.laE);
      drawArm(armR, P.raU, P.raE);

      // 머리 · 얼굴 · 풍성한 수염 · 모자 + 찰랑이는 방울
      const hcx = bx + P.hdx + sy * 1.6, hcy = yTop - 13.5 + P.hdy - P.chestPop * .2;
      hd.setAttribute('transform', `translate(${hcx.toFixed(1)} ${hcy.toFixed(1)}) rotate(${P.hdTilt.toFixed(1)})`);
      skull.setAttribute('opacity', sm((cy+.24)/.45).toFixed(2));
      backHair.setAttribute('cx', (-sy * 3.8).toFixed(1));

      if (cy > -.24) {
        const fv = sm((cy + .24) / .34);
        faceG.setAttribute('display', ''); faceG.setAttribute('opacity', fv.toFixed(2));
        const mx = sy * 9.5, nx = sy * 12.6, fw = Math.max(.35, cy * .78 + .22);
        cheekL.setAttribute('cx', (mx - 7.8 * fw).toFixed(1)); cheekL.setAttribute('cy', '1.8');
        cheekR.setAttribute('cx', (mx + 7.8 * fw).toFixed(1)); cheekR.setAttribute('cy', '1.8');

        // 풍성한 3단 구름 수염 (박자에 맞춰 살짝 출렁임)
        const bWag = Math.sin(Math.PI * P.ph) * 1.2 + P.env * 2.2;
        const bw2 = 14.5 * fw;
        curls.setAttribute('transform', `translate(${mx} 0) scale(${fw} ${1+bWag/25})`);
        beardShape.setAttribute('d', `M${(mx - bw2).toFixed(1)} 2.5C${(mx - bw2 - 2.2).toFixed(1)} 13.5 ${(mx - bw2 * .6).toFixed(1)} ${(23 + bWag).toFixed(1)} ${mx.toFixed(1)} ${(25.5 + bWag).toFixed(1)}`
          + `C${(mx + bw2 * .6).toFixed(1)} ${(23 + bWag).toFixed(1)} ${(mx + bw2 + 2.2).toFixed(1)} 13.5 ${(mx + bw2).toFixed(1)} 2.5`
          + `Q${(mx + bw2 * .45).toFixed(1)} 6.8 ${mx.toFixed(1)} 5.2Q${(mx - bw2 * .45).toFixed(1)} 6.8 ${(mx - bw2).toFixed(1)} 2.5Z`);
        beardHi.setAttribute('d', `M${(mx - bw2 * .5).toFixed(1)} 9.5Q${mx.toFixed(1)} ${(19.5 + bWag * .7).toFixed(1)} ${(mx + bw2 * .5).toFixed(1)} 9.5Q${mx.toFixed(1)} 13.2 ${(mx - bw2 * .5).toFixed(1)} 9.5Z`);

        // 유쾌한 입 + 양갈래 흰 콧수염
        const mOpen = P.mouth > .5 ? 4.4 : 2.6;
        mouth.setAttribute('d', `M${(mx - 3.6 * fw).toFixed(1)} 6.2Q${mx.toFixed(1)} ${(6.2 + mOpen * 1.6).toFixed(1)} ${(mx + 3.6 * fw).toFixed(1)} 6.2Z`);
        mustL.setAttribute('d', `M${mx.toFixed(1)} 3.2C${(mx - 4.5 * fw).toFixed(1)} 1.6 ${(mx - 9.8 * fw).toFixed(1)} 3.5 ${(mx - 10.6 * fw).toFixed(1)} 6.6C${(mx - 6.8 * fw).toFixed(1)} 8.0 ${(mx - 2.6 * fw).toFixed(1)} 6.4 ${mx.toFixed(1)} 4.6Z`);
        mustR.setAttribute('d', `M${mx.toFixed(1)} 3.2C${(mx + 4.5 * fw).toFixed(1)} 1.6 ${(mx + 9.8 * fw).toFixed(1)} 3.5 ${(mx + 10.6 * fw).toFixed(1)} 6.6C${(mx + 6.8 * fw).toFixed(1)} 8.0 ${(mx + 2.6 * fw).toFixed(1)} 6.4 ${mx.toFixed(1)} 4.6Z`);

        // 볼록한 딸기코
        nose.setAttribute('cx', nx.toFixed(1)); nose.setAttribute('cy', '1.4');
        noseHi.setAttribute('cx', (nx - 1.0).toFixed(1)); noseHi.setAttribute('cy', '.3');

        // 금테 안경 + 반짝이는 눈 + 흰 눈썹
        let exL = 0, exR = 0;
        [eyeL, eyeR].forEach(ey => {
          const a = P.yaw + ey.sgn * .44, es = Math.sin(a), ec = Math.cos(a);
          const px = 11.4 * es;
          if (ey.sgn < 0) exL = px; else exR = px;
          if (ec > -.06) {
            ey.g.setAttribute('display', '');
            ey.g.setAttribute('transform', `translate(${px.toFixed(1)} -3.0)`);
            ey.eb.setAttribute('rx', (1.8 * Math.max(.45, ec)).toFixed(2));
            ey.lens.setAttribute('rx', (3.7 * Math.max(.45, ec)).toFixed(2));
            ey.br.setAttribute('transform', `rotate(${(ey.sgn * P.brow).toFixed(1)})`);
          } else ey.g.setAttribute('display', 'none');
        });
        bridge.setAttribute('x1', (exL + 3.2 * fw).toFixed(1)); bridge.setAttribute('x2', (exR - 3.2 * fw).toFixed(1));
      } else faceG.setAttribute('display', 'none');

      // 산타 모자 + 탄성 방울 (헤드스핀 때는 정수리 쿠션처럼 둥글게 수축, 비행/춤 때는 뒤로 찰랑)
      const pomDir = P.spin > .2 ? Math.sin(P.yaw) : (P.pomSide ?? -1);
      const pomBounce = P.spin > .2 ? 0 : (Math.sin(Math.PI * P.ph) * 2.6 + P.env * 4.0);
      const tipX = P.spin > .2 ? pomDir * 6 : pomDir * (20 + P.wind * 5);
      const tipY = P.spin > .2 ? -22 : (-21.5 + pomBounce);
      if (P.spin < .2) {
        hatCone.setAttribute('d', `M-16 -7Q-14 -14 -11 -18L${tipX} ${tipY}Q3 -36 13 -16L16 -7Z`);
      } else hatCone.setAttribute('d', `M-15.2-8.2C-10-25 4-32 ${tipX.toFixed(1)} ${tipY.toFixed(1)}C${(tipX * .45 + 12).toFixed(1)} -22 15.2-15 15.2-8.2Z`);
      hatPom.setAttribute('cx', tipX.toFixed(1)); hatPom.setAttribute('cy', tipY.toFixed(1));

      // 스파크 파티클 (헤드스핀 · 강타 히트 시)
      const spk = clamp(P.spark || 0, 0, 1);
      for (let i = 0; i < sparks.length; i++) {
        if (spk < .08) { sparks[i].setAttribute('opacity', '0'); continue; }
        const f = fr(P.ph * .65 + i * .123), ang = -1.6 + (i / (sparks.length - 1)) * 3.2 + .3 * Math.sin(P.ph * 2 + i);
        const rad = 28 + 52 * f;
        const px = Math.sin(ang) * rad * 1.25, py = (P.spin > .3 ? -12 : -62) - Math.cos(ang) * rad * .75;
        sparks[i].setAttribute('transform', `translate(${px.toFixed(1)} ${py.toFixed(1)}) rotate(${(f * 260).toFixed(0)}) scale(${(1.2 - .5 * f).toFixed(2)})`);
        sparks[i].setAttribute('opacity', (spk * 4 * f * (1 - f)).toFixed(2));
      }
    }

    return { g, render };
  }

  /* ── 입체 3D 루돌프 리그 (이족 팝핀댄스 + 사족 눈썰매 질주 듀얼 모드) ──────────────────
     quad = 0 : 두 발로 선 힙합 팝핀 댄서 (산타와 100% 칼군무 각도 공유)
     quad = 1 : 네 발로 달리고 하늘을 나는 썰매 끄는 루돌프 (빛나는 빨간 코 · 사슴뿔 · 황금 방울 마구) */
  function createRudolphRig(idx, parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'xmas-rudolph', opacity: '0' }, parent);
    const shd = el('ellipse', { cx: '0', cy: '2', rx: '18', ry: '4.2', fill: '#071429', opacity: '.3' }, g);

    const po = el('g', {}, g);
    const tailBack = el('g', {}, po);
    const limbBack = el('g', {}, po);
    const bodyG = el('g', {}, po);
    const headG = el('g', {}, po);
    const limbFront = el('g', {}, po);
    const tailFront = el('g', {}, po);

    // 복슬한 흰 사슴 꼬리
    const tailG = el('g', {}, tailBack);
    const tailPath = el('path', { fill: '#fff8ec', stroke: '#7b431c', 'stroke-width': '1.1', 'stroke-linejoin': 'round' }, tailG);

    const mkLeg = (sgn, isArm) => {
      const lg = el('g', {}, limbFront);
      const lo = el('path', { fill: 'none', stroke: '#451d08', 'stroke-width': isArm ? '9.8' : '10.8', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
      const lm = el('path', { fill: 'none', stroke: 'url(#xmDeerLimb)', 'stroke-width': isArm ? '7.2' : '8.0', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, lg);
      const lh = el('path', { fill: 'none', stroke: '#e8a86a', 'stroke-width': '1.6', 'stroke-linecap': 'round', opacity: '.55' }, lg);
      const hoof = el('ellipse', { rx: isArm ? '4.4' : '5.2', ry: isArm ? '3.4' : '3.6', fill: '#221712', stroke: '#0c0806', 'stroke-width': '.9' }, lg);
      return { sgn, g: lg, lo, lm, lh, hoof, front: true };
    };
    const legL = mkLeg(-1, false), legR = mkLeg(1, false);
    const armL = mkLeg(-1, true), armR = mkLeg(1, true);

    // 몸통 + 크림색 가슴털 + 빨간 방울 마구 목걸이
    const torso = el('ellipse', { fill: 'url(#xmDeerBody)', stroke: '#4d2109', 'stroke-width': '1.3' }, bodyG);
    const belly = el('ellipse', { fill: 'url(#xmDeerBelly)' }, bodyG);
    const neckPath = el('path', { fill: 'none', stroke: '#9f5724', 'stroke-width': '12.5', 'stroke-linecap': 'round', opacity: '0' }, bodyG);
    const collar = el('path', { fill: 'none', stroke: idx === 0 ? '#1c7c3e' : '#d61f2c', 'stroke-width': '5.8', 'stroke-linecap': 'round' }, bodyG);
    const collarTrim = el('path', { fill: 'none', stroke: '#ffd866', 'stroke-width': '1.4', 'stroke-dasharray': '3 4', 'stroke-linecap': 'round' }, bodyG);
    const bell = el('circle', { r: '4.2', fill: 'url(#xmGold)', stroke: '#7f530e', 'stroke-width': '.9' }, bodyG);
    const bellSlit = el('circle', { r: '1.1', fill: '#5b3907' }, bodyG);

    // 머리 (귀 · 입체 사슴뿔 · 두개골 · 크림 주둥이 · 반짝이는 눈 · 빛나는 루돌프 빨간 코!)
    const hd = el('g', {}, headG);
    const antBack = el('g', {}, hd);
    const earBack = el('g', {}, hd);
    const skull = el('ellipse', { cx: '0', cy: '0', rx: '12.5', ry: '11.2', fill: 'url(#xmDeerHead)', stroke: '#4a2008', 'stroke-width': '1.2' }, hd);
    const earFront = el('g', {}, hd);
    const antFront = el('g', {}, hd);

    const mkEar = sgn => {
      const eg = el('g', {}, earFront);
      el('path', { d: 'M-2.2 1.8C-5.5-2.5-4.5-7.8-1-9.4C2.4-8.2 4.2-2.6 2.0 1.8Z', fill: '#9c5220', stroke: '#491f08', 'stroke-width': '1.0' }, eg);
      const inn = el('path', { d: 'M-1.0.8C-2.6-1.8-2.0-5.4-.4-6.4C1.2-5.4 2.0-1.8.9.8Z', fill: '#f0bfa2' }, eg);
      return { sgn, g: eg, inn, front: true };
    };
    const earL = mkEar(-1), earR = mkEar(1);

    const mkAntler = sgn => {
      const ag = el('g', {}, antFront);
      const d = sgn < 0
        ? 'M0 0C-4-8-9-16-14-24M-6-10L-15-13M-9-16L-4-23M-12-20L-20-21'
        : 'M0 0C4-8 9-16 14-24M6-10L15-13M9-16L4-23M12-20L20-21';
      el('path', { d, fill: 'none', stroke: '#3c1f0d', 'stroke-width': '4.2', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
      el('path', { d, fill: 'none', stroke: '#7a4925', 'stroke-width': '2.3', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, ag);
      el('path',{d,fill:'none',stroke:'#ecc086','stroke-width':.78,'stroke-linecap':'round',transform:'translate(-.5 -.6)'},ag);
      return { sgn, g: ag, front: true };
    };
    const antL = mkAntler(-1), antR = mkAntler(1);

    const faceG = el('g', {}, hd);
    const snout = el('ellipse', { rx: '7.4', ry: '5.2', fill: '#f9e5c6', stroke: '#7c431b', 'stroke-width': '.9' }, faceG);
    const mouth = el('path', { fill: 'none', stroke: '#4d2109', 'stroke-width': '1.4', 'stroke-linecap': 'round' }, faceG);
    const noseGlow = el('circle', { r: '12.5', fill: 'url(#xmRedNoseGlow)' }, faceG);
    const nose = el('ellipse', { rx: '4.2', ry: '3.5', fill: 'url(#xmRedNose)', stroke: '#780914', 'stroke-width': '.8' }, faceG);
    const noseHi = el('ellipse', { rx: '1.4', ry: '.9', fill: '#ffffff', opacity: '.88' }, faceG);

    const mkEye = sgn => {
      const eg = el('g', {}, faceG);
      const eb = el('ellipse', { rx: '2.6', ry: '3.0', fill: '#150d08', stroke: '#f7e4c8', 'stroke-width': '.55' }, eg);
      el('circle', { cx: '-.7', cy: '-1.0', r: '.9', fill: '#ffffff' }, eg);
      el('circle', { cx: '.6', cy: '.8', r: '.4', fill: '#ffffff', opacity: '.82' }, eg);
      const br = el('path', { d: 'M-3.0-3.8Q0-5.0 3.0-3.6', fill: 'none', stroke: '#3c1806', 'stroke-width': '1.6', 'stroke-linecap': 'round' }, eg);
      return { sgn, g: eg, eb, br };
    };
    const eyeL = mkEye(-1), eyeR = mkEye(1);

    const flank = el('g',{fill:'#fff2cb',opacity:'.78'},bodyG);
    for(const [x,y,r] of [[-16,-4,1.5],[-11,-7,1.2],[-6,-5,1.5],[-13,0,1],[-7,-1,1.1],[-1,-8,1]])
      el('ellipse',{cx:x,cy:y,rx:r,ry:r*.7},flank);
    el('path',{d:'M-8 -7Q-5 -10 -1 -9L-3 -5L0 -3L-1 -7L3 -9Q7 -9 8 -6Q3 -8 0 -1Z',fill:'#ffe5b0',opacity:.48},hd);

    let tlFront = false;

    function render(P) {
      const q = clamp(P.quad || 0, 0, 1);
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
      const bx = P.hipX, by = lerp(-43 + P.crouch * 1.15, -45, q);
      po.setAttribute('transform', `rotate(${(P.tilt || 0).toFixed(1)} 0 -46)`);

      shd.setAttribute('rx', lerp(18, 25, q).toFixed(1));
      shd.setAttribute('opacity', ((P.airShadow ?? 1) * .30 * Math.max(.2, 1 - (P.hop || 0) / 55)).toFixed(2));

      // 깊이 정렬
      const wantTl = cy < -.15 && q < .5;
      if (wantTl !== tlFront) { tlFront = wantTl; (wantTl ? tailFront : tailBack).appendChild(tailG); }
      [legL, legR].forEach(lg => {
        const wf = q > .5 ? lg.sgn > 0 : lg.sgn * sy >= -.12;
        if (wf !== lg.front) { lg.front = wf; (wf ? limbFront : limbBack).appendChild(lg.g); }
      });
      [armL, armR].forEach(ag => {
        const wf = q > .5 ? ag.sgn > 0 : Math.abs(P.yaw) < .4 || ag.sgn * sy >= -.08;
        if (wf !== ag.front) { ag.front = wf; (wf ? limbFront : limbBack).appendChild(ag.g); }
      });

      // 몸통 (이족: 세로 원통 / 사족: 가로로 뻗은 날렵한 사슴 몸통)
      const dir = P.airGal ? sy : (sy >= 0 ? 1 : -1);
      const trx = lerp(13.5 - .8 * Math.abs(sy) + P.chestPop * .35, 14+11.5*Math.abs(dir), q);
      const try0 = lerp(18.2 - P.crouch * .3 + P.chestPop * .25, 13.5, q);
      torso.setAttribute('cx', bx.toFixed(1)); torso.setAttribute('cy', by.toFixed(1));
      torso.setAttribute('rx', trx.toFixed(1)); torso.setAttribute('ry', try0.toFixed(1));
      flank.setAttribute('transform', `translate(${bx} ${by}) scale(${dir*trx/25.5} ${try0/13.5})`);
      flank.setAttribute('opacity', (.28+.55*q).toFixed(2));

      if (cy > -.28 || q > .5) {
        belly.setAttribute('display', '');
        const bv = q > .5 ? .88 : sm((cy + .28) / .42);
        belly.setAttribute('opacity', bv.toFixed(2));
        belly.setAttribute('cx', lerp(bx + sy * 6.5, bx + dir * 2, q).toFixed(1));
        belly.setAttribute('cy', lerp(by + 1, by + 5.5, q).toFixed(1));
        belly.setAttribute('rx', lerp(Math.max(1.8, 8.2 * Math.max(.2, cy + .2)), 17.5, q).toFixed(1));
        belly.setAttribute('ry', lerp(try0 * .72, 6.2, q).toFixed(1));
      } else belly.setAttribute('display', 'none');

      // 꼬리 (사족 질주 시 뒤쪽 위로 쫑긋)
      const tx0 = lerp(bx - sy * 10, bx - dir * 23, q);
      const ty0 = lerp(by + 8, by - 5, q);
      const tw = (P.tailWag || 0) * .35;
      tailPath.setAttribute('d', `M${tx0.toFixed(1)} ${ty0.toFixed(1)}Q${(tx0 - dir * 9).toFixed(1)} ${(ty0 - 11 + tw).toFixed(1)} ${(tx0 - dir * 4).toFixed(1)} ${(ty0 - 15 + tw).toFixed(1)}`
        + `Q${(tx0 + dir * 3).toFixed(1)} ${(ty0 - 9).toFixed(1)} ${tx0.toFixed(1)} ${(ty0 + 4).toFixed(1)}Z`);

      // 사족일 때 목 기둥 + 빨간 황금 방울 마구 목걸이
      const hcx = lerp(bx + P.hdx + sy * 1.8, bx + dir * 27, q);
      const hcy = lerp(by - 27.5 + P.hdy - P.chestPop * .25, by - 21 + Math.sin(P.ph * Math.PI * 2) * 1.4, q);
      if (q > .15) {
        neckPath.setAttribute('opacity', q.toFixed(2));
        neckPath.setAttribute('d', `M${(bx + dir * 16).toFixed(1)} ${(by - 4).toFixed(1)}Q${(bx + dir * 22).toFixed(1)} ${(by - 12).toFixed(1)} ${hcx.toFixed(1)} ${(hcy + 7).toFixed(1)}`);
      } else neckPath.setAttribute('opacity', '0');

      const colX = lerp(bx, bx + dir * 18.5, q), colY = lerp(by - 15.5, by - 7.5, q);
      const colD = q > .5
        ? `M${(colX - dir * 4).toFixed(1)} ${(colY - 7).toFixed(1)}Q${(colX + dir * 4).toFixed(1)} ${colY.toFixed(1)} ${(colX + dir * 1).toFixed(1)} ${(colY + 8).toFixed(1)}`
        : `M${(colX - 11.5).toFixed(1)} ${(colY - 1).toFixed(1)}Q${colX.toFixed(1)} ${(colY + 5).toFixed(1)} ${(colX + 11.5).toFixed(1)} ${(colY - 1).toFixed(1)}`;
      collar.setAttribute('d', colD); collarTrim.setAttribute('d', colD);
      const bxBell = q > .5 ? colX + dir * 5.2 : colX + sy * 6.5;
      const byBell = q > .5 ? colY + 4.5 : colY + 5.2;
      bell.setAttribute('cx', bxBell.toFixed(1)); bell.setAttribute('cy', byBell.toFixed(1));
      bellSlit.setAttribute('cx', bxBell.toFixed(1)); bellSlit.setAttribute('cy', (byBell + 1.1).toFixed(1));

      // 비행 정점에서 앞발은 앞으로, 뒷발은 뒤로 뻗는다. 회수할 때는 발굽이 관절보다 늦게 따라온다.
      // 각도는 아래쪽 수직선 기준. 회전 중에는 진행 방향 성분만 화면에 투영한다.
      const drawAirLeg = (leg, front) => {
        const phase = P.galPhase - Math.PI / 2 + leg.sgn * .32;
        const reach = Math.cos(phase), sweep = Math.sin(phase);
        let x = bx + dir * (front ? 15 : -16) + leg.sgn * (2 + 5 * Math.abs(cy));
        let y = by + (front ? 4 : 6);
        let path = `M${x.toFixed(1)} ${y.toFixed(1)}`;
        const segment = (length, angle) => {
          x += dir * length * Math.sin(angle * D2R);
          y += length * Math.cos(angle * D2R);
          path += `L${x.toFixed(1)} ${y.toFixed(1)}`;
        };
        if (front) {
          segment(18, 41 + 29 * reach - 14 * sweep);
          leg.lh.setAttribute('d', path);
          segment(18, -12 + 70 * reach + 25 * sweep);
        } else {
          segment(13, 5 - 48 * reach + 12 * sweep);
          leg.lh.setAttribute('d', path);
          segment(12, -54 - 12 * reach - 20 * sweep);
          segment(14, -18 - 46 * reach - 32 * sweep);
        }
        leg.lo.setAttribute('d', path);
        leg.lm.setAttribute('d', path);
        leg.hoof.setAttribute('cx', x.toFixed(1));
        leg.hoof.setAttribute('cy', (y + 1).toFixed(1));
      };

      // 뒷다리 (이족: 2관절 IK 팝핀 / 사족: 힘찬 질주 도약)
      const drawHind = (lg, fx0, fy0) => {
        if (P.airGal) return drawAirLeg(lg, false);
        if (q > .5) {
          const phase = (P.galPhase || 0) + (lg.sgn > 0 ? .22 : 0);
          const sw = Math.sin(phase), cw = Math.cos(phase);
          const ox = bx - dir * 16 + lg.sgn * (2+5*Math.abs(cy)), oy = by + 6;
          const fx = ox + dir * (-8 + 19 * sw), fy = Math.min(0, -10 + 14 * Math.max(0, cw));
          const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 19.5, 19.5, -dir * .72);
          const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
          lg.lo.setAttribute('d', d); lg.lm.setAttribute('d', d);
          lg.lh.setAttribute('d', `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}`);
          lg.hoof.setAttribute('cx', ex.toFixed(1)); lg.hoof.setAttribute('cy', (ey + 1).toFixed(1));
        } else {
          const ox = bx + lg.sgn * 7.8 * cy, oy = by + 11;
          const fx = fx0 * (Math.abs(cy) * .65 + .35), fy = fy0 - 2.4;
          const bend = Math.abs(sy) > .38 ? -Math.sign(sy) * .8 : lg.sgn * .52;
          const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 16.5, 16.5, bend);
          const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
          lg.lo.setAttribute('d', d); lg.lm.setAttribute('d', d);
          lg.lh.setAttribute('d', `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}`);
          lg.hoof.setAttribute('cx', (ex + lg.sgn * 1.4).toFixed(1)); lg.hoof.setAttribute('cy', (ey + .8).toFixed(1));
        }
      };
      drawHind(legL, P.lfx, P.lfy);
      drawHind(legR, P.rfx, P.rfy);

      // 앞다리 (이족: 산타와 칼군무 직각 팝핀 팔 / 사족: 앞발 뻗어 달리기)
      const drawFront = (ag, uDeg, eDeg) => {
        if (P.airGal) return drawAirLeg(ag, true);
        if (q > .5) {
          const phase = (P.galPhase || 0) + Math.PI * .78 + (ag.sgn > 0 ? .24 : 0);
          const sw = Math.sin(phase), cw = Math.cos(phase);
          const ox = bx + dir * 15 + ag.sgn * (2+6*Math.abs(cy)), oy = by + 4;
          const fx = ox + dir * (6 + 21 * sw), fy = Math.min(0, -11 + 15 * Math.max(0, cw));
          const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 19, 18.5, dir * .68);
          const d = `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}`;
          ag.lo.setAttribute('d', d); ag.lm.setAttribute('d', d);
          ag.lh.setAttribute('d', `M${ox.toFixed(1)} ${oy.toFixed(1)}L${kx.toFixed(1)} ${ky.toFixed(1)}`);
          ag.hoof.setAttribute('cx', ex.toFixed(1)); ag.hoof.setAttribute('cy', (ey + 1).toFixed(1));
        } else {
          const sx0 = bx + ag.sgn * 11.8 * cy + sy * 1.8, sy0 = by - 11.2 - P.chestPop * .3;
          const uR = uDeg * D2R, eR = eDeg * D2R;
          const ex = sx0 + 16.2 * Math.sin(uR), ey = sy0 + 16.2 * Math.cos(uR);
          const wx = ex + 15.2 * Math.sin(eR), wy = ey + 15.2 * Math.cos(eR);
          const d = `M${sx0.toFixed(1)} ${sy0.toFixed(1)}L${ex.toFixed(1)} ${ey.toFixed(1)}L${wx.toFixed(1)} ${wy.toFixed(1)}`;
          ag.lo.setAttribute('d', d); ag.lm.setAttribute('d', d);
          ag.lh.setAttribute('d', `M${(sx0 + .5).toFixed(1)} ${(sy0 - .5).toFixed(1)}L${(ex + .5).toFixed(1)} ${(ey - .5).toFixed(1)}`);
          ag.hoof.setAttribute('cx', wx.toFixed(1)); ag.hoof.setAttribute('cy', wy.toFixed(1));
        }
      };
      drawFront(armL, P.laU, P.laE);
      drawFront(armR, P.raU, P.raE);

      // 머리 · 귀 · 입체 사슴뿔 · 빛나는 빨간 코
      hd.setAttribute('transform', `translate(${hcx.toFixed(1)} ${hcy.toFixed(1)}) rotate(${(P.hdTilt || 0).toFixed(1)})`);
      [earL, earR].forEach(er => {
        const a = P.yaw + er.sgn * .72, es = Math.sin(a), ec = Math.cos(a), wf = ec >= -.15;
        if (wf !== er.front) { er.front = wf; (wf ? earFront : earBack).appendChild(er.g); }
        er.g.setAttribute('transform', `translate(${(9.6 * es).toFixed(1)} ${(-6.5 - .8 * ec).toFixed(1)}) rotate(${(er.sgn * 26 * cy + sy * 10).toFixed(1)})`);
        er.inn.setAttribute('opacity', Math.max(0, ec).toFixed(2));
      });
      [antL, antR].forEach(an => {
        const a = P.yaw + an.sgn * .45, es = Math.sin(a), ec = Math.cos(a), wf = ec >= -.1;
        if (wf !== an.front) { an.front = wf; (wf ? antFront : antBack).appendChild(an.g); }
        an.g.setAttribute('transform', `translate(${(6.2 * es).toFixed(1)} ${(-9.5 - .8 * ec).toFixed(1)}) scale(${(.62 + .38 * Math.abs(cy)).toFixed(2)} 1)`);
      });

      if (cy > -.26 || q > .4) {
        const fv = q > .4 ? 1 : sm((cy + .26) / .35);
        faceG.setAttribute('display', ''); faceG.setAttribute('opacity', fv.toFixed(2));
        const mx = q > .5 ? dir * 10.2 : sy * 8.4;
        const nx = q > .5 ? dir * 15.8 : sy * 11.4;
        snout.setAttribute('cx', mx.toFixed(1)); snout.setAttribute('cy', '3.0');
        snout.setAttribute('rx', (q > .5 ? 8.2 : 7.4 - .8 * Math.abs(sy)).toFixed(1));
        mouth.setAttribute('d', `M${(mx - 2.8).toFixed(1)} 5.2Q${mx.toFixed(1)} 7.6 ${(mx + 3.0).toFixed(1)} 5.0`);
        // 루돌프의 반짝이는 빨간 코! (베이스 킥에 맞춰 빛무리 맥동)
        const pulse = 1 + .25 * (P.env || 0) + .12 * Math.sin(P.ph * Math.PI * 2);
        noseGlow.setAttribute('cx', nx.toFixed(1)); noseGlow.setAttribute('cy', '1.4');
        noseGlow.setAttribute('r', (12.5 * pulse).toFixed(1));
        noseGlow.setAttribute('opacity', (.72 + .24 * (P.env || 0)).toFixed(2));
        nose.setAttribute('cx', nx.toFixed(1)); nose.setAttribute('cy', '1.4');
        noseHi.setAttribute('cx', (nx - 1.2).toFixed(1)); noseHi.setAttribute('cy', '.3');

        [eyeL, eyeR].forEach(ey => {
          const a = P.yaw + ey.sgn * .52, es = Math.sin(a), ec = Math.cos(a);
          if (ec > -.08) {
            ey.g.setAttribute('display', '');
            ey.g.setAttribute('transform', `translate(${(9.2 * es).toFixed(1)} -2.0)`);
            ey.eb.setAttribute('rx', (2.6 * Math.max(.45, ec)).toFixed(2));
            ey.br.setAttribute('transform', `rotate(${(ey.sgn * (P.brow || 0)).toFixed(1)})`);
          } else ey.g.setAttribute('display', 'none');
        });
      } else faceG.setAttribute('display', 'none');

      // 마구 고리 위치 반환 (고삐 연결용)
      return { harnessX: colX + dir * 4, harnessY: colY };
    }

    return { g, render };
  }

  /* ── 화려한 빨간 황금 눈썰매 + 선물 보따리 리그 ──────────────────────────────────────
     sleighBack(뒤판 · 선물 상자 · 산타 자루) / seatSlot(탑승 산타가 들어가는 자리) / sleighFront(앞 옆면 · 황금 러너) */
  function createSleighRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', { class: 'xmas-sleigh', opacity: '0' }, parent);
    const shd = el('ellipse', { cx: '0', cy: '4', rx: '86', ry: '10', fill: '#061224', opacity: '.34' }, g);
    const body = el('g', {}, g);

    // 뒷쪽 층: 먼 러너 · 등받이 안쪽 · 산타 선물 자루 · 알록달록 선물 상자
    const back = el('g', {}, body);
    el('path', { d: 'M-82-3H66C84-3 94-15 88-28C85-33 78-32 78-26C79-18 72-12 60-12H-78Z', fill: 'none', stroke: '#9f7219', 'stroke-width': '4.8', 'stroke-linecap': 'round' }, back);
    el('path', { d: 'M-74-58C-82-46-84-26-74-14H66C78-14 84-28 76-40H-48C-58-40-66-52-74-58Z', fill: '#6d0c14', stroke: '#3f050a', 'stroke-width': '1.6' }, back);

    // 불룩한 선물 보따리
    const sack = el('g', { transform: 'translate(-44 -54)' }, back);
    el('path', { d: 'M-24 20C-30 2-24-22-8-26C4-29 18-24 24-8C28 6 24 22 14 24Z', fill: 'url(#xmSack)', stroke: '#5a3216', 'stroke-width': '1.5' }, sack);
    el('path', { d: 'M-10-24C-16-34-4-38 2-32C8-38 18-34 10-24Z', fill: '#b77438', stroke: '#5a3216', 'stroke-width': '1.3' }, sack);
    el('path', { d: 'M-10-23Q0-20 10-23', fill: 'none', stroke: '#ffd968', 'stroke-width': '3.0', 'stroke-linecap': 'round' }, sack);

    // 선물 상자 3개 (초록 · 파랑 · 금색)
    const mkGift = (x, y, w, h, rot, fill, rib) => {
      const gg = el('g', { transform: `translate(${x} ${y}) rotate(${rot})` }, back);
      el('rect', { x: -w / 2, y: -h, width: w, height: h, rx: '2.5', fill, stroke: 'rgba(0,0,0,.35)', 'stroke-width': '1.1' }, gg);
      el('rect', { x: -2.2, y: -h, width: 4.4, height: h, fill: rib }, gg);
      el('rect', { x: -w / 2, y: -h * .56, width: w, height: 4.0, fill: rib }, gg);
      el('path', { d: `M0 ${-h}C-7 ${-h - 8}-10 ${-h - 2} 0 ${-h - 1}C10 ${-h - 2} 7 ${-h - 8} 0 ${-h}`, fill: 'none', stroke: rib, 'stroke-width': '2.2', 'stroke-linecap': 'round' }, gg);
    };
    mkGift(-24, -44, 24, 24, -10, '#1f8a4c', '#ffe066');
    mkGift(-56, -42, 22, 20, 12, '#1d68b8', '#ff6464');
    mkGift(-10, -40, 18, 16, 6, '#e0a024', '#c81d25');

    // 산타가 탑승했을 때 안쪽에 자리잡는 슬롯
    const seatSlot = el('g', {}, body);

    // 앞쪽 층: 붉은 래커 옆판 · 황금 테두리 · 호랑가시나무 잎 장식 · 화려한 금빛 러너
    const front = el('g', {}, body);
    // 지지대 기둥 2개
    el('path', { d: 'M-46-14L-54 1M28-14L36 1M-12-14L-12 1', fill: 'none', stroke: 'url(#xmGold)', 'stroke-width': '4.6', 'stroke-linecap': 'round' }, front);
    // 썰매 본체 옆판
    el('path', {
      d: 'M-76-62C-62-66-52-52-40-44C-24-34 2-32 24-38C46-44 58-56 76-52C84-50 86-40 78-30C68-18 54-12 34-12H-54C-74-12-84-26-84-44C-84-54-81-60-76-62Z',
      fill: 'url(#xmSleighRed)', stroke: '#4d060b', 'stroke-width': '1.8', 'stroke-linejoin': 'round'
    }, front);
    // 황금 장식 상단 테두리 & 스크롤 곡선
    el('path', {
      d: 'M-76-61C-62-65-52-51-40-43C-24-33 2-31 24-37C46-43 58-55 76-51',
      fill: 'none', stroke: 'url(#xmGold)', 'stroke-width': '4.2', 'stroke-linecap': 'round'
    }, front);
    el('path', {
      d: 'M-64-24C-46-22-24-22 2-24C26-26 48-26 62-36M-48-30C-32-24-12-26 4-32',
      fill: 'none', stroke: '#ffdf78', 'stroke-width': '1.9', 'stroke-linecap': 'round', opacity: '.88'
    }, front);
    // 호랑가시나무(Holly) 잎 + 빨간 열매 엠블럼
    const holly = el('g', { transform: 'translate(22 -24)' }, front);
    el('path', { d: 'M0 0C-6-6-13-4-15 1C-10 3-5 4 0 0ZM0 0C6-6 13-4 15 1C10 3 5 4 0 0Z', fill: '#1e7a3c', stroke: '#0c3b1c', 'stroke-width': '.8' }, holly);
    el('circle', { cx: '-2.2', cy: '1.2', r: '2.1', fill: '#ff3844' }, holly);
    el('circle', { cx: '2.2', cy: '1.2', r: '2.1', fill: '#ff3844' }, holly);
    el('circle', { cx: '0', cy: '-1.5', r: '2.1', fill: '#ff525c' }, holly);
    // 빛나는 앞쪽 황금 러너 (앞코가 우아하게 말려 올라감)
    el('path', {
      d: 'M-88 2H66C88 2 102-14 96-30C92-38 82-36 82-28C82-20 74-10 58-10',
      fill: 'none', stroke: '#6c490b', 'stroke-width': '7.6', 'stroke-linecap': 'round'
    }, front);
    el('path', {
      d: 'M-88 2H66C88 2 102-14 96-30C92-38 82-36 82-28C82-20 74-10 58-10',
      fill: 'none', stroke: 'url(#xmGold)', 'stroke-width': '5.0', 'stroke-linecap': 'round'
    }, front);
    el('path', { d: 'M-82 0H64', fill: 'none', stroke: '#fff4c2', 'stroke-width': '1.3', 'stroke-linecap': 'round', opacity: '.8' }, front);

    return { g, shd, body, seatSlot };
  }

  /* ── 겨울왕국 얼음의 성 리그 (왼쪽 화면을 채우는 거대한 수정 궁전 · 아래에서 위로 천천히 결정화) ── */
  function createIceCastleRig(parent, NS, onAuroraSfx) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const root = el('g', { id: 'coverIceCastle', class: 'xm-ice-castle', opacity: '0' }, parent);

    // 렉 방지(2026-12-13 사용자 지시 '얼음성 나온 다음부터 렉') — 성 몸체(뒤 후광 · 날개 · 본관 · 기단)는 따로 떼어 낸 SVG 층에 한 번만 그려 두고 합성 단계에서 재사용한다.
    //   종전에는 한 SVG 안에서 창 숨쉬기 · 반짝임 · 후광 맥동이 매 프레임 성 전체(도형 1천여 개)를 다시 그리게 했다.
    //   결정화(아래에서 위로 드러남)는 SVG clipPath 대신 층의 CSS clip-path: inset() 으로 자르고, 후광 맥동 · 전체 페이드는 층의 opacity 로 한다(둘 다 다시 그리지 않는다).
    //   늘 움직이는 것도 합성 단계에서만 바뀌게 한다 — 창 숨쉬기는 창 층의 opacity, 꼭대기 별 회전은 별 층(작은 SVG)의 CSS transform, 반짝임은 여섯 묶음의 opacity.
    //   합성 층이 아닌 요소의 속성(opacity · transform)이 바뀌면 그 프레임마다 브라우저가 층 구성을 통째로 다시 계산한다(층이 많을수록 느리다).
    //   원래 SVG(root)에는 서리광선 · 반짝임 묶음 · 엘사 · 클릭 영역이 남는다. 그라데이션 정의는 root 의 defs 를 문서 안에서 함께 쓴다.
    const LW = 720;
    const mkLayer = () => {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('viewBox', `0 0 ${LW} 900`);
      s.setAttribute('class', 'cv-grove cv-xmas');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = `z-index:5;overflow:hidden;width:${LW}px;display:none;will-change:opacity`;
      parent.parentNode.insertBefore(s, parent);
      return s;
    };
    const haloSvg = mkLayer(), wingsSvg = mkLayer(), centerSvg = mkLayer(), baseSvg = mkLayer();
    const bodyLayers = [haloSvg, wingsSvg, centerSvg, baseSvg];

    // 전용 그라데이션 · 클립패스 · 글로우 정의
    const defs = el('defs', {}, root);
    const tmp = document.createElementNS(NS, 'svg');
    tmp.innerHTML = `<defs>
      <linearGradient id="icPrism" x2="1" y2=".13">
        <stop stop-color="#133367"/><stop offset=".21" stop-color="#38cbe7"/><stop offset=".32" stop-color="#edffff"/>
        <stop offset=".35" stop-color="#77ccff"/><stop offset=".51" stop-color="#2655ac"/><stop offset=".77" stop-color="#a590fd"/>
        <stop offset=".82" stop-color="#e1ffff"/><stop offset="1" stop-color="#1860a8"/>
      </linearGradient>
      <linearGradient id="icSilk">
        <stop stop-color="#076793"/><stop offset=".23" stop-color="#43e7ee"/><stop offset=".45" stop-color="#0395bf"/>
        <stop offset=".7" stop-color="#07588d"/><stop offset=".89" stop-color="#50e5ff"/><stop offset="1" stop-color="#167aaa"/>
      </linearGradient>
      <radialGradient id="icSkin" cx=".4" cy=".4" r=".6">
        <stop stop-color="#fff5ea"/><stop offset=".68" stop-color="#ffdfcf"/><stop offset="1" stop-color="#d78e91"/>
      </radialGradient>
      <linearGradient id="icPearl" x2=".8" y2=".45">
        <stop stop-color="#ccc2b7"/><stop offset=".45" stop-color="#fffef4"/><stop offset=".8" stop-color="#ebdabb"/><stop offset="1" stop-color="#aea2ac"/>
      </linearGradient>
      <linearGradient id="icFaceBright" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f2fcff" stop-opacity=".95"/><stop offset="48%" stop-color="#a8e8ff" stop-opacity=".86"/><stop offset="100%" stop-color="#58b8f0" stop-opacity=".82"/>
      </linearGradient>
      <linearGradient id="icFaceMid" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#c9f3ff" stop-opacity=".88"/><stop offset="52%" stop-color="#6cc8f5" stop-opacity=".80"/><stop offset="100%" stop-color="#2c7ec4" stop-opacity=".84"/>
      </linearGradient>
      <linearGradient id="icFaceDark" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#69bdf0" stop-opacity=".86"/><stop offset="55%" stop-color="#2d7cc2" stop-opacity=".88"/><stop offset="100%" stop-color="#143e78" stop-opacity=".92"/>
      </linearGradient>
      <linearGradient id="icSpire" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#eefbff" stop-opacity=".96"/><stop offset="45%" stop-color="#8adfff" stop-opacity=".88"/><stop offset="100%" stop-color="#2d7cc4" stop-opacity=".88"/>
      </linearGradient>
      <linearGradient id="icStair" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#e8fbff" stop-opacity=".94"/><stop offset="55%" stop-color="#88ddff" stop-opacity=".84"/><stop offset="100%" stop-color="#3c96db" stop-opacity=".86"/>
      </linearGradient>
      <linearGradient id="icWinGlow" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".98"/><stop offset="45%" stop-color="#bff6ff" stop-opacity=".92"/><stop offset="100%" stop-color="#5cd6ff" stop-opacity=".75"/>
      </linearGradient>
      <radialGradient id="icBackHalo" cx="50%" cy="56%" r="52%">
        <stop offset="0%" stop-color="#9cf0ff" stop-opacity=".52"/><stop offset="52%" stop-color="#48a8f0" stop-opacity=".22"/><stop offset="100%" stop-color="#2060b0" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="icFrostMist" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e8faff" stop-opacity=".85"/><stop offset="55%" stop-color="#9ee6ff" stop-opacity=".38"/><stop offset="100%" stop-color="#78d4ff" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    while (tmp.firstChild.firstChild) defs.appendChild(tmp.firstChild.firstChild);

    // 1. 오로라 & 신비로운 얼음 후광 (성 뒤쪽)
    const auroraG = el('g', {}, haloSvg);
    el('ellipse', { cx: '345', cy: '490', rx: '355', ry: '380', fill: 'url(#icBackHalo)' }, auroraG);

    // 헬퍼: 입체 다면체 얼음 첨탑 (왼쪽 밝은 면 + 오른쪽 어두운 면 + 빛나는 모서리)
    const addSpire = (parentG, cx, baseY, topY, halfW, withFinial) => {
      const g = el('g', {}, parentG);
      const midY = baseY - (baseY - topY) * .42;
      el('polygon', {
        points: `${(cx - halfW).toFixed(1)},${baseY.toFixed(1)} ${(cx - halfW * .62).toFixed(1)},${midY.toFixed(1)} ${cx.toFixed(1)},${topY.toFixed(1)} ${cx.toFixed(1)},${baseY.toFixed(1)}`,
        fill: 'url(#icFaceBright)', stroke: '#e8fbff', 'stroke-width': '1.1', 'stroke-linejoin': 'round'
      }, g);
      el('polygon', {
        points: `${cx.toFixed(1)},${baseY.toFixed(1)} ${cx.toFixed(1)},${topY.toFixed(1)} ${(cx + halfW * .62).toFixed(1)},${midY.toFixed(1)} ${(cx + halfW).toFixed(1)},${baseY.toFixed(1)}`,
        fill: 'url(#icFaceDark)', stroke: '#9ce2ff', 'stroke-width': '.95', 'stroke-linejoin': 'round'
      }, g);
      el('line', { x1: cx.toFixed(1), y1: topY.toFixed(1), x2: cx.toFixed(1), y2: baseY.toFixed(1), stroke: '#ffffff', 'stroke-width': '1.6', opacity: '.85' }, g);
      el('path', {
        d: `M${(cx - halfW * .62).toFixed(1)} ${midY.toFixed(1)}L${cx.toFixed(1)} ${(midY + halfW * .48).toFixed(1)}L${(cx + halfW * .62).toFixed(1)} ${midY.toFixed(1)}`,
        fill: 'none', stroke: '#e2f9ff', 'stroke-width': '1.1', opacity: '.72'
      }, g);
      // Refracted faces and narrow highlights follow the taper of each tower.
      const facets = el('g',{transform:`translate(${cx} ${topY}) scale(${halfW} ${baseY-topY})`},g);
      el('path',{d:'M0 0L.62 .58 1 1H-1L-.62 .58Z',fill:'url(#icPrism)',opacity:'.72'},facets);
      for(let i=-8;i<8;i++){
        const x=i/8, u=fr((i+10)*.618+cx*.137);
        el('path',{d:`M0 0L${x*.62} .58L${x} 1H${x+.125}L${(x+.125)*.62} ${.58+.09*u}Z`,
          fill:i%2?'#02255c':'#edffff',opacity:.08+.43*u},facets);
        el('path',{d:`M${x*.62} .58L${x} 1L${x+.04} 1Z`,fill:'#fff',opacity:u*.85},facets);
      }
      for(const sign of [-1,1]){
        const side=el('g',{transform:'scale('+sign+' 1)'},facets);
        el('path',{d:'M0 .13L.6 .58L0 .68L.33 .56Z M.62 .58L.18 1H0Z',fill:'#baffff',opacity:'.42'},side);
        el('path',{d:'M0 .64L.62 .58L.08 .71Z M.62 .58L1 1H.76Z',fill:'#11235f',opacity:'.45'},side);
      }
      if (withFinial) {
        el('path', {
          d: `M${cx.toFixed(1)} ${(topY - 26).toFixed(1)}L${(cx + 4.5).toFixed(1)} ${(topY - 6).toFixed(1)}L${cx.toFixed(1)} ${(topY + 4).toFixed(1)}L${(cx - 4.5).toFixed(1)} ${(topY - 6).toFixed(1)}Z`,
          fill: '#ffffff', stroke: '#9beeff', 'stroke-width': '1.0'
        }, g);
      }
      return g;
    };

    // 헬퍼: 고딕 뾰족 아치 얼음 창문
    const addLancet = (parentG, cx, topY, w, h) => {
      const hw = w / 2, by = topY + h, shoulder = topY + h * .28;
      const d = `M${(cx - hw).toFixed(1)} ${by.toFixed(1)}V${shoulder.toFixed(1)}Q${(cx - hw).toFixed(1)} ${(topY + h * .08).toFixed(1)} ${cx.toFixed(1)} ${topY.toFixed(1)}Q${(cx + hw).toFixed(1)} ${(topY + h * .08).toFixed(1)} ${(cx + hw).toFixed(1)} ${shoulder.toFixed(1)}V${by.toFixed(1)}Z`;
      el('path', { d, fill: 'url(#icWinGlow)', stroke: '#e8fbff', 'stroke-width': '1.2' }, parentG);
      el('path', { d: `M${cx.toFixed(1)} ${(topY + 4).toFixed(1)}V${by.toFixed(1)}M${(cx - hw).toFixed(1)} ${(topY + h * .55).toFixed(1)}L${cx.toFixed(1)} ${(topY + h * .35).toFixed(1)}L${(cx + hw).toFixed(1)} ${(topY + h * .55).toFixed(1)}`, fill: 'none', stroke: '#7cd8ff', 'stroke-width': '.9', opacity: '.75' }, parentG);
    };

    // 헬퍼: 6각 눈결정 장미창 / 꼭대기 별
    const addSnowStar = (parentG, cx, cy, R, strokeW) => {
      const g = el('g', {}, parentG);
      el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (R * 1.45).toFixed(1), fill: 'url(#icFrostMist)', opacity: '.85' }, g);
      let d = '';
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3 - Math.PI / 2, ca = Math.cos(a), sa = Math.sin(a);
        const x1 = cx + ca * R, y1 = cy + sa * R;
        d += `M${cx.toFixed(1)} ${cy.toFixed(1)}L${x1.toFixed(1)} ${y1.toFixed(1)}`;
        const bx = cx + ca * R * .56, by = cy + sa * R * .56;
        d += `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + Math.cos(a + .65) * R * .34).toFixed(1)} ${(by + Math.sin(a + .65) * R * .34).toFixed(1)}`;
        d += `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx + Math.cos(a - .65) * R * .34).toFixed(1)} ${(by + Math.sin(a - .65) * R * .34).toFixed(1)}`;
      }
      el('path', { d, fill: 'none', stroke: '#ffffff', 'stroke-width': strokeW.toFixed(1), 'stroke-linecap': 'round' }, g);
      el('circle', { cx: cx.toFixed(1), cy: cy.toFixed(1), r: (R * .24).toFixed(1), fill: '#ffffff', stroke: '#8ceaff', 'stroke-width': '1.1' }, g);
      return g;
    };

    // ── 2. 성 바깥 날개 · 수정 갈비뼈 아치 · 좌우 쌍둥이 첨탑 (clipWings) ──
    const wingsG = el('g', {}, wingsSvg);
    el('path', { d: 'M72 848L44 630L94 455L132 585L154 848Z', fill: 'url(#icFaceDark)', stroke: '#b8f0ff', 'stroke-width': '1.2' }, wingsG);
    el('path', { d: 'M72 848L44 630L94 455L108 848Z', fill: 'url(#icFaceBright)', stroke: '#ecfcff', 'stroke-width': '1.1' }, wingsG);
    el('path', { d: 'M618 848L646 635L596 465L556 590L536 848Z', fill: 'url(#icFaceDark)', stroke: '#b8f0ff', 'stroke-width': '1.2' }, wingsG);
    el('path', { d: 'M596 465L556 590L536 848L585 848Z', fill: 'url(#icFaceBright)', stroke: '#ecfcff', 'stroke-width': '1.0' }, wingsG);

    el('path', { d: 'M126 670C84 560 72 440 118 330C120 430 140 530 178 635Z', fill: 'url(#icFaceMid)', stroke: '#dffaff', 'stroke-width': '1.2' }, wingsG);
    el('path', { d: 'M564 670C606 560 618 440 572 340C570 435 550 535 512 635Z', fill: 'url(#icFaceMid)', stroke: '#dffaff', 'stroke-width': '1.2' }, wingsG);

    for(const side of [-1,1]){
      for(const [offset,tip,w] of [[72,170,26],[109,246,23],[194,306,20],[265,404,18],[290,510,16]])
        addSpire(wingsG,345+side*offset,830,tip,w,false);
    }
    addSpire(wingsG, 182, 845, 215, 62, true);
    addSpire(wingsG, 508, 845, 230, 60, true);
    addSpire(wingsG, 118, 845, 388, 36, false);
    addSpire(wingsG, 572, 845, 398, 36, false);
    addSpire(wingsG, 248, 720, 315, 34, false);
    addSpire(wingsG, 442, 720, 322, 34, false);

    el('path', { d: 'M182 540Q246 472 288 505L288 545Q246 515 182 578Z', fill: 'url(#icFaceBright)', stroke: '#e8fbff', 'stroke-width': '1.1' }, wingsG);
    el('path', { d: 'M508 540Q444 472 402 505L402 545Q444 515 508 578Z', fill: 'url(#icFaceDark)', stroke: '#b8eeff', 'stroke-width': '1.1' }, wingsG);
    el('path', { d: 'M182 650Q240 596 286 622L286 654Q240 632 182 680Z', fill: 'url(#icFaceMid)', stroke: '#dffaff', 'stroke-width': '1.0' }, wingsG);
    el('path', { d: 'M508 650Q450 596 404 622L404 654Q450 632 508 680Z', fill: 'url(#icFaceDark)', stroke: '#b8eeff', 'stroke-width': '1.0' }, wingsG);

    // ── 3. 중앙 대성당 본관 & 최고봉 크리스탈 첨탑 (clipCenter, y=845 → y=78!) ──
    const centerG = el('g', {}, centerSvg);
    el('polygon', { points: '224,848 242,465 345,355 345,848', fill: 'url(#icFaceBright)', stroke: '#eefcff', 'stroke-width': '1.3' }, centerG);
    el('polygon', { points: '345,848 345,355 448,465 466,848', fill: 'url(#icFaceDark)', stroke: '#a8e6ff', 'stroke-width': '1.2' }, centerG);
    el('path', { d: 'M252 475L278 360L308 430L345 310L382 430L412 360L438 475Z', fill: 'url(#icFaceMid)', stroke: '#ffffff', 'stroke-width': '1.3', 'stroke-linejoin': 'round' }, centerG);
    addSpire(centerG, 345, 520, 78, 72, true);
    el('path', { d: 'M296 370L264 275L314 330Z', fill: 'url(#icFaceBright)', stroke: '#ffffff', 'stroke-width': '1.0' }, centerG);
    el('path', { d: 'M394 370L426 275L376 330Z', fill: 'url(#icFaceDark)', stroke: '#b5ecff', 'stroke-width': '1.0' }, centerG);

    // ── 4. 성 기단 · 설산 얼음 절벽 · 굽이치는 크리스탈 계단 · 발코니 (clipBase) ──
    const baseG = el('g', {}, baseSvg);
    el('path', { d: 'M24 855L76 742L168 708L255 724L345 696L438 724L530 708L624 745L672 855Z', fill: 'url(#icFaceDark)', stroke: '#b6eeff', 'stroke-width': '1.3', 'stroke-linejoin': 'round' }, baseG);
    el('path', { d: 'M24 855L76 742L168 708L240 770L215 855Z', fill: 'url(#icFaceBright)', opacity: '.82' }, baseG);
    el('path', { d: 'M255 724L345 696L345 855L235 855Z', fill: 'url(#icFaceMid)', opacity: '.85' }, baseG);

    // 대성당 정문 고딕 얼음 아치 (내부 빛나는 홀 + 양쪽으로 열리는 수정 쌍문)
    el('path', { d: 'M284 748V642Q284 580 345 546Q406 580 406 642V748Z', fill: '#0b254a', stroke: '#e8fbff', 'stroke-width': '2.4' }, baseG);
    const portalClip = el('clipPath', { id: 'icPortalClip' }, defs);
    el('path', { d: 'M296 746V646Q296 594 345 564Q394 594 394 646V746Z' }, portalClip);
    const portalIn = el('g', { 'clip-path': 'url(#icPortalClip)' }, baseG);
    el('rect', { x: '294', y: '562', width: '102', height: '186', fill: '#0e3666' }, portalIn);
    const hallGlow = el('ellipse', { cx: '345', cy: '680', rx: '48', ry: '88', fill: 'url(#icWinGlow)', opacity: '.52' }, portalIn);
    const doorL = el('g', { transform: 'translate(296 0) scale(1 1) translate(-296 0)' }, portalIn);
    el('rect', { x: '296', y: '562', width: '49', height: '186', fill: 'url(#icWinGlow)', stroke: '#e8fbff', 'stroke-width': '1.4', opacity: '.94' }, doorL);
    el('path', { d: 'M304 615H338M304 670H338M304 720H338M321 585V742', stroke: '#62c8f5', 'stroke-width': '1.1', opacity: '.75' }, doorL);
    el('circle', { cx: '338', cy: '668', r: '3.2', fill: '#ffffff', stroke: '#4caee8', 'stroke-width': '.9' }, doorL);
    const doorR = el('g', { transform: 'translate(394 0) scale(1 1) translate(-394 0)' }, portalIn);
    el('rect', { x: '345', y: '562', width: '49', height: '186', fill: 'url(#icWinGlow)', stroke: '#e8fbff', 'stroke-width': '1.4', opacity: '.94' }, doorR);
    el('path', { d: 'M352 615H386M352 670H386M352 720H386M369 585V742', stroke: '#62c8f5', 'stroke-width': '1.1', opacity: '.75' }, doorR);
    el('circle', { cx: '352', cy: '668', r: '3.2', fill: '#ffffff', stroke: '#4caee8', 'stroke-width': '.9' }, doorR);
    el('path', { d: 'M242 544H448L438 564H252Z', fill: 'url(#icFaceBright)', stroke: '#ffffff', 'stroke-width': '1.2' }, baseG);
    let icicles = '';
    for (let x = 250; x <= 440; x += 14) {
      const len = 10 + ((x * 7) % 14);
      icicles += `M${x} 564L${x + 4} ${564 + len}L${x + 8} 564Z`;
    }
    el('path', { d: icicles, fill: '#dffaff', opacity: '.92' }, baseG);

    // 겨울왕국 상징: 정문에서 왼쪽 아래로 우아하게 굽이쳐 내려오는 반짝이는 얼음 계단!
    el('path', {
      d: 'M304 744C268 762 212 778 164 806C124 828 96 842 66 854L142 856C174 836 218 814 274 794C320 778 364 764 388 744Z',
      fill: 'url(#icStair)', stroke: '#ffffff', 'stroke-width': '1.5'
    }, baseG);
    for (let s = 0; s < 10; s++) {
      const u = s / 9;
      const lx = lerp(302, 86, u), rx = lerp(382, 148, u), sy = lerp(748, 848, u);
      el('line', { x1: lx.toFixed(1), y1: sy.toFixed(1), x2: rx.toFixed(1), y2: (sy + 4).toFixed(1), stroke: '#ffffff', 'stroke-width': '1.3', opacity: '.78' }, baseG);
    }

    // ── 5. 내부 빛나는 고딕 창문 · 눈결정 장미창 · 꼭대기 별 · 결정 반짝임 (windowsG) ──
    const winSvg = mkLayer(), crownSvg = mkLayer();   // 창 층 · 꼭대기 별 층(별 중심 (345, 58)을 한가운데에 둔 120px 상자 — CSS transform 의 축이 상자 가운데다)
    crownSvg.setAttribute('viewBox', '285 -2 120 120');
    Object.assign(crownSvg.style, { left: '285px', top: '-2px', width: '120px', height: '120px', overflow: 'visible', willChange: 'transform, opacity' });
    bodyLayers.push(winSvg, crownSvg);
    const winG = el('g', {}, winSvg);
    addLancet(winG, 345, 212, 24, 96);
    addLancet(winG, 304, 412, 20, 74);
    addLancet(winG, 386, 412, 20, 74);
    addSnowStar(winG, 345, 456, 32, 2.4);
    addLancet(winG, 182, 348, 18, 72);
    addLancet(winG, 182, 468, 22, 86);
    addLancet(winG, 508, 360, 18, 72);
    addLancet(winG, 508, 476, 22, 86);
    addSnowStar(el('g', {}, crownSvg), 345, 58, 28, 2.5);

    // 6. 결정화 진행 수평 서리광선 (성이 위로 솟아오를 때 끝단에서 빛나는 얼음 마법 빛줄기)
    const frostBeam = el('ellipse', { cx: '345', cy: '840', rx: '290', ry: '18', fill: 'url(#icFrostMist)', opacity: '0' }, root);

    // 7. 반짝이는 얼음 다이아몬드 스파클 26개
    let spSd = 91827;
    const spRnd = () => ((spSd = (spSd * 16807) % 2147483647) / 2147483647);
    const spPts = [
      [345, 78], [345, 190], [345, 345], [345, 456], [182, 215], [508, 230], [118, 388], [572, 398],
      [264, 275], [426, 275], [94, 455], [596, 465], [248, 315], [442, 322], [290, 546], [400, 546],
      [182, 480], [508, 490], [345, 620], [220, 720], [470, 720], [140, 815], [260, 785], [310, 290], [380, 290], [345, 58]
    ];
    const glintSets = [0, 1, 2, 3, 4, 5].map(k => {
      const g = el('g', {}, root);
      g.style.willChange = 'opacity';
      return { g, ph: fr(k * .618 + .13) * 6.28, spd: 2.2 + 2.6 * fr(k * .377 + .41), v: '' };
    });
    const glints = spPts.map(([x, y], i) => {
      const sz = 4.5 + spRnd() * 5.5;
      const e = el('path', {
        d: `M0 ${-sz}L${(sz * .24).toFixed(1)} ${(-sz * .24).toFixed(1)}L${sz} 0L${(sz * .24).toFixed(1)} ${(sz * .24).toFixed(1)}L0 ${sz}L${(-sz * .24).toFixed(1)} ${(sz * .24).toFixed(1)}L${-sz} 0L${(-sz * .24).toFixed(1)} ${(-sz * .24).toFixed(1)}Z`,
        fill: '#ffffff', transform: `translate(${x} ${y})`, opacity: '0'
      }, glintSets[i % 6].g);
      return { e, x, y, ph: spRnd() * 6.28, spd: 2.2 + spRnd() * 2.6, yNorm: clamp((855 - y) / 795, 0, 1) };
    });

    // 8. 엘사 캐릭터 리그 (성문을 열고 나와 하늘에 오로라를 펼치고 눈가루를 뿌려준 뒤 다시 들어간다)
    const elsaG = el('g', { class: 'xm-elsa', opacity: '0' }, root);
    el('ellipse', { cx: '0', cy: '3', rx: '22', ry: '5', fill: '#0a2952', opacity: '.38' }, elsaG);
    const elsaCape = el('path', { fill: 'url(#icWinGlow)', stroke: '#e8fcff', 'stroke-width': '1.0', opacity: '.62' }, elsaG);
    // Layer the fitted bodice, pleated skirt and braid over the moving cape.
    const shape = (group, d, fill, stroke = 'none', width = .35) =>
      el('path', {d, fill, stroke, 'stroke-width': width, 'stroke-linecap': 'round'}, group);
    shape(elsaG,'M-7 -63C-16 -49 -8 -20 -26 2Q-4 6 13 2L31 6C10 -10 14 -49 7 -63Z','url(#icSilk)','#baffff');
    shape(elsaG,'M-6 -51Q-6 -13 -18 2L-11 3Z M5 -55Q2 -18 14 2L7 3Z','#aefaff').setAttribute('opacity','.4');
    shape(elsaG,'M-3 -91Q-2 -83 -10 -81L-8 -73H8L10 -81Q2 -83 3 -91Z','url(#icSkin)');
    shape(elsaG,'M-10 -80Q-5 -81 0 -77Q5 -81 10 -80L7 -63L0 -58L-7 -63Z','url(#icSilk)','#baffff');
    for(let i=0;i<66;i++){
      const x=13*fr(i*.618)-6.5, y=-76+fr(i*.237)*14;
      shape(elsaG, `M${x} ${y}l.6 1-.6 1-.6-1Z`, i%3?'#9ef5ff':'white');
    }
    const elsaHead = el('g', {transform:'translate(0 -97) rotate(-6)'},elsaG);
    shape(elsaHead,'M-8 6C-16 -3 -11 -15 -3 -14Q6 -17 10 -10Q15 -3 8 7Z','url(#icPearl)');
    shape(elsaHead,'M-9 -3Q-10 4 -4 8Q0 12 4 8Q10 4 9 -4Q0 -17 -9 -3Z','url(#icSkin)');
    for(const side of [-1,1]){
      const eye=el('g',{transform:'scale('+side+' 1)'},elsaHead);
      shape(eye,'M1.2 0Q3 -5 7.6 -2L7 0Q4 3 1.2 0','#946080');
      shape(eye,'M1.3 .5Q3 -2.6 6.9 -.8Q5 2.9 1.3 .5','white');
      for(const [x,y,r,fill] of [[3.95,0,1.57,'#195782'],[4,.42,1.1,'#43c7fc'],[4,-.2,.99,'#131733'],[3.55,-.66,.43,'white']])
        el('circle',{cx:x,cy:y,r,fill},eye);
      shape(eye,'M1 .6Q3 -2.6 6 -1.7L8 -2.4L7 -1.3L8 -1.5L6.7 -.5Q4 -2.3 1 .6','#231934');
      shape(eye,'M1.6 -3.8Q4 -6 7 -4.1Q4.4 -5.2 2 -3.1Z','#805356');
    }
    shape(elsaHead,'M-.9 3Q0 3.7 1 3','none','#cd8880');
    shape(elsaHead,'M-3 4.6Q-1 5 0 4.6Q1 5 3 4.3Q.3 8 -3 4.6','#b72e60');
    shape(elsaHead,'M-9 1Q-14 -9 -6 -12L-8 -14Q-4 -13 0 -15Q12 -15 10 1Q8 -7 3 -8Q-4 -5 -6 -8Z','url(#icPearl)');
    shape(elsaHead,'M-8 -5Q-5 -13 4 -13M-5 -8Q-1 -12 6 -11M3 -9Q9 -8 10 -3','none','white',.7);
    for(let i=0;i<12;i++){
      const knot=el('g',{transform:`translate(${9+2*Math.sin(i*.42)} ${5+i*2.2}) scale(${(i%2?-1:1)*(1-i*.045)} 1)`},elsaHead);
      shape(knot,'M-3 -2Q-5 2 1 4Q4 1 3 -2L0 0Z','url(#icPearl)','#c1b6a9',.22);
      if(i%4===2) shape(knot,'M0 -1L.6 .4L2 1L.5 1.4L0 3L-.6 1.4L-2 1L-.6 .4Z','white');
    }
    shape(elsaHead,'M6 30Q4 36 9 38L9 30Z','url(#icPearl)');
    const elsaArmL = el('path', { fill: 'none', stroke: 'url(#icSilk)', 'stroke-width': '4.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, elsaG);
    const elsaArmR = el('path', { fill: 'none', stroke: 'url(#icSilk)', 'stroke-width': '4.4', 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, elsaG);
    const elsaHandL = el('circle', { r: '3.2', fill: '#ffe7d8' }, elsaG);
    const elsaHandR = el('circle', { r: '3.2', fill: '#ffe7d8' }, elsaG);
    const magicGlowL = el('circle', { r: '14', fill: 'url(#icFrostMist)', opacity: '0' }, elsaG);
    const magicGlowR = el('circle', { r: '14', fill: 'url(#icFrostMist)', opacity: '0' }, elsaG);
    const magicArc = el('path', { fill: 'none', stroke: '#defcff', 'stroke-width': '1.6', 'stroke-dasharray': '1 5 2 3', 'stroke-linecap': 'round', opacity: '0' }, root);

    // 9. 성문 클릭 히트 영역 + 꼭대기 눈결정 클릭 히트 영역 & 광채 버스트
    const crownBurst = el('g', { opacity: '0', transform: 'translate(345 58)' }, root);
    el('circle', { cx: '0', cy: '0', r: '92', fill: 'url(#icFrostMist)', opacity: '.9' }, crownBurst);
    let burstRays = '';
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6, len = k % 2 === 0 ? 118 : 74;
      burstRays += `M0 0L${(Math.cos(a) * len).toFixed(1)} ${(Math.sin(a) * len).toFixed(1)}`;
    }
    el('path', { d: burstRays, stroke: '#fff2a6', 'stroke-width': '2.4', 'stroke-linecap': 'round', opacity: '.88' }, crownBurst);

    const gateHit = el('path', {
      class: 'ic-gate-hit',
      d: 'M284 748V642Q284 580 345 546Q406 580 406 642V748Z',
      fill: 'transparent',
      style: 'pointer-events:none;cursor:pointer'
    }, root);
    const crownHit = el('circle', {
      class: 'ic-crown-hit',
      cx: '345', cy: '58', r: '48',
      fill: 'transparent',
      style: 'pointer-events:none;cursor:pointer'
    }, root);

    let elsaStart = -1, elsaSfxPlayed = false;
    let superStart = -1;
    let lastNow = 0, castleHidden = false;
    const ELSA_DUR = 13.6;
    const SUPER_DUR = 11.2;
    const triggerElsa = () => {
      if (elsaStart >= 0 && lastNow - elsaStart < ELSA_DUR - 1.2) return;
      elsaStart = lastNow;
      elsaSfxPlayed = false;
    };
    const triggerSuperAurora = () => {
      superStart = lastNow;
      if (onAuroraSfx) onAuroraSfx(1.2);
    };
    gateHit.addEventListener('pointerdown', e => { e.stopPropagation(); });
    gateHit.addEventListener('click', e => { e.stopPropagation(); triggerElsa(); });
    crownHit.addEventListener('pointerdown', e => { e.stopPropagation(); });
    crownHit.addEventListener('click', e => { e.stopPropagation(); triggerSuperAurora(); });

    // 층을 아래에서 위로 드러낸다 — yBottom 에서 yTop 까지. 다 드러나면 자르기를 걷는다.
    const clipState = new WeakMap();
    function setClip(layer, u, yBottom, yTop) {
      const v = u >= 1 ? 'none' : `inset(${(yBottom - (yBottom - yTop) * u).toFixed(1)}px 0 0 0)`;
      if (clipState.get(layer) === v) return;
      clipState.set(layer, v);
      layer.style.clipPath = v;
    }
    let bodyOp = '', winOp = '';

    function render(ct, master, now) {
      lastNow = now || (performance.now() / 1000);
      // ct = 1.8초(크리스마스 트리 장식이 피어나기 시작할 때)부터 약 18초에 걸쳐 천천히 웅장하게 결정화!
      const pBase = sm((ct - 1.8) / 5.2);
      const pWings = sm((ct - 4.2) / 8.2);
      const pCenter = sm((ct - 7.5) / 9.2);
      const pWin = sm((ct - 13.0) / 6.0);
      const pAur = sm((ct - 1.8) / 6.5);
      const any = Math.max(pBase, pWings, pCenter, pAur) * master;

      if (any <= .004) {
        if (!castleHidden) {   // 숨김 상태에서는 같은 속성을 매 프레임 다시 쓰지 않는다
          root.setAttribute('opacity', '0');
          bodyLayers.forEach(s => { s.style.display = 'none'; });
          gateHit.style.pointerEvents = 'none';
          crownHit.style.pointerEvents = 'none';
          crownBurst.setAttribute('opacity', '0');
          elsaG.setAttribute('opacity', '0');
          magicArc.setAttribute('opacity', '0');
          castleHidden = true;
        }
        elsaStart = -1;
        superStart = -1;
        return { auroraShow: 0, superShow: 0, elsaActive: false };
      }
      if (castleHidden) bodyLayers.forEach(s => { s.style.display = ''; });
      castleHidden = false;
      put(root, 'opacity', master.toFixed(3));
      const op = master >= .999 ? '' : master.toFixed(3);
      if (op !== bodyOp) { bodyOp = op; wingsSvg.style.opacity = centerSvg.style.opacity = baseSvg.style.opacity = op; }
      const gatePE = (pBase > .68 && master > .4) ? 'auto' : 'none', crownPE = (pWin > .25 && master > .4) ? 'auto' : 'none';
      if (gateHit.style.pointerEvents !== gatePE) gateHit.style.pointerEvents = gatePE;
      if (crownHit.style.pointerEvents !== crownPE) crownHit.style.pointerEvents = crownPE;

      const aurPulse = .72 + .22 * Math.sin(ct * .65);
      haloSvg.style.opacity = (pAur * aurPulse * master).toFixed(3);

      setClip(baseSvg, pBase, 865, 530);
      setClip(wingsSvg, pWings, 865, 185);
      setClip(centerSvg, pCenter, 865, 45);

      const buildProg = clamp((ct - 1.8) / 15.2, 0, 1);
      if (buildProg > .01 && buildProg < .99) {
        const beamY = lerp(845, 78, sm(buildProg));
        const beamOp = Math.sin(Math.PI * buildProg) * .82;
        frostBeam.setAttribute('cy', beamY.toFixed(1));
        frostBeam.setAttribute('rx', lerp(310, 95, buildProg).toFixed(1));
        frostBeam.setAttribute('opacity', beamOp.toFixed(3));
      } else {
        put(frostBeam, 'opacity', '0');
      }

      const winBreath = .84 + .16 * Math.sin(ct * 1.4);
      const wo = (pWin * winBreath * master).toFixed(3);
      if (wo !== winOp) { winOp = wo; winSvg.style.opacity = crownSvg.style.opacity = wo; }

      // 꼭대기 눈결정 클릭 시 초특급 오로라 + 금가루·은가루 버스트!
      let superShow = 0;
      if (superStart >= 0) {
        const st = lastNow - superStart;
        if (st >= SUPER_DUR) {
          superStart = -1;
          put(crownBurst, 'opacity', '0');
        } else {
          superShow = st < 1.5 ? sm(st / 1.5) : st < 8.4 ? 1 : 1 - sm((st - 8.4) / 2.8);
          const sc = 1 + .45 * Math.sin(Math.min(1, st / 1.6) * Math.PI) + .12 * Math.sin(st * 5);
          crownBurst.setAttribute('opacity', (superShow * .92 * master).toFixed(3));
          crownBurst.setAttribute('transform', `translate(345 58) rotate(${(st * 28).toFixed(1)}) scale(${sc.toFixed(2)})`);
        }
      } else {
        put(crownBurst, 'opacity', '0');
      }
      crownSvg.style.transform = `rotate(${(ct * 8 + (superStart >= 0 ? (lastNow - superStart) * 55 : 0)).toFixed(1)}deg) scale(${(1 + superShow * .35).toFixed(2)})`;

      // 반짝임 — 성이 올라온 높이까지만 켜지고(반짝임마다의 opacity, 결정화가 끝나면 더 바뀌지 않는다) 깜박임은 묶음의 opacity 로 한다
      for (let i = 0; i < glints.length; i++) {
        const g = glints[i];
        const unlocked = sm((buildProg - g.yNorm * .88) / .16);
        put(g.e, 'opacity', unlocked <= .02 ? '0' : unlocked.toFixed(2));
      }
      for (let i = 0; i < glintSets.length; i++) {
        const s = glintSets[i];
        const v = (.18 + .82 * Math.pow(.5 + .5 * Math.sin(ct * s.spd + s.ph), 2.4)).toFixed(2);
        if (s.v !== v) { s.v = v; s.g.style.opacity = v; }
      }

      // ── 엘사 인터랙션 상태 (성문 클릭 시 문 열림 → 등장 → 오로라 시전 + 샤르르르~ 효과음 → 눈가루 비 → 퇴장 → 문 닫힘) ──
      let doorOpen = 0, elsaOp = 0, auroraShow = 0, castPower = 0;
      if (elsaStart >= 0) {
        const et = lastNow - elsaStart;
        if (et >= ELSA_DUR) {
          elsaStart = -1;
          elsaSfxPlayed = false;
        } else {
          if (!elsaSfxPlayed && et >= 2.55) {
            elsaSfxPlayed = true;
            if (onAuroraSfx) onAuroraSfx(1.0);
          }
          doorOpen = et < 1.3 ? sm(et / 1.3) : et < 11.4 ? 1 : 1 - sm((et - 11.4) / 1.4);

          let walkU = 0;
          if (et >= .9 && et < 2.8) { walkU = sm((et - .9) / 1.9); elsaOp = sm((et - .9) / .65); }
          else if (et >= 2.8 && et < 9.6) { walkU = 1; elsaOp = 1; }
          else if (et >= 9.6 && et < 11.7) { walkU = 1 - sm((et - 9.6) / 2.1); elsaOp = 1 - sm((et - 10.9) / .8); }

          const ex = 345 - walkU * 14, ey = lerp(742, 786, walkU), eScale = lerp(.74, 1.53, walkU);
          const sway = Math.sin(et * 3.2) * (walkU < 1 ? 2.5 : .8);
          elsaG.setAttribute('opacity', (elsaOp * master).toFixed(3));
          elsaG.setAttribute('transform', `translate(${ex.toFixed(1)} ${(ey - Math.abs(Math.sin(et * 6)) * (walkU > .05 && walkU < .95 ? 3.5 : 0)).toFixed(1)}) scale(${eScale.toFixed(3)}) rotate(${(sway * .4).toFixed(1)})`);

          const flap = Math.sin(et * 3.8) * 7 + (et > 2.6 && et < 6.5 ? 12 : 0);
          elsaCape.setAttribute('d', `M-10 -80C${(-28 - flap).toFixed(1)} -54 ${(-40 - flap * 1.3).toFixed(1)} -18 ${(-34 - flap).toFixed(1)} 10Q0 16 ${(34 + flap).toFixed(1)} 10C${(40 + flap * 1.3).toFixed(1)} -18 ${(28 + flap).toFixed(1)} -54 10 -80Z`);

          const raise = et < 2.6 ? 0 : et < 4.4 ? sm((et - 2.6) / 1.8) : et < 7.2 ? 1 : 1 - sm((et - 7.2) / 2.0);
          castPower = et < 2.8 ? 0 : et < 4.4 ? sm((et - 2.8) / 1.6) : et < 6.8 ? 1 : 1 - sm((et - 6.8) / 2.0);
          const wave = Math.sin(et * 4.5) * 4 * raise;
          const lx1 = -10, ly1 = -78, lx2 = lerp(-20, -28, raise), ly2 = lerp(-56, -98, raise), lx3 = lerp(-17, -36 + wave, raise), ly3 = lerp(-38, -128 - wave * .5, raise);
          const rx1 = 10, ry1 = -78, rx2 = lerp(20, 30, raise), ry2 = lerp(-56, -102, raise), rx3 = lerp(17, 42 - wave, raise), ry3 = lerp(-38, -134 + wave * .5, raise);
          elsaArmL.setAttribute('d', `M${lx1} ${ly1}Q${lx2.toFixed(1)} ${ly2.toFixed(1)} ${lx3.toFixed(1)} ${ly3.toFixed(1)}`);
          elsaArmR.setAttribute('d', `M${rx1} ${ry1}Q${rx2.toFixed(1)} ${ry2.toFixed(1)} ${rx3.toFixed(1)} ${ry3.toFixed(1)}`);
          elsaHandL.setAttribute('cx', lx3.toFixed(1)); elsaHandL.setAttribute('cy', ly3.toFixed(1));
          elsaHandR.setAttribute('cx', rx3.toFixed(1)); elsaHandR.setAttribute('cy', ry3.toFixed(1));
          magicGlowL.setAttribute('cx', lx3.toFixed(1)); magicGlowL.setAttribute('cy', ly3.toFixed(1));
          magicGlowR.setAttribute('cx', rx3.toFixed(1)); magicGlowR.setAttribute('cy', ry3.toFixed(1));
          magicGlowL.setAttribute('opacity', (castPower * (.7 + .3 * Math.sin(et * 10))).toFixed(2));
          magicGlowR.setAttribute('opacity', (castPower * (.7 + .3 * Math.cos(et * 10))).toFixed(2));

          if (castPower > .05) {
            const hx = ex + rx3 * eScale, hy = ey + ry3 * eScale;
            const arcEnd = sm((et - 3.0) / 1.8);
            const tx = lerp(hx, 920, arcEnd), ty = lerp(hy, 130, arcEnd);
            magicArc.setAttribute('d', `M${hx.toFixed(1)} ${hy.toFixed(1)}Q${(hx + 28).toFixed(1)} ${(hy - 250).toFixed(1)} ${tx.toFixed(1)} ${ty.toFixed(1)}`);
            magicArc.setAttribute('opacity', (castPower * .62 * master).toFixed(3));
          } else {
            magicArc.setAttribute('opacity', '0');
          }

          auroraShow = et < 3.2 ? 0 : et < 5.4 ? sm((et - 3.2) / 2.2) : et < 10.6 ? 1 : 1 - sm((et - 10.6) / 2.9);
        }
      } else {
        put(elsaG, 'opacity', '0');
        put(magicArc, 'opacity', '0');
      }

      // 성문은 기단 층에 있다 — 문이 움직일 때만 그 층을 다시 그린다
      const ds = (1 - doorOpen * .86).toFixed(3);
      put(doorL, 'transform', `translate(296 0) scale(${ds} 1) translate(-296 0)`);
      put(doorR, 'transform', `translate(394 0) scale(${ds} 1) translate(-394 0)`);
      put(hallGlow, 'opacity', (.52 + .46 * doorOpen).toFixed(2));

      return { ambient: pAur * master, auroraShow: auroraShow * master, superShow: superShow * master, elsaActive: elsaStart >= 0, superActive: superStart >= 0 };
    }

    const crownReady = () => !castleHidden && crownHit.style.pointerEvents === 'auto';   // 꼭대기 눈결정이 드러나 클릭할 수 있는 때
    return { root, render, triggerElsa, triggerSuperAurora, crownReady, layers: bodyLayers };
  }

  /* ── 소나무 · 잣나무 크리스마스 트리 정교한 장식 리그 (가랜드 · 3D 오너먼트 · 반짝이는 요정 전구 · 황금 별 탑퍼) ── */
  function buildTreeDecorations(trees, groveSvg, NS) {
    // 공용 그라데이션을 groveSvg 의 defs 에 추가 (3D 유리볼 · 황금 별 · 따뜻한 빛무리)
    let defs = groveSvg.querySelector('defs');
    if (!defs) {
      defs = svgEl(NS, 'defs', {}, null);
      groveSvg.insertBefore(defs, groveSvg.firstChild);
    }
    const defsMarkup = `
      <radialGradient id="xmTreeGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffe799" stop-opacity=".58"/><stop offset="55%" stop-color="#ffbf4d" stop-opacity=".20"/><stop offset="100%" stop-color="#ffbf4d" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="xmOrbRed" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#ff9ea4"/><stop offset="38%" stop-color="#e31e2c"/><stop offset="100%" stop-color="#75060e"/>
      </radialGradient>
      <radialGradient id="xmOrbGold" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#fff8cc"/><stop offset="42%" stop-color="#f7c131"/><stop offset="100%" stop-color="#8f5a08"/>
      </radialGradient>
      <radialGradient id="xmOrbBlue" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#b5ecff"/><stop offset="42%" stop-color="#228be6"/><stop offset="100%" stop-color="#0b3b75"/>
      </radialGradient>
      <radialGradient id="xmOrbSilver" cx="34%" cy="28%" r="68%">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="48%" stop-color="#d5e5f5"/><stop offset="100%" stop-color="#7c96b2"/>
      </radialGradient>
      <radialGradient id="xmStarHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff9c4" stop-opacity=".95"/><stop offset="42%" stop-color="#ffd54f" stop-opacity=".46"/><stop offset="100%" stop-color="#ffd54f" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="xmBulbWarm" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fffde0" stop-opacity="1"/><stop offset="45%" stop-color="#ffd966" stop-opacity=".55"/><stop offset="100%" stop-color="#ffbe33" stop-opacity="0"/>
      </radialGradient>`;
    const tmp = document.createElementNS(NS, 'svg');
    tmp.innerHTML = `<defs>${defsMarkup}</defs>`;
    while (tmp.firstChild.firstChild) defs.appendChild(tmp.firstChild.firstChild);

    const orbFills = ['url(#xmOrbRed)', 'url(#xmOrbGold)', 'url(#xmOrbBlue)', 'url(#xmOrbSilver)'];
    const bulbCols = ['#fff4a8', '#ff6b78', '#7ce8ff', '#ffe066', '#98ffad', '#ffb36b'];
    const starPath = (cx, cy, R, r) => {
      let d = '';
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + i * Math.PI / 5, rad = i % 2 === 0 ? R : r;
        d += (i === 0 ? 'M' : 'L') + (cx + Math.cos(a) * rad).toFixed(1) + ' ' + (cy + Math.sin(a) * rad).toFixed(1);
      }
      return d + 'Z';
    };

    const rigs = trees.map((p, idx) => {
      let sd = 31337 + idx * 4999;
      const rnd = () => ((sd = (sd * 16807) % 2147483647) / 2147483647);
      const root = svgEl(NS, 'g', { class: 'xm-tree-deco', opacity: '0' }, p.treeG);
      const auraG = svgEl(NS, 'g', { opacity: '0' }, root);
      const garlandG = svgEl(NS, 'g', { opacity: '0' }, root);
      const orbG = svgEl(NS, 'g', { opacity: '0' }, root);
      const lightsG = svgEl(NS, 'g', { opacity: '0' }, root);
      const topperG = svgEl(NS, 'g', { opacity: '0' }, root);
      // 렉 방지(2026-12-13): 전구(트리 열두 그루에 8백여 개)마다 매 프레임 opacity 를 바꾸면 트리 전체를 다시 그린다.
      //   전구를 나무마다 네 묶음으로 나눠 묶음에 합성 층을 주고, 반짝임은 묶음의 opacity 로만 한다(다시 그리지 않는다).
      //   묶음마다 위상 · 빠르기가 달라(열두 그루 × 넷) 전구가 제각기 깜박이는 것처럼 보인다.
      //   합성 층은 나무가 다 자란 뒤에만 준다(덱 CSS 의 svg.xm-grown .xm-lightset) — 자라는 동안에는 배율이 매 프레임 바뀌어 층마다 다시 그리게 된다.
      const lightSets = [0, 1, 2, 3].map(k => {
        const g = svgEl(NS, 'g', { class: 'xm-lightset' }, lightsG);
        return { g, ph: fr((idx * 4 + k) * .618) * 6.28, spd: 2.0 + 2.4 * fr((idx * 4 + k) * .377 + .2), v: '' };
      });
      let lightN = 0;
      const H = p.H;

      // 1. 트리 내부 따뜻한 황금빛 아우라
      svgEl(NS, 'ellipse', {
        cx: (p.kind === 'pine' ? (p.lean || 0) * H * .45 : 0).toFixed(1),
        cy: (-H * .54).toFixed(1),
        rx: (H * .44).toFixed(1),
        ry: (H * .48).toFixed(1),
        fill: 'url(#xmTreeGlow)'
      }, auraG);

      const addOrb = (x, y, r, fillIdx) => {
        const og = svgEl(NS, 'g', {}, orbG);
        // 금색 고리 캡
        svgEl(NS, 'rect', { x: (x - r * .28).toFixed(1), y: (y - r * 1.18).toFixed(1), width: (r * .56).toFixed(1), height: (r * .36).toFixed(1), rx: '.6', fill: '#f3c548' }, og);
        // 3D 유리볼 본체
        svgEl(NS, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: orbFills[fillIdx % orbFills.length], stroke: 'rgba(20,10,5,.28)', 'stroke-width': '.55' }, og);
        // 반짝이는 하이라이트
        svgEl(NS, 'ellipse', { cx: (x - r * .3).toFixed(1), cy: (y - r * .32).toFixed(1), rx: (r * .26).toFixed(1), ry: (r * .16).toFixed(1), fill: '#ffffff', opacity: '.82' }, og);
      };

      const addLight = (x, y, r, colIdx) => {
        const col = bulbCols[colIdx % bulbCols.length];
        const setG = lightSets[lightN++ % 4].g;
        svgEl(NS, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: (r * 3.1).toFixed(1), fill: col, opacity: '.7' }, setG);
        svgEl(NS, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: '#ffffff', stroke: col, 'stroke-width': '.7' }, setG);
        rnd(); rnd();   // 종전에 전구마다 뽑던 위상 · 빠르기 자리 — 뒤따르는 장식의 무작위 배치가 달라지지 않게 그대로 넘긴다
      };

      const addBow = (x, y, s) => {
        const bg = svgEl(NS, 'g', { transform: `translate(${x.toFixed(1)} ${y.toFixed(1)})` }, orbG);
        svgEl(NS, 'path', { d: `M0 0C${-s} ${-s * .7} ${-s * 1.1} ${s * .45} 0 0C${s} ${-s * .7} ${s * 1.1} ${s * .45} 0 0Z`, fill: '#e02432', stroke: '#8c0d16', 'stroke-width': '.5' }, bg);
        svgEl(NS, 'circle', { r: (s * .22).toFixed(1), fill: '#ffd966' }, bg);
      };

      if (p.kind === 'fir') {
        // 잣나무: 6층 원뿔에 황금 비즈 가랜드 + 3D 오너먼트 + 빨간 리본 + 촘촘한 요정 전구 + 꼭대기 베들레헴 황금 별!
        const anchors = p.snowAnchors || [];
        anchors.forEach((a, ti) => {
          const yb = a.yb, ww = a.ww, th = a.th;
          const yMid = yb - th * .30;
          // 황금 가랜드 리본 곡선
          const gd = `M${(-ww * .82).toFixed(1)} ${(yMid - th * .10).toFixed(1)}Q${(-ww * .25).toFixed(1)} ${(yMid + th * .24).toFixed(1)} ${(ww * .15).toFixed(1)} ${(yMid + th * .06).toFixed(1)}T${(ww * .82).toFixed(1)} ${(yMid - th * .12).toFixed(1)}`;
          svgEl(NS, 'path', { d: gd, fill: 'none', stroke: '#ffd966', 'stroke-width': Math.max(1.2, H * .014).toFixed(1), 'stroke-linecap': 'round', opacity: '.9' }, garlandG);
          svgEl(NS, 'path', { d: gd, fill: 'none', stroke: '#fff7d6', 'stroke-width': Math.max(.8, H * .009).toFixed(1), 'stroke-dasharray': '1.6 3.6', 'stroke-linecap': 'round' }, garlandG);

          // 층별 유리볼 오너먼트
          const count = ti < 2 ? 4 : ti < 4 ? 3 : 2;
          for (let j = 0; j < count; j++) {
            const f = count === 1 ? 0 : (j / (count - 1) * 2 - 1) * .72;
            const ox = f * ww + (rnd() - .5) * ww * .12;
            const oy = yb - th * (.16 + rnd() * .26);
            const r = Math.max(2.3, H * (.028 - ti * .0016));
            addOrb(ox, oy, r, idx + ti + j);
          }
          if (ti % 2 === 1 && !p.back) addBow((ti % 4 === 1 ? -1 : 1) * ww * .42, yb - th * .18, Math.max(3.6, H * .042));

          // 층별 반짝이는 요정 전구
          const lCount = ti < 3 ? 5 : 3;
          for (let j = 0; j < lCount; j++) {
            const f = lCount === 1 ? 0 : (j / (lCount - 1) * 2 - 1) * .78;
            const lx = f * ww + (rnd() - .5) * ww * .1;
            const ly = yb - th * (.22 + (j % 2) * .22 + rnd() * .1);
            addLight(lx, ly, Math.max(1.35, H * .014), idx * 3 + ti + j);
          }
        });

        // 잣나무 꼭대기 베들레헴 황금 별 탑퍼
        const topY = -H * 1.00;
        const starR = Math.max(8.5, H * (p.back ? .085 : .115));
        svgEl(NS, 'circle', { cx: '0', cy: topY.toFixed(1), r: (starR * 2.5).toFixed(1), fill: 'url(#xmStarHalo)' }, topperG);
        // 십자 빛살
        svgEl(NS, 'path', {
          d: `M0 ${(topY - starR * 1.75).toFixed(1)}L0 ${(topY + starR * 1.75).toFixed(1)}M${(-starR * 1.65).toFixed(1)} ${topY.toFixed(1)}L${(starR * 1.65).toFixed(1)} ${topY.toFixed(1)}`,
          stroke: '#fff7c2', 'stroke-width': '1.4', 'stroke-linecap': 'round', opacity: '.82'
        }, topperG);
        svgEl(NS, 'path', { d: starPath(0, topY, starR, starR * .44), fill: 'url(#xmOrbGold)', stroke: '#fff6cc', 'stroke-width': '1.0', 'stroke-linejoin': 'round' }, topperG);
        svgEl(NS, 'circle', { cx: '0', cy: topY.toFixed(1), r: (starR * .24).toFixed(1), fill: '#ffffff', opacity: '.92' }, topperG);
      } else {
        // 소나무: 우아한 가지 사이 황금 조명 가랜드 + 솔잎 구름 아래 매달린 3D 오너먼트 + 솔잎 속 별빛 전구 + 우듬지 황금 별!
        const anchors = p.snowAnchors || [];
        // 인접 솔잎 덩어리 사이를 잇는 황금 가랜드
        for (let i = 0; i < anchors.length - 1; i++) {
          const a = anchors[i], b = anchors[i + 1];
          const mx = (a.x + b.x) * .5, my = Math.max(a.y, b.y) + H * .06;
          const gd = `M${a.x.toFixed(1)} ${(a.y + a.rx * .16).toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b.x.toFixed(1)} ${(b.y + b.rx * .16).toFixed(1)}`;
          svgEl(NS, 'path', { d: gd, fill: 'none', stroke: '#ffd966', 'stroke-width': Math.max(1.1, H * .012).toFixed(1), 'stroke-linecap': 'round', opacity: '.86' }, garlandG);
          svgEl(NS, 'path', { d: gd, fill: 'none', stroke: '#fff7d6', 'stroke-width': '.8', 'stroke-dasharray': '1.5 3.4', 'stroke-linecap': 'round' }, garlandG);
        }
        let topAnchor = anchors[0];
        anchors.forEach((a, ai) => {
          if (topAnchor && a.y < topAnchor.y) topAnchor = a;
          const rx = a.rx;
          // 솔잎 덩어리 아래 매달린 오너먼트 2~3개
          const oCount = rx > H * .2 ? 3 : 2;
          for (let j = 0; j < oCount; j++) {
            const f = oCount === 1 ? 0 : (j / (oCount - 1) * 2 - 1) * .58;
            const ox = a.x + f * rx, oy = a.y + rx * (.28 + (j % 2) * .12);
            const r = Math.max(2.3, H * .024);
            svgEl(NS, 'line', { x1: ox.toFixed(1), y1: (oy - r * 1.9).toFixed(1), x2: ox.toFixed(1), y2: (oy - r).toFixed(1), stroke: '#ffe07a', 'stroke-width': '.7' }, orbG);
            addOrb(ox, oy, r, idx + ai + j);
          }
          // 솔잎 덩어리 곳곳에 박힌 반짝이는 요정 전구 4개
          for (let j = 0; j < 4; j++) {
            const f = (j / 3 * 2 - 1) * .68;
            const lx = a.x + f * rx + (rnd() - .5) * rx * .14;
            const ly = a.y + rx * (.04 + (j % 2) * .16);
            addLight(lx, ly, Math.max(1.3, H * .013), idx * 2 + ai + j);
          }
        });
        // 앞줄 큰 소나무 우듬지에도 빛나는 황금 별 탑퍼!
        if (topAnchor && (!p.back || H >= 145)) {
          const tx = topAnchor.x, ty = topAnchor.y - topAnchor.rx * .42;
          const starR = Math.max(7.5, H * (p.back ? .068 : .092));
          svgEl(NS, 'circle', { cx: tx.toFixed(1), cy: ty.toFixed(1), r: (starR * 2.4).toFixed(1), fill: 'url(#xmStarHalo)' }, topperG);
          svgEl(NS, 'path', {
            d: `M${tx.toFixed(1)} ${(ty - starR * 1.65).toFixed(1)}L${tx.toFixed(1)} ${(ty + starR * 1.65).toFixed(1)}M${(tx - starR * 1.55).toFixed(1)} ${ty.toFixed(1)}L${(tx + starR * 1.55).toFixed(1)} ${ty.toFixed(1)}`,
            stroke: '#fff7c2', 'stroke-width': '1.2', 'stroke-linecap': 'round', opacity: '.8'
          }, topperG);
          svgEl(NS, 'path', { d: starPath(tx, ty, starR, starR * .44), fill: 'url(#xmOrbGold)', stroke: '#fff6cc', 'stroke-width': '.9', 'stroke-linejoin': 'round' }, topperG);
        }
      }

      return { root, auraG, garlandG, orbG, lightsG, topperG, lightSets, back: p.back };
    });

    let hidden = false;   // 숨김 상태에서는 같은 속성을 매 프레임 다시 쓰지 않는다
    function render(grow, twinkleTime) {
      if (grow <= .005) {
        if (!hidden) { for (let i = 0; i < rigs.length; i++) rigs[i].root.setAttribute('opacity', '0'); hidden = true; }
        return;
      }
      hidden = false;
      const opAura = sm(grow / .45);
      const opGar = sm((grow - .10) / .45);
      const opOrb = sm((grow - .22) / .45);
      const opLgt = sm((grow - .34) / .45);
      const opTop = sm((grow - .52) / .42);
      for (let i = 0; i < rigs.length; i++) {
        const r = rigs[i];
        put(r.root, 'opacity', '1');
        put(r.auraG, 'opacity', (opAura * (r.back ? .62 : .95)).toFixed(3));
        put(r.garlandG, 'opacity', opGar.toFixed(3));
        put(r.orbG, 'opacity', opOrb.toFixed(3));
        put(r.lightsG, 'opacity', opLgt.toFixed(3));
        put(r.topperG, 'opacity', opTop.toFixed(3));
        if (opLgt > .02) {
          for (let j = 0; j < r.lightSets.length; j++) {
            const l = r.lightSets[j];
            const v = (.6 + .4 * Math.pow(.5 + .5 * Math.sin(twinkleTime * l.spd + l.ph), 1.6)).toFixed(2);
            if (l.v !== v) { l.v = v; l.g.style.opacity = v; }
          }
        }
      }
    }

    return { render };
  }

  /* ── 메인 크리스마스 피날레 컨트롤러 ────────────────────────────────────────────────── */
  // 썰매가 가장 가까운 구간에 캐럴 재생 시각으로 인사와 종소리를 맞춘다.
  function createGreeting(svg, NS, onStart) {
    svg.style.pointerEvents = 'none';
    svg.style.display = 'none';
    const add = (tag, attrs, parent = svg) => svgEl(NS, tag, attrs, parent);
    const defs = add('defs', {});
    // 영문 인사 'Merry Christmas' — 필기체 금박 글자 · 왼쪽에서 오른쪽으로 번지는 등장 · 빛줄기 광택 · 장식선과 부제
    const gold = add('linearGradient', { id:'santaGold', x1:0, y1:-150, x2:0, y2:40, gradientUnits:'userSpaceOnUse' }, defs);
    [['0','#fffbe6'],['.32','#ffe9a3'],['.58','#f7c24a'],['.8','#c98a1f'],['1','#ffe7a0']].forEach(([o,c]) =>
      add('stop', { offset:o, 'stop-color':c }, gold));
    const sheen = add('linearGradient', { id:'santaSheen', x1:-900, y1:0, x2:-700, y2:-60, gradientUnits:'userSpaceOnUse' }, defs);
    [['0','#fff',0],['.5','#fff',.95],['1','#fff',0]].forEach(([o,c,a]) =>
      add('stop', { offset:o, 'stop-color':c, 'stop-opacity':a }, sheen));
    const reveal = add('linearGradient', { id:'santaReveal', x1:-800, y1:0, x2:-640, y2:0, gradientUnits:'userSpaceOnUse' }, defs);
    add('stop', { offset:0, 'stop-color':'#fff' }, reveal);
    add('stop', { offset:1, 'stop-color':'#000' }, reveal);
    const mask = add('mask', { id:'santaRevealMask', maskUnits:'userSpaceOnUse', x:-760, y:-320, width:1520, height:520 }, defs);
    add('rect', { x:-760, y:-320, width:1520, height:520, fill:'url(#santaReveal)' }, mask);
    const glowF = add('filter', { id:'santaGlow', x:'-20%', y:'-60%', width:'140%', height:'220%' }, defs);
    add('feGaussianBlur', { stdDeviation:16 }, glowF);
    const mist = add('radialGradient', { id:'santaMist' }, defs);
    [['0','#ffffff',.9],['.35','#dffaff',.45],['1','#9fe8ff',0]].forEach(([o,c,a]) =>
      add('stop', { offset:o, 'stop-color':c, 'stop-opacity':a }, mist));

    const title = add('g', {});
    // 꼭대기 눈결정 클릭 때와 같은 회전 광채 버스트(크기만 글자 폭에 맞춰 키움)
    const burst = add('g', { opacity:0 }, title);
    add('ellipse', { cx:0, cy:0, rx:430, ry:190, fill:'url(#santaMist)', opacity:.8 }, burst);
    let rays = '';
    for (let k = 0; k < 24; k++) {
      const a = k*Math.PI/12, len = k%2 ? 150 : k%4 ? 230 : 300;
      rays += `M${(Math.cos(a)*36).toFixed(1)} ${(Math.sin(a)*36).toFixed(1)}L${(Math.cos(a)*len).toFixed(1)} ${(Math.sin(a)*len).toFixed(1)}`;
    }
    add('path', { d:rays, stroke:'#fff2a6', 'stroke-width':2.2, 'stroke-linecap':'round', opacity:.8 }, burst);

    const FONT = "Gabriola, 'Palatino Linotype', 'Book Antiqua', Georgia, serif";
    const word = add('g', { mask:'url(#santaRevealMask)', 'text-anchor':'middle', 'font-family':FONT,
      'font-size':230, 'stroke-linejoin':'round' }, title);
    const line = (attrs) => {
      const t = add('text', { x:0, y:0, textLength:1060, lengthAdjust:'spacingAndGlyphs', ...attrs }, word);
      t.textContent = 'Merry Christmas';
      return t;
    };
    line({ fill:'#ffd36a', opacity:.55, filter:'url(#santaGlow)' });
    line({ y:7, fill:'#1c0611', stroke:'#1c0611', 'stroke-width':12, opacity:.55 });
    line({ fill:'none', stroke:'#6e1426', 'stroke-width':10 });
    line({ fill:'url(#santaGold)', stroke:'#fff3c4', 'stroke-width':1.4 });
    const sheenText = line({ fill:'url(#santaSheen)', opacity:0 });

    // 장식선 — 가는 금줄 · 가운데 육각 눈결정 · 양 끝 마름모, 그 아래 부제
    const orn = add('g', { opacity:0, transform:'translate(0 62)' }, title);
    const rule = add('g', {}, orn);
    for (const s of [-1, 1]) {
      add('path', { d:`M${s*34} 0L${s*330} 0`, stroke:'#ffe6a0', 'stroke-width':1.6, 'stroke-linecap':'round' }, rule);
      add('path', { d:`M${s*340} -6L${s*346} 0L${s*340} 6L${s*334} 0Z`, fill:'#ffe6a0' }, rule);
    }
    let flake = '';
    for (let k = 0; k < 6; k++) {
      const a = k*Math.PI/3, c = Math.cos(a), s = Math.sin(a);
      flake += `M0 0L${(c*18).toFixed(1)} ${(s*18).toFixed(1)}`;
      const bx = c*11, by = s*11;
      for (const d of [-1, 1]) {
        const b = a + d*Math.PI/4;
        flake += `M${bx.toFixed(1)} ${by.toFixed(1)}L${(bx+Math.cos(b)*6).toFixed(1)} ${(by+Math.sin(b)*6).toFixed(1)}`;
      }
    }
    add('path', { d:flake, stroke:'#ffffff', 'stroke-width':1.8, 'stroke-linecap':'round' }, orn);
    const sub = add('text', { y:52, 'text-anchor':'middle', 'font-family':"Georgia, 'Times New Roman', serif",
      'font-size':27, 'letter-spacing':12, fill:'#f3f8ff', stroke:'#0c1a33', 'stroke-width':3,
      'paint-order':'stroke fill' }, orn);
    sub.textContent = "SEASON’S GREETINGS";
    const stars = Array.from({length:34}, (_,i) => {
      const a = i*2*Math.PI/34;
      const star = add('path', { d:'M0 -1Q.08 -.09 .72 0Q.08 .09 0 1Q-.08 .09 -.72 0Q-.08 -.09 0 -1',
        fill:i%3 ? '#fffbd6' : '#ffc438' });
      return { star, x:662*Math.cos(a), y:145*Math.sin(a)+82*Math.cos(a)**2 };
    });

    // 인사가 뜨는 순간의 소리 · 효과 — 종전 금속성 차임(Web Audio)을 걷고(2026-12-13 사용자 지시),
    // 얼음성 꼭대기 눈결정 클릭과 같은 효과음 · 초특급 오로라를 부르는 onStart 로 바꿨다
    let played = false;
    const greet = t => {
      if (t < 6.55 || t >= 9.65) {
        played = false;
        if (svg.style.display !== 'none') svg.style.display = 'none';
        return;
      }
      if (!played && t < 8.5) { played = true; onStart?.(); }
      svg.style.display = '';
      const age = t-6.55, fade = sm((t-9.03)/.62), live = 1-fade;
      const grow = sm(age/1.05);
      title.setAttribute('transform',`translate(800 ${210-46*fade}) scale(${.93+.07*grow+.012*Math.sin(age*2.4)})`);
      title.setAttribute('opacity',live);
      // 글자는 왼쪽에서 오른쪽으로 부드러운 경계를 두고 번지며 드러난다
      const edge = lerp(-640, 800, grow);
      reveal.setAttribute('x1', edge-170); reveal.setAttribute('x2', edge);
      // 다 드러난 뒤 빛줄기가 글자 위를 비스듬히 두 번 훑는다
      const sw = (age-.85)/1.05;
      if (sw > 0 && sw < 2) {
        const c = lerp(-720, 720, sw%1);
        sheen.setAttribute('x1', c-200); sheen.setAttribute('x2', c+60);
        sheenText.setAttribute('opacity', (.9*Math.sin(Math.PI*(sw%1))).toFixed(3));
      } else sheenText.setAttribute('opacity', 0);
      const bs = 1+.3*Math.sin(Math.min(1, age/1.6)*Math.PI)+.06*Math.sin(age*5);
      burst.setAttribute('opacity', (.7*sm(age/.5)).toFixed(3));
      burst.setAttribute('transform', `translate(0 -55) rotate(${(age*24).toFixed(1)}) scale(${bs.toFixed(3)} ${(bs*.62).toFixed(3)})`);
      const ou = sm((age-.55)/.7);
      orn.setAttribute('opacity', ou.toFixed(3));
      rule.setAttribute('transform', `scale(${(.2+.8*ou).toFixed(3)} 1)`);
      sub.setAttribute('letter-spacing', (12+16*(1-ou)).toFixed(1));
      stars.forEach(({star,x,y},i) => {
        const r = (6+20*(.5+.5*Math.sin(age*9+i*13.4))**3)*sm(age/.44)*live;
        star.setAttribute('transform',`translate(${800+x} ${170+y-9*age}) scale(${r})`);
      });
    };
    // 인사가 뜰 때의 배경 — 꼭대기 눈결정 클릭과 같은 초특급 오로라 · 금은가루의 세기(글자보다 조금 길게 남는다)
    greet.aura = t => t < 6.35 || t >= 11.6 ? 0 : t < 7.0 ? sm((t-6.35)/.65) : t < 9.4 ? 1 : 1-sm((t-9.4)/2.2);
    return greet;
  }


  window.createCoverChristmas = function createCoverChristmas(ctx) {
    const { sec, so, trees, svg: groveSvg, NS, NB } = ctx;
    const W = 1600, H = 900;
    const PRE = 4 * NB;   // 32박 (54.44초, 17마디 시작)

    // 5개 층: (0) 베이스 쿵 나무 눈 떨어짐 Canvas(z=2) · (1) 겨울 밤하늘 & 조명 SVG(z=5) · (2) 원경 함박눈 + 별빛 궤적 Canvas(z=5) · (3) 캐릭터 & 눈썰매 SVG(z=6) · (4) 근경 함박눈 Canvas(z=7)
    const mkSvg = z => {
      const e = document.createElementNS(NS, 'svg');
      e.setAttribute('viewBox', `0 0 ${W} ${H}`);
      e.setAttribute('class', 'cv-grove cv-xmas');
      e.setAttribute('aria-hidden', 'true');
      e.style.zIndex = z;
      e.style.overflow = 'hidden';
      sec.appendChild(e);
      return e;
    };
    const mkCanvas = (z, initiallyHidden = true) => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.className = 'cv-grove cv-xmas-snow';
      c.setAttribute('aria-hidden', 'true');
      Object.assign(c.style, { zIndex: z, overflow: 'hidden', display: initiallyHidden ? 'none' : '' });
      sec.appendChild(c);
      return c;
    };

    const treeSnowCv = mkCanvas(2, false);
    const ctxTreeSnow = treeSnowCv.getContext('2d');
    const bgSvg = mkSvg(5);
    // 렉 방지(2026-12-13): 별 36개의 깜박임이 밤하늘(흐림 필터를 쓴 마스크)까지 매 프레임 다시 그리지 않게 별만 따로 떼어 낸 층에 둔다
    const starSvg = mkSvg(5);
    starSvg.style.willChange = 'opacity';
    const iceCastleSvg = mkSvg(5);
    const snowBackCv = mkCanvas(5, true);
    const stageSvg = mkSvg(6);
    const snowFrontCv = mkCanvas(7, true);
    // 인사 층은 지구본 원형 영상(cover_cinema.js, z=12)보다 위에 둔다 — 영상이 'Merry Christmas' 를 가리지 않게(2026-12-14 사용자 지시)
    const greetingSvg = mkSvg(13);
    // 'Merry Christmas' 인사가 뜰 때 — 꼭대기 눈결정 클릭과 같은 효과음 · 초특급 오로라 · 눈결정 광채(2026-12-13 사용자 지시).
    // 성 꼭대기가 아직 드러나지 않았으면(첫 비행 · 캐럴 6.5초 무렵) 눈결정 광채 없이 같은 효과음만 낸다
    const greet = createGreeting(greetingSvg, NS, () => {
      if (iceCastle && iceCastle.crownReady()) iceCastle.triggerSuperAurora(); else playAuroraSfx(1.2);
    });
    const ctxBack = snowBackCv.getContext('2d');
    const ctxFront = snowFrontCv.getContext('2d');

    // ── 마법 오로라 눈가루 '샤르르르르~~' 효과음 오디오 ──
    const auroraSfx = window.__auroraSfx || (window.__auroraSfx = new Audio('graph/audio/배경음악/오로라_눈가루_효과음.mp3?v=20261211g'));
    auroraSfx.preload = 'auto';
    const playAuroraSfx = (boost = 1.0) => {
      if (new URLSearchParams(location.search).has('print')) return;
      const baseV = window.deckBgm ? window.deckBgm.get() : .25;
      auroraSfx.volume = clamp(Math.max(.14, baseV * .82) * boost, 0, .55);
      try { auroraSfx.currentTime = 0; } catch (e) {}
      auroraSfx.play().catch(() => {});
    };
    const stopAuroraSfx = () => {
      if (!auroraSfx.paused) { auroraSfx.pause(); try { auroraSfx.currentTime = 0; } catch (e) {} }
    };

    // 왼쪽 겨울왕국 얼음의 성 리그 & 소나무 · 잣나무 크리스마스 트리 장식 리그
    const iceCastle = createIceCastleRig(iceCastleSvg, NS, playAuroraSfx);
    const cinema = window.attachCoverCinema?.(trees, iceCastle);
    const treeDeco = (trees && groveSvg) ? buildTreeDecorations(trees, groveSvg, NS) : null;
    const frozenTree = (trees && groveSvg && window.attachCoverFrozenTree) ? window.attachCoverFrozenTree(trees, groveSvg, NS, playAuroraSfx) : null;
    const scissor = (trees && groveSvg && window.attachCoverScissor) ? window.attachCoverScissor(trees, groveSvg, NS, playAuroraSfx, sec) : null;

    // ── 엘사 오로라 쇼 & 꼭대기 눈결정 초특급 오로라 + 눈가루 · 금가루 · 은가루 파티클 ──
    const auroraDust = [];
    let lastDustNow = performance.now() / 1000;
    // 오로라는 상단에만 그려 두고 눈송이와 별도로 갱신한다.
    const AUR_RIBBONS_SUPER = [
      { yBase: 115, amp: 54, freq: .0042, spd: 1.35, h: 245, c1: 'rgba(72,255,208,', c2: 'rgba(92,232,255,', a: .66 },
      { yBase: 175, amp: 64, freq: .0036, spd: 1.05, h: 230, c1: 'rgba(118,238,255,', c2: 'rgba(182,130,255,', a: .62 },
      { yBase: 82,  amp: 42, freq: .0050, spd: 1.60, h: 195, c1: 'rgba(205,135,255,', c2: 'rgba(255,132,232,', a: .54 },
      { yBase: 225, amp: 48, freq: .0046, spd: .92,  h: 190, c1: 'rgba(255,222,108,', c2: 'rgba(255,172,96,',  a: .46 },
      { yBase: 145, amp: 38, freq: .0058, spd: 1.85, h: 210, c1: 'rgba(170,255,244,', c2: 'rgba(255,245,190,', a: .44 }
    ];
    const AUR_RIBBONS_ELSA = [
      { yBase: 145, amp: 46, freq: .0042, spd: 1.15, h: 195, c1: 'rgba(90,255,214,', c2: 'rgba(105,230,255,', a: .52 },
      { yBase: 195, amp: 54, freq: .0036, spd: .88, h: 175, c1: 'rgba(130,235,255,', c2: 'rgba(176,138,255,', a: .46 },
      { yBase: 110, amp: 36, freq: .0052, spd: 1.45, h: 150, c1: 'rgba(182,140,255,', c2: 'rgba(255,152,238,', a: .36 }
    ];
    const AUR_S = .3, AUR_H = 400;
    let aurTime = -Infinity, aurMode = '', aurWidth = 0;
    const aurOffA = document.createElement('canvas'), aurOffB = document.createElement('canvas');
    aurOffA.width = aurOffB.width = W * AUR_S; aurOffA.height = aurOffB.height = AUR_H * AUR_S;
    const aurA = aurOffA.getContext('2d'), aurB = aurOffB.getContext('2d');
    const aurGrad = new Map();
    const ribbonGrad = rb => {
      let g = aurGrad.get(rb);
      if (!g) {
        g = aurA.createLinearGradient(0, 0, 0, 1);
        g.addColorStop(0, rb.c1 + '0)'); g.addColorStop(.53, rb.c2 + '.28)');
        g.addColorStop(.89, rb.c1 + '1)'); g.addColorStop(.94,'rgba(160,255,221,.74)'); g.addColorStop(1, rb.c2 + '0)');
        aurGrad.set(rb, g);
      }
      return g;
    };
    // 가루 입자는 색마다 미리 그린 작은 그림(빛망울 · 반짝 별)을 찍는다(종전: 입자마다 매 프레임 원형 그라데이션 생성)
    const SPR = 32, sprGlow = new Map(), sprStar = new Map();
    const glowSprite = col => {
      let c = sprGlow.get(col);
      if (!c) {
        c = document.createElement('canvas'); c.width = c.height = SPR;
        const x = c.getContext('2d'), h = SPR / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
        g.addColorStop(0, '#ffffff'); g.addColorStop(.45, col); g.addColorStop(1, 'rgba(200,248,255,0)');
        x.fillStyle = g; x.beginPath(); x.arc(h, h, h, 0, Math.PI * 2); x.fill();
        sprGlow.set(col, c);
        bake(c, b => sprGlow.set(col, b));
      }
      return c;
    };
    const starSprite = col => {
      let c = sprStar.get(col);
      if (!c) {
        c = document.createElement('canvas'); c.width = c.height = SPR;
        const x = c.getContext('2d'), h = SPR / 2, s = h;
        x.fillStyle = col; x.beginPath();
        x.moveTo(h, h - s); x.lineTo(h + s * .25, h - s * .25); x.lineTo(h + s, h); x.lineTo(h + s * .25, h + s * .25);
        x.lineTo(h, h + s); x.lineTo(h - s * .25, h + s * .25); x.lineTo(h - s, h); x.lineTo(h - s * .25, h - s * .25);
        x.closePath(); x.fill();
        sprStar.set(col, c);
        bake(c, b => sprStar.set(col, b));
      }
      return c;
    };
    // greetShow: 산타 'Merry Christmas' 인사 배경 — 꼭대기 눈결정 클릭 효과를 인사 글자(가운데) 기준으로 펼친다
    function drawElsaAuroraAndDust(cBack, cFront, auroraShow, superShow, now, ambient = 0, greetShow = 0) {
      const dt = clamp(now - lastDustNow, 0, .06);
      lastDustNow = now;
      const greetLead = greetShow > .02 && greetShow >= superShow;   // 인사가 눈결정 효과를 함께 부를 때(둘 다 1)도 인사 글자 기준으로 펼친다
      if (greetLead) superShow = greetShow;
      const ox = greetLead ? 800 : 345, oy = greetLead ? 165 : 58;
      const totalAur = Math.max(auroraShow, superShow, ambient*.39);
      if (totalAur > .02) {
        const isSuper = superShow > .02;
        const spread = isSuper ? sm(Math.max(auroraShow, superShow) * 1.25) : sm(auroraShow * 1.15);
        const wSpan = isSuper ? (520 + 1180 * spread) : (810 + 890 * spread);
        const x0 = !isSuper ? (-60 + 60 * spread) : greetLead ? (800 - wSpan / 2) : (345 - 385 * spread);
        const ribbons = isSuper ? AUR_RIBBONS_SUPER : AUR_RIBBONS_ELSA;
        const intensity = Math.max(totalAur, superShow * 1.12);
        const mode = isSuper ? (greetLead ? 'greet' : 'super') : auroraShow > .02 ? 'gate' : 'ambient';
        const interval = mode === 'ambient' ? 1/15 : 1/30;
        if (mode !== aurMode || now < aurTime || now - aurTime >= interval - .001) {
          aurMode = mode;
          aurTime = now;
          aurWidth = mode === 'ambient' ? 800*AUR_S : aurOffA.width;
          aurA.setTransform(1, 0, 0, 1, 0, 0);
          aurA.clearRect(0, 0, aurWidth, aurOffA.height);
          aurA.globalCompositeOperation = 'source-over';
          for (let r = 0; r < ribbons.length; r++) {
            const rb = ribbons[r];
            aurA.fillStyle = ribbonGrad(rb);
            const steps = Math.ceil(wSpan * AUR_S);
            // 기울기는 완성된 띠에 한 번만 적용한다. 각 열은 픽셀 경계에 맞춘다.
            const left = Math.round(x0 * AUR_S);
            for (let i = 0; i < steps; i++) {
              const u = i / (steps - 1);
              const x = x0 + u * wSpan;
              const envX = Math.sin(u * Math.PI);
              const phase = x * rb.freq + now * rb.spd * .36 + r * 1.7;
              const fold = phase + .34*Math.sin(phase*2.7 + now*.21);
              const hem = rb.yBase + 68 + rb.amp*Math.sin(fold) + 13*Math.sin(4*fold);
              const colH = rb.h * (1.04 + .24*Math.sin(phase*3 + r));
              const ray = .68 + .17*Math.sin(38*phase) + .12*Math.cos(91*phase) + .03*Math.sin(217*phase);
              aurA.globalAlpha = rb.a * intensity * envX * ray;
              aurA.setTransform(1, 0, 0, AUR_S*colH, left+i, AUR_S*(hem-colH));
              aurA.fillRect(0, 0, 1, 1);
            }
          }
          aurA.setTransform(1, 0, 0, 1, 0, 0);
          aurA.globalAlpha = 1;
          aurB.clearRect(0, 0, aurWidth, aurOffB.height);
          aurB.filter = `blur(${(10 * AUR_S).toFixed(1)}px)`;
          aurB.drawImage(aurOffA, 0, 0, aurWidth, aurOffA.height, 0, 0, aurWidth, aurOffA.height);
          aurB.filter = 'none';
          aurB.globalAlpha = .87;
          aurB.globalCompositeOperation = 'lighter';
          aurB.drawImage(aurOffA, 0, 0, aurWidth, aurOffA.height, 0, 0, aurWidth, aurOffA.height);
          aurB.globalCompositeOperation = 'source-over';
          aurB.globalAlpha = 1;
        }
        cBack.save();
        cBack.transform(1, 0, .14, 1, -31, 0);
        cBack.drawImage(aurOffB, 0, 0, aurWidth, aurOffB.height, 0, 0, aurWidth/AUR_S, AUR_H);
        cBack.restore();

        // 엘사 오로라 눈가루 스폰
        if (auroraShow > .02) {
          const spawnN = Math.round(11 * auroraShow);
          const dustCols = ['#ffffff', '#c8f8ff', '#a2ffe8', '#e5d4ff', '#fff8d4'];
          for (let k = 0; k < spawnN; k++) {
            const u = Math.random();
            const px = x0 + u * wSpan;
            const py = 130 + Math.sin(px * .0042 + now * 1.15) * 44 + Math.random() * 140;
            auroraDust.push({
              x: px, y: py,
              vx: (Math.random() - .5) * 26,
              vy: 38 + Math.random() * 58,
              r: 1.4 + Math.random() * 3.0,
              col: dustCols[(Math.random() * dustCols.length) | 0],
              ph: Math.random() * 6.28,
              age: 0,
              maxAge: 2.8 + Math.random() * 2.4,
              star: Math.random() < .24
            });
          }
          if (auroraDust.length > 680) auroraDust.splice(0, auroraDust.length - 680);
        }

        // 꼭대기 눈결정 클릭 초특급 오로라: 찬란한 금가루 · 은가루 폭포 & 별빛 폭발!
        if (superShow > .02) {
          const goldCols = ['#ffe375', '#ffd038', '#fff5b8', '#ffbb28', '#ffdf78'];
          const silverCols = ['#ffffff', '#e6f5ff', '#cde6ff', '#f0f8ff', '#b8deff'];
          const spawnGS = Math.round(24 * superShow);
          for (let k = 0; k < spawnGS; k++) {
            const isGold = (k % 2 === 0);
            const fromCrown = (k % 5 === 0);
            const px = fromCrown ? (ox + (Math.random() - .5) * (greetLead ? 900 : 40)) : (Math.random() * W);
            const py = fromCrown ? (oy + (Math.random() - .5) * (greetLead ? 110 : 26)) : (40 + Math.random() * 260);
            const ang = Math.random() * Math.PI * 2;
            auroraDust.push({
              x: px, y: py,
              vx: fromCrown ? (Math.cos(ang) * (70 + Math.random() * 150)) : ((Math.random() - .5) * 48),
              vy: fromCrown ? (Math.sin(ang) * 40 + 45 + Math.random() * 65) : (46 + Math.random() * 78),
              r: 1.8 + Math.random() * 3.6,
              col: isGold ? goldCols[(Math.random() * goldCols.length) | 0] : silverCols[(Math.random() * silverCols.length) | 0],
              ph: Math.random() * 6.28,
              age: 0,
              maxAge: 3.0 + Math.random() * 2.5,
              star: Math.random() < .42
            });
          }
          if (auroraDust.length > 720) auroraDust.splice(0, auroraDust.length - 720);
        }
      }

      if (!auroraDust.length) return;
      cFront.save();
      let keep = 0;
      for (let i = 0; i < auroraDust.length; i++) {
        const d = auroraDust[i];
        d.age += dt;
        d.x += (d.vx + Math.sin(now * 2.6 + d.ph) * 22) * dt;
        d.y += d.vy * dt;
        const life = 1 - d.age / d.maxAge;
        if (life <= 0 || d.y > H + 20) continue;
        auroraDust[keep++] = d;
        const tw = .55 + .45 * Math.sin(now * 8 + d.ph);
        cFront.globalAlpha = Math.min(1, d.age * 3) * life * tw;
        const s = d.star ? d.r * 2.1 : d.r * 2.2;
        cFront.drawImage(d.star ? starSprite(d.col) : glowSprite(d.col), d.x - s, d.y - s, s * 2, s * 2);
      }
      auroraDust.length = keep;
      cFront.restore();
    }

    // ── 베이스 쿵 타격 시 소나무 · 잣나무에 쌓인 눈이 아래로 조금씩 떨어지는 파티클 ──
    const shedFlakes = [];
    let lastShedNow = performance.now() / 1000, shedDrawn = false;
    function onBassKick(strength) {
      if (!trees || !trees.length) return;
      const str = clamp(strength || .5, .15, 1);
      for (let i = 0; i < trees.length; i++) {
        const p = trees[i];
        const anchors = p.snowAnchors;
        if (!anchors || !anchors.length) continue;
        // 타격 세기에 비례해 나무마다 2~5개의 작은 눈송이 / 눈가루가 가지에서 떨어짐
        const count = Math.max(2, Math.round((p.back ? 2.0 : 4.0) * str + (Math.random() < str ? 1 : 0)));
        for (let k = 0; k < count; k++) {
          if (shedFlakes.length > 320) shedFlakes.shift();
          const a = anchors[(Math.random() * anchors.length) | 0];
          const spread = (a.rx || p.H * .2) * .78;
          const sx = p.x + a.x + (Math.random() * 2 - 1) * spread;
          const sy = p.y + a.y + (Math.random() - .2) * 8;
          shedFlakes.push({
            x: sx,
            y: sy,
            groundY: p.y + 6 + Math.random() * 6,
            vx: (Math.random() - .5) * (16 + 22 * str),
            vy: 18 + Math.random() * 26 + 20 * str,
            r: (p.back ? 2.1 : 2.8) + Math.random() * (p.back ? 2.2 : 3.2),
            alpha: (p.back ? .62 : .94) * (.78 + .22 * str),
            ph: Math.random() * Math.PI * 2,
            sway: 9 + Math.random() * 14,
            age: 0,
            maxAge: 1.6 + Math.random() * 1.1
          });
        }
      }
    }

    function updateTreeSnowShed(now) {
      const dt = clamp(now - lastShedNow, 0, .06);
      lastShedNow = now;
      // 떨어지는 눈이 없으면 빈 캔버스를 매 프레임 다시 지우지 않는다
      if (!shedFlakes.length) {
        if (shedDrawn) { ctxTreeSnow.clearRect(0, 0, W, H); shedDrawn = false; }
        return;
      }
      ctxTreeSnow.clearRect(0, 0, W, H);
      shedDrawn = true;
      for (let i = shedFlakes.length - 1; i >= 0; i--) {
        const f = shedFlakes[i];
        f.age += dt;
        f.vy = Math.min(130, f.vy + 72 * dt);
        f.vx *= (1 - 1.4 * dt);
        f.x += (f.vx + Math.sin(now * 4.5 + f.ph) * f.sway) * dt;
        f.y += f.vy * dt;
        const nearGround = clamp((f.groundY - f.y) / 18, 0, 1);
        const lifeFade = clamp(1 - f.age / f.maxAge, 0, 1);
        const a = f.alpha * Math.min(nearGround, lifeFade);
        if (a <= .02 || f.y >= f.groundY + 2 || f.age >= f.maxAge) {
          shedFlakes.splice(i, 1);
          continue;
        }
        // 흰 슬라이드 바탕에서도 또렷하게 보이도록 맑은 겨울 하늘빛 그림자 테두리 + 뽀얀 흰 눈 중심
        ctxTreeSnow.fillStyle = `rgba(122,176,228,${(a * .82).toFixed(3)})`;
        ctxTreeSnow.beginPath();
        ctxTreeSnow.arc(f.x, f.y + .8, f.r * 1.18, 0, Math.PI * 2);
        ctxTreeSnow.fill();
        ctxTreeSnow.fillStyle = `rgba(255,255,255,${a.toFixed(3)})`;
        ctxTreeSnow.beginPath();
        ctxTreeSnow.arc(f.x, f.y, f.r * .9, 0, Math.PI * 2);
        ctxTreeSnow.fill();
      }
    }

    // 무대 중심 좌표 (1600×900 하단 중앙 — 산타 · 루돌프 3인 무대와 왼쪽 썰매 정차 공간 분리)
    const CX = clamp(so.x + 75, 810, 860);
    const GY = Math.min(842, so.y + 22);
    const PARK_X = CX - 295;   // 썰매 정차 자리 (왼쪽 루돌프 바깥쪽 — 산타 춤 · 헤드스핀과 절대 겹치지 않는다)

    // 그라데이션 & 배경 조명 정의
    const gcv = sec.querySelector('canvas.sdgglobe');
    let globeInfo = null;
    if (gcv && gcv.classList.contains('ready')) {
      const s = sec.getBoundingClientRect(), c = gcv.getBoundingClientRect(), k = s.width / sec.offsetWidth || 1;
      globeInfo = { x: (c.left + c.width / 2 - s.left) / k, y: (c.top + c.height / 2 - s.top) / k, r: c.width / k * .46 };
    }
    const f1 = v => v.toFixed(1);
    const beam = `M${f1(CX - 64)} -40H${f1(CX + 64)}L${f1(CX + 290)} ${f1(GY + 14)}H${f1(CX - 290)}Z`;

    bgSvg.innerHTML = `<defs>
      <linearGradient id="xmSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#041024"/><stop offset="52%" stop-color="#091f40"/><stop offset="100%" stop-color="#13325b"/>
      </linearGradient>
      <radialGradient id="xmGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff8d6" stop-opacity=".86"/><stop offset="48%" stop-color="#ffe7a0" stop-opacity=".38"/><stop offset="100%" stop-color="#a8d8ff" stop-opacity="0"/>
      </radialGradient>
      <radialGradient id="xmStageHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#fff6d8" stop-opacity=".56"/><stop offset="58%" stop-color="#d4ecff" stop-opacity=".18"/><stop offset="100%" stop-color="#d4ecff" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="xmDrift" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#ffffff" stop-opacity=".97"/><stop offset="55%" stop-color="#e4f2ff" stop-opacity=".95"/><stop offset="100%" stop-color="#c0daf4" stop-opacity=".97"/>
      </linearGradient>
      <filter id="xmBlur" filterUnits="userSpaceOnUse" x="-100" y="-100" width="1800" height="1100"><feGaussianBlur stdDeviation="20"/></filter>
      <mask id="xmSkyMask" maskUnits="userSpaceOnUse" x="0" y="0" width="1600" height="900">
        <rect width="1600" height="900" fill="#ffffff"/>
        <g filter="url(#xmBlur)">
          ${globeInfo ? `<circle cx="${f1(globeInfo.x)}" cy="${f1(globeInfo.y)}" r="${f1(globeInfo.r)}" fill="#525252"/>` : ''}
        </g>
      </mask>
    </defs>
    <rect class="xm-sky" width="1600" height="900" fill="url(#xmSky)" mask="url(#xmSkyMask)" opacity="0"/>
    <g class="xm-spot" filter="url(#xmBlur)" opacity="0">
      <path d="${beam}" fill="#ffe9a6" opacity=".36"/>
      <ellipse cx="${f1(CX)}" cy="${f1(GY - 52)}" rx="260" ry="150" fill="url(#xmStageHalo)"/>
      <ellipse cx="${f1(CX)}" cy="${f1(GY + 4)}" rx="275" ry="38" fill="url(#xmGlow)"/>
    </g>
    <g class="xm-drift" opacity="0">
      <path d="M-20 842Q260 802 560 826T1160 816T1620 834V920H-20Z" fill="#d3e7fa" opacity=".62"/>
      <path d="M-20 856Q320 822 760 838T1620 848V920H-20Z" fill="url(#xmDrift)"/>
    </g>`;

    const skyEl = bgSvg.querySelector('.xm-sky');
    const starsG = svgEl(NS, 'g', { class: 'xm-stars', opacity: '0' }, starSvg);
    const spotEl = bgSvg.querySelector('.xm-spot');
    const driftEl = bgSvg.querySelector('.xm-drift');

    // 밤하늘 반짝이는 별 36개
    let starSd = 20261217;
    const sRnd = () => ((starSd = (starSd * 16807) % 2147483647) / 2147483647);
    //   렉 방지(2026-12-13): 별마다 opacity 를 매 프레임 바꾸지 않는다 — 위상이 가까운 별끼리 여섯 묶음으로 나눠 묶음(합성 층)의 opacity 로 깜박인다
    const starSets = [0, 1, 2, 3, 4, 5].map(k => {
      const g = svgEl(NS, 'g', {}, starsG);
      g.style.willChange = 'opacity';
      return { g, ph: (k + .5) / 6 * 6.28, v: '' };
    });
    for (let i = 0; i < 36; i++) {
      const x = 40 + sRnd() * 1520, y = 24 + sRnd() * 440, r = 1.1 + sRnd() * 2.1, ph0 = sRnd() * 6.28;
      svgEl(NS, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: sRnd() > .3 ? '#ffffff' : '#ffeaa0' }, starSets[Math.min(5, Math.floor(ph0 / 6.28 * 6))].g);
    }
    const twinkleStars = (base, amp, arg) => {
      for (let i = 0; i < starSets.length; i++) {
        const s = starSets[i], v = clamp(base + amp * Math.sin(arg + s.ph), 0, 1).toFixed(2);
        if (s.v !== v) { s.v = v; s.g.style.opacity = v; }
      }
    };

    // 캐릭터 SVG 공용 그라데이션 정의
    stageSvg.innerHTML = `<defs>
      <radialGradient id="xmCoat" cx="38%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#f2353d"/><stop offset="52%" stop-color="#c4141d"/><stop offset="100%" stop-color="#76070d"/>
      </radialGradient>
      <linearGradient id="xmRedLimb" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#870a11"/><stop offset="48%" stop-color="#df222b"/><stop offset="100%" stop-color="#8a0b12"/>
      </linearGradient>
      <radialGradient id="xmFur" cx="42%" cy="30%" r="74%">
        <stop offset="0%" stop-color="#ffffff"/><stop offset="68%" stop-color="#eef5fc"/><stop offset="100%" stop-color="#cad9ea"/>
      </radialGradient>
      <radialGradient id="xmSkin" cx="42%" cy="32%" r="70%">
        <stop offset="0%" stop-color="#ffe1cb"/><stop offset="65%" stop-color="#f5b892"/><stop offset="100%" stop-color="#d68b64"/>
      </radialGradient>
      <radialGradient id="xmSantaNose" cx="35%" cy="30%" r="70%">
        <stop offset="0%" stop-color="#ff9090"/><stop offset="60%" stop-color="#e34d52"/><stop offset="100%" stop-color="#a8242b"/>
      </radialGradient>
      <linearGradient id="xmBoot" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#353f52"/><stop offset="55%" stop-color="#181d28"/><stop offset="100%" stop-color="#0b0e14"/>
      </linearGradient>
      <linearGradient id="xmGold" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fff4b0"/><stop offset="48%" stop-color="#f3bf38"/><stop offset="100%" stop-color="#a86f10"/>
      </linearGradient>
      <radialGradient id="xmDeerBody" cx="40%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#df9759"/><stop offset="55%" stop-color="#a65a24"/><stop offset="100%" stop-color="#612d0b"/>
      </radialGradient>
      <radialGradient id="xmDeerHead" cx="40%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#e8a466"/><stop offset="54%" stop-color="#b06229"/><stop offset="100%" stop-color="#68310d"/>
      </radialGradient>
      <linearGradient id="xmDeerBelly" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#fffaf0"/><stop offset="65%" stop-color="#f5deb9"/><stop offset="100%" stop-color="#d7b380"/>
      </linearGradient>
      <linearGradient id="xmDeerLimb" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0%" stop-color="#6b330e"/><stop offset="50%" stop-color="#be6d32"/><stop offset="100%" stop-color="#6f3610"/>
      </linearGradient>
      <radialGradient id="xmRedNose" cx="35%" cy="30%" r="68%">
        <stop offset="0%" stop-color="#ff858d"/><stop offset="45%" stop-color="#ff1a2a"/><stop offset="100%" stop-color="#a80612"/>
      </radialGradient>
      <radialGradient id="xmRedNoseGlow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ff3040" stop-opacity=".85"/><stop offset="48%" stop-color="#ff2030" stop-opacity=".35"/><stop offset="100%" stop-color="#ff2030" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="xmSleighRed" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#e62832"/><stop offset="52%" stop-color="#ad111a"/><stop offset="100%" stop-color="#6b070d"/>
      </linearGradient>
      <radialGradient id="xmSack" cx="38%" cy="32%" r="72%">
        <stop offset="0%" stop-color="#d69658"/><stop offset="65%" stop-color="#9e5d29"/><stop offset="100%" stop-color="#693914"/>
      </radialGradient>
    </defs>`;

    const sleigh = createSleighRig(stageSvg, NS);
    const reinsG = svgEl(NS, 'g', { opacity: '0' }, stageSvg);
    const reinLines = [0, 1].map(() => svgEl(NS, 'path', { fill: 'none', stroke: '#ffd966', 'stroke-width': '2.4', 'stroke-linecap': 'round' }, reinsG));
    const rudolphs = [0, 1].map(i => createRudolphRig(i, stageSvg, NS));
    const santa = createSantaRig(stageSvg, NS);
    let santaInSleigh = false;

    /* ── 함박눈 파티클 540개 (원경 280 + 근경 260, 마무리 구간에서 펑펑 쏟아지는 풍성한 솜송이 함박눈!) ── */
    let flSd = 88213;
    const fRnd = () => ((flSd = (flSd * 16807) % 2147483647) / 2147483647);
    const mkFlakes = (count, isFront) => Array.from({ length: count }, (_, idx) => {
      const depth = isFront ? .38 + .62*fRnd() : .04 + .34*fRnd();
      const crystal = isFront && idx % 21 === 3;
      const large = isFront && idx % 13 === 6 && !crystal;
      const near = large || depth > .91;
      return {
        x0: fRnd() * (W + 180) - 90,
        y0: fRnd() * (H + 140) - 70,
        r: .85 + 3.4*depth + (near ? 7 : 1.3)*fRnd(),
        vy: (29 + 98*depth + 26*fRnd()) * (crystal ? .58 : 1),
        vx: -8 - 23*depth - fRnd()*12,
        swayAmp: isFront ? (24 + fRnd() * 42) : (12 + fRnd() * 24),
        swayFreq: .55 + fRnd() * .95,
        ph: fRnd() * Math.PI * 2,
        rotSpd: (fRnd() - .5) * 1.4,
        alpha: near ? .32 : .37 + depth*.45,
        threshold: (idx / count) * 1.38,
        near, large, crystal, variant: idx % 4
      };
    });
    const backFlakes = mkFlakes(580, false);
    const frontFlakes = mkFlakes(260, true);


    // 렉 방지(2026-12-11): 솜송이 함박눈 · 황금 별빛 궤적은 미리 그린 빛망울 그림을 globalAlpha 로 찍는다
    // (종전: 매 프레임 눈송이 최대 840개 + 궤적 72개마다 원형 그라데이션 생성)
    const mkGlowSprite = stops => {
      const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
      const x = cv.getContext('2d'), h = S / 2, g = x.createRadialGradient(h, h, 0, h, h, h);
      stops.forEach(([o, col]) => g.addColorStop(o, col));
      x.fillStyle = g; x.beginPath(); x.arc(h, h, h, 0, Math.PI * 2); x.fill();
      return cv;
    };
    let flakeSprite = mkGlowSprite([[0, 'rgba(255,255,255,1)'], [.56, 'rgba(244,251,255,.86)'], [1, 'rgba(225,242,255,0)']]);
    let softFlake = mkGlowSprite([[0,'white'],[.38,'rgba(237,250,255,.53)'],[1,'rgba(225,242,255,0)']]);
    // 두 번 갈라지는 여섯 갈래 눈결정을 한 번만 그려 두고 회전시킨다.
    const crystals = [0, 1, 2, 3].map(k => {
      const cv = document.createElement('canvas');
      cv.width = cv.height = 160;
      const g = cv.getContext('2d');
      g.translate(80, 80);
      g.drawImage(softFlake, -80, -80, 160, 160);
      g.lineCap = 'round';
      g.strokeStyle = k % 2 ? '#f5f1ff' : '#e2ffff';
      g.shadowColor = k % 2 ? '#baaaff' : '#77dcff';
      g.shadowBlur = 5;
      function grow(len, level) {
        g.lineWidth = 1.6 + level * 1.18;
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, -len);
        g.stroke();
        if (!level) return;
        const nodes = level === 2 ? [.3 + k*.035, .64, .83] : [.55];
        for (const u of nodes) {
          for (const side of [-1, 1]) {
            g.save();
            g.translate(0, -len*u);
            g.rotate(side * (.83 + k*.09));
            grow(len * (.57 - .45*u), level - 1);
            g.restore();
          }
        }
      }
      for (let i = 0; i < 6; i++) {
        grow(62, 2);
        g.rotate(Math.PI / 3);
      }
      return cv;
    });
    let trailSprite = mkGlowSprite([[0, 'rgba(255,252,220,.98)'], [.45, 'rgba(255,216,96,.64)'], [1, 'rgba(255,212,92,0)']]);
    bake(flakeSprite, b => { flakeSprite = b; });
    bake(softFlake, b => { softFlake = b; });
    bake(trailSprite, b => { trailSprite = b; });
    crystals.forEach((cv, i) => bake(cv, b => { crystals[i] = b; }));

    function drawSnowLayer(c, flakes, density, timeSec, gust, swirlInfo, trailInfo, fallScale) {
      c.clearRect(0, 0, W, H);
      // 썰매 비행 시 황금 별빛 마법 궤적 (원경 레이어)
      if (trailInfo && trailInfo.active) {
        const { fn, uEnd } = trailInfo;
        c.save();
        for (let k = 0; k < 72; k++) {
          const u = uEnd - k * (trailInfo.step || .008);
          if (u < 0 || u > 1.08) continue;
          const pt = fn(u), fade = (1 - k / 72) * trailInfo.alpha;
          const jx = Math.sin(k * 7.3 + timeSec * 5) * (8 + k * .6);
          const jy = Math.cos(k * 5.1 + timeSec * 4) * (6 + k * .5);
          const rad = (6.2 - k * .072) * (1 + .28 * Math.sin(timeSec * 12 + k));
          if (rad <= .4) continue;
          const rr = rad * 2.6;
          c.globalAlpha = clamp(fade, 0, 1);
          c.drawImage(trailSprite, pt.x + jx - rr, pt.y + jy - rr, rr * 2, rr * 2);
        }
        c.restore();
      }
      if (density <= .01) return;

      const wrapW = W + 180, wrapH = H + 140;
      const wind = gust * 36 * Math.sin(timeSec*.72);
      const flutter = 2 + (fallScale || 1)*2;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const show = clamp((density - f.threshold) * 2.8, 0, 1);
        if (show <= .01) continue;
        const t = timeSec*f.swayFreq + f.ph;
        let x = ((f.x0 + f.vx*timeSec + wind + Math.sin(t)*f.swayAmp*.53 + 3*Math.sin(2.7*t)) % wrapW + wrapW) % wrapW - 90;
        let y = ((f.y0 + f.vy*timeSec + flutter*Math.sin(2*t)) % wrapH + wrapH) % wrapH - 70;

        // 헤드스핀 때 산타 주변 눈보라 소용돌이
        if (swirlInfo && swirlInfo.power > .05) {
          const dx = x - swirlInfo.x, dy = y - swirlInfo.y, dist = Math.hypot(dx, dy);
          if (dist < 220) {
            const p = (1 - dist / 220) * swirlInfo.power;
            x += (-dy / (dist + 1)) * 24 * p;
            y += (dx / (dist + 1)) * 12 * p - 14 * p;
          }
        }

        const r = f.r * (.86 + .32 * Math.min(1.6, density));
        if (f.crystal || f.large) {
          // 성문 앞 인물 주변에서는 큰 눈송이를 부드럽게 감춘다.
          const visibility = sm((Math.hypot(x-335, y-690)-90)/95);
          const pulse = .5 + .5*Math.sin(t*1.4);
          c.globalAlpha = show * visibility * (f.crystal ? .62 + .31*pulse : .24 + .21*pulse);
          if (f.crystal) {
            const size = 14 + 2.4*r;
            c.save();
            c.translate(x, y);
            c.rotate(f.ph + timeSec * f.rotSpd * .49);
            c.scale(1, .87 + .13*Math.cos(t));
            c.drawImage(crystals[f.variant], -size, -size, 2*size, 2*size);
            c.restore();
          } else {
            const size = 10 + 1.18*r;
            c.drawImage(softFlake, x-size, y-size, 2*size, 2*size);
          }
          continue;
        }
        const tilt = .78 + .21*Math.sin(t*2 + timeSec*f.rotSpd);
        c.globalAlpha = f.alpha * show * (.7 + tilt*.3);
        c.drawImage(f.near ? softFlake : flakeSprite, x-r, y-r*tilt, 2*r, 2*r*tilt);
      }
      c.globalAlpha = 1;
    }

    // 공통 팝핀 자세 계산기 (산타 센터 + 루돌프 좌우가 정확히 같은 각도로 칼군무!)
    function poppingPose(phaseBar, c, sideIndex, sideSign, ph) {
      let yaw = 0, tilt = 0, hipX = 0, crouch = 1.4, chestPop = 0, hdx = 0, hdy = 0, hdTilt = 0;
      let laU = -36, laE = -64, raU = 36, raE = 64, lfx = -13, lfy = 0, rfx = 13, rfy = 0, hop = 0, brow = -6, mouth = .35, spark = 0;

      if (phaseBar === 'fresno') {
        // 프레즈노 히트 & 락 (매 박 칼각 정지 + 미세 팝 떨림)
        const n = Math.floor(c), f = c - n, e = sm(f/.22), pop = Math.exp(-f * 10) * Math.sin(f * 54);
        const sgn = n % 2 ? 1 : -1, p0 = -sgn, uS = lerp(p0, sgn, e);
        yaw = .24 * uS; hipX = 7.5 * uS; tilt = -8 * uS + 2.4 * pop; crouch = 2.8 + 2.2 * Math.exp(-f * 8);
        chestPop = 3.8 * Math.exp(-f * 7) + 1.0 * pop;
        laU = lerp(p0 < 0 ? -34 : -84, sgn < 0 ? -34 : -84, e); laE = lerp(p0 < 0 ? -28 : 88, sgn < 0 ? -28 : 88, e) + 6 * pop;
        raU = lerp(p0 > 0 ? 34 : 84, sgn > 0 ? 34 : 84, e); raE = lerp(p0 > 0 ? 28 : -88, sgn > 0 ? 28 : -88, e) - 6 * pop;
        lfx = -14 + (sgn > 0 ? -4 : 1.5); lfy = sgn > 0 ? -4.5 * Math.exp(-f * 5) : 0;
        rfx = 14 + (sgn < 0 ? 4 : -1.5); rfy = sgn < 0 ? -4.5 * Math.exp(-f * 5) : 0;
        hdx = 4.2 * uS + 1.4 * pop; hdTilt = -7 * uS; brow = -8; mouth = .55; spark = Math.exp(-f * 4) * .45;
      } else if (phaseBar === 'toyman') {
        // 더블타임 토이맨 / 로봇 직각 칼군무
        const st = Math.min(7, Math.floor(c * 2)), f = c * 2 - st, e = sm(f/.32), pop = Math.exp(-f * 12) * Math.sin(f * 58);
        const A = TOY[(st + 7) % 8], B2 = TOY[st];
        laU = lerp(A[0], B2[0], e); laE = lerp(A[1], B2[1], e) + 5 * pop;
        raU = lerp(A[2], B2[2], e); raE = lerp(A[3], B2[3], e) - 5 * pop;
        tilt = lerp(A[4], B2[4], e) + 2.0 * pop; hdx = lerp(A[5], B2[5], e) + 1.2 * pop;
        crouch = 2.0 + lerp(A[6], B2[6], e); chestPop = 3.6 * Math.exp(-f * 9);
        yaw = .15 * (st % 2 ? 1 : -1); lfx = -14; rfx = 14; brow = -9;
        if (st === 7) hop = jump(c, .5, 11);
        spark = Math.exp(-f * 5) * .4;
      } else if (phaseBar === 'tut') {
        // 8분음표 킹터팅 박스 프레임 칼군무
        const st = Math.min(7, Math.floor(c * 2)), f = c * 2 - st, e = sm(f/.32), pop = Math.exp(-f * 11) * Math.sin(f * 56);
        const A = TUT[(st + 7) % 8], B2 = TUT[st];
        laU = lerp(A[0], B2[0], e); laE = lerp(A[1], B2[1], e) + 4.5 * pop;
        raU = lerp(A[2], B2[2], e); raE = lerp(A[3], B2[3], e) - 4.5 * pop;
        tilt = lerp(A[4], B2[4], e); hdx = lerp(A[5], B2[5], e) + 1.4 * pop;
        crouch = 2.2 + lerp(A[6], B2[6], e); chestPop = 3.4 * Math.exp(-f * 9);
        hipX = (st % 2 ? 5.5 : -5.5) * e; lfx = -15; rfx = 15; brow = -8;
      } else if (phaseBar === 'wave') {
        // 세 캐릭터가 함께 추는 일렉트릭 웨이브
        const off = sideIndex * 1.05, Wv = k => Math.sin(Math.PI * c * 2.2 - off - k * .65);
        yaw = .22 * Wv(2); hipX = 8.5 * Wv(3.2); crouch = 2.6 + 2.2 * Wv(4);
        chestPop = 4.2 * Math.max(0, Wv(2)); tilt = 7.5 * Wv(2.2);
        laU = -88 + 30 * Wv(0); laE = -92 + 46 * Wv(-.6);
        raU = 88 - 30 * Wv(3.4); raE = 92 - 46 * Wv(4.0);
        hdx = -4.2 * Wv(1.6); hdTilt = 8.5 * Wv(1.8); lfx = -14.5; rfx = 14.5; mouth = .65;
      } else if (phaseBar === 'strobe') {
        // 4연타 스트로브 히트 업!
        const st = Math.min(3, Math.floor(c * 2)), f = c * 2 - st, pop = Math.exp(-f * 10) * Math.sin(f * 58);
        const lv = st / 3;
        crouch = lerp(6.2, .8, lv) + 1.5 * Math.abs(pop); chestPop = 4.6 * Math.exp(-f * 8);
        laU = lerp(-44, -142, lv); laE = lerp(78, -166, lv) + 7 * pop;
        raU = lerp(44, 142, lv); raE = lerp(-78, 166, lv) - 7 * pop;
        if (st === 3) { hop = jump(c, .5, 13); rfy = -8; }
        hdx = 2.4 * pop; hdTilt = st % 2 ? -8 : 8; lfx = -15; rfx = 15; brow = -10; mouth = .85; spark = .7;
      } else if (phaseBar === 'hype') {
        // 루돌프 사이드 하이프 응원 (산타 헤드스핀 중 박자에 맞춰 파워 펌프!)
        const dir = -sideSign, s1 = Math.sin(Math.PI * ph * 2), b = Math.pow(Math.sin(Math.PI * ph), 2);
        yaw = dir * .35; tilt = -dir * 7 + 4 * s1; crouch = 2.8 + 2.4 * b; chestPop = 3.2 * b;
        laU = dir < 0 ? -128 + 18 * s1 : -56 - 24 * s1; laE = dir < 0 ? -152 + 24 * s1 : -118 + 30 * s1;
        raU = dir > 0 ? 128 - 18 * s1 : 56 + 24 * s1; raE = dir > 0 ? 152 - 24 * s1 : 118 - 30 * s1;
        hop = jump(ph, 1, 7.5); lfx = -14; rfx = 14; hdTilt = -dir * 7 + 5 * s1; brow = -6; mouth = .7;
      }

      // 짧은 준비 → 관절 잠금 → 반동 뒤 완전 정지. 세 캐릭터가 같은 박을 쓴다.
      if (phaseBar !== 'hype' && phaseBar !== 'wave') {
        const f = fr(c * (phaseBar === 'fresno' ? 1 : 2));
        const hit = Math.sin(Math.PI * clamp(f/.36,0,1));
        const prep = sm((f-.8)/.2);
        chestPop += 4.2*hit - 1.6*prep;
        crouch += 2.3*prep - 1.8*hit;
        hdy += 2.2*hit;
        laE -= 12*hit;
        raE += 12*hit;
      }
      return { yaw, tilt, hipX, crouch, chestPop, hdx, hdy, hdTilt, laU, laE, raU, raE, lfx, lfy, rfx, rfy, hop, brow, mouth, spark };
    }

    // 캐럴 첫 10초. 각 구간 끝의 접선을 맞춰 상승 → 원경 → 근접 인사를 잇는다.
    const flightPath = [
      [0,PARK_X,GY-12,.92,0,0],
      [.22,1310,412,1.04,0,-1780],
      [.43,800,176,.71,-3650,0],
      [.60,245,370,1.05,0,2040],
      [.76,665,680,2.14,1960,350],
      [.86,925,650,2.08,3750,-1170],
      [1,1890,118,.81,6500,-3650]
    ];
    function orbit(u) {
      const i = flightPath.findIndex(p=>p[0]>=u);
      const b = flightPath[i<0 ? flightPath.length-1 : Math.max(i,1)];
      const a = flightPath[i<0 ? flightPath.length-2 : Math.max(i-1,0)];
      const len = b[0]-a[0], t = clamp((u-a[0])/len,0,1);
      const axis = k => lerp(a[k],b[k],sm(t)) + len*t*(1-t)*((1-t)*a[k+3]-t*b[k+3]);
      return {x:axis(1), y:axis(2), scale:lerp(a[3],b[3],sm(t))};
    }
    function orbitHeading(u) {
      const a=orbit(u-.003), b=orbit(u+.003);
      const heading = Math.atan2(b.y-a.y,b.x-a.x);
      const dir = Math.cos(heading);
      return {dir, pitch:Math.sin(heading)*24, facing:dir<0?-1:1};
    }

    function trioPose(d, ph) {
      if (d < 4) return poppingPose('fresno',d,1,0,ph);
      if (d < 8) return poppingPose('toyman',d-4,1,0,ph);
      if (d < 12) return poppingPose('tut',d-8,1,0,ph);
      if (d < 14) return poppingPose('wave',d-12,1,0,ph);
      if (d < 16) return poppingPose('strobe',d-14,1,0,ph);
      // 팔을 양쪽으로 뻗었다가 가슴 앞으로 접고 마지막 반 박을 멈춘다.
      const t = d-16;
      const pose = poppingPose('fresno',Math.min(t,1.8),1,0,ph);
      const lock = sm((t-1.66)/.28);
      for (const [key,value] of Object.entries({laU:-54,laE:105,raU:54,raE:-105,tilt:0,hipX:0,yaw:0,hdTilt:-6,crouch:5}))
        pose[key] = lerp(pose[key],value,lock);
      return pose;
    }

    // 캐럴로 전환되지 않은 경우 남은 네 초에 맞춘 짧은 퇴장 경로.
    const sleighFlightPos = u => {
      const easeX = u < .22 ? (u * u * 2.2) : (.1065 + (u - .22) * 1.25 + Math.pow(u - .22, 2) * .32);
      const x = PARK_X + easeX * 1380;
      const y = (GY - 12) - Math.pow(u, 1.32) * 1080 - Math.sin(Math.min(1, u) * Math.PI) * 95;
      return { x, y };
    };
    const sleighFlightRot = u => {
      const p0 = sleighFlightPos(Math.max(0, u - .015)), p1 = sleighFlightPos(u + .015);
      return Math.atan2(p1.y - p0.y, p1.x - p0.x) * 180 / Math.PI;
    };

    let active = false, lastState = null, carolTriggered = false;
    // 산타 · 썰매 · 루돌프가 없는 동안(캐럴 장면에서 썰매가 떠난 뒤)에는 빈 무대 층을 화면 합성에서 뺀다
    let stageShown = true;
    const showStage = v => { if (stageShown !== v) { stageShown = v; stageSvg.style.display = v ? '' : 'none'; } };
    // 캐럴 장면의 썰매 비행 동안만 무대 층을 지구본 원형 영상(z=12) 위로 올린다(2026-12-14 사용자 지시). 춤 무대는 종전 z=6
    let stageTop = false;
    const raiseStage = v => { if (stageTop !== v) { stageTop = v; stageSvg.style.zIndex = v ? 13 : 6; } };
    let directCarol = false, snowPaused = false, snowMix = 1;
    // 앙코르 비행(2026-12-13 사용자 지시) — 캐럴(얼음성) 장면에서 '(주)건화 환경평가부'를 누르면 그 시각(캐럴 재생 시각)부터
    // 첫 비행과 같은 10초 궤도로 썰매가 하늘을 한 바퀴 돌며 'Merry Christmas' 인사를 띄우고 화면 밖으로 떠난다. null = 앙코르 없음
    let encoreT0 = null;
    const ENCORE_LEN = 11.6;   // 인사 배경(greet.aura)이 꺼지는 시각까지

    // 1쪽 '정필수 상무' 클릭 단축 동작:
    //   1회 클릭 → 즉시 캐럴 음악 전환 + 크리스마스 트리 완성 · 왼쪽 겨울왕국 얼음의 성 생성 시작
    //   2회 클릭 → 눈내림 멈춤 / 3회 클릭 → 다시 눈이 아래로 내림 (반복 토글)
    const signEl = sec.querySelector('.herosign');
    if (signEl) {
      if (signEl._xmasClick) signEl.removeEventListener('click', signEl._xmasClick);
      if (signEl._xmasDown) signEl.removeEventListener('pointerdown', signEl._xmasDown);
      const carolNow = () => { const ca = window.__coverAudio, el = window.__coverCarol; return ca && ca.isCarol && ca.isCarol() && el ? el : null; };
      const onNameDown = e => {
        if (e.target.closest('.kh')) { if (carolNow()) e.stopPropagation(); return; }
        if (!e.target.closest('img') && e.target.closest('.cv-jps, span')) e.stopPropagation();
      };
      const onNameClick = e => {
        if (e.target.closest('.kh')) {   // 앙코르 비행 — 캐럴 장면에서만, 비행 · 인사가 진행 중이면 무시
          const el = carolNow();
          if (!el) return;
          e.stopPropagation();
          const ct = el.currentTime || 0;
          const firstFlight = !directCarol && ct < ENCORE_LEN;
          if (!firstFlight && (encoreT0 === null || ct - encoreT0 >= ENCORE_LEN)) encoreT0 = ct;
          return;
        }
        if (e.target.closest('img')) return;
        if (!e.target.closest('.cv-jps, span')) return;
        e.stopPropagation();
        const ca = window.__coverAudio;
        if (ca && ca.isCarol && ca.isCarol()) {
          snowPaused = !snowPaused;
        } else if (ca && ca.startCarol) {
          directCarol = true;
          snowPaused = false;
          snowMix = 1;
          carolTriggered = true;
          ca.startCarol(true);
        }
      };
      signEl._xmasDown = onNameDown;
      signEl._xmasClick = onNameClick;
      signEl.addEventListener('pointerdown', onNameDown);
      signEl.addEventListener('click', onNameClick);
    }

    function hideAll() {
      window.sdgGlobe?.snow?.(0);
      cinema?.ready(false);
      if (!active) return;
      active = false;
      carolTriggered = false;
      directCarol = false;
      snowPaused = false;
      snowMix = 1;
      encoreT0 = null;
      skyEl.setAttribute('opacity', '0');
      starsG.setAttribute('opacity', '0');
      spotEl.setAttribute('opacity', '0');
      driftEl.setAttribute('opacity', '0');
      santa.g.setAttribute('opacity', '0');
      sleigh.g.setAttribute('opacity', '0');
      reinsG.setAttribute('opacity', '0');
      rudolphs.forEach(r => r.g.setAttribute('opacity', '0'));
      snowBackCv.style.display = 'none';
      snowFrontCv.style.display = 'none';
      ctxBack.clearRect(0, 0, W, H);
      ctxFront.clearRect(0, 0, W, H);
      greet(-1);
      stopAuroraSfx();
      auroraDust.length = 0;
      aurMode = '';
      if (iceCastle) iceCastle.render(0, 0);
      if (treeDeco) treeDeco.render(0, 0);
      if (frozenTree) frozenTree.hide();
      if (scissor) scissor.hide();
      if (santaInSleigh) { stageSvg.appendChild(santa.g); santaInSleigh = false; }
      lastState = null;
    }

    function update(sq, sLen, ph, env, shake, bass, mix, now) {
      // 베이스 쿵 타격 시 소나무 · 잣나무 눈 떨어짐은 곡 전체 구간에서 항상 업데이트
      updateTreeSnowShed(now);

      const ca = window.__coverAudio;
      const carolEl = window.__coverCarol;
      const carolOn = !!(ca && ca.isCarol && ca.isCarol() && carolEl);
      if (!carolOn) { cinema?.ready(false); greet(-1); }

      // 산타 썰매가 이륙하는 순간(sq >= 28.8) 환상적인 크리스마스 캐럴 음악으로 부드럽게 전환!
      if (sq < 20) carolTriggered = false;
      if (!carolOn && !carolTriggered && sq >= 28.8 && sq < 45 && mix > .2 && ca && ca.startCarol) {
        carolTriggered = true;
        ca.startCarol();
      }

      // 캐럴 모드 중에는 캐럴 재생 시각(ct)으로 썰매 퇴장 → 소나무·잣나무 크리스마스 트리 성장·장식 → 잔잔한 함박눈 피날레를 구동
      if (carolOn) {
        const ct = carolEl.currentTime || 0;
        const cdur = (carolEl.duration && isFinite(carolEl.duration) && carolEl.duration > 5) ? carolEl.duration : 173.17;
        if (!active) {
          active = true;
          snowBackCv.style.display = '';
          snowFrontCv.style.display = '';
        }
        const fadeOut = ct > cdur - 2.6 ? 1 - sm((ct - (cdur - 2.6)) / 2.6) : 1;
        const master = fadeOut;

        // 밤하늘 · 반짝이는 별 · 눈 언덕
        put(skyEl, 'opacity', (.80 * master).toFixed(3));
        put(starsG, 'opacity', (.92 * master).toFixed(3));
        twinkleStars(.42, .58, ct * 2.1);
        put(driftEl, 'opacity', (.92 * master).toFixed(3));
        put(spotEl, 'opacity', (directCarol ? 0 : clamp(.65 * (1 - sm(ct / 2.4)) * master, 0, 1)).toFixed(3));

        // 이름 클릭으로 캐럴만 재생할 때는 비행을 건너뛴다. 앙코르 비행(회사 · 부서명 클릭)은 누른 시각부터의 경과로 같은 비행 · 인사를 다시 돈다.
        if (encoreT0 !== null && (ct < encoreT0 || ct - encoreT0 >= ENCORE_LEN)) encoreT0 = null;   // 끝났거나 캐럴이 처음으로 돌아감
        const fc = encoreT0 !== null ? ct - encoreT0 : (directCarol ? -1 : ct);   // 비행 · 인사 시계(-1 = 없음)
        const flightU = fc < 0 ? 9 : fc/10;
        const inFlight = flightU < 1;
        greet(fc);
        showStage(inFlight);
        raiseStage(inFlight);
        const phC = 197 + ct * 2.5;
        if (inFlight) {
          const {x:slX,y:slY,scale:slScale} = orbit(flightU);
          const {dir,pitch,facing} = orbitHeading(flightU);
          const slRot = pitch*dir;
          const slAir = sm(flightU/.07);
          const near = sm((flightU-.605)/.11)*(1-sm((flightU-.865)/.09));
          const width = facing*slScale*(.49+.51*Math.abs(dir));

          if (!santaInSleigh) { sleigh.seatSlot.appendChild(santa.g); santaInSleigh = true; }
          sleigh.g.setAttribute('opacity', master.toFixed(3));
          sleigh.g.setAttribute('transform', `translate(${slX} ${slY}) rotate(${slRot}) scale(${width} ${slScale})`);
          sleigh.shd.setAttribute('opacity', (.34 * (1 - slAir)).toFixed(2));

          const wv = Math.sin(ct*Math.PI*2.65);
          santa.g.setAttribute('opacity', master.toFixed(3));
          santa.g.setAttribute('transform', `translate(16 ${-14-5*near}) scale(${(.96+.12*near)*slScale/Math.abs(width)} ${.96+.12*near})`);
          santa.render({
            yaw: .68-.58*near, tilt: -4+near*3*wv, hipX: 0, crouch: 1.5, chestPop: near, hdx: 0, hdy: 0, hdTilt: -5*near*wv,
            laU: 42, laE: 74, raU: 113+8*wv, raE: 167+31*wv,
            lfx: -13, lfy: 0, rfx: 13, rfy: 0, brow: -4, mouth: .95, spark: 0,
            pomSide: -1, wind: 1.3, inv: 0, spin: 0, seated: 1, hop: 0, env: 0, ph: phC
          });

          const harnessPts = [];
          rudolphs.forEach((rd, idx) => {
            // 회전 구간에는 앞선 루돌프부터 선회하고 고삐 길이는 원근에 맞춰 줄인다.
            const ahead = idx ? 232 : 142;
            const turn = 1-Math.abs(dir);
            const lead = orbitHeading(flightU + slAir*(idx ? .065 : .034));
            const tangent = orbitHeading(flightU + slAir*(idx ? .024 : .014));
            const along = lerp(dir,tangent.dir,.86);
            const rise = lerp(pitch,tangent.pitch,.86);
            const rx = slX + ahead*slScale*lerp(1/.92,along,slAir);
            const ry = slY + (idx ? 8 : 17)*slScale + slAir*slScale*(ahead*rise/30 - idx*28*(1-turn));
            const rRot = lead.pitch*lead.dir;
            const rScale = slScale*(1.22-.14*near-.18*turn);
            const galPhase = ct * Math.PI * 4.6 + idx * 1.35;
            const rHop = Math.sin(galPhase)*5*rScale;
            rd.g.setAttribute('opacity', master.toFixed(3));
            rd.g.setAttribute('transform', `translate(${rx} ${ry-rHop}) rotate(${rRot}) scale(${rScale})`);
            const hp = rd.render({
              quad: 1, yaw: 1.48*lead.dir, tilt: 0, hipX: 0, crouch: 1.5, chestPop: 0, hdx: 0, hdy: 0, hdTilt: 0,
              laU: -36, laE: -64, raU: 36, raE: 64, lfx: -13, lfy: 0, rfx: 13, rfy: 0,
              brow: -5, tailWag: 6 * Math.sin(ct * 4), galPhase, airGal: true, airShadow: 1 - slAir, env: .15, ph: phC
            });
            const rad = rRot * D2R, cR = Math.cos(rad), sR = Math.sin(rad);
            harnessPts.push({
              x: rx + (hp.harnessX * rScale * cR - hp.harnessY * rScale * sR),
              y: (ry - rHop) + (hp.harnessX * rScale * sR + hp.harnessY * rScale * cR)
            });
          });
          const rad = slRot * D2R, cR = Math.cos(rad), sR = Math.sin(rad);
          const ax = slX + (66 * width * cR - (-40) * slScale * sR);
          const ay = slY + (66 * width * sR + (-40) * slScale * cR);
          reinsG.setAttribute('opacity', (.92 * master).toFixed(3));
          reinLines.forEach((ln, idx) => {
            const p = harnessPts[idx];
            ln.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}Q${((ax + p.x) * .5).toFixed(1)} ${((ay + p.y) * .5 + 14).toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
          });
        } else {
          put(sleigh.g, 'opacity', '0');
          put(santa.g, 'opacity', '0');
          put(reinsG, 'opacity', '0');
          rudolphs.forEach(r => put(r.g, 'opacity', '0'));
        }

        // 2. 소나무 · 잣나무가 더 크고 정교한 크리스마스 트리로 완성 + 왼쪽 거대한 겨울왕국 얼음의 성이 천천히 결정화!
        const ctBuild = directCarol ? (ct + 1.8) : ct;
        const treeGrow = sm((ctBuild - 1.6) / 8.2) * master;
        cinema?.ready(treeGrow > .35 && master > .4);
        if (treeDeco) treeDeco.render(treeGrow, ctBuild);
        const frozenState = frozenTree ? frozenTree.render(treeGrow, master, now) : { active: false };
        if (scissor) scissor.render(treeGrow, master, now);
        const castleState = iceCastle ? iceCastle.render(ctBuild, master, now) : { auroraShow: 0 };

        // 3. 잔잔하게 내리는 함박눈 (정필수 상무 재클릭 시 눈내림 멈춤 ↔ 다시 내림 토글)
        snowMix += ((snowPaused ? 0 : 1) - snowMix) * .08;
        if (snowMix < .005 && snowPaused) snowMix = 0;
        const calmU = sm((ctBuild - 2.5) / 5.5);
        window.sdgGlobe?.snow?.(master * snowMix);
        const snowDensity = lerp(1.55, 1.38, calmU) * master * snowMix;
        const fallScale = lerp(.92, .48, calmU);
        const gust = lerp(.55, .10, calmU) + .08 * Math.sin(ct * .45);
        const timeSec = 80 + .62*ct + .33*5*(1-Math.exp(-ct/5));
        const trailInfo = flightU < 1.16 ? { active: true, fn: orbit, uEnd: flightU, step:.0026, alpha: master*(1-sm((flightU-.97)/.19)) } : null;

        drawSnowLayer(ctxBack, backFlakes, snowDensity, timeSec, gust, null, trailInfo, fallScale);
        drawSnowLayer(ctxFront, frontFlakes, snowDensity * 1.05, timeSec + .15, gust * 1.1, null, null, fallScale * .95);
        drawElsaAuroraAndDust(ctxBack, ctxFront, castleState.auroraShow || 0, castleState.superShow || 0, now, castleState.ambient, fc < 0 ? 0 : greet.aura(fc) * master);

        lastState = { phase: inFlight ? (encoreT0 !== null ? 'carol-encore-flight' : 'carol-flight') : 'carol-christmas-tree', carolTime: +ct.toFixed(2), treeGrow: +treeGrow.toFixed(2), snow: +snowDensity.toFixed(2), snowPaused, elsa: !!castleState.elsaActive, frozenTree: !!frozenState.active, superAurora: !!castleState.superActive, aurora: +(castleState.auroraShow || 0).toFixed(2) };
        return { dim: master, treeGrow, liftTrees: treeGrow > .02, carolActive: true };
      }

      // 활성화 구간: sq = -36 (52.84초) ~ +48 (86.44초 곡 끝)
      const inWindow = sq > -PRE - 4.2 && sq < 48.2 && mix > .02;
      if (!inWindow) { hideAll(); return { dim: 0, treeGrow: 0, liftTrees: false, carolActive: false }; }
      showStage(true);
      raiseStage(false);
      if (!active) {
        active = true;
        snowBackCv.style.display = '';
        snowFrontCv.style.display = '';
      }
      if (iceCastle) iceCastle.render(0, 0);
      if (treeDeco) treeDeco.render(0, 0);
      if (frozenTree) frozenTree.hide();
      if (scissor) scissor.hide();

      // 루프 직전(sq > 45.8, t > 85.56초) 부드러운 정리 + 시작 4박 페이드인
      const fadeIn = sm((sq + PRE + 4) / 4);
      const fadeOut = sq > 45.8 ? 1 - sm((sq - 45.8) / 2.2) : 1;
      const master = fadeIn * fadeOut * mix;

      // 밤하늘 어둠 · 눈 언덕 · 스포트라이트
      const nightDepth = sq < 28 ? lerp(.64, .74, sm((sq + 14) / 28)) : lerp(.74, .82, sm((sq - 28) / 10));
      skyEl.setAttribute('opacity', (nightDepth * master).toFixed(3));
      starsG.setAttribute('opacity', (.85 * master).toFixed(3));
      twinkleStars(.45, .55, ph * 1.4);
      driftEl.setAttribute('opacity', (.92 * master).toFixed(3));

      // 스포트라이트: 춤 · 헤드스핀 때 강하고, 썰매 이륙 후 서서히 걷힘
      const spotOn = sq < -32 ? sm((sq + 36) / 4) : sq < 28 ? 1 : 1 - sm((sq - 28) / 6);
      const climaxBoost = (sq >= 14 && sq <= 26) ? 1.25 : 1;
      spotEl.setAttribute('opacity', (clamp(.85 * spotOn * climaxBoost * master, 0, 1)).toFixed(3));

      // ── 1. 산타할아버지 상태 ──
      let sx = CX, syPos = GY, sHop = 0, sScale = 1.12, sOp = 0, sSeated = 0, sInv = 0, sSpin = 0;
      let sP = { yaw: 0, tilt: 0, hipX: 0, crouch: 1.5, chestPop: 0, hdx: 0, hdy: 0, hdTilt: 0, laU: -34, laE: -60, raU: 34, raE: 60, lfx: -13, lfy: 0, rfx: 13, rfy: 0, brow: -4, mouth: .4, spark: 0, pomSide: -1, wind: 0 };
      let phaseLabel = 'intro';

      if (sq < -32) {
        sOp = 0; phaseLabel = 'snow-intro';
      } else if (sq < -28) {
        // 산타 입장 (오른쪽 눈보라 속에서 스웨거 스텝으로 중앙 무대까지!)
        phaseLabel = 'santa-enter';
        const u = sm((sq + 32) / 4), w = Math.sin(Math.PI * (sq + 32) * 2);
        sx = lerp(1520, CX, u); sOp = sm(u * 4);
        sHop = Math.abs(w) * 11 * (1 - sm((u - .85) / .15));
        sP.yaw = u < .84 ? -1.28 : lerp(-1.28, 0, sm((u - .84) / .16));
        sP.tilt = -7 * (1 - u) + 4 * w; sP.hipX = 5 * w;
        sP.laU = -45 + 48 * w; sP.laE = -82 + 44 * w; sP.raU = 45 + 48 * w; sP.raE = 82 + 44 * w;
        sP.lfx = -12 + 12 * w; sP.lfy = -9 * Math.max(0, w); sP.rfx = 12 - 12 * w; sP.rfy = -9 * Math.max(0, -w);
        sP.pomSide = 1; sP.wind = .8; sP.mouth = .7;
      } else if (sq < -14) {
        // 산타 단독 팝핀댄스 (-28 ~ -14, 14박)
        phaseLabel = 'santa-solo-popping';
        sOp = 1;
        const d = sq + 28;
        if (d < 6) {
          sP = Object.assign(sP, poppingPose('fresno', d, 1, 0, ph));
        } else if (d < 10) {
          sP = Object.assign(sP, poppingPose('toyman', d - 6, 1, 0, ph));
          sHop = sP.hop;
        } else if (d < 12.5) {
          sP = Object.assign(sP, poppingPose('wave', d - 10, 0, 0, ph));
        } else {
          // 왼쪽을 가리키며 루돌프 & 눈썰매 호출!
          const u = sm((d - 12.5) / 1.5);
          sP.yaw = -.42 * u; sP.tilt = 8 * u; sP.hipX = 6 * u; sP.crouch = 2.8; sP.chestPop = 3.8;
          sP.laU = -118 * u - 34 * (1 - u); sP.laE = -138 * u - 60 * (1 - u);
          sP.raU = 44; sP.raE = -78; sP.hdTilt = 7 * u; sP.mouth = .8; sP.spark = .65 * u;
        }
      } else if (sq < -6) {
        // 루돌프 & 눈썰매 입장하는 동안 산타는 리듬 바운스하며 맞이!
        phaseLabel = 'sleigh-arrive';
        sOp = 1;
        const b = Math.pow(Math.sin(Math.PI * ph), 2), sw = Math.sin(Math.PI * ph);
        sP.yaw = -.22 * (1 - sm((sq + 9) / 3));
        sP.crouch = 2.2 + 2.6 * b; sP.chestPop = 2.6 * b; sP.hipX = 5 * sw; sP.tilt = -5 * sw;
        sP.laU = -68 + 18 * sw; sP.laE = -116 + 26 * sw; sP.raU = 68 + 18 * sw; sP.raE = 116 + 26 * sw;
        sP.lfx = -14; sP.rfx = 14; sP.mouth = .75;
      } else if (sq < 14) {
        // 산타 센터 + 루돌프 좌우 칼군무 팝핀 (-6 ~ 14, 20박)
        phaseLabel = 'trio-popping';
        sOp = 1;
        const d = sq + 6;
        if (d < 18.5) {
          Object.assign(sP, trioPose(d, ph));
          sHop = sP.hop;
        }
        else {
          // 헤드스핀 직전 낮은 코일 자세
          const u = sm((d - 18.5) / 1.5);
          sP.crouch = lerp(2.5, 9.5, u); sP.chestPop = -1.5; sP.yaw = -.3 * u;
          sP.laU = lerp(-40, -110, u); sP.laE = lerp(-70, -148, u);
          sP.raU = lerp(40, 110, u); sP.raE = lerp(70, 148, u);
          sP.lfx = -17; sP.rfx = 17; sP.brow = -10; sP.mouth = .8;
        }
      } else if (sq < 26) {
        // 클라이막스 — 산타 입체 3D 헤드스핀! (14 ~ 26, 12박)
        phaseLabel = 'santa-headspin';
        sOp = 1;
        const c = sq - 14;
        if (c < 1.2) {
          // 물구나무 진입
          const u = sm(c / 1.2);
          sInv = 180 * u; sHop = 16 * Math.sin(Math.PI * u); sP.yaw = .45 * u;
          sP.laU = lerp(-110, -138, u); sP.laE = lerp(-148, -162, u);
          sP.raU = lerp(110, 138, u); sP.raE = lerp(148, 162, u);
          sP.lfx = lerp(-16, -24, u); sP.rfx = lerp(16, 24, u); sP.spark = .7;
        } else if (c < 9.8) {
          // 벌린 다리를 접을 때 가속하고 착지 전에 감속해 정면에서 멈춘다.
          const u = (c-1.2)/8.6, tuck = sm((u-.37)/.28);
          const turns = 8 - .45/(2*Math.PI);
          const phase = u*u*(2-u*u);
          sInv = 180; sSpin = 1;
          sP.yaw = .45 + 2*Math.PI*turns*phase;
          sP.tilt = 4*Math.sin(sP.yaw)*Math.sin(Math.PI*u);
          sP.hipX = 3*Math.sin(sP.yaw)*Math.sin(Math.PI*u);
          const lift = sm(u/.12);
          sP.laU = lerp(-138,lerp(-82,-38,tuck),lift); sP.laE = lerp(-162,lerp(42,86,tuck),lift);
          sP.raU = -sP.laU; sP.raE = -sP.laE;
          const open = sm(u/.14)*(1-tuck), plant = sm((u-.88)/.12);
          sP.lfx = lerp(-24-17*open,-24,tuck); sP.lfy = -8+3*tuck;
          sP.rfx = lerp(24+17*open,16,tuck); sP.rfy = -8+11*tuck;
          sP.laU = lerp(sP.laU,-120,plant); sP.laE = lerp(sP.laE,-140,plant);
          sP.raU = lerp(sP.raU,120,plant); sP.raE = lerp(sP.raE,140,plant);
          sP.crouch = lerp(.2, 3.0, tuck); sP.brow = -8; sP.mouth = .95; sP.spark = 1;
        } else {
          // 킵업 스프링 점프 → 비보이 팔짱 프리즈 착지!
          const u = (c - 9.8) / 2.2, flipUp = sm(Math.min(1, u / .52)), lock = sm((u - .48) / .24);
          sInv = 180 * (1 - flipUp); sHop = 28 * Math.sin(Math.PI * Math.min(1, u / .58)) * (1 - lock * .85);
          sP.yaw = -.24 * lock; sP.tilt = -7 * lock;
          sP.crouch = 2.0 + 4.8 * lock * Math.exp(-Math.max(0, u - .52) * 5);
          sP.chestPop = 4.6 * lock;
          sP.laU = lerp(-120, -44, lock); sP.laE = lerp(-140, 88, lock);
          sP.raU = lerp(120, 44, lock); sP.raE = lerp(140, -88, lock);
          sP.lfx = lerp(-24,-17,flipUp); sP.lfy = -5*(1-flipUp); sP.rfx = lerp(16,17,flipUp); sP.rfy = 3*(1-flipUp); sP.brow = -10 * lock; sP.mouth = .85; sP.spark = Math.exp(-Math.max(0, u - .5) * 3);
        }
      } else if (sq < 29) {
        // 산타가 썰매 좌석으로 멋지게 점프 탑승!
        phaseLabel = 'board-sleigh';
        const u = sm((sq - 26) / 3);
        sOp = 1; sSeated = sm((u - .52) / .42);
        sx = lerp(CX, PARK_X + 16, u);
        syPos = lerp(GY, GY - 24, u);
        sHop = 78 * Math.sin(Math.PI * u);
        sScale = lerp(1.12, .96, u);
        sP.yaw = u < .6 ? -.85 : lerp(-.85, .68, sm((u - .6) / .4));
        sP.laU = 38; sP.laE = 72; sP.raU = lerp(44, -142, u); sP.raE = lerp(-88, -158 + 20 * Math.sin(ph * Math.PI * 3), u);
        sP.mouth = .92; sP.pomSide = -1;
      } else if (sq < 39.5) {
        // 눈썰매 타고 함박눈 내리는 하늘로 날아가며 손 흔들기!
        phaseLabel = 'sky-flight';
        sOp = 1; sSeated = 1; sScale = .96;
        sP.yaw = .68; sP.tilt = -4; sP.crouch = 1.5; sP.mouth = .95; sP.pomSide = -1; sP.wind = 1.3;
        // 왼손은 황금 고삐, 오른손은 관중에게 힘차게 인사!
        sP.laU = 42; sP.laE = 74;
        const wv = Math.sin(ph * Math.PI * 3.5);
        sP.raU = -142 + 16 * wv; sP.raE = -156 + 34 * wv;
      } else {
        phaseLabel = 'blizzard-finale';
        sOp = 0; sSeated = 1;
      }

      // ── 2. 눈썰매 위치 & 각도 ──
      let slX = PARK_X, slY = GY - 12, slRot = 0, slScale = .92, slOp = 0, slAir = 0;
      let flightU = -1;
      if (sq >= -14 && sq < -8) {
        // 루돌프가 왼쪽에서 눈썰매를 끌고 등장
        const u = sm((sq + 14) / 6);
        slX = lerp(-340, PARK_X, u); slY = GY - 12; slOp = sm(u * 6); slScale = .92;
      } else if (sq >= -8 && sq < 29) {
        // 왼쪽 무대 옆에 깔끔하게 정차 (산타 센터 · 헤드스핀 시야를 가리지 않는다)
        slX = PARK_X; slY = GY - 12; slOp = 1; slScale = .92;
      } else if (sq >= 29 && sq < 39.5) {
        // 함박눈 하늘로 상승 비행 → 화면 우상단 밖으로 퇴장!
        flightU = (sq - 29) / 10;
        const pt = sleighFlightPos(flightU);
        slX = pt.x; slY = pt.y; slRot = sleighFlightRot(flightU) * .68;
        slOp = 1; slScale = lerp(.92, .80, clamp(flightU, 0, 1));
        slAir = clamp(flightU * 3, 0, 1);
      }

      // 썰매 내부 산타 레이어 전환 (탑승 시 썰매 옆판 안쪽으로, 무대에서는 바깥으로)
      const wantInSleigh = sSeated >= .55;
      if (wantInSleigh !== santaInSleigh) {
        santaInSleigh = wantInSleigh;
        if (wantInSleigh) sleigh.seatSlot.appendChild(santa.g);
        else stageSvg.appendChild(santa.g);
      }

      sleigh.g.setAttribute('opacity', (slOp * master).toFixed(3));
      sleigh.g.setAttribute('transform', `translate(${slX.toFixed(1)} ${slY.toFixed(1)}) rotate(${slRot.toFixed(1)}) scale(${slScale.toFixed(3)})`);
      sleigh.shd.setAttribute('opacity', (.34 * (1 - slAir)).toFixed(2));

      // 산타 렌더 적용 (썰매 좌석 위 상반신 · 얼굴 · 손인사가 또렷하게 드러나는 높이!)
      if (santaInSleigh) {
        santa.g.setAttribute('opacity', (sOp * master).toFixed(3));
        santa.g.setAttribute('transform', `translate(16 -14) scale(.96)`);
      } else {
        const sKy = sScale * (1 - env * .035 * mix), sKx = sScale * (1 + env * .02 * mix);
        santa.g.setAttribute('opacity', (sOp * master).toFixed(3));
        santa.g.setAttribute('transform', `translate(${sx.toFixed(1)} ${(syPos - sHop).toFixed(1)}) scale(${sKx.toFixed(3)} ${sKy.toFixed(3)})`);
      }
      santa.render(Object.assign({}, sP, { inv: sInv, spin: sSpin, seated: sSeated, hop: sHop, env: env * mix, ph }));

      // ── 3. 루돌프 2마리 (입장 마구 질주 → 양옆 칼군무 팝핀 → 하이프 응원 → 마구 결속 → 하늘 비상) ──
      const harnessPts = [];
      let showReins = false;
      rudolphs.forEach((rd, idx) => {
        const sideSign = idx === 0 ? -1 : 1;   // 0 = 왼쪽 루돌프, 1 = 오른쪽 루돌프
        const danceX = CX + sideSign * (sq >= 13 && sq < 26 ? 162 : 134);
        const danceY = GY + 4;
        let rx = danceX, ry = danceY, rHop = 0, rScale = 1.12, rOp = 0, rRot = 0;
        let rP = { quad: 0, yaw: 0, tilt: 0, hipX: 0, crouch: 1.5, chestPop: 0, hdx: 0, hdy: 0, hdTilt: 0, laU: -36, laE: -64, raU: 36, raE: 64, lfx: -13, lfy: 0, rfx: 13, rfy: 0, brow: -5, tailWag: 6 * Math.sin(ph * Math.PI), galPhase: 0, airGal: false, airShadow: 1 };

        if (sq < -14) {
          rOp = 0;
        } else if (sq < -8) {
          // 썰매 끌고 왼쪽에서 활기차게 질주 입장! (썰매 앞코와 겹치지 않는 여유 간격)
          const u = sm((sq + 14) / 6);
          const leadOff = idx === 0 ? 142 : 232;
          rx = slX + leadOff; ry = GY + (idx === 0 ? 5 : -4);
          rOp = sm(u * 6); rP.quad = 1; rP.yaw = 1.48;
          rP.galPhase = ph * Math.PI * 2.4 + idx * 1.1;
          rHop = Math.abs(Math.sin(rP.galPhase * .5)) * 10 * (1 - sm((u - .82) / .18));
          showReins = true;
        } else if (sq < -6) {
          // 썰매 정차 → 루돌프 두 마리가 양옆 칼군무 자리로 깡충 포진 + 이족 기립!
          const u = sm((sq + 8) / 2);
          const startX = PARK_X + (idx === 0 ? 142 : 232), startY = GY + (idx === 0 ? 5 : -4);
          rx = lerp(startX, danceX, u); ry = lerp(startY, danceY, u);
          rHop = 34 * Math.sin(Math.PI * u);
          rOp = 1; rP.quad = 1 - sm(u * 1.35); rP.yaw = lerp(idx === 0 ? .8 : 1.3, 0, sm((u - .35) / .65));
          rP.galPhase = ph * Math.PI * 2.5 + idx;
        } else if (sq < 14) {
          // 산타 센터 + 루돌프 양옆 100% 칼군무 팝핀!
          rOp = 1; rP.quad = 0;
          const d = sq + 6;
          let dp;
          if (d < 18.5) dp = trioPose(d, ph);
          else {
            // 클라이막스 예고 — 좌우로 살짝 벌리며 중앙 산타를 향해 하이프 포즈!
            const u = sm((d - 18.5) / 1.5);
            rx = lerp(CX + sideSign * 134, CX + sideSign * 162, u);
            dp = { yaw: -sideSign * .42 * u, tilt: sideSign * 8 * u, hipX: sideSign * 4 * u, crouch: 3.2, chestPop: 3.8, hdx: 0, hdy: 0, hdTilt: sideSign * 8 * u,
              laU: sideSign > 0 ? -122 : -46, laE: sideSign > 0 ? -144 : 78, raU: sideSign < 0 ? 122 : 46, raE: sideSign < 0 ? 144 : -78, lfx: -14, lfy: 0, rfx: 14, rfy: 0, hop: 12 * Math.sin(Math.PI * u), brow: -7 };
          }
          Object.assign(rP, dp); rHop = dp.hop || 0;
        } else if (sq < 26) {
          // 산타 헤드스핀 클라이막스 동안 양옆 하이프 응원 + 마지막 프리즈 동기화!
          rOp = 1; rP.quad = 0;
          const c = sq - 14;
          if (c < 10.6) {
            const dp = poppingPose('hype', c, idx, sideSign, ph);
            Object.assign(rP, dp); rHop = dp.hop;
          } else {
            // 산타 킵업 착지와 동시에 삼인조 히어로 프리즈!
            const lock = sm((c - 10.6) / .5);
            rP.yaw = -sideSign * .28 * lock; rP.tilt = -sideSign * 7 * lock; rP.crouch = 2.5 + 3 * lock; rP.chestPop = 4.2 * lock;
            rP.laU = -44; rP.laE = 88; rP.raU = 44; rP.raE = -88; rP.lfx = -15; rP.rfx = 15; rP.brow = -9;
          }
        } else if (sq < 29) {
          // 썰매 앞 마구 자리로 힘차게 점프 이동 & 사족 변신!
          const u = sm((sq - 26) / 3);
          const targetX = PARK_X + (idx === 0 ? 142 : 232), targetY = GY + (idx === 0 ? 5 : -4);
          rx = lerp(CX + sideSign * 162, targetX, u); ry = lerp(danceY, targetY, u);
          rHop = 34 * Math.sin(Math.PI * u);
          rOp = 1; rP.quad = sm((u - .25) / .65); rP.yaw = lerp(0, 1.48, u);
          rP.galPhase = ph * Math.PI * 2.8 + idx * 1.1;
          if (u > .72) showReins = true;
        } else if (sq < 39.5) {
          // 눈썰매를 끌고 함박눈 밤하늘로 힘차게 비상!
          const leadU = flightU + (idx === 0 ? .098 : .168);
          const pt = sleighFlightPos(leadU);
          rx = pt.x; ry = pt.y + (idx === 0 ? 8 : -8);
          rRot = sleighFlightRot(leadU) * .68;
          rScale = lerp(1.12, .94, clamp(flightU, 0, 1));
          rOp = 1; rP.quad = 1; rP.yaw = 1.48;
          rP.galPhase = ph * Math.PI * 3.1 + idx * 1.35;
          rP.airGal = true; rP.airShadow = 1 - slAir;
          rHop = Math.sin(rP.galPhase) * 6;
          showReins = true;
        }

        const kY = rScale * (1 - env * .04 * mix), kX = rScale * (1 + env * .025 * mix);
        rd.g.setAttribute('opacity', (rOp * master).toFixed(3));
        rd.g.setAttribute('transform', `translate(${rx.toFixed(1)} ${(ry - rHop).toFixed(1)}) rotate(${rRot.toFixed(1)}) scale(${kX.toFixed(3)} ${kY.toFixed(3)})`);
        const hp = rd.render(Object.assign({}, rP, { env: env * mix, ph }));
        // 고삐 연결 월드 좌표 계산
        const rad = rRot * D2R, cR = Math.cos(rad), sR = Math.sin(rad);
        const hxW = rx + (hp.harnessX * kX * cR - hp.harnessY * kY * sR);
        const hyW = (ry - rHop) + (hp.harnessX * kX * sR + hp.harnessY * kY * cR);
        harnessPts.push({ x: hxW, y: hyW });
      });

      // 황금 고삐 (썰매 앞코 ↔ 루돌프 2마리 마구)
      if (showReins && slOp > .05 && harnessPts.length === 2) {
        const rad = slRot * D2R, cR = Math.cos(rad), sR = Math.sin(rad);
        const ax = slX + (66 * slScale * cR - (-40) * slScale * sR);
        const ay = slY + (66 * slScale * sR + (-40) * slScale * cR);
        reinsG.setAttribute('opacity', (.92 * slOp * master).toFixed(3));
        reinLines.forEach((ln, idx) => {
          const p = harnessPts[idx];
          const mx = (ax + p.x) * .5, my = (ay + p.y) * .5 + 14;
          ln.setAttribute('d', `M${ax.toFixed(1)} ${ay.toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
        });
      } else {
        reinsG.setAttribute('opacity', '0');
      }

      // ── 4. 함박눈 강도 (입장 시 은은히 → 춤 동안 풍성하게 → 이륙·마무리에 펑펑 폭설!) ──
      let snowDensity = 0;
      if (sq < -30) snowDensity = lerp(.16, .48, sm((sq + 36) / 6));
      else if (sq < 14) snowDensity = lerp(.48, .72, sm((sq + 30) / 44));
      else if (sq < 28) snowDensity = lerp(.72, .96, sm((sq - 14) / 14));
      else if (sq < 35) snowDensity = lerp(.96, 1.72, sm((sq - 28) / 7));
      else snowDensity = 1.85;
      snowDensity *= master;
      window.sdgGlobe?.snow?.(master);

      const timeSec = ph * .4;   // 150 BPM 기준 연속 시각 (스크럽해도 결정론적!)
      const gust = sq >= 28 ? (.62 + .42 * Math.sin(timeSec * .9)) : (.22 * Math.sin(timeSec * .6));
      const swirlInfo = sSpin > .3 ? { x: sx, y: syPos - 42, power: sSpin * master } : null;
      const trailInfo = flightU >= 0 && flightU < 1.25 ? { active: true, fn: sleighFlightPos, uEnd: flightU, alpha: master } : null;

      drawSnowLayer(ctxBack, backFlakes, snowDensity, timeSec, gust, swirlInfo, trailInfo);
      drawSnowLayer(ctxFront, frontFlakes, snowDensity * 1.06, timeSec + .15, gust * 1.18, swirlInfo, null);

      lastState = { phase: phaseLabel, sq: +sq.toFixed(2), snow: +snowDensity.toFixed(2), santa: { x: +sx.toFixed(0), y: +syPos.toFixed(0), inv: +sInv.toFixed(0), spin: sSpin, seated: +sSeated.toFixed(2) }, sleigh: { x: +slX.toFixed(0), y: +slY.toFixed(0), op: +slOp.toFixed(2) } };
      return { dim: master, treeGrow: 0, liftTrees: false, carolActive: false };
    }

    return {
      layers: [treeSnowCv, bgSvg, starSvg, ...(iceCastle.layers || []), iceCastleSvg, snowBackCv, stageSvg, snowFrontCv, greetingSvg, ...(scissor ? [scissor.canvas] : [])],
      update,
      onBassKick,
      hide: hideAll,
      state: () => lastState
    };
  };
})();
