/* 2쪽 참여자 — 홀로그램 시연 여섯(kh-team-orbit.js 가 부른다). 2026-12-03 가운데를 실제 프로그램 화면으로 바꿨다(MEMO-431).
   화면 영상 — assets/img/orbit/*.mp4. 102 서버에서 실제 프로그램(102 EcoFlow AI · 소음모델러 · 한글 편집기, 106 강우예측 · BuildingBaseMap · 조사이행검증, 102 VectorCraft)을 진천읍 자료로 돌려 찍고 구간마다 배속했다.
   지도 · 건물 — orbit_gis.js(진천읍 일대 VWorld 위성영상 · 주제도 · 건축물정보, Terrain Tiles 표고).
   가상인 것 — 사업지구 · 교통량 · 조사 기록 · 답변 흐름. 화면 아래 줄에 적는다.
   build3D — 홀로그램 속 입체 · draw2D — 창 · 글(1920 × 1080). 둘 다 시각 t(빛기둥이 켜진 뒤 초)의 함수다. 영상도 t 에 맞춘다. 글자는 20 px 아래로 쓰지 않는다(실제 화면 속 글자는 예외). */
window.KHTeamDemos = (function () {
  "use strict";
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sg = (t, a, b) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); }, out = k => 1 - Math.pow(1 - cl(k), 3), TAU = Math.PI * 2;
  const rnd = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
  const EA = 9.8, EB = 9.8, EC = 16.2;                                                       // EcoFlow a · b · c 길이(초)
  const api = { A: {}, pins: [], EA, EB, EC, rate: 1 };                                      // rate — 시연 시계의 배속(kh-team-orbit.js 가 적는다). 영상도 같은 배속으로 튼다

  /* ---------- 실제 자료 ---------- */
  const LW = 900, LH = 600, SITE = [[.10, .06], [.21, .035], [.235, .115], [.125, .15]], SC = [.168, .09];     // 가상 사업지구(시가지 판 u 동서 · v 남북 0–1) — 시가지 북서쪽 농경지
  const R4 = [[.30, .40], [.44, .43], [.53, .50], [.715, .27], [.80, .52]];                  // 가상 조사 지점(넓은 판)
  const LN = ["위성영상 · 표고", "하천망", "용도지역", "도로망", "보호 · 농업진흥지역"], LC = ["#9fd0ea", "#49a8ff", "#ffe066", "#ff9d5c", "#7be08a"];
  const IM = {}, G = () => window.ORBIT_GIS, has = i => i && i.complete && i.naturalWidth > 0;
  let L = null, KM = [1, 1];
  const VID = ["a_map", "b_chat", "c_chat", "c_hwp", "rain", "bld", "noise", "n_hwp", "chk", "pcmap"], VD = {}; let used = new Set(), FZ = false;
  api.hold = () => Object.values(VD).forEach(v => v.pause());
  api.load = function () {                                        // 그림을 모두 풀어 둔다 — 첫 누름에 멈칫하지 않게
    const g = G(), S = { wide: g.wide.sat, town: g.town.sat }; g.wide.layers.forEach((s, i) => S["l" + i] = s); ["figmap", "pcout", "pages", "a3"].forEach(n => S[n] = `assets/img/orbit/${n}.jpg`); VID.forEach(n => { const v = VD[n] = document.createElement("video"); v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = `assets/img/orbit/${n}.mp4`; v.load(); });
    const km = b => (b[2] - b[0]) * 111.32 * Math.cos((b[1] + b[3]) / 2 * Math.PI / 180); KM = [km(g.wide.bbox), km(g.town.bbox)];
    return Promise.all(Object.keys(S).map(k => new Promise(r => { const i = IM[k] = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(r); i.onerror = r; i.src = S[k]; }))).then(() => {
      layers();
    });
  };
  function layers() {                                             // 2D 도면용 — 위성영상 + 주제도 넷
    if (L) return L; L = [IM.wide, IM.l0, IM.l1, IM.l2, IM.l3].map(i => { const c = document.createElement("canvas"); c.width = LW; c.height = LH; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; if (has(i)) x.drawImage(i, 0, 0, LW, LH); return c; }); return L;
  }
  function field(D) {                                             // 표고 격자 → (u, v) 의 높이(m)
    const s = atob(D.b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); const z = new Uint16Array(a.buffer), { nx, ny } = D;
    return (u, v) => { const X = cl(u) * (nx - 1), Y = cl(v) * (ny - 1), i = Math.min(nx - 2, X | 0), j = Math.min(ny - 2, Y | 0), f = X - i, g = Y - j, q = (a, b) => z[b * nx + a]; return ((q(i, j) * (1 - f) + q(i + 1, j) * f) * (1 - g) + (q(i, j + 1) * (1 - f) + q(i + 1, j + 1) * f) * g) / 10; };
  }

  /* ---------- 홀로그램 입체 ---------- */
  function build3D(T, root, { sm, add, COL }) {
    const G5 = [0, 1, 2, 3].map(() => { const g = new T.Group(); root.add(g); return g; }), TW = 7.6, TH = TW * 2 / 3, gis = G();
    const tex = (i, mip = true) => { const t = new T.Texture(i); t.anisotropy = 8; t.generateMipmaps = mip; if (!mip) t.minFilter = T.LinearFilter; t.needsUpdate = true; return t; };
    /* 판 하나 — 지형 면 · 옆면(잘린 땅) */
    function ground(D, km, ex, sx, sz) {
      const f = field(D.dem), k = TW / (km * 1000) * ex, y = (u, v) => (f(u, v) - D.dem.zmin) * k, g = new T.PlaneGeometry(TW, TH, sx, sz), p = g.attributes.position, q = g.attributes.uv;
      for (let i = 0; i < p.count; i++) p.setZ(i, y(q.getX(i), 1 - q.getY(i))); g.rotateX(-Math.PI / 2); g.computeVertexNormals();
      const P = [], I = [], n = 160, edge = (a, b) => { const s = P.length / 4; for (let i = 0; i <= n; i++) { const u = a[0] + (b[0] - a[0]) * i / n, v = a[1] + (b[1] - a[1]) * i / n, h = y(u, v), X = (u - .5) * TW, Z = (v - .5) * TH; P.push(X, h, Z, 1, X, -.34, Z, 0); if (i < n) { const o = s + i * 2; I.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); } } };
      edge([0, 1], [1, 1]); edge([1, 1], [1, 0]); edge([1, 0], [0, 0]); edge([0, 0], [0, 1]);
      const s = new T.BufferGeometry(), b = new T.InterleavedBuffer(new Float32Array(P), 4); s.setAttribute("position", new T.InterleavedBufferAttribute(b, 3, 0)); s.setAttribute("aT", new T.InterleavedBufferAttribute(b, 1, 3)); s.setIndex(I);
      return { g, s, y, at: (u, v, d = 0) => [(u - .5) * TW, y(u, v) + d, (v - .5) * TH], m: k };
    }
    const WD = ground(gis.wide, KM[0], 3.2, 225, 150), TN5 = ground(gis.town, KM[1], 1.6, 75, 50);
    const SW = tex(IM.wide), ST = tex(IM.town), TL = [0, 1, 2, 3].map(i => tex(IM["l" + i]));
    const VN = "varying vec2 vU; varying vec3 vP,vN; void main(){ vU=uv; vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";
    const LIT = "float lit(vec3 n){ return .50+.80*max(dot(normalize(n),normalize(vec3(-.55,.80,-.42))),0.); }";
    /* 위성영상을 입힌 지형 — 서쪽부터 훑어 나타난다. uK = 주제도 넷이 바탕에 얹히는 정도 · uW = 어두워지는 정도(비) */
    function land(par, gd, map, town) {
      const u = { uM: { value: map }, uA: { value: 0 }, uR: { value: 0 }, uC: { value: new T.Color(COL[G5.indexOf(par)]) }, uK: { value: new T.Vector4() }, uW: { value: 0 }, uG: { value: 0 }, uS: { value: 0 }, uFl: { value: 0 } }; TL.forEach((t, i) => u["uL" + i] = { value: t });
      const m = new T.Mesh(gd.g, sm({ side: T.FrontSide, transparent: true, uniforms: u, vertexShader: VN, fragmentShader: `
        varying vec2 vU; varying vec3 vP,vN; uniform sampler2D uM,uL0,uL1,uL2,uL3; uniform float uT,uA,uR,uW,uG,uS,uFl; uniform vec3 uC; uniform vec4 uK; ${LIT}
        vec3 ov(vec3 c,sampler2D s,float k){ vec4 t=texture2D(s,vU); return mix(c,t.rgb,t.a*k); }
        void main(){ if(vU.x>uR) discard; vec3 c=pow(texture2D(uM,vU).rgb,vec3(.86))*1.12; ${town ? "" : "c=ov(c,uL1,uK.y*.8); c=ov(c,uL3,uK.w*.8); c=ov(c,uL0,uK.x); c=ov(c,uL2,uK.z);"}
          c*=lit(vN); c=mix(c,c*vec3(.42,.56,.78),uW);
          ${town ? `vec2 d=(vU-vec2(${SC[0]},${1 - SC[1]}))*vec2(${(KM[1] * 1000).toFixed(1)},${(KM[1] * 2000 / 3).toFixed(1)}); float r=length(d), w=fwidth(r);
          for(int i=1;i<5;i++){ float R=float(i)*200.; c=mix(c,vec3(1.,.80,.34),(1.-smoothstep(w,w*2.6,abs(r-R)))*step(R,uG)*.95); } c+=vec3(1.,.62,.2)*exp(-pow((r-uG)/26.,2.))*step(2.,uG)*(1.-step(890.,uG))*.8;
          float ins=0.; ${"abcd".split("").map((_, i) => { const a = SITE[i], b = SITE[(i + 1) % 4]; return `ins+=step(0.,(${(b[0] - a[0]).toFixed(4)})*((1.-vU.y)-${a[1].toFixed(4)})-(${(b[1] - a[1]).toFixed(4)})*(vU.x-${a[0].toFixed(4)}));`; }).join(" ")}
          if(ins>3.5) c=mix(c,vec3(1.,.20,.30),(.30+.28*step(.5,fract((vU.x*1.5+vU.y)*46.-uT*.5)))*uS);` : ""}
          float e=exp(-pow((vU.x-uR)*34.,2.))*step(uR,1.02); c+=uC*e*1.2+(uC*.7+.18)*uFl; gl_FragColor=vec4(c,uA); }` }));
      const s = new T.Mesh(gd.s, sm({ transparent: true, uniforms: { uA: u.uA, uR: u.uR, uC: u.uC }, vertexShader: "attribute float aT; varying float vT,vX; void main(){ vT=aT; vX=position.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `varying float vT,vX; uniform float uA,uR; uniform vec3 uC; void main(){ if(vX/${TW.toFixed(2)}+.5>uR) discard; float w=fwidth(vT); vec3 c=mix(vec3(.02,.06,.12),vec3(.10,.16,.22),vT)+uC*(1.-smoothstep(0.,w*2.5,1.-vT))*.9+uC*(1.-smoothstep(0.,w*2.,vT))*.6; gl_FragColor=vec4(c,uA); }` }));
      m.renderOrder = 4; s.renderOrder = 3; par.add(s, m); return { m, s, u };
    }
    /* 1a · 5 — 위성영상 위에 주제도 넷이 떠 있다가 지형에 얹힌다 */
    const stack = par => { const b = land(par, WD, SW), up = TL.map((t, k) => { const m = new T.Mesh(WD.g, sm({ transparent: true, depthWrite: false, uniforms: { uM: { value: t }, uA: { value: 0 }, uF: { value: 0 }, uC: { value: new T.Color(LC[k + 1]) } }, vertexShader: VN, fragmentShader: "varying vec2 vU; varying vec3 vP,vN; uniform sampler2D uM; uniform float uA,uF; uniform vec3 uC; void main(){ vec4 t=texture2D(uM,vU); float b=min(min(vU.x,1.-vU.x)*1.5,min(vU.y,1.-vU.y)), w=fwidth(b), e=1.-smoothstep(w*2.,w*4.,b), g=exp(-b*9.); vec3 c=mix(uC*.35,t.rgb*1.1,t.a); float a=max(t.a*.95,.13); c=mix(c,uC,e); c+=(uC*1.1+.35)*uF*(.35+g+e); gl_FragColor=vec4(c,min(1.,max(a,e)*uA*(1.+uF*.8))); }" })); m.renderOrder = 6 + k; par.add(m); return m; }); return { b, up }; };
    const S1 = stack(G5[0]), WR = land(G5[1], WD, SW);
    /* 1a 생성 연출(2026-12-04 사용자 지시) — 가운데 빛기둥 위에서 아주 크게 번쩍이며 생기고 오른쪽 제자리로 간다. 빛 · 빛살 · 충격파 고리(판 하나, 카메라를 본다) + 튀는 빛알 */
    const FX = new T.Group(); root.add(FX); FX.renderOrder = 12;
    const fxU = { uF: { value: 0 }, uR1: { value: 0 }, uR2: { value: 0 }, uC: { value: new T.Color(COL[0]) } };
    const glow = new T.Mesh(new T.PlaneGeometry(16, 16), sm({ ...add, depthTest: false, uniforms: fxU, vertexShader: "varying vec2 vP; void main(){ vP=position.xy/8.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `
      varying vec2 vP; uniform float uT,uF,uR1,uR2; uniform vec3 uC;
      float ring(float r,float R){ return exp(-pow((r-R)/(.012+.05*R),2.))*(1.-smoothstep(.55,1.,R))*step(.001,R); }
      void main(){ float r=length(vP), a=atan(vP.y,vP.x);
        float core=exp(-r*r*90.)*1.6+exp(-r*r*14.)*.55, rays=(pow(abs(cos(a*4.+uT*.6)),60.)+.6*pow(abs(cos(a*6.-uT*.4)),90.))*exp(-r*4.5);
        vec3 c=(vec3(1.)*core+mix(uC,vec3(1.),.45)*rays)*uF+mix(uC,vec3(.8,.95,1.),.5)*(ring(r,uR1)+.8*ring(r,uR2))*1.3;
        c*=1.-smoothstep(.8,1.,r); gl_FragColor=vec4(c,1.); }` }));
    glow.renderOrder = 12; glow.frustumCulled = false; FX.add(glow);
    const NB = 1400, bp = new Float32Array(NB * 3), br = new Float32Array(NB * 4);
    for (let i = 0; i < NB; i++) { const z = rnd(i + .13) * 2 - 1, f = rnd(i + .71) * TAU, q = Math.sqrt(1 - z * z); bp.set([q * Math.cos(f), z * .55, q * Math.sin(f)], i * 3); br.set([rnd(i + .29), rnd(i + .47), Math.floor(rnd(i + .91) * 5), rnd(i + .63)], i * 4); }
    const bgeo = new T.BufferGeometry(); bgeo.setAttribute("position", new T.BufferAttribute(bp, 3)); bgeo.setAttribute("aR", new T.BufferAttribute(br, 4));
    const burst = new T.Points(bgeo, sm({ ...add, depthTest: false, uniforms: { uB: { value: -1 }, uB2: { value: -1 }, uLC: { value: LC.map(h => new T.Color(h)) } }, vertexShader: `
      attribute vec4 aR; uniform float uB,uB2; uniform vec3 uLC[5]; varying vec4 vC;
      void main(){ float b=aR.w<.6?uB:uB2; float k=1.-exp(-max(b,0.)*(2.2+2.6*aR.x)); vec3 p=position*k*(3.2+4.8*aR.y); p.y-=.9*b*b*aR.x;
        vC=vec4(mix(uLC[int(aR.z)],vec3(1.),.35+.4*aR.y),step(0.,b)*(1.-smoothstep(.25+.9*aR.y,.6+1.1*aR.y,b)));
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=(2.+5.*aR.y*aR.y)*(1.+1.5*exp(-b*4.)); }`, fragmentShader: "varying vec4 vC; void main(){ float d=length(gl_PointCoord-.5); if(vC.a<.01||d>.5) discard; gl_FragColor=vec4(vC.rgb*vC.a*(1.-d*1.6),1.); }" }));
    burst.renderOrder = 13; burst.frustumCulled = false; FX.add(burst); FX.visible = false;
    const W0 = 1.5, WMV = [2.9, 3.75], WDR = 3.9, WFD = [5.0, 5.5];      // 1a 시각(2D 와 같은 시계 — 영상에서 범위 긋기가 끝나는 W0 초부터) — 가운데에서 쌓기 · 오른쪽으로 옮기기[시작, 끝] · 지형에 얹기 · 걷기
    const PC = [0, -.15, .4], PR = [4.7, .45, 0], SCL = [.92, .5];      // 가운데(빛기둥 위) · 오른쪽 제자리 · 크기
    const fl = (w, at, k, d) => w < at ? 0 : k * Math.exp(-(w - at) * d);
    const lay = (S, t, gap, drop, a) => { const c = 1 - sg(t, drop, drop + .9); S.b.u.uA.value = a; S.b.u.uR.value = sg(t, 0, 1) * 1.1; S.b.m.position.y = S.b.s.position.y = -.9; const K = [0, 0, 0, 0]; S.up.forEach((m, k) => { const s = sg(t, .8 + k * .42, 1.6 + k * .42); m.visible = s > 0 && c > .01 && a > 0; m.position.y = -.9 + (k + 1) * gap * c + (1 - s) * 1.6; m.material.uniforms.uA.value = s * a * Math.min(1, c * 3); K[k] = s * (1 - Math.min(1, c * 2.5)); }); S.b.u.uK.value.set(...K); };
    /* 2 — 강우: 빗줄기 · 구름(세기는 강우예측서비스가 받은 예보값) */
    const N = 3000, rp = new Float32Array(N * 6), rr = new Float32Array(N * 8);
    for (let i = 0; i < N; i++) { const a = [rnd(i), rnd(i + .31), rnd(i + .57), rnd(i + .83)]; for (let j = 0; j < 2; j++) { rp[i * 6 + j * 3 + 1] = j; a.forEach((v, q) => rr[i * 8 + j * 4 + q] = v); } }
    const rg = new T.BufferGeometry(); rg.setAttribute("position", new T.BufferAttribute(rp, 3)); rg.setAttribute("aR", new T.BufferAttribute(rr, 4));
    const rain = new T.LineSegments(rg, sm({ ...add, uniforms: { uI: { value: 0 } }, vertexShader: `attribute vec4 aR; uniform float uT,uI; varying float vA;
      void main(){ float k=fract(aR.z+uT*(1.1+.5*aR.w)); vec3 p=vec3((aR.x-.5)*7.3-.18*k,2.3-2.9*k-position.y*.17,(aR.y-.5)*4.8); vA=step(aR.w,uI)*(.18+.38*position.y); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: "varying float vA; void main(){ if(vA<.01) discard; gl_FragColor=vec4(.72,.86,1.,vA); }" }));
    rain.frustumCulled = false; rain.renderOrder = 8; G5[1].add(rain);
    const cn = 260, cg = new T.BufferGeometry(), cp = new Float32Array(cn * 3), cr = new Float32Array(cn);
    for (let i = 0; i < cn; i++) { cp.set([(rnd(i + 5) - .5) * 7.4, 2.2 + .45 * rnd(i + 3), (rnd(i + 9) - .5) * 4.8], i * 3); cr[i] = rnd(i + 77); }
    cg.setAttribute("position", new T.BufferAttribute(cp, 3)); cg.setAttribute("aR", new T.BufferAttribute(cr, 1));
    const cloud = new T.Points(cg, sm({ transparent: true, depthWrite: false, uniforms: { uI: { value: 0 } }, vertexShader: "attribute float aR; uniform float uT; varying float vR; void main(){ vec3 p=position; p.x+=sin(uT*.3+aR*20.)*.2; vR=aR; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=80.+80.*aR; }", fragmentShader: "varying float vR; uniform float uI; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(mix(vec3(.42,.48,.58),vec3(.80,.85,.92),vR),(1.-smoothstep(0.,.5,d))*.24*uI); }" }));
    cloud.frustumCulled = false; cloud.renderOrder = 9; G5[1].add(cloud);
    /* 1b · 3 — 실제 건물(외곽선 · 높이는 건축물정보). 지붕은 위성영상, 벽은 층 무늬. 사업지구에서 가까운 건물부터 솟는다 */
    const BH = TN5.m * 1.375, B = gis.town.bld, V = [], U2 = [], A4 = [], mW = KM[1] * 1000, mH = mW * 2 / 3, ctr = [];
    B.forEach((b, bi) => {
      const n = (b.length - 2) / 2, R = []; for (let i = 0; i < n; i++) R.push(new T.Vector2(b[2 + i * 2], b[3 + i * 2])); let cx = 0, cy = 0, lo = 9; R.forEach(p => { cx += p.x / n; cy += p.y / n; lo = Math.min(lo, TN5.y(p.x, p.y)); }); ctr[bi] = [cx, cy];
      const d = Math.hypot((cx - SC[0]) * mW, (cy - SC[1]) * mH), h = b[0] * BH, q = b[1] >= 0 ? 1 : 0, put = (p, t, w, s) => { V.push((p.x - .5) * TW, lo, (p.y - .5) * TH); U2.push(p.x, 1 - p.y); A4.push(t * h, d, q, w ? s : -1); };
      if (T.ShapeUtils.area(R) > 0) R.reverse();
      T.ShapeUtils.triangulateShape(R, []).forEach(t => t.forEach(i => put(R[i], 1, 0)));
      R.forEach((p, i) => { const r = R[(i + 1) % n], e = new T.Vector2(r.x - p.x, (r.y - p.y) * 2 / 3), s = .30 + .34 * Math.abs(e.x) / (e.length() || 1) + (e.x < 0 ? .1 : 0); [[p, 0], [r, 0], [r, 1], [p, 0], [r, 1], [p, 1]].forEach(([v, t]) => put(v, t, 1, s)); });
    });
    const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.Float32BufferAttribute(V, 3)); bg.setAttribute("uv", new T.Float32BufferAttribute(U2, 2)); bg.setAttribute("aB", new T.Float32BufferAttribute(A4, 4));
    const bm = sm({ uniforms: { uM: { value: ST }, uG: { value: 0 }, uQ: { value: 0 }, uA: { value: 1 } }, transparent: true, vertexShader: `attribute vec4 aB; varying vec4 vB; varying vec2 vU; varying float vY; uniform float uG; void main(){ float g=smoothstep(aB.y,aB.y+130.,uG); vB=aB; vU=uv; vY=aB.x*g; vec3 p=position; p.y+=vY-.004; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }`, fragmentShader: `
      varying vec4 vB; varying vec2 vU; varying float vY; uniform sampler2D uM; uniform float uQ,uT,uA,uG;
      void main(){ vec3 c; if(vB.w<0.) c=pow(texture2D(uM,vU).rgb,vec3(.82))*(1.15+1.1*min(vB.x,.35)); else { float f=fract(vY/${(2.8 * BH).toFixed(5)}); c=vec3(.88,.91,.94)*vB.w*(1.-.34*step(.55,f)); c*=.55+.55*smoothstep(0.,.14,vY); }
        float q=vB.z*uQ; c=mix(c,vec3(1.,.58,.10)*(vB.w<0.?1.1:.4+vB.w),q*(.78+.14*sin(uT*4.))); c+=vec3(1.,.7,.3)*exp(-pow((vB.y+60.-uG)/40.,2.))*.35; gl_FragColor=vec4(c,uA); }` });
    const dq = gis.town.quiet.map(q => { const c = ctr[q.b]; return Math.round(Math.hypot((c[0] - SC[0]) * mW, (c[1] - SC[1]) * mH)); });
    api.count = B.length; api.Q = gis.town.quiet.map((q, i) => ({ ...q, d: dq[i] })).sort((a, b) => a.d - b.d);
    const TB = land(G5[2], TN5, ST, 1), city = new T.Mesh(bg, bm); city.renderOrder = 5; city.frustumCulled = false; G5[2].add(city);
    const pinM = new T.MeshBasicMaterial({ color: "#ffc35a", transparent: true, opacity: .95 }), pins = api.Q.map((q, i) => { const c = ctr[q.b], m = new T.Mesh(new T.CylinderGeometry(.012, .012, 1, 6), pinM); m.userData = { c, y: TN5.y(...c) + B[q.b][0] * BH, h: .3 }; m.renderOrder = 7; G5[2].add(m); return m; });
    const v = new T.Vector3(), pr = (g, p, cam) => { v.set(...p).applyMatrix4(g.matrixWorld).project(cam); return [(v.x + 1) * 960, (1 - v.y) * 540]; };
    const fut = window.ORBIT_RAIN, KMA = fut ? fut.sets[0].data : [0], OM = fut ? fut.sets[1].data : [0], PK = KMA.indexOf(Math.max(...KMA));
    api.hour = t => cl((t - 1) / 6) * (PK + 2); api.PK = PK;
    return { draw(hot, t, now, cam) {
      G5.forEach((g, k) => g.visible = k === hot && k < 3); if (hot < 0) return;
      const sw = Math.sin(now * .35) * .13, O = api.A = {}, ph = hot === 0 ? (t < EA ? 0 : t < EA + EB ? 1 : 2) : -1;
      FX.visible = false;
      if (ph === 0) {
        const w = t - W0, a = sg(w, 0, .2) * (1 - sg(w, ...WFD)), m = sg(w, ...WMV), pop = w < 0 ? 0 : w < .55 ? 1 - Math.pow(1 - w / .55, 3) * Math.cos(w / .55 * 2.2) : 1, s = (SCL[0] * Math.max(.05, pop)) * (1 - m) + SCL[1] * m;
        G5[0].visible = w > 0; G5[0].rotation.set(.42 - .06 * m, (-.10 + .5 * sw) * (1 - m) + (-.30 + sw) * m - (1 - out(w / 1.6)) * 2.4 * (1 - m), 0); G5[0].scale.setScalar(s);
        G5[0].position.set(...PC.map((v, i) => v + (PR[i] - v) * m)); G5[0].position.y += Math.sin(Math.PI * m) * .55; lay(S1, Math.max(0, w), .72, WDR, a);
        S1.b.u.uFl.value = fl(w, 0, 1.3, 3) + fl(w, WMV[0], .6, 4);
        S1.up.forEach((q, k) => { const at = 1.6 + k * .42; q.material.uniforms.uF.value = fl(w, at - .05, 1.6, 5.5) + fl(w, WMV[0], .7, 4); });
        if (w > -.1 && w < WMV[1] + .6) {                      // 번쩍임 — 생길 때 크게, 판이 얹힐 때마다 작게, 다 쌓여 떠날 때 한 번 더
          FX.visible = true; FX.position.set(...PC); FX.position.y += .9; glow.quaternion.copy(cam.quaternion);
          fxU.uF.value = fl(w, 0, 1.5, 3.2) + [0, 1, 2, 3].reduce((q, k) => q + fl(w, 1.55 + k * .42, .45, 7), 0) + fl(w, WMV[0], 1.1, 4.5) + (w < 0 ? sg(w, -.1, 0) * .6 : 0);
          fxU.uR1.value = w < 0 ? 0 : out(w / 1.1) * .95; fxU.uR2.value = w < WMV[0] ? 0 : out((w - WMV[0]) / 1.0) * .95;
          burst.material.uniforms.uB.value = w; burst.material.uniforms.uB2.value = w - WMV[0];
        }
      }
      else G5[0].visible = false;
      if (hot === 1) {
        const k = sg(t, 0, .9), h = api.hour(t), i = Math.floor(h), f = h - i, q = (KMA[i] || 0) * (1 - f) + (KMA[i + 1] || 0) * f, I = cl(q / 5); G5[1].rotation.set(.36, -.28 + sw, 0); G5[1].scale.setScalar(.50); G5[1].position.set(4.7, -1.75, 0); WR.m.position.y = WR.s.position.y = -.9;
        WR.u.uA.value = k; WR.u.uR.value = k * 1.1; WR.u.uW.value = sg(I, 0, .7) * .8; WR.u.uK.value.set(k, 0, 0, 0); rain.material.uniforms.uI.value = I; cloud.material.uniforms.uI.value = sg(h, PK - 14, PK - 2); api.mm = q;
        G5[1].updateMatrixWorld(true); O.names = gis.wide.names.map(n => { const p = WD.at(n.u, n.v, .05); p[1] -= .9; return [n.nm, ...pr(G5[1], p, cam)]; });
      }
      if (hot === 2 || ph === 1) {
        const u = ph === 1 ? Math.max(0, t - EA - 2.4) : t, e = ph === 1 ? sg(u, 0, .4) * (1 - sg(u, EB - 2.9, EB - 2.4)) : sg(u, 0, .5); G5[2].visible = true; G5[2].rotation.set(.30, -.34 + sw + Math.min(u, 14) * .022, 0); G5[2].scale.setScalar(ph === 1 ? .74 : .50); G5[2].position.set(ph === 1 ? 3.15 : 4.7, ph === 1 ? -.55 : .15, 0);
        TB.u.uA.value = e; TB.u.uR.value = sg(u, 0, 1) * 1.1; TB.u.uS.value = sg(u, .9, 1.4); bm.uniforms.uA.value = e; bm.uniforms.uG.value = Math.max(0, u - .9) * (ph === 1 ? 900 : 640); TB.u.uG.value = ph === 1 ? 0 : cl((u - 3.2) / 1.9) * 900; bm.uniforms.uQ.value = ph === 1 ? sg(u, 3.3, 4) : sg(u, 4.2, 5);
        pins.forEach((m, k) => { const s = ph === 1 ? 0 : out((u - 4.3 - k * .16) / .4), w = m.userData; m.visible = s > 0; m.scale.y = w.h * s + .001; m.position.set((w.c[0] - .5) * TW, w.y + w.h * s / 2, (w.c[1] - .5) * TH); });
        G5[2].updateMatrixWorld(true); O.site = SITE.map(p => pr(G5[2], TN5.at(...p, .02), cam)); O.sc = pr(G5[2], TN5.at(...SC, .1), cam); O.river = pr(G5[2], TN5.at(...gis.town.river, .02), cam); O.quiet = api.Q.map((q, k) => pr(G5[2], [(ctr[q.b][0] - .5) * TW, pins[k].userData.y + .02, (ctr[q.b][1] - .5) * TH], cam));
        api.pins = ph === 1 ? [] : api.Q.map((q, k) => { const w = pins[k].userData; return [...pr(G5[2], [(w.c[0] - .5) * TW, w.y + w.h, (w.c[1] - .5) * TH], cam), out((u - 4.5 - k * .16) / .4)]; });
      }
    } };
  }

  /* ---------- 2D 도구 ---------- */
  let c, A = "#35e0ff", WA = 1;      // WA — 창 진하기 배율(1a 에서 가운데 홀로그램이 클 때 창을 흐리게 한다)
  const F = { d: 'NanumSquare, "Malgun Gothic"', s: 'Pretendard, "Malgun Gothic"' }, al = (h, a) => h + Math.round(cl(a) * 255).toString(16).padStart(2, "0");
  function tx(s, x, y, z = 22, col = "#e8f7ff", w = 500, g = "left", f = "s") { c.font = `${w} ${z}px ${F[f]}`; c.fillStyle = col; c.textAlign = g; c.textBaseline = "alphabetic"; c.fillText(s, x, y); }
  const ty = (s, k) => s.slice(0, Math.ceil(s.length * cl(k)));
  function pn(x, y, w, h, head, k = 1, col = A) {                // 홀로그램 판 — 모서리를 자른 얇은 테 · 위에서 열린다. 다 열리면 참
    if (k <= 0) return false;
    const H2 = Math.max(40, h * out(k)), q = 16; c.globalAlpha = cl(k * 1.6);
    c.beginPath(); c.moveTo(x + q, y); c.lineTo(x + w, y); c.lineTo(x + w, y + H2 - q); c.lineTo(x + w - q, y + H2); c.lineTo(x, y + H2); c.lineTo(x, y + q); c.closePath();
    const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "rgba(8,34,64,.86)"); g.addColorStop(1, "rgba(4,14,34,.74)"); c.fillStyle = g; c.fill(); c.strokeStyle = al(col, .5); c.lineWidth = 1.5; c.stroke();
    c.strokeStyle = col; c.lineWidth = 3; c.beginPath(); c.moveTo(x, y + q + 22); c.lineTo(x, y + q); c.lineTo(x + q, y); c.lineTo(x + q + 34, y); c.moveTo(x + w, y + H2 - q - 22); c.lineTo(x + w, y + H2 - q); c.lineTo(x + w - q, y + H2); c.lineTo(x + w - q - 34, y + H2); c.stroke();
    if (head && k > .35) tx(head, x + 24, y + 40, 25, col, 800, "left", "d");
    c.globalAlpha = 1; return k > .6;
  }
  function bar(x, y, w, k, col = A, h = 6) { c.fillStyle = "rgba(255,255,255,.10)"; c.fillRect(x, y, w, h); c.fillStyle = col; c.fillRect(x, y, w * cl(k), h); if (k > 0 && k < 1) { c.fillStyle = "#fff"; c.fillRect(x + w * k - 3, y - 2, 5, h + 4); } }
  function ck(x, y, k, col = "#2ee6a6") { if (k <= 0) return; k = cl(k); c.strokeStyle = col; c.lineWidth = 4; c.lineCap = c.lineJoin = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 7 * cl(k * 2), y + 7 * cl(k * 2)); if (k > .5) c.lineTo(x + 7 + 13 * (k - .5) * 2, y + 7 - 16 * (k - .5) * 2); c.stroke(); c.lineCap = "butt"; }
  function chip(s, x, y, on, col = A, z = 22) { c.font = `700 ${z}px ${F.s}`; const w = c.measureText(s).width + 30; c.beginPath(); c.roundRect(x, y, w, z + 18, 6); c.fillStyle = al(col, .06 + .3 * on); c.fill(); c.strokeStyle = al(col, .35 + .6 * on); c.lineWidth = 1.5; c.stroke(); tx(s, x + 15, y + z + 5, z, on > .5 ? "#fff" : "#a9c6dc", 700); return x + w + 10; }
  /* 실제 프로그램 창 — 영상 n 을 시각 t 에 맞춰 튼다. cam = [[초, 가운데 x, 가운데 y, 배율], …](0–1) 로 화면을 당겨 본다 */
  function stopv() { Object.keys(VD).forEach(n => { if (!used.has(n) && !VD[n].paused) VD[n].pause(); }); }
  function win(n, title, x, y, w, t, cam, k = t / .45, col = A) {
    const v = VD[n]; if (k <= 0 || !v) return; const r = v.videoWidth ? v.videoHeight / v.videoWidth : .5625, h = w * r, B = 36, q = out(k); used.add(n);
    const T = cl(t, 0, (v.duration || 10) - .04); if (FZ) { if (!v.paused) v.pause(); if (Math.abs(v.currentTime - T) > .02 && !v.seeking) v.currentTime = T; } else if (t < (v.duration || 10) - .06) { if (Math.abs(v.playbackRate - api.rate) > .01) v.playbackRate = api.rate; if (Math.abs(v.currentTime - T) > .35 && !v.seeking) v.currentTime = T; if (v.paused) v.play().catch(() => {}); } else if (!v.paused) v.pause();
    c.save(); c.globalAlpha = cl(k * 1.4) * WA; c.translate(x + w / 2, y + (h + B) / 2); c.scale(.9 + .1 * q, .9 + .1 * q); c.translate(-x - w / 2, -y - (h + B) / 2);
    c.shadowColor = al(col, .55); c.shadowBlur = 34; c.fillStyle = "#0c1626"; c.beginPath(); c.roundRect(x, y, w, h + B, 12); c.fill(); c.shadowBlur = 0; c.save(); c.clip();
    c.fillStyle = "#16233a"; c.fillRect(x, y, w, B); ["#ff5f57", "#febc2e", "#28c840"].forEach((f, i) => { c.fillStyle = f; c.beginPath(); c.arc(x + 22 + i * 22, y + B / 2, 6.5, 0, TAU); c.fill(); }); tx(title, x + 96, y + 25, 20, "#d5e4f5", 700);
    if (v.readyState >= 2) { let cx = .5, cy = .5, z = 1; if (cam) { cam.forEach((a, i) => { const b = cam[i - 1]; if (!b) { [, cx, cy, z] = a; return; } const s = sg(t, a[0] - .7, a[0]); cx += (a[1] - cx) * s; cy += (a[2] - cy) * s; z += (a[3] - z) * s; }); } const W = v.videoWidth, H = v.videoHeight, sw = W / z, sh = H / z; c.imageSmoothingQuality = "high"; c.drawImage(v, cl(cx * W - sw / 2, 0, W - sw), cl(cy * H - sh / 2, 0, H - sh), sw, sh, x, y + B, w, h); }
    c.restore(); c.strokeStyle = col; c.lineWidth = 2; c.beginPath(); c.roundRect(x, y, w, h + B, 12); c.stroke(); c.restore();
  }
  /* 지금 무엇을 하는지 — [글, 시작, 끝] */
  function steps(L, t) { c.font = `700 24px ${F.s}`; const W = L.map(l => c.measureText(l[0]).width + 46); let X = 60; L.forEach((l, i) => { const on = t >= l[1] && (t < l[2] || i === L.length - 1), dn = t >= l[2] && i < L.length - 1; tx(String(i + 1), X, 148, 24, on || dn ? A : "#5f7d95", 800, "left", "d"); tx(l[0], X + 22, 148, 24, on ? "#fff" : dn ? "#b9d2e6" : "#7f9bb0", 700); bar(X, 160, W[i] - 6, dn ? 1 : on ? (t - l[1]) / (l[2] - l[1]) : 0, A, 4); X += W[i] + 22; }); }
  /* 결과 카드 — 작은 제목 · 큰 값 · 덧글 */
  function card(x, y, w, h, t, hd, big, sub, col = A) { if (!pn(x, y, w, h, hd, t / .4, col)) return; const k = cl((t - .25) / .4); c.globalAlpha = k; let z = 42; c.font = `800 ${z}px ${F.d}`; const m = c.measureText(big).width; if (m > w - 48) z = Math.floor(z * (w - 48) / m); tx(big, x + 24, y + 92, z, "#fff", 800, "left", "d"); (Array.isArray(sub) ? sub : [sub]).forEach((q, i) => tx(q, x + 24, y + 128 + i * 32, 23, "#bcd2e6", 600)); c.globalAlpha = 1; }
  function pic(n, x, y, w, h, k, col = A) { const i = IM[n]; if (k <= 0 || !has(i)) return; const q = out(k); c.save(); c.globalAlpha = cl(k * 1.5); c.translate(x + w / 2, y + h / 2); c.scale(.7 + .3 * q, .7 + .3 * q); c.translate(-x - w / 2, -y - h / 2); c.shadowColor = al(col, .7); c.shadowBlur = 40; c.fillStyle = "#fff"; c.fillRect(x - 8, y - 8, w + 16, h + 16); c.shadowBlur = 0; c.imageSmoothingQuality = "high"; c.drawImage(i, x, y, w, h); c.restore(); }
  const lmap = (x, y, w, h, n, a = 1) => { const S = layers(); for (let k = 0; k < 5; k++) { const q = cl(n - k); if (q <= 0) break; c.globalAlpha = q * a; c.drawImage(S[k], x, y, w, h); } c.globalAlpha = 1; };
  const north = (x, y) => { c.fillStyle = "#14304e"; c.beginPath(); c.moveTo(x, y - 22); c.lineTo(x + 9, y + 12); c.lineTo(x, y + 5); c.lineTo(x - 9, y + 12); c.fill(); tx("N", x, y + 34, 20, "#14304e", 800, "center"); };

  /* ---------- 1 EcoFlow AI ---------- */
  function eco(t) {
    const p = t < EA ? 0 : t < EA + EB ? 1 : 2, u = p === 0 ? t : p === 1 ? t - EA : t - EA - EB, f = p < 2 ? 1 - sg(u, (p ? EB : EA) - .4, p ? EB : EA) : 1;
    ["지역개황도면 자동작성", "개념도 자동작성", "지역개황 보고서 자동작성"].forEach((s, i) => { const x = 60 + i * 330, on = i === p; tx("abc"[i], x, 148, 26, on ? A : "#5f7d95", 800, "left", "d"); tx(s, x + 24, 148, 24, on ? "#fff" : "#7f9bb0", 700); bar(x, 160, 300, i < p ? 1 : on ? u / [EA, EB, EC][i] : 0, A, 4); });
    [ecoA, ecoB, ecoC][p](u);
    if (f < 1) { c.save(); c.globalCompositeOperation = "destination-out"; c.fillStyle = `rgba(0,0,0,${1 - f})`; c.fillRect(0, 172, 1920, 676); c.restore(); }
  }
  function ecoA(t) {                                              // 지도에서 범위를 긋고 → 레이어가 가운데 홀로그램에서 크게 쌓인 뒤 오른쪽으로 → 도면으로
    const T0 = 1.5;                                               // 3차원 도면이 가운데에서 생기는 때(build3D 의 W0 와 같다) — 영상에서 범위 긋기(1.5초)가 끝난 뒤
    WA = 1 - .78 * sg(t, T0 - .1, T0 + .4) * (1 - sg(t, T0 + 2.9, T0 + 3.6));      // 가운데가 클 때 창은 흐리게(조회 대기 화면이다), 도면이 오른쪽으로 가면 되살린다
    win("a_map", "EcoFlow AI — Geo Intelligence · 진천읍 일원", 60, 184, 900, t, [[0, .5, .5, 1], [3.0, .45, .58, 1.22], [6.0, .62, .5, 1.1]]); WA = 1;
    LN.forEach((s, k) => { const at = T0 + (k ? 1.35 + (k - 1) * .42 : .3), a = sg(t, at, at + .3) * (1 - sg(t, T0 + 2.8, T0 + 3.2)); if (a <= 0) return; c.globalAlpha = a; chip(s, 1600, 740 - k * 52, .5 + .5 * Math.exp(-(t - at) * 3), LC[k], 22); c.globalAlpha = 1; });      // 판이 얹힐 때 그 이름이 켜진다
    pic("figmap", 996, 206, 862, 519, (t - 6.3) / .6);
    if (t > 7.0) { c.globalAlpha = sg(t, 7.0, 7.5); tx("(그림) 지역개황도 — 진천읍 일원", 990, 766, 27, "#fff", 800, "left", "d"); let X = 1450; ["DXF", "SHP", "PDF"].forEach((s, i) => { if (t > 7.4 + i * .25) X = chip(s, X, 740, 1, A, 20); }); c.globalAlpha = 1; }
  }
  function ecoB(t) {                                              // 요청 한 번 → 개념도
    win("b_chat", "EcoFlow AI — 개념도 · 대시보드 제작", 60, 184, 800, t);
    t -= 2.4;
    const O = api.A; if (!O.site || t < 1) return; const n = O.site.length, e = cl((t - 1.2) / .9) * n; let last = null;
    c.beginPath(); c.moveTo(...O.site[0]); for (let i = 0; i < n; i++) { const r = cl(e - i); if (r <= 0) break; const a = O.site[i], b = O.site[(i + 1) % n], z = [a[0] + (b[0] - a[0]) * r, a[1] + (b[1] - a[1]) * r]; c.lineTo(...z); last = z; } c.strokeStyle = "#ff5470"; c.lineWidth = 4; c.stroke(); O.site.forEach((p, i) => { if (e < i) return; c.fillStyle = "#fff"; c.fillRect(p[0] - 5, p[1] - 5, 10, 10); }); if (e < n && last) { c.strokeStyle = "#fff"; c.lineWidth = 2; c.beginPath(); c.arc(...last, 14, 0, TAU); c.stroke(); }
    const LB = [], ar = (a, r, col, s, lift, lx) => {                       // 영향 경로 — 실제 자리를 잇는 굽은 점선 화살
      const k = (t - a) / .8; if (k <= 0) return; const p = O.sc, m = [(p[0] + r[0]) / 2, Math.min(p[1], r[1]) - lift]; let q; c.save(); c.lineJoin = "round";
      for (const [w, cc] of [[11, "rgba(3,12,28,.55)"], [5, col]]) { c.strokeStyle = cc; c.lineWidth = w; c.setLineDash([18, 10]); c.lineDashOffset = -t * 50; c.beginPath(); for (let i = 0; i <= 30 * cl(k); i++) { const u = i / 30, v = 1 - u; q = [0, 1].map(j => v * v * p[j] + 2 * v * u * m[j] + u * u * r[j]); c.lineTo(...q); } c.stroke(); } c.restore();
      c.fillStyle = col; c.beginPath(); c.arc(...q, 9, 0, TAU); c.fill(); LB.push([s, m[0] * .5 + (p[0] + r[0]) / 4 + lx, m[1] * .5 + (p[1] + r[1]) / 4, col, sg(k, .5, 1)]);
    };
    const Q = n => { const i = api.Q.findIndex(q => q.nm === n); return O.quiet[i < 0 ? 0 : i]; };
    ar(3.2, Q("진천성모병원"), "#ffc35a", "대기질 확산", 150, 0); ar(3.7, Q("상산초등학교"), "#ff7d9b", "소음 · 진동 전파", 20, 60); ar(4.2, O.river, "#5cb8ff", "수질 유입", 90, 0);
    [["가상 사업지구", O.sc, "#ff9db0"], ["진천성모병원", Q("진천성모병원"), "#ffe2ae"], ["상산초등학교", Q("상산초등학교"), "#ffe2ae"], ["백곡천", O.river, "#9fd6ff"]].forEach(([s, p, col], i) => LB.push([s, ...p, col, sg(t, 4.8 + i * .2, 5.2 + i * .2)])); tags(LB);
  }

  function tags(list) {                                           // 겹치지 않게 위로 밀어 올린 이름표 + 이끌림 선 — [글, x, y, 색, 진하기]
    const P = []; c.font = `800 23px ${F.s}`;
    list.map(a => ({ a, w: c.measureText(a[0]).width + 24, x: a[1], y: a[2] - 26 })).sort((p, q) => q.y - p.y).forEach(o => { for (let k = 0; k < 40; k++) { const h = P.find(q => Math.abs(q.x - o.x) < (q.w + o.w) / 2 + 6 && Math.abs(q.y - o.y) < 42); if (!h) break; o.y = h.y - 42; } P.push(o); });
    P.forEach(o => { if (o.a[4] <= 0) return; c.globalAlpha = o.a[4]; c.strokeStyle = o.a[3]; c.lineWidth = 2; c.beginPath(); c.moveTo(o.a[1], o.a[2]); c.lineTo(o.x, o.y + 18); c.stroke(); c.fillStyle = o.a[3]; c.beginPath(); c.arc(o.a[1], o.a[2], 4, 0, TAU); c.fill(); });
    P.forEach(o => { if (o.a[4] <= 0) return; c.globalAlpha = o.a[4]; tag(o.a[0], o.x, o.y, o.a[3]); }); c.globalAlpha = 1;
  }
  function tag(s, x, y, col) { c.font = `800 23px ${F.s}`; const w = c.measureText(s).width + 24; c.fillStyle = "rgba(4,14,32,.86)"; c.beginPath(); c.roundRect(x - w / 2, y - 18, w, 36, 6); c.fill(); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(); tx(s, x, y + 8, 23, col, 800, "center"); }

  function ecoC(t) {                                              // 대화 → 한글이 제4장 처음부터 끝까지 써진다 → 전체 쪽이 펼쳐진다
    win("c_chat", "EcoFlow AI — 지역개황 보고서 요청", 60, 184, 700, t, [[0, .5, .5, 1], [3.0, .54, .42, 1.2]]);
    const z = sg(t, 11.5, 12.0);
    if (z < 1) win("c_hwp", "한글 편집기 — 0400 지역개황(진천군).hwpx", 790, 184, 1070, t - 1.3, [[0, .5, .5, 1], [1.4, .5, .62, 1.3], [8.3, .5, .62, 1.3], [8.8, .5, .5, 1]]);
    const im = IM.pages; if (z > 0 && has(im)) {                   // 본문 10쪽 → 위로 모이고 맨 뒤 A3 지역개황도가 펼쳐진다
      c.globalAlpha = z * .94; c.fillStyle = "#061226"; c.beginPath(); c.roundRect(786, 180, 1078, 720, 14); c.fill(); c.globalAlpha = 1;
      const m = sg(t, 13.3, 14.0), N = 10;
      for (let i = 0; i < N; i++) { const q = out((t - 11.6 - i * .09) / .45); if (q <= 0) continue; const w = 200 + (100 - 200) * m, h = w * 1.414, x = (800 + (i % 5) * 212) * (1 - m) + (797 + i * 106) * m, y = (194 + Math.floor(i / 5) * 350) * (1 - m) + 192 * m;
        c.save(); c.globalAlpha = q; c.translate(x + w / 2, y + h / 2 + (1 - q) * 120); c.scale(.6 + .4 * q, .6 + .4 * q); c.shadowColor = al(A, .6); c.shadowBlur = 16; c.drawImage(im, i * 520, 0, 520, 735, -w / 2, -h / 2, w, h); c.restore(); }
      const a = IM.a3, q = out((t - 13.7) / .7); if (q > 0 && has(a)) { const w = 760, h = 537.5; c.save(); c.globalAlpha = q; c.translate(797 + w / 2, 350 + h / 2 + (1 - q) * 90); c.scale(.7 + .3 * q, .7 + .3 * q); c.shadowColor = al(A, .7); c.shadowBlur = 24; c.drawImage(a, -w / 2, -h / 2, w, h); c.restore(); }
      c.globalAlpha = sg(t, 14.3, 14.8); tx("제4장", 1586, 560, 34, A, 800, "left", "d"); tx("지역개황", 1586, 608, 44, "#fff", 800, "left", "d"); tx("본문 10쪽 · 도면 6장", 1586, 652, 25, "#c4dcec", 700); tx("A3 지역개황도", 1586, 688, 25, "#c4dcec", 700); c.globalAlpha = 1; }
  }

  /* ---------- 2 강우예측서비스 ---------- */
  function rainD(t) {
    steps([["강우 이력 조회", .2, 2.8], ["수질 · 수문 한 번에 확인", 2.8, 5.5], ["AI 출장 의사결정", 5.5, 8.3], ["수문곡선 예측 · 철수 판단", 8.3, 10.7]], t);
    win("rain", "강우예측서비스 — 물환경관리 의사결정 시스템", 60, 184, 1110, t, [[0, .5, .5, 1], [1.9, .24, .46, 1.42], [3.4, .52, .46, 1.35], [5.9, .5, .5, 1], [7.0, .76, .46, 1.45], [8.7, .5, .5, 1], [9.8, .78, .56, 1.5]]);
    // AI 출장 의사결정 때 앞의 두 카드는 한 줄로 접히고 판단 카드가 그 바로 아래에 선다 — 오른쪽 아래 비 내리는 지형을 가리지 않는다(2026-12-03 사용자 지시)
    const m = sg(t, 5.4, 5.9), row = (y, hd, v) => { if (!pn(1200, y, 660, 52, "", 1)) return; c.globalAlpha = sg(m, .5, 1); tx(hd, 1222, y + 35, 23, A, 800, "left", "d"); tx(v, 1840, y + 35, 25, "#fff", 800, "right", "d"); c.globalAlpha = 1; };
    if (m < .5) { card(1200, 184, 660, 146 - 188 * m, t - 1.5, m ? "" : "강우 이력", m ? "" : "선행무강우 10일", m ? "" : "최근 강우 11월 23일 7.1 mm · 비점오염 축적도 높음");
      card(1200, 346 - 206 * m, 660, 178 - 252 * m, t - 3.1, m ? "" : "수질 · 수문", m ? "" : "TOC 2.7 · SS 4.7 · T-P 0.023 mg/L", m ? "" : ["백곡천2 수질측정망(2026.09.03)", "가산교 관측수위 0.33 m · 유량 2.48 ㎥/s"]); }
    else { row(184, "강우 이력", "선행무강우 10일"); row(243, "수질 · 수문", "TOC 2.7 · SS 4.7 · T-P 0.023 mg/L"); }
    card(1200, 302, 660, t > 9 ? 178 : 146, t - 6.0, "AI 출장 의사결정", "미대응 — 모니터링 유지", ["예상 강수량 56.0 mm · 강수확률 조건 미충족", t > 9 ? "도달시간 3.8시간 · 첨두 57시간 뒤" : ""], "#ffc35a");
  }

  /* ---------- 3 BuildingBaseMap ---------- */
  function bld(t) {
    steps([["건물 · 사업지구 불러오기", .2, 2.6], ["건축물 용도 조회", 2.6, 4.4], ["정온시설표 작성", 4.4, 7.1], ["3D 지도 확인", 7.1, 10.3]], t);
    win("bld", "KH-Building Base Map — 진천읍 시가지", 60, 184, 1110, t, [[0, .5, .5, 1], [1.8, .55, .4, 1.25], [3.6, .5, .5, 1.1], [5.2, .56, .36, 1.35], [7.0, .56, .36, 1.35], [7.6, .58, .4, 1.15]]);
    const Q = api.Q || []; if (api.A.sc) tags([["가상 사업지구", ...api.A.sc, "#ff9db0", sg(t, 1.2, 1.7)], ...api.pins.slice(0, 4).map(([x, y, k], i) => [Q[i].nm, x, y, "#ffe2ae", k])]);
    if (pn(1200, 640, 660, 200, "정온시설 조사", (t - 4.6) / .4)) { c.globalAlpha = sg(t, 4.9, 5.3); tx("7개소 선별", 1224, 734, 46, "#fff", 800, "left", "d"); tx("이격거리 · TM 좌표 · 판정 자동 기입", 1224, 776, 24, "#bfe6d7", 600); tx("엑셀 · 레이어로 내보내기", 1224, 812, 24, "#bfe6d7", 600); tx("2,541", 1770, 740, 54, A, 800, "right", "d"); tx("건", 1782, 738, 26, "#9fd8c6", 700); tx("건축물 조회", 1818, 776, 22, "#9fd8c6", 600, "right"); c.globalAlpha = 1; }
  }

  /* ---------- 4 소음 · 진동 ---------- */
  function noi(t) {                                               // 3차원 예측 → 시나리오 전수 계산 → 대안 비교 → 한글 표
    const S = window.ORBIT_SWEEP, N = S.runs.length; steps([["3차원 모델 · GPU 예측", .2, 3.6], ["시나리오 전수 계산", 3.6, 7.2], ["대안 비교 · 한글 결과표", 7.2, 12.8]], t);
    if (t < 8.1) win("noise", "소음모델러(CUDA) — 진천읍 시가지 도로교통소음", 60, 184, 900, t, [[0, .5, .5, 1], [1.4, .5, .5, 1.2], [3.4, .5, .5, 1.25], [6.3, .5, .48, 1.25]]); if (t > 7.5) win("n_hwp", "한글 편집기 — 0952 소음진동(진천읍).hwpx", 60, 184, 900, t - 7.8, [[0, .5, .5, 1], [1.0, .5, .64, 1.45]], (t - 7.5) / .45);
    if (!pn(990, 184, 870, 388, "시나리오별 환경보전목표 초과 · 만족", (t - .4) / .5)) return;
    const x0 = 1070, x1 = 1830, y0 = 252, y1 = 520, X = a => x0 + a / 1500 * (x1 - x0), Y = e => y0 + (11.5 - e) / 24 * (y1 - y0), n = Math.round(N * cl((t - 3.4) / 3.6)), V = [["교통량", "70 – 200 %"], ["통행속도", "30 · 50 km/h"], ["포장", "콘크리트 · 아스팔트"], ["방음벽 높이", "0 – 6 m"], ["방음벽 연장", "0 – 243 m"]];
    if (t < 3.6) { c.globalAlpha = sg(t, .9, 1.3) * (1 - sg(t, 3.1, 3.5)); V.forEach(([a, b], i) => { tx(a, 1030, 290 + i * 54, 27, "#f3c4b0", 600); tx(b, 1820, 290 + i * 54, 29, "#fff", 800, "right", "d"); }); c.globalAlpha = 1; }
    else { c.globalAlpha = sg(t, 3.5, 3.9); c.fillStyle = "rgba(46,230,166,.10)"; c.fillRect(x0, Y(0), x1 - x0, y1 - Y(0)); c.strokeStyle = "#e8f7ff"; c.lineWidth = 2; c.setLineDash([8, 6]); c.beginPath(); c.moveTo(x0, Y(0)); c.lineTo(x1, Y(0)); c.stroke(); c.setLineDash([]); tx("+10", x0 - 12, Y(10) + 7, 20, "#a9c6dc", 600, "right"); tx("0", x0 - 12, Y(0) + 7, 20, "#fff", 700, "right"); tx("−10 dB", x0 - 6, Y(-10) + 7, 20, "#a9c6dc", 600, "right"); tx("방음벽 면적(㎡)", x1, 554, 20, "#a9c6dc", 600, "right"); [0, 500, 1000].forEach(a => tx(a.toLocaleString("ko-KR"), X(a), 554, 20, "#a9c6dc", 600, "center"));
      for (let i = 0; i < n; i++) { const r = S.runs[i], ok = r[5] <= 0, q = Math.min(1, (n - i) / 14); c.globalAlpha = .35 + .5 * q; c.fillStyle = ok ? "#2ee6a6" : "#ff7a5c"; c.beginPath(); c.arc(X(r[3] * r[4]) + (rnd(i) - .5) * 12, Y(r[5]), 5 + 4 * (1 - q), 0, TAU); c.fill(); } c.globalAlpha = 1; tx("만족", x1 - 8, y1 - 10, 22, "#2ee6a6", 800, "right"); tx("초과", x1 - 8, y0 + 18, 22, "#ff9a7a", 800, "right");
      if (t > 8) [[480, .3, "1"], [320, -1.0, "2"], [240, -.8, "3"], [160, -1.0, "4"]].forEach(([a, e, s], i) => { const k = out((t - 8 - i * .35) / .4); if (k <= 0) return; const px = X(a), py = Y(e); c.globalAlpha = k; c.beginPath(); c.arc(px, py, 17 * (2 - k), 0, TAU); c.fillStyle = i ? "#0d7a56" : "#a83218"; c.fill(); c.strokeStyle = "#fff"; c.lineWidth = 3; c.stroke(); tx(s, px, py + 8, 22, "#fff", 800, "center", "d"); c.globalAlpha = 1; }); }
    if (pn(990, 588, 870, t > 7.4 ? 256 : 150, t > 7.4 ? "교통량 30% 증가 시 대안 비교" : "CUDA 전수 계산", (t - 3.3) / .4)) {
      if (t < 7.4) { const f = 1 - sg(t, 7.1, 7.4); c.globalAlpha = f; tx(String(n), 1020, 706, 62, "#fff", 800, "left", "d"); tx(`/ ${N} 시나리오`, 1150, 704, 28, "#f3c4b0", 700); tx("만족", 1440, 704, 28, "#9fe6c8", 700); tx(String(S.runs.slice(0, n).filter(r => r[5] <= 0).length), 1590, 706, 54, "#2ee6a6", 800, "right", "d"); tx("건당 약 1.3초", 1830, 704, 28, "#fff", 700, "right"); c.globalAlpha = 1; }
      else [["1", "방음벽만", "H 6 m", 480, 0], ["2", "방음벽 + 재포장", "H 4 m", 320, 1], ["3", "방음벽 + 속도하향", "H 3 m", 240, 1], ["4", "방음벽 + 재포장 + 속도하향", "H 2 m", 160, 1]].forEach(([a, b, h, m, ok], i) => { const k = out((t - 7.9 - i * .35) / .4), y = 668 + i * 46; if (k <= 0) return; c.globalAlpha = k; c.fillStyle = ok ? "rgba(46,230,166,.10)" : "rgba(255,122,92,.16)"; c.fillRect(1006, y - 31, 838, 42); tx("대안 " + a, 1020, y, 25, "#fff", 800); tx(b, 1124, y, 24, "#e8f0f6", 600); tx(h, 1478, y, 25, "#fff", 700); bar(1572, y - 14, 112, m / 480 * k, ok ? "#2ee6a6" : "#ff7a5c", 10); tx(m + "㎡", 1776, y, 23, "#fff", 700, "right"); tx(ok ? "만족" : "초과", 1838, y, 22, ok ? "#2ee6a6" : "#ff9a7a", 800, "right"); c.globalAlpha = 1; });
    }
  }

  /* ---------- 5 조사이행검증 ---------- */
  function chk(t) {
    steps([["기록부 · 사진 · 영수증 올리기", .2, 1.7], ["AI 판독 · 통합 표", 1.7, 4.2], ["데이터 대조 검증", 4.2, 8.5], ["이동 경로 확인", 8.5, 10.5]], t);
    win("chk", "조사이행검증 Env-Catch — 진천읍 일원 환경질 조사", 60, 184, 1110, t, [[0, .5, .5, 1], [1.2, .5, .5, 1.25], [1.9, .5, .5, 1], [5.0, .5, .5, 1], [6.2, .72, .34, 1.4], [7.4, .5, .5, 1.45], [9.0, .5, .5, 1.12]]);
    card(1200, 184, 660, 178, t - 1.9, "자료 판독", "기록부 11 · 사진 11 · 영수증 6", ["측정일시 · GPS · 결제시각을 AI 가 추출", "분야별 통합 표로 자동 정리"]);
    card(1200, 378, 660, 178, t - 5.2, "대기질 5지점 대조 결과", "정상 3 · 의심 2", ["A-4  측정기간보다 4시간 24분 늦게 촬영", "A-5  기록부 주소와 사진 위치 680 m 차이"], "#ff8ba0");
    card(1200, 572, 660, 146, t - 8.6, "이동 경로", "실제 도로 소요시간과 비교", "TMAP 경로로 지점 사이 이동 가능 여부 판정");
  }

  /* ---------- 6 도면 작성 지원 ---------- */
  function dwg(t) {
    steps([["배경 · 힐쉐이드", .2, .9], ["GIS 레이어 얹기", .9, 4.3], ["글자칩 · 기호 · 라벨", 4.3, 7.0], ["범례 · 방위 · 축척", 7.0, 8.4], ["레이어별 편집", 8.4, 10.4]], t);
    win("pcmap", "일러스트 편집 엔진(VectorCraft) — 지역개황도_진천군", 60, 184, 1000, t, [[0, .5, .5, 1], [1.4, .40, .5, 1.3], [7.9, .40, .5, 1.3], [8.6, .5, .5, 1]]);
    pic("pcout", 1096, 200, 762, 459, (t - 9.5) / .7);
    if (t > 10.2) { c.globalAlpha = sg(t, 10.2, 10.7); tx("지역개황도 — 진천읍 일원", 1090, 704, 28, "#fff", 800, "left", "d"); let X = 1090; ["레이어 유지 AI", "글자 · 도형 수정 가능"].forEach(q => X = chip(q, X, 726, 1)); c.globalAlpha = 1; }
    if (t < 9.7) { c.globalAlpha = sg(t, .6, 1) * (1 - sg(t, 9.3, 9.7)); pn(1096, 184, 764, 590, "레이어 구성", 1); [["산업단지 · 도시개발지구", .8], ["생태자연도 · 보호구역", 1.5], ["하천 · 습지", 2.6], ["행정경계 · 도로", 3.4], ["행정 글자칩 · 하천 원형칩", 4.2], ["도로번호 · 산 · 주요시설", 5.0], ["구역명 · 사업지구", 6.2], ["범례 · 방위 · 축척", 7.2]].forEach(([q, b], i) => { tx(q, 1128, 278 + i * 62, 27, t > b ? "#fff" : "#9d92c4", 700); bar(1500, 268 + i * 62, 270, (t - b) / .8, A, 6); ck(1804, 268 + i * 62, (t - b - .7) * 3); }); c.globalAlpha = 1; }
  }

  /* ---------- 틀 ---------- */
  const DS = ["평가서 벡터DB · WEB GIS · 자율형 AI 에이전트 기반 환경영향평가 자동작성", "강우 이력 · 수질 · 수문을 한 화면에서 — AI 기반 조사 출장 의사결정", "국토교통부 GIS 3차원 건물 정보 기반 정온시설 조사", "CUDA 로 420개 시나리오를 전수 계산해 방음대책 비교", "측정기록부 · 현장사진 · 영수증을 대조해 조사 이행 여부 검증", "GIS 자료를 일러스트 편집 엔진에 얹어 지역개황도 · 삽도 작성"];
  const TOOL = ["CAD", "GIS", "HWP", "3D 객체", "PSD", "일러스트", "기타 도구 20여 개"];
  const RL = "실제 프로그램 화면(구간별 배속)", SAT = "위성영상 · 공간정보 국토교통부 VWorld";
  const SRC = [RL + " · 진천군 제64회 통계연보 · 국토교통부 VWorld · 사업지구 · 조회 · 답변 흐름은 시연용", RL + " · 진천읍 2026-12-03 조회 · 기상청 · Open-Meteo · 환경부 · 한강홍수통제소", RL + " · " + SAT + " · 사업지구는 가상", RL + " · " + SAT + " · 시나리오는 학교 반경 300m 모델 · 교통량은 시연용", RL + " · TMAP · 조사 기록 · 사진 · 영수증은 시연용 자료", RL + " · " + SAT + " · 진천군 GIS · 사업지구는 가상"];
  api.build3D = build3D;
  api.draw2D = function (x, o) {
    c = x; used = new Set(); FZ = o.frozen; const s = o.s;
    if (s === 1) { stopv(); const k = sg(o.t, 2.4, 3.1); if (k <= 0) return; c.globalAlpha = k; A = o.COL[0]; tx("KH-AI · BIM Conference 2026", 960, 92, 26, A, 800, "center", "d"); tx("AI 활용 환경영향평가 자동화 시스템", 960, 158, 60, "#fff", 800, "center", "d"); c.globalAlpha = 1; return; }
    if (s === 8) {                                           // 맺음 — 말하는 문장에 맞춰 오른쪽에 핵심 문구가 쌓인다
      stopv(); A = o.COL[0]; const a = o.at, N = o.n8, C = N.cues, X = 1404, L = (k, y) => { c.globalAlpha = sg(a, k, k + .6); return y + (1 - out((a - k) / .7)) * 24; }; let y;
      y = L(.3, 190); tx("구축 성과", X, y, 27, A, 800, "left", "d"); tx("자율형 AI 에이전트 기반", X, y + 48, 40, "#fff", 800, "left", "d"); tx("자동화 시스템", X, y + 98, 40, "#fff", 800, "left", "d");
      y = L(C[1] + .2, 380); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(X, y - 46, 468, 1.5); tx("자동화의 가치", X, y, 27, A, 800, "left", "d");
      y = L(N.mark, 380); tx("과학적 환경영향평가", X, y + 54, 48, "#fff", 800, "left", "d");
      y = L((N.mark + N.dur) / 2 - .4, 530); c.fillStyle = "rgba(255,255,255,.22)"; c.fillRect(X, y - 46, 468, 1.5); tx("자동화의 지향점", X, y, 27, "#7fe08a", 800, "left", "d"); tx("지속가능한 발전의", X, y + 64, 56, "#7fe08a", 800, "left", "d"); tx("출발점", X, y + 132, 56, "#7fe08a", 800, "left", "d");
      c.globalAlpha = 1; return; }
    const h = s - 2, t = o.t - 1.1; A = o.COL[h];
    c.globalAlpha = sg(o.t, .5, 1); tx("0" + (h + 1), 60, 92, 64, A, 800, "left", "d"); tx(o.NAME[h], 152, 90, 52, "#fff", 800, "left", "d"); c.font = `800 52px ${F.d}`; const nw = c.measureText(o.NAME[h]).width; tx(DS[h], 152 + nw + 34, 87, 27, "#c4dcec", 600);
    for (let i = 0; i < 6; i++) { c.fillStyle = i === h ? o.COL[i] : "rgba(255,255,255,.2)"; c.fillRect(1667 + i * 33, 34, 26, 5); }
    { c.font = `600 20px ${F.s}`; const ls = [""]; SRC[h].split(" ").forEach(w => { const n = ls.at(-1) + (ls.at(-1) ? " " : "") + w; if (c.measureText(n).width > 310) ls.push(w); else ls[ls.length - 1] = n; }); ls.forEach((l, i) => tx(l, 60, 1050 - (ls.length - 1 - i) * 25, 20, "#8fa9bd", 600)); } c.globalAlpha = 1; if (t <= 0) { stopv(); return; }
    const p = out(t / .45); c.save(); c.translate(960, 760); c.scale(.25 + .75 * p, p); c.translate(-960, -760); [eco, rainD, bld, noi, chk, dwg][h](t); c.restore(); stopv();   // 빛기둥 끝에서 펼쳐진다
    if (h === 0) { let X = 60; TOOL.forEach((q, i) => { if (i === 4) X = 60; X = chip(q, X, i < 4 ? 836 : 884, Math.max(0, Math.sin(t * 2.4 - i * .7)) * sg(t, .6, 1), A); }); }
  };
  return api;
})();
