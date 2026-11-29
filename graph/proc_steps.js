/* 36쪽 'AI 와 함께하는 환경영향평가 절차'(#s-procedure) — 단계별 개념도와 단계 장치 연결(2026-11-27, 2026-11-26 사용자 지시 '나').
   통영상이 아니다 — 다음 키마다 한 단계의 개념도와 남 · 여 나레이션이 재생된다. 넘김 · 일시정지 · 조작 막대는 덱의 공용 window.conceptStep 이 맡는다.
   단계 — 0 개관 · 1–7 절차 일곱 단계 · 8 맺음('더 과학적'의 네 뜻) · 그 뒤 '전체 화면'(표, 소리 없음).
   시간 축 — viz(v) 의 v = 단계 + 진행(0–1). 진행은 나레이션 문장 시작 시각(graph/audio/concept/proc_narr.js)에 고르게 걸린다:
     1–7 단계의 세 문장에 맞춰 AI 활용 · 근거 수준 · 전문가 확인이 차례로 나타난다. 7단계는 넷째 문장에 환류를 표시한다.
   ⚠ 그림은 모두 개념도다(값 · 배치 가상). 화면의 수치는 장 마크업(오른쪽 '근거 수준')에만 있고 근거는 plan/procedure-steps/sources.md.
     캔버스 안의 수치(53 → 79% · 99.3% · 409,241건 · 3.71/5 · 1/3)도 같은 값이다 — 바꾸려면 원고 · 마크업 · 여기를 함께 고친다. */
(function(){
  const sec = document.getElementById('s-procedure'), cv = document.getElementById('pc-cv');
  if (!sec || !cv || !window.conceptStep) return;
  const ctx = cv.getContext('2d'), VW = 940, VH = 470;
  const F = "'Inter','Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
  const BL = '#1565C0', GR = '#00753A', INK = '#11151a', MUT = '#4b555e', DIM = '#6f7a84', OR = '#C77700', LINE = 'rgba(17,21,26,.16)', TAU = Math.PI * 2;
  const cl = x => x < 0 ? 0 : x > 1 ? 1 : x, ez = x => { x = cl(x); return x * x * (3 - 2 * x); }, lerp = (a, b, u) => a + (b - a) * u;
  const rng = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${n >> 8 & 255},${n & 255},${a})`; };
  const txt = (s, x, y, px, col, al, w) => { ctx.font = `${w || 600} ${px}px ${F}`; ctx.fillStyle = col || INK; ctx.textAlign = al || 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillText(s, x, y); };
  const rr = (x, y, w, h, r) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); };
  const box = (x, y, w, h, r, fill, stroke, lw, dash) => { rr(x, y, w, h, r); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); } };
  const ring = (x, y, r, a) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.strokeStyle = GR; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; };
  const check = (x, y, s, a, col) => { if (a <= 0) return; ctx.globalAlpha = a; ctx.fillStyle = col || GR; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = s * .28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(x - s * .45, y + s * .02); ctx.lineTo(x - s * .1, y + s * .38); ctx.lineTo(x + s * .48, y - s * .32); ctx.stroke(); ctx.globalAlpha = 1; };
  const arrow = (x0, y0, x1, y1, col, lw, u, dash) => { u = cl(u == null ? 1 : u); if (u <= 0) return; const x = lerp(x0, x1, u), y = lerp(y0, y1, u), a = Math.atan2(y1 - y0, x1 - x0);
    ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = lw || 2.5; ctx.setLineDash(dash || []); ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x, y); ctx.stroke(); ctx.setLineDash([]);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 11 * Math.cos(a - .42), y - 11 * Math.sin(a - .42)); ctx.lineTo(x - 11 * Math.cos(a + .42), y - 11 * Math.sin(a + .42)); ctx.closePath(); ctx.fill(); };
  const human = (s, x, y, a) => { if (a <= 0) return; ctx.globalAlpha = a; ring(x - 14, y - 6, 9, a); ctx.globalAlpha = a; txt(s, x, y, 19, GR, 'left', 800); ctx.globalAlpha = 1; };
  const NAME = ['스크리닝', '현황 조사', '영향 예측', '주민 의견', '평가서 작성', '검토 · 협의', '사후조사'];

  /* ── 0 개관 — 일곱 단계가 차례로 켜지고(문장 1), AI 활용 · 전문가 확인 두 줄이 지나간다(문장 2) ── */
  function s0(pA, pB){
    const x0 = 62, dx = 136, y = 150;
    ctx.strokeStyle = LINE; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x0 + dx * 6, y); ctx.stroke();
    NAME.forEach((n, i) => { const a = ez(pA * 8 - i), x = x0 + dx * i;
      ctx.beginPath(); ctx.arc(x, y, 30, 0, TAU); ctx.fillStyle = a > 0 ? rgba(BL, .12 + .88 * a) : '#fff'; ctx.fill(); ctx.strokeStyle = a > 0 ? BL : '#c9d0d6'; ctx.lineWidth = 2; ctx.stroke();
      txt(String(i + 1), x, y + 9, 26, a > .5 ? '#fff' : DIM, 'center', 800); txt(n, x, y + 62, 18, a > .5 ? INK : DIM, 'center', 700); });
    [['AI 활용', BL, 290, 0], ['전문가 확인', GR, 370, .25]].forEach(([t, c, yy, d]) => { const u = ez((pB - d) / .7); if (u <= 0) return;
      ctx.strokeStyle = c; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, yy); ctx.lineTo(x0 + dx * 6 * u, yy); ctx.stroke(); ctx.lineCap = 'butt';
      NAME.forEach((n, i) => { if (u * 6 < i) return; const x = x0 + dx * i; ctx.beginPath(); ctx.arc(x, yy, 9, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.strokeStyle = c; ctx.lineWidth = 4; ctx.stroke();
        ctx.strokeStyle = rgba(c, .28); ctx.lineWidth = 1.5; ctx.setLineDash([4, 5]); ctx.beginPath(); ctx.moveTo(x, yy - 12); ctx.lineTo(x, yy === 290 ? 232 : 302); ctx.stroke(); ctx.setLineDash([]); });
      txt(t, x0 - 16, yy - 22, 21, c, 'left', 800); });
  }

  /* ── 1 스크리닝 · 스코핑 — 사업 계획이 AI 판정을 거쳐 두 갈래로 나뉜다 · 정확도 53 → 79% · 과잉 지목 · 누락을 전문가가 본다 ── */
  const C1 = Array.from({ length: 10 }, (_, i) => ({ x: 44 + (i % 2) * 104, y: 66 + Math.floor(i / 2) * 56 }));
  const T1 = [0, 1, 2, 3, 4, 5].map(k => ({ x: 598 + (k % 3) * 104, y: 78 + Math.floor(k / 3) * 56 })).concat([0, 1, 2, 3].map(k => ({ x: 598 + (k % 3) * 104, y: 274 + Math.floor(k / 3) * 56 })));
  const FLAG1 = { 2: '과잉', 3: '누락', 4: '과잉' };   // 확인 대상(가상)
  function s1(pA, pB, pC){
    txt('사업 계획', 44, 46, 18, MUT, 'left', 700);
    box(578, 56, 336, 144, 10, '#fff', LINE, 1.5); txt('평가 대상', 594, 48, 18, MUT, 'left', 700);
    box(578, 252, 336, 144, 10, '#fff', LINE, 1.5); txt('비대상', 594, 244, 18, MUT, 'left', 700);
    box(350, 150, 150, 150, 16, BL); txt('AI', 425, 222, 40, '#fff', 'center', 800); txt('판정', 425, 256, 22, '#fff', 'center', 700);
    arrow(266, 225, 340, 225, rgba(BL, .5), 3); arrow(508, 200, 568, 150, rgba(BL, .5), 3, pA * 3); arrow(508, 250, 568, 300, rgba(BL, .5), 3, pA * 3);
    C1.forEach(c => box(c.x, c.y, 90, 42, 6, null, '#cfd5da', 1.5, [5, 4]));   // 떠난 자리
    C1.forEach((c, i) => { const u = cl((pA * 1.12 - i * .078) / .3), T = T1[[0, 6, 1, 7, 2, 8, 3, 9, 4, 5][i]];   // 카드 i 가 가는 자리(T1 의 0–5 평가 대상 · 6–9 비대상)
      let x, y; if (u < .5) { const q = ez(u * 2); x = lerp(c.x, 380, q); y = lerp(c.y, 205, q); } else { const q = ez(u * 2 - 1); x = lerp(380, T.x, q); y = lerp(205, T.y, q); }
      const hid = u > .38 && u < .62; if (hid) return;
      const fl = FLAG1[i], warn = fl && u >= 1 ? ez(pB * 2.2 - .5) : 0, ok = fl ? ez(pC * 3.4 - Object.keys(FLAG1).indexOf(String(i)) * .9) : 0;
      box(x, y, 90, 42, 6, u >= 1 ? rgba(BL, .1) : '#fff', warn > 0 && ok < 1 ? OR : u >= 1 ? rgba(BL, .55) : '#b8c0c7', warn > 0 && ok < 1 ? 3 : 1.5);
      ctx.fillStyle = u >= 1 ? rgba(BL, .45) : '#c3cad0'; ctx.fillRect(x + 10, y + 12, 50, 5); ctx.fillRect(x + 10, y + 24, 34, 5);
      if (warn > 0 && ok < .5) { ctx.globalAlpha = warn; txt(fl, x + 84, y - 5, 15, OR, 'right', 800); ctx.globalAlpha = 1; }
      if (ok > 0) { ring(x + 45, y + 21, 34 - 8 * ok, ok < 1 ? 1 : 0); check(x + 76, y + 12, 11, ok); } });
    if (pB > 0) { const a = ez(pB * 3), val = lerp(53, 79, ez((pB - .15) / .6)); ctx.globalAlpha = a;
      txt('스크리닝 정확도', 44, 392, 18, MUT, 'left', 700); box(44, 404, 230, 16, 8, '#dde3e8'); box(44, 404, 230 * val / 100, 16, 8, BL);
      txt(Math.round(val) + '%', 284, 421, 30, BL, 'left', 800); ctx.globalAlpha = 1; }
    human('누락 · 과잉 지목 검토', 398, 428, ez(pC * 3));
  }

  /* ── 2 현황 조사 — 조사 영상 · 음향을 자동 판독한다 · 99.3% · 전문가가 현장 표본과 대조한다 ── */
  const R2 = rng(7), TILE = Array.from({ length: 32 }, (_, i) => ({ x: 40 + (i % 8) * 92, y: 44 + Math.floor(i / 8) * 68, k: R2() < .22 ? 2 : R2() < .5 ? 0 : 1, ax: 22 + R2() * 30, ay: 20 + R2() * 8, ar: 8 + R2() * 5 }));
  const WAVE = Array.from({ length: 118 }, (_, i) => .15 + .85 * Math.abs(Math.sin(i * .37) * Math.sin(i * .11 + 1)) * (R2() * .6 + .4)), SEG = [[12, 24], [47, 61], [84, 101]];
  const SAMPLE2 = [3, 12, 22, 29], MISS2 = 19;
  function s2(pA, pB, pC){
    const scan = lerp(30, 786, cl(pA * 1.06));
    TILE.forEach((t, i) => { const done = scan > t.x + 82 && i !== MISS2, col = ['#2f6b4a', '#7a5a2a', null][t.k];
      box(t.x, t.y, 82, 58, 5, '#dfe7df', done ? BL : '#c5cec5', done ? 2.5 : 1);
      ctx.fillStyle = '#c9d6c6'; ctx.fillRect(t.x + 1, t.y + 40, 80, 17);
      if (col) { ctx.save(); rr(t.x, t.y, 82, 58, 5); ctx.clip(); ctx.fillStyle = col; ctx.beginPath(); ctx.ellipse(t.x + t.ax, t.y + t.ay, t.ar * 1.4, t.ar * .9, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.arc(t.x + t.ax + t.ar * 1.4, t.y + t.ay - t.ar * .5, t.ar * .5, 0, TAU); ctx.fill(); ctx.restore(); }
      if (done) { box(t.x + 4, t.y + 38, t.k === 2 ? 56 : 42, 17, 4, BL); txt(['종 A', '종 B', '빈 화면'][t.k], t.x + 9, t.y + 52, 14, '#fff', 'left', 700); }
      else if (i === MISS2 && scan > t.x + 82) { box(t.x, t.y, 82, 58, 5, null, OR, 2.5, [5, 4]); txt('?', t.x + 68, t.y + 20, 18, OR, 'center', 800); } });
    txt('조사 영상', 40, 34, 17, MUT, 'left', 700); txt('조사 음향', 40, 342, 17, MUT, 'left', 700);
    WAVE.forEach((h, i) => { const x = 40 + i * 6.25, on = x < scan && SEG.some(([a, b]) => i >= a && i <= b); ctx.fillStyle = on ? BL : '#b9c2ca'; ctx.fillRect(x, 384 - h * 30, 4, h * 60 > 2 ? h * 60 : 2); });
    SEG.forEach(([a, b], k) => { const x = 40 + a * 6.25; if (scan > 40 + b * 6.25) { ctx.strokeStyle = BL; ctx.lineWidth = 2; ctx.strokeRect(x - 3, 350, (b - a) * 6.25 + 10, 68); txt('울음 ' + (k + 1), x, 436, 15, BL, 'left', 700); } });
    if (pA > 0 && pA < 1) { ctx.strokeStyle = rgba(BL, .8); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(scan, 30); ctx.lineTo(scan, 426); ctx.stroke(); ctx.fillStyle = rgba(BL, .08); ctx.fillRect(scan - 60, 30, 60, 396); }
    if (pB > 0) { const a = ez(pB * 3); ctx.globalAlpha = a; txt('자동 판독', 802, 120, 18, MUT, 'left', 700); txt((99.3 * ez(pB * 1.6)).toFixed(1) + '%', 800, 162, 36, BL, 'left', 800); ctx.globalAlpha = 1; }
    SAMPLE2.forEach((i, k) => { const u = ez(pC * 3.6 - k * .7), t = TILE[i]; if (u <= 0) return; ring(t.x + 41, t.y + 29, 52 - 12 * u, u < 1 ? u : .9); check(t.x + 70, t.y + 12, 11, cl(u * 2 - 1)); });
    if (pC > 0) { ctx.globalAlpha = ez(pC * 3); txt('현장 표본', 802, 262, 19, GR, 'left', 800); txt('대조', 802, 288, 19, GR, 'left', 800); ctx.globalAlpha = 1; }
  }

  /* ── 3 영향 예측 — 예측값 하나에서 다수 대안 · 불확실성 범위로 · 평가서 적용 문헌 미확인 · 예정지 조건 검증 ── */
  const R3 = rng(31), ALT = Array.from({ length: 22 }, () => [(R3() - .5) * 2, (R3() - .5) * 1.4, R3() * 6]);
  const f3 = x => 70 + 210 * Math.exp(-(((x - .32) / .2) ** 2)) + 60 * Math.exp(-(((x - .72) / .16) ** 2));
  const X3 = x => 90 + x * 790, Y3 = v => 400 - v;
  const OBS3 = [.1, .22, .34, .47, .61, .74, .88].map((x, i) => [x, f3(x) + [14, -22, 18, 26, -12, 20, -9][i]]);
  function s3(pA, pB, pC){
    ctx.strokeStyle = MUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(90, 40); ctx.lineTo(90, 400); ctx.lineTo(890, 400); ctx.stroke();
    txt('영향 예측값', 100, 52, 17, MUT, 'left', 700); txt('시간', 890, 428, 17, MUT, 'right', 700);
    const one = cl(pA / .3), many = cl((pA - .32) / .68);
    if (many > 0) { const sp = ez(many); ctx.fillStyle = rgba(BL, .12); ctx.beginPath();
      for (let k = 0; k <= 80; k++) { const x = k / 80; ctx.lineTo(X3(x), Y3(f3(x) * (1 + .34 * sp) + 10 * sp)); } for (let k = 80; k >= 0; k--) { const x = k / 80; ctx.lineTo(X3(x), Y3(f3(x) * (1 - .3 * sp) - 8 * sp)); } ctx.closePath(); ctx.fill();
      ALT.forEach(([a, b, ph], j) => { const u = cl(many * 1.3 - j * .012); if (u <= 0) return; ctx.strokeStyle = rgba(BL, .34); ctx.lineWidth = 1.6; ctx.beginPath();
        for (let k = 0; k <= 80 * u; k++) { const x = k / 80; ctx.lineTo(X3(x), Y3(f3(x + b * .03) * (1 + a * .3 * sp) + 7 * Math.sin(x * 9 + ph) * sp)); } ctx.stroke(); });
      ctx.globalAlpha = ez(many * 2 - .8); txt('다수 대안 · 불확실성 범위', 566, 196, 20, BL, 'left', 800); ctx.globalAlpha = 1; }
    ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); for (let k = 0; k <= 80 * one; k++) { const x = k / 80; ctx.lineTo(X3(x), Y3(f3(x))); } ctx.stroke();
    if (one > .5) { ctx.globalAlpha = ez(one * 2 - 1); ctx.strokeStyle = INK; ctx.lineWidth = 3.5; ctx.beginPath(); ctx.moveTo(214, 366); ctx.lineTo(246, 366); ctx.stroke(); txt('단일 예측', 254, 373, 19, INK, 'left', 800); ctx.globalAlpha = 1; }
    if (pB > 0) { const a = ez(pB * 3); ctx.globalAlpha = a; box(604, 58, 280, 50, 8, 'rgba(255,255,255,.9)', DIM, 2, [7, 5]); txt('평가서 적용 문헌 — 미확인', 744, 90, 19, DIM, 'center', 800); ctx.globalAlpha = 1; }
    OBS3.forEach(([x, v], k) => { const u = ez(pC * 3.4 - k * .32); if (u <= 0) return; ctx.globalAlpha = u; ctx.strokeStyle = GR; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X3(x), Y3(v)); ctx.lineTo(X3(x), Y3(f3(x))); ctx.stroke();
      ctx.beginPath(); ctx.arc(X3(x), Y3(v), 7, 0, TAU); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 3.5; ctx.stroke(); ctx.globalAlpha = 1; });
    human('예정지 관측값으로 검증', 590, 150, ez(pC * 3));
  }

  /* ── 4 주민 의견 수렴 — 접수 의견이 쟁점별로 모인다 · 공개의견 409,241건 분석 연구 · 분류 결과를 표본으로 검토한다 ── */
  const R4 = rng(113), G4 = [[560, 138, BL], [800, 150, '#0B7A75'], [588, 330, '#6b7f14'], [806, 336, '#8a5a00']];
  const D4 = Array.from({ length: 200 }, (_, i) => { const g = i % 4, a = R4() * TAU, r = Math.sqrt(R4()) * 62; return { x0: 44 + R4() * 360, y0: 62 + R4() * 346, x1: G4[g][0] + Math.cos(a) * r, y1: G4[g][1] + Math.sin(a) * r * .8, g, d: R4() * .55 }; });
  const SAMPLE4 = [3, 9, 22, 28, 45, 51, 66, 72];
  function s4(pA, pB, pC){
    txt('접수 의견', 44, 44, 18, MUT, 'left', 700);
    if (pA > .08) arrow(424, 236, 476, 236, rgba(BL, .5), 3, pA * 4);
    D4.forEach((d, i) => { const u = ez((pA * 1.5 - d.d) / .7), x = lerp(d.x0, d.x1, u), y = lerp(d.y0, d.y1, u) - Math.sin(u * Math.PI) * 26;
      ctx.beginPath(); ctx.arc(x, y, 4.6, 0, TAU); ctx.fillStyle = u > .6 ? rgba(G4[d.g][2], .85) : '#9aa4ad'; ctx.fill(); });
    G4.forEach(([x, y, c], g) => { const a = ez(pA * 3.4 - 2.2); if (a <= 0) return; ctx.globalAlpha = a; ctx.strokeStyle = rgba(c, .5); ctx.lineWidth = 1.5; ctx.setLineDash([5, 5]); ctx.beginPath(); ctx.ellipse(x, y, 76, 63, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]);
      txt('쟁점 ' + 'ABCD'[g], x, y - 72, 19, c, 'center', 800); ctx.globalAlpha = 1; });
    if (pB > 0) { const a = ez(pB * 3), n = Math.round(409241 * ez(pB * 1.5)); ctx.globalAlpha = a; txt('분석한 공개의견', 60, 206, 19, MUT, 'left', 700); txt(n.toLocaleString('en-US'), 58, 262, 54, BL, 'left', 800); txt('건', 58 + ctx.measureText(n.toLocaleString('en-US')).width + 6, 262, 26, BL, 'left', 800); ctx.globalAlpha = 1; }
    SAMPLE4.forEach((i, k) => { const d = D4[i], u = ez(pC * 3.8 - k * .36); if (u <= 0) return; ring(d.x1, d.y1, 22 - 9 * u, .95 * u); });
    human('분류 결과 표본 검토', 592, 444, ez(pC * 3));
  }

  /* ── 5 평가서 작성 — 과거 평가서를 검색해 절 초안을 쓴다 · 정확성 3.71/5 · 사실 확인과 최종 책임은 전문가 ── */
  const DOC5 = Array.from({ length: 8 }, (_, i) => ({ x: 44 + (i % 4) * 82, y: 62 + Math.floor(i / 4) * 112 })), HIT5 = [1, 4, 6], PARA5 = [78, 186, 294];
  function s5(pA, pB, pC){
    txt('과거 평가서', 44, 44, 18, MUT, 'left', 700);
    const find = cl(pA / .36), write = cl((pA - .3) / .7);
    DOC5.forEach((d, i) => { const h = HIT5.indexOf(i), on = h >= 0 ? ez(find * 3.2 - h * .8) : 0;
      box(d.x, d.y, 66, 90, 5, on > 0 ? rgba(BL, .08 + .1 * on) : '#fff', on > 0 ? BL : '#b8c0c7', on > 0 ? 3 : 1.5);
      ctx.fillStyle = on > 0 ? rgba(BL, .55) : '#c8ced4'; [14, 28, 42, 56, 70].forEach((yy, k) => ctx.fillRect(d.x + 10, d.y + yy, k === 4 ? 26 : 46, 5)); });
    ctx.beginPath(); ctx.arc(478, 230, 46, 0, TAU); ctx.fillStyle = BL; ctx.fill(); txt('AI', 478, 228, 30, '#fff', 'center', 800); txt('에이전트', 478, 252, 17, '#fff', 'center', 700);
    box(604, 34, 300, 396, 8, '#fff', '#b8c0c7', 1.5); txt('절 초안', 622, 62, 18, MUT, 'left', 700);
    HIT5.forEach((i, h) => { const d = DOC5[i], u = ez(find * 3.2 - h * .8 - .5), w = ez(write * 3.3 - h); if (u > 0) { ctx.strokeStyle = rgba(BL, .55); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(d.x + 66, d.y + 45);
        ctx.bezierCurveTo(d.x + 150, d.y + 45, 380, 230, lerp(d.x + 66, 432, u), lerp(d.y + 45, 230, u)); ctx.stroke(); }
      if (w > 0) { const py = PARA5[h]; ctx.strokeStyle = rgba(BL, .55); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(524, 230); ctx.bezierCurveTo(570, 230, 560, py + 20, 616, py + 20); ctx.stroke();
        box(620, py + 8, 26, 24, 5, BL); txt(String(h + 1), 633, py + 26, 16, '#fff', 'center', 800);
        [0, 1, 2, 3].forEach(k => { const lw = cl(w * 4 - k) * (k === 3 ? 130 : 226); ctx.fillStyle = '#8f9aa5'; ctx.fillRect(656, py + 12 + k * 20, lw, 7); });
        const ok = ez(pC * 3.4 - h * .7); check(884, py + 44, 13, ok); } });
    if (pB > 0) { const a = ez(pB * 3), v = 3.71 * ez(pB * 1.6); ctx.globalAlpha = a; txt('초안의 정확성', 44, 330, 18, MUT, 'left', 700);
      for (let k = 0; k < 5; k++) { box(44 + k * 62, 344, 56, 18, 5, '#dde3e8'); const f = cl(v - k); if (f > 0) box(44 + k * 62, 344, 56 * f, 18, 5, BL); }
      txt(v.toFixed(2), 44, 410, 40, BL, 'left', 800); txt('/ 5', 136, 410, 24, MUT, 'left', 700); ctx.globalAlpha = 1; }
    if (pC > 0) { const a = ez(pC * 2.4 - 1.2); ctx.globalAlpha = a; ctx.strokeStyle = GR; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(712, 414); ctx.lineTo(888, 414); ctx.stroke(); txt('최종 책임 — 전문가', 888, 406, 18, GR, 'right', 800); ctx.globalAlpha = 1; }
    human('사실 확인', 420, 330, ez(pC * 3));
  }

  /* ── 6 검토 · 협의 — 검토의견 지식으로 평가서를 점검한다 · 개방자료 보호종 기록의 1/3 만 수록 · 판단과 협의는 사람 ── */
  const FLAG6 = [3, 7, 11];
  function s6(pA, pB, pC){
    box(44, 34, 300, 400, 8, '#fff', '#b8c0c7', 1.5); txt('평가서', 62, 62, 18, MUT, 'left', 700);
    const scan = lerp(70, 420, cl(pA * 1.05));
    ctx.fillStyle = BL; ctx.beginPath(); ctx.ellipse(500, 82, 62, 16, 0, 0, TAU); ctx.fill(); ctx.fillRect(438, 82, 124, 64); ctx.beginPath(); ctx.ellipse(500, 146, 62, 16, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(500, 82, 62, 16, 0, 0, Math.PI); ctx.stroke(); txt('검토의견', 500, 114, 19, '#fff', 'center', 800); txt('지식', 500, 136, 17, '#fff', 'center', 700);
    for (let k = 0; k < 14; k++) { const y = 84 + k * 24, fl = FLAG6.indexOf(k), hit = fl >= 0 && scan > y + 8, ok = fl >= 0 ? ez(pC * 3.4 - fl * .7) : 0;
      ctx.fillStyle = hit ? (ok >= 1 ? rgba(GR, .6) : OR) : scan > y + 8 ? '#8f9aa5' : '#c8ced4'; ctx.fillRect(64, y, k % 5 === 4 ? 150 : 256, 8);
      if (hit) { ctx.strokeStyle = rgba(OR, .7 * (1 - ok)); ctx.lineWidth = 2; ctx.setLineDash([5, 4]); ctx.beginPath(); ctx.moveTo(326, y + 4); ctx.quadraticCurveTo(420, y + 4, 462, 158); ctx.stroke(); ctx.setLineDash([]);
        if (ok < .5) txt('불일치', 338, y - 4, 15, OR, 'left', 800); ring(40 + 150, y + 4, 40 - 16 * ok, ok > 0 && ok < 1 ? 1 : 0); check(330, y + 4, 11, ok); } }
    if (pA > 0 && pA < 1) { ctx.fillStyle = rgba(BL, .12); ctx.fillRect(46, scan - 26, 296, 26); ctx.fillStyle = BL; ctx.fillRect(46, scan, 296, 3); }
    if (pB > 0) { const a = ez(pB * 3), u = ez(pB * 1.5 - .2); ctx.globalAlpha = a; txt('개방자료의 보호종 기록', 604, 236, 18, MUT, 'left', 700); box(604, 248, 288, 24, 6, '#aab5c0');
      txt('평가서 수록', 604, 310, 18, MUT, 'left', 700); box(604, 322, 288, 24, 6, '#dde3e8'); box(604, 322, 96 * u, 24, 6, BL); txt('1 / 3', 714, 345, 30, BL, 'left', 800); ctx.globalAlpha = 1; }
    human('판단 · 협의 — 사람', 432, 420, ez(pC * 2.4 - 1));
  }

  /* ── 7 사후환경영향조사 — 현장 기록 분류 · 해외 시범 · 전문가 검수 · 환류 ── */
  function s7(pA, pB, pC, pD){
    const route = [
      { y: 128, input: '공사 현장 녹음', output: '소음원 분류' },
      { y: 254, input: '풍력터빈 열화상 영상', output: '충돌 의심 영상 선별' },
    ];
    route.forEach(({y, input, output}, i) => {
      box(58, y, 236, 76, 10, '#fff', LINE, 2);
      txt(input, 176, y + 47, 19, INK, 'center', 800);
      const progress = ez(pA * 2.3 - i * .35);
      arrow(303, y + 38, 358, y + 38, BL, 3, progress);
      ctx.globalAlpha = progress;
      box(369, y, 234, 76, 10, '#fff', BL, 2);
      txt(output, 486, y + 47, 19, BL, 'center', 800);
      ctx.globalAlpha = 1;
      arrow(612, y + 38, 676, 228, GR, 3, ez(pC * 3));
    });
    ctx.globalAlpha = ez(pB * 3);
    txt('해외 현장 시범', 486, 99, 20, BL, 'center', 800);
    ctx.globalAlpha = ez(pC * 3);
    box(688, 183, 200, 90, 10, '#fff', GR, 2);
    txt('분류 표본 검수', 788, 219, 19, GR, 'center', 800);
    txt('현장 조사 대조', 788, 247, 19, GR, 'center', 800);
    ctx.globalAlpha = 1;
    const feedback = ez(pD * 3);
    ctx.globalAlpha = feedback;
    arrow(788, 281, 788, 360, GR, 2.5, 1);
    box(388, 360, 500, 57, 10, '#fff', GR, 2);
    txt('환류  |  검증 자료 축적 → 모델 재학습', 638, 395, 20, GR, 'center', 800);
    arrow(486, 352, 486, 328, GR, 2.5, 1);
    ctx.globalAlpha = 1;
  }

  /* ── 덱 연결 ── */
  const NARR = (window.CONCEPT_NARR && window.CONCEPT_NARR.steps) || {};
  const NS = Array.from({ length: 9 }, (_, s) => { const I = NARR['proc' + s]; return I && I.cues ? I.cues.length : (s === 0 ? 2 : s === 7 ? 4 : 3); });
  const maps = NS.map((n, s) => Array.from({ length: n }, (_, i) => [i, s + i / n]).concat([['end', s + .999]]));
  const rail = [...sec.querySelectorAll('.pc-rail li')], cards = [...sec.querySelectorAll('.pc-card')], ends = [...sec.querySelectorAll('.pc-end [data-e]')];
  const DRAW = [s0, s1, s2, s3, s4, s5, s6, s7];
  let lastKey = '';
  function viz(v){
    const s = Math.max(0, Math.min(8, Math.floor(v))), u = cl(v - s), p = u * NS[s];
    const key = s + ':' + Math.floor(p * 8 + .001);   // DOM 은 바뀔 때만 만진다
    if (key !== lastKey || sec.dataset.pc === 'all') { lastKey = key;
      sec.dataset.pc = s === 8 ? 'end' : 'viz';
      rail.forEach((li, i) => { li.classList.toggle('on', i + 1 === s); li.classList.toggle('done', i + 1 < s || s === 8); });
      cards.forEach(c => { const on = +c.dataset.s === s; c.classList.toggle('on', on); if (on) c.querySelectorAll('[data-r]').forEach(r => r.classList.toggle('pon', v > 0 && p >= +r.dataset.r)); });
      ends.forEach(e => { const k = +e.dataset.e; e.classList.toggle('pon', s === 8 && (k < 4 ? p >= 1 + k / 4 : p >= 2)); }); }
    if (s === 8) return;
    const cw = cv.clientWidth || 940, ch = cv.clientHeight || 470, W = Math.round(cw * 2), H = Math.round(ch * 2);
    if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const k = Math.min(W / VW, H / VH); ctx.setTransform(k, 0, 0, k, (W - VW * k) / 2, (H - VH * k) / 2); ctx.clearRect(-200, -200, VW + 400, VH + 400);
    DRAW[s](cl(p), cl(p - 1), cl(p - 2), cl(p - 3));
  }
  window.conceptStep({ key: 'proc', sec, viz, maps, overview: true, bgm: 'graph/audio/배경음악/02_2편배경음악.mp4',
    after: s => { if (s === 'all') { sec.dataset.pc = 'all'; rail.forEach(li => { li.classList.remove('on'); li.classList.add('done'); }); } } });
  window.__procViz = viz;   // 점검용 — __procViz(3.5) 처럼 단계 + 진행을 직접 그린다
})();
