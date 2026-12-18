import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import './styles.css';
import './interactions.css';
import './account.css';

const sampleRoutes = [
  { route_id: 'rain', duration_seconds: 1080, rain_seconds: 120, distance: '1.2 km' },
  { route_id: 'fast', duration_seconds: 840, rain_seconds: 360, distance: '950 m' },
];

const preferences = [
  { value: 'rain', icon: 'umbrella', symbol: '☂', title: '비 최대한 피하기', description: '강수 노출을 우선 줄여요' },
  { value: 'balanced', icon: 'balance', symbol: '◒', title: '적당히 균형 있게', description: '시간과 날씨를 함께 고려해요' },
  { value: 'fast', icon: 'fast', symbol: '↗', title: '가장 빠른 길', description: '이동 시간을 우선 줄여요' },
];

function CloudMark() {
  return <span className="brand-mark" aria-hidden="true"><svg viewBox="0 0 36 30"><path d="M10.3 24.5h15.2a7.3 7.3 0 0 0 .2-14.6 9.7 9.7 0 0 0-18.5 2.5 6.1 6.1 0 0 0 3.1 12.1Z"/><path d="m13 28-1.4 2M19 28l-1.4 2M25 28l-1.4 2"/></svg></span>;
}

function Header({ isAccount, user, onLogout }) {
  return <header className="topbar">
    <a className="brand" href={import.meta.env.BASE_URL} aria-label="WeatherWay 홈"><CloudMark/><span>weatherway</span></a>
    <nav className="main-nav" aria-label="주 메뉴"><a className={!isAccount ? 'nav-active' : undefined} href={`${import.meta.env.BASE_URL}#route`}>길찾기</a><a href={`${import.meta.env.BASE_URL}#saved`}>저장한 장소</a></nav>
    {user
      ? <button className="profile-button" type="button" onClick={onLogout} aria-label={user.nickname + ' 계정 로그아웃'}><span className="profile-avatar">나</span><span className="profile-label">{user.nickname} · 로그아웃</span></button>
      : <a className="profile-button" href="#login" aria-current={isAccount ? 'page' : undefined}><span className="profile-avatar">나</span><span className="profile-label">로그인</span><span className="chevron">⌄</span></a>}
  </header>;
}

const accountFields = [
  { name: 'username', label: '아이디', type: 'text', autoComplete: 'username', placeholder: '아이디를 입력하세요' },
  { name: 'password', label: '비밀번호', type: 'password', autoComplete: 'current-password', placeholder: '비밀번호를 입력하세요' },
  { name: 'name', label: '이름', type: 'text', autoComplete: 'name', placeholder: '이름을 입력하세요' },
  { name: 'nickname', label: '닉네임', type: 'text', autoComplete: 'nickname', placeholder: '닉네임을 입력하세요' },
  { name: 'phone', label: '전화번호', type: 'tel', autoComplete: 'tel', placeholder: '전화번호를 입력하세요' },
  { name: 'email', label: '이메일', type: 'email', autoComplete: 'email', placeholder: '이메일을 입력하세요' },
];

function AccountPage({ signup, onSignedUp, onLogin, notice }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [credentialError, setCredentialError] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const mismatch = signup && confirmation.length > 0 && password !== confirmation;
  const fields = signup ? accountFields : accountFields.slice(0, 2);

  async function handleSubmit(event) {
    event.preventDefault();
    if (busy || (signup && password !== confirmation)) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setCredentialError(false);
    setBusy(true);
    try {
      const response = await fetch('/api/auth/' + (signup ? 'signup' : 'login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      if (!signup && response.status === 401) {
        setCredentialError(true);
        return;
      }
      const data = await response.json();
      if (!response.ok) {
        setError(typeof data.detail === 'string' ? data.detail : '입력 정보를 확인해 주세요.');
        return;
      }
      if (signup) onSignedUp();
      else onLogin(data);
    } catch {
      setError('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
    } finally {
      setBusy(false);
    }
  }

  return <main className="account-page">
    <div className={`account-card${signup ? ' signup-card' : ''}`}>
      <a className="account-back" href={`${import.meta.env.BASE_URL}#route`}>← 길찾기로 돌아가기</a>
      <div className="account-heading"><span className="eyebrow">WEATHERWAY ACCOUNT</span><h1>{signup ? '회원가입' : '로그인'}</h1><p>{signup ? '새 계정에 사용할 정보를 입력해 주세요.' : '아이디와 비밀번호를 입력해 주세요.'}</p></div>
      <form className="account-form" onSubmit={handleSubmit} onChange={() => { setError(''); setCredentialError(false); }}>
        <div className="account-fields">{fields.map(({ name, label, type, autoComplete, placeholder }) => <React.Fragment key={name}><div className={`account-field account-field-${name}`}>
          <label htmlFor={`account-${name}`}>{label}</label>
          <input id={`account-${name}`} name={name} type={type} autoComplete={signup && name === 'password' ? 'new-password' : autoComplete} placeholder={placeholder} required minLength={signup && name === 'password' ? 8 : undefined} maxLength={name === 'password' ? 128 : name === 'username' ? 64 : name === 'phone' ? 40 : name === 'email' ? 254 : 100} aria-invalid={!signup && name === 'password' && credentialError ? true : undefined} aria-describedby={!signup && name === 'password' && credentialError ? 'login-error' : undefined} onChange={name === 'password' ? event => setPassword(event.target.value) : undefined} />
          {!signup && name === 'password' && credentialError && <span className="account-error" id="login-error" role="alert">아이디 및 비밀번호를 확인해주세요</span>}
        </div>{signup && name === 'password' && <div className="account-field account-field-confirm">
          <label htmlFor="account-confirm-password">비밀번호 확인</label>
          <input id="account-confirm-password" type="password" autoComplete="new-password" placeholder="비밀번호를 다시 입력하세요" required value={confirmation} onChange={event => setConfirmation(event.target.value)} aria-invalid={mismatch || undefined} aria-describedby={mismatch ? 'password-mismatch' : undefined} />
          {mismatch && <span className="account-error" id="password-mismatch" role="alert">비밀번호가 일치하지 않아요.</span>}
          {!mismatch && confirmation && <span className="account-match" role="status">비밀번호가 일치해요.</span>}
        </div>}</React.Fragment>)}</div>
        <button className="search-button account-submit" type="submit" disabled={busy}>{busy ? '처리 중' : signup ? '회원가입' : '로그인'} <span aria-hidden="true">→</span></button>
        {error && <p className="account-error" role="alert">{error}</p>}
        {notice && !error && !credentialError && <p className="account-notice" role="status">{notice}</p>}
      </form>
      <p className="account-switch">{signup ? '이미 계정이 있나요?' : '아직 계정이 없나요?'} <a href={signup ? '#login' : '#signup'}>{signup ? '로그인' : '회원가입'}</a></p>
    </div>
  </main>;
}

function RouteForm({ preference, onPreferenceChange }) {
  return <section className="panel search-panel" aria-labelledby="search-title">
    <div className="section-heading"><div><span className="eyebrow">WALK WITH THE WEATHER</span><h1 id="search-title">비를 피해 걷는 길</h1></div><span className="heading-weather" aria-hidden="true">☁</span></div>
    <p className="intro">출발지와 도착지를 입력하고, 오늘의 날씨를 고려한 경로를 살펴보세요.</p>
    <div className="place-fields">
      <div className="place-field"><span className="field-symbol start-symbol" aria-hidden="true"></span><div className="field-copy"><label htmlFor="origin">출발지</label><input id="origin" placeholder="어디에서 출발하나요?" /></div><button className="locate-button" type="button" aria-label="현재 위치 사용">◎</button></div>
      <div className="field-connector" aria-hidden="true"></div>
      <div className="place-field"><span className="field-symbol end-symbol" aria-hidden="true"></span><div className="field-copy"><label htmlFor="destination">도착지</label><input id="destination" placeholder="어디로 갈까요?" /></div></div>
    </div>
    <div className="preference-block"><div className="preference-title"><span>경로 선호</span><button className="info-button" type="button" aria-label="경로 선호 안내">i</button></div><div className="preference-options">
      {preferences.map(({ value, icon, symbol, title, description }) => <button key={value} className={`preference-option${preference === value ? ' selected' : ''}`} type="button" aria-pressed={preference === value} onClick={() => onPreferenceChange(value)}><span className={`option-icon ${icon}`} aria-hidden="true">{symbol}</span><span><strong>{title}</strong><small>{description}</small></span><span className="radio" aria-hidden="true"></span></button>)}
    </div></div>
    <button className="search-button" type="button"><span aria-hidden="true">⌕</span> 경로 찾아보기 <span aria-hidden="true">→</span></button>
    <p className="guest-note"><span aria-hidden="true">✦</span> 로그인 없이 바로 이용할 수 있어요</p>
  </section>;
}

function MapPanel({ selectedRoute }) {
  return <section className="map-panel" aria-label="경로 지도 미리보기">
    <div className="map-toolbar"><div className="map-location"><span className="location-dot"></span><span>대구 영남이공대학교 주변</span><span className="area-tag">시험 구역</span></div><button className="map-expand" type="button" aria-label="지도 확대">⛶</button></div>
    <div className="map-art" aria-hidden="true">
      <div className="map-grid"></div><div className="waterway waterway-one"></div><div className="waterway waterway-two"></div>
      <div className="park park-one"><span>공원</span></div><div className="park park-two"></div>
      <div className="road road-a"></div><div className="road road-b"></div><div className="road road-c"></div><div className="road road-d"></div><div className="road road-e"></div><div className="road road-f"></div>
      <div className="map-label label-school">영남이공대학교</div><div className="map-label label-market">남구 생활권</div><div className="map-label label-park">앞산순환로</div>
      <svg className="route-line" viewBox="0 0 800 560" preserveAspectRatio="none">{['rain', 'fast'].map(id => {
        const path = id === 'rain' ? 'M174 386 C205 357 230 374 259 345 S303 299 339 320 S390 354 422 308 S475 260 500 278 S551 295 575 248 S619 211 650 180' : 'M174 386 L290 352 L390 303 L485 270 L570 224 L650 180';
        return id === selectedRoute ? <g key={id}><path className="route-shadow" d={path}/><path className="route-stroke" d={path}/></g> : null;
      })}</svg>
      <span className="map-pin start-pin">A</span><span className="map-pin end-pin">B</span><div className="map-rain"><span>☂</span><strong>약한 비</strong><small>경로 주변</small></div>
    </div>
    <div className="map-legend"><span><i className="legend-route"></i>예상 보행 경로</span><span><i className="legend-rain">☂</i>강수 정보</span><span className="map-credit">지도 미리보기</span></div>
  </section>;
}

function ForecastCard() {
  return <section className="panel forecast-panel"><div className="panel-title"><div><span className="eyebrow">WEATHER CHECK</span><h2>걷는 동안 날씨</h2></div><span className="forecast-icon">☁</span></div><div className="forecast-main"><div><strong className="temperature">18°</strong><span className="weather-summary">흐리고 가끔 비</span></div><div className="rain-chance"><span>강수 확률</span><strong>40<span>%</span></strong></div></div><div className="forecast-foot"><span className="update-dot"></span>예보 정보 기준 <strong>오후 2:00</strong><span className="foot-divider">·</span> 대구 남구</div><div className="rain-timeline"><div className="timeline-label"><span>지금</span><span>30분 후</span><span>1시간 후</span></div><div className="timeline-track"><span className="timeline-progress"></span><i className="timeline-marker marker-one"></i><i className="timeline-marker marker-two"></i></div><div className="timeline-weather"><span>구름</span><span className="timeline-rain">약한 비</span><span>약한 비</span></div></div></section>;
}

function RoutePreview({ routes, selectedRoute, onRouteChange, error }) {
  return <section className="panel route-preview">
    <div className="route-preview-head"><div><span className="eyebrow">SUGGESTED ROUTE</span><h2>추천 경로</h2></div><span className="route-count">경로 {routes.length}개</span></div>
    {error && <p className="route-error" role="alert">{error}</p>}
    {routes.map((route, index) => <article key={route.route_id} className={'route-card ' + (index === 0 ? 'route-card-featured' : 'route-card-secondary') + (selectedRoute === route.route_id ? ' route-selected' : '')}>
      <button className="route-select" type="button" aria-label={route.route_id === 'rain' ? '비 노출이 적은 경로 선택' : '빠른 경로 선택'} aria-pressed={selectedRoute === route.route_id} onClick={() => onRouteChange(route.route_id)}></button>
      <div className="route-card-top"><span className={index === 0 ? 'route-badge' : 'route-alt'}>{index === 0 ? '추천' : route.route_id === 'fast' ? '빠른 경로' : '비 노출 적음'}</span><span className="route-time">도보 <strong>{Math.round(route.duration_seconds / 60)}분</strong></span><span className="route-distance">{route.distance}</span></div>
      <div className="route-details"><div><strong>{route.route_id === 'rain' ? '비 노출 적음' : '이동 시간 짧음'}</strong><span>예상 강수 구간 <b>{Math.round(route.rain_seconds / 60)}분</b></span></div><span className="rain-meter">{Array.from({ length: 5 }, (_, i) => <i key={i} className={route.route_id === 'rain' && i > 2 ? 'muted' : ''}></i>)}</span></div>
      {index === 0 && <div className="route-disclaimer">예보에 따라 실제 날씨는 달라질 수 있어요.</div>}
    </article>)}
  </section>;
}

function Dashboard() {
  const [preference, setPreference] = useState('rain');
  const [routes, setRoutes] = useState(sampleRoutes);
  const [selectedRoute, setSelectedRoute] = useState('rain');
  const [error, setError] = useState('');

  function changePreference(value) {
    setPreference(value);
    setSelectedRoute(value === 'fast' ? 'fast' : 'rain');
  }

  useEffect(() => {
    const controller = new AbortController();
    setError('');
    async function loadRanking() {
      try {
        const response = await fetch('/api/routes/rank', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: preference,
            candidates: sampleRoutes.map(({ route_id, duration_seconds, rain_seconds }) => ({ route_id, duration_seconds, rain_seconds })),
          }),
          signal: controller.signal,
        });
        if (!response.ok) throw new Error('Ranking request failed');
        const data = await response.json();
        if (controller.signal.aborted) return;
        const ranked = data.routes.map(item => ({ ...sampleRoutes.find(route => route.route_id === item.route_id), ...item }));
        setRoutes(ranked);
        setSelectedRoute(ranked[0]?.route_id ?? 'rain');
      } catch (err) {
        if (!controller.signal.aborted) setError('경로 순위를 불러오지 못했어요. 백엔드 서버를 확인해 주세요.');
      }
    }
    loadRanking();
    return () => controller.abort();
  }, [preference]);

  return <main className="page-content"><div className="page-heading"><div><span className="page-kicker">오늘도 가벼운 걸음</span><h2>날씨를 살피고, 편안하게 걸어요.</h2></div><span className="today-chip preview-chip">화면 미리보기 · 예시 정보</span></div><div className="dashboard-grid"><div className="left-column"><RouteForm preference={preference} onPreferenceChange={changePreference}/><ForecastCard/></div><div className="right-column"><MapPanel selectedRoute={selectedRoute}/><RoutePreview routes={routes} selectedRoute={selectedRoute} onRouteChange={setSelectedRoute} error={error}/></div></div><footer className="site-footer"><span>weatherway</span><span>예보는 참고 정보이며 실제 날씨와 다를 수 있어요.</span></footer></main>;
}

function App() {
  const [page, setPage] = useState(() => window.location.hash);
  const [user, setUser] = useState(null);
  const [notice, setNotice] = useState('');
  const [logoutError, setLogoutError] = useState('');
  useEffect(() => {
    const updatePage = () => setPage(window.location.hash);
    window.addEventListener('hashchange', updatePage);
    return () => window.removeEventListener('hashchange', updatePage);
  }, []);
  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/auth/me', { signal: controller.signal })
      .then(response => response.ok ? response.json() : null)
      .then(data => { if (!controller.signal.aborted) setUser(data); })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  function signedUp() {
    setNotice('회원가입이 완료됐어요. 로그인해 주세요.');
    window.location.hash = 'login';
  }

  function loginComplete() {
    window.location.assign(import.meta.env.BASE_URL);
  }

  async function logout() {
    setLogoutError('');
    try {
      const response = await fetch('/api/auth/logout', { method: 'POST' });
      if (!response.ok) throw new Error('Logout failed');
      setUser(null);
      window.location.assign(import.meta.env.BASE_URL);
    } catch {
      setLogoutError('로그아웃하지 못했어요. 다시 시도해 주세요.');
    }
  }

  const isAccount = page === '#login' || page === '#signup';
  return <div className="app-shell" id="home"><Header isAccount={isAccount} user={user} onLogout={logout}/>{logoutError && <p className="account-error" role="alert">{logoutError}</p>}{isAccount ? <AccountPage key={page} signup={page === '#signup'} onSignedUp={signedUp} onLogin={loginComplete} notice={page === '#login' ? notice : ''}/> : <Dashboard/>}</div>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
