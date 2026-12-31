const categories=["전체","캠핑장","놀이터","카페","식당","산책","숙소"];

const jeju="https://www.visitjeju.net/kr/detail/view?contentsid=CNTS_";
const eat="https://visitjeju.net/kareumstay/ko/hosts/";
function place(id,type,name,district,street,lat,lng,pet,conditions,source) {
  const province="제주특별자치도";
  return {id,type,name,province,district,address:[province,district,street].join(" "),lat,lng,pet,conditions,source,};
}
const additions=[
  place("park1","놀이터","개덩이네","서귀포시","안덕면 평화로 486 C동",33.2791907,126.3177445,"체급별 운동장 분리",[["운동장","소형견 / 중대형견"],["시설","잔디 운동장 · 카페"],["입장료","문의 필요"]],jeju+"300000000015274"),
  place("park2","놀이터","도그렉스","제주시","조천읍 함조길 8 나동",33.5361446,126.6497198,"운동장 · 수영장 운영",[["수영장","예약 필수"],["수영 시간","체급별 시간 분리"],["운동장 요금","문의 필요"]],jeju+"300000000014967"),
  place("cafe1","카페","러블리독스","제주시","연북로 668",33.4924788,126.5487385,"실내 동반 가능",[["실내 수칙","수컷 매너벨트 필수"],["야외 공간","운동장 이용 가능"],["크기 제한","문의 필요"]],jeju+"200000000014285"),
  place("cafe2","카페","놀멍쉬멍고르멍","서귀포시","현청로 51",33.2656788,126.5560001,"소형견 전용",[["시설","실내 카페 · 잔디 운동장"],["견종 제한","방문 전 확인"],["입장료","문의 필요"]],jeju+"200000000014276"),
  place("cafe3","카페","청춘부부","서귀포시","대정읍 추사로38번길 181",33.2658939,126.2791647,"반려견 동반 가능",[["실내·야외 좌석","문의 필요"],["이동장","문의 필요"],["예약","불가"]],jeju+"200000000013047"),
  place("food1","식당","샤퀴테리 도감 구좌세화점","제주시","구좌읍 세화7길 23-14 나동 1층",33.52457324,126.861597,"케이지 지참 필수",[["메뉴","제주 흑돼지 샤퀴테리"],["동반 좌석","문의 필요"],["예약","문의 필요"]],"https://m.visitjeju.net/kareumstay/ko/hosts/svh-hsv-existing-food-6"),
  place("food2","식당","릇","제주시","한경면 녹차분재로 526",33.330528,126.21068,"케이지 동반 가능",[["메뉴","덮밥"],["동반 좌석","문의 필요"],["예약","문의 필요"]],eat+"svh-hsv-existing-food-31"),
  place("food3","식당","미스터크랩 앤 미스커피","서귀포시","남원읍 남태해안로 533",33.290145,126.741629,"반려동물 동반 가능",[["메뉴","해산물 · 브런치"],["동반 좌석","문의 필요"],["이동장","문의 필요"]],eat+"xls1112-39149776eb9d")
];


for (const place of publicPlaces) {
  if (place.date) {
    place.pet = "운영 여부 확인 필요";
    place.source = "https://www.data.go.kr/data/15111389/fileData.do";
    place.credit = "한국문화정보원 · " + place.date + " 자료 · 방문 전 운영 여부와 이용 수칙을 확인하세요.";
    place.conditions = [["등록 당시 허용 크기", place.size], ["등록 당시 이용 수칙", place.restriction]];
  } else {
    place.pet = "반려동물 동반 가능";
    place.source = "https://www.foodsafetykorea.go.kr/portal/petKorea.do";
    place.credit = "식품안전나라 · 2026.12.14 조회 · 카페와 식당은 업종과 상호로 분류했습니다.";
    if (place.lat) place.credit += " 위치는 소상공인시장진흥공단의 2026.09 도로명주소 기준입니다.";
    place.conditions = [["등록 업종", place.industry], ["허용 크기·마릿수", "매장 문의"], ["동반 좌석·이동장", "매장 문의"]];
  }
}

// 한국관광공사 반려동물 동반여행 자료. tools/build-tour-places.mjs로 만든다.
const tourSource = "https://www.data.go.kr/data/15135102/openapi.do";
const tourCredit = "한국관광공사 반려동물 동반여행 · 2026.12.31 자료 · 방문 전 이용 수칙을 확인하세요.";
const tourExtra = u => [...(u.menu ? [["대표 메뉴",u.menu]] : []),["마릿수·추가 요금","방문 전 문의"]];
for (const place of [...publicPlaces,...additions]) {
  const update = tourUpdates[place.id];
  if (!update) continue;
  const {pet,petInfo,menu,...rest} = update;
  Object.assign(place,rest,{petInfo});
  if (place.date) {
    // 2022년 자료의 '운영 여부 확인 필요'를 최신 공식 자료로 바꾼다.
    place.pet = pet;
    if (petInfo.length) {
      place.conditions = tourExtra(update);
      delete place.date;
    }
    place.tour = 1;
    place.source = tourSource;
    place.credit = tourCredit;
  } else {
    if (menu) place.conditions = [...place.conditions,["대표 메뉴",menu]];
    if (place.credit) place.credit += " 추가 안내는 한국관광공사 반려동물 동반여행 2026.12.31 자료입니다.";
  }
}
publicPlaces.push(...tourPlaces.map(p=>({...p,tour:1,source:tourSource,credit:tourCredit,conditions:tourExtra(p)})));
