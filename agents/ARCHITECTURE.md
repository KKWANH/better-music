# Better Music 아키텍처 및 데이터 흐름

## 1. 컴포넌트 구조

```
better-music/
├── src/                      # 독립 공유 코어 (프레임워크/빌드 불필요, Vanilla JS + CSS)
│   ├── theme.css             # 시각 스타일 전체 (레이아웃, 아크릴 글래스, 타이포, 애니메이션)
│   ├── glass.js              # 동작 엔진 (앰비언트 배경 생성, 포인터 좌표 추적, 재생 상태 감지)
│   ├── album-color.js        # 대표색 추출 알고리즘 (OffscreenCanvas + 12-bin HSL 클러스터링)
│   └── fonts/                # Pretendard Variable (로컬 번들 woff2)
├── extension/                # Chromium 브라우저 확장 프로그램 (Manifest V3 셸)
│   ├── manifest.json         # 확장 설정 (권한, content_scripts, background worker)
│   ├── background.js         # Service Worker (CORS 없는 이미지 fetch, CSP 우회 CSS 주입)
│   ├── content.js            # 페이지 주입 스크립트 (수명주기 제어, 폰트 로드, 앨범 감지)
│   ├── popup.html / .js      # 툴바 팝업 토글 인터페이스
│   └── dev-reload.js         # 개발 빌드 핫스왑 클라이언트
└── scripts/
    └── build-extension.mjs   # Node 18+ 기반 dist/ 번들링 및 zip 생성
```

## 2. 런타임 데이터 흐름 (Runtime Flow)

### 2.1 초기화 및 테마 주입
1. 사용자가 `music.youtube.com`에 진입하면 `content.js`와 `glass.js`가 `run_at: "document_start"` 시점에 실행된다.
2. `content.js`는 `chrome.storage.local`에서 `enabled` 상태(기본값 `true`)를 확인한다.
3. 테마 활성화 시:
   - `chrome.runtime.sendMessage({ type: 'theme', on: true })`를 `background.js`로 전송.
   - `background.js`는 `chrome.scripting.insertCSS`를 실행하여 대상 탭에 `theme.css`를 주입한다. (페이지 레벨 CSP를 우회).
   - `content.js`는 번들된 `fonts/PretendardVariable.woff2`를 `fetch()` 후 `FontFace` 객체로 직접 생성하여 `document.fonts.add()`로 등록한다.
   - `glass.start()`가 호출되어 최상단에 `#lg-ambient` DOM 레이어를 만들고, 미디어 이벤트(`play`, `pause` 등)를 캡처 단계에서 감시한다.

### 2.2 앨범 아트 대표색 추출 및 반영
1. `content.js`는 1.5초 주기 타이머 및 미디어 상태 변경 시 하단 재생바의 앨범 이미지 URL을 검사한다.
   - 셀렉터: `ytmusic-player-bar img.image, ytmusic-player-bar .thumbnail img`
2. URL이 변경되면 `background.js`로 `{ type: 'album-color', url }` 메시지를 전송한다.
3. `background.js`:
   - 허용 호스트(`i.ytimg.com`, `lh3.googleusercontent.com`, `yt3.ggpht.com`) 여부를 검증한다.
   - 최대 200개 크기의 LRU 메모리 캐시(`colorCache`)를 확인한다.
   - 캐시 미스 시 `fetch(url, { credentials: 'omit' })`로 이미지 Blob을 가져온다.
   - `BetterMusicAlbumColor(blob)`을 호출하여 24x24 `OffscreenCanvas` 상에서 12-bin HSL 클러스터링을 거쳐 대표 `r, g, b` 문자열을 반환한다.
4. `content.js`는 반환받은 색상을 `glass.setAlbumColor("r, g, b")`에 전달한다.
5. `glass.js`는 `document.documentElement`의 인라인 스타일로 `--ytmusic-album-color: r, g, b`를 등록한다.
6. `theme.css`는 CSS 상대 색상 문법(`hsl(from var(--ytmusic-album-color) ...)`)을 통해 4개의 블롭 배경색과 패널 틴트 색상을 자동으로 파생 렌더링한다.

### 2.3 포인터 반응 및 패럴랙스
1. 사용자가 마우스를 움직이면 `pointermove` 이벤트가 발생하고 `requestAnimationFrame`을 통해 1프레임당 1회 갱신된다.
2. 화면 중심 대비 마우스 위치 정규화 값(`nx`, `ny`: -0.5 ~ 0.5)을 계산하여 4개의 `#lg-ambient .lg-blob` 요소에 반대 방향 시차 이동(`PARALLAX` 배율 적용, `translate: Xvmax Yvmax`)을 적용한다.
3. 커서 아래 위치한 카드/행 요소(`findTarget()`)를 탐색하여 해당 엘리먼트에 `--lg-x`, `--lg-y`, `--lg-px`, `--lg-py` CSS 변수를 기록해 카드 표면 반사광을 연산한다.

## 3. 보안 및 샌드박스 경계 (Security & Boundaries)

| 컴포넌트 | 실행 컨텍스트 | 권한 및 제약 사항 |
|---|---|---|
| `content.js` | Isolated World (확장 프로그램 격리 컨텍스트) | DOM 직접 접근 가능. 단, 페이지 레벨 CORS 제약으로 외부 도메인 이미지 바이너리 읽기 불가 |
| `background.js` | Extension Service Worker | DOM 없음. `host_permissions` 덕분에 허용 도메인 이미지 fetch 및 `OffscreenCanvas` 이미지 연산 가능 |
| `theme.css` | Target Tab Document | `chrome.scripting.insertCSS`로 주입되어 인라인 스타일시트 CSP 제한 미적용 |
| `glass.js` | Isolated World | 페이지 전역 스코프(`globalThis.BetterMusicGlass`) 등록, DOM 리스너 등록 |
