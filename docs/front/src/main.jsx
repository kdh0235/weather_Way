import React from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';

function CloudMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 30"><path d="M10.3 24.5h15.2a7.3 7.3 0 0 0 .2-14.6 9.7 9.7 0 0 0-18.5 2.5 6.1 6.1 0 0 0 3.1 12.1Z"/><path d="m13 28-1.4 2M19 28l-1.4 2M25 28l-1.4 2"/></svg></span>;
}

function Header() {
  return <header className="topbar">
    <a className="brand" href="#home" aria-label="WeatherWay 홈"><CloudMark/><span>weatherway</span></a>
    <nav className="main-nav" aria-label="주 메뉴"><a className="nav-active" href="#route">길찾기</a><a href="#saved">저장한 장소</a></nav>
    <button className="profile-button" type="button"><span className="profile-avatar">나</span><span className="profile-label">로그인</span><span className="chevron">⌄</span></button>
  </header>;
}

function RouteForm() {
  return <section className="panel search-panel" aria-labelledby="search-title">
    <div className="section-heading"><div><span className="eyebrow">WALK WITH THE WEATHER</span><h1 id="search-title">비를 피해 걷는 길</h1></div><span className="heading-weather" aria-hidden="true">☁</span></div>
    <p className="intro">출발지와 도착지를 입력하고, 오늘의 날씨를 고려한 경로를 살펴보세요.</p>
    <div className="place-fields">
      <div className="place-field"><span className="field-symbol start-symbol" aria-hidden="true"></span><div className="field-copy"><label htmlFor="origin">출발지</label><input id="origin" placeholder="어디에서 출발하나요?" /></div><button className="locate-button" type="button" aria-label="현재 위치 사용">◎</button></div>
      <div className="field-connector" aria-hidden="true"></div>
      <div className="place-field"><span className="field-symbol end-symbol" aria-hidden="true"></span><div className="field-copy"><label htmlFor="destination">도착지</label><input id="destination" placeholder="어디로 갈까요?" /></div></div>
    </div>
    <div className="preference-block"><div className="preference-title"><span>경로 선호</span><button className="info-button" type="button" aria-label="경로 선호 안내">i</button></div><div className="preference-options">
      <button className="preference-option selected" type="button"><span className="option-icon umbrella">☂</span><span><strong>비 최대한 피하기</strong><small>강수 노출을 우선 줄여요</small></span><span className="radio"></span></button>
      <button className="preference-option" type="button"><span className="option-icon balance">◒</span><span><strong>적당히 균형 있게</strong><small>시간과 날씨를 함께 고려해요</small></span><span className="radio"></span></button>
      <button className="preference-option" type="button"><span className="option-icon fast">↗</span><span><strong>가장 빠른 길</strong><small>이동 시간을 우선 줄여요</small></span><span className="radio"></span></button>
    </div></div>
    <button className="search-button" type="button"><span aria-hidden="true">⌕</span> 경로 찾아보기 <span aria-hidden="true">→</span></button>
    <p className="guest-note"><span aria-hidden="true">✦</span> 로그인 없이 바로 이용할 수 있어요</p>
  </section>;
}

function MapPanel() {
  return <section className="map-panel" aria-label="경로 지도 미리보기">
    <div className="map-toolbar"><div className="map-location"><span className="location-dot"></span><span>대구 영남이공대학교 주변</span><span className="area-tag">시험 구역</span></div><button className="map-expand" type="button" aria-label="지도 확대">⛶</button></div>
    <div className="map-art" aria-hidden="true">
      <div className="map-grid"></div><div className="waterway waterway-one"></div><div className="waterway waterway-two"></div>
      <div className="park park-one"><span>공원</span></div><div className="park park-two"></div>
      <div className="road road-a"></div><div className="road road-b"></div><div className="road road-c"></div><div className="road road-d"></div><div className="road road-e"></div><div className="road road-f"></div>
      <div className="map-label label-school">영남이공대학교</div><div className="map-label label-market">남구 생활권</div><div className="map-label label-park">앞산순환로</div>
      <svg className="route-line" viewBox="0 0 800 560" preserveAspectRatio="none"><path className="route-shadow" d="M174 386 C205 357 230 374 259 345 S303 299 339 320 S390 354 422 308 S475 260 500 278 S551 295 575 248 S619 211 650 180"/><path className="route-stroke" d="M174 386 C205 357 230 374 259 345 S303 299 339 320 S390 354 422 308 S475 260 500 278 S551 295 575 248 S619 211 650 180"/></svg>
      <span className="map-pin start-pin">A</span><span className="map-pin end-pin">B</span><div className="map-rain"><span>☂</span><strong>약한 비</strong><small>경로 주변</small></div>
    </div>
    <div className="map-legend"><span><i className="legend-route"></i>예상 보행 경로</span><span><i className="legend-rain">☂</i>강수 정보</span><span className="map-credit">지도 미리보기</span></div>
  </section>;
}

function ForecastCard() {
  return <section className="panel forecast-panel"><div className="panel-title"><div><span className="eyebrow">WEATHER CHECK</span><h2>걷는 동안 날씨</h2></div><span className="forecast-icon">☁</span></div><div className="forecast-main"><div><strong className="temperature">18°</strong><span className="weather-summary">흐리고 가끔 비</span></div><div className="rain-chance"><span>강수 확률</span><strong>40<span>%</span></strong></div></div><div className="forecast-foot"><span className="update-dot"></span>예보 정보 기준 <strong>오후 2:00</strong><span className="foot-divider">·</span> 대구 남구</div><div className="rain-timeline"><div className="timeline-label"><span>지금</span><span>30분 후</span><span>1시간 후</span></div><div className="timeline-track"><span className="timeline-progress"></span><i className="timeline-marker marker-one"></i><i className="timeline-marker marker-two"></i></div><div className="timeline-weather"><span>구름</span><span className="timeline-rain">약한 비</span><span>약한 비</span></div></div></section>;
}

function RoutePreview() {
  return <section className="panel route-preview"><div className="route-preview-head"><div><span className="eyebrow">SUGGESTED ROUTE</span><h2>추천 경로</h2></div><span className="route-count">경로 2개</span></div><article className="route-card route-card-featured"><div className="route-card-top"><span className="route-badge">추천</span><span className="route-time">도보 <strong>18분</strong></span><span className="route-distance">1.2 km</span></div><div className="route-details"><div><strong>비 노출 적음</strong><span>예상 강수 구간 <b>2분</b></span></div><span className="rain-meter"><i></i><i></i><i></i><i className="muted"></i><i className="muted"></i></span></div><div className="route-disclaimer">예보에 따라 실제 날씨는 달라질 수 있어요.</div></article><article className="route-card route-card-secondary"><div className="route-card-top"><span className="route-alt">빠른 경로</span><span className="route-time">도보 <strong>14분</strong></span><span className="route-distance">950 m</span></div><div className="route-details"><div><strong>예상 강수 구간 <b>6분</b></strong><span>조금 더 빠른 경로예요</span></div><span className="rain-meter"><i></i><i></i><i></i><i></i><i></i></span></div></article></section>;
}

function App() {
  return <div className="app-shell" id="home"><Header/><main className="page-content"><div className="page-heading"><div><span className="page-kicker">오늘도 가벼운 걸음</span><h2>날씨를 살피고, 편안하게 걸어요.</h2></div><span className="today-chip preview-chip">화면 미리보기 · 예시 정보</span></div><div className="dashboard-grid"><div className="left-column"><RouteForm/><ForecastCard/></div><div className="right-column"><MapPanel/><RoutePreview/></div></div><footer className="site-footer"><span>weatherway</span><span>예보는 참고 정보이며 실제 날씨와 다를 수 있어요.</span></footer></main></div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
