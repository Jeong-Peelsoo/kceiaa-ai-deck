/* 2쪽 맺음에서 로봇이 손에 올려 든 SDGs 지구 — KCEIAA 덱 1쪽 표지 지구(graph/sdg_globe.js)의 격자 · 셰이더 · 17색 둘레 띠를 그대로 옮겼다(2026-12-03 사용자 지시).
   그 파일은 제 캔버스에 그리므로, 여기서는 룰렛 무대(three.js)에 얹을 묶음을 돌려준다. 텍스처는 도입영상/module/earth_day.js(NASA Blue Marble 녹색 보정본, 같은 파일).
   지구 위 빛점은 장식이며 자료와 무관하다.
   2026-12-04 사용자 지시 — 홀로그램으로 나타난 뒤 실제 색이 아니라 홀로그램 지구 꼴(투명 청록 몸체 · 경위선 · 점묘 대륙 · 비치는 뒷면)로 바뀐다. 17색 띠 · SDG 빛점은 그대로 둔다. */
window.KHTeamSdg = function (T, im) {
  "use strict";
  const SDG = ['#E5243B', '#DDA63A', '#4C9F38', '#C5192D', '#FF3A21', '#26BDE2', '#FCC30B', '#A21942', '#FD6925',
    '#DD1367', '#FD9D24', '#BF8B2E', '#3F7E44', '#0A97D9', '#56C02B', '#00689D', '#19486A'];
  const EXT = 1.25, RING = 1.13, KOREA = 127, SLOW = 16, D2R = Math.PI / 180;      // SLOW — 도는 속도(°/s). 표지(7)보다 빨리 돌려 작은 지구에서도 회전이 보이게 한다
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
    const U = { uLv: { value: -1 }, uHolo: { value: 0 }, uRev: { value: 1.2 }, uForm: { value: 0 }, uBack: { value: 0 }, uTex: { value: tex }, uRot: { value: new T.Matrix4() }, uTime: { value: 0 }, uGlow: { value: 0 }, uDim: { value: 1 },
      uSdg: { value: sdg }, uRingRot: { value: 0 }, uRing: { value: 1 }, uHalo: { value: 1 }, uSweep: { value: 1 }, uNeon: { value: 0 } };
    const globe = new T.Mesh(geo, new T.ShaderMaterial({ uniforms: U,
      vertexShader: `uniform mat4 uRot; varying vec2 vUv; varying vec3 vN;
        void main(){ vec3 p = (uRot * vec4(position, 1.)).xyz; vN = p; vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.); }`,
      fragmentShader: `uniform sampler2D uTex; uniform float uTime, uGlow, uDim, uHolo, uRev, uForm, uBack; uniform vec3 uSdg[17]; varying vec2 vUv; varying vec3 vN;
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
          // 홀로그램 — 아래에서 위로 드러난다(uRev). uHolo 1 이면 청록 주사선, 0 이면 실제 색
          float e = uRev - (vN.y * .5 + .5) - .12 * h(floor(vN.xy * 46.)); if (e < 0.) discard;
          float scl = .72 + .28 * sin(gl_FragCoord.y * 1.6 - uTime * 9.);
          vec3 HC = vec3(.28, .86, 1.);
          vec3 ho = HC * (dot(col, vec3(.3, .59, .11)) * 3. + .16 + fr * 1.1) * scl;
          // 홀로그램 지구 꼴(uForm 0 → 1, 2026-12-04 사용자 지시 — 점묘는 허술하다, 홀로그램이되 세밀한 사이버 지구로) — 실제 지형 명암을 청록 단계로 옮긴 대륙 · 빛나는 해안선 · 촘촘한 경위선(15° · 5°) · 바다의 육각 격자 · 흐르는 자료 띠 · 밝은 둘레. SDG 빛점과 한반도 점은 제 색을 둔다
          float lnd = 1. - ocean, Lm = dot(texture2D(uTex, vUv).rgb, vec3(.3, .59, .11));
          float oc2 = sea(texture2D(uTex, vUv, 1.5).rgb), cst = exp(-pow((oc2 - .5) * 4.2, 2.));   // 해안선 — 흐린 판의 바다 · 육지 경계(계단 없이 매끈하다)
          vec2 gw = clamp(fwidth(ll), .01, 2.), cw = gw * vec2(cos(radians(ll.y)), 1.);
          vec2 g15 = abs(fract(ll / 15. + .5) - .5) * 15., g5 = abs(fract(ll / 5. + .5) - .5) * 5.; g15.x *= cos(radians(ll.y)); g5.x *= cos(radians(ll.y));
          vec2 l15 = 1. - smoothstep(cw * .5, cw * 1.6, g15), l5 = 1. - smoothstep(cw * .4, cw * 1.2, g5);
          float grat = max(l15.x * step(abs(ll.y), 80.), l15.y), fine = max(l5.x * step(abs(ll.y), 80.), l5.y) * (1. - grat);
          vec2 hx = vec2(ll.x * cos(radians(ll.y)), ll.y) / 2.2; vec2 hr = vec2(1., 1.732), ha1 = mod(hx, hr) - hr * .5, hb1 = mod(hx - hr * .5, hr) - hr * .5;
          vec2 hq = dot(ha1, ha1) < dot(hb1, hb1) ? ha1 : hb1; float hexd = .5 - max(abs(hq.x) * .866 + abs(hq.y) * .5, abs(hq.y));
          float hex = (1. - smoothstep(.0, .06 + fwidth(hx.x) * 1.5, hexd)) * ocean;                       // 바다의 육각 격자
          float flow = pow(max(0., sin(ll.x * .35 - uTime * 2.2 + ll.y * .12)), 24.) * (.4 + .6 * lnd) + pow(max(0., sin(ll.y * 1.1 + uTime * 1.4)), 60.) * .5;   // 자료 띠 — 경도 · 위도 방향으로 흐른다
          float rim = uBack > .5 ? 0. : fr;
          vec3 landC = mix(vec3(.03, .26, .38), vec3(.40, .92, .95), smoothstep(.05, .6, Lm)) * (.78 + 1.0 * Lm);   // 지형 명암 → 청록 단계(산 · 들 · 강의 결이 남는다)
          vec3 hg = mix(vec3(.008, .035, .10) + HC * hex * .13, landC, lnd) + vec3(.6, 1., 1.) * cst * 1.1 + HC * (grat * (.42 - .22 * lnd) + fine * (.05 + .07 * lnd) + flow * .5 + rim * 1.4);
          hg *= (.86 + .14 * scl) * (1. + .25 * uGlow);
          hg = mix(hg, dotC * 1.3 + .08, dotA * .95) + haloC * .28;
          float ha = clamp(.42 + lnd * .5 + cst * .6 + grat * .35 + fine * .1 + hex * .12 + flow * .35 + rim * .85 + dotA, 0., 1.);
          // 위에서 아래로 훑으며 바뀐다 — 경계에 밝은 띠
          float fe = uForm * 1.3 - (1. - (vN.y * .5 + .5)) - .1, fk = smoothstep(0., .14, fe);
          vec3 sc = mix(col, ho, uHolo);
          col = mix(sc, hg, fk) + vec3(.6, .95, 1.) * exp(-e * 18.) * step(uRev, 1.19)
              + vec3(.55, .95, 1.) * exp(-abs(fe) * 34.) * step(.001, uForm) * step(uForm, .999);
          float al = mix(1. - .28 * uHolo, ha, fk);
          if (uBack > .5) al *= .16 * uForm;            // 뒷면 — 홀로그램 꼴에서만 비쳐 보인다
          gl_FragColor = vec4(col, al);
        }`, transparent: true, depthTest: false, depthWrite: false }));
    globe.renderOrder = 2;
    // 뒷면 — 같은 셰이더를 안쪽 면으로 그려 투명한 홀로그램 지구의 반대편 경위선 · 대륙이 비쳐 보이게 한다
    const back = new T.Mesh(geo, globe.material.clone()); back.material.uniforms = { ...U, uBack: { value: 1 } }; back.material.side = T.BackSide;
    // 바깥 빛 + 17색 둘레 띠 — 화면 평면의 사각형 하나(지구 뒤)
    const halo = new T.Mesh(new T.PlaneGeometry(2 * EXT, 2 * EXT), new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false,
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
    halo.renderOrder = 8; back.renderOrder = 8.5; globe.renderOrder = 9;
  /* 모래바람 — 3쪽으로 나갈 때(2026-12-03 사용자 지시) 홀로그램이 된 지구와 17색 띠가 위에서부터 모래로 풀려 돌며 바람에 실려 간다 */
  const net = (() => {
    const N = 30000, M = 7000, P = new Float32Array((N + M) * 3), Q = new Float32Array((N + M) * 4), V = new Float32Array((N + M) * 2);
    for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963; P.set([r * Math.sin(a), y, r * Math.cos(a)], i * 3); V.set([(Math.atan2(Math.sin(a), Math.cos(a)) / D2R + 180) / 360, Math.asin(y) / D2R / 180 + .5], i * 2); Q.set([Math.random(), Math.random(), Math.random(), 0], i * 4); }
    for (let i = N; i < N + M; i++) { const a = Math.random() * 6.28318, r = 1.066 + Math.random() * .06; P.set([Math.sin(a) * r, Math.cos(a) * r, 0], i * 3); Q.set([Math.random(), Math.random(), Math.random(), 1], i * 4); }
    const b = new T.BufferGeometry(); b.setAttribute("position", new T.BufferAttribute(P, 3)); b.setAttribute("aQ", new T.BufferAttribute(Q, 4)); b.setAttribute("aV", new T.BufferAttribute(V, 2));
    const n = new T.Points(b, new T.ShaderMaterial({ uniforms: U, transparent: true, depthTest: false, depthWrite: false, vertexShader: `
      attribute vec4 aQ; attribute vec2 aV; uniform mat4 uRot; uniform sampler2D uTex; uniform float uLv, uRingRot; uniform vec3 uSdg[17]; varying vec4 vC;
      void main(){ bool ring = aQ.w > .5; vec3 p = ring ? position : (uRot * vec4(position, 1.)).xyz;
        float d = .55 + (1. - clamp(p.y * .5 + .5, 0., 1.)) * .75 + aQ.x * .12, u = max(uLv - d, 0.), k = smoothstep(0., 1.5, u);
        vec3 c = ring ? uSdg[int(floor(fract((atan(p.x, p.y) + uRingRot) / 6.2831853) * 16.999))] : texture2DLodEXT_(uTex, aV);
        c = ring ? c * 1.2 : mix(c * 1.5, vec3(.28, .86, 1.) * (dot(c, vec3(.3, .59, .11)) * 2.2 + .25), .62); c = mix(c, vec3(.75, .96, 1.), .55 * exp(-u * 6.) + .25 * k);
        float q = k * k * (2.6 + 2.2 * aQ.y), r = 1. + k * (.35 + 1.5 * aQ.z); vec3 o = p; o.xz = mat2(cos(q), -sin(q), sin(q), cos(q)) * p.xz * r;      // 돌며 벌어지고
        o.x += u * u * (.75 + 1.5 * aQ.y); o.y += sin(o.x * 2.1 + aQ.x * 6.3 + uLv * 1.7) * .3 * k + u * u * (.5 * aQ.z - .12);                             // 바람에 실려 오른쪽으로
        o.z = clamp(o.z, -1.6, 1.6); gl_Position = projectionMatrix * modelViewMatrix * vec4(o, 1.); gl_PointSize = mix(2.6, 1.6 + 2.8 * aQ.y * aQ.y, k);
        vC = vec4(c, smoothstep(d - .06, d + .02, uLv) * (1. - smoothstep(.75, 1.6, u + aQ.x * .35)) * (ring ? 1. : smoothstep(-.5, .1, p.z + k)) * .9); }`.replace("texture2DLodEXT_(uTex, aV)", "textureLod(uTex, aV, 2.).rgb"),
      fragmentShader: "varying vec4 vC; void main(){ if (vC.a < .01) discard; gl_FragColor = vC; }" }));
    n.frustumCulled = false; n.renderOrder = 10; n.visible = false; return n;
  })();
  const g = new T.Group(); g.add(halo, back, globe, net); g.visible = false;
  const A = new T.Matrix4(), B = new T.Matrix4();
  return { g, draw(t, now, big = 0, T1 = 2, lv = -1) {                       // big 0 손 위 → 1 크게. 다 커지는 때(T1)에 한반도가 정면에 오도록 커지는 동안 더 돈다
    net.visible = lv >= 0; U.uLv.value = lv;        // lv — 3쪽으로 나가기 시작한 뒤 초
    U.uRev.value = 1.2 * Math.min(1, Math.max(0, t / .9)); U.uHolo.value = 1;     // 홀로그램 주사선으로 나타나고(0 – .9 초)
    { const x = Math.min(1, Math.max(0, (t - 1) / 1.4)); U.uForm.value = x * x * (3 - 2 * x); }      // 이어 위에서부터 홀로그램 지구 꼴로 바뀐다(1 – 2.4 초, 2026-12-04 사용자 지시 — 종전엔 실제 색으로 바뀌었다)
    const lo = Math.min(1, Math.max(0, lv / .55)); if (lv >= 0) { U.uHolo.value = Math.max(U.uHolo.value, lo * lo * (3 - 2 * lo)); if (lv > .55) U.uRev.value = Math.min(U.uRev.value, 1.07 - (lv - .55) / .75); }        // 홀로그램으로 바뀐 뒤 위에서부터 걷힌다
    const ro = lv < .5 ? 1 : Math.max(0, 1 - (lv - .5) / .5);
    //                               // t — 나타난 뒤 초. 빠르게 돌며 커지다가 한반도에서 느려지고 둘레 띠가 그려진다
    const p = Math.min(1, Math.max(0, t / 2)), q = Math.min(1, p / .4) - 1;
    U.uRot.value.copy(A.makeRotationZ(-.18).multiply(B.makeRotationX(22 * D2R))).multiply(B.makeRotationY((-KOREA + SLOW * Math.max(0, t - 2) + big * (360 - SLOW * (T1 - 2) % 360) - Math.pow(2, -10 * p) * 540) * D2R));
    U.uTime.value = now; U.uRingRot.value = -now * .35; U.uSweep.value = 1.02 - 1.02 * Math.pow(1 - Math.min(1, Math.max(0, (p - .18) / .62)), 3); U.uGlow.value = .32 + .06 * Math.sin(now * 1.1) + 1.1 * Math.sin(Math.PI * big); U.uHalo.value = .6 * ro; U.uRing.value = ro; U.uNeon.value = .25 * ro;
    return 1 + 3.2 * q * q * q + 2.2 * q * q;              // 크기(살짝 넘쳤다 돌아온다)
  } };
};
