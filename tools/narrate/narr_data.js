// scripts/auto_narration_tts.py 산출 — 쪽별 자동 설명의 음성 · 연출 시각표(초). 원고는 plan/auto-narration/narration.md. 손으로 고치지 않는다.
window.AUTO_NARR = {
 "pages": {
  "agenda": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/agenda.mp3",
   "dur": 56.37,
   "cues": [
    {
     "t": 0.86,
     "act": "hl",
     "sel": ".htop em",
     "say": "여섯 개 절"
    },
    {
     "t": 3.3,
     "act": "spot",
     "sel": ".ag:nth-child(1)",
     "say": "첫째"
    },
    {
     "t": 10.06,
     "act": "hl",
     "sel": ".ag:nth-child(1) p b",
     "say": "분야와 방법 유형의 지도"
    },
    {
     "t": 13.82,
     "act": "spot",
     "sel": ".ag:nth-child(2)",
     "say": "둘째"
    },
    {
     "t": 17.6,
     "act": "hl",
     "sel": ".ag:nth-child(2) p b",
     "say": "리뷰 논문 흐름과 핵심 논문"
    },
    {
     "t": 23.4,
     "act": "spot",
     "sel": ".ag:nth-child(3)",
     "say": "셋째"
    },
    {
     "t": 29.32,
     "act": "hl",
     "sel": ".ag:nth-child(3) p b",
     "say": "전국 일 킬로미터"
    },
    {
     "t": 33.6,
     "act": "spot",
     "sel": ".ag:nth-child(4)",
     "say": "넷째"
    },
    {
     "t": 37.7,
     "act": "hl",
     "sel": ".ag:nth-child(4) p b",
     "say": "성능 현황"
    },
    {
     "t": 42.18,
     "act": "spot",
     "sel": ".ag:nth-child(5)",
     "say": "다섯째"
    },
    {
     "t": 47.08,
     "act": "hl",
     "sel": ".ag:nth-child(5) p b",
     "say": "통합 환경 디지털 트윈"
    },
    {
     "t": 50.24,
     "act": "spot",
     "sel": ".ag:nth-child(6)",
     "say": "마지막으로"
    },
    {
     "t": 51.02,
     "act": "hl",
     "sel": ".ag:nth-child(6) p b",
     "say": "평가 기술자의 AI 개발 참여 방안"
    },
    {
     "t": 55.8,
     "act": "unspot",
     "say": "제안합니다"
    }
   ]
  },
  "aim": {
   "spk": "F",
   "voice": "Aoede",
   "src": "tools/narrate/audio/aim.mp3",
   "dur": 69.22,
   "cues": [
    {
     "t": 3.16,
     "act": "laser",
     "sel": ".htop .q1",
     "say": "자동화를 넘어"
    },
    {
     "t": 4.14,
     "act": "circle",
     "sel": ".htop .q2",
     "say": "과학화입니다"
    },
    {
     "t": 6.04,
     "act": "spot",
     "sel": ".aim-m.m1",
     "say": "첫째는"
    },
    {
     "t": 11.02,
     "act": "hl",
     "sel": ".aim-m.m1 .txt",
     "say": "본연의 업무에 집중"
    },
    {
     "t": 14.4,
     "act": "laser",
     "sel": ".aim-m.m1 .sub .w:nth-of-type(1)",
     "say": "이해관계자 소통"
    },
    {
     "t": 16.83,
     "act": "laser",
     "sel": ".aim-m.m1 .sub .w:nth-of-type(3)",
     "say": "매체별 조사"
    },
    {
     "t": 19.44,
     "act": "laser",
     "sel": ".aim-m.m1 .sub .w:nth-of-type(6)",
     "say": "대안 설정"
    },
    {
     "t": 21.83,
     "act": "laser",
     "sel": ".aim-m.m1 .sub .w:nth-of-type(8)",
     "say": "종합 판단"
    },
    {
     "t": 23.55,
     "act": "spot",
     "sel": ".aim-m.key",
     "say": "둘째는"
    },
    {
     "t": 27.88,
     "act": "hl",
     "sel": ".aim-m.key .txt em",
     "say": "더 과학적으로"
    },
    {
     "t": 30.73,
     "act": "spot",
     "sel": ".aim-m.m3",
     "say": "셋째는"
    },
    {
     "t": 37.14,
     "act": "hl",
     "sel": ".aim-m.m3 .txt b",
     "say": "AI 학습 자료와 지식 기반"
    },
    {
     "t": 40.73,
     "act": "spot",
     "sel": ".aim-law",
     "say": "환경영향평가법"
    },
    {
     "t": 43.57,
     "act": "laser",
     "sel": ".aim-r.core q",
     "say": "제이호의"
    },
    {
     "t": 49.84,
     "act": "hl",
     "sel": ".aim-r.core strong",
     "say": "본질적 혁신"
    },
    {
     "t": 52.37,
     "act": "laser",
     "sel": ".aim-r:not(.core):not(.top) q",
     "say": "제삼호의"
    },
    {
     "t": 56.51,
     "act": "hl",
     "sel": ".aim-r:not(.core):not(.top) strong",
     "say": "주민 참여의 고도화"
    },
    {
     "t": 63.53,
     "act": "spot",
     "sel": ".aim-r.top",
     "say": "궁극 목표는"
    },
    {
     "t": 67.81,
     "act": "circle",
     "sel": ".aim-r.top q .mk",
     "say": "지속가능한 발전입니다"
    },
    {
     "t": 68.57,
     "act": "off",
     "say": "발전입니다"
    }
   ]
  },
  "aim-flow": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/aim-flow.mp3",
   "dur": 82.42,
   "cues": [
    {
     "t": 1.92,
     "act": "spotu",
     "sel": ".af-step",
     "say": "절차 여덟 단계"
    },
    {
     "t": 3.74,
     "act": "hl",
     "sel": ".af-lg text",
     "say": "자동화, 과학화, 자산화"
    },
    {
     "t": 7.54,
     "act": "unspot",
     "say": "발표자가 구성했습니다"
    },
    {
     "t": 10.51,
     "act": "laser",
     "sel": ".af-nm@1",
     "say": "스코핑과"
    },
    {
     "t": 12.39,
     "act": "laser",
     "sel": ".af-nm@3",
     "say": "현황조사"
    },
    {
     "t": 14.58,
     "act": "laser",
     "sel": ".af-nm@5",
     "say": "협의"
    },
    {
     "t": 16.82,
     "act": "laser",
     "sel": ".af-nm@7",
     "say": "사업시행"
    },
    {
     "t": 18.54,
     "act": "laser",
     "sel": ".af-nm@8",
     "say": "사후환경영향조사로"
    },
    {
     "t": 20.2,
     "act": "spotu",
     "sel": ".af-au",
     "say": "위의 지시선은"
    },
    {
     "t": 24.2,
     "act": "laser",
     "sel": ".af-au@1",
     "say": "유사 평가서 검색"
    },
    {
     "t": 27.41,
     "act": "laser",
     "sel": ".af-au@8",
     "say": "보고서 작성 자동화까지"
    },
    {
     "t": 32.87,
     "act": "unspot",
     "say": "아래 지시선은"
    },
    {
     "t": 32.87,
     "act": "spot",
     "sel": ".af-step.foc",
     "say": "아래 지시선은"
    },
    {
     "t": 34.39,
     "act": "laser",
     "sel": ".af-step.foc",
     "say": "현황조사와 예측평가"
    },
    {
     "t": 40.41,
     "act": "unspot",
     "say": "표본에서 전수로"
    },
    {
     "t": 40.41,
     "act": "hl",
     "sel": ".af-sc@1",
     "say": "표본에서 전수로"
    },
    {
     "t": 47.89,
     "act": "hl",
     "sel": ".af-sc@2",
     "say": "고해상도 시공간 예측"
    },
    {
     "t": 53.28,
     "act": "circle",
     "sel": ".af-pp@1",
     "say": "현업화 연구가 필요합니다"
    },
    {
     "t": 57.57,
     "act": "hl",
     "sel": ".af-sc@3",
     "say": "모니터링 자료를 축적해"
    },
    {
     "t": 62.53,
     "act": "clear",
     "say": "계단 안의 표지는"
    },
    {
     "t": 62.53,
     "act": "spotu",
     "sel": ".af-hu",
     "say": "계단 안의 표지는"
    },
    {
     "t": 67.59,
     "act": "laser",
     "sel": ".af-hu@1",
     "say": "평가 질문 정의"
    },
    {
     "t": 68.91,
     "act": "laser",
     "sel": ".af-hu@3",
     "say": "현장 자료 구축"
    },
    {
     "t": 70.26,
     "act": "laser",
     "sel": ".af-hu@4",
     "say": "검증 기준 수립"
    },
    {
     "t": 71.54,
     "act": "laser",
     "sel": ".af-hu@5",
     "say": "검토의견 지식화"
    },
    {
     "t": 75.54,
     "act": "unspot",
     "say": "AI 학습 자료와 지식 기반으로"
    },
    {
     "t": 75.54,
     "act": "circle",
     "sel": ".af-ai",
     "say": "AI 학습 자료와 지식 기반으로"
    },
    {
     "t": 77.73,
     "act": "laser",
     "sel": ".af-ll@1",
     "say": "다음 사업 평가의 근거로"
    },
    {
     "t": 81.29,
     "act": "off",
     "say": "이것이 자산화입니다"
    }
   ]
  },
  "pro-shift": {
   "spk": "F",
   "voice": "Aoede",
   "src": "tools/narrate/audio/pro-shift.mp3",
   "dur": 92.06,
   "cues": [
    {
     "t": 4.85,
     "act": "hl",
     "sel": ".htop em",
     "say": "대화하는 AI 에서"
    },
    {
     "t": 10.05,
     "act": "spot",
     "sel": ".ps-st:nth-child(1)",
     "say": "이천이십이년에서"
    },
    {
     "t": 21.05,
     "act": "spot",
     "sel": ".ps-st:nth-child(2)",
     "say": "이어서"
    },
    {
     "t": 26.95,
     "act": "spot",
     "sel": ".ps-st:nth-child(3)",
     "say": "계획을 세우고"
    },
    {
     "t": 33.71,
     "act": "spot",
     "sel": ".ps-st:nth-child(4)",
     "say": "범용 플랫폼의"
    },
    {
     "t": 38.23,
     "act": "unspot",
     "say": "최근에는"
    },
    {
     "t": 38.23,
     "act": "spot",
     "sel": ".ps-st.now",
     "say": "최근에는"
    },
    {
     "t": 42.43,
     "act": "hl",
     "sel": ".ps-st.now p",
     "say": "업무 도구를 직접 구축"
    },
    {
     "t": 45.91,
     "act": "unspot",
     "say": "AI 서비스의 소비자에서"
    },
    {
     "t": 47.59,
     "act": "circle",
     "sel": ".ps-key b",
     "say": "업무 시스템의 설계자로"
    },
    {
     "t": 51.61,
     "act": "spot",
     "sel": ".ps-use > div:nth-child(1)",
     "say": "제트브레인즈의"
    },
    {
     "t": 55.87,
     "act": "laser",
     "sel": ".ps-big > div:nth-child(1) b",
     "say": "구십 퍼센트가"
    },
    {
     "t": 58.45,
     "act": "laser",
     "sel": ".ps-big > div:nth-child(2) b",
     "say": "육십팔 퍼센트가"
    },
    {
     "t": 63.61,
     "act": "unspot",
     "say": "지식근로자의"
    },
    {
     "t": 63.61,
     "act": "spot",
     "sel": ".ps-use > div:nth-child(2)",
     "say": "지식근로자의"
    },
    {
     "t": 68.57,
     "act": "hl",
     "sel": ".ps-lv .l1 em",
     "say": "전문가는"
    },
    {
     "t": 74.29,
     "act": "hl",
     "sel": ".ps-lv .l2 em",
     "say": "실천가는"
    },
    {
     "t": 78.51,
     "act": "laser",
     "sel": ".ps-lv .l3 em",
     "say": "육십구 퍼센트는"
    },
    {
     "t": 81.67,
     "act": "laser",
     "sel": ".ps-lv .l4 em",
     "say": "이십팔 퍼센트는"
    },
    {
     "t": 85.05,
     "act": "unspot",
     "say": "이 수치는"
    },
    {
     "t": 85.35,
     "act": "hl",
     "sel": ".pro-n",
     "say": "동료심사를 거치지 않은"
    },
    {
     "t": 90.99,
     "act": "off",
     "say": "뜻하지는 않습니다"
    }
   ]
  }
 }
};
