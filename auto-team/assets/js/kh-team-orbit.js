/* 2쪽 참여자(TEAM) — 환경평가부 이름이 모래바람으로 소용돌이쳐 여섯 조각 룰렛이 되고, 룰렛이 쏘는 홀로그램에 자동화 프로그램 여섯을 시연한다(2026-12-03 사용자 지시).
   단계 — 0 참여자 명단 · 1 소용돌이 → 룰렛 · 2 EcoFlow AI(a 지역개황도면 → b 개념도 → c 보고서, 이어서 재생) · 3 강우예측서비스 · 4 BuildingBaseMap · 5 소음 · 진동 · 6 조사이행검증 · 7 도면 작성 지원.
   단계는 장 안의 빈 .step 여덟 개로 센다(kh-deck.js 가 매기는 data-step-now 를 읽는다) — 방향키 · 리모컨 · 마우스 옆 단추가 모두 그대로 듣는다.
   1단계 — 모래바람 일부가 룰렛 가운데로 모여 홀로그램 로봇(KCEIAA 덱 ASTRA 상체 그림)이 되고, 양손 몸짓 · 입 모양과 함께 여는 말을 한 뒤 2단계 첫머리에 흩어져 빛기둥으로 사라진다(2026-12-03 사용자 지시).
   8단계(맺음) — 전신 로봇이 홀로그램으로 서서 로봇 목소리로 첫 문장('…소개해 드렸습니다')을 말하고, 쉼(narr.js 의 gap) 동안 발끝에서 머리끝으로 올라가는 빛의 띠를 따라 실사로 바뀐 뒤 '자동화의 가치는 …'부터는 사람 목소리로 맺는다(2026-12-05 사용자 지시 — 종전엔 말하기 전에 실사로 바뀌었다). 양손으로 몸짓한다. "과학적인 예측"에서 한 손에 SDGs 지구(kh-team-sdg.js)가 홀로그램으로 나타나 홀로그램 지구 꼴(경위선 · 점묘 대륙)로 바뀌고(2026-12-04), 말이 끝나면 로봇은 홀로그램으로 사라지고 지구가 룰렛 위를 가득 채우며 돈다(2026-12-03 사용자 지시).
   three.js r170(서론 영상과 같은 파일)과 셰이더만 쓴다. 글 · 도표는 위에 얹은 2D 캔버스(1920 × 1080)다. 시연 내용은 kh-team-orbit-demos.js.
   화면은 (단계, 단계 시작 뒤 초)의 함수다 — 점검 창구 KHTeam.seek(단계, 초) 로 어느 순간이든 멈춰 볼 수 있다. 지도 · 건물 · 강우 예보는 실제, 사업지구 · 조사 기록은 가상이다. */
(function () {
  "use strict";
  const sec = document.querySelector(".slide.team"); if (!sec) return;
  const W = 1920, H = 1080, TAU = Math.PI * 2, THREE_SRC = "서론영상/player/js/three-r170.iife.js";
  const COL = ["#35e0ff", "#5b95ff", "#2ee6a6", "#ff8a5c", "#ffc94d", "#b48bff"];
  const NAME = ["EcoFlow AI", "강우예측서비스", "BuildingBaseMap", "소음 · 진동", "조사이행검증", "도면 작성 지원"];
  const N6 = NAME.length, T1 = 2.7, R0 = 1.15, R1 = 4.2;                    // 소용돌이가 룰렛이 되는 데 걸리는 초 · 룰렛 안 · 바깥 반지름
  const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), sg = (t, a, b) => { const k = cl((t - a) / (b - a)); return k * k * (3 - 2 * k); };
  const out = k => 1 - Math.pow(1 - cl(k), 4);
  const box = document.createElement("div"); box.className = "thx"; box.setAttribute("aria-hidden", "true");
  box.innerHTML = '<div class="thx-bg"></div><canvas class="thx-gl"></canvas><canvas class="thx-ui" width="1920" height="1080"></canvas><div class="thx-scan"></div>';
  sec.appendChild(box);
  const ui = box.querySelector(".thx-ui"), c2 = ui.getContext("2d");
  const NR = window.KHTeamNarr;                              // 나레이션 · 배경음악 · 자동 진행(kh-team-narr.js)
  let step = 0, from = 0, clk = 0, last = 0, raf = 0, gl = null, loading = false, frozen = null, lastUi = 0;

  /* ---------- 3차원 무대 ---------- */
  function build() {
    const T = window.THREE, cv = box.querySelector(".thx-gl");
    const rd = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" });
    rd.setPixelRatio(1); rd.setSize(W, H, false); rd.setClearColor(0, 0);
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(32, W / H, .1, 120);
    const CAM = { hero: [[0, 9.6, 12.4], [0, .55, 0]], demo: [[0, 7.2, 16.5], [0, 2.5, 0]], fin: [[0, 6.2, 20], [0, 3.3, 0]] };
    const U = { t: { value: 0 } }, add = { transparent: true, depthWrite: false, blending: T.AdditiveBlending };
    const sm = (o) => new T.ShaderMaterial(Object.assign({ side: T.DoubleSide }, o, { uniforms: Object.assign({ uT: U.t }, o.uniforms) }));
    const VS = "varying vec2 vU; varying vec3 vP; void main(){ vU=uv; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }";

    // 바닥 — 룰렛 둘레만 밝은 격자
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), sm({ ...add, uniforms: { uA: { value: 0 }, uC: { value: new T.Color(COL[0]) } }, vertexShader: VS, fragmentShader: `
      varying vec3 vP; uniform float uT,uA; uniform vec3 uC;
      float ln(vec2 p){ vec2 g=abs(fract(p-.5)-.5)/fwidth(p); return 1.-min(min(g.x,g.y),1.); }
      void main(){ float r=length(vP.xy); float f=exp(-r*.16); float w=exp(-pow((r-mod(uT*4.,22.))*.9,2.));
        float a=ln(vP.xy*.8)*(.16*f+.5*w*f)+exp(-pow(max(r-4.,0.),2.)*.25)*.14; gl_FragColor=vec4(uC,a*uA); }` }));
    floor.rotation.x = -Math.PI / 2; floor.position.y = -.35; sc.add(floor);

    // 룰렛 — 조각 여섯(굽은 부채꼴 판 · 테두리 빛 · 이름판), 조각 k 는 회전각 -60k° 에서 앞(+z)에 온다
    const wheel = new T.Group(); wheel.rotation.x = -Math.PI / 2; sc.add(wheel);
    const seg = [];
    const arcShape = (a, b, r0, r1) => { const s = new T.Shape(), n = 40; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; s[i ? "lineTo" : "moveTo"](Math.cos(q) * r1, Math.sin(q) * r1); } for (let i = n; i >= 0; i--) { const q = a + (b - a) * i / n; s.lineTo(Math.cos(q) * r0, Math.sin(q) * r0); } s.closePath(); return s; };
    for (let k = 0; k < N6; k++) {
      const a = -Math.PI / 2 + k * TAU / N6, h = TAU / N6 / 2 - .028, g = new T.Group(), col = new T.Color(COL[k]);
      const geo = new T.ExtrudeGeometry(arcShape(a - h, a + h, R0, R1), { depth: .26, bevelEnabled: false });
      const mat = sm({ transparent: true, uniforms: { uC: { value: col }, uS: { value: 0 }, uA: { value: 0 }, uM: { value: a } }, vertexShader: "varying vec3 vP,vN; void main(){ vP=position; vN=normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }", fragmentShader: `
        varying vec3 vP,vN; uniform vec3 uC; uniform float uT,uS,uA,uM;
        void main(){ float r=length(vP.xy), k=(r-${R0.toFixed(2)})/${(R1 - R0).toFixed(2)}; float q=atan(vP.y,vP.x);
          float ring=smoothstep(.06,.0,abs(fract(r*2.6)-.5)-.44+.02)*.0+ (1.-smoothstep(0.,fwidth(r*3.)*1.5,abs(fract(r*3.)-.5)))*.22;
          float ray=(1.-smoothstep(0.,fwidth(q*30.)*1.5,abs(fract(q*30.)-.5)))*.12*step(.72,k);
          float sweep=exp(-pow((k-fract(uT*.45+uM))*9.,2.));
          vec3 c=mix(vec3(.012,.03,.075),uC*.30,k*k*.8+.06)+uC*(ring+ray+sweep*.28)*(.55+uS); c+=uC*uS*(.16+.1*sin(uT*5.));
          if(vN.z<.5) c=uC*(.35+uS*.8);
          gl_FragColor=vec4(c,(.9)*uA); }` });
      g.add(new T.Mesh(geo, mat));
      const ed = new T.LineSegments(new T.EdgesGeometry(geo, 30), new T.LineBasicMaterial({ color: col, transparent: true, opacity: 0, blending: T.AdditiveBlending, depthWrite: false })); g.add(ed);
      const lc = document.createElement("canvas"); lc.width = 640; lc.height = 340; const x = lc.getContext("2d");
      x.textAlign = "center"; x.fillStyle = COL[k]; x.font = '800 132px NanumSquare, "Malgun Gothic"'; x.fillText("0" + (k + 1), 320, 268);
      x.fillStyle = "#fff"; x.font = '800 70px NanumSquare, "Malgun Gothic"'; const tw = x.measureText(NAME[k]).width; if (tw > 620) x.font = `800 ${Math.floor(70 * 620 / tw)}px NanumSquare, "Malgun Gothic"`; x.fillText(NAME[k], 320, 108);
      const lt = new T.CanvasTexture(lc); lt.colorSpace = T.SRGBColorSpace; lt.anisotropy = 8;
      const lb = new T.Mesh(new T.PlaneGeometry(2.62, 1.39), new T.MeshBasicMaterial({ map: lt, transparent: true, opacity: 0, depthWrite: false }));
      lb.position.set(Math.cos(a) * 2.98, Math.sin(a) * 2.98, .285); lb.rotation.z = k * TAU / N6; lb.renderOrder = 3; ed.renderOrder = 2; g.add(lb);
      wheel.add(g); seg.push({ g, mat, ed, lb, a, s: 0 });
    }
    // 둘레 고리 — 눈금 · 팀원 이름 띠(소용돌이친 이름이 룰렛 테에 새겨진다)
    const nm = [...sec.querySelectorAll(".dept:first-child .mem li b")].map(b => b.textContent);
    const rc = document.createElement("canvas"); rc.width = 4096; rc.height = 96; const rx = rc.getContext("2d"); rx.font = '800 60px NanumSquare, "Malgun Gothic"'; rx.textAlign = "center"; rx.textBaseline = "middle"; rx.fillStyle = "#d6f6ff";
    nm.forEach((n, i) => { const u = (i + .5) * 4096 / nm.length; rx.fillText(n, u, 50); rx.fillRect(u + 4096 / nm.length / 2 - 5, 40, 10, 16); });
    const rt = new T.CanvasTexture(rc); rt.wrapS = T.RepeatWrapping; rt.anisotropy = 8; rt.colorSpace = T.SRGBColorSpace;
    const band = new T.CylinderGeometry(4.66, 4.66, .62, 160, 1, true), rim = new T.Mesh(band, new T.MeshBasicMaterial({ map: rt, ...add, opacity: 0, side: T.FrontSide })); const rimG = new T.Group(); rimG.add(rim); rimG.position.y = .12; sc.add(rimG); rim.renderOrder = 4;
    const halo = new T.Mesh(new T.PlaneGeometry(13, 13), sm({ ...add, uniforms: { uA: { value: 0 }, uC: { value: new T.Color(COL[0]) } }, vertexShader: VS, fragmentShader: `
      varying vec3 vP; uniform float uT,uA; uniform vec3 uC; const float P=6.2831853;
      float bd(float r,float a,float b){ float w=fwidth(r); return smoothstep(a-w,a+w,r)*(1.-smoothstep(b-w,b+w,r)); }
      void main(){ float r=length(vP.xy), q=atan(vP.y,vP.x)/P; float a=0.;
        a+=bd(r,4.36,4.40)*.9; a+=bd(r,4.46,4.56)*step(.5,fract(q*180.))*.55;
        a+=bd(r,4.86,4.91)*step(.35,fract(q*5.+uT*.12)); a+=bd(r,5.05,5.22)*step(.82,fract(q*24.-uT*.25))*.8; a+=bd(r,5.45,5.47)*.5; a+=bd(r,5.4,5.52)*step(.965,fract(q*3.+uT*.3));
        a+=bd(r,.86,.9)+bd(r,.98,1.05)*step(.5,fract(q*12.+uT*.5)); a+=(1.-smoothstep(0.,.95,r))*.75;
        gl_FragColor=vec4(uC,a*uA); }` }));
    halo.rotation.x = -Math.PI / 2; halo.position.y = -.1; sc.add(halo);

    // 빛기둥 — 가운데 축에서 위로 벌어지는 원뿔 둘 + 오르는 입자
    const beamM = sm({ ...add, uniforms: { uA: { value: 0 }, uC: { value: new T.Color(COL[0]) } }, vertexShader: VS, fragmentShader: `
      varying vec2 vU; uniform float uT,uA; uniform vec3 uC;
      void main(){ float v=vU.y, s=.5+.5*sin(vU.x*6.2831*22.+uT*1.3)*sin(vU.x*6.2831*9.-uT*.8);
        float a=pow(1.-v,1.6)*.42*(.35+.65*s)+.05*(1.-v)*step(.5,fract(v*70.-uT*2.2)); a*=smoothstep(0.,.02,v)*(.93+.07*sin(uT*41.)); gl_FragColor=vec4(uC,a*uA); }` });
    const beam = new T.Group(); sc.add(beam);
    [[5.6, .55, 1], [2.7, .4, -1]].forEach(([a, b]) => { const m = new T.Mesh(new T.CylinderGeometry(a, b, 5.6, 96, 1, true), beamM); m.position.y = 3.0; beam.add(m); });
    const pt = (n, f) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute("position", new T.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute("aR", new T.BufferAttribute(a, 4)); const p = new T.Points(g, f); p.frustumCulled = false; return p; };
    const FS = "varying float vA; uniform vec3 uC; uniform float uA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(mix(uC,vec3(1.),.35),smoothstep(.5,.0,d)*vA*uA); }";
    const riseM = sm({ ...add, uniforms: { uA: beamM.uniforms.uA, uC: beamM.uniforms.uC }, fragmentShader: FS, vertexShader: "attribute vec4 aR; varying float vA; uniform float uT; void main(){ float k=fract(aR.x+uT*(.10+.16*aR.y)); float q=aR.z*6.2832+k*2.2+uT*.2; float r=mix(.3,4.9,k)*sqrt(aR.w); gl_Position=projectionMatrix*modelViewMatrix*vec4(cos(q)*r,.2+k*5.2,sin(q)*r,1.); gl_PointSize=2.+4.*aR.y; vA=sin(k*3.14159)*.8; }" });
    sc.add(pt(700, riseM));
    const dustM = sm({ ...add, uniforms: { uA: { value: 0 }, uC: { value: new T.Color("#4f8cff") } }, fragmentShader: FS, vertexShader: "attribute vec4 aR; varying float vA; uniform float uT; void main(){ vec3 p=vec3((aR.x-.5)*44.,aR.y*15.-1.,-16.+aR.z*22.); p.x+=sin(uT*.1+aR.w*6.)*.6; p.y+=sin(uT*.13+aR.x*9.)*.4; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=1.5+aR.w*2.5; vA=.25+.3*sin(uT*.9+aR.w*30.); }" });
    sc.add(pt(420, dustM));

    /* 모래바람 — 이름 카드를 잘게 쪼갠 네모 조각. 제자리(화면) → 소용돌이(원기둥) → 룰렛 조각 위 */
    const sand = new T.Points(new T.BufferGeometry(), sm({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uS: { value: 0 } }, vertexShader: `
      attribute vec3 aT,aC,aD; attribute vec4 aR; uniform float uT,uS; varying vec4 vC;
      float ss(float a,float b,float x){ return smoothstep(a,b,x); }
      void main(){ vec3 p=position; float t=uS, d=aR.x*.22+aR.w*.34;
        float k1=ss(d,d+.75,t), k2=ss(1.45+aR.y*.45,2.15+aR.y*.45,t);
        float sp=pow(t,1.6)*5.2;                           // 빨라지는 회전
        float h=aR.z*(1.-ss(1.3,2.3,t)*.9), y=-.1+3.1*h; float R=(.7+3.9*h*h+.6*h)*(.88+.24*aR.y)+1.6*ss(1.3,2.,t)*aR.y;
        float q=floor(aR.x*6.)*1.0472+(fract(aR.x*6.)-.5)*(.40+.34*aR.y)-aR.z*4.6+sp; vec3 v=vec3(cos(q)*R,y,sin(q)*R);
        vec3 w=p+vec3(1.,.25,.4)*k1*(1.-k1)*6.*vec3(1.,sin(aR.y*40.),cos(aR.x*40.));  // 바람에 쓸린다
        vec3 g=aT; float qr=(1.-k2)*5.; g.xz=mat2(cos(qr),-sin(qr),sin(qr),cos(qr))*g.xz;
        vec3 o=mix(mix(w,v,k1),g,k2);
        gl_Position=projectionMatrix*viewMatrix*vec4(o,1.);
        float dk=step(aD.x,5.); gl_PointSize=mix(aD.x,2.4+4.2*aR.y*aR.y,k1);
        vec3 hot=mix(vec3(.2,.85,1.),vec3(.66,.5,1.),aR.y)+.35*aR.z; vec3 c0=mix(aC,mix(vec3(.16,.34,.58),vec3(.95,1.,1.),dk),ss(.12,.45,t));
        vC=vec4(mix(c0,hot,k1),(1.-ss(2.45,3.1,t))*mix(mix(.9*(1.-ss(.12,.5,t)*.6),1.,dk),.95,k1)); }`,
      fragmentShader: "varying vec4 vC; void main(){ if(vC.a<.01) discard; gl_FragColor=vC; }" }));
    sand.frustumCulled = false; sand.visible = false; sc.add(sand);
    function grab() {                                        // 지금 화면의 명단을 2D 캔버스에 옮겨 그린 뒤 점으로 뽑는다
      const k = sec.getBoundingClientRect(), z = W / k.width, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const x = cv.getContext("2d", { willReadFrequently: true });
      const r = e => { const b = e.getBoundingClientRect(); return [(b.left - k.left) * z, (b.top - k.top) * z, b.width * z, b.height * z]; };
      const dep = sec.querySelector(".dept"); x.textBaseline = "middle";
      dep.querySelectorAll("li").forEach(l => { const b = r(l); x.fillStyle = "#dfe7f3"; x.fillRect(...b); x.fillStyle = "#678BC6"; x.fillRect(b[0], b[1], 6, b[3]); });
      dep.querySelectorAll("li b, li span, .dh b").forEach(e => { const b = r(e), s = getComputedStyle(e); x.fillStyle = s.color; x.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`; try { x.letterSpacing = s.letterSpacing; } catch (_) {} x.fillText(e.textContent, b[0], b[1] + b[3] / 2 + 1); });
      const D = x.getImageData(0, 0, W, H).data, P = [], A = [], C = [], DD = [], RR = [], v = new T.Vector3(), f = new T.Vector3();
      place(0); cam.updateMatrixWorld();
      for (let ps = 0; ps < 2; ps++) for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) {
        const o = (j * W + i) * 4; if (D[o + 3] < 120) continue; const dark = D[o] < 170; if (dark !== !!ps || (!dark && (i % 10 || j % 10))) continue;
        v.set((i + 1) / W * 2 - 1, 1 - (j + 1) / H * 2, .5).unproject(cam).sub(cam.position).normalize(); const u = 13 / v.dot(cam.getWorldDirection(f)); v.multiplyScalar(u).add(cam.position);
        P.push(v.x, v.y, v.z); C.push(D[o] / 255, D[o + 1] / 255, D[o + 2] / 255); DD.push(dark ? 2.2 : 10, 0, 0);
        const q = Math.random() * TAU, rr = Math.sqrt(R0 * R0 + Math.random() * (R1 * R1 - R0 * R0)); A.push(Math.cos(q) * rr, .3, Math.sin(q) * rr);
        RR.push(Math.random(), Math.random(), Math.random(), i / W);
      }
      const g = sand.geometry; [["position", P, 3], ["aT", A, 3], ["aC", C, 3], ["aD", DD, 3], ["aR", RR, 4]].forEach(([n, a, s]) => g.setAttribute(n, new T.BufferAttribute(new Float32Array(a), s)));
    }
    /* 홀로그램 로봇 — 룰렛 가운데에 카메라를 보고 서는 판 하나 + 그 모양으로 모였다 흩어지는 모래 점 */
    const RB = window.ORBIT_ROBOT, RF = window.ORBIT_FULL, AV = window.AstraAvatar && RB ? new window.AstraAvatar(document.createElement("canvas"), "") : null, FB = window.FullBodyAvatar && RF ? new window.FullBodyAvatar(document.createElement("canvas"), "") : null; let botK = 0;
    const make = (AV, RB, RH, RW) => {                       // 상반신 · 전신이 같은 판 · 모래를 쓴다
      const tx = new T.CanvasTexture(AV.cv); tx.generateMipmaps = false; tx.minFilter = T.LinearFilter;
      const g = new T.Group(); sc.add(g);
      const m = sm({ transparent: true, depthWrite: false, depthTest: false, uniforms: { uM: { value: tx }, uK: { value: 0 }, uH: { value: 1 }, uW: { value: -1 }, uG: { value: 0 } }, vertexShader: VS, fragmentShader: `
        varying vec2 vU; uniform sampler2D uM; uniform float uT,uK,uH,uW,uG; const vec3 C=vec3(.28,.86,1.);
        float hs(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
        float ns(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y); }
        void main(){ float e=uK-vU.y-.16*ns(vU*26.+uT*.6); if(e<0.) discard;
          float H=uH, B=0., Z=0.; if(uW>=0.){ float f=uW*1.18-.09+.018*(ns(vec2(vU.x*9.,uT*2.))-.5); H=smoothstep(f-.03,f+.03,vU.y); B=exp(-pow((vU.y-f)*34.,2.))*(.75+.5*hs(floor(vU*vec2(140.,260.))+floor(uT*24.))); float dz=vU.y-f; Z=step(0.,dz)*step(dz,.36)*exp(-dz*6.); }   // Z 띠 바로 위 스캔 격자(2026-12-05)   // uW 실사로 바뀌는 빛의 띠(0 발끝 → 1 머리끝) — 띠 아래는 실사, 위는 홀로그램
          float q=floor(uT*13.), gl=step(.94,hs(vec2(q,3.)))*(hs(vec2(floor(vU.y*34.),q))-.5)*.011+exp(-e*16.)*(hs(vec2(floor(vU.y*90.),q))-.5)*.10; gl+=uG*(hs(vec2(floor(vU.y*48.),floor(uT*30.)))-.5)*.07*step(.3,hs(vec2(floor(uT*30.),5.))); gl*=H;   // uG 전환 직전 글리치(2026-12-05)
          vec2 u=vU+vec2(gl,0.); vec4 raw=texture2D(uM,u); vec4 c=texture2D(uM,u); float ca=.0022+uG*.014; c.r=texture2D(uM,u+vec2(ca,0.)).r; c.b=texture2D(uM,u-vec2(ca,0.)).b;
          float h=0.; for(int i=0;i<8;i++){ float a=float(i)*.7854; h+=texture2D(uM,u+vec2(cos(a),sin(a))*.013).a; } h/=8.;
          float l=dot(c.rgb,vec3(.3,.59,.11)); vec3 o=mix(c.rgb,C*(l*1.35+.04),.46);
          o*=.87+.13*sin(vU.y*920.-uT*5.); o+=C*.22*exp(-pow((vU.y-fract(uT*.22)*1.3+.1)*26.,2.)); o+=C*(1.-c.a)*.9; o+=vec3(.6,.95,1.)*exp(-e*22.)*1.2; o*=.96+.04*sin(uT*37.); o*=1.-uG*.6*step(.55,hs(vec2(floor(uT*26.),9.)));
          float a=max(c.a*.95,h*.34)*smoothstep(.0,.2,vU.y); vec4 F=mix(raw,vec4(o,a),H); F.rgb=mix(F.rgb,vec3(.78,.97,1.),min(1.,B*.8)*raw.a)+C*B*.5*h; F.a=max(F.a,B*h*.85); float gx=abs(fract(vU.x*46.)-.5), gy=abs(fract(vU.y*72.-uT*1.6)-.5), GR=max(1.-smoothstep(0.,.07,gx),1.-smoothstep(0.,.07,gy))*Z*max(raw.a,h*.6); F.rgb+=C*GR*1.1; F.a=max(F.a,GR*.8); gl_FragColor=F; }` });        // uH 1 홀로그램 → 0 실사
      const pl = new T.Mesh(new T.PlaneGeometry(RW, RH), m); pl.position.y = RH / 2; pl.renderOrder = 6; g.add(pl);
      const n = RB.pts.length / 5, P = new Float32Array(n * 3), C = new Float32Array(n * 3), R = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { const o = i * 5; P.set([(RB.pts[o] - .5) * RW, RB.pts[o + 1] * RH, .01], i * 3); C.set([RB.pts[o + 2] / 255, RB.pts[o + 3] / 255, RB.pts[o + 4] / 255], i * 3); R.set([Math.random(), Math.random(), Math.random(), RB.pts[o + 1]], i * 4); }
      const bg = new T.BufferGeometry(); bg.setAttribute("position", new T.BufferAttribute(P, 3)); bg.setAttribute("aC", new T.BufferAttribute(C, 3)); bg.setAttribute("aR", new T.BufferAttribute(R, 4));
      const bm = sm({ ...add, depthTest: false, uniforms: { uS: { value: 0 }, uX: { value: -1 } }, vertexShader: `
        attribute vec3 aC; attribute vec4 aR; uniform float uT,uS,uX; varying vec4 vC;
        void main(){ vec3 w=(modelMatrix*vec4(position,1.)).xyz; vec3 hot=mix(vec3(.2,.85,1.),vec3(.66,.5,1.),aR.y), col=mix(aC,vec3(.45,.9,1.),.5); float a,s; vec3 o;
          if(uX<0.){ float d=1.35+aR.w*.75+aR.x*.35, k=smoothstep(d,d+.95,uS), h=aR.z, R=(.7+3.9*h*h+.6*h)*(.88+.24*aR.y), q=aR.x*6.2832-h*4.6+pow(uS,1.6)*2.6;   // 이름 모래와 같은 회오리에서 나온다
            vec3 v=vec3(cos(q)*R,-.1+3.6*h,sin(q)*R); float z=(1.-k)*k*5.; o=mix(v,w,k)+vec3(cos(q),.2,sin(q))*z*.35; a=smoothstep(.7,1.5,uS)*(1.-smoothstep(3.,3.9,uS+aR.x*.3)); col=mix(hot,col,k); s=mix(2.2+3.*aR.y*aR.y,2.6,k); }
          else { float d=(1.-aR.w)*.45+aR.x*.15, k=smoothstep(d,d+.75,uX), q=k*k*(5.+3.*aR.y); vec3 v=w; v.xz=mat2(cos(q),-sin(q),sin(q),cos(q))*v.xz*(1.-k*.9)+vec2(cos(aR.x*40.),sin(aR.x*40.))*k*(1.-k)*2.4; v.y=mix(w.y,.2,k*k); o=v;
            a=smoothstep(d-.12,d+.02,uX)*(1.-smoothstep(d+.5,d+.8,uX)); col=mix(col,hot,k); s=2.4+2.4*aR.y*aR.y; }
          gl_Position=projectionMatrix*viewMatrix*vec4(o,1.); gl_PointSize=s; vC=vec4(col,a*.85); }`, fragmentShader: "varying vec4 vC; void main(){ if(vC.a<.01) discard; gl_FragColor=vC; }" });
      const pp = new T.Points(bg, bm); pp.frustumCulled = false; pp.renderOrder = 7; g.add(pp); g.position.set(0, .12, 0); return { g, m, bm, pl, pp, tx, AV };
    };
    const bot = AV && make(AV, RB, 5.35, 5.35 * 781 / 752), FH = 8, ful = FB && make(FB, RF, FH, FH * 800 / 1200), FU = FH / 1200;      // FU — 원화 1 px 의 무대 길이
    /* 실사 전환 효과(2026-12-05 사용자 지시 — 더 현란하게, 1–4 모두) — 1 띠에서 튀는 빛 입자 · 2 띠 위 스캔 격자(셰이더 Z) · 3 전환 직전 글리치(uG) · 4 완료 순간 머리 섬광 · 바닥 원형 파동.
       입자는 전신 그림의 점(RF.pts)에서 고른다 — 띠가 그 높이를 지날 때 그 자리에서 튄다. 소리는 자동화나레이션/sfx-fin.mp3(kh-team-narr.js 가 같은 때에 튼다) */
    const fx = ful && (() => {
      const N = 900, n0 = RF.pts.length / 5, RW = FH * 800 / 1200, A = new Float32Array(N * 4), V = new Float32Array(N * 3), P = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) { const o = Math.floor(Math.random() * n0) * 5, x = (RF.pts[o] - .5) * RW, y = RF.pts[o + 1], sx = Math.sign(x || (Math.random() - .5));
        A.set([(y + .09) / 1.18, x, Math.random(), Math.random()], i * 4); V.set([sx * (.25 + 1.6 * Math.random() ** 2) + (Math.random() - .5) * .5, .4 + 1.5 * Math.random(), Math.random()], i * 3); }
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(P, 3)); g.setAttribute("aB", new T.BufferAttribute(A, 4)); g.setAttribute("aV", new T.BufferAttribute(V, 3));
      const pm = sm({ ...add, depthTest: false, uniforms: { uE: { value: -9 }, uD: { value: 1.25 }, uA: { value: 1 } }, vertexShader: `
        attribute vec4 aB; attribute vec3 aV; uniform float uE,uD,uA; varying vec4 vC;
        void main(){ float tb=aB.x*uD, age=uE-tb, life=.45+.6*aB.z, k=age/life; vec3 p=vec3(aB.y+aV.x*age, aB.x*1.18*${FH.toFixed(1)}-.09*${FH.toFixed(1)}+aV.y*age+.9*age*age, .06);
          vC=vec4(mix(vec3(.75,.98,1.),vec3(.28,.86,1.),aB.w)*(1.4-k), (age<0.||k>1.) ? 0. : uA*(1.-k*k));
          gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); gl_PointSize=(age<0.||k>1.) ? 0. : (2.5+5.5*aB.w*aB.w)*(1.-.6*k); }`,
        fragmentShader: "varying vec4 vC; void main(){ float r=length(gl_PointCoord-.5); if(r>.5||vC.a<.01) discard; gl_FragColor=vec4(vC.rgb, vC.a*smoothstep(.5,.0,r)); }" });
      const pts = new T.Points(g, pm); pts.frustumCulled = false; pts.renderOrder = 8; ful.g.add(pts);
      const cv = document.createElement("canvas"); cv.width = cv.height = 256; const x = cv.getContext("2d"), gr = x.createRadialGradient(128, 128, 0, 128, 128, 128);
      [[0, "rgba(255,255,255,1)"], [.15, "rgba(225,250,255,.9)"], [.4, "rgba(90,210,255,.35)"], [1, "rgba(0,0,0,0)"]].forEach(([k, c]) => gr.addColorStop(k, c)); x.fillStyle = gr; x.fillRect(0, 0, 256, 256);
      const fl = new T.Sprite(new T.SpriteMaterial({ map: new T.CanvasTexture(cv), transparent: true, depthWrite: false, depthTest: false, blending: T.AdditiveBlending }));
      fl.position.set(0, FH * .9, .1); fl.renderOrder = 9; ful.g.add(fl);
      const ring = new T.Mesh(new T.PlaneGeometry(26, 26), sm({ ...add, uniforms: { uE: { value: -9 } }, vertexShader: VS, fragmentShader: `
        varying vec3 vP; uniform float uE; void main(){ if(uE<0.) discard; float r=length(vP.xy), R=.5+10.*pow(uE,.55), d=exp(-uE/.85);
          float a=exp(-pow((r-R)*2.4,2.))*d+.45*exp(-pow((r-R*.62)*3.2,2.))*exp(-uE/.5)+.35*exp(-r*.9)*exp(-uE/.25);
          gl_FragColor=vec4(mix(vec3(.28,.86,1.),vec3(.9,1.,1.),exp(-uE/.3)),a); }` }));
      ring.rotation.x = -Math.PI / 2; ring.position.y = .04; ring.renderOrder = 5; sc.add(ring);
      const hide = () => { pts.visible = fl.visible = ring.visible = false; };
      return { pm, pts, fl, ring, hide };
    })();
    const sdg = ful && window.KHTeamSdg && KHTeamSdg.im ? KHTeamSdg(T, KHTeamSdg.im) : null; if (sdg) { ful.g.add(sdg.g); }
    const N8 = (window.TEAM_NARR || []).find(q => q.step === 8) || {}, C8 = N8.cues || [0, 6, 9], G8 = N8.mark || 10, E8 = N8.dur || 15, SW = N8.swap || 6.9, GP = N8.gap || .9; let big = 0;      // G8 "과학적인" 을 말하는 때 — 지구가 손에 나타난다 · E8 말이 끝나는 때 · SW 사람 목소리가 시작하는 때(그 앞 GP 초 쉼 동안 실사로 바뀐다)
    const POSE8 = [[-99, "face-neutral"], [.1, "2h-present"], [2.6, "2h-spread"], [4.4, "2h-sphere"], [C8[1] - .2, "2h-steeple"], [C8[2] - .2, "2h-present"], [G8 - .3, "g-hold"], [G8 + 1.4, "g-palm"], [(G8 + E8) / 2 + .3, "g-spread"], [E8 - .5, "g-hold"]];
    const HAND = [97 - 400, 1200 - 98, 132], FULL = [0, 666, 550];      // 지구 자리(원화 px — 가로 · 발밑에서 높이 · 반지름) — 손바닥 위 · 룰렛 위 가득
    function finale(s, fr, t, now, lv) {
      if (!ful) return; const on = s === 8; big = 0; ful.pl.visible = ful.pp.visible = false; if (sdg) sdg.g.visible = false; if (fx) fx.hide(); ful.m.uniforms.uG.value = 0; if (!on) return;
      const L = NR ? NR.lip(frozen ? t : null) : null, at = L ? L.at : t - 2, e = at - E8;      // e — 말이 끝난 뒤 초. 실사 → 홀로그램(.3 – 1.2) → 모래로 걷힘(1.1 – 2.2), 그사이 지구가 손을 떠나 커진다
      ful.g.quaternion.copy(cam.quaternion); const gone = lv < 0 ? 0 : sg(lv, .55, 1.55); ful.pl.visible = t > .3 && e < 2.2 && gone < 1; ful.pp.visible = t < 2.2 || (e > 1 && e < 2.8);
      ful.m.uniforms.uK.value = 1.2 * sg(t, .3, 1.25) * (1 - sg(e, 1.1, 2.2)) * (1 - gone); const wp = sg(at, SW - GP + .05, SW - .1); ful.m.uniforms.uH.value = Math.max(lv < 0 ? 0 : sg(lv, 0, .55), e > 0 ? sg(e, .3, 1.2) : 1 - wp); ful.m.uniforms.uW.value = e <= 0 && lv < 0 && wp > 0 && wp < 1 ? wp : -1;
      if (fx && e <= 0 && lv < 0) {                                          // 실사 전환 효과 — 3 글리치(띠 출발 0.35초 전) · 1 입자 · 4 섬광 · 바닥 파동(띠가 머리끝에 닿을 때)
        const w0 = SW - GP + .05, w1 = SW - .1, ue = at - w0, fa = at - w1;
        ful.m.uniforms.uG.value = sg(at, w0 - .38, w0 - .25) * (1 - sg(at, w0 - .03, w0 + .1));
        fx.pm.uniforms.uD.value = w1 - w0; fx.pm.uniforms.uE.value = ue; fx.pts.visible = ue > 0 && ue < w1 - w0 + 1.2;
        fx.fl.visible = fa > -.05 && fa < .9; if (fx.fl.visible) { const k = Math.max(0, fa); fx.fl.material.opacity = sg(fa, -.05, .03) * Math.exp(-k / .22); fx.fl.scale.setScalar(1.2 + 7 * Math.sqrt(k + .02)); }
        fx.ring.visible = fa > 0 && fa < 2.4; fx.ring.material.uniforms.uE.value = fa;
      }      // 실사 전환 — 빛의 띠가 발끝에서 머리끝으로 올라간다(2026-12-05) ful.bm.uniforms.uS.value = 1.2 + t * 1.75; ful.bm.uniforms.uX.value = e > 1 ? e - 1 : lv > .5 ? lv - .5 : -1; if (lv > .5 && t > 1.3 && e < 1) ful.pp.visible = true;
      if (ful.pl.visible) { FB.vis = L ? L.v : "."; FB.smile = FB.vis === "." ? 1 : 0; FB.setPose(POSE8.filter(p => at >= p[0]).pop()[1]); const g0 = FB._sig; FB._draw(); if (g0 !== FB._sig) ful.tx.needsUpdate = true; }
      if (sdg && at > G8) {
        big = sg(e, 1.2, 3.6); const m = k => HAND[k] + (FULL[k] - HAND[k]) * big; sdg.g.visible = true; sdg.g.scale.setScalar(Math.max(.001, m(2) * FU * sdg.draw(at - G8, now, big, E8 + 3.6 - G8, lv)));
        sdg.g.position.set(m(0) * FU, (m(1) + (3 + 3 * big) * Math.sin(now * 1.3)) * FU, .02);
      }
    }
    const PK = ((window.TEAM_NARR || []).find(q => q.step === 1) || {}).dur / 11 || 1;      // 몸짓 시각은 11초 클립 기준 — 지금 클립 길이에 맞춰 줄인다
    const POSE = [[-9, "neutral"], [.15, "both-present"], [2.0, "both-hands-spread"], [4.6, "both-hands-sphere"], [7.2, "both-present"], [9.0, "both-hands-spread"], [10.5, "neutral"]];      // 여는 말 시각(초) → 양손 몸짓
    function robot(s, fr, t) {                                // k — 드러난 정도(0 – 1). 나갈 때의 값을 이어받아 걷는다
      if (!bot) return; const go = s === 2 && fr === 1, u = s === 1 && fr > 1 ? t + 1.2 : t, k = s === 1 ? sg(u, 2.35, 3.5) : go ? botK * (1 - sg(t, 0, 1.0)) : 0; if (s === 1) botK = k;
      bot.pl.visible = k > 0; bot.pp.visible = s === 1 ? fr < 2 && t < 4.3 : go && t < 1.5 && botK > .2; if (!bot.pl.visible && !bot.pp.visible) return;
      bot.g.quaternion.copy(cam.quaternion); bot.m.uniforms.uK.value = k * 1.2; bot.bm.uniforms.uS.value = t; bot.bm.uniforms.uX.value = go ? t : -1; if (!k) return;
      const L = NR && s === 1 ? NR.lip(frozen ? t : null) : null, at = L ? L.at : -1; AV.vis = L ? L.v : "."; AV.smile = L && L.v !== "." ? 0 : 1; AV.setPose(POSE.filter(p => at >= p[0] * PK).pop()[1]); AV.draw(); bot.tx.needsUpdate = true;
    }
    const tmp = new T.Vector3(), tm2 = new T.Vector3();
    function place(k, sway = 0, f = 0) {                             // 카메라 — 0 룰렛만 · 1 시연
      const a = CAM.hero, b = CAM.demo, e = CAM.fin; tmp.set(...a[0]).lerp(tm2.set(...b[0]), k); tmp.lerp(tm2.set(...e[0]), f); tmp.x += Math.sin(sway * .35) * .28 * (1 - f * .6); cam.position.copy(tmp); tmp.set(...a[1]).lerp(tm2.set(...b[1]), k).lerp(tm2.set(...e[1]), f); cam.lookAt(tmp);
    }
    const demo = new T.Group(); demo.position.y = 2.85; sc.add(demo);
    const D3 = window.KHTeamDemos.build3D(T, demo, { U, sm, add, VS, COL });
    const colA = new T.Color(), colB = new T.Color();

    const ang = s => s < 2 ? 0 : -(s - 2) * TAU / N6;
    function draw(s, fr, t, now) {
      U.t.value = now; const on = s >= 1, back = fr > s;
      const v = s === 1 && !back ? t : 99;
      sand.visible = s === 1 && v < 3.2; sand.material.uniforms.uS.value = v;
      const off = 1 - sg(lvAt(), .9, 1.9), ap = (s === 0 ? 0 : sg(v, 1.75, 2.6)) * off;              // 룰렛이 나타나는 정도
      place(s >= 2 ? (fr < 1 ? sg(t, 0, 1.0) : 1) : s === 1 ? (back ? 1 : sg(v, 1.0, 2.7)) : 0, s ? now * (s > 1 || v > 3 ? 1 : 0) : 0, s === 8 ? (fr === 0 ? 1 : sg(t, 0, 1.1)) : fr === 8 ? 1 - sg(t, 0, .9) : 0);
      // 회전 — 1단계는 빠르게 돌다 느려지고, 시연 단계는 한 바퀴 더 돌아 그 조각이 앞에 선다
      let a; const spin = s === 1 ? now * .16 : 0;
      if (s === 1) a = (back ? 0 : -(1 - out((v - 1.7) / 2.3)) * 13) + 0; else { const k = out(t / 1.25), A = fr < 2 ? 0 : ang(fr), B = ang(s) - (back ? 0 : TAU) + (back ? 0 : 0); a = A + (B - A) * k + .05 * Math.sin(k * Math.PI * 3) * (1 - k); }
      wheel.rotation.z = a + (s === 1 ? Math.sin(now * .3) * .12 : 0); rimG.rotation.y = -now * .12 - (s === 1 ? (1 - out((v - 1.7) / 2.3)) * -9 : 0);
      const hot = s >= 2 && s < 8 ? s - 2 : -1, hk = s >= 2 ? sg(t, .75, 1.25) : 0;
      colA.set(fr >= 2 && fr < 8 ? COL[fr - 2] : COL[0]); colB.set(hot >= 0 ? COL[hot] : COL[0]); colA.lerp(colB, sg(t, .3, 1));
      [floor, halo].forEach(m => m.material.uniforms.uC.value.copy(colA)); beamM.uniforms.uC.value.copy(colA);
      floor.material.uniforms.uA.value = ap; halo.material.uniforms.uA.value = ap; dustM.uniforms.uA.value = ap; rim.material.opacity = ap * .95;
      seg.forEach((g, k) => { const q = k === hot ? hk : 0, dim = hot >= 0 && k !== hot ? 1 - .5 * hk : 1; g.g.position.set(Math.cos(g.a) * .28 * q, Math.sin(g.a) * .28 * q, .34 * q); g.mat.uniforms.uS.value = q + (s === 1 ? .35 * Math.max(0, Math.sin(now * 1.6 - k * TAU / N6)) : 0); g.mat.uniforms.uA.value = ap; g.ed.material.opacity = ap * (.45 + .55 * q) * dim; g.lb.material.opacity = ap * dim; });
      beamM.uniforms.uA.value = s >= 2 ? off * sg(t, .7, 1.15) * (t < 1.5 ? .7 + .3 * Math.sin(t * 60) : 1) * (s === 8 ? 1 - .72 * sg(t, 1.2, 2.2) * (1 - big) : 1) : s === 1 ? ap * (.42 + .4 * sg(t, 2.0, 3.2)) : 0;
      beam.scale.y = s >= 2 ? .15 + .85 * out((t - .7) / .7) : .62; beam.scale.x = beam.scale.z = s >= 2 ? 1 : .55;
      robot(s, fr, t); finale(s, fr, t, now, lvAt()); D3.draw(hot, Math.max(0, t - 1.1), now, cam); rd.render(sc, cam);
    }
    // 예열 — 첫 누름에 멈칫하지 않게. 셰이더를 뒤에서 컴파일한 뒤 한 장면씩 나눠 그린다(2026-12-03 — 종전엔 표지가 약 3초 멈췄다). 그사이 룰렛 단계에 들어섰으면 남은 것을 한 번에 끝낸다
    const prep = async () => {
      const Q = [() => draw(1, 0, 2, 1), () => draw(1, 0, 3.4, 1)]; for (let k = 2; k < N6 + 3; k++) Q.push(() => draw(k, k - 1, 6, 1)); Q.push(() => { lv0 = performance.now() - 1500; try { draw(8, 7, 30, 1); } finally { lv0 = 0; } });
      await rd.compileAsync(sc, cam); for (const p of rd.info.programs) { p.getUniforms(); if (!step) await new Promise(r => setTimeout(r, 20)); } for (const f of Q) { f(); if (!step) await new Promise(r => setTimeout(r, 40)); }
      rd.clear(); return { draw, grab, rd };
    };
    return prep();
  }

  /* ---------- 글 · 도표 층 ---------- */
  function paint(s, fr, t, now) {
    c2.setTransform(1, 0, 0, 1, 0, 0); c2.clearRect(0, 0, W, H); if (s < 1) return;
    window.KHTeamDemos.draw2D(c2, { s, fr, t: s === 1 && fr > 1 ? 99 : t, now, COL, NAME, T1, frozen: !!frozen, ...(s === 8 ? fin(t) : {}) });
  }
  const fin = t => { const L = NR ? NR.lip(frozen ? t : null) : null; return { at: L ? L.at : t - 2, n8: Object.assign({ cues: [0, 6, 9], mark: 10, dur: 15 }, (window.TEAM_NARR || []).find(q => q.step === 8)) }; };
  function frame(ts) {
    raf = 0; if (!on() || step === 0) return;
    const now = frozen ? 20 + frozen[1] : ts / 1000, r = NR ? NR.rate(clk) : 1;       // 시연 시계 clk — 구간마다 나레이션에 맞춘 배속으로 간다
    if (!frozen) { clk += Math.max(0, ts - last) / 1000 * r; if (NR) NR.tick(clk); } last = ts; window.KHTeamDemos.rate = r; const t = frozen ? frozen[1] : clk;
    if (lv0) { if (lvAt() >= OUTS) { cross(); return; } ui.style.opacity = Math.max(0, 1 - lvAt() / .8); }
    if (gl) gl.draw(step, from, Math.max(0, t), now);
    if (frozen || ts - lastUi > 30) { paint(step, from, Math.max(0, t), now); lastUi = ts; }
    raf = requestAnimationFrame(frame);
  }
  const on = () => sec.classList.contains("is-active") && !/presenter|overview/.test(document.body.className) && !document.documentElement.classList.contains("print-mode");
  /* 3쪽으로 나가기(2026-12-03 사용자 지시) — 맺음에서 다음 키를 누르면 지구가 홀로그램 → 모래바람으로 흩어지고, 모래가 날리는 동안 무대가 걷히며 3쪽이 드러난다.
     kh-deck.js next() 가 _leave() 를 부른다. 도는 동안 다음 키를 또 누르면 바로 넘어가고, 이전 키는 되돌린다. 발표자 창에서 넘기면 연출 없이 넘어간다.
     장이 바뀌면 이 장은 숨으므로, 무대(box)를 잠시 덱 바로 아래로 옮겨 3쪽 위에서 마저 그린다(tail). */
  const OUTS = 1.75, FADE = 1.25; let lv0 = 0, over = false, tr = 0; const lvAt = () => lv0 ? (performance.now() - lv0) / 1000 : -1, home = box.nextSibling;
  function leave() {
    if (step !== 8 || !gl || frozen || !on() || matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
    if (lv0) { cross(); return true; }
    lv0 = performance.now(); if (NR) NR.enter(0, 8); return true;                       // 말 · 배경음악을 물린다
  }
  function cross() {
    over = true; cancelAnimationFrame(raf); raf = 0; sec.parentNode.appendChild(box); box.style.zIndex = 50; const t0 = performance.now(), c0 = clk;
    window.KHDeck.go(window.KHDeck.slides.indexOf(sec) + 1);
    const tail = ts => { const d = Math.max(0, ts - t0) / 1000; if (d >= FADE) return back(); gl.draw(8, 7, c0 + d, ts / 1000); box.style.opacity = 1 - sg(d, 0, FADE); tr = requestAnimationFrame(tail); }; tr = requestAnimationFrame(tail);
  }
  function back() { cancelAnimationFrame(tr); lv0 = 0; ui.style.opacity = ""; if (!over) return; over = false; box.style.opacity = box.style.zIndex = ""; box.classList.remove("on"); sec.insertBefore(box, home); }
  sec._leave = leave;
  function set(n) {
    if (!on()) { n = 0; if (step === 0 && !box.classList.contains("on")) return; }
    if (n === step) return;
    if (over && n === 0) { from = step; step = 0; sec.classList.remove("thx-on"); window.KHTeamDemos.hold(); return; }      // 3쪽 위에서 마저 그리는 중 — 무대는 tail 이 걷는다
    if (lv0) back();
    from = step; step = n; frozen = null;
    window.KHTeamDemos.hold(); if (NR) NR.enter(n, from); if (n === 0) { box.classList.remove("on"); sec.classList.remove("thx-on"); cancelAnimationFrame(raf); raf = 0; return; }
    if (n === 1 && from === 0 && gl) gl.grab();
    clk = 0; last = performance.now(); lastUi = 0; box.classList.add("on"); sec.classList.add("thx-on"); box.classList.toggle("fast", n > 1); box.querySelector(".thx-scan").style.display = n === 8 ? "none" : "";      // 맺음의 실사 로봇에는 주사선을 얹지 않는다
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const sync = () => { near(); set(sec.classList.contains("is-active") ? Number(sec.dataset.stepNow || 0) : 0); };
  function near() {                                          // 표지나 이 장에 서면 받는다
    if (loading) return; const S = [...document.querySelectorAll("main.deck > .slide")], i = S.findIndex(x => x.classList.contains("is-active")), me = S.indexOf(sec);
    if (i < 0 || Math.abs(i - me) > 1 || document.body.classList.contains("presenter") || document.documentElement.classList.contains("print-mode")) return; loading = true; if (NR) NR.load();
    const go = () => (document.fonts ? Promise.all([document.fonts.load('800 60px NanumSquare', "가A"), document.fonts.load('700 24px Pretendard', "가A")]) : Promise.resolve()).catch(() => {}).then(() => need("assets/js/orbit_gis.js?v=20261203")).then(() => need("assets/js/orbit_robot.js?v=20261203j")).then(() => need("assets/js/astra-avatar.js?v=20261203j")).then(() => Promise.all(["assets/js/orbit_robot_full.js?v=20261203m", "assets/js/fullbody-avatar.js?v=20261203m", "assets/js/kh-team-sdg.js?v=20261204b", "도입영상/module/earth_day.js"].map(need))).then(() => new Promise(r => { const i = window.KHTeamSdg.im = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(r); i.onerror = r; i.src = EARTH_DAY.src; })).then(() => window.KHTeamDemos.load()).then(async () => { try { gl = await build(); if (step === 1 && from === 0) { gl.grab(); clk = 0; last = performance.now(); } } catch (e) { console.warn("[kh-team] WebGL 없이 글 · 도표만 보인다:", e); } }).catch(e => console.warn("[kh-team] 지도 자료를 읽지 못했다:", e));
    const need = u => new Promise((r, x) => { const s = document.createElement("script"); s.src = u; s.onload = r; s.onerror = () => x(new Error(u)); document.head.appendChild(s); });     // 실제 지도 자료(4 MB)
    setTimeout(() => { if (window.THREE) return go(); const s = document.createElement("script"); s.src = THREE_SRC; s.onload = go; s.onerror = () => console.warn("[kh-team] three.js 를 읽지 못했다"); document.head.appendChild(s); }, i === me ? 60 : 1500);
  }
  const mo = new MutationObserver(sync); mo.observe(sec, { attributes: true, attributeFilter: ["class", "data-step-now"] });
  document.querySelectorAll("main.deck > .slide").forEach(x => { if (x !== sec) mo.observe(x, { attributes: true, attributeFilter: ["class"] }); });
  mo.observe(document.body, { attributes: true, attributeFilter: ["class"] });
  sync();
  window.KHTeam = { get ready() { return !!gl; }, get step() { return step; }, seek(s, t) { frozen = [s, t]; if (!raf && step) raf = requestAnimationFrame(frame); }, play() { frozen = null; } };
})();
