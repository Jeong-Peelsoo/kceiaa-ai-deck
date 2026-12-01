/* 웨비나 판 10쪽 서브에이전트 작업 화면 — GIS 3차원 지형 · 시각화 그래프 (2026-12-01 사용자 지시)
   · GIS 에이전트 작업 중 — 위에서 본 지도가 비스듬한 3차원 지형으로 펼쳐지고(1.4초), 2D 지도(등고선 · 하천 · 도로 훑기)를 지형에 입혀
     훑는 빛의 면이 서 → 동으로 지나간다. 카메라는 천천히 좌우로 돈다. GIS 가 끝나면 그 자리에 멈춘 그림으로 남는다(그리기 루프 없음).
   · 시각화 에이전트 작업 중 — 측정소 위로 막대(측정소별 평균 NO₂ 크기)가 솟고, 지도 위에 그래프 카드 셋(측정소별 평균 · 시간대별 평균 변화 ·
     시간값 분포)이 차례로 그려진다. 값은 graph/agent_map.js 의 AirKorea 2023-03-11 ~ 13 시간값 — 시연 화면이라 숫자 눈금은 쓰지 않는다(모양만).
   · three.js(graph/vendor/three-r170.iife.js)는 10쪽에 들어설 때 미리 받는다. WebGL 이 없으면 3차원 없이 2D 지도 + 그래프 카드(막대는 2D)로 그린다.
   · 부담 — 지형 158 × 99 격자 · 30 fps 상한 · 작업 중에만 그림 · 장을 떠나거나 시연을 되돌리면 WebGL 문맥을 버린다.
     그래픽카드가 없는 소프트웨어 렌더링이거나 실제로 느리면(프레임 간격 80 ms 초과 20번) 3차원을 내리고 2D 로 그린다.
   덱(웨비나 판 10쪽 스크립트의 WV)이 window.AgentGIS3D.create(지도 상자, 2D 지도 캔버스, AGENT_MAP, 글꼴) 로 만들고 frame() · dispose() 를 부른다. */
(function(){
  'use strict';
  const SRC = 'graph/vendor/three-r170.iife.js';
  const COL = ['#4FC3F7', '#FFB74D', '#69F0AE', '#F48FB1', '#CE93D8'];
  let loading = null;
  function loadThree(){
    if (window.THREE) return Promise.resolve(true);
    if (loading) return loading;
    loading = new Promise(res => { const s = document.createElement('script'); s.src = SRC; s.onload = () => res(!!window.THREE); s.onerror = () => res(false); document.head.appendChild(s); });
    return loading;
  }
  /* 10쪽에 들어서면 미리 받는다 — 시연 중 GIS 차례에 받기 시작하면 펼쳐짐이 늦다 */
  document.addEventListener('deck:slidechange', e => {
    const sec = document.getElementById('s-agent-concept'); if (!sec) return;
    if (e.detail && [...document.querySelectorAll('.slide')].indexOf(sec) === e.detail.index) loadThree();
  });
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);
  const clamp01 = x => x < 0 ? 0 : x > 1 ? 1 : x;

  /* 측정소 통계 — 평균 · 시간대(0 – 23시, KST)별 평균 · 전체 분포(10칸). 화면에는 모양만 쓴다 */
  function stats(M){
    const t0 = Date.parse(M.t0), dt = (M.dtHours || 1) * 3600e3;
    const all = [];
    const S = M.sta.map(s => {
      const v = s.no2.filter(x => x != null); v.forEach(x => all.push(x));
      const hs = Array.from({ length: 24 }, () => [0, 0]);
      s.no2.forEach((x, i) => { if (x == null) return; const h = (new Date(t0 + i * dt).getUTCHours() + 9) % 24; hs[h][0] += x; hs[h][1]++; });
      return { mean: v.reduce((a, b) => a + b, 0) / Math.max(1, v.length), hour: hs.map(([a, n]) => n ? a / n : null) };
    });
    const mx = Math.max(...all), bins = new Array(10).fill(0);
    all.forEach(x => bins[Math.min(9, Math.floor(x / mx * 10))]++);
    return { S, bins, meanMax: Math.max(...S.map(s => s.mean)), hourMax: Math.max(...S.flatMap(s => s.hour.filter(x => x != null))) };
  }

  function create(wrap, src, M, F){
    if (!M || !M.dem) return null;
    const W = src.width, H = src.height, font = F || "'Inter','Noto Sans KR',sans-serif";
    const mk = cls => { const c = document.createElement('canvas'); c.className = cls; c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true'); wrap.insertBefore(c, src.nextSibling); return c; };
    const cvv = mk('ago-viz'), cv3 = mk('ago-3d');   // 순서 — 2D 지도 < 3차원 < 그래프 카드 < 칩
    const vx = cvv.getContext('2d');
    const ST = stats(M);
    let gl = null, tried = false, last = 0, slow = 0, prev = 0;   // slow — 느린 프레임 수(3차원 포기 판단)

    function build(){
      tried = true;
      const T = window.THREE; if (!T) return null;
      let r;
      try { r = new T.WebGLRenderer({ canvas: cv3, antialias: true, powerPreference: 'low-power' }); } catch (e) { return null; }
      // 소프트웨어 렌더링(그래픽카드 없음 — SwiftShader · llvmpipe 등)이면 3차원을 쓰지 않는다 — 2D 지도 + 그래프 카드로 그린다
      try { const g = r.getContext(), ext = g.getExtension('WEBGL_debug_renderer_info'), nm = ext ? g.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
        if (/swiftshader|software|llvmpipe|basic render/i.test(nm)) { r.dispose(); try { r.forceContextLoss(); } catch (e) {} return null; } } catch (e) {}
      r.setPixelRatio(1); r.setSize(W, H, false); r.setClearColor(0x08131d, 1);
      if ('outputColorSpace' in r) r.outputColorSpace = T.SRGBColorSpace;
      const scene = new T.Scene();
      scene.fog = new T.Fog(0x08131d, 900, 1700);
      const cam = new T.PerspectiveCamera(34, W / H, 1, 4000);
      // 지형 — 바탕 그림 px 를 그대로 단위로, 표고는 4배 과장(1 px ≈ 41 m)
      const d = M.dem, nx = d.nx, ny = d.ny, raw = atob(d.b64), EX = 4 * W / 32000;
      const zAt = (i, j) => (d.zmin + (d.zmax - d.zmin) * raw.charCodeAt(j * nx + i) / 255 - d.zmin) * EX;
      const geo = new T.PlaneGeometry(W, H, nx - 1, ny - 1); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position;
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) pos.setY(j * nx + i, zAt(i, j));
      pos.needsUpdate = true; geo.computeVertexNormals();
      const tex = new T.CanvasTexture(src); if ('colorSpace' in tex) tex.colorSpace = T.SRGBColorSpace;
      tex.anisotropy = Math.min(8, r.capabilities.getMaxAnisotropy());
      const land = new T.Mesh(geo, new T.MeshBasicMaterial({ map: tex }));
      scene.add(land);
      // 지형 옆면 — 얇은 판처럼 보이게 어두운 테두리 벽
      const wallM = new T.MeshBasicMaterial({ color: 0x0d2233, side: T.DoubleSide });
      const wall = (pts) => { const g = new T.BufferGeometry(), v = [];
        for (let k = 0; k < pts.length - 1; k++) { const [x0, y0, z0] = pts[k], [x1, y1, z1] = pts[k + 1];
          v.push(x0, -26, z0, x1, -26, z1, x1, y1, z1, x0, -26, z0, x1, y1, z1, x0, y0, z0); }
        g.setAttribute('position', new T.Float32BufferAttribute(v, 3)); scene.add(new T.Mesh(g, wallM)); };
      const edge = (fn, n) => Array.from({ length: n }, (_, k) => fn(k));
      wall(edge(i => [i / (nx - 1) * W - W / 2, zAt(i, ny - 1), H / 2], nx));   // 남쪽(카메라 쪽)
      wall(edge(j => [-W / 2, zAt(0, j), j / (ny - 1) * H - H / 2], ny));
      wall(edge(j => [W / 2, zAt(nx - 1, j), j / (ny - 1) * H - H / 2], ny));
      // 훑는 빛의 면 — 2D 지도 훑기(2.4초 주기)와 같은 자리
      const scan = new T.Mesh(new T.PlaneGeometry(H, 90), new T.MeshBasicMaterial({ color: 0x4FC3F7, transparent: true, opacity: .22, side: T.DoubleSide, depthWrite: false, blending: T.AdditiveBlending }));
      scan.rotation.y = Math.PI / 2; scene.add(scan);
      // 측정소 — 바닥 고리 + 막대(시각화 차례에 측정소별 평균 크기로 솟음)
      const hAt = (x, y) => { const i = Math.max(0, Math.min(nx - 1, Math.round(x / W * (nx - 1)))), j = Math.max(0, Math.min(ny - 1, Math.round(y / H * (ny - 1)))); return zAt(i, j); };
      const bars = M.sta.map((s, k) => {
        const g = new T.Group(); g.position.set(s.x - W / 2, hAt(s.x, s.y), s.y - H / 2);
        const col = new T.Color(COL[k % COL.length]);
        const bar = new T.Mesh(new T.CylinderGeometry(7, 7, 1, 20), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .92 }));
        bar.position.y = .5; bar.scale.y = .001; g.add(bar);
        const cap = new T.Mesh(new T.CylinderGeometry(9, 9, 2, 20), new T.MeshBasicMaterial({ color: 0xffffff })); cap.visible = false; g.add(cap);
        const ring = new T.Mesh(new T.RingGeometry(10, 13, 28), new T.MeshBasicMaterial({ color: col, transparent: true, opacity: .9, side: T.DoubleSide, depthWrite: false }));
        ring.rotation.x = -Math.PI / 2; ring.position.y = 1.5; g.add(ring);
        scene.add(g);
        return { g, bar, cap, ring, h: 30 + 120 * ST.S[k].mean / ST.meanMax };
      });
      return { T, r, scene, cam, tex, scan, bars, dispose(){
        scene.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.material) o.material.dispose(); });
        tex.dispose(); r.dispose(); try { r.forceContextLoss(); } catch (e) {} } };
    }

    // 카메라 — u 0 = 바로 위(2D 지도와 같은 그림), 1 = 남쪽에서 비스듬히. a = 좌우 회전(라디안)
    function aim(u, a){
      const top = { r: 0.01, y: H / 2 / Math.tan(17 * Math.PI / 180) * 1.0 }, obl = { r: 700, y: 500 };
      const rr = top.r + (obl.r - top.r) * u, yy = top.y + (obl.y - top.y) * u;
      gl.cam.position.set(Math.sin(a) * rr, yy, Math.cos(a) * rr + (1 - u) * 0.01);
      gl.cam.lookAt(0, 0, 40 * u);
    }

    /* 그래프 카드 — 지도 위 셋(차례로 그려짐). p 0 → 1 */
    function card(x, y, w, h, title, p, draw){
      if (p <= 0) return;
      const c = vx, a = ease(p * 3);
      c.save(); c.globalAlpha = a; c.translate(x, y + (1 - a) * 12);
      c.fillStyle = 'rgba(6,14,22,.72)'; c.strokeStyle = 'rgba(120,180,230,.45)'; c.lineWidth = 2;
      c.beginPath(); c.roundRect(0, 0, w, h, 10); c.fill(); c.stroke();
      c.font = `800 19px ${font}`; c.fillStyle = '#E6F2FA'; c.textAlign = 'left'; c.fillText(title, 12, 26);
      c.restore();
      c.save(); c.translate(x, y + (1 - a) * 12); draw(p); c.restore();
    }
    function vizCards(pv, working, now){
      const c = vx, w = 236, h = 148;
      // 1 측정소별 평균 — 막대가 솟음
      card(12, 62, w, h, '측정소별 평균 NO₂', clamp01(pv / 1.4), p => {
        const n = ST.S.length, L = 16, B = h - 30, bw = (w - 32) / n * .62;
        c.strokeStyle = 'rgba(160,190,220,.4)'; c.beginPath(); c.moveTo(L, 40); c.lineTo(L, B); c.lineTo(w - 10, B); c.stroke();
        ST.S.forEach((s, k) => { const X = L + (w - 32) / n * (k + .5) + 8 - bw / 2, hh = (B - 44) * s.mean / ST.meanMax * ease(p * 1.6 - k * .15);
          c.fillStyle = COL[k % COL.length]; c.fillRect(X, B - hh, bw, hh);
          c.font = `700 14px ${font}`; c.fillStyle = '#B3C7D6'; c.textAlign = 'center'; c.fillText(M.sta[k].nm.replace(/(읍|면)$/, ''), X + bw / 2, B + 18); });
      });
      // 2 시간대별 평균 변화 — 선이 왼쪽부터 그려짐
      card(W - w - 12, 62, w, h, '시간대별 평균 변화', clamp01((pv - .9) / 1.6), p => {
        const L = 14, R = w - 12, T = 42, B = h - 26;
        c.strokeStyle = 'rgba(160,190,220,.4)'; c.beginPath(); c.moveTo(L, T); c.lineTo(L, B); c.lineTo(R, B); c.stroke();
        c.font = `700 13px ${font}`; c.fillStyle = '#7f97ad'; c.textAlign = 'center'; [0, 6, 12, 18].forEach(hh => c.fillText(hh + '시', L + (R - L) * hh / 23, B + 17));
        const m = Math.max(1, Math.floor(ease(p) * 23));
        ST.S.forEach((s, k) => { c.beginPath(); let pen = false;
          for (let i = 0; i <= m; i++) { const v = s.hour[i]; if (v == null) { pen = false; continue; } const X = L + (R - L) * i / 23, Y = B - (B - T) * v / ST.hourMax; pen ? c.lineTo(X, Y) : c.moveTo(X, Y); pen = true; }
          c.strokeStyle = COL[k % COL.length]; c.lineWidth = 2.6; c.stroke(); });
        if (p < 1) { const X = L + (R - L) * m / 23; c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(X, T); c.lineTo(X, B); c.stroke(); }
      });
      // 3 시간값 분포 — 칸이 차례로 솟음
      card(12, H - h - 12, w, h, '시간값 분포', clamp01((pv - 1.9) / 1.6), p => {
        const L = 14, R = w - 12, T = 42, B = h - 18, n = ST.bins.length, mx = Math.max(...ST.bins), bw = (R - L) / n;
        c.strokeStyle = 'rgba(160,190,220,.4)'; c.beginPath(); c.moveTo(L, B); c.lineTo(R, B); c.stroke();
        ST.bins.forEach((v, i) => { const hh = (B - T) * v / mx * ease(p * 1.8 - i * .07);
          const g = c.createLinearGradient(0, B - hh, 0, B); g.addColorStop(0, '#CE93D8'); g.addColorStop(1, '#4FC3F7'); c.fillStyle = g; c.fillRect(L + i * bw + 2, B - hh, bw - 4, hh); });
      });
      if (working) {   // '작성 중' 표지
        const a = .55 + .45 * Math.sin(now / 160);
        c.font = `800 17px ${font}`; c.textAlign = 'right'; c.fillStyle = `rgba(253,216,53,${a})`; c.fillText('● 시각화 에이전트 — 그래프 작성 중', W - 16, H - 16);
      }
    }
    // WebGL 이 없을 때 — 측정소 위 2D 막대
    function flatBars(pv){
      const c = vx, g = ease(clamp01(pv / 1.4));
      M.sta.forEach((s, k) => { const hh = (24 + 70 * ST.S[k].mean / ST.meanMax) * ease(g * 1.5 - k * .15);
        c.fillStyle = COL[k % COL.length]; c.fillRect(s.x - 7, s.y - 12 - hh, 14, hh); c.strokeStyle = '#06121c'; c.lineWidth = 2; c.strokeRect(s.x - 7, s.y - 12 - hh, 14, hh); });
    }

    return {
      /* s = { gis, viz, db: 0 대기 · 1 작업 중 · 2 완료, ageG · ageV: 작업 시작 뒤 초(타임랩스 배속 포함) } */
      frame(now, s){
        const live = s.gis === 1 || s.viz === 1 || s.db === 1, sig = `${s.gis}${s.viz}${s.db}${!!gl}`;
        if (live && now - last < 30) return;   // 30 fps 상한
        if (!live && sig === this.sig) return;  // 끝난 그림은 한 번만 그린다(다른 에이전트 작업으로 루프가 돌아도)
        this.sig = live ? '' : sig; last = now;
        if (s.gis && !gl && !tried) { if (window.THREE) gl = build(); else loadThree(); }
        const show3 = !!gl && s.gis > 0;
        cv3.classList.toggle('on', show3);
        vx.clearRect(0, 0, W, H);
        const pv = s.viz === 2 ? 9 : s.viz === 1 ? s.ageV : 0;
        if (show3) {
          const u = s.gis === 2 ? 1 : ease(s.ageG / 1.4);
          const a = s.gis === 1 ? Math.sin(s.ageG * .45) * .1 : s.viz === 1 ? Math.sin(s.ageV * .35) * .06 : 0;   // 좌우 회전 폭 — 가장자리 측정소가 화면 밖으로 나가지 않게
          aim(u, a);
          gl.tex.needsUpdate = true;
          const sw = s.gis === 1 ? ((s.ageG % 2.4) / 2.4) * W * 1.2 : -1;
          gl.scan.visible = sw >= 0 && sw <= W; gl.scan.position.set(sw - W / 2, 20, 0);
          gl.bars.forEach((b, k) => {
            const grow = s.viz ? ease(clamp01(pv / 1.4) * 1.5 - k * .15) : 0, hh = Math.max(.001, b.h * grow);
            b.bar.scale.y = hh; b.bar.position.y = hh / 2 + 1; b.cap.visible = grow > .02; b.cap.position.y = hh + 1;
            b.ring.scale.setScalar(s.gis === 1 || s.viz === 1 ? 1 + .25 * Math.sin(now / 200 + k) : 1);
          });
          gl.r.render(gl.scene, gl.cam);
          // 실제로 느리면(작업 중 프레임 간격 80 ms 초과가 20번) 3차원을 내리고 2D 로 이어 간다
          if (live && prev) { slow = now - prev > 80 ? slow + 1 : Math.max(0, slow - 1); if (slow > 20) { gl.dispose(); gl = null; cv3.classList.remove('on'); } }
          prev = live ? now : 0;
        } else if (s.viz) flatBars(pv);
        if (s.viz) vizCards(pv, s.viz === 1, now);
      },
      dispose(){ if (gl) gl.dispose(); gl = null; cv3.remove(); cvv.remove(); },
    };
  }
  window.AgentGIS3D = { create, loadThree };
})();
