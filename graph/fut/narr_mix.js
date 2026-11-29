/* 30쪽 자동 재생 배경음악 음량 — 2026-11-15 사용자 지시("30페이지 배경음악 너무 작다 조금 키워라").
   ../../트윈나레이션/narr.js 는 건화 덱 build.py 산출 사본이라 손대지 않고, 이 덱에서만 bgm_gain 을 덮어쓴다(narr.js 뒤 · future.js 앞에 읽는다).
   0.2(약 −31 LUFS, 나레이션보다 13–15 dB 아래) → 0.3(약 +3.5 dB).
   2026-11-29 사용자 지시 — ↑ · ↓ 로 모든 장의 음악 볼륨을 함께 조절한다. 덱 공용 배경음 볼륨(window.deckBgm, 기본 25)에 비례하게 읽는다:
   기본 25 에서 종전과 같은 0.3, 50 이면 0.6. future.js 는 곡을 틀거나 이어 틀 때 이 값을 읽으므로, 울리는 중에 바꾼 볼륨은 다음 단계 · 곡 전환부터 반영된다. */
if (window.FUT_NARR) Object.defineProperty(window.FUT_NARR, 'bgm_gain', { configurable: true, enumerable: true,
  get: () => Math.min(1, 0.3 * (window.deckBgm ? window.deckBgm.get() / 0.25 : 1)) });
