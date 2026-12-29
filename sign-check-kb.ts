// Knowledge base the checker may cite. Each rule says where it comes from.
// Demo scope: English, Chinese (simplified, mainland readers), Japanese.
export type Rule = { id: string; lang: string[]; text: string; src: string };
export const RULES: Rule[] = [
  { id: "R-ROMA", lang: ["en"], text: "한국어 명칭을 소리대로 옮길 때는 「국어의 로마자 표기법」을 따른다. 매큔-라이샤워식(Cheju, Sogwipo 등) 같은 옛 표기는 쓰지 않는다.", src: "공공용어의 외국어 번역 및 표기 지침(문체부 훈령) 제4조 ① 1" },
  { id: "R-CAPS", lang: ["en"], text: "표제어로 쓰는 용어는 각 단어 첫 글자를 대문자로 쓴다. 관사·전치사는 첫 단어가 아니면 소문자로 쓴다.", src: "같은 지침 제4조 ① 2" },
  { id: "R-ABBR", lang: ["en"], text: "약어는 쓰지 않는 것이 원칙이다. 도로 표지판·지도처럼 공간이 좁을 때만 지정된 약어(예: Mtn., Riv.)를 쓸 수 있다.", src: "같은 지침 제4조 ① 3, 제5조 ① 2" },
  { id: "R-MEAN", lang: ["en", "zh", "ja"], text: "분야별 지침에 없는 용어는 그 언어권 사람이 실제로 쓰는 표현으로 뜻을 옮긴다. 국내에서 널리 쓰는 번역어는 관용으로 인정할 수 있다.", src: "같은 지침 제4조 ① 4" },
  { id: "R-NAT", lang: ["en"], text: "산·섬·폭포 같은 자연 지명은 이름 전체를 로마자로 적고 뒤에 속성을 영어로 덧붙인다. 예: 남산 Namsan Mountain, 한라산 Hallasan Mountain(Mt. Halla 아님).", src: "같은 지침 제5조, 문체부 '도로·관광 안내용어 번역 통일안'(2015)" },
  { id: "R-ART", lang: ["en", "zh", "ja"], text: "시장·공항·해수욕장 같은 인공 지명은 고유 부분만 로마자(중국어는 한자)로 적고 속성은 뜻으로 옮긴다. 예: 국제시장 Gukje Market / 国际市场 / ククチェ(国際)市場.", src: "같은 지침 분야별 지침, 문체부 보도자료(2020-07-15)" },
  { id: "R-JA-KANJI", lang: ["ja"], text: "일본어 안내문에는 일본에서 쓰는 한자 자형을 쓴다. 중국 간체자(예: 济, 归, 汉)가 섞이면 오류다. 예: 済州, 西帰浦.", src: "같은 지침 제4조(일본어: 일본에서 통용되는 형태로 표기)" },
  { id: "R-ZH-SCRIPT", lang: ["zh"], text: "중국 본토 관광객 대상 안내문은 간체자로 쓴다. 한 안내문 안에서 간체와 번체를 섞지 않는다. 대만·홍콩 대상이면 번체를 따로 둔다.", src: "같은 지침 제4조(중국어 표기 원칙), 서울시 외국어표기사전 안내" },
  { id: "R-SAFETY", lang: ["en", "zh", "ja"], text: "금지·주의·위험·비상 안내는 짧은 명령형 관용 표현으로 쓰고, 뜻이 약해지거나 반대로 읽히면 가장 먼저 고친다. 예: 무단횡단 금지 No Jaywalking / 禁止乱穿马路 / 横断禁止.", src: "고침판 점검 우선순위 원칙(제안자 설정)" },
  { id: "R-MISS", lang: ["en", "zh", "ja"], text: "한국어 문장에 대응하는 외국어가 빠졌거나, 연락처·요금·시간 같은 핵심 정보가 외국어에만 없으면 누락이다.", src: "제주도·제주관광공사 외국어 안내 점검 오류유형(누락) 취지, 제안자 정리" },
  { id: "R-SPELL", lang: ["en", "zh", "ja"], text: "철자·문법·띄어쓰기 오류, 다른 글자로 바뀐 오자는 오류다.", src: "일반 표기 원칙" },
  { id: "R-GLOSS", lang: ["en", "zh", "ja"], text: "제주 주요 지명과 시설은 아래 고침판 용어집 표기와 같아야 한다.", src: "고침판 시연용 용어집(운영 시 관광공사 용례집·도 매뉴얼로 교체)" },
];
// Demo glossary. ko -> accepted forms. Kept small on purpose.
export const GLOSS: { ko: string; en: string[]; zh: string[]; ja: string[]; badEn?: string[] }[] = [
  { ko: "제주", en: ["Jeju"], zh: ["济州"], ja: ["済州", "チェジュ"], badEn: ["Cheju", "Chejudo"] },
  { ko: "서귀포", en: ["Seogwipo"], zh: ["西归浦"], ja: ["西帰浦", "ソギポ"], badEn: ["Sogwipo", "Seoguipo", "Seogwippo"] },
  { ko: "한라산", en: ["Hallasan Mountain", "Hallasan"], zh: ["汉拿山"], ja: ["漢拏山", "ハルラサン"], badEn: ["Mt. Halla", "Mt.Halla", "Halla Mountain", "Mount Halla", "Hanlasan"] },
  { ko: "성산일출봉", en: ["Seongsan Ilchulbong"], zh: ["城山日出峰"], ja: ["城山日出峰"], badEn: ["Sungsan Ilchulbong"] },
  { ko: "오름", en: ["Oreum"], zh: [], ja: [], badEn: ["Orum", "Oruem"] },
  { ko: "올레", en: ["Olle"], zh: ["偶来"], ja: ["オルレ"], badEn: [] },
];
export const SIMPLIFIED_ONLY = /[济归汉门们东车马长鸟岛桥饭馆钟铁银钱关问图书场]/;
export const TRADITIONAL_ONLY = /[濟歸漢門們東車馬長鳥島橋飯館鐘鐵銀錢關問圖書場]/;

// Jeju rules a visitor may not know. Pilot scope: five rules. Amounts are left out until checked with each office.
export type JejuRule = { id: string; ko: string; text: string; why: string; instead: string; src: string };
export const JEJU_RULES: JejuRule[] = [
  { id: "J-WALK", ko: "무단횡단 금지", text: "횡단보도나 신호를 지키지 않고 길을 건너면 도로교통법상 범칙금 대상이다.", why: "제주 도심 도로는 렌터카와 버스가 많고, 2025년 1~5월 외국인 무단횡단 적발이 크게 늘었다.", instead: "가까운 횡단보도에서 초록 신호에 건넌다.", src: "도로교통법, 제주경찰청 다국어 계도장(한·영·중)" },
  { id: "J-LITTER", ko: "쓰레기 무단투기 금지", text: "정해진 곳이 아닌 길·해안·정류장에 쓰레기를 버리면 과태료 대상이다.", why: "제주는 길거리 쓰레기통이 적고, 주민은 정해진 배출 장소와 요일에 맞춰 분리해 버린다.", instead: "쓰레기는 가지고 다니다가 숙소나 편의점에 분리해 버린다.", src: "폐기물관리법, 제주자치경찰단 외국인 기초질서 캠페인" },
  { id: "J-SMOKE", ko: "금연구역 흡연 금지", text: "버스정류장 등 금연구역 표시가 있는 곳에서 담배를 피우면 과태료 대상이다.", why: "정류장은 어린이·노인 등 많은 사람이 기다리는 공공장소다.", instead: "흡연 가능 표시가 있는 곳을 이용한다.", src: "국민건강증진법, 제주경찰청 다국어 계도장" },
  { id: "J-SWIM", ko: "입수 금지·통제", text: "해수욕장 운영 시간·구역 밖이나 입수 금지 표시가 있는 곳에서는 물에 들어가지 않는다. 안전요원의 지시를 따른다.", why: "제주 바다는 이안류·급한 수심 변화가 있고, 통제 구역은 구조가 어렵다.", instead: "운영 시간에 지정된 구역에서 수영한다.", src: "해수욕장의 이용 및 관리에 관한 법률, 각 해수욕장 안내" },
  { id: "J-SEAFOOD", ko: "해산물 채취 제한", text: "마을 어장은 어촌계가 관리하는 구역이고, 금어기에는 소라 등을 잡으면 처벌받는다.", why: "해녀와 어촌계의 생계가 걸린 자원이며, 2026년 여름 금어기 소라 채취 적발이 이어졌다.", instead: "해산물은 시장이나 식당에서 산다.", src: "수산자원관리법, 제주해양경찰서 적발 보도(2026-07)" },
];
