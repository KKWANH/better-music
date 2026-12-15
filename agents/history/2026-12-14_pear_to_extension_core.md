# [2026-12-14] Pear Desktop 플러그인에서 독립 확장 프로그램/공유 코어로 분리

- **일자**: 2026-12-14
- **작업자 (AI / 모델)**: Claude 세션
- **작업 브랜치**: `main` (커밋 `540a5d1`, `a351573`, `73cb939`, `4055bd6`, `b26d9c8`, `48b8c96`, `8f5385f`, `5aed149`)
- **이전 상태**: Pear Desktop (`github.com/pear-devs/pear-desktop` 3.12.1)의 내부 플러그인 (`src/plugins/liquid-glass`)

---

## 1. 세션 목표
- Pear Desktop 빌드 의존성을 제거하고, Vanilla JS/CSS 기반의 독립 코어(`src/`)와 Chromium 확장 프로그램(`extension/`)으로 구조 개편.
- 향후 데스크톱 앱(Electron) 및 `earprint`(음악 청취 통계 서비스) 연동을 염두에 둔 공통 구조 확립.

## 2. 변경 범위 및 파일
| 구분 | 파일 경로 | 변경 요약 |
|---|---|---|
| 추가 | `src/theme.css` | 테마 스타일 전체 분리 (기존 `style.css` 1,207줄 기반) |
| 추가 | `src/glass.js` | 앰비언트 배경 생성, 패럴랙스, 커서 반응, 미디어 이벤트 감지 모듈화 |
| 추가 | `src/album-color.js` | OffscreenCanvas 기반 12-bin HSL 지배색 추출 알고리즘 구현 (기존 Pear album-color-theme 플러그인 대체) |
| 추가 | `src/fonts/PretendardVariable.woff2` | 로컬 폰트 번들링 (CSP 우회 로딩) |
| 추가 | `extension/*` | Chrome Manifest V3 셸 (`manifest.json`, `background.js`, `content.js`, `popup.html`, `popup.js`) |
| 추가 | `scripts/build-extension.mjs` | Node 18+ 내장 모듈 기반 무의존성 빌드 스크립트 |

## 3. 핵심 결정 사항 및 기술적 배경
1. **의존성 제로화**: 프레임워크나 런타임 번들러 없이 브라우저 표준 API(CSS 상대 색상, FontFace, OffscreenCanvas, createImageBitmap)만 활용.
2. **CSP 및 CORS 극복**:
   - 확장 프로그램 Content Script에서 앨범 이미지를 직접 fetch하면 CORS로 픽셀을 읽지 못하므로, Background Service Worker(`background.js`)에서 fetch 후 대표색 계산.
   - 외부 웹폰트 로딩 제한을 피하기 위해 확장 프로그램 번들 내 woff2를 `FontFace(..., buffer)`로 직접 등록.
   - `chrome.scripting.insertCSS`는 대상 페이지 CSP의 영향을 받지 않으므로 `theme.css`를 안정적으로 주입.
3. **Pear와 웹 DOM 차이 대응**:
   - 브라우저 환경에서 재생 버튼 위치, 본문 레이아웃, 사이드바 호버 스타일 차이를 발견하고 `theme.css`에서 웹 표준 DOM에 맞춰 조정.

## 4. 미해결 이슈 (당시 인수인계 사항)
- [ ] 썸네일/카드 위 재생 아이콘 정렬 상태 실화면 지속 점검.
- [ ] Firefox 빌드 지원 검토 (Manifest V2/V3 호환성).
- [ ] Chrome Web Store 정식 배포 준비.
- [ ] earprint 스크로블러 API 연동 설계 (음악 청취 통계 전송).
