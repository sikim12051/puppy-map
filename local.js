"use strict";
const localTopics = {
  전체:"반려견 동반", 캠핑장:"애견동반 캠핑장", 놀이터:"애견운동장",
  카페:"애견동반 카페", 식당:"반려견 동반 식당", 산책:"강아지 산책 공원", 숙소:"애견동반 숙소"
};
let localRequest, online = false;
function stopLocal() {
  localRequest?.abort();
  localRequest = null;
  online = false;
  $("local-status").hidden = true;
  $("naver-search").setAttribute("aria-pressed","false");
  for (const c of matches) if (c.online && !saved.has(c.id)) byId.delete(c.id);
}
function localStatus(message,settings=false) {
  const bar=$("local-status");
  const back=element("button","기본 검색");
  back.onclick=()=>filterPlaces();
  bar.replaceChildren(element("span",message));
  if (settings) bar.append(externalLink("API 설정","/review-settings"));
  bar.append(back);
  bar.hidden=false;
}
function localPoint(value,min,max) {
  let n=Number(value);
  if (n>1000000) n/=1e7;
  return n>=min && n<=max ? n : null;
}
function localPlace(item,topic) {
  const name=reviewText(item?.title);
  const address=reviewText(item?.roadAddress)||reviewText(item?.address);
  if (!name || !address) return null;
  const [area,district=""]=address.split(/\s+/);
  const province=regionNames.get(area) || (/^(광주|전남|전라남도)/.test(area)?"전남광주통합특별시":area);
  if ((region && province!==region) || (town && district!==town)) return null;
  const kind=reviewText(item.category);
  const info=(name+kind+" "+reviewText(item.description)).replace(/\s/g,"");
  const tags=[];
  for(const [type,pattern] of [
    ["놀이터",/놀이터|운동장|도그파크|독파크/],["카페",/카페|커피|다방/],
    ["캠핑장",/캠핑|야영|글램핑|카라반/],["숙소",/숙박|펜션|풀빌라|리조트|민박|호텔/],
    ["산책",/공원|산책|둘레길|수목원|해변/],["식당",/한식|양식|중식|일식|식당|레스토랑/]
  ]) if(pattern.test(info)) tags.push(type);
  if(!tags.length && /음식점/.test(kind)) tags.push("식당");
  const type=tags.includes(topic)?topic:tags[0] || "지역";
  const source="https://map.naver.com/p/search/"+encodeURIComponent(name+" "+address);
  const conditions=[["네이버 분류",kind||"미제공"]];
  if(item.telephone) conditions.push(["전화",reviewText(item.telephone)]);
  return {id:"naver:"+name+"|"+address,online:true,name,address,province,district,source,
    homepage:/^https?:\/\//i.test(item.link)?item.link:null,conditions,type,tags:tags.length?tags:[type],
    lat:localPoint(item.mapy,32,40),lng:localPoint(item.mapx,124,132),
    pet:"동반 여부 문의",credit:"네이버 지역 검색 · 검색어와 관련된 후보입니다. 동반 가능 여부와 시설을 방문 전에 확인하세요."};
}
async function searchLocal() {
  if(location.hostname!=="appassets.androidplatform.net") return notify("네이버 지역 검색은 Android 앱에서 이용할 수 있습니다.");
  $("query").blur();
  bounds=null;
  filterPlaces();
  if(verified) return localStatus("동반 조건 확인 필터를 해제한 뒤 검색하세요.");
  const terms=searchTerms();
  const topic=terms.map(categoryTerm).find(Boolean)||category;
  const words=terms.filter(t=>!categoryTerm(t)).join(" ");
  if(!region && !words && topic==="전체") return localStatus("지역이나 장소 이름을 입력하거나 종류를 선택하세요.");
  const area=region==="전남광주통합특별시"?(town.endsWith("구")?"광주광역시":town?"전남":""):region;
  const typed=terms.find(t=>categoryTerm(t)===topic);
  const hint=topic==="놀이터" && typed?.endsWith("놀이터") ? "반려견 놀이터" : localTopics[topic];
  const query=[area,town,words,hint].filter(Boolean).join(" ");
  const request=localRequest=new AbortController();
  localStatus("네이버 지역 검색 중…");
  try {
    const response=await fetch("/local?q="+encodeURIComponent(query),{signal:request.signal,cache:"no-store"});
    if(request.signal.aborted) return;
    if([428,401,403].includes(response.status)) return localStatus(response.status===428?"네이버 검색 키를 등록하세요.":"검색 키와 지역 API 권한을 확인하세요.",true);
    if(response.status===429) return localStatus("네이버 검색 한도에 도달했습니다.");
    if(!response.ok) throw Error();
    const data=await response.json();
    if(request.signal.aborted) return;
    const results=new Map();
    for(const item of data.items) {
      const c=localPlace(item,topic);
      if(c) results.set(c.id,c);
    }
    if(!results.size) return localStatus("네이버 결과가 없어 기본 검색을 표시합니다.");
    online=true;
    $("naver-search").setAttribute("aria-pressed","true");
    localStatus("네이버 지역 검색 · 동반 여부 확인 필요");
    matches=[...results.values()];
    for(const c of matches) byId.set(c.id,c);
    showMatches();
  } catch {
    if(!request.signal.aborted) localStatus("네이버 연결 실패 · 다시 검색해 주세요.");
  }
}
