"use strict";
// 아이폰 웹앱 전용 동작. app.js 다음에 읽는다.
const standalone = navigator.standalone===true || matchMedia("(display-mode: standalone)").matches;
const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==="MacIntel" && navigator.maxTouchPoints>1);

// 네이버 키가 필요한 기능은 웹앱에 없으므로 안내 문구를 바꾼다.
const renderAppInfo = renderInfo;
renderInfo = function() {
  renderAppInfo();
  const sections = [...cards.querySelectorAll(".detail-section")];
  const naver = sections.find(s=>s.querySelector("h3")?.textContent.startsWith("네이버 지역 검색"));
  if (naver) {
    const section = detailSection("블로그 후기");
    section.append(element("p","장소를 누른 뒤 ‘블로그 후기’에서 네이버 블로그 검색 결과를 열 수 있습니다."));
    naver.replaceWith(section);
  }
  if (!standalone) {
    const section = detailSection("아이폰 홈 화면에 추가");
    section.append(element("p","Safari에서 공유 버튼을 누르고 ‘홈 화면에 추가’를 고르면 앱처럼 쓸 수 있습니다. 저장한 장소는 Safari와 홈 화면 앱에 따로 보관되므로 먼저 추가한 뒤 저장하세요."));
    cards.prepend(section);
  }
};

// 바깥 사이트는 새 화면에서 열어 보던 위치를 잃지 않게 한다.
document.addEventListener("click",event=>{
  const link = event.target.closest?.("a[href]");
  if (link && /^https?:$/.test(link.protocol) && link.origin!==location.origin) { link.target = "_blank"; link.rel = "noopener"; }
},true);

// 앱 공통 스타일의 svg 크기 때문에 원 그림이 잘리므로 내 위치는 일반 표시로 그린다.
setLocation = function(lat,lng) {
  locationPoint = L.latLng(lat,lng);
  userMarker?.remove();
  userMarker = L.marker(locationPoint,{interactive:false,keyboard:false,zIndexOffset:1000,icon:L.divIcon({className:"me",iconSize:[20,20]})}).addTo(map);
};

// 앱을 켜면 현재 위치 주변을 보여 준다. 거절했으면 다음부터 자동으로 묻지 않는다.
let mapMoved = false;
$("map").addEventListener("pointerdown",()=>mapMoved = true,{once:true});
if (navigator.geolocation && !localStorage.getItem("skipLocation")) {
  navigator.geolocation.getCurrentPosition(
    pos=>{
      const {latitude:lat,longitude:lng} = pos.coords;
      if (lat>32 && lat<39.5 && lng>124 && lng<132.5) startNear(lat,lng,mapMoved);
    },
    error=>{ if (error.code===1) localStorage.setItem("skipLocation","1"); },
    {timeout:12000,maximumAge:600000});
}
$("locate").addEventListener("click",()=>localStorage.removeItem("skipLocation"));

if (iphone && !standalone && !localStorage.getItem("installHint")) {
  const hint = element("div");
  hint.id = "install";
  const close = element("button","×");
  close.setAttribute("aria-label","안내 닫기");
  close.onclick = () => { localStorage.setItem("installHint","1"); hint.remove(); };
  hint.append(element("span","Safari 공유 버튼 → ‘홈 화면에 추가’를 누르면 앱처럼 쓸 수 있어요."),close);
  document.body.append(hint);
}
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(()=>{});
