/* 1쪽 표지 웨비나 판 크리스마스 피날레(2026-12-07 사용자 지시).
   정필수-EIA-AI동향_웨비나.html 에서만 싣는다 — 원본 덱(정필수-EIA-AI동향_원본.html)의 다람쥐 · 소나무 인간 연출은 그대로 둔다.
   이야기 (COVER_BEAT 박자 시간표 기준, sq = 독무 기준 박, 1박 = 0.4초, 1마디 = 8박 = 3.2초):
     -36 ~ -32박 (52.8~54.4초)  겨울 밤하늘과 눈 무대가 서서히 열리며 첫 함박눈이 내리기 시작한다
     -32 ~ -28박 (54.4~56.0초)  산타할아버지가 오른쪽 눈보라 속에서 스웨거 스텝으로 중앙 무대에 등장
     -28 ~ -14박 (56.0~61.6초)  산타 단독 팝핀댄스 — 프레즈노 히트 · 토이맨 로봇 · 부갈루 웨이브 · 루돌프 호출 포즈
     -14 ~  -6박 (61.6~64.8초)  루돌프 2마리가 선물 가득한 눈썰매를 끌고 왼쪽에서 입장 → 썰매 정차, 루돌프 좌우 포진
      -6 ~  14박 (64.8~72.8초)  산타 센터 + 루돌프 양옆 칼군무 팝핀 — 프레즈노 · 토이맨 · 킹터팅 · 3인 도미노 웨이브 · 스트로브 히트
      14 ~  26박 (72.8~77.6초)  클라이막스 — 산타 입체 3D 헤드스핀(와이드 V-스플릿 → 피겨4 가속 스핀 → 킵업 프리즈), 루돌프 양옆 하이프 응원
      26 ~  39박 (77.6~82.8초)  산타가 썰매에 올라타고 루돌프 2마리가 끄는 눈썰매가 황금 별빛을 뿌리며 함박눈 쏟아지는 밤하늘로 비상, 화면 밖으로 퇴장
      39 ~  48박 (82.8~86.4초)  함박눈이 펑펑 쏟아지는 겨울 밤하늘로 마무리 (루프 직전 부드럽게 정리)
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
    const bodyG = el('g', {}, po);
    const headG = el('g', {}, po);
    const limbFront = el('g', {}, po);
    const fxG = el('g', {}, g);

    // 헤드스핀/팝핀 스파크 파티클 10개
    const sparks = Array.from({ length: 10 }, (_, i) => el('path', {
      d: i % 2 ? 'M0-4.5L1.3-1.3L4.5 0L1.3 1.3L0 4.5L-1.3 1.3L-4.5 0L-1.3-1.3Z' : 'M-2.8 0A2.8 2.8 0 1 0 2.8 0A2.8 2.8 0 1 0 -2.8 0',
      fill: i % 3 === 0 ? '#fff3a8' : i % 2 ? '#ffffff' : '#9ee8ff', opacity: '0'
    }, fxG));

    // 다리 (빨간 바지 + 흰 털 발목 + 검정 겨울 부츠)
    const mkLeg = sgn => {
      const lg = el('g', {}, limbFront);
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

    function render(P) {
      const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
      const bx = P.hipX, by = -52 + P.crouch * 1.45;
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

      // 앞뒤 깊이 정렬
      [legL, legR].forEach(lg => {
        const wf = lg.sgn * sy >= -.1;
        if (wf !== lg.front) { lg.front = wf; (wf ? limbFront : limbBack).appendChild(lg.g); }
      });
      [armL, armR].forEach(ag => {
        const wf = ag.sgn * sy >= -.08;
        if (wf !== ag.front) { ag.front = wf; (wf ? limbFront : limbBack).appendChild(ag.g); }
      });

      // 두 다리 (썰매 탑승 시 숨김)
      const showLegs = P.seated < .65;
      const drawLeg = (lg, fx0, fy0) => {
        lg.g.setAttribute('display', showLegs ? '' : 'none');
        if (!showLegs) return;
        const ox = bx + lg.sgn * 10.2 * cy, oy = by + 16;
        const fx = fx0 * (Math.abs(cy) * .68 + .32) + sy * (Math.abs(cy) < .4 ? fx0 * .45 : 0);
        const fy = fy0 - 5.5;
        const bend = Math.abs(sy) > .38 ? -Math.sign(sy) * .78 : lg.sgn * .46;
        const [kx, ky, ex, ey] = ik2(ox, oy, fx, fy, 19.5, 19.5, bend);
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
        const projX = P.spin > .2 ? (Math.abs(cy) * .7 + .3) : 1;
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
      hatCone.setAttribute('d', `M-15.2-8.2C-10-25 4-32 ${tipX.toFixed(1)} ${tipY.toFixed(1)}C${(tipX * .45 + 12).toFixed(1)} -22 15.2-15 15.2-8.2Z`);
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
        const wf = q > .5 ? ag.sgn > 0 : ag.sgn * sy >= -.08;
        if (wf !== ag.front) { ag.front = wf; (wf ? limbFront : limbBack).appendChild(ag.g); }
      });

      // 몸통 (이족: 세로 원통 / 사족: 가로로 뻗은 날렵한 사슴 몸통)
      const dir = sy >= 0 ? 1 : -1;
      const trx = lerp(13.5 - .8 * Math.abs(sy) + P.chestPop * .35, 25.5, q);
      const try0 = lerp(18.2 - P.crouch * .3 + P.chestPop * .25, 13.5, q);
      torso.setAttribute('cx', bx.toFixed(1)); torso.setAttribute('cy', by.toFixed(1));
      torso.setAttribute('rx', trx.toFixed(1)); torso.setAttribute('ry', try0.toFixed(1));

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

      // 뒷다리 (이족: 2관절 IK 팝핀 / 사족: 힘찬 질주 도약)
      const drawHind = (lg, fx0, fy0) => {
        if (q > .5) {
          const phase = (P.galPhase || 0) + (lg.sgn > 0 ? .22 : 0);
          const sw = Math.sin(phase), cw = Math.cos(phase);
          const ox = bx - dir * 16 + lg.sgn * 2, oy = by + 6;
          const fx = ox + dir * (-8 + 19 * sw), fy = Math.min(0, -10 + 14 * Math.max(0, cw) - (P.airGal ? 9 : 0));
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
        if (q > .5) {
          const phase = (P.galPhase || 0) + Math.PI * .78 + (ag.sgn > 0 ? .24 : 0);
          const sw = Math.sin(phase), cw = Math.cos(phase);
          const ox = bx + dir * 15 + ag.sgn * 2, oy = by + 4;
          const fx = ox + dir * (6 + 21 * sw), fy = Math.min(0, -11 + 15 * Math.max(0, cw) - (P.airGal ? 12 : 0));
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

  /* ── 메인 크리스마스 피날레 컨트롤러 ────────────────────────────────────────────────── */
  window.createCoverChristmas = function createCoverChristmas(ctx) {
    const { sec, so, NS, NB } = ctx;
    const W = 1600, H = 900;
    const PRE = 4 * NB;   // 32박 (54.44초, 17마디 시작)

    // 4개 층: (1) 겨울 밤하늘 & 조명 SVG(z=5) · (2) 원경 함박눈 + 별빛 궤적 Canvas(z=5) · (3) 캐릭터 & 눈썰매 SVG(z=6) · (4) 근경 함박눈 Canvas(z=7)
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
    const mkCanvas = z => {
      const c = document.createElement('canvas');
      c.width = W; c.height = H;
      c.className = 'cv-grove cv-xmas-snow';
      c.setAttribute('aria-hidden', 'true');
      Object.assign(c.style, { zIndex: z, overflow: 'hidden', display: 'none' });
      sec.appendChild(c);
      return c;
    };

    const bgSvg = mkSvg(5);
    const snowBackCv = mkCanvas(5);
    const stageSvg = mkSvg(6);
    const snowFrontCv = mkCanvas(7);
    const ctxBack = snowBackCv.getContext('2d');
    const ctxFront = snowFrontCv.getContext('2d');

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
    <g class="xm-stars" opacity="0"></g>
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
    const starsG = bgSvg.querySelector('.xm-stars');
    const spotEl = bgSvg.querySelector('.xm-spot');
    const driftEl = bgSvg.querySelector('.xm-drift');

    // 밤하늘 반짝이는 별 36개
    let starSd = 20261217;
    const sRnd = () => ((starSd = (starSd * 16807) % 2147483647) / 2147483647);
    const stars = Array.from({ length: 36 }, () => {
      const x = 40 + sRnd() * 1520, y = 24 + sRnd() * 440, r = 1.1 + sRnd() * 2.1, ph0 = sRnd() * 6.28;
      const e = svgEl(NS, 'circle', { cx: x.toFixed(1), cy: y.toFixed(1), r: r.toFixed(1), fill: sRnd() > .3 ? '#ffffff' : '#ffeaa0' }, starsG);
      return { e, ph0 };
    });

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
      const giant = isFront && idx % 4 === 0;
      const big = isFront && idx % 2 === 0;
      const crystal = isFront && idx % 7 === 0;
      return {
        x0: fRnd() * (W + 180) - 90,
        y0: fRnd() * (H + 140) - 70,
        r: isFront ? (giant ? 12.0 + fRnd() * 11.5 : big ? 7.2 + fRnd() * 6.5 : 4.2 + fRnd() * 4.5) : (2.2 + fRnd() * 5.2),
        vy: isFront ? (92 + fRnd() * 88) : (46 + fRnd() * 54),
        vx: -20 - fRnd() * 38,
        swayAmp: isFront ? (24 + fRnd() * 42) : (12 + fRnd() * 24),
        swayFreq: .55 + fRnd() * .95,
        ph: fRnd() * Math.PI * 2,
        rotSpd: (fRnd() - .5) * 1.4,
        alpha: isFront ? (.72 + fRnd() * .28) : (.38 + fRnd() * .44),
        threshold: (idx / count) * 1.38,
        crystal
      };
    });
    const backFlakes = mkFlakes(280, false);
    const frontFlakes = mkFlakes(260, true);

    // 눈송이 그리기: 큰 함박눈(부드러운 솜송이 광채) + 6각 눈결정 혼합
    function drawCrystal(c, r) {
      c.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = k * Math.PI / 3, ca = Math.cos(a), sa = Math.sin(a);
        c.moveTo(0, 0); c.lineTo(ca * r, sa * r);
        const bx = ca * r * .58, by = sa * r * .58;
        c.moveTo(bx, by); c.lineTo(bx + Math.cos(a + .65) * r * .34, by + Math.sin(a + .65) * r * .34);
        c.moveTo(bx, by); c.lineTo(bx + Math.cos(a - .65) * r * .34, by + Math.sin(a - .65) * r * .34);
      }
      c.stroke();
    }

    function drawSnowLayer(c, flakes, density, timeSec, gust, swirlInfo, trailInfo) {
      c.clearRect(0, 0, W, H);
      // 썰매 비행 시 황금 별빛 마법 궤적 (원경 레이어)
      if (trailInfo && trailInfo.active) {
        const { fn, uEnd } = trailInfo;
        c.save();
        for (let k = 0; k < 72; k++) {
          const u = uEnd - k * .008;
          if (u < 0 || u > 1.08) continue;
          const pt = fn(u), fade = (1 - k / 72) * trailInfo.alpha;
          const jx = Math.sin(k * 7.3 + timeSec * 5) * (8 + k * .6);
          const jy = Math.cos(k * 5.1 + timeSec * 4) * (6 + k * .5);
          const rad = (6.2 - k * .072) * (1 + .28 * Math.sin(timeSec * 12 + k));
          if (rad <= .4) continue;
          const grad = c.createRadialGradient(pt.x + jx, pt.y + jy, 0, pt.x + jx, pt.y + jy, rad * 2.6);
          grad.addColorStop(0, `rgba(255,252,220,${(fade * .98).toFixed(3)})`);
          grad.addColorStop(.45, `rgba(255,216,96,${(fade * .64).toFixed(3)})`);
          grad.addColorStop(1, 'rgba(255,212,92,0)');
          c.fillStyle = grad;
          c.beginPath(); c.arc(pt.x + jx, pt.y + jy, rad * 2.6, 0, Math.PI * 2); c.fill();
        }
        c.restore();
      }
      if (density <= .01) return;

      const wrapW = W + 180, wrapH = H + 140;
      const fallBoost = 1 + .52 * Math.max(0, density - .65);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const show = clamp((density - f.threshold) * 2.8, 0, 1);
        if (show <= .01) continue;
        let x = ((f.x0 + (f.vx - gust * 46) * timeSec + Math.sin(timeSec * f.swayFreq + f.ph) * f.swayAmp) % wrapW + wrapW) % wrapW - 90;
        let y = ((f.y0 + f.vy * fallBoost * timeSec) % wrapH + wrapH) % wrapH - 70;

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
        const a = f.alpha * show;
        if (f.crystal && r > 7.5) {
          c.save();
          c.translate(x, y); c.rotate(timeSec * f.rotSpd + f.ph);
          c.strokeStyle = `rgba(255,255,255,${(a * .92).toFixed(3)})`;
          c.lineWidth = Math.max(1.2, r * .13); c.lineCap = 'round';
          drawCrystal(c, r * 1.04);
          c.restore();
        } else {
          // 푹신한 솜송이 함박눈 (밝은 코어 + 뽀송한 바깥 광채)
          const g2 = c.createRadialGradient(x, y, 0, x, y, r);
          g2.addColorStop(0, `rgba(255,255,255,${a.toFixed(3)})`);
          g2.addColorStop(.56, `rgba(244,251,255,${(a * .86).toFixed(3)})`);
          g2.addColorStop(1, 'rgba(225,242,255,0)');
          c.fillStyle = g2;
          c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill();
        }
      }
    }

    // 공통 팝핀 자세 계산기 (산타 센터 + 루돌프 좌우가 정확히 같은 각도로 칼군무!)
    function poppingPose(phaseBar, c, sideIndex, sideSign, ph) {
      let yaw = 0, tilt = 0, hipX = 0, crouch = 1.4, chestPop = 0, hdx = 0, hdy = 0, hdTilt = 0;
      let laU = -36, laE = -64, raU = 36, raE = 64, lfx = -13, lfy = 0, rfx = 13, rfy = 0, hop = 0, brow = -6, mouth = .35, spark = 0;

      if (phaseBar === 'fresno') {
        // 프레즈노 히트 & 락 (매 박 칼각 정지 + 미세 팝 떨림)
        const n = Math.floor(c), f = c - n, e = 1 - Math.exp(-f * 24), pop = Math.exp(-f * 10) * Math.sin(f * 54);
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
        const st = Math.min(7, Math.floor(c * 2)), f = c * 2 - st, e = 1 - Math.exp(-f * 28), pop = Math.exp(-f * 12) * Math.sin(f * 58);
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
        const st = Math.min(7, Math.floor(c * 2)), f = c * 2 - st, e = 1 - Math.exp(-f * 28), pop = Math.exp(-f * 11) * Math.sin(f * 56);
        const A = TUT[(st + 7) % 8], B2 = TUT[st];
        laU = lerp(A[0], B2[0], e); laE = lerp(A[1], B2[1], e) + 4.5 * pop;
        raU = lerp(A[2], B2[2], e); raE = lerp(A[3], B2[3], e) - 4.5 * pop;
        tilt = lerp(A[4], B2[4], e); hdx = lerp(A[5], B2[5], e) + 1.4 * pop;
        crouch = 2.2 + lerp(A[6], B2[6], e); chestPop = 3.4 * Math.exp(-f * 9);
        hipX = (st % 2 ? 5.5 : -5.5) * e; lfx = -15; rfx = 15; brow = -8;
      } else if (phaseBar === 'wave') {
        // 3인 연결 도미노 일렉트릭 웨이브 (왼 루돌프 → 센터 산타 → 오른 루돌프!)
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

      return { yaw, tilt, hipX, crouch, chestPop, hdx, hdy, hdTilt, laU, laE, raU, raE, lfx, lfy, rfx, rfy, hop, brow, mouth, spark };
    }

    // 썰매 하늘 비행 궤적 (u = 0..1 : 정차 자리 → 중앙 상공 → 지구본 너머 오른쪽 위 화면 밖으로 장엄하게 상승!)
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

    let active = false, lastState = null;

    function hideAll() {
      if (!active) return;
      active = false;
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
      if (santaInSleigh) { stageSvg.appendChild(santa.g); santaInSleigh = false; }
      lastState = null;
    }

    function update(sq, sLen, ph, env, shake, bass, mix, now) {
      // 활성화 구간: sq = -36 (52.84초) ~ +48 (86.44초 곡 끝)
      const inWindow = sq > -PRE - 4.2 && sq < 48.2 && mix > .02;
      if (!inWindow) { hideAll(); return 0; }
      if (!active) {
        active = true;
        snowBackCv.style.display = '';
        snowFrontCv.style.display = '';
      }

      // 루프 직전(sq > 45.8, t > 85.56초) 부드러운 정리 + 시작 4박 페이드인
      const fadeIn = sm((sq + PRE + 4) / 4);
      const fadeOut = sq > 45.8 ? 1 - sm((sq - 45.8) / 2.2) : 1;
      const master = fadeIn * fadeOut * mix;

      // 밤하늘 어둠 · 눈 언덕 · 스포트라이트
      const nightDepth = sq < 28 ? lerp(.64, .74, sm((sq + 14) / 28)) : lerp(.74, .82, sm((sq - 28) / 10));
      skyEl.setAttribute('opacity', (nightDepth * master).toFixed(3));
      starsG.setAttribute('opacity', (.85 * master).toFixed(3));
      stars.forEach(st => st.e.setAttribute('opacity', (.45 + .55 * Math.sin(ph * 1.4 + st.ph0)).toFixed(2)));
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
        if (d < 4) { sP = Object.assign(sP, poppingPose('fresno', d, 1, 0, ph)); }
        else if (d < 8) { sP = Object.assign(sP, poppingPose('toyman', d - 4, 1, 0, ph)); sHop = sP.hop; }
        else if (d < 12) { sP = Object.assign(sP, poppingPose('tut', d - 8, 1, 0, ph)); }
        else if (d < 14.5) { sP = Object.assign(sP, poppingPose('wave', d - 12, 1, 0, ph)); }
        else if (d < 16.5) { sP = Object.assign(sP, poppingPose('strobe', d - 14.5, 1, 0, ph)); sHop = sP.hop; }
        else if (d < 18.5) { sP = Object.assign(sP, poppingPose('fresno', d - 16.5, 1, 0, ph)); }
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
          // 3D 원통 부피 그대로 360° 고속 회전! (전반 와이드 V-스플릿 1.25바퀴/박 → 후반 피겨4 가속 2.15바퀴/박!)
          const u = c - 1.2, tuck = sm((c - 5.6) / .9);
          sInv = 180; sSpin = 1; sHop = 0;
          sP.yaw = .45 + 2 * Math.PI * (1.25 * Math.min(u, 4.4) + 2.15 * Math.max(0, u - 4.4));
          sP.laU = lerp(-82, -38, tuck); sP.laE = lerp(42, 86, tuck);
          sP.raU = lerp(82, 38, tuck); sP.raE = lerp(-42, -86, tuck);
          sP.lfx = lerp(-30, -9, tuck); sP.lfy = lerp(-6, -12, tuck);
          sP.rfx = lerp(30, 17, tuck); sP.rfy = lerp(-6, 5, tuck);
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
          sP.lfx = -17; sP.rfx = 17; sP.brow = -10 * lock; sP.mouth = .85; sP.spark = Math.exp(-Math.max(0, u - .5) * 3);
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
          const pIdx = idx === 0 ? 0 : 2;   // 도미노 웨이브 순서: 0(왼 루돌프) → 1(센터 산타) → 2(오른 루돌프)
          let dp;
          if (d < 4) dp = poppingPose('fresno', d, pIdx, sideSign, ph);
          else if (d < 8) dp = poppingPose('toyman', d - 4, pIdx, sideSign, ph);
          else if (d < 12) dp = poppingPose('tut', d - 8, pIdx, sideSign, ph);
          else if (d < 14.5) dp = poppingPose('wave', d - 12, pIdx, sideSign, ph);
          else if (d < 16.5) dp = poppingPose('strobe', d - 14.5, pIdx, sideSign, ph);
          else if (d < 18.5) dp = poppingPose('fresno', d - 16.5, pIdx, sideSign, ph);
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

      const timeSec = ph * .4;   // 150 BPM 기준 연속 시각 (스크럽해도 결정론적!)
      const gust = sq >= 28 ? (.62 + .42 * Math.sin(timeSec * .9)) : (.22 * Math.sin(timeSec * .6));
      const swirlInfo = sSpin > .3 ? { x: sx, y: syPos - 42, power: sSpin * master } : null;
      const trailInfo = flightU >= 0 && flightU < 1.25 ? { active: true, fn: sleighFlightPos, uEnd: flightU, alpha: master } : null;

      drawSnowLayer(ctxBack, backFlakes, snowDensity, timeSec, gust, swirlInfo, trailInfo);
      drawSnowLayer(ctxFront, frontFlakes, snowDensity * 1.06, timeSec + .15, gust * 1.18, swirlInfo, null);

      lastState = { phase: phaseLabel, sq: +sq.toFixed(2), snow: +snowDensity.toFixed(2), santa: { x: +sx.toFixed(0), y: +syPos.toFixed(0), inv: +sInv.toFixed(0), spin: sSpin, seated: +sSeated.toFixed(2) }, sleigh: { x: +slX.toFixed(0), y: +slY.toFixed(0), op: +slOp.toFixed(2) } };
      return master;
    }

    return {
      layers: [bgSvg, snowBackCv, stageSvg, snowFrontCv],
      update,
      hide: hideAll,
      state: () => lastState
    };
  };
})();
