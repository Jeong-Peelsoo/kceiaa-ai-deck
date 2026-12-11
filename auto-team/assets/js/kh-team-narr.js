/* 2쪽 자동화 프로그램 시연 — 기능별 나레이션(여성 · 남성 교대) · 배경음악 · 자동 진행(2026-12-03 사용자 지시 "속도감 있게").
   나레이션 — 자동화나레이션/build.py 산출(narr.js, window.TEAM_NARR). 클립 하나가 시연 한 구간(EcoFlow AI 는 a · b · c 셋)에 맞는다.
   속도 — 시연 시계를 구간마다 '구간 길이 ÷ (클립 길이 + TAIL)' 배로 돌려 화면과 말이 함께 끝나게 한다. kh-team-orbit.js 가 rate() 를 읽는다.
   자동 진행 — 다음 키 한 번(룰렛)이면 여섯 프로그램과 맺는 말까지 이어진다. 다음 키는 바로 다음 프로그램, 이전 키는 되돌아가며 자동 진행을 멈춘다(1단계부터 다시 들어오면 다시 켜진다).
     AUTO 를 false 로 바꾸면 단계마다 다음 키를 기다린다. 맺는 말이 끝나도 스스로 3쪽으로 넘어가지 않는다.
   1단계 여는 말 · 8단계 맺는 말은 로봇이 한다 — 로봇이 선 뒤(SAY 초)에 시작하고 시연 시계를 빨리 돌리지 않는다. lip() 이 말한 시각과 입 모양을 준다(kh-team-orbit.js robot()).
   배경음악 — assets/audio/배경음악09.mp4(−12.5 LUFS). 룰렛에서 처음부터 올리고 2쪽을 떠나거나 명단으로 돌아가면 내린다.
   맺는 말 효과음(2026-12-05) — 홀로그램이 실사로 바뀌는 쉼에 자동화나레이션/sfx-fin.mp3(sfx_fin.py 산출)를 맺는 말 음원과 같은 시각에 맞춰 튼다(띠 출발 FX_LEAD 초 앞).
   뒤쪽 장에서 이전 키로 들어오면 소리 없이 시연만 보인다. 발표자 창 · 전체 보기 · 인쇄에서는 kh-team-orbit.js 가 단계를 0 으로 알려 소리가 없다. */
window.KHTeamNarr = (function () {
  "use strict";
  const AUTO = true, TAIL = .45, FREE = 1.35, GAP = 350;                    // TAIL 클립 뒤 여유(초) · FREE 나레이션 없을 때 배속 · GAP 다음 프로그램까지 틈(ms)
  const BGM = "assets/audio/배경음악09.mp4", GAIN = .2, IN = 1.2, OUT = 1.8;
  const LEAD = 1.1, SAY = { 1: 3.4, 8: 2 }, END = { 3: 10.8, 4: 10.4, 5: 12.9, 6: 10.6, 7: 11.3 };   // 빛기둥이 켜지는 1.1초 · 단계마다 시연 길이(초)
  const C = (window.TEAM_NARR || []).map(c => Object.assign({}, c));
  if (/[?&](presenter|print)\b/.test(location.search)) C.length = 0;
  const D = window.KHTeamDemos, eco = [0, D.EA, D.EA + D.EB, D.EA + D.EB + D.EC];
  C.forEach(c => { if (SAY[c.step]) { c.a = SAY[c.step]; c.b = c.a + c.dur; c.r = 1; return; } const e = c.step === 2; c.a = e && c.part ? LEAD + eco[c.part] : 0; c.b = e ? LEAD + eco[c.part + 1] : (c.step > 1 ? LEAD : 0) + END[c.step]; c.r = (c.b - c.a) / (c.dur + TAIL); });
  const of = s => C.filter(c => c.step === s), at = (s, t) => of(s).filter(c => t >= c.a).pop();
  const FX_SRC = "자동화나레이션/sfx-fin.mp3", FX_LEAD = .40;               // sfx_fin.py 의 LEAD 와 같다
  let on = false, auto = false, step = 0, cur = null, done = true, hold = 0, bgm = null, raf = 0, want = false, fx = null, fxGo = false;
  const load = () => { if (!fx && C.some(c => c.swap)) { fx = new Audio(FX_SRC); fx.preload = "auto"; } C.forEach(c => { if (!c.au) { c.au = new Audio(c.src); c.au.preload = "auto"; c.au.onended = c.au.onerror = () => { if (cur === c) done = true; }; } }); };
  const hush = () => { clearTimeout(hold); hold = 0; if (cur && cur.au) cur.au.pause(); if (fx) fx.pause(); fxGo = false; cur = null; done = true; };
  function say(c) { hush(); cur = c; done = false; c.au.currentTime = 0; const p = c.au.play(); if (p) p.catch(() => { if (cur === c) done = true; }); }
  function fade(to, s, end) { cancelAnimationFrame(raf); const a = bgm.volume, t0 = performance.now(); const f = n => { const k = Math.min(1, (n - t0) / 1000 / s); bgm.volume = Math.min(1, Math.max(0, a + (to - a) * k)); if (k < 1) raf = requestAnimationFrame(f); else if (end) end(); }; raf = requestAnimationFrame(f); }
  function music(go) {
    if (go === want) return; want = go;
    if (go) { if (!bgm) { bgm = new Audio(BGM); bgm.loop = true; } bgm.currentTime = 0; bgm.volume = 0; const p = bgm.play(); if (p) p.catch(() => {}); fade(GAIN, IN); }
    else if (bgm) fade(0, OUT, () => { if (!want) bgm.pause(); });
  }
  addEventListener("beforeprint", () => { hush(); if (bgm) bgm.pause(); want = false; });
  return {
    load,
    enter(s, from) {                                                        // 단계가 바뀔 때
      hush(); step = s;
      if (s === 0 || !C.length) { on = auto = false; music(false); return; }
      if (s === 1 && from === 0) { on = true; auto = AUTO; } else if (s < from) auto = false; else if (from === 0) on = auto = false;
      load(); music(on);
    },
    rate(t) { if (SAY[step]) return 1; const c = on && at(step, t); return c ? c.r : FREE; },        // 지금 구간의 배속
    lip(t) {                                                                // 로봇이 말하는 단계(1 · 8)의 지금 시각(초) · 입 모양. t 를 주면(멈춰 보기) 그 시연 시각으로 센다
      const c = C.find(q => q.step === step), at = !c || !SAY[step] ? -1 : t != null ? t - SAY[step] : on && cur === c && !done ? c.au.currentTime : -1; return at < 0 ? null : { at, v: (c.vis || "")[Math.floor(at * 25)] || "." }; },
    tick(t) {                                                               // 시연 시계 t(초)
      if (!on) return; const c = at(step, t); if (c && c !== cur && !hold) say(c);
      if (fx && !fxGo && cur && cur.swap && !done) { const t0 = cur.swap - cur.gap + .05 - FX_LEAD, k = cur.au.currentTime - t0;   // 맺는 말 효과음 — 음원 시각에 맞춰 한 번
        if (k >= 0) { fxGo = true; if (k < 1) { fx.currentTime = k; const p = fx.play(); if (p) p.catch(() => {}); } } }
      const L = of(step).pop(); if (!auto || hold || !L || cur !== L || !done || t < L.b || step >= 8) return;
      const s = step; hold = setTimeout(() => { hold = 0; if (auto && step === s && window.KHDeck) window.KHDeck.next(); }, GAP);
    },
    get state() { return { on, auto, step, clip: cur && cur.src, done, bgm: bgm ? +bgm.volume.toFixed(2) : 0, playing: !!bgm && !bgm.paused, rates: C.map(c => +c.r.toFixed(2)), fx: fx ? +fx.currentTime.toFixed(2) : -1, fxGo }; }
  };
})();
