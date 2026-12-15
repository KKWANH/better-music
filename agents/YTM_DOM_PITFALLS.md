# YouTube Music DOM 함정 및 예외 처리 가이드

YouTube Music(이하 YTM)은 Polymer/Web Component 기반의 복잡한 섀도우/라이트 DOM 구조를 사용한다. CSS 작성 시 실수하기 쉬운 알려진 함정과 해결책을 기록한다.

## 1. 셀렉터 충돌 및 상속 문제

### 1.1 본문 컨테이너 `#content` 충돌
- **문제**: `ytmusic-app-layout #content`로 작성하면 썸네일 위의 작은 재생 버튼 내부 템플릿의 `#content`까지 매칭되어 버튼 레이아웃이 붕괴된다.
- **해결**: 반드시 직계 자식 결합자(`>`)를 사용하여 `ytmusic-app-layout > #content`로 한정한다.

### 1.2 `iron-dropdown` 메뉴 위치 어긋남
- **문제**: 드롭다운 컨테이너인 `iron-dropdown`에 `transform` 애니메이션이나 이동을 부여하면 뷰포트 내 절대 좌표 계산이 어긋나 팝업 메뉴가 엉뚱한 위치에 뜬다.
- **해결**: `iron-dropdown`은 그대로 두고, 내부 자식인 `ytmusic-menu-popup-renderer`에만 트랜지션 및 스타일을 적용한다.

### 1.3 `#content`에 `transform` 적용 시 sticky / fixed 파괴
- **문제**: 본문 영역 `#content`에 `transform`을 부여하면 하위의 `position: sticky` 및 `position: fixed` 요소의 기준 컨테이닝 블록이 바뀌어 스크롤 고정 요소가 깨진다.
- **해결**: 레이아웃 페이드 효과에는 오직 `opacity`만 사용하고 `transform`은 적용하지 않는다.

## 2. 플레이어 바 및 슬라이더 제어

### 2.1 플레이어 바 이중 배경
- **문제**: YTM은 플레이어 바 영역(`[slot="player-bar"]`)과 별도의 `#player-bar-background` 요소를 이중으로 그린다.
- **해결**: `#player-bar-background`는 숨김(`display: none` 또는 투명화) 처리하고, 실제 플레이어 컨테이너 자체에 플로팅 캡슐 스타일과 블러를 적용한다.

### 2.2 재생 진행바 슬라이더(`tp-yt-paper-slider`) 숨은 여백
- **문제**: 슬라이더 내부 요소(`tp-yt-paper-slider`)에 비대칭 마진과 기본 너비 계산이 포함되어 있어 캡슐 바깥으로 삐져나가거나 정렬이 틀어진다.
- **해결**: `#sliderContainer`와 `.bar-container`의 `margin`을 0으로, `width`를 100%로 강제 리셋한 뒤 상위 래퍼에서 패딩을 제어한다.

## 3. 브라우저 및 플랫폼 호환성

### 3.1 스크롤바 숨김
- **문제**: 가로 스크롤 캐러셀에서 `::-webkit-scrollbar`만 지정하면 최신 Chromium 또는 엔진 버전에 따라 스크롤바가 노출된다.
- **해결**: `scrollbar-width: none`과 `::-webkit-scrollbar { display: none }`을 반드시 함께 선언한다.

### 3.2 터치 피드백 흰색 스트로크 클래스 파편화
- **문제**: YTM 업데이트 버전에 따라 카드 호버/터치 피드백 스트로크 클래스명이 다르게 사용된다.
- **해결**: `.ytSpecTouchFeedbackShapeStroke`와 `.yt-spec-touch-feedback-shape__stroke`를 모두 선언하여 투명화한다.

### 3.3 데스크톱 앱(Pear)과 브라우저 DOM 차이
- **문제**: Pear Desktop 내부의 임베디드 웹뷰와 일반 브라우저(Chrome/Edge)의 YTM은 렌더링되는 DOM 트리 및 재생 버튼 배치(중앙 vs 우측 하단)가 일부 다르다.
- **해결**: 현재는 브라우저 확장 프로그램이 기준이므로 웹 표준 DOM을 최우선으로 검증한다.
