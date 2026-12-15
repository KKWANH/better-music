# Better Music Agent Instructions

이 파일은 Devin, Claude Code, Cursor, Windsurf 등 이 저장소에서 작업하는 모든 AI 에이전트의 공통 규칙이다.

## 1. 프로젝트 개요

Better Music은 YouTube Music(music.youtube.com)을 위한 Apple 스타일의 Liquid Glass 테마 및 상호작용 레이어다.
- **코어 (`src/`)**: 프레임워크와 외부 의존성이 없는 순수 Vanilla JS + CSS. 브라우저 확장과 향후 데스크톱 앱이 공유한다.
- **확장 셸 (`extension/`)**: Chromium 기반 브라우저를 지원하는 Manifest V3 확장 프로그램.
- **연계 서비스 (`earprint`)**: 청취 기록 통계 및 아카이빙 플랫폼(earprint.kwanho.dev)과의 스크로블링 연동 계획 중.

## 2. 필수 참조 문서 (`agents/`)

작업 시작 전 관련 문서를 반드시 확인한다:
- `agents/ARCHITECTURE.md`: 컴포넌트 간 통신, 주입 시퀀스, CORS/CSP 보안 경계
- `agents/DESIGN_SYSTEM.md`: 모션 커브, 토큰, 여백(4px 배수), 타이포그래피, 하단 플레이어 바 규격
- `agents/YTM_DOM_PITFALLS.md`: YouTube Music Polymer 섀도우 DOM 및 셀렉터 충돌 방지 규칙
- `agents/STRATEGY.md`: 플랫폼 정책 분석 및 오픈소스/상업화 로드맵
- `agents/WINDOWS_TEST_GUIDE.md`: Windows 환경 빌드 및 브라우저 실기 테스트 가이드
- `agents/history/INDEX.md`: 이전 작업 이력 및 세션 인수인계 기록

## 3. 핵심 아키텍처 불변식 (Invariants)

1. **무의존성 코어 원칙**:
   - `src/` 내부에는 번들러(Webpack, Vite 등)나 외부 라이브러리(npm 패키지)를 일절 도입하지 않는다.
   - 브라우저 표준 API(`FontFace`, `OffscreenCanvas`, CSS 상대 색상)만 사용한다.
2. **CORS / CSP 보안 경계 준수**:
   - 앨범 이미지 fetch는 Content Script에서 직접 수행하지 않고 `background.js`에 위임한다.
   - 테마 CSS는 `chrome.scripting.insertCSS`를 통해 주입하여 대상 페이지의 CSP 제약을 우회한다.
3. **DOM 셀렉터 안전성**:
   - 본문 타깃은 반드시 `ytmusic-app-layout > #content` 직계 자식을 쓴다(버튼 내부 `#content` 매칭 금지).
   - `iron-dropdown` 및 본문 `#content`에 `transform`을 적용하지 않는다(위치 계산 및 sticky 깨짐 방지).
4. **포인터 애니메이션 성능**:
   - 마우스 이동 처리는 반드시 `requestAnimationFrame` 단일 루프 안에서 처리하고 비동기 연산을 섞지 않는다.

## 4. 빌드 및 검증 (Verification)

```sh
# 확장 프로그램 번들링 (dist/extension/ 및 dist/better-music-extension-x.y.z.zip 생성)
node scripts/build-extension.mjs

# 개발용 핫스왑 빌드
node scripts/build-extension.mjs --dev
```
- 브라우저 실화면 검증: `chrome://extensions` → 개발자 모드 켜기 → `dist/extension` 또는 `extension/` 폴더를 '압축해제된 확장 프로그램을 로드합니다'로 로드 후 `music.youtube.com` 접속.

## 5. 다중 AI 협업 및 세션 기록 규칙

- **세션 시작 시**: `agents/history/INDEX.md`의 최신 이력과 미해결 항목(Open Items)을 먼저 확인한다.
- **세션 완료 시**: `agents/templates/SESSION_RECORD.md` 형식에 따라 `agents/history/YYYY-MM-DD_slug.md`를 작성하고 `agents/history/INDEX.md`에 등록한다.
- **주석 규칙**: 명시적 요청이 없는 한 기존 코드 주석을 삭제하거나 임의로 번역/추가하지 않는다.
