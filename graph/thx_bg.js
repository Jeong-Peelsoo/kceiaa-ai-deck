/* 웨비나 판 마지막 장(맺음) 배경 — 화면 가득 상징적 동적 시각화(2026-12-01 사용자 지시). 개념 시각화 — 자료 값 아님.
   · auto  — AI 자동화: 가운데 오케스트레이터가 세 겹의 서브에이전트(8 · 16 · 28)에 일을 아주 빠르게 나누고(하늘빛 신호)
             결과가 되돌아온다(초록 신호). 신호가 닿은 에이전트가 번쩍이고 작업 이름표가 잠깐 뜬다.
   · asset — 자산화: 한글 평가서 · 협의 의견 · 결정 기록 · 사후조사 문서가 사방에서 빠르게 날아와 쌓이고, 쌓인 더미가 빛나는 '지식 자산'이 되어
             다음 평가로 이어지는 선을 뻗는다. 오른쪽에는 한글 보고서 쪽이 빠르게 작성되고 협의 · 결정 도장이 찍힌다.
   과학화 배경은 지구본 모듈(module/globe-sdgs-day.html)의 cue 로 그린다(덱 맺음 스크립트).
   그 장에 있을 때 · 그 단계일 때만 그린다(rAF 30 fps 상한). window.ThxBg.create(배경 상자) → { show('auto' | 'asset' | null) } */
(function(){
  'use strict';
  const W = 1600, H = 900, F = "'Inter','Noto Sans KR',sans-serif";
  const rnd = (a, b) => a + Math.random() * (b - a);
  const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.pow(1 - x, 3);

  function sceneAuto(g){
    const CX = 420, CY = 470, SX = 1.75;   // 가운데 — 왼쪽 셋째 자리(로봇 · 자막 카드와 겹치지 않게). 가로로 늘린 고리가 화면을 덮는다
    const R1 = ['측정망 DB', 'GIS', '소음 계산', '수질 모델', '법령 · 지침', '도면 작도', '한글 보고서', '검토'];
    const TASK = ['조회', '좌표 변환', '격자 계산', '시나리오', '조문 확인', '레이어 정리', '표 작성', '근거 대조', '그래프', '결측 확인', '등음선', '조판 검사', '요약', '출처 표기'];
    const nodes = [{ x: CX, y: CY, r: 0, lv: 0, hot: 0 }];
    const ring = (n, rad, lv, off) => { const out = []; for (let k = 0; k < n; k++) { const a = off + k / n * Math.PI * 2; out.push(nodes.push({ x: CX + Math.cos(a) * rad * SX, y: CY + Math.sin(a) * rad, lv, hot: 0, a, rad }) - 1); } return out; };
    const L1 = ring(8, 175, 1, -Math.PI / 2), L2 = ring(16, 300, 2, -Math.PI / 2 + .2), L3 = ring(28, 420, 3, -Math.PI / 2 + .1);
    const par = i => { const n = nodes[i]; if (n.lv === 1) return 0; const P = n.lv === 2 ? L1 : L2; let best = P[0], bd = 1e9; P.forEach(j => { const d = Math.abs(Math.atan2(Math.sin(nodes[j].a - n.a), Math.cos(nodes[j].a - n.a))); if (d < bd) { bd = d; best = j; } }); return best; };
    nodes.forEach((n, i) => { if (i) n.p = par(i); });
    const pulses = [], tags = [];
    let spawnAcc = 0, last = 0;
    return function frame(now){
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now;
      const bgG = g.createRadialGradient(CX, CY, 40, CX, CY, 1300); bgG.addColorStop(0, '#0f2a3d'); bgG.addColorStop(1, '#050b12');
      g.fillStyle = bgG; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(79,195,247,.05)'; g.lineWidth = 1; for (let x = 0; x < W; x += 40) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 40) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
      // 고리 · 선
      g.lineWidth = 1.2; nodes.forEach((n, i) => { if (!i) return; const p = nodes[n.p]; g.strokeStyle = `rgba(120,190,240,${n.lv === 1 ? .35 : n.lv === 2 ? .2 : .12})`; g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(n.x, n.y); g.stroke(); });
      [175, 300, 420].forEach((r, k) => { g.strokeStyle = `rgba(79,195,247,${.08 - k * .02})`; g.setLineDash([4, 10]); g.lineDashOffset = -now / 40 * (k % 2 ? 1 : -1); g.beginPath(); g.ellipse(CX, CY, r * SX, r, 0, 0, 7); g.stroke(); }); g.setLineDash([]);
      // 신호 — 초당 약 60개: 바깥으로 배분(하늘) · 안으로 보고(초록)
      spawnAcc += dt * 60;
      while (spawnAcc > 1) { spawnAcc--; const leaf = 1 + Math.floor(Math.random() * (nodes.length - 1)), out = Math.random() < .55;
        const path = []; let i = leaf; while (i) { path.unshift(i); i = nodes[i].p; } path.unshift(0);
        pulses.push({ path: out ? path : path.slice().reverse(), t: 0, sp: rnd(2.2, 3.6), out }); }
      for (let k = pulses.length - 1; k >= 0; k--) { const P = pulses[k]; P.t += dt * P.sp; const seg = Math.floor(P.t); if (seg >= P.path.length - 1) {
          const end = nodes[P.path[P.path.length - 1]]; end.hot = 1; if (end.lv === 1 && !P.out) {} if (end.lv >= 2 && Math.random() < .12) tags.push({ x: end.x, y: end.y, t: 0, s: TASK[Math.floor(Math.random() * TASK.length)] }); pulses.splice(k, 1); continue; }
        const a = nodes[P.path[seg]], b = nodes[P.path[seg + 1]], u = P.t - seg, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u;
        const col = P.out ? '127,214,255' : '105,240,174', gl = g.createRadialGradient(x, y, 0, x, y, 12); gl.addColorStop(0, `rgba(${col},.95)`); gl.addColorStop(1, `rgba(${col},0)`);
        g.fillStyle = gl; g.beginPath(); g.arc(x, y, 12, 0, 7); g.fill(); }
      // 에이전트
      nodes.forEach((n, i) => { n.hot = Math.max(0, n.hot - dt * 2.5); if (!i) return;
        const r = n.lv === 1 ? 26 : n.lv === 2 ? 11 : 6;
        g.fillStyle = n.lv === 1 ? `rgba(14,59,92,${.85})` : `rgba(20,60,90,.8)`; g.beginPath(); g.arc(n.x, n.y, r, 0, 7); g.fill();
        g.strokeStyle = `rgba(${n.hot > .05 ? '105,240,174' : '79,195,247'},${.5 + .5 * n.hot})`; g.lineWidth = n.lv === 1 ? 2.5 : 1.5; g.stroke();
        if (n.hot > .05) { g.fillStyle = `rgba(105,240,174,${.35 * n.hot})`; g.beginPath(); g.arc(n.x, n.y, r + 10 * n.hot, 0, 7); g.fill(); }
        if (n.lv === 1) { g.font = `800 17px ${F}`; g.textAlign = 'center'; g.fillStyle = '#E6F4FF'; g.fillText(R1[L1.indexOf(i)], n.x, n.y + r + 22); } });
      // 오케스트레이터
      const pu = (now / 900) % 1; g.strokeStyle = `rgba(79,195,247,${.6 * (1 - pu)})`; g.lineWidth = 3; g.beginPath(); g.arc(CX, CY, 60 + 60 * pu, 0, 7); g.stroke();
      g.save(); g.translate(CX, CY); g.rotate(now / 4000); g.beginPath(); for (let k = 0; k < 6; k++) { const a = k / 6 * Math.PI * 2; g.lineTo(Math.cos(a) * 62, Math.sin(a) * 62); } g.closePath();
      g.fillStyle = '#0E3B5C'; g.fill(); g.strokeStyle = '#4FC3F7'; g.lineWidth = 3; g.stroke(); g.restore();
      g.font = `800 20px ${F}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText('오케스트레이터', CX, CY + 2); g.font = `700 13px ${F}`; g.fillStyle = '#9FD8F5'; g.fillText('총괄 에이전트', CX, CY + 22);
      // 작업 이름표
      for (let k = tags.length - 1; k >= 0; k--) { const T = tags[k]; T.t += dt; if (T.t > 1.1) { tags.splice(k, 1); continue; }
        const a = T.t < .2 ? T.t / .2 : 1 - Math.max(0, T.t - .7) / .4; g.globalAlpha = a; g.font = `700 13px ${F}`; g.textAlign = 'left';
        const w = g.measureText(T.s).width + 16; g.fillStyle = 'rgba(6,20,30,.85)'; g.fillRect(T.x + 10, T.y - 30 - T.t * 14, w, 22); g.fillStyle = '#9CF5C8'; g.fillText(T.s + ' ✓', T.x + 18, T.y - 14 - T.t * 14); g.globalAlpha = 1; }
      if (tags.length > 40) tags.splice(0, tags.length - 40);
      g.font = `800 22px ${F}`; g.textAlign = 'left'; g.fillStyle = 'rgba(230,244,255,.9)'; g.fillText('AI 자동화 — 오케스트레이터 · 서브에이전트 분업', 40, 52);
      g.font = `600 15px ${F}`; g.fillStyle = 'rgba(159,200,230,.75)'; g.fillText('하늘빛 — 작업 배분 · 초록 — 결과 보고 · 개념 시각화', 40, 78);
    };
  }

  function sceneAsset(g){
    const BX = 400, BY = 800;   // 쌓이는 자리 — 왼쪽 셋째(로봇 · 자막 카드와 겹치지 않게)
    const TYPES = [{ n: '평가서', c: '#1f6fd1', ic: '한' }, { n: '협의 의견', c: '#e08a1e', ic: '협' }, { n: '결정 기록', c: '#1b9e5a', ic: '결' }, { n: '사후조사', c: '#0b8f8a', ic: '사' }];
    const fly = [], pile = [];
    let acc = 0, last = 0, t0 = 0, page = 0;
    const MAXP = 200, COLS = 5, LH = 9;   // 다섯 줄 × 40 층 — 낭독(약 15초) 동안 차오른다
    const slot = n => ({ x: BX - 100 + (n % COLS) * 50 + ((Math.floor(n / COLS) % 2) ? 6 : -6), y: BY - Math.floor(n / COLS) * LH - (n % 2) * 3 });
    const TOPY = () => BY - Math.ceil(Math.min(MAXP, pile.length) / COLS) * LH;
    function doc(x, y, w, h, T, a, rot){
      g.save(); g.translate(x, y); g.rotate(rot || 0); g.globalAlpha = a;
      g.fillStyle = '#f7f9fc'; g.fillRect(-w / 2, -h / 2, w, h); g.fillStyle = T.c; g.fillRect(-w / 2, -h / 2, w, h * .16);
      g.fillStyle = '#fff'; g.font = `800 ${Math.round(h * .12)}px ${F}`; g.textAlign = 'left'; g.fillText(T.ic, -w / 2 + 4, -h / 2 + h * .13);
      g.fillStyle = 'rgba(60,70,90,.35)'; for (let k = 0; k < 5; k++) g.fillRect(-w / 2 + 6, -h / 2 + h * (.28 + k * .12), w * (k === 4 ? .5 : .8), Math.max(1.5, h * .03));
      g.restore();
    }
    return function frame(now){
      if (!t0) t0 = now;
      const dt = Math.min(.05, last ? (now - last) / 1000 : .016); last = now; const T = (now - t0) / 1000;
      const bgG = g.createLinearGradient(0, 0, 0, H); bgG.addColorStop(0, '#071420'); bgG.addColorStop(1, '#0c2030'); g.fillStyle = bgG; g.fillRect(0, 0, W, H);
      // 쌓인 더미가 커질수록 자산 빛이 넓어진다
      const full = Math.min(1, pile.length / MAXP), glow = g.createRadialGradient(BX, BY - 200 * full, 20, BX, BY - 200 * full, 560 * (.4 + full));
      glow.addColorStop(0, `rgba(255,214,102,${.28 * full})`); glow.addColorStop(1, 'rgba(255,214,102,0)'); g.fillStyle = glow; g.fillRect(0, 0, W, H);
      // 다음 평가로 이어지는 선 — 자산이 차면 뻗는다
      if (full > .5) { const k = (full - .5) * 2; for (let i = 0; i < 18; i++) { const a = -Math.PI * .95 + i / 17 * Math.PI * .9, L = 520 * k, x2 = BX + Math.cos(a) * L * 1.6, y2 = BY - 300 + Math.sin(a) * L;
          g.strokeStyle = `rgba(255,214,102,${.25 * k})`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(BX, TOPY()); g.lineTo(x2, y2); g.stroke();
          const p = ((now / 1200) + i * .13) % 1; g.fillStyle = `rgba(255,236,170,${.8 * k})`; g.beginPath(); g.arc(BX + (x2 - BX) * p, TOPY() + (y2 - TOPY()) * p, 3, 0, 7); g.fill(); } }
      // 날아오는 문서 — 초당 약 24장(낭독 약 15초 동안 200장 더미가 찬다)
      acc += dt * 24; while (acc > 1) { acc--; const side = Math.floor(Math.random() * 3), T2 = TYPES[Math.floor(Math.random() * TYPES.length)];
        const sx = side === 0 ? rnd(-80, 0) : side === 1 ? rnd(0, W * .9) : rnd(W * .55, W * .95), sy = side === 0 ? rnd(0, H) : side === 1 ? -80 : H + 80;
        fly.push({ x: sx, y: sy, sx, sy, t: 0, T: T2, r0: rnd(-1.2, 1.2) }); }
      for (let k = fly.length - 1; k >= 0; k--) { const D = fly[k]; D.t += dt * 1.6; const u = ease(D.t);
        const q = slot(Math.min(MAXP - 1, pile.length)), tx = q.x, ty = q.y;
        const x = D.sx + (tx - D.sx) * u, y = D.sy + (ty - D.sy) * u - Math.sin(u * Math.PI) * 120;
        doc(x, y, 64 - 18 * u, 84 - 24 * u, D.T, 1, D.r0 * (1 - u));
        if (D.t >= 1) { if (pile.length < MAXP) pile.push({ x: tx, y: ty, T: D.T, rot: rnd(-.06, .06) }); else pile.forEach(p => {}); fly.splice(k, 1); } }
      // 더미 — 아래부터
      pile.forEach((p, i) => doc(p.x, p.y, 46, 60, p.T, 1, p.rot + Math.sin(now / 900 + i) * .01));
      if (full > .6) { const a = .5 + .5 * Math.sin(now / 300); g.strokeStyle = `rgba(255,214,102,${(full - .6) * 2.2 * (.5 + .4 * a)})`; g.lineWidth = 3; g.strokeRect(BX - 150, TOPY() - 50, 300, BY - TOPY() + 90); }
      g.font = `800 30px ${F}`; g.textAlign = 'center'; g.fillStyle = `rgba(255,224,140,${.4 + .6 * full})`; g.fillText('지식 자산', BX, TOPY() - 74);
      g.font = `700 15px ${F}`; g.fillStyle = 'rgba(255,236,190,.75)'; g.fillText('다음 평가의 근거', BX, TOPY() - 50);
      // 한글 보고서 쪽 — 화면 오른쪽 위, 빠르게 줄이 채워지고 도장이 찍힌다(자막 카드 뒤로 비친다)
      const PX = 1100, PY = 610, PW = 420, PH = 260, lines = 10, u = (T * 1.4) % (lines + 5);   // 자막 카드 아래
      g.globalAlpha = .92; g.fillStyle = '#f4f7fb'; g.fillRect(PX, PY, PW, PH); g.fillStyle = '#1f6fd1'; g.fillRect(PX, PY, PW, 44);
      g.fillStyle = '#fff'; g.font = `800 18px ${F}`; g.textAlign = 'left'; g.fillText('한글 — 평가서 본문 작성', PX + 14, PY + 29);
      for (let k = 0; k < Math.min(lines, Math.floor(u)); k++) { g.fillStyle = k % 7 === 0 ? 'rgba(31,111,209,.7)' : 'rgba(40,50,70,.45)'; g.fillRect(PX + 22 + (k % 7 === 0 ? 0 : 14), PY + 62 + k * 18.5, (k % 7 === 0 ? .55 : .85 - (k * 13 % 5) * .05) * (PW - 50), 6); }
      if (Math.floor(u) >= lines) { const s = Math.min(1, (u - lines) / 1.2), sc = 1.6 - .6 * ease(s);
        g.save(); g.translate(PX + PW - 90, PY + PH - 80); g.rotate(-.25); g.scale(sc, sc); g.globalAlpha = .9 * ease(s);
        g.strokeStyle = '#d32f2f'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 58, 0, 7); g.stroke(); g.fillStyle = '#d32f2f'; g.font = `900 24px ${F}`; g.textAlign = 'center'; g.fillText('협의 완료', 0, 9); g.restore(); }
      g.globalAlpha = 1;
      g.font = `800 22px ${F}`; g.textAlign = 'left'; g.fillStyle = 'rgba(255,236,190,.9)'; g.fillText('자산화 — 평가서 · 협의 의견 · 결정 기록의 축적', 40, 52);
      g.font = `600 15px ${F}`; g.fillStyle = 'rgba(255,224,170,.7)'; g.fillText('파랑 평가서(한글) · 주황 협의 의견 · 초록 결정 기록 · 청록 사후조사 · 개념 시각화', 40, 78);
    };
  }

  function create(box){
    const cv = document.createElement('canvas'); cv.className = 'thxv'; cv.width = W; cv.height = H; cv.setAttribute('aria-hidden', 'true');
    const fr = box.querySelector('iframe'); fr && fr.nextSibling ? box.insertBefore(cv, fr.nextSibling) : box.appendChild(cv);
    const g = cv.getContext('2d');
    let mode = null, scene = null, raf = 0, lastDraw = 0;
    const loop = now => { raf = requestAnimationFrame(loop); if (now - lastDraw < 32) return; lastDraw = now; scene(now); };
    return {
      show(m){
        if (m === mode) return; mode = m; cancelAnimationFrame(raf); raf = 0;
        if (!m) { cv.classList.remove('on'); return; }
        scene = m === 'auto' ? sceneAuto(g) : sceneAsset(g); scene(performance.now()); cv.classList.add('on'); raf = requestAnimationFrame(loop);
      },
      get mode(){ return mode; },
    };
  }
  window.ThxBg = { create };
})();
