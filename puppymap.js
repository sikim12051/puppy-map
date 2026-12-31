"use strict";
// 네이버 강아지도 공개 목록. 장소 수는 2023년 3월 집계 자료 기준이다.
const puppyHome = "https://mkt.naver.com/puppymap";
const puppyLists = [
  {name:"전국 캠핑장",count:379,topic:"캠핑장",photo:"camp",code:"GD5inQUc"},
  {name:"경기동북 카페",count:640,topic:"카페",photo:"cafe",code:"FaSuXrIR"},
  {name:"경기동북 식당",count:590,topic:"식당",photo:"food",code:"F4ts1wpo"},
  {name:"수도권 숙소",count:439,topic:"숙소",photo:"dog",code:"Go51zFfe"},
  {name:"전국 물놀이 숙소",count:441,topic:"숙소",photo:"fire",code:"xR01QI5f"}
];
let puppyTopic = "전체";

function renderPuppyMap() {
  const banner = element("div","","banner");
  banner.innerHTML = '<svg aria-hidden="true" viewBox="0 0 148 133"><use href="#scenery"/></svg>';
  const slogan = element("strong","갈 수 있어,");
  slogan.append(element("br"),"강아지도!");
  banner.append(element("small","NAVER 지도"),slogan);

  const heading = element("div","","heading");
  heading.append(element("h3","추천 리스트"),externalLink("전체 보기",puppyHome));

  const topics = element("div","","chips");
  for (const name of ["전체",...new Set(puppyLists.map(l=>l.topic))]) {
    const chip = element("button",name);
    chip.setAttribute("aria-pressed",String(name===puppyTopic));
    chip.onclick = () => { puppyTopic = name; render(); };
    topics.append(chip);
  }

  const lists = element("div","","puppy-lists");
  for (const item of puppyLists) {
    if (puppyTopic!=="전체" && item.topic!==puppyTopic) continue;
    const link = element("a","","puppy-list");
    link.href = "https://naver.me/"+item.code;
    const copy = element("span","","copy");
    copy.append(element("strong",item.name),element("small","장소 "+item.count+"곳 · 네이버 지도"));
    link.append(element("span","","photo "+item.photo),copy);
    link.insertAdjacentHTML("beforeend",icon("out"));
    lists.append(link);
  }
  cards.append(banner,heading,topics,lists,element("p",
    "네이버 강아지도 공개 목록으로 연결합니다. 장소 수는 2023년 3월 집계 자료이므로 방문 전에 동반 가능 여부를 확인하세요. 사진은 예시입니다.","detail-source"));
}
