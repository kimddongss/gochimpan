// 시연용 검증 예시 18건. 제안자가 만든 문장이며 실제 제주 안내판에서 옮긴 것이 아니다.
// 현장 조사 뒤 실제 안내판·웹페이지 정답셋으로 바꾼다.
window.TESTSET = [
  { id: "T01", ko: "제주국제공항", foreign: "Cheju International Airport", lang: "en", expect: "error", type: "로마자 표기" },
  { id: "T02", ko: "화장실", foreign: "Restroom", lang: "en", expect: "ok" },
  { id: "T03", ko: "무단횡단 금지", foreign: "Don't cross road please", lang: "en", expect: "error", type: "어색한 표현" },
  { id: "T04", ko: "서귀포 버스터미널", foreign: "西归浦バスターミナル", lang: "ja", expect: "error", type: "문자 체계" },
  { id: "T05", ko: "한라산 국립공원", foreign: "Mt. Halla National Park", lang: "en", expect: "error", type: "용어 불일치" },
  { id: "T06", ko: "출구", foreign: "出口", lang: "zh", expect: "ok" },
  { id: "T07", ko: "미끄럼 주의", foreign: "Be careful slippery", lang: "en", expect: "error", type: "어색한 표현" },
  { id: "T08", ko: "쓰레기를 버리지 마세요", foreign: "请不要乱扔垃圾", lang: "zh", expect: "ok" },
  { id: "T09", ko: "현금 결제만 가능합니다", foreign: "Card payment only", lang: "en", expect: "error", type: "오역" },
  { id: "T10", ko: "수심이 깊으니 입수 금지", foreign: "Deep water. No swimming.", lang: "en", expect: "ok" },
  { id: "T11", ko: "버스 정류장", foreign: "バス停", lang: "ja", expect: "ok" },
  { id: "T12", ko: "금연 구역", foreign: "No Smorking Area", lang: "en", expect: "error", type: "철자·문법" },
  { id: "T13", ko: "성산일출봉 입구", foreign: "城山日出峰入口", lang: "zh", expect: "ok" },
  { id: "T14", ko: "해녀 공연 매일 오후 2시", foreign: "海女表演", lang: "zh", expect: "error", type: "누락" },
  { id: "T15", ko: "우도 도항선 매표소", foreign: "Udo Ferry Ticket Office", lang: "en", expect: "ok" },
  { id: "T16", ko: "낙석 주의", foreign: "落石注意", lang: "ja", expect: "ok" },
  { id: "T17", ko: "서귀포항", foreign: "Sogwipo Port", lang: "en", expect: "error", type: "로마자 표기" },
  { id: "T18", ko: "관광안내소", foreign: "Tourist Information Center", lang: "en", expect: "ok" },
];
