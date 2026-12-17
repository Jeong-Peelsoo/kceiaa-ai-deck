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
   "spk": "M",
   "voice": "onyx",
   "src": "tools/narrate/audio/aim.mp3",
   "dur": 72.38,
   "cues": [
    {
     "t": 4.28,
     "act": "spotu",
     "sel": ".am-c",
     "say": "자동화, 과학화, 자산화"
    },
    {
     "t": 8.06,
     "act": "spot",
     "sel": ".am-c.auto",
     "say": "첫째, 자동화는"
    },
    {
     "t": 22.31,
     "act": "spot",
     "sel": ".am-c.sci",
     "say": "둘째, 과학화는"
    },
    {
     "t": 35.82,
     "act": "spot",
     "sel": ".am-c.ast",
     "say": "셋째, 자산화는"
    },
    {
     "t": 47.88,
     "act": "spot",
     "sel": ".aim-r.core",
     "say": "환경영향평가법 제4조 제2호는"
    },
    {
     "t": 63.93,
     "act": "spot",
     "sel": ".aim-r.top",
     "say": "궁극의 지향점은"
    },
    {
     "t": 70.71,
     "act": "laser",
     "sel": ".aim-r.top q b",
     "say": "지속가능한 발전입니다"
    },
    {
     "t": 71.63,
     "act": "off",
     "say": "발전입니다"
    }
   ]
  },
  "aim-role": {
   "spk": "M",
   "voice": "onyx",
   "src": "tools/narrate/audio/aim-role.mp3",
   "dur": 102.15,
   "cues": [
    {
     "t": 0.0,
     "act": "unspot",
     "say": "인공지능과 함께"
    },
    {
     "t": 6.07,
     "act": "spot",
     "sel": ".htop",
     "say": "일하는 방식의 혁신에서"
    },
    {
     "t": 7.79,
     "act": "laser",
     "sel": ".htop .p2",
     "say": "자연을 이해하는"
    },
    {
     "t": 15.64,
     "act": "spotu",
     "sel": ".g-auto",
     "say": "자동화는"
    },
    {
     "t": 19.98,
     "act": "laser",
     "sel": ".ar-r@1",
     "say": "설계하고"
    },
    {
     "t": 24.5,
     "act": "laser",
     "sel": ".ar-r@2",
     "say": "업무 시스템의"
    },
    {
     "t": 27.34,
     "act": "spotu",
     "sel": ".g-sci",
     "say": "과학화는"
    },
    {
     "t": 32.2,
     "act": "laser",
     "sel": ".ar-r@3",
     "say": "새로운 방법론"
    },
    {
     "t": 36.02,
     "act": "laser",
     "sel": ".ar-r@4",
     "say": "과학적 근거"
    },
    {
     "t": 40.02,
     "act": "laser",
     "sel": ".ar-r@5",
     "say": "환경현상의 이해"
    },
    {
     "t": 44.68,
     "act": "spot",
     "sel": ".ar-c.g-auto",
     "say": "자동화가"
    },
    {
     "t": 48.46,
     "act": "spot",
     "sel": ".ar-c.g-sci",
     "say": "과학화는"
    },
    {
     "t": 54.2,
     "act": "spotu",
     "sel": ".ar-r.g-sci",
     "say": "인공지능 시대에"
    },
    {
     "t": 62.38,
     "act": "laser",
     "sel": ".ar-r@4",
     "say": "타당성을 판단하는"
    },
    {
     "t": 65.7,
     "act": "spotu",
     "sel": ".g-ast",
     "say": "자산화는"
    },
    {
     "t": 70.98,
     "act": "laser",
     "sel": ".ar-r@6",
     "say": "지식의 구조화"
    },
    {
     "t": 80.7,
     "act": "spot",
     "sel": ".ar-r.g-ast",
     "say": "우리가 축적한"
    },
    {
     "t": 91.38,
     "act": "off",
     "say": "기술의 변화"
    },
    {
     "t": 91.38,
     "act": "spotu",
     "sel": ".ar-r",
     "say": "기술의 변화"
    },
    {
     "t": 96.54,
     "act": "spot",
     "sel": ".ar-e",
     "say": "지켜야 할 것은"
    },
    {
     "t": 100.8,
     "act": "unspot",
     "say": "사회적 책임입니다"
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
  },
  "tool-stance": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/tool-stance.mp3",
   "dur": 53.19,
   "cues": [
    {
     "t": 0.0,
     "act": "hl",
     "sel": ".htop em",
     "say": "AI 도구 변화에"
    },
    {
     "t": 3.24,
     "act": "spot",
     "sel": ".ka-l svg",
     "say": "프롬프트 엔지니어링에서"
    },
    {
     "t": 15.62,
     "act": "circle",
     "sel": ".ka-ct@1",
     "say": "끝없는 추격"
    },
    {
     "t": 18.02,
     "act": "spot",
     "sel": ".ka-x",
     "say": "유행 추종도"
    },
    {
     "t": 21.86,
     "act": "unspot",
     "say": "활용 원칙은"
    },
    {
     "t": 24.68,
     "act": "spot",
     "sel": ".ka-row@1",
     "say": "첫째"
    },
    {
     "t": 28.62,
     "act": "spot",
     "sel": ".ka-row@2",
     "say": "둘째"
    },
    {
     "t": 35.38,
     "act": "spot",
     "sel": ".ka-row@3",
     "say": "셋째"
    },
    {
     "t": 42.68,
     "act": "unspot",
     "say": "도구의 경로는"
    },
    {
     "t": 42.68,
     "act": "spotu",
     "sel": ".ka-key",
     "say": "도구의 경로는"
    },
    {
     "t": 47.1,
     "act": "hl",
     "sel": ".ka-key small b",
     "say": "보전과 개발이"
    },
    {
     "t": 52.06,
     "act": "off",
     "say": "본연의 목적입니다"
    }
   ]
  },
  "phys-emu": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/phys-emu.mp3",
   "dur": 49.01,
   "cues": [
    {
     "t": 0.0,
     "act": "hl",
     "sel": ".htop em",
     "say": "물리모델과 AI 에뮬레이터를"
    },
    {
     "t": 4.7,
     "act": "spot",
     "sel": ".pe-step.p1",
     "say": "물리모델은"
    },
    {
     "t": 17.13,
     "act": "spot",
     "sel": ".pe-step.p2",
     "say": "AI 에뮬레이터는"
    },
    {
     "t": 26.08,
     "act": "spot",
     "sel": ".pe-step.p3",
     "say": "수십 배에서 수만 배"
    },
    {
     "t": 26.08,
     "act": "hl",
     "sel": ".pe-step.p3 .big",
     "say": "수십 배에서 수만 배"
    },
    {
     "t": 29.24,
     "act": "spot",
     "sel": ".pe-two > div:nth-child(1)",
     "say": "그래서"
    },
    {
     "t": 34.91,
     "act": "spot",
     "sel": ".pe-two .warn",
     "say": "다만"
    },
    {
     "t": 41.9,
     "act": "unspot",
     "say": "핵심은"
    },
    {
     "t": 45.18,
     "act": "hl",
     "sel": ".wb-key",
     "say": "물리모델 결과를 학습한"
    },
    {
     "t": 48.41,
     "act": "off",
     "say": "점입니다"
    }
   ]
  },
  "hw-compute": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/hw-compute.mp3",
   "dur": 43.42,
   "cues": [
    {
     "t": 0.0,
     "act": "hl",
     "sel": ".htop em",
     "say": "같은 일억 원급이라도"
    },
    {
     "t": 5.56,
     "act": "spot",
     "sel": ".hw-p@1",
     "say": "CPU 는 코어가"
    },
    {
     "t": 10.74,
     "act": "hl",
     "sel": ".hw-p:first-child .hw-who > div:nth-child(1) b",
     "say": "숙련 전문가"
    },
    {
     "t": 19.69,
     "act": "spot",
     "sel": ".hw-p.g",
     "say": "GPU 는 쿠다 코어가"
    },
    {
     "t": 26.61,
     "act": "hl",
     "sel": ".hw-p.g .hw-who > div:nth-child(1) b",
     "say": "초등학생"
    },
    {
     "t": 31.13,
     "act": "hl",
     "sel": ".hw-p.g .hw-who > div:nth-child(2) b",
     "say": "텐서코어도"
    },
    {
     "t": 37.26,
     "act": "unspot",
     "say": "GPU 가 빠른 이유는"
    },
    {
     "t": 37.26,
     "act": "spotu",
     "sel": ".hw-foot",
     "say": "GPU 가 빠른 이유는"
    },
    {
     "t": 42.55,
     "act": "off",
     "say": "규모에 있습니다"
    }
   ]
  },
  "wx-summary": {
   "spk": "F",
   "voice": "Aoede",
   "src": "tools/narrate/audio/wx-summary.mp3",
   "dur": 47.26,
   "cues": [
    {
     "t": 0.0,
     "act": "hl",
     "sel": ".htop em",
     "say": "기후와 기상 분야"
    },
    {
     "t": 3.84,
     "act": "spot",
     "sel": ".wx2-top",
     "say": "화웨이의 판구 웨더"
    },
    {
     "t": 10.8,
     "act": "spot",
     "sel": ".wx2-c",
     "say": "이어서 유럽"
    },
    {
     "t": 16.96,
     "act": "unspot",
     "say": "이처럼"
    },
    {
     "t": 18.78,
     "act": "hl",
     "sel": ".htop .sub",
     "say": "먼저 개발해 서비스하고"
    },
    {
     "t": 33.1,
     "act": "spot",
     "sel": ".wx2-c .ko",
     "say": "다만 환경과학과"
    },
    {
     "t": 41.0,
     "act": "unspot",
     "say": "구글 딥마인드가"
    },
    {
     "t": 41.0,
     "act": "circle",
     "sel": ".wx2-top > div:nth-child(2) .lg img",
     "say": "구글 딥마인드가"
    },
    {
     "t": 46.46,
     "act": "off",
     "say": "있을 것입니다"
    }
   ]
  },
  "llm-types": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/llm-types.mp3",
   "dur": 26.8,
   "cues": [
    {
     "t": 8.41,
     "act": "hl",
     "sel": ".htop em",
     "say": "여섯 유형"
    },
    {
     "t": 10.46,
     "act": "spot",
     "sel": ".fr-six",
     "say": "과거 평가서와"
    },
    {
     "t": 20.19,
     "act": "unspot",
     "say": "현업 도입은"
    },
    {
     "t": 20.19,
     "act": "hl",
     "sel": ".tk",
     "say": "현업 도입은"
    },
    {
     "t": 25.53,
     "act": "off",
     "say": "사용자에게 있습니다"
    }
   ]
  },
  "llm-perf": {
   "spk": "F",
   "voice": "Aoede",
   "src": "tools/narrate/audio/llm-perf.mp3",
   "dur": 24.8,
   "cues": [
    {
     "t": 0.0,
     "act": "spot",
     "sel": ".fr-four",
     "say": "실제 평가 문서로"
    },
    {
     "t": 4.42,
     "act": "spot",
     "sel": ".cmp3",
     "say": "평가서를 통째로"
    },
    {
     "t": 16.98,
     "act": "unspot",
     "say": "가장 좋은 에이전트도"
    },
    {
     "t": 16.98,
     "act": "hl",
     "sel": ".tk",
     "say": "가장 좋은 에이전트도"
    },
    {
     "t": 23.64,
     "act": "off",
     "say": "반드시 필요합니다"
    }
   ]
  },
  "trend-agent-env": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/trend-agent-env.mp3",
   "dur": 27.45,
   "cues": [
    {
     "t": 0.0,
     "act": "hl",
     "sel": ".htop em",
     "say": "해외 환경 기관은"
    },
    {
     "t": 7.15,
     "act": "spot",
     "sel": ".tenv",
     "say": "미국은 네파"
    },
    {
     "t": 19.87,
     "act": "unspot",
     "say": "어디서나 판단은"
    },
    {
     "t": 22.79,
     "act": "hl",
     "sel": ".wb-key",
     "say": "국내 환경영향평가용"
    },
    {
     "t": 26.43,
     "act": "off",
     "say": "찾지 못했습니다"
    }
   ]
  },
  "institutions": {
   "spk": "F",
   "voice": "Aoede",
   "src": "tools/narrate/audio/institutions.mp3",
   "dur": 26.5,
   "cues": [
    {
     "t": 0.0,
     "act": "spot",
     "sel": ".fr-time",
     "say": "이천이십사년부터"
    },
    {
     "t": 14.94,
     "act": "hl",
     "sel": ".htop .sub",
     "say": "공통 조건은"
    },
    {
     "t": 20.08,
     "act": "spot",
     "sel": ".fr-kr",
     "say": "국내는"
    },
    {
     "t": 25.78,
     "act": "off",
     "say": "예상됩니다"
    }
   ]
  },
  "trend-agent-rule": {
   "spk": "M",
   "voice": "Charon",
   "src": "tools/narrate/audio/trend-agent-rule.mp3",
   "dur": 25.57,
   "cues": [
    {
     "t": 1.76,
     "act": "hl",
     "sel": ".htop em",
     "say": "공통 원칙은"
    },
    {
     "t": 8.8,
     "act": "spot",
     "sel": ".fr-time",
     "say": "한국 인공지능기본법"
    },
    {
     "t": 19.18,
     "act": "unspot",
     "say": "그래서 환경영향평가"
    },
    {
     "t": 19.18,
     "act": "spot",
     "sel": ".fr-kr",
     "say": "그래서 환경영향평가"
    },
    {
     "t": 24.34,
     "act": "off",
     "say": "사용 사실 공개입니다"
    }
   ]
  }
 }
};
