"use strict";
const $ = id => document.getElementById(id);
const detail = $("detail");
const options = $("options");
const nativeApp = location.hostname === "appassets.androidplatform.net";
const nativeMap = location.search === "?fallback" ? null : window.CampMap;
const cards = $("cards");
const main = document.querySelector("main");
const province = $("province");
const district = $("district");
const symbols = {
  search:"M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0M16 16l6 6",
  filter:"M3 5h7m4 0h7M3 12h11m4 0h3M3 19h3m4 0h11M10 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0M14 12a2 2 0 1 0 4 0 2 2 0 1 0-4 0M6 19a2 2 0 1 0 4 0 2 2 0 1 0-4 0",
  heart:"M12 21 3 12C-2 5 6-1 12 6 18-1 26 5 21 12Z",
  map:"M2 5 9 2l6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17",
  back:"M15 4l-8 8 8 8",
  right:"M9 4l8 8-8 8",
  out:"M5 19 19 5M7 5h12v12",
  info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v5m0-9v.4",
  locate:"M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v4m0 14v4M1 12h4m14 0h4M14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0",
  list:"M3 5h1m4 0h13M3 12h1m4 0h13M3 19h1m4 0h13",
  pin:"M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  camp:"M2 21 14 3M22 21 10 3M2 21h20L12 6ZM8 21l4-8 4 8",
  park:"M8 14q4-7 8 0 7 9-4 6-11 3-4-6ZM4 9a1.5 2 0 1 0 0 4 1.5 2 0 1 0 0-4M20 9a1.5 2 0 1 0 0 4 1.5 2 0 1 0 0-4M9 3a1.5 2 0 1 0 0 4 1.5 2 0 1 0 0-4M15 3a1.5 2 0 1 0 0 4 1.5 2 0 1 0 0-4",
  cafe:"M3 8h14v5a7 7 0 0 1-14 0ZM17 9h2a3 3 0 0 1 0 6h-2M2 21h17M7 5l1-3m4 3 1-3",
  walk:"M12 2 4 12h3l-4 6h18l-4-6h3ZM12 18v4",
  stay:"M3 21V10l9-7 9 7v11ZM10 21v-7h4v7",
  food:"M3 3v6q4 6 8 0V3M7 3v18m12 0V3q-5 3-4 11h4"
};
function icon(name) {
  return `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[name]}"/></svg>`;
}
for (const button of document.querySelectorAll("[data-icon]")) {
  button.insertAdjacentHTML("afterbegin", icon(button.dataset.icon));
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}
const types = {
  캠핑장: ["camp","#007e58"], 놀이터: ["park","#4875c9"], 카페: ["cafe","#c57836"],
  식당: ["food","#df7050"], 산책: ["walk","#609243"], 숙소: ["stay","#8363b2"], 지역: ["pin","#00865d"]
};
// 실제 장소 사진이 아닌 분류별 예시 사진
const examplePhotos = {
  camp:["camp","fire","dog"], park:["park","dog","cafe"], cafe:["cafe","park","dog"],
  food:["food","park","dog"], walk:["dog","park","camp"], stay:["fire","camp","dog"]
};
const places = [...additions, ...publicPlaces, ...CAMPGROUNDS.map(c => ({...c,type:"캠핑장"}))];
for(const c of places) {
  const tags=new Set([c.type]);
  if(c.run || ["cafe1","cafe2","2997"].includes(c.id) || /애견운동장|반려견놀이터|도그파크/.test(c.name.replace(/\s/g,""))) tags.add("놀이터");
  if(c.cafe || c.id==="park1") tags.add("카페");
  if(c.also) tags.add(c.also);
  if(c.type==="놀이터" && /공원|산책로/.test(c.name)) tags.add("산책");
  c.tags=[...tags];
}
function displayType(c){ return c.tags.includes(category)?category:c.type; }
const byId = new Map(places.map(c => [c.id,c]));
const saved = new Set(JSON.parse(localStorage.getItem("savedPlaces") || "[]"));
for(const c of JSON.parse(localStorage.getItem("savedLocal")||"[]")) if(saved.has(c.id)) byId.set(c.id,c);
let view = "map";
let category = "전체";
let region = "", town = "", verified = false;
let bounds = null, locationPoint = null, selected = byId.get("cafe1");
function hasPoint(c) {
  return Number.isFinite(c.lat) && Number.isFinite(c.lng);
}
let matches = places;
let mapped = places.filter(hasPoint);

const aliases = {
  "캠핑":"캠핑장", "캠핑장":"캠핑장", "야영장":"캠핑장",
  "놀이터":"놀이터", "운동장":"놀이터", "도그파크":"놀이터",
  "카페":"카페", "까페":"카페", "커피숍":"카페", "cafe":"카페",
  "산책":"산책","산책로":"산책","공원":"산책","둘레길":"산책","수목원":"산책",
  "숙소":"숙소","숙박":"숙소","호텔":"숙소","펜션":"숙소","풀빌라":"숙소",
  "식당":"식당", "음식점":"식당", "맛집":"식당", "레스토랑":"식당"
};
function categoryTerm(term) {
  const word = term.replace(/^(애견|강아지|반려견|반려동물|펫)(동반)?/, "");
  return Object.prototype.hasOwnProperty.call(aliases,word) ? aliases[word] : undefined;
}
function searchTerms() {
  return $("query").value.trim().toLowerCase().split(/\s+/)
    .filter(term=>term && !/^(강아지|애견|반려견|반려동물|펫)(동반)?$|^동반$/.test(term));
}
const shortRegions = {
  "서울특별시":"서울시", "강원특별자치도":"강원도", "전북특별자치도":"전라북도",
  "충청남도":"충남", "충청북도":"충북", "경상남도":"경남", "경상북도":"경북",
  "제주특별자치도":"제주도", "세종특별자치시":"세종시"
};
const regionNames = new Map();
for (const {province} of places) {
  regionNames.set(province,province);
  regionNames.set(province.replace(/특별자치도|특별자치시|특별시|광역시|도$/,""),province);
  const short = shortRegions[province] || province.replace("광역시","시");
  regionNames.set(short,province);
}
function searchKey(c) {
  const synonyms = c.province === "전남광주통합특별시"
    ? (c.district.endsWith("구") ? "광주광역시" : "전라남도") : "";
  const short = shortRegions[c.province] || c.province.replace("광역시","시");
  return [c.name,c.address,c.type,synonyms,short].map(value=>value.replace(/\s+/g,"").toLowerCase()).join(" ");
}
const searchKeys = new Map(places.map(c=>[c.id,searchKey(c)]));
let limit = 30;
let timer;
function notify(message) {
  // 대화상자가 열려 있으면 그 안에 넣어야 가려지지 않는다.
  (detail.open ? detail : document.body).append($("toast"));
  $("toast").textContent = message;
  $("toast").hidden = false;
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").hidden = true, 3200);
}
for (const name of categories) {
  const button = element("button",name);
  if (types[name]) button.insertAdjacentHTML("afterbegin",icon(types[name][0]));
  button.onclick = () => {
    const terms = searchTerms();
    if (terms.some(categoryTerm)) $("query").value = terms.filter(t=>!categoryTerm(t)).join(" ");
    category = name;
    bounds = null;
    filterPlaces();
  };
  $("categories").append(button);
}
$("naver-search").onclick = searchLocal;
$("open-puppy").onclick = () => switchView("puppy");
$("open-saved").onclick = () => switchView("saved");
$("open-list").onclick = () => switchView("explore");
$("page-back").onclick = () => switchView("map");
$("page-info").onclick = () => switchView("info");
function fill(select,values,label) {
  select.replaceChildren(new Option(label,""));
  for (const value of [...new Set(values.filter(Boolean))].sort((a,b)=>a.localeCompare(b,"ko"))) {
    select.add(new Option(value,value));
  }
}
fill(province,places.map(c=>c.province),"전국");
function districts() {
  fill(district,places.filter(c=>c.province===province.value).map(c=>c.district),"시·군·구 전체");
  district.disabled = district.length===1;
}
province.onchange = districts;
function openFilters() {
  province.value = region;
  districts();
  district.value = town;
  $("verified").checked = verified;
  nativeMap?.hide();
  options.showModal();
}
$("filters").onclick = $("region").onclick = openFilters;
$("cancel").onclick = () => options.close();
$("region-form").onsubmit = event => {
  event.preventDefault();
  region = province.value;
  town = district.value;
  verified = $("verified").checked;
  bounds = null;
  options.close();
  filterPlaces();
};
function reset() {
  category = "전체";
  region = town = $("query").value = "";
  verified = false;
  bounds = null;
  if (options.open) options.close();
  filterPlaces();
}
$("reset").onclick = reset;
$("search").onsubmit = event => {
  event.preventDefault();
  $("query").blur();
  bounds = null;
  filterPlaces();
};
let inputDelay;
$("query").oninput = () => {
  localRequest?.abort();
  clearTimeout(inputDelay);
  inputDelay = setTimeout(() => {
    bounds = null;
    filterPlaces();
  },220);
};
function filterPlaces() {
  stopLocal();
  clearTimeout(inputDelay);
  const terms = searchTerms();
  const requestedTypes=terms.map(categoryTerm).filter(Boolean);
  const requested=requestedTypes[0];
  if (requested && category !== "전체" && category !== requested) category = requested;
  const words = terms.filter(term => !categoryTerm(term));
  matches = places.filter(c =>
    (category==="전체" || c.tags.includes(category)) &&
    (!region || c.province===region) && (!town || c.district===town) &&
    (!verified || (!c.date && !c.closed && !needsCheck(c.pet))) &&
    requestedTypes.every(t=>c.tags.includes(t)) &&
    (!bounds || (hasPoint(c) && bounds.contains([c.lat,c.lng]))) &&
    words.every(term => regionNames.has(term)
      ? c.province===regionNames.get(term)
      : searchKeys.get(c.id).includes(term)));
  showMatches();
}
function showMatches() {
  listScroll = 0;
  if (locationPoint) matches.sort((a,b) => distance(a)-distance(b));
  mapped = matches.filter(hasPoint);
  selected = mapped[0] || matches[0];
  limit = 30;
  cards.scrollTop = 0;
  render();
  cards.scrollTop = 0;
  updateMap(!bounds);
}
function distance(c) {
  return hasPoint(c) ? locationPoint.distanceTo([c.lat,c.lng]) : Infinity;
}
function toggleSaved(c) {
  if (saved.has(c.id)) saved.delete(c.id);
  else saved.add(c.id);
  if(c.online) localStorage.setItem("savedLocal",JSON.stringify([...saved].map(id=>byId.get(id)).filter(p=>p?.online)));
  localStorage.setItem("savedPlaces",JSON.stringify([...saved]));
  if (view==="saved") render();
  for (const button of document.querySelectorAll(".save")) button.sync();
}
function heart(c, labelled=false) {
  const button = element("button","","save");
  button.sync = () => {
    const on = saved.has(c.id);
    button.setAttribute("aria-pressed",String(on));
    button.innerHTML = icon("heart")+(labelled?(on?"저장됨":"저장"):"");
  };
  if (!labelled) button.setAttribute("aria-label",c.name+" 저장");
  button.onclick = () => toggleSaved(c);
  button.sync();
  return button;
}
// 휴장 기간이 지났는데 자료에 휴장으로 남아 있으면 단정하지 않는다.
function closedLabel(c) {
  if (!c.closed) return "";
  const now = new Date(), today = [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
  const [from,to] = c.closed;
  if (from && today<from) return "휴장 예정 "+from.replaceAll("-",".")+"부터";
  if (to && today>to) return "휴장 여부 확인 필요";
  return "휴장 중"+(to?" ~"+to.replaceAll("-","."):"");
}
function needsCheck(value) {
  return /문의|확인/.test(value);
}
function card(c) {
  const row = element("article","","place");
  const button = element("button","","info");
  const copy = element("span","","copy");
  const facts = [c.online?"네이버":"", [c.district || c.province, c.tags.join("·")].filter(Boolean).join(" · ")];
  if (locationPoint && hasPoint(c)) {
    const meters = distance(c);
    facts.unshift(meters<1000?Math.round(meters)+"m":(meters/1000).toFixed(1)+"km");
  } else if (!hasPoint(c)) facts.push("지도 위치 없음");
  copy.append(element("strong",c.name),element("small",facts.filter(Boolean).join(" · ")),
    c.closed ? element("span",closedLabel(c),"tag ask") : element("span",c.pet,needsCheck(c.pet)?"tag ask":"tag"));
  button.append(element("span","","photo "+types[displayType(c)][0]),copy);
  button.onclick = () => showDetail(c);
  row.append(button,heart(c));
  row.place = c;
  return row;
}
function renderInfo() {
  const settings = detailSection("네이버 지역 검색 · 블로그 후기");
  settings.append(element("p","네이버 API 인증 키를 등록하면 지역 검색 결과와 블로그 후기를 앱에서 볼 수 있습니다."));
  if (nativeApp) settings.append(externalLink("네이버 API 설정","/review-settings"));
  else settings.append(element("p","인증 키는 Android 앱에서 설정합니다."));
  const usage = detailSection("이렇게 찾아보세요");
  usage.append(element("p","지역과 장소 종류를 고른 뒤 핀을 누르면 아래에 장소가 표시됩니다. 카드를 누르면 동반 조건과 시설 정보, 블로그 후기를 볼 수 있습니다. 지도를 옮긴 뒤 ‘이곳 재검색’을 누르면 보이는 범위에서 다시 찾습니다."));
  const caution = detailSection("방문 전에 확인하세요");
  caution.append(element("p","동반 가능 크기와 마릿수, 요금은 바뀔 수 있습니다. ‘문의’나 ‘확인’으로 표시된 항목은 업소에 직접 확인하세요. 목록과 상세 화면의 사진은 종류별 예시입니다."));
  const data = detailSection("자료 출처");
  data.append(externalLink("한국관광공사 고캠핑","https://www.gocamping.or.kr/"),
    externalLink("한국관광공사 반려동물 동반여행","https://www.data.go.kr/data/15135102/openapi.do"),
    externalLink("식품안전나라 동반 업소 현황","https://www.foodsafetykorea.go.kr/portal/petKorea.do"),
    externalLink("한국문화정보원 시설 자료","https://www.data.go.kr/data/15111389/fileData.do"),
    externalLink("비짓제주","https://www.visitjeju.net/"));
  const news = detailSection("0.9.0에서 바뀐 점");
  news.append(element("p","한국관광공사 반려동물 동반여행 자료로 산책 장소와 카페, 식당을 추가하고, 이미 있던 장소의 동반 조건을 보강했습니다."));
  cards.append(usage,caution,settings,data,news);
}
const pageTitles = {puppy:"강아지도",saved:"저장한 장소",info:"이용 안내"};
function render() {
  main.dataset.view = view;
  const searching = view==="map" || view==="explore";
  $("search-header").hidden = !searching;
  $("page-header").hidden = searching;
  $("page-title").textContent = pageTitles[view] || "";
  $("page-info").style.visibility = view==="info" ? "hidden" : "";
  document.querySelectorAll("nav [data-view]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.view===(searching?"map":view))));
  [...$("categories").children].forEach((b,i)=>b.setAttribute("aria-pressed",String(category===categories[i])));
  $("scope").textContent = scope();
  $("filters").style.color = region || verified ? "var(--green)" : "";
  $("toggle").hidden = view!=="explore";
  $("handle").setAttribute("aria-label",view==="map"?"목록 펼치기":"목록 접기");
  $("handle").setAttribute("aria-expanded",String(view==="explore"));
  const listLabel = "목록 "+matches.length.toLocaleString("ko-KR");
  $("list-label").textContent = listLabel;
  nativeMap?.count(listLabel);
  const oldScroll = cards.scrollTop;
  cards.replaceChildren();
  if (view==="puppy" || view==="info") {
    if (view==="puppy") renderPuppyMap();
    else renderInfo();
    cards.scrollTop = oldScroll;
    return;
  }
  const items = view==="saved" ? [...saved].map(id=>byId.get(id)).filter(Boolean) : matches;
  const label = view==="saved"?"모두":online?"네이버 결과":bounds?"주변 장소":region||category!=="전체"||$("query").value||verified?"검색 결과":"전국 장소";
  $("count").replaceChildren(label+" ",element("b",items.length.toLocaleString("ko-KR")),"곳");
  if (view==="explore" && mapped.length < items.length) {
    $("count").append(element("small"," · 지도 "+mapped.length.toLocaleString("ko-KR")+"곳","map-count"));
  }
  if (!items.length) {
    cards.append(element("p",view==="saved"?"하트를 눌러 장소를 저장해 보세요.":"조건에 맞는 장소가 없습니다.","empty"));
    const clear = element("button",view==="saved"?"장소 찾아보기":"검색 초기화","primary");
    clear.onclick = view==="saved"?()=>switchView("map"):reset;
    if (view!=="saved" && category!=="전체") {
      clear.textContent = "전국 "+category+" 보기";
      clear.onclick = () => {
        region = town = $("query").value = "";
        bounds = null;
        verified = false;
        filterPlaces();
      };
    }
    cards.append(clear);
  } else if (view==="map") {
    cards.append(card(selected || items[0]));
  } else {
    for (const c of items.slice(0,limit)) cards.append(card(c));
    if (items.length>limit) {
      const more = element("button","더 보기","more");
      more.onclick = () => { limit+=30; render(); };
      cards.append(more);
    }
  }
  cards.scrollTop = oldScroll;
}
// 목록에서 맨 위에 보이는 장소
function topPlace() {
  const edge = cards.getBoundingClientRect().top;
  for (const row of cards.querySelectorAll(".place")) {
    const box = row.getBoundingClientRect();
    if (box.top+box.height/2>edge) return row.place;
  }
}
let listScroll = 0;
// target을 주면 그 장소를 보여 준다. 목록을 스크롤한 뒤 접으면 마지막에 보던 장소를 보여 준다.
function switchView(next, target) {
  if (view==="explore" && next!=="explore") {
    if (!target && next==="map" && Math.abs(cards.scrollTop-listScroll)>4) target = topPlace();
    listScroll = cards.scrollTop;
  }
  if (target) selected = target;
  view = next;
  render();
  cards.scrollTop = view==="explore" ? listScroll : 0;
  updateMapFrame();
  if (view!=="map") return;
  if (target && hasPoint(target)) {
    if (pendingUpdate) updateMap(false);
    focusPlace(target);
    showSelected();
  } else if (pendingUpdate) updateMap(pendingFit);
}
for (const button of document.querySelectorAll("nav [data-view]")) button.onclick = () => switchView(button.dataset.view);
$("toggle").onclick = () => switchView("map");
function externalLink(label, url) {
  const link = element("a", `${label} ↗`, "detail-link");
  link.href = url;
  return link;
}

function detailSection(title) {
  const section = element("section", "", "detail-section");
  section.append(element("h3", title));
  return section;
}

let reviewRequest;

function reviewText(value) {
  const text = document.createElement("textarea");
  text.innerHTML = String(value ?? "").replace(/<[^>]*>/g, "");
  return text.value.trim();
}

function reviewCard(item) {
  const title = reviewText(item?.title);
  if (!title) return null;
  let url;
  try {
    url = new URL(item.link);
  } catch {
    return null;
  }
  if (!["https:", "http:"].includes(url.protocol)) return null;
  const card = element("a", "", "review-card");
  card.href = url.href;
  const date = String(item.postdate ?? "").replace(/^(\d{4})(\d{2})(\d{2})$/, "$1.$2.$3");
  const meta = [reviewText(item.bloggername), date].filter(Boolean).join(" · ");
  card.append(element("strong", title + " ↗"), element("small", meta),
    element("span", reviewText(item.description)));
  return card;
}

function plain(text) {
  return reviewText(text).toLowerCase().replace(/[^0-9a-z가-힣]/g,"");
}
// 장소 이름이 제목이나 요약에 나오는 글만 남기고, 제목에 이름이 있는 글과 같은 지역을 언급한 글을 앞에 둔다.
function relevantReviews(items, place) {
  const base = place.name.replace(/\([^)]*\)|㈜/g," ").trim()
    .replace(/\s+본점$/,"").replace(/(\s\S+)점$/,"$1");
  const name = plain(base) || plain(place.name);
  if (!name) return [];
  const areas = [place.district,...place.address.split(/\s+/).slice(2,4)]
    .filter(word=>/[가-힣](시|군|구|읍|면|동|리)$/.test(word||""))
    .map(word=>word.length>2?word.slice(0,-1):word);
  const near = [], others = [];
  for (const item of items) {
    const text = plain(item?.title)+" "+plain(item?.description);
    if (!text.includes(name)) continue;
    if (areas.some(area=>text.includes(area) && !name.includes(area))) near.push(item);
    // 세 글자 이하 이름은 흔한 낱말일 수 있어 지역까지 맞아야 한다.
    else if (name.length>3) others.push(item);
  }
  const titled = item => plain(item.title).includes(name);
  return [...near,...others].sort((a,b)=>titled(b)-titled(a));
}

const REVIEW_STEP = 5, REVIEW_PAGE = 30;
// 검색 결과를 30개씩 받아 관련 있는 글만 넘긴다. 자세한 검색어를 다 보면 이름과 지역만으로 이어서 찾는다.
function reviewFinder(place, detailedQuery, signal) {
  const queries = [detailedQuery,[place.name,place.district].filter(Boolean).join(" ")];
  const seen = new Set();
  let start = 1;
  return {
    get finished() { return !queries.length; },
    async next() {
      const response = await fetch("/reviews?q="+encodeURIComponent(queries[0])+"&start="+start,{signal,cache:"no-store"});
      if (!response.ok) throw Object.assign(new Error(),{status:response.status});
      const {items} = await response.json();
      start += REVIEW_PAGE;
      if (items.length<REVIEW_PAGE || start>5*REVIEW_PAGE) {
        queries.shift();
        start = 1;
      }
      return relevantReviews(items,place).filter(item=>!seen.has(item.link) && seen.add(item.link)).map(reviewCard).filter(Boolean);
    }
  };
}
function reviewProblem(status) {
  if (status===428) return "네이버 API 설정에서 인증 키를 입력하면 후기가 여기에 표시됩니다.";
  if ([401,403].includes(status)) return "인증 키와 검색 API 사용 권한을 확인하세요.";
  if (status===429) return "네이버 검색 요청 한도에 도달했습니다. 나중에 다시 시도하세요.";
  return "";
}

async function refreshReviews() {
  reviewRequest?.abort();
  const panel = $("naver-reviews");
  if (!detail.open || !panel) return;
  const request = new AbortController();
  reviewRequest = request;
  const message = text => panel.replaceChildren(element("p", text, "detail-source"));
  message("네이버 블로그 후기를 불러오는 중입니다.");
  const finder = reviewFinder(panel.place,panel.dataset.query,request.signal);
  const waiting = [];
  // 한 번에 검색 요청을 너무 많이 보내지 않도록 네 번까지만 이어서 찾는다.
  async function load(count) {
    for (let tries=0; tries<4 && waiting.length<count && !finder.finished; tries++) waiting.push(...await finder.next());
  }
  try {
    await load(1);
  } catch (error) {
    if (request.signal.aborted) return;
    const problem = reviewProblem(error.status);
    message(problem || "후기를 불러오지 못했습니다. 인터넷 연결을 확인하세요.");
    if (problem) return;
    const retry = element("button", "다시 시도");
    retry.onclick = refreshReviews;
    panel.append(retry);
    return;
  }
  if (request.signal.aborted) return;
  if (!waiting.length) {
    message("이 장소 이름이 나오는 후기를 찾지 못했습니다.");
    panel.append(externalLink("네이버 블로그에서 직접 검색",
      "https://search.naver.com/search.naver?where=blog&query="+encodeURIComponent(panel.dataset.query)));
    return;
  }
  const more = element("button","후기 더보기","more");
  more.id = "more-reviews";
  function show() {
    more.before(...waiting.splice(0,REVIEW_STEP));
    more.hidden = !waiting.length && finder.finished;
  }
  more.onclick = async () => {
    more.disabled = true;
    more.textContent = "불러오는 중…";
    try {
      await load(REVIEW_STEP);
      if (request.signal.aborted) return;
      if (waiting.length) show();
      else {
        notify("더 볼 후기가 없습니다.");
        more.hidden = true;
      }
    } catch (error) {
      if (request.signal.aborted) return;
      notify(reviewProblem(error.status) || "후기를 더 불러오지 못했습니다. 다시 시도하세요.");
    } finally {
      more.disabled = false;
      more.textContent = "후기 더보기";
    }
  };
  panel.replaceChildren(more);
  show();
}

detail.addEventListener("close", () => {
  if (!detail.open) reviewRequest?.abort();
});

function showDetail(camp) {
  const typeName = displayType(camp);
  const photos = examplePhotos[types[typeName][0]];
  const gallery = element("div","",photos?"gallery":"gallery local");
  if (photos) gallery.append(...photos.map(name=>element("i","",name)),element("span","예시 사진"));
  else gallery.textContent = "N";
  const heading = element("div","","place-title");
  const title = element("h2",camp.name);
  title.id = "detail-title";
  heading.append(element("b",[camp.tags.join("·"),shortRegions[camp.province] || camp.province,camp.district].filter(Boolean).join(" · ")),
    title,element("p",camp.address,"detail-address"));

  const rules = element("section","","detail-section");
  const rulesTitle = element("div","","section-title");
  const rulesHeading = element("h3","반려견 이용 안내");
  rulesHeading.insertAdjacentHTML("afterbegin",icon("park"));
  rulesTitle.append(rulesHeading);
  const fields = element("dl");
  const values = [["동반 조건",camp.pet],...(camp.petInfo || []),...(camp.conditions || [["마릿수·추가 요금","캠핑장 문의"],
    ...(camp.petInfo?.some(([label])=>label==="동반 구역") ? [] : [["동반 가능 사이트","캠핑장 문의"]])])];
  if (camp.closed) values.unshift(["운영 상태",closedLabel(camp)]);
  for (const [label,value] of values) {
    const long = value.length>32;
    fields.append(element("dt",label,long?"long":""),element("dd",value,[needsCheck(value) && !long || label==="운영 상태"?"ask":"",long?"long":""].join(" ").trim()));
  }
  if (values.some(([,value])=>needsCheck(value))) rulesTitle.append(element("span","방문 전 확인","tag ask"));
  rules.append(rulesTitle,fields,element("p",camp.credit || (camp.source ? "출처 비짓제주 · 자료 확인 2026.12.14" : "출처 한국관광공사 고캠핑"+(camp.tour?"·반려동물 동반여행":"")+" · 자료 확인 "+(camp.official||camp.tour?"2026.12.31":"2026.11.30")),"detail-source"));

  const links = detailSection("위치 · 이용 안내");
  const facts = [["유형",camp.kind],["운영",camp.season],["전화",camp.tel],["시설",camp.facilities],["주변",camp.around]].filter(([,value])=>value);
  if (facts.length) {
    const about = element("dl");
    for (const [label,value] of facts) about.append(element("dt",label),element("dd",value));
    links.append(about);
  }
  const phone = camp.tel?.match(/[0-9][0-9-]{6,}[0-9]/)?.[0].replace(/-/g,"");
  if (phone) {
    const call = element("a","전화 걸기","detail-link");
    call.href = "tel:"+phone;
    links.append(call);
  }
  if (camp.reserve) links.append(externalLink("예약 페이지",camp.reserve));
  if (hasPoint(camp)) {
    const focus = element("button","지도에서 보기","detail-link");
    focus.onclick = () => {
      detail.close();
      if(!camp.online) reset();
      else if(!matches.includes(camp)) {
        reset();
        online=true;
        matches=[camp];
        localStatus("저장한 네이버 장소 · 동반 여부 확인 필요");
        showMatches();
      }
      switchView("map",camp);
    };
    links.append(focus);
  }
  if (camp.homepage) links.append(externalLink(camp.online?"등록된 웹사이트":"캠핑장 홈페이지",camp.homepage));
  if (!camp.online) {
    const source = camp.source || `https://www.gocamping.or.kr/bsite/camp/info/read.do?c_no=${camp.id}`;
    const publicLabel = camp.tour ? "한국관광공사 동반여행 자료" : camp.industry ? "식품안전나라 동반 업소 현황" : "한국문화정보원 시설 자료";
    links.append(externalLink(camp.credit ? publicLabel : camp.source ? "비짓제주 상세 안내" : "고캠핑 상세 안내",source));
  }
  // 주소는 위에 표시되고 아래에 네이버 지도 버튼이 있으므로 주소 확인 링크는 따로 두지 않는다.
  if (!links.querySelector(".detail-link")) links.append(element("p","등록된 안내 링크가 없습니다."));

  const reviews = detailSection("블로그 후기");
  for (const [label,url] of camp.articles ?? []) reviews.append(externalLink(label,url));
  const query = [camp.name,camp.district,camp.source ? "반려견 동반 후기" : "캠핑 후기"].filter(Boolean).join(" ");
  if (nativeApp) {
    const panel = element("div");
    panel.id = "naver-reviews";
    panel.place = camp;
    panel.dataset.query = query;
    panel.setAttribute("aria-live","polite");
    const settings = element("a","네이버 API 설정","review-settings");
    settings.href = "/review-settings";
    reviews.append(panel,settings);
  } else {
    reviews.append(externalLink("네이버 블로그 후기 검색",
      "https://search.naver.com/search.naver?where=blog&query=" + encodeURIComponent(query)));
  }

  const tabs = element("div","","tabs");
  tabs.setAttribute("role","tablist");
  const panels = [["동반 조건",rules],["시설 정보",links],["블로그 후기",reviews]].map(([label,section],index)=>{
    const tab = element("button",label);
    const panel = element("div","","panel");
    tab.id = "tab-"+index;
    panel.id = "panel-"+index;
    tab.setAttribute("role","tab");
    tab.setAttribute("aria-controls",panel.id);
    panel.setAttribute("role","tabpanel");
    panel.setAttribute("aria-labelledby",tab.id);
    panel.append(section);
    tab.onclick = () => openTab(index);
    tabs.append(tab);
    return panel;
  });
  let reviewsLoaded = false;
  function openTab(index) {
    [...tabs.children].forEach((tab,i)=>tab.setAttribute("aria-selected",String(i===index)));
    panels.forEach((panel,i)=>panel.hidden = i!==index);
    if (index===2 && nativeApp && !reviewsLoaded) {
      reviewsLoaded = true;
      refreshReviews();
    }
  }
  openTab(0);

  const find = element("a","네이버 지도에서 찾기 ↗","primary");
  find.href = "https://map.naver.com/p/search/"+encodeURIComponent([camp.name.split("(")[0].trim() || camp.name,camp.district].filter(Boolean).join(" "));
  $("detail-content").replaceChildren(gallery,heading,tabs,...panels);
  $("detail-heart").replaceChildren(heart(camp));
  $("detail-actions").replaceChildren(heart(camp,true),find);
  nativeMap?.hide();
  detail.showModal();
  $("detail-content").scrollTop = 0;
}

let map, pins, userMarker;
let pendingUpdate = false, pendingFit = false;
if (nativeMap) {
  document.body.classList.add("native");
} else {
  map = L.map("map",{zoomControl:false,zoomAnimation:false,minZoom:4,maxZoom:19,zoomSnap:.25});
  map.createPane("outline").style.zIndex = 150;
  L.geoJSON(KOREA,{pane:"outline",interactive:false,style:{color:"#96b99a",weight:1,fillColor:"#e4efdc",fillOpacity:1}}).addTo(map);
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png",{
    maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
  }).addTo(map);
  pins = L.layerGroup().addTo(map);
}
function scope() {
  return bounds?"현재 범위":town || region || "전국";
}
function paintPins() {
  pins.clearLayers();
  const visible = map.getBounds().pad(.2);
  const groups = new Map();
  for (const c of mapped) {
    if (!visible.contains([c.lat,c.lng])) continue;
    const point = map.project([c.lat,c.lng]);
    const key = map.getZoom()>=16 ? [c.lat,c.lng].join() :
      [Math.floor(point.x/46),Math.floor(point.y/46)].join();
    if (!groups.has(key)) groups.set(key,[]);
    groups.get(key).push(c);
  }
  for (const group of groups.values()) {
    const box = L.latLngBounds(group.map(c=>[c.lat,c.lng]));
    const c = group[0];
    const single = group.length===1;
    const active = single && c===selected;
    const face = element("span");
    if (single) face.innerHTML = icon(types[displayType(c)][0]);
    else face.textContent = group.length;
    if (active) face.append(element("b",c.name));
    const marker = L.marker(box.getCenter(),{
      title:single?c.name:group.length+"곳 확대",
      icon:L.divIcon({className:"dot"+(single?" pin":"")+(active?" active":""),iconSize:[36,36],html:face})
    }).addTo(pins);
    if (single) marker.getElement().style.setProperty("--color",types[displayType(c)][1]);
    if (active) marker.getElement().style.marginLeft = -marker.getElement().offsetWidth/2+"px";
    marker.on("click",()=>{
      if (single) selectMapCamp(c.id);
      else if (box.getSouthWest().equals(box.getNorthEast())) {
        bounds=box;
        filterPlaces();
        switchView("explore");
      } else map.fitBounds(box,{padding:[36,36],maxZoom:18});
    });
  }
}
// 지역이나 이름을 정하지 않았으면 내 위치 주변을 보여 준다.
function nearbyBounds() {
  if (!locationPoint || bounds || region || town || online || !mapped.length) return null;
  if (searchTerms().some(term=>!categoryTerm(term))) return null;
  const nearest = distance(mapped[0]);
  if (nearest>100000) return null;
  const reach = distance(mapped[Math.min(11,mapped.length-1)]);
  return locationPoint.toBounds(2*Math.max(2000,nearest*1.1,Math.min(reach,30000)));
}
function showSelected() {
  if (nativeMap) nativeMap.select(selected && hasPoint(selected) ? selected.id : "");
  else paintPins();
}
function updateMap(fit) {
  if (view!=="map") {
    pendingUpdate = true;
    pendingFit = pendingFit || fit;
    return;
  }
  pendingUpdate = pendingFit = false;
  const near = fit ? nearbyBounds() : null;
  if (nativeMap) {
    nativeMap.update(JSON.stringify(mapped.map(c=>[c.id,c.lat,c.lng,displayType(c),c.name])),fit && !near,scope());
    if (near) nativeMap.frame(near.getSouth(),near.getWest(),near.getNorth(),near.getEast());
    showSelected();
    return;
  }
  if (near) map.fitBounds(near);
  else if (fit) {
    const points = mapped.length && matches.length!==places.length
      ? mapped.map(c=>[c.lat,c.lng]) : [[33.08,124.6],[38.62,131.95]];
    map.fitBounds(points,{padding:[23,34],maxZoom:13});
  }
  paintPins();
}
function updateMapFrame() {
  const shown = view==="map" || main.classList.contains("dragging");
  if (!shown || detail.open || options.open || $("map").offsetHeight<2) {
    nativeMap?.hide();
    return;
  }
  if (nativeMap) {
    const rect = $("map").getBoundingClientRect();
    nativeMap.layout(rect.top/innerHeight,rect.bottom/innerHeight);
  } else map.invalidateSize({pan:false});
}
function focusPlace(c) {
  if (nativeMap) nativeMap.focus(c.lat,c.lng);
  else map.setView([c.lat,c.lng],15);
}
function selectMapCamp(id) {
  selected = byId.get(id);
  render();
  if (map) paintPins();
}
function searchMapArea(south,west,north,east) {
  region = town = "";
  bounds = L.latLngBounds([south,west],[north,east]);
  filterPlaces();
}
$("zoom-in").onclick = () => map.zoomIn();
$("zoom-out").onclick = () => map.zoomOut();
$("area").onclick = () => {
  const box = map.getBounds();
  searchMapArea(box.getSouth(),box.getWest(),box.getNorth(),box.getEast());
};
function setLocation(lat,lng) {
  locationPoint = L.latLng(lat,lng);
  if (map) {
    if (userMarker) userMarker.remove();
    userMarker = L.circleMarker(locationPoint,{radius:8,color:"white",fillColor:"#2376e8",fillOpacity:1}).addTo(map);
  }
}
// 앱을 켰을 때 한 번 호출된다. 이미 지도나 검색을 쓰고 있으면 화면을 옮기지 않는다.
function startNear(lat,lng,moved) {
  setLocation(lat,lng);
  if (moved || view==="explore" || bounds || region || online || $("query").value.trim()) return;
  matches = [...matches];
  showMatches();
}
function located(lat,lng) {
  setLocation(lat,lng);
  region = town = "";
  $("query").value = "";
  bounds = locationPoint.toBounds(10000);
  map?.fitBounds(bounds);
  filterPlaces();
}
$("locate").onclick = () => {
  if (!navigator.geolocation) return notify("위치 기능을 사용할 수 없습니다.");
  navigator.geolocation.getCurrentPosition(
    pos=>located(pos.coords.latitude,pos.coords.longitude),
    ()=>notify("위치 권한과 기기의 위치 설정을 확인하세요."),{timeout:12000});
};
function closeOverlay() {
  if (options.open) options.close();
  else if (detail.open) detail.close();
  else if (view!=="map") switchView("map");
  else return false;
  return true;
}
// 경계선을 끌어 목록을 펼치거나 접는다. 지도 화면에서는 아래 카드 부분도 끌 수 있다.
const sheet = $("results");
let drag = null, justDragged = false, foldedHeight = 0;
function sheetLimit() {
  return $("surface").offsetHeight+sheet.offsetHeight;
}
function beginDrag() {
  drag.active = true;
  drag.height = sheet.offsetHeight;
  if (view==="map") foldedHeight = drag.height;
  drag.limit = sheetLimit();
  main.classList.add("dragging");
  sheet.style.height = drag.height+"px";
  if (view==="map") {
    view = "explore";
    render();
    cards.scrollTop = listScroll;
  }
}
function finishDrag(next) {
  const {limit} = drag;
  drag.settling = true;
  main.classList.add("settling");
  sheet.style.height = (next==="map"?Math.min(foldedHeight || 170,limit):limit)+"px";
  setTimeout(()=>{
    main.classList.remove("dragging","settling");
    sheet.style.height = "";
    drag = null;
    switchView(next);
  },210);
}
sheet.addEventListener("pointerdown",event=>{
  justDragged = false;
  if (drag || !event.isPrimary || event.button || !["map","explore"].includes(view)) return;
  if (view==="explore" && !event.target.closest(".handle,.heading")) return;
  drag = {id:event.pointerId,from:view,start:event.clientY,y:event.clientY,time:event.timeStamp,speed:0};
});
window.addEventListener("pointermove",event=>{
  if (!drag || drag.settling || event.pointerId!==drag.id) return;
  if (!drag.active) {
    if (Math.abs(event.clientY-drag.start)<8) return;
    sheet.setPointerCapture(drag.id);
    beginDrag();
  }
  const elapsed = event.timeStamp-drag.time;
  if (elapsed>0) drag.speed = (event.clientY-drag.y)/elapsed;
  drag.y = event.clientY;
  drag.time = event.timeStamp;
  const height = drag.height+drag.start-event.clientY;
  sheet.style.height = Math.max(Math.min(foldedHeight || 170,drag.limit),Math.min(drag.limit,height))+"px";
});
function endDrag(event) {
  if (!drag || drag.settling || event.pointerId!==drag.id) return;
  if (!drag.active) { drag = null; return; }
  justDragged = true;
  const moved = event.clientY-drag.start;
  const flick = event.timeStamp-drag.time<80 && Math.abs(drag.speed)>.4 ? drag.speed : 0;
  let next = drag.from;
  if (event.type==="pointerup") {
    if (flick) next = flick<0?"explore":"map";
    else if (Math.abs(moved)>60) next = moved<0?"explore":"map";
  }
  finishDrag(next);
}
window.addEventListener("pointerup",endDrag);
window.addEventListener("pointercancel",endDrag);
sheet.addEventListener("click",event=>{
  if (!justDragged && !drag?.active) return;
  justDragged = false;
  event.preventDefault();
  event.stopPropagation();
},true);
$("handle").onclick = () => switchView(view==="map"?"explore":"map");
$("close-detail").onclick = closeOverlay;
detail.addEventListener("close",updateMapFrame);
options.addEventListener("close",updateMapFrame);
new ResizeObserver(updateMapFrame).observe($("map"));
window.addEventListener("resize",updateMapFrame);
render();
updateMapFrame();
updateMap(true);
map?.on("moveend",paintPins);
