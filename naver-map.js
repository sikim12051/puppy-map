"use strict";
// 배경 지도를 네이버 지도로 보여 준다. 핀과 손동작은 기존 지도가 맡고, 네이버 지도는 그 아래에서 같은 위치를 따라간다.
// 네이버 지도를 불러오지 못하거나 인증에 실패하면 OpenStreetMap으로 되돌린다.
(function() {
  const key = "di9jga2nae", holder = $("map");
  let osm, base, failed = false, ready = false;
  map.eachLayer(layer=>{ if (layer instanceof L.TileLayer) osm = layer; });
  map.removeLayer(osm);
  const box = document.createElement("div");
  box.id = "naver-map";
  box.setAttribute("aria-hidden","true");
  holder.before(box);

  function fallback() {
    if (failed) return;
    failed = true;
    box.remove();
    document.body.classList.remove("naver");
    map.options.zoomSnap = .25;
    map.setMinZoom(4);
    map.attributionControl.setPrefix(L.Control.Attribution.prototype.options.prefix);
    osm.addTo(map);
  }
  const center = () => { const c = map.getCenter(); return new naver.maps.LatLng(c.lat,c.lng); };
  let baseCenter, baseZoom;
  // 두 손가락으로 확대하는 동안은 그림만 늘리고, 손을 떼면 그 단계의 지도를 다시 그린다.
  function follow() {
    if (failed || !ready) return;
    const zoom = map.getZoom();
    if (zoom===baseZoom) {
      box.style.transform = "";
      base.setCenter(center());
      baseCenter = map.getCenter();
      return;
    }
    const at = map.latLngToContainerPoint(baseCenter), size = map.getSize();
    box.style.transform = `translate(${at.x-size.x/2}px,${at.y-size.y/2}px) scale(${2**(zoom-baseZoom)})`;
  }
  function settle() {
    if (failed || !ready) return;
    const size = map.getSize();
    if (size.x<2 || size.y<2) return;
    const now = base.getSize();
    if (now.width!==size.x || now.height!==size.y) base.setSize(new naver.maps.Size(size.x,size.y));
    baseZoom = map.getZoom();
    baseCenter = map.getCenter();
    box.style.transform = "";
    if (base.getZoom()!==baseZoom) base.setZoom(baseZoom,false);
    base.setCenter(center());
  }
  function start() {
    if (failed) return;
    map.options.zoomSnap = 1;
    map.setMinZoom(6);
    if (!Number.isInteger(map.getZoom())) map.setView(map.getCenter(),Math.floor(map.getZoom()),{animate:false});
    const size = map.getSize();
    base = new naver.maps.Map(box,{center:center(),zoom:map.getZoom(),minZoom:6,maxZoom:19,
      size:new naver.maps.Size(Math.max(size.x,2),Math.max(size.y,2)),
      draggable:false,pinchZoom:false,scrollWheel:false,keyboardShortcuts:false,disableDoubleClickZoom:true,disableDoubleTapZoom:true,disableTwoFingerTapZoom:true,
      disableKineticPan:true,zoomControl:false,scaleControl:false,mapTypeControl:false,mapDataControl:false,
      logoControl:true,logoControlOptions:{position:naver.maps.Position.BOTTOM_LEFT}});
    map.attributionControl.setPrefix(false);
    document.body.classList.add("naver");
    ready = true;
    settle();
    map.on("move zoom",follow);
    map.on("moveend zoomend resize",settle);
  }
  window.navermap_authFailure = fallback;
  // 콜백은 naver 객체가 만들어지기 직전에 불릴 수 있어 다음 차례에 시작한다.
  window.naverMapReady = () => setTimeout(()=>{
    clearTimeout(limit);
    try { start(); } catch (error) { console.warn("네이버 지도 시작 실패",error); fallback(); }
  });
  const limit = setTimeout(fallback,8000);
  const script = document.createElement("script");
  script.src = "https://oapi.map.naver.com/openapi/v3/maps.js?ncpKeyId="+key+"&callback=naverMapReady";
  script.onerror = () => { clearTimeout(limit); fallback(); };
  document.head.append(script);
})();
