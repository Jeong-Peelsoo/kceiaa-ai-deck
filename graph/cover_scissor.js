/* 1쪽 표지 웨비나 판 — 크리스마스 트리 오른쪽 절반 클릭 연출(2026-12-13 사용자 지시).
   얼음성 오른쪽 빙판에서 두 손을 번갈아 움직이고 손끝에서 얼음 조각이 튄다.
   cover_santa.js 의 createCoverChristmas 안에서 attachCoverScissor(trees, groveSvg, NS, playAuroraSfx, sec) 로 연결한다.
   좌우 판정은 cover_cinema.js 의 window.coverTreeSide 를 쓴다. */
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
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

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
    if (defs.querySelector('#esLeather')) return defs;
    const tmp = document.createElementNS(NS, 'svg');
    tmp.innerHTML = `<defs>
      <linearGradient id="esLeather" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#4a4a57"/><stop offset="30%" stop-color="#22222b"/><stop offset="70%" stop-color="#0e0e14"/><stop offset="100%" stop-color="#030305"/>
      </linearGradient>
      <linearGradient id="esLeatherSheen" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#9aa6c0" stop-opacity="0"/><stop offset="35%" stop-color="#b9c6e0" stop-opacity=".38"/><stop offset="60%" stop-color="#9aa6c0" stop-opacity="0"/>
      </linearGradient>
      <radialGradient id="esSkin" cx="38%" cy="40%" r="70%">
        <stop offset="0%" stop-color="#fdfbf8"/><stop offset="55%" stop-color="#ece7ec"/><stop offset="100%" stop-color="#b8afc4"/>
      </radialGradient>
      <radialGradient id="esSocket" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#3d2f4c" stop-opacity=".85"/><stop offset="60%" stop-color="#6c5a80" stop-opacity=".45"/><stop offset="100%" stop-color="#8d7ea0" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="esHair" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#2b2a33"/><stop offset="50%" stop-color="#101016"/><stop offset="100%" stop-color="#000"/>
      </linearGradient>
      <linearGradient id="esBlade" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="#4b525c"/><stop offset="38%" stop-color="#f6faff"/><stop offset="55%" stop-color="#aeb8c4"/><stop offset="100%" stop-color="#363b43"/>
      </linearGradient>
      <linearGradient id="esSilver" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color="#f2f5fa"/><stop offset="50%" stop-color="#a7afba"/><stop offset="100%" stop-color="#5b626c"/>
      </linearGradient>
      <radialGradient id="esAura" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#e8f8ff" stop-opacity=".55"/><stop offset="45%" stop-color="#9fdcff" stop-opacity=".22"/><stop offset="100%" stop-color="#6fb4ff" stop-opacity="0"/>
      </radialGradient>
    </defs>`;
    while (tmp.firstChild.firstChild) defs.appendChild(tmp.firstChild.firstChild);
    return defs;
  }

  /* ── 가위손 인물 리그: 원점 = 두 발 사이, 왼쪽(-x)을 바라본다. 키 약 130. ── */
  function createScissorRig(parent, NS) {
    const el = (t, a, p) => svgEl(NS, t, a, p);
    const g = el('g', {}, parent);
    const aura = el('ellipse', { cx: '-6', cy: '-70', rx: '74', ry: '86', fill: 'url(#esAura)', opacity: '.8' }, g);
    const body = el('g', {}, g);   // 엉덩이 축 기울기

    // 팔 한 짝: 어깨 → 위팔 → 아래팔 → 손목 → 다섯 손가락 칼날(손가락마다 가위 두 날)
    function makeArm(parentG, sx, sy, far) {
      const shade = far ? .62 : 1;
      const arm = el('g', {}, parentG);
      el('path', { d: 'M-4 -1Q0 -4 4 -1L3.4 24L-3.4 24Z', fill: 'url(#esLeather)', opacity: shade }, arm);
      el('path', { d: 'M-2.2 1L-1.2 22', stroke: 'url(#esLeatherSheen)', 'stroke-width': '1.6', fill: 'none', opacity: shade }, arm);
      for (const y of [7, 14, 20]) {
        el('path', { d: `M-3.8 ${y}L3.8 ${y + 1.2}`, stroke: '#08080b', 'stroke-width': '1.6', 'stroke-linecap': 'round', opacity: shade }, arm);
        el('rect', { x: '1.2', y: (y - .6).toFixed(1), width: '2', height: '1.8', rx: '.3', fill: 'url(#esSilver)', opacity: shade }, arm);
      }
      el('circle', { cx: '0', cy: '24', r: '3.6', fill: '#121218', opacity: shade }, arm);
      el('path', {d:'M-3.2 2Q-4 10 -2.6 21',stroke:'#98c6de','stroke-width':.55,fill:'none',opacity:shade},arm);
      el('circle', {cx:0,cy:24,r:2.2,fill:'url(#esSilver)',stroke:'#121824','stroke-width':.7},arm);
      const elbow = el('g', {}, arm);
      el('path', { d: 'M-3.4 0L3.4 0L2.8 21L-2.8 21Z', fill: 'url(#esLeather)', opacity: shade }, elbow);
      for (const y of [6, 12]) {
        el('path', { d: `M-3.2 ${y}L3.2 ${y + 1}`, stroke: '#06060a', 'stroke-width': '1.4', 'stroke-linecap': 'round', opacity: shade }, elbow);
      }
      el('rect', { x: '-3.5', y: '18', width: '7', height: '3.6', rx: '1', fill: 'url(#esSilver)', opacity: shade }, elbow);
      const hand = el('g', {}, elbow);
      el('path', { d: 'M-3.6 21Q0 19 3.6 21L3 27Q0 29 -3 27Z', fill: '#2a2d35', stroke: '#8d96a3', 'stroke-width': '.5', opacity: shade }, hand);
      for (const x of [-2,0,2]) el('circle',{cx:x,cy:23,r:.72,fill:'#e8faff'},hand);
      const fingers = [];
      const base = [-30, -15, 0, 15, 30], len = [22, 29, 33, 29, 21];
      for (let i = 0; i < 5; i++) {
        const fg = el('g', {}, hand);
        const L = len[i];
        const mk = () => {
          const b = el('g', {}, fg);
          el('path', { d: `M-1.2 2L1.2 2L.8 ${(L * .74).toFixed(1)}L0 ${L}L-.55 ${(L * .74).toFixed(1)}Z`, fill: 'url(#esBlade)', stroke: '#3a4049', 'stroke-width': '.25', opacity: shade }, b);
          el('path', { d: `M.25 4L.15 ${(L * .8).toFixed(1)}`, stroke: '#ffffff', 'stroke-width': '.35', opacity: (.85 * shade).toFixed(2) }, b);
          return b;
        };
        const a = mk(), b = mk();
        el('circle', { cx: '0', cy: '6', r: '1.15', fill: '#24272d', stroke: '#c7ced8', 'stroke-width': '.4', opacity: shade }, fg);
        fingers.push({ fg, a, b, base: base[i] });
      }
      return { arm, elbow, hand, fingers, sx, sy };
    }

    // 뒤쪽 팔(몸 뒤)
    const farArm = makeArm(body, 6, -87, true);

    // 발은 무대에 고정하고, 고관절과 발목 사이에서 무릎 위치를 푼다.
    const legs = el('g', {class:'es-legs'}, g);
    g.insertBefore(legs, body);
    function makeLeg(side) {
      const ax = side * 12, ay = -8;
      const leg = el('g', {opacity:side > 0 ? .89 : 1}, legs);
      function segment(length, width) {
        const part = el('g', {}, leg);
        el('path', {d:`M-5 0Q-5 -5 0 -5Q5 -5 5 0L${width} ${length}Q0 ${length+6} -${width} ${length}Z`, fill:'url(#esLeather)',stroke:'#070912','stroke-width':.55}, part);
        el('path', {d:'M-4 1Q-4 9 -2.8 22',fill:'none',stroke:'#75869e','stroke-width':.7}, part);
        for (const y of [7,16]) {
          el('path', {d:`M-4.6 ${y}l9 1.6`,stroke:'#05050a','stroke-width':2.4}, part);
          el('rect', {x:1,y:y-.1,width:2.3,height:2,rx:.4,fill:'url(#esSilver)'},part);
        }
        return part;
      }
      const thigh = segment(27,3.9), shin = segment(25,3.1);
      const knee = el('g', {}, leg);
      el('path',{d:'M-4 -3Q0 -6 4 -3L3 3Q0 6 -4 2Z',fill:'#191d27',stroke:'#646b77','stroke-width':.6},knee);
      el('path',{d:'M-3 -2L2 -2M-3 0L2 0',stroke:'#818995','stroke-width':.55},knee);
      const boot = el('g',{class:'es-boot',transform:`translate(${ax} 0)`},leg);
      el('path',{d:'M-4 -12L4 -12L5 -1H-12Q-14 -4 -10 -5Q-5 -6 -4 -12Z',fill:'url(#esLeather)',stroke:'#050612'},boot);
      el('path',{d:'M-5 -9L4 -8M-6 -6L3 -5M-12 -2H4',stroke:'#8792a5','stroke-width':.75},boot);
      return (x,y) => {
        const hx = x + side * 4, dx = ax-hx, dy = ay-y;
        const d = Math.hypot(dx,dy);
        const along = (d*d + 27*27 - 25*25)/(2*d);
        const bend = Math.sqrt(Math.max(0,27*27 - along*along));
        const kx = hx + (along*dx - bend*dy)/d;
        const ky = y + (along*dy + bend*dx)/d;
        const aim = (part,x1,y1,x2,y2) => part.setAttribute('transform',
          `translate(${x1} ${y1}) rotate(${Math.atan2(x1-x2,y2-y1)*180/Math.PI})`);
        aim(thigh,hx,y,kx,ky);
        aim(shin,kx,ky,ax,ay);
        knee.setAttribute('transform',`translate(${kx} ${ky})`);
      };
    }
    const backLeg = makeLeg(1), frontLeg = makeLeg(-1);
    const pelvis = el('g',{},legs);
    el('path',{d:'M-8 -61H8L10 -52Q0 -47 -10 -52Z',fill:'url(#esLeather)'},pelvis);

    // 몸통 — 가죽 슈트 · 엇갈린 끈 · 은색 버클
    const chest = el('g', {}, body);
    chest.appendChild(farArm.arm);
    const torso = el('g', {}, chest);
    el('path', { d: 'M-10 -90C-13 -80 -11 -70 -7.5 -62L-8.5 -54L8.5 -54L7.5 -62C10.5 -72 12 -82 10 -90Q0 -95 -10 -90Z', fill: 'url(#esLeather)', stroke: '#000', 'stroke-width': '.5' }, torso);
    el('path', { d: 'M-7 -88C-9 -80 -8 -71 -5.5 -63', stroke: 'url(#esLeatherSheen)', 'stroke-width': '2.6', fill: 'none' }, torso);
    const straps = [[-9.5, -85, 9, -74], [-10, -77, 8.5, -66], [-8.5, -69, 7.5, -59], [9.5, -86, -8, -79], [9, -79, -7.5, -71]];
    for (const [x1, y1, x2, y2] of straps) {
      el('path', { d: `M${x1} ${y1}L${x2} ${y2}`, stroke: '#040406', 'stroke-width': '1.9', 'stroke-linecap': 'round' }, torso);
      el('path', { d: `M${x1} ${y1 - .7}L${x2} ${y2 - .7}`, stroke: '#3c3c48', 'stroke-width': '.5' }, torso);
      const mx = (x1 + x2) / 2, my = (y1 + y2) / 2;
      el('rect', { x: (mx - 1.3).toFixed(1), y: (my - 1.1).toFixed(1), width: '2.6', height: '2.2', rx: '.4', fill: 'none', stroke: 'url(#esSilver)', 'stroke-width': '.8' }, torso);
    }
    el('rect', { x: '-8.8', y: '-60', width: '17.4', height: '4', rx: '1', fill: '#07070a' }, torso);
    el('rect', { x: '-3', y: '-60.6', width: '5', height: '5.2', rx: '.8', fill: 'none', stroke: 'url(#esSilver)', 'stroke-width': '1.1' }, torso);
    // 높은 가죽 깃
    el('path', { d: 'M-7 -92Q0 -97 7 -92L6 -97Q0 -100 -6 -97Z', fill: '#16161c', stroke: '#000', 'stroke-width': '.4' }, torso);

    // 머리
    const head = el('g', {}, chest);
    el('path', { d: 'M-3.2 -96L3.2 -96L2.6 -103L-2.6 -103Z', fill: 'url(#esSkin)' }, head);
    const faceG = el('g', { transform: 'translate(-1.5 -113)' }, head);
    // 뒷머리와 앞머리는 기존 동작에 맞춰 서로 다른 각도로 흔들린다.
    const hairBack = el('g', {}, faceG);
    const ink = (layer, d, fill, opacity = 1) => el('path', { d, fill, opacity }, layer);
    const line = (layer, d, stroke, width, opacity = 1) =>
      el('path', { d, stroke, 'stroke-width': width, opacity, fill: 'none', 'stroke-linecap': 'round' }, layer);
    ink(hairBack, 'M-12 5C-18 -4 -15 -18 -6 -19C2 -24 16 -19 17 -10Q22 4 10 10L4 12Z', '#0b0b12');
    // 위로 말린 굵은 다발과 그 바깥의 가는 잔머리
    const locks = [
      'M-9 -7C-20 -10 -12 -19 -19 -21C-11 -21 -15 -14 -6 -14',
      'M-10 -10C-15 -23 -6 -19 -9 -27C-3 -22 -11 -20 -3 -15',
      'M-8 -13C-5 -19 3 -21 -2 -26C6 -22 -2 -17 3 -14',
      'M-2 -16C7 -18 3 -26 13 -25C5 -24 12 -18 6 -12',
      'M4 -14C14 -16 10 -23 19 -22C13 -21 17 -13 9 -10',
      'M9 -13C17 -12 19 -13 21 -19Q22 -10 13 -7',
      'M12 -11C23 -12 18 -5 24 -5C19 -3 18 -9 13 -5',
      'M13 -5C22 -6 17 4 24 2C19 7 17 -1 13 1',
      'M12 -2C22 0 14 9 22 9C14 12 17 4 11 5',
      'M10 1C17 4 11 12 18 12Q13 14 10 8L6 12',
      'M-10 -9C-19 -8 -16 -2 -22 -5Q-19 0 -12 -3',
      'M-10 -4C-19 -3 -13 6 -19 7Q-14 8 -10 2',
      'M-11 -9C-21 -13 -16 -15 -23 -15Q-18 -17 -10 -14'
    ];
    for (const d of locks) ink(hairBack, d, 'url(#esHair)');
    line(hairBack, 'M-12 -5C-20 -8 -20 -1 -22 -3M-13 -8Q-21 -10 -19 -18M-10 -14C-15 -17 -12 -25 -16 -24M-6 -15C-11 -25 2 -22 -5 -27M2 -16Q8 -27 16 -24M9 -12C20 -15 14 -21 22 -20M15 -9Q22 -9 23 -14M15 -3C26 -5 18 6 24 6M11 5C18 8 10 12 16 14', '#0a0a11', .34);
    line(hairBack, 'M-15 -17Q-15 -12 -10 -12M-9 -21Q-12 -16 -8 -15M3 -17Q6 -19 7 -22M11 -14Q13 -15 14 -19M15 -10Q19 -10 20 -13M16 -3Q19 -2 20 1M13 3Q15 4 15 7', '#7386a7', .27, .55);

    line(hairBack, 'M-14 -10C-22 -20 -8 -13 -12 -21C-15 -26 -5 -22 -5 -17M-8 -15C-7 -27 6 -18 4 -25Q3 -27 1 -25M-1 -17C5 -26 15 -16 15 -22M9 -16C22 -19 14 -7 21 -10M13 -6C26 -12 14 3 21 4M-13 -9C-24 -13 -15 2 -21 1', '#101019', .72);
    line(hairBack, 'M-13 -12C-20 -22 -8 -15 -10 -24M-5 -16C-3 -23 9 -19 9 -26M7 -18Q18 -22 17 -12M11 -11C19 -18 24 -12 19 -8M16 -5Q23 -4 18 6M-16 -9Q-22 -6 -16 1', '#151521', .23);
    // 왼쪽을 향한 얼굴. 광대 아래에서 턱끝으로 좁아지는 윤곽
    ink(faceG, 'M-10 -5C-10 -16 6 -18 9 -7L9 2Q8 7 5 10L-.6 13.6Q-3.5 15 -5.4 13L-9 7Q-10 5 -10 2L-9.6 -.5Z', 'url(#esSkin)');
    ink(faceG, 'M8 -7L9 2Q8 7 5 10L-.6 13.6L3 9Q5 5 1 5L7 2Z', '#82758d', .28);
    line(faceG, 'M-9.8 -5L-9.5 -.5Q-11 4 -7 10', '#d7faff', .46);
    const eyes = el('g', {}, faceG);
    // 눈확의 그늘은 고정하고 눈꺼풀과 홍채만 함께 감는다.
    for (const [x, y, scale] of [[-6.9, -.9, .8], [1.65, -1.2, 1.06]]) {
      const transform = `translate(${x} ${y}) scale(${scale} 1)`;
      const shade = el('g', { transform }, faceG);
      el('ellipse', { rx: 4.7, ry: 4.3, fill: 'url(#esSocket)' }, shade);
      line(shade, 'M-2.7 .9Q-.8 2.9 2.35 1.1', '#68576d', .32, .52);
      line(shade, 'M-2.6 -.85Q-.45 -2.9 2.6 -1', '#47394d', .28);
      const eye = el('g', { transform }, eyes);
      ink(eye, 'M-2.65 .15Q-.8 -2 2.65 -.15Q.2 2 -2.65 .15', '#eee8e8');
      el('circle', { cx: -.6, cy: 0, r: 1.13, fill: '#211a26' }, eye);
      el('circle', { cx: -.92, cy: -.38, r: .31, fill: '#fff' }, eye);
      line(eye, 'M-2.65 .15Q-.8 -2 2.8 -.15', '#211a29', .53);
      line(eye, 'M-2.6 .2Q.2 2 2.6 -.15', '#3a2936', .23);
    }
    faceG.appendChild(eyes);
    ink(faceG, 'M-9.5 -3.3Q-8.6 -4.5 -4.7 -5.1Q-4.3 -4.4 -5 -4.3ZM-1.35 -5.3C.8 -5.3 3 -4.65 5 -3.45Q3.4 -4 -.9 -4.35Q-1.6 -4.45 -1.35 -5.3', '#403444');
    ink(faceG, 'M-2.25 -2Q-2 2 -1.15 4.1L-3.9 5.2L-5.5 4.25L-4 3.95L-3 4.25Z', '#9b8699', .48);
    line(faceG, 'M-3.85 -.8Q-4 1.6 -5.55 3.85Q-5.7 4.3 -4.9 4.48M-3.65 4.65Q-2.8 4.1 -2.23 4.37', '#766278', .26);
    line(faceG, 'M-3.45 .2L-4.2 3.4', '#fff', .48);
    ink(faceG, 'M-6.45 8.3Q-4.6 6.85 -3.85 7.43C-2.7 6.54 -1.8 7.6 .2 8.08Q-3.2 8.47 -6.45 8.3', '#50263a');
    ink(faceG, 'M-6.2 8.3Q-3.6 7.92 -.1 8.14Q-3.85 10.45 -6.2 8.3', '#894d62');
    line(faceG, 'M-6.38 8.32Q-4.2 7.92 .16 8.1', '#301829', .24);
    line(faceG, 'M-4.6 9.8Q-3.7 10.15 -2.1 9.74', '#928094', .3);
    const scars = 'M-7 -9L-4.8 -6.5M-8.85 2L-6.4 4.7M1 5.4L5.9 2.45M-1.2 7.1L.85 10';
    line(faceG, scars, '#ac7786', .34, .68);
    line(faceG, scars, '#fffafa', .17, .9).setAttribute('transform', 'translate(0 .22)');

    const hairFront = el('g', {}, faceG);
    for (const d of [
      'M-13 1C-15 -10 -11 -15 -5 -14Q-11 -11 -10 -3L-11 4Q-13 1 -11 -5',
      'M-12 -6C-13 -17 -2 -18 2 -13C-2 -14 -11 -12 -12 -6',
      'M-8 -15C-1 -17 1 -11 -4 -9Q-7 -7 -4 -5.5C-9 -7 -5 -10 -4 -11Q-2 -14 -8 -15',
      'M-4 -15C3 -19 8 -12 4 -9Q1 -6 4 -5C-2 -6 7 -12 -4 -15',
      'M0 -15C15 -16 6 -4 12 2Q7 1 7 -6C7 -11 4 -12 0 -15',
      'M10 -11C15 -5 6 1 11 7Q6 5 7 -1Q7 -4 6 -6L9 -4'
    ]) ink(hairFront, d, 'url(#esHair)');
    line(hairFront, 'M-12 -8Q-10 -14 -4 -13M-6 -14C1 -13 -6 -10 -5 -8M0 -15Q7 -13 4 -10M6 -13C12 -11 7 -5 11 -1M9 -3Q7 2 10 5', '#788eae', .23, .62);
    line(hairFront, 'M-3 -14C1 -10 -5 -10 -3 -6M5 -13C10 -9 3 -6 6 -2M-10 -11Q-15 -8 -14 -2', '#181723', .32);
    // 앞쪽 팔(몸 앞)
    const nearArm = makeArm(chest, -8, -87, false);
    // 빛을 받는 가죽 주름과 체인
    el('path',{d:'M-10 -89Q-1 -84 9 -88M-8 -67Q-2 -64 7 -66M-7 -63Q0 -61 7 -64',stroke:'#98acc2','stroke-width':.65,opacity:.58,fill:'none'},torso);
    el('path',{d:'M-6 -83Q-2 -68 10 -78M-6 -83Q-1 -73 10 -78',stroke:'#d8e3ed','stroke-width':.85,'stroke-dasharray':'1.2 .8',fill:'none'},torso);
    function setArm(A, a1, a2, a3, snip, reach) {
      A.arm.setAttribute('transform', `translate(${A.sx-2*reach} ${A.sy-1.6*reach}) rotate(${a1.toFixed(1)})`);
      A.elbow.setAttribute('transform', `translate(0 24) rotate(${a2.toFixed(1)})`);
      A.hand.setAttribute('transform', `rotate(${a3.toFixed(1)} 0 21)`);
      for (const f of A.fingers) {
        const half = snip * (.5 + f.base*.004);
        f.fg.setAttribute('transform', `translate(0 23) rotate(${(f.base * (.75 + snip / 60)).toFixed(1)})`);
        f.a.setAttribute('transform', `rotate(${half.toFixed(1)} 0 6)`);
        f.b.setAttribute('transform', `rotate(${(-half).toFixed(1)} 0 6)`);
      }
    }

    function pose(p,t,APPEAR,SHOW_DUR,OUTRO) {
      const cycle = Math.max(0,t-APPEAR) * TAU * 1.85;
      const energy = sm((t-APPEAR+.35)/.55) * sm((SHOW_DUR-OUTRO-t)/.45);
      const breath = Math.sin(t*2.8);
      const shift = energy * Math.sin(cycle*.5-.8);
      const hx = -1.2 + 1.55*shift, hy = -56 + .4*breath + energy*(.8+.65*Math.sin(cycle-.6));
      backLeg(hx,hy);
      frontLeg(hx,hy);
      pelvis.setAttribute('transform',`translate(${hx} ${hy+56}) rotate(${shift*3} 0 -56)`);
      body.setAttribute('transform',`translate(${hx} ${hy+56}) rotate(${p.lean*.62} 0 -56)`);
      const twist = energy * Math.sin(cycle-.35);
      chest.setAttribute('transform',`rotate(${p.lean*.38 + twist*3} 0 -65) translate(0 -66) scale(${1+.085*twist} ${1+.014*breath}) translate(0 66)`);
      head.setAttribute('transform',`rotate(${p.headTilt-p.lean*.48-2*twist} 0 -98)`);
      faceG.setAttribute('transform',`translate(${-1.5+shift*.8} -113) scale(${.97+.035*shift} 1.04)`);
      const follow = energy*Math.sin(cycle-1.15);
      setArm(nearArm,p.n1,p.n2,p.n3+10*follow,p.snipN,twist);
      setArm(farArm,p.f1,p.f2,p.f3-9*follow,p.snipF,-twist);
      hairFront.setAttribute('transform', `rotate(${p.hair.toFixed(2)} 2 -4)`);
      hairBack.setAttribute('transform', `rotate(${(p.hair * .7).toFixed(2)} 2 -4)`);
      aura.setAttribute('opacity', p.aura.toFixed(3));
    }

    return { g, pose, eyes, nearHand: nearArm.hand, farHand: farArm.hand };
  }

  /* ── 얼음 가루 파티클 스프라이트 ── */
  function makeSprite(rgb) {
    const c = document.createElement('canvas');
    c.width = c.height = 64;
    const x = c.getContext('2d');
    const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, `rgba(255,255,255,1)`);
    gr.addColorStop(.18, `rgba(${rgb},.95)`);
    gr.addColorStop(.45, `rgba(${rgb},.32)`);
    gr.addColorStop(1, `rgba(${rgb},0)`);
    x.fillStyle = gr;
    x.fillRect(0, 0, 64, 64);
    return c;
  }


  /* ── 가위손 전용 효과음 — 얼음 가루가 샤르르 흩뿌려지는 부드러운 바차임(마크 트리)(2026-12-13 사용자 지시).
     파일 없이 Web Audio 로 합성한다. 금속 막대 하나 = 사인파 기음 + 비배음(×2.76) + 짧은 타격음, 높은 막대부터 낮은 막대로 훑는다.
     잔향은 감쇠 잡음 임펄스로 만들고, 높은 대역 잡음을 옅게 깔아 '샤르르' 결을 더한다. 오로라 효과음은 쓰지 않는다. */
  function createChime() {
    let ac = null, verb = null, show = null, lastTink = 0;
    function ensure() {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      if (!ac) {
        ac = new AC();
        verb = ac.createConvolver();
        const len = Math.round(ac.sampleRate * 3.2), ir = ac.createBuffer(2, len, ac.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = ir.getChannelData(c);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.4);
        }
        verb.buffer = ir;
        const wet = ac.createGain();
        wet.gain.value = .6;
        verb.connect(wet); wet.connect(ac.destination);
      }
      if (ac.state === 'suspended') ac.resume();
      return true;
    }
    function level() {
      if (new URLSearchParams(location.search).has('print')) return 0;
      const b = window.deckBgm ? window.deckBgm.get() : .25;
      return clamp(Math.max(.14, b * .9), 0, .6);
    }
    function bus() {
      if (show) return show;
      show = ac.createGain();
      show.gain.value = level();
      show.connect(ac.destination);
      show.connect(verb);
      return show;
    }
    function bar(t, f, amp, pan) {
      const out = bus();
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), g1 = ac.createGain(), g2 = ac.createGain(), pn = ac.createStereoPanner();
      o1.frequency.value = f; o2.frequency.value = f * 2.756;
      const dec = 1.1 + 2600 / f;
      g1.gain.setValueAtTime(0, t); g1.gain.linearRampToValueAtTime(amp, t + .004); g1.gain.exponentialRampToValueAtTime(.0001, t + dec);
      g2.gain.setValueAtTime(0, t); g2.gain.linearRampToValueAtTime(amp * .2, t + .002); g2.gain.exponentialRampToValueAtTime(.0001, t + dec * .3);
      pn.pan.value = clamp(pan, -1, 1);
      o1.connect(g1); o2.connect(g2); g1.connect(pn); g2.connect(pn); pn.connect(out);
      o1.start(t); o2.start(t); o1.stop(t + dec + .05); o2.stop(t + dec + .05);
    }
    function shimmer(t, dur, amp) {
      const out = bus();
      const len = Math.round(ac.sampleRate * (dur + .2)), buf = ac.createBuffer(1, len, ac.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const src = ac.createBufferSource(), hp = ac.createBiquadFilter(), g = ac.createGain();
      src.buffer = buf; hp.type = 'highpass'; hp.frequency.value = 7200; hp.Q.value = .5;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(amp, t + dur * .25); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      src.connect(hp); hp.connect(g); g.connect(out);
      src.start(t); src.stop(t + dur + .1);
    }
    // 바차임 훑기 — down: 높은 막대 → 낮은 막대(흩날려 내려앉음), up: 낮은 → 높은(솟구침)
    function sweep(n, down, amp, gap) {
      if (!ensure()) return;
      let t = ac.currentTime + .02;
      for (let i = 0; i < n; i++) {
        const u = i / (n - 1), k = down ? 1 - u : u;
        const f = 1650 * Math.pow(5400 / 1650, k) * (1 + (Math.random() - .5) * .025);
        bar(t, f, amp * (.7 + .3 * Math.random()) * (1 - .35 * Math.abs(u - .4)), lerp(-.65, .65, u));
        t += gap * (.75 + .5 * Math.random()) * (1 - .25 * u);
      }
      shimmer(ac.currentTime + .02, Math.max(1.6, t - ac.currentTime + 1.2), amp * .22);
    }
    return {
      start() { if (!ensure()) return; if (show) show.gain.setTargetAtTime(level(), ac.currentTime, .05); sweep(30, true, .085, .062); },
      flourish() { sweep(18, false, .07, .055); setTimeout(() => show && sweep(14, true, .055, .07), 620); },
      tinkle() {
        if (!ac || !show) return;
        const now = ac.currentTime;
        if (now - lastTink < .2) return;
        lastTink = now;
        const n = 1 + (Math.random() < .5 ? 1 : 0);
        for (let i = 0; i < n; i++) bar(now + .01 + i * .07, 2600 + Math.random() * 2600, .035, rand(-.8, .2));
      },
      outro() { sweep(22, true, .06, .085); },
      release() { show = null; },   // 연출이 끝까지 가면 잔향은 자연히 사라지게 둔다
      stop() {
        if (!ac || !show) return;
        const g = show;
        show = null;
        g.gain.setTargetAtTime(0, ac.currentTime, .12);
        setTimeout(() => g.disconnect(), 900);
      }
    };
  }

  window.attachCoverScissor = function attachCoverScissor(trees, groveSvg, NS, onMagicSfx, sec) {
    if (!trees?.length || !groveSvg) return null;
    injectDefs(groveSvg, NS);
    const host = sec || groveSvg.parentNode;
    const W = 1600, H = 900;

    const layer = svgEl(NS, 'g', { id: 'coverCarver', class: 'xm-scissor', opacity: '0', style: 'pointer-events:none' }, groveSvg);
    const wrap = svgEl(NS, 'g', {}, layer);
    // 성벽에 연결된 얼음 발판
    svgEl(NS, 'path', {d:'M-63 0 L-6 -4 25 0 12 6 -15 11 -62 17Z',fill:'#bceeff',stroke:'#efffff'}, wrap);
    svgEl(NS, 'path', {d:'M-63 1 L-20 5 25 0 -12 17 -39 25 -60 41Z',fill:'#579cd8',opacity:'.88'}, wrap);
    svgEl(NS, 'path', {d:'M-40 4L-32 30 -25 5 -13 19 -8 4 21 1 -19 10Z',fill:'#daffff',opacity:'.75'}, wrap);
    svgEl(NS, 'ellipse', {cx:0,cy:0,rx:16,ry:2,fill:'#13386a',opacity:'.48'}, wrap);
    const rig = createScissorRig(wrap, NS);

    const cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    cv.className = 'cv-grove cv-xmas-snow';
    cv.setAttribute('aria-hidden', 'true');
    Object.assign(cv.style, { zIndex: 7, display: 'none', pointerEvents: 'none' });
    host.appendChild(cv);
    const ctx = cv.getContext('2d');
    const sprites = [makeSprite('255,255,255'), makeSprite('190,240,255'), makeSprite('214,204,255'), makeSprite('255,240,190')];
    // 렉 방지(2026-12-13): 캔버스 스프라이트를 ImageBitmap 으로 바꿔 둔다 — 캔버스 원본은 찍을 때마다 GPU 로 다시 올라간다(얼음 가루 최대 1,700개)
    if (window.createImageBitmap) sprites.forEach((c, i) => window.createImageBitmap(c).then(b => { sprites[i] = b; }, () => {}));

    const top = {x:680, y:540};
    const SHOW_DUR = 30;
    const APPEAR = 1.4, OUTRO = 2.8;
    let ready = false, startTime = -1, hidden = true, lastNow = 0;
    let strokeIdxN = -1, strokeIdxF = -1, flourishIdx = -1, outroDone = false, appearDone = false;
    const powder = [], chips = [], glints = [];
    const MAXP = 1700;
    const chime = createChime();
    void onMagicSfx;   // 가위손은 오로라 효과음 대신 전용 바차임을 쓴다

    function trigger() {
      if (!ready) return;
      const now = lastNow || performance.now() / 1000;
      if (startTime >= 0 && leaveAt < 0 && now - startTime < SHOW_DUR - OUTRO) {
        flourishIdx = -2;   // 다시 클릭하면 즉시 큰 얼음 가루 분수
        return;
      }
      chime.stop();
      leaveAt = -1;
      startTime = now;
      strokeIdxN = strokeIdxF = flourishIdx = -1;
      outroDone = appearDone = false;
      chime.start();
    }
    // 왼쪽 클릭 · 겨울왕국 영상 — 가위손은 얼음 가루 속으로 0.7초 만에 흩어져 사라진다
    let leaveAt = -1;
    const LEAVE = .7;
    function stopShow() {
      if (startTime < 0 || leaveAt >= 0) return;
      leaveAt = lastNow || performance.now() / 1000;
      chime.stop();
      for (let i = 0; i < 70; i++) {
        const a = rand(0, TAU), r = rand(6, 40);
        addPowder(top.x + Math.cos(a) * r, top.y - 62 + Math.sin(a) * r * 1.5, {
          vx: Math.cos(a) * rand(60, 160), vy: Math.sin(a) * rand(40, 120) - rand(40, 120), g: 18, drag: .8, life: rand(2.5, 5), s: rand(1.6, 5.5)
        });
      }
    }

    layer.addEventListener('cover:recarve', () => {
      startTime = -1;
      trigger();
    });
    trees.forEach(p => {
      p.treeG.addEventListener('click', e => {
        if (!ready) return;
        // 트리 왼쪽 절반은 겨울왕국 차례 — 가위손은 바로 물러난다(떠 있는 얼음 가루는 마저 내려앉는다)
        if ((window.coverTreeSide ? window.coverTreeSide(p, e) : 'left') !== 'right') { stopShow(); return; }
        e.stopPropagation();
        trigger();
      }, true);
    });

    // 파티클 생성
    function addPowder(x, y, o) {
      if (powder.length >= MAXP) powder.splice(0, powder.length - MAXP + 1);
      powder.push({
        x, y, vx: o.vx, vy: o.vy, g: o.g ?? 20, drag: o.drag ?? .6,
        life: o.life, age: 0, s: o.s, c: o.c ?? ((Math.random() * 4) | 0),
        sway: o.sway ?? rand(8, 26), sf: rand(.6, 1.6), ph: rand(0, TAU), tw: rand(3, 9), a: o.a ?? 1
      });
    }
    function burstImpact(x, y) {
      for (let i = 0; i < 16; i++) {
        chips.push({ x, y, vx: rand(-120, 230), vy: rand(-300, -40), life: rand(.8, 1.5), age: 0, s: rand(1.6, 3.8), r: rand(0, TAU), vr: rand(-12, 12) });
      }
      for (let i = 0; i < 46; i++) {
        addPowder(x + rand(-10, 10), y + rand(-10, 10), {
          vx: rand(-70, 170), vy: rand(-340, -80), g: rand(14, 30), drag: rand(.45, .75),
          life: rand(6.5, 11), s: rand(2.4, 8.5)
        });
      }
      glints.push({ x, y, ang: rand(-1.2, 1.2), len: rand(26, 54), age: 0, life: .65 });
      chime.tinkle();
    }
    function fountain(x, y, n, spread, power) {
      for (let i = 0; i < n; i++) {
        const a = -Math.PI / 2 + rand(-spread, spread);
        const v = rand(.45, 1) * power;
        addPowder(x + rand(-14, 14), y + rand(-8, 8), {
          vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: rand(16, 32), drag: rand(.4, .7),
          life: rand(7, 12), s: rand(2, 9), c: Math.random() < .18 ? 3 : (Math.random() * 3) | 0
        });
      }
    }
    function handPoint(hand) {
      const m = groveSvg.getScreenCTM(), hm = hand.getScreenCTM();
      if (!m || !hm) return null;
      const r = m.inverse().multiply(hm);
      const x = 0, y = 56;
      return { x: r.a * x + r.c * y + r.e, y: r.b * x + r.d * y + r.f };
    }
    function drawParticles(dt) {
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      // 조각 흔적의 번쩍임
      for (let i = glints.length - 1; i >= 0; i--) {
        const g = glints[i];
        g.age += dt;
        const u = g.age / g.life;
        if (u >= 1) { glints.splice(i, 1); continue; }
        const a = Math.sin(Math.PI * Math.min(1, u * 1.6)) * (1 - u);
        const dx = Math.cos(g.ang) * g.len * .5, dy = Math.sin(g.ang) * g.len * .5;
        ctx.strokeStyle = `rgba(240,252,255,${(.95 * a).toFixed(3)})`;
        ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(g.x - dx, g.y - dy); ctx.quadraticCurveTo(g.x + dy * .3, g.y - dx * .3, g.x + dx, g.y + dy); ctx.stroke();
        ctx.globalAlpha = a;
        ctx.drawImage(sprites[0], g.x - 30, g.y - 30, 60, 60);
        ctx.globalAlpha = 1;
      }
      // 얼음 가루(하늘로 솟았다가 함박눈처럼 내려앉음)
      for (let i = powder.length - 1; i >= 0; i--) {
        const p = powder[i];
        p.age += dt;
        if (p.age >= p.life || p.y > H + 20) { powder.splice(i, 1); continue; }
        const k = Math.exp(-p.drag * dt);
        p.vx *= k; p.vy = p.vy * k + p.g * dt;
        p.x += (p.vx + p.sway * Math.sin(p.age * p.sf + p.ph)) * dt;
        p.y += p.vy * dt;
        const lu = p.age / p.life;
        const a = p.a * sm(p.age / .3) * (lu > .7 ? 1 - (lu - .7) / .3 : 1) * (.55 + .45 * Math.sin(p.age * p.tw + p.ph));
        if (a <= .01) continue;
        ctx.globalAlpha = a;
        const s = p.s;
        ctx.drawImage(sprites[p.c], p.x - s, p.y - s, s * 2, s * 2);
      }
      ctx.globalAlpha = 1;
      // 얼음 조각(빠르게 튀고 떨어짐)
      for (let i = chips.length - 1; i >= 0; i--) {
        const c = chips[i];
        c.age += dt;
        if (c.age >= c.life) { chips.splice(i, 1); continue; }
        c.vy += 520 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.r += c.vr * dt;
        const a = 1 - c.age / c.life;
        ctx.save();
        ctx.translate(c.x, c.y); ctx.rotate(c.r);
        ctx.fillStyle = `rgba(225,248,255,${(.9 * a).toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(0, -c.s * 1.6); ctx.lineTo(c.s * .7, 0); ctx.lineTo(0, c.s * 1.6); ctx.lineTo(-c.s * .7, 0); ctx.closePath(); ctx.fill();
        ctx.restore();
      }
      ctx.globalCompositeOperation = 'source-over';
    }

    function clearAll() {
      powder.length = chips.length = glints.length = 0;
      ctx.clearRect(0, 0, W, H);
      cv.style.display = 'none';
    }

    function hideNow() {
      if (!hidden) { layer.setAttribute('opacity', '0'); hidden = true; }
      if (startTime >= 0) chime.stop();
      startTime = -1;
      clearAll();
    }

    function setReady(v) {
      ready = v;
    }

    function restPose(lean) {
      return { lean, headTilt: -2, n1: 18, n2: -14, n3: 0, f1: 10, f2: -10, f3: 0, snipN: 6, snipF: 6, hair: 0, aura: .55 };
    }

    function render(treeGrow, master, now) {
      const dt = clamp(now - (lastNow || now), 0, .05);
      lastNow = now;
      setReady(treeGrow > .35 && master > .4);

      if (treeGrow <= .02 || master <= .01) { hideNow(); return { active: false }; }

      if (startTime >= 0 && leaveAt < 0 && window.coverCinemaSide && window.coverCinemaSide() === 'left') stopShow();
      if (leaveAt >= 0 && now - leaveAt >= LEAVE) { startTime = -1; leaveAt = -1; }
      const leaving = leaveAt >= 0 ? clamp((now - leaveAt) / LEAVE, 0, 1) : -1;
      const running = startTime >= 0 && now - startTime < SHOW_DUR;
      if (!running) {
        if (startTime >= 0) { startTime = -1; chime.release(); }
        if (!hidden) { layer.setAttribute('opacity', '0'); hidden = true; }
        if (powder.length || chips.length || glints.length) { cv.style.opacity = master.toFixed(3); drawParticles(dt); }
        else if (cv.style.display !== 'none') clearAll();
        return { active: false };
      }

      cv.style.display = '';
      cv.style.opacity = master.toFixed(3);
      hidden = false;
      layer.setAttribute('opacity', master.toFixed(3));

      const et = now - startTime;
      let yOff = 0, sc = 1.56, op = 1, P, contact = null;

      if (et < APPEAR) {
        const u = sm(et / (APPEAR - .2));
        yOff = lerp(-90, 0, easeOutBack(u));
        op = sm(et / .45);
        sc *= lerp(.7, 1, easeOutBack(u));
        P = restPose(lerp(6, -4, u));
        P.n1 = lerp(150, 18, u); P.f1 = lerp(140, 10, u);   // 두 팔을 펼친 채 내려앉음
        if (!appearDone && et > .9) {
          appearDone = true;
          fountain(top.x, top.y - 10, 70, 1.4, 240);
        }
      } else if (et < SHOW_DUR - OUTRO) {
        const ct = et - APPEAR;
        const cyc = ct % 4.4, ci = Math.floor(ct / 4.4);
        const fu = sm((cyc - 3.3) / .3) * (1 - sm((cyc - 4.15) / .25));
        const w = TAU * 1.85;
        const sN = Math.sin(w * ct), sF = Math.sin(w * ct + Math.PI);
        const snipFast = 4 + 16 * (.5 + .5 * Math.sin(TAU * 7.5 * ct));
        const snipFast2 = 4 + 16 * (.5 + .5 * Math.sin(TAU * 7.5 * ct + 1.7));
        const carve = {
          lean: -11 - 5 * Math.sin(w * ct * .5) - 2 * Math.sin(w * ct),
          headTilt: -6 + 3 * Math.sin(w * ct + .6),
          n1: 124 + 21 * sN, n2: -34 + 9 * Math.sin(w * ct + .65), n3: -5 + 5 * sN,
          f1: 120 + 20 * sF, f2: -32 - 10 * Math.sin(w * ct + .65), f3: 4 + 6 * sF,
          snipN: snipFast, snipF: snipFast2, hair: 6 * Math.sin(w * ct - .9), aura: .7 + .2 * Math.sin(ct * 3)
        };
        const spin = Math.sin(TAU * 3 * ct);
        const flourish = {
          lean: 5 + 2 * spin, headTilt: 8,
          n1: 160 + 10 * spin, n2: -20 - 12 * spin, n3: 18 * spin,
          f1: 150 - 10 * spin, f2: -24 + 12 * spin, f3: -18 * spin,
          snipN: 24 * (.5 + .5 * Math.sin(TAU * 11 * ct)), snipF: 24 * (.5 + .5 * Math.cos(TAU * 11 * ct)), hair: 7 * spin, aura: 1
        };
        P = {};
        for (const k in carve) P[k] = lerp(carve[k], flourish[k], fu);
        // 손이 성벽을 가로지를 때 현재 자세의 손끝에서 얼음을 튀긴다
        if (fu < .3 && leaving < 0) {
          const iN = Math.floor(w * ct / TAU + .25), iF = Math.floor((w * ct + Math.PI) / TAU + .25);
          if (iN !== strokeIdxN) { if (strokeIdxN >= 0) contact = rig.nearHand; strokeIdxN = iN; }
          if (iF !== strokeIdxF) { if (strokeIdxF >= 0) contact = rig.farHand; strokeIdxF = iF; }
        }
        // 4.4초마다 두 팔을 치켜들고 하늘 가득 얼음 가루 분수
        if (leaving < 0 && ((cyc > 3.45 && flourishIdx !== ci) || flourishIdx === -2)) {
          flourishIdx = ci;
          fountain(345, 120, 120, 1.0, 380);
          fountain(470, 330, 70, .9, 320);
          const hN = handPoint(rig.nearHand), hF = handPoint(rig.farHand);
          if (hN) fountain(hN.x, hN.y, 40, 1.2, 260);
          if (hF) fountain(hF.x, hF.y, 40, 1.2, 260);
          chime.flourish();
        }
        // 칼날 끝에서 계속 떨어지는 얼음 부스러기
        if (Math.random() < .7) {
          const h = handPoint(Math.random() < .5 ? rig.nearHand : rig.farHand);
          if (h) addPowder(h.x + rand(-6, 6), h.y + rand(-6, 6), { vx: rand(-40, 40), vy: rand(-60, 10), g: 30, drag: .9, life: rand(1.8, 3), s: rand(1.2, 3.2), sway: 10 });
        }
      } else {
        // 마무리 — 팔을 내리고 고개 숙여 인사한 뒤 얼음 가루 소용돌이 속으로 사라짐
        const u = (et - (SHOW_DUR - OUTRO)) / OUTRO;
        const bow = Math.sin(Math.PI * clamp(u / .6, 0, 1));
        P = restPose(-4 - 18 * bow);
        P.headTilt = -2 - 10 * bow;
        P.n1 = lerp(60, 30, u); P.n2 = -50; P.f1 = lerp(-10, 8, u);
        op = 1 - sm((u - .55) / .45);
        yOff = -26 * sm((u - .55) / .45);
        if (!outroDone && u > .5) {
          outroDone = true;
          chime.outro();
          for (let i = 0; i < 90; i++) {
            const a = rand(0, TAU), r = rand(8, 46);
            addPowder(top.x + Math.cos(a) * r, top.y - 60 + Math.sin(a) * r * 1.4, {
              vx: -Math.sin(a) * 120 + rand(-20, 20), vy: Math.cos(a) * 80 - rand(60, 160), g: 16, drag: .7, life: rand(4, 7), s: rand(1.8, 6)
            });
          }
        }
      }

      if (leaving >= 0) { op *= 1 - sm(leaving); yOff -= 24 * sm(leaving); sc *= 1 - .25 * leaving; }
      wrap.setAttribute('opacity', op.toFixed(3));
      wrap.setAttribute('transform', `translate(${top.x.toFixed(1)} ${(top.y - 2 + yOff).toFixed(1)}) scale(${sc.toFixed(3)} ${sc.toFixed(3)})`);
      rig.pose(P,et,APPEAR,SHOW_DUR,OUTRO);
      if (contact) {
        const point = handPoint(contact);
        if (point) burstImpact(point.x, point.y);
      }
      const blink = Math.max(0, 1 - Math.abs((et + .4) % 3.7 - 1.85) / .11);
      rig.eyes.setAttribute('transform', 'translate(0 -1) scale(1 ' + (1 - .93 * blink) + ') translate(0 1)');
      drawParticles(dt);
      return { active: true, elapsed: +et.toFixed(2) };
    }

    return { render, trigger, hide: hideNow, canvas: cv };
  };
})();
