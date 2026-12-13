/* 표지 SDGs 지구본 — 한일기술사회 덱(ppt-제55회한일기술사회발표) 맺음 장의 녹색 지구본에서 지구 · 17색 빛점 · 17색 둘레 띠만 옮겼다(2026-11-26 사용자 지시).
   도입 연출(우주 판 · 섬광 · 문구 · 자리 옮김)은 가져오지 않았다 — 표지에서는 처음부터 자리에 앉아 천천히 돈다.
   init() 의 구 격자 · 셰이더 · 둘레 띠는 원본 finaleGlobe 의 것 그대로다. 텍스처 module/earth_day.js(NASA Blue Marble 녹색 보정본), three.js 는 graph/vendor 사본.
   지구 위 점 — 6° 칸마다 해시로 고른 육지 칸에 SDG 엠블럼 17색 빛점을 찍는다(장식. 자료와 무관). 둘레 띠 — 목표 1–17 공식 색.
   캔버스가 든 장(section.slide)이 켜져(.on) 있을 때만 그린다. WebGL 이 없으면 아무것도 그리지 않는다.
   도입 연출(2026-11-28 사용자 지시 — 1쪽 동적 효과) — 장이 켜질 때마다 작게 시작해 커지며 빠르게 돌다가 한반도(127°E)에 멈추고,
   17색 둘레 띠가 시계 방향으로 그려진다. window.sdgGlobe.pulse() 는 빛을 한 번 번쩍인다(1쪽 목차에서 날아온 빛점이 닿을 때, graph/motion_cover.js).
   둘레 띠는 천천히 돌다가 4 ~ 10초마다 한 번 갑자기 빠르게 한 바퀴 남짓 돌고 다시 느려진다(2026-11-28 사용자 지시). window.sdgGlobe.ring() 은 띠의 지금 각(라디안, 시계 방향)이다.
   동작 줄이기 · ?print 에서는 연출 없이 끝 상태로 그린다.
   쓰는 법  <canvas class="sdgglobe" data-three-src="graph/vendor/three-r170.iife.js" data-tex-src="module/earth_day.js"></canvas> */
(function(){
  'use strict';
  const cv = document.querySelector('canvas.sdgglobe'); if (!cv) return;
  const sec = cv.closest('section.slide'), box = cv.parentNode;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches || new URLSearchParams(location.search).has('print');
  const INTRO = 2.8, SPIN = 540;                     // 도입 연출 길이(초) · 처음 덜 돈 각(°) — 이만큼 빠르게 돌아 한반도에 멈춘다
  let intro = 0, boost = 0, boostT = 0, wasOn = false;
  const SDG = ['#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B', '#A21942', '#FD6925',
    '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'];   // 목표 1–17 공식 색
  const EXT = 1.25, RING = 1.13;                     // 캔버스 반폭(지구 반지름 1 기준) · 둘레 띠 바깥 반지름
  const KOREA = 127, SLOW = 7, D2R = Math.PI / 180;  // 처음 보이는 경도 · 도는 속도(°/s)
  let T = null, gl = null, raf = 0, t0 = 0, loading = null;
  let ringA = 0, lastNow = 0, burstAt = 0;   // 띠 각 · 직전 그린 시각 · 다음 빠른 회전 시작 시각

  function load(){
    if (loading) return loading;
    const add = src => new Promise((ok, no) => { const e = document.createElement('script'); e.src = src; e.onload = ok; e.onerror = no; document.head.appendChild(e); });
    // ⚠ 텍스처는 base64 JS 로 받는다 — file:// 에서 <img> 그림은 WebGL 에 올릴 수 없다
    const img = (typeof EARTH_DAY !== 'undefined' ? Promise.resolve() : add(cv.dataset.texSrc)).then(() => new Promise((ok, no) => {
      const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = EARTH_DAY.src; }));
    loading = Promise.all([window.THREE ? Promise.resolve() : add(cv.dataset.threeSrc), img]).then(([, im]) => { T = window.THREE; init(im); })
      .catch(e => console.error('SDGs 지구본을 준비하지 못했다', e));
    return loading;
  }
  function init(im){
    let renderer;
    try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); } catch (e) { return; }
    renderer.setClearColor(0x000000, 0);
    const tex = new T.Texture(im); tex.needsUpdate = true; tex.anisotropy = 8;   // 색 공간 변환 없이 sRGB 그대로 쓴다(셰이더도 변환하지 않는다)
    tex.minFilter = T.LinearMipmapLinearFilter;
    const sdg = SDG.map(h => new T.Color().setRGB(...[1, 3, 5].map(k => parseInt(h.substr(k, 2), 16) / 255), T.NoColorSpace));
    // 구 — 경위 격자로 직접 짠다(uv = 정방형 텍스처 좌표 그대로)
    const NX = 256, NY = 128, pos = [], uv = [], idx = [];
    for (let j = 0; j <= NY; j++) for (let i = 0; i <= NX; i++) {
      const lon = -180 + 360 * i / NX, lat = -90 + 180 * j / NY, Lo = lon * D2R, F = lat * D2R;
      pos.push(Math.cos(F) * Math.sin(Lo), Math.sin(F), Math.cos(F) * Math.cos(Lo)); uv.push(i / NX, j / NY);
    }
    for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { const a = j * (NX + 1) + i, b = a + NX + 1; idx.push(a, a + 1, b, b, a + 1, b + 1); }   // 바깥에서 반시계 — 앞면
    const geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); geo.setIndex(idx);
    const U = { uTex: { value: tex }, uSnow: { value: 0 }, uRot: { value: new T.Matrix4() }, uTime: { value: 0 }, uGlow: { value: 0 }, uDim: { value: 1 },
      uSdg: { value: sdg }, uRingRot: { value: 0 }, uRing: { value: 1 }, uHalo: { value: 1 }, uSweep: { value: 1 }, uNeon: { value: 0 } };
    const globe = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U,
      vertexShader: `uniform mat4 uRot; varying vec2 vUv; varying vec3 vN;
        void main(){ vec3 p = (uRot * vec4(position, 1.)).xyz; vN = p; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uTime, uGlow, uDim, uSnow; uniform vec3 uSdg[17]; varying vec2 vUv; varying vec3 vN;
        float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
        float sea(vec3 c){ return smoothstep(.02, .12, c.b - max(c.r, c.g)); }
        void main(){
          vec3 c = texture2D(uTex, vUv).rgb;
          float ocean = sea(c);
          // 육지는 채도를 조금 올리고 초록을 살린다(녹색 지구)
          float lum = dot(c, vec3(.3, .59, .11));
          vec3 land = mix(vec3(lum), c, 1.3); land.g *= 1.07;
          c = mix(land, c * vec3(.9, 1., 1.05), ocean);
          // SDG 빛점 — 6° 칸, 이웃 9칸을 보아 칸 경계에서 잘리지 않게
          vec2 ll = vec2(vUv.x * 360. - 180., vUv.y * 180. - 90.);
          // 경위도에 고정한 적설선. 지형의 명암과 해안선을 살리고 북쪽부터 덮는다.
          if (uSnow > 0. && ll.y > 0.) {
            float relief = smoothstep(.14, .63, lum);
            float edge = 8. + 55. * (1. - uSnow) + 4. * sin(radians(ll.x * 6.));
            float cover = smoothstep(edge, edge + 23., ll.y + 10. * (relief - .5));
            float landMask = 1. - smoothstep(.02, .10, c.b - max(c.r, c.g));
            vec3 frost = mix(vec3(.53,.69,.84), vec3(.99,1.,1.), relief);
            float depth = cover * landMask * smoothstep(0., .45, uSnow);
            c = mix(c, frost, .97 * depth);
          }
          vec2 id0 = floor((ll + vec2(180., 90.)) / 6.);
          vec3 dotC = vec3(0.); float dotA = 0., haloA = 0.; vec3 haloC = vec3(0.);
          for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) {
            vec2 id = id0 + vec2(float(dx), float(dy));
            float r = h(id);
            if (r > .36) continue;
            vec2 ctr = (id + .5 + (vec2(h(id + 17.3), h(id + 41.7)) - .5) * .6) * 6. - vec2(180., 90.);
            if (abs(ctr.y) > 72.) continue;
            vec3 cc = texture2D(uTex, vec2((ctr.x + 180.) / 360., (ctr.y + 90.) / 180.)).rgb;
            if (sea(cc) > .5) continue;
            vec2 d = ll - ctr; d.x = mod(d.x + 180., 360.) - 180.; d.x *= cos(radians(ll.y));
            float q = length(d);
            int k = int(floor(h(id + 5.1) * 16.999));
            float tw = .55 + .45 * sin(uTime * 2.4 + r * 60.);
            float core = smoothstep(1.15, .35, q), halo = exp(-q * q / 4.5) * tw;
            if (core > dotA) { dotA = core; dotC = uSdg[k]; }
            haloC += uSdg[k] * halo; haloA += halo;
          }
          // 한반도 중앙에 고정한 파란 빛점(동경 127.4°, 북위 38.3°).
          vec2 koreaOffset = ll - vec2(127.4, 38.3);
          koreaOffset.x *= cos(radians(38.3));
          float koreaDistance = length(koreaOffset);
          float koreaCore = 1. - smoothstep(.42, 1.05, koreaDistance);
          vec3 koreaBlue = vec3(.10, .48, 1.);
          dotC = mix(dotC, koreaBlue, koreaCore);
          dotA = max(dotA, koreaCore);
          haloC += koreaBlue * exp(-koreaDistance * koreaDistance / 4.5) * (.85 + .15 * sin(uTime * 2.4));
          c = mix(c, dotC * 1.15, dotA * .9);
          // 빛 — 좌상 앞쪽에서. 바다는 반사광
          vec3 n = normalize(vN), Lt = normalize(vec3(-.45, .5, .78));
          float dif = max(dot(n, Lt), 0.);
          vec3 col = c * (.36 + .82 * dif) * uDim;
          col += haloC * (.22 + .3 * uGlow);
          col += pow(max(dot(n, normalize(Lt + vec3(0., 0., 1.))), 0.), 46.) * ocean * .5;
          float fr = pow(1. - max(n.z, 0.), 3.2);
          col += vec3(.36, .9, .66) * fr * (.22 + .45 * uGlow);
          col *= 1. + .16 * uGlow;
          gl_FragColor = vec4(col, 1.);
        }` }));
    globe.renderOrder = 2;
    // 바깥 빛 + 17색 둘레 띠 — 화면 평면의 사각형 하나(지구 뒤)
    const halo = new T.Mesh(new T.PlaneGeometry(2 * EXT, 2 * EXT), new T.ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false,
      vertexShader: `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
      fragmentShader: `uniform float uGlow, uRingRot, uRing, uHalo, uSweep, uNeon; uniform vec3 uSdg[17]; varying vec2 vP;
        void main(){
          float r = length(vP);
          float g = (exp(-max(r - 1., 0.) * 22.) * .55 + exp(-max(r - 1., 0.) * 6.) * .32) * (.3 + .7 * uGlow) * uHalo;
          g *= 1. - smoothstep(${(EXT - .12).toFixed(2)}, ${EXT.toFixed(2)}, r);   // 캔버스 가장자리에서 0 — 네모 테두리가 보이지 않게
          vec3 col = vec3(.5, 1., .78);
          float a = g * step(.995, r);
          float band = smoothstep(1.062, 1.07, r) * (1. - smoothstep(${(RING - .008).toFixed(3)}, ${RING.toFixed(3)}, r));
          float u = fract((atan(vP.x, vP.y) + uRingRot) / 6.2831853) * 17.;
          float f = fract(u), gap = smoothstep(.0, .07, f) * (1. - smoothstep(.93, 1., f));
          float sw = fract(atan(vP.x, vP.y) / 6.2831853 + 1.);   // 12시에서 시계 방향 0 → 1 — 도입 때 띠를 이 순서로 그린다
          float ring = band * gap * uRing * (1. - smoothstep(uSweep - .015, uSweep, sw));
          vec3 rc = uSdg[int(floor(u))] * (1. + .45 * uGlow);
          rc = mix(rc, rc * 1.5 + .22, min(uNeon, 1.));   // 네온 — 띠의 색을 밝게 띄운다
          col = mix(col, rc, ring); a = max(a, ring);
          float nb = exp(-abs(r - 1.096) * 26.) * uNeon * .75 * (1. - ring) * (1. - smoothstep(1.2, 1.25, r)) * step(1.002, r);   // 네온 — 띠 안팎으로 그 칸의 색이 번진다
          col = mix(col, rc, min(nb * 1.4, 1.)); a = max(a, nb);
          gl_FragColor = vec4(col, a);
        }` }));
    halo.position.z = -2; halo.renderOrder = 1;
    const scene = new T.Scene(); scene.add(halo, globe);
    const cam = new T.OrthographicCamera(-EXT, EXT, EXT, -EXT, -10, 10); cam.position.z = 5;
    gl = { renderer, scene, cam, U, globe };
  }

  /* 크기 — 칸에 들어가는 가장 큰 정사각형. 그리기 버퍼는 무대 배율(--K)과 화소 배율을 곱해 잡는다(흐리지 않게, 1800 상한) */
  function size(){
    const w = box.clientWidth, h = box.clientHeight, s = Math.max(0, Math.min(w, h)); if (!s || !gl) return false;
    Object.assign(cv.style, { width: s + 'px', height: s + 'px', left: (w - s) + 'px', top: '0px' });   // 오른쪽 위에 붙인다 — 왼쪽 아래 SDG 로고와 둘레 띠가 겹치지 않게
    const K = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--K')) || 1;
    const px = Math.round(Math.min(1800, s * Math.min(2.5, K * (devicePixelRatio || 1))));
    gl.renderer.setPixelRatio(1); gl.renderer.setSize(px, px, false);
    return true;
  }
  function frame(now){
    raf = 0;
    if (!gl || !sec.classList.contains('on')) return;
    // 렉 방지(2026-12-13): 표지 원형 거울 영상(graph/cover_cinema.js)이 지구본을 가리는 동안에는 그리지 않는다 — 보이지 않는 WebGL 렌더가 영상과 GPU 를 다퉜다
    if (cv.style.visibility === 'hidden') { lastNow = 0; if (!RM) raf = requestAnimationFrame(frame); return; }
    const t = RM ? 0 : (now - t0) / 1000, U = gl.U;
    // 도입 — p 0 → 1. 회전은 지수 감속(expo.out)으로 한반도에 내려앉고, 크기는 살짝 넘쳤다 돌아온다(back.out), 띠는 그 뒤를 따라 그린다
    const p = RM || !intro ? 1 : Math.min(1, (now - intro) / 1000 / INTRO);
    const eSpin = p >= 1 ? 1 : 1 - Math.pow(2, -10 * p), q = Math.min(1, p / .55), c1 = 2.2;
    const eScale = 1 + (c1 + 1) * Math.pow(q - 1, 3) + c1 * Math.pow(q - 1, 2);
    const eRing = Math.min(1, Math.max(0, (p - .18) / .62)), eR = 1 - Math.pow(1 - eRing, 3);
    cv.style.transform = p >= 1 ? '' : `scale(${(.42 + .58 * eScale).toFixed(4)})`;
    const spin = -(1 - eSpin) * SPIN;
    U.uRot.value.copy(new T.Matrix4().makeRotationZ(-.18).multiply(new T.Matrix4().makeRotationX(22 * D2R)).multiply(new T.Matrix4().makeRotationY((-KOREA + SLOW * t + spin) * D2R)));
    U.uTime.value = now / 1000; // 띠 — 기본 .12 rad/s, 빠른 회전 1.4초 동안 sin 모양으로 최고 +6 rad/s(한 바퀴 남짓 더 돈다)
    const dt = lastNow ? Math.min(.1, (now - lastNow) / 1000) : 0; lastNow = now;
    if (!burstAt) burstAt = now + 6000 + Math.random() * 3000;
    let w = .12; const bx = (now - burstAt) / 1400;
    if (!RM && bx >= 0) { if (bx < 1) w += 6 * Math.sin(Math.PI * bx); else burstAt = now + 4000 + Math.random() * 6000; }
    if (ext != null) ringA = ext; else ringA += RM ? 0 : w * dt;
    U.uRingRot.value = -ringA; U.uNeon.value = neon;
    const b = boost * Math.exp(-(now - boostT) / 380), land = p < 1 ? Math.exp(-Math.pow((p - .62) / .12, 2)) : 0;   // 빛점이 닿을 때 · 한반도에 멈출 때 번쩍임
    U.uGlow.value = .32 + .06 * Math.sin(now / 900) + .9 * b + .7 * land; U.uDim.value = 1; U.uHalo.value = .6 + .5 * b + .5 * land; U.uRing.value = 1; U.uSweep.value = eR;
    U.uSnow.value += (snowTarget - U.uSnow.value) * (1 - Math.exp(-3.5 * dt));
    if (Math.abs(U.uSnow.value - snowTarget) < .001) U.uSnow.value = snowTarget;
    gl.renderer.render(gl.scene, gl.cam);
    if (!cv.classList.contains('ready')) cv.classList.add('ready');   // 매 프레임 class 속성을 다시 쓰지 않는다
    if (!RM) raf = requestAnimationFrame(frame);
  }
  function wake(){
    const on = sec.classList.contains('on');
    if (on && !wasOn) { snowTarget = 0; if (gl) gl.U.uSnow.value = 0; intro = 0; burstAt = 0; lastNow = 0; }   // 장에 새로 들어설 때마다 도입을 다시 — 시작 시각은 그릴 준비가 된 때로 잡는다(첫 장은 텍스처를 받는 동안 기다린다)
    wasOn = on;
    if (!on) return;
    load().then(() => { if (!gl || raf) return; if (!t0) t0 = performance.now(); if (!intro) intro = performance.now(); if (size()) raf = requestAnimationFrame(frame); });
  }
  // replay — 표지 '이전'(2026-11-29 사용자 지시): 도입 연출뿐 아니라 회전 위치(경과 시간 t0) · 둘레 띠 각까지 처음 상태로 되돌린다
  // drive — 표지 독무(2026-11-29 사용자 지시, graph/motion_cover.js): 띠의 각을 밖에서 정하고(다람쥐가 쳇바퀴처럼 돌린다) 네온 세기를 준다. drive(null) 이면 그 각에서 평소 회전으로 돌아간다
  let ext = null, neon = 0;
  let snowTarget = 0;
  window.sdgGlobe = {
    snow(amount) { snowTarget = Math.min(1, Math.max(0, amount)); },
    drive(a, n){ if (a == null) { if (ext != null) burstAt = 0; ext = null; neon = 0; } else { ext = a; neon = n || 0; } }, ring: () => ringA, replay(){ snowTarget = 0; if (gl) gl.U.uSnow.value = 0; const now = performance.now(); t0 = now; intro = now; burstAt = 0; ringA = 0; lastNow = 0; boost = 0; }, pulse(k = 1){ boost = Math.min(1.4, boost * Math.exp(-(performance.now() - boostT) / 380) + k); boostT = performance.now(); } };
  new MutationObserver(wake).observe(sec, { attributes: true, attributeFilter: ['class'] });
  addEventListener('resize', () => { if (gl && size() && !raf) raf = requestAnimationFrame(frame); });
  wake();
})();
