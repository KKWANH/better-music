# Windows 빌드 및 확장 프로그램 실기 테스트 가이드 (Plan & Guide)

## 1. 개요 및 환경 구성

이 문서는 Windows 환경에서 Better Music 확장 프로그램을 빌드하고, Chromium 기반 브라우저(Chrome, Edge, Brave 등)에 로드하여 실기 테스트를 진행하는 계획과 절차를 정리한다.

### 1.1 빌드 런타임 환경
- **Node.js**: v26.15.0 LTS (`fnm`을 통해 사용자 영역에 설치됨)
  - 실행 경로: `C:\Users\kwanhki\AppData\Roaming\fnm\aliases\default\node.exe` (User PATH 등록 완료)
- **Zip 유틸리티**: `scripts/build-extension.mjs`에 Windows 크로스 플랫폼 zip 로직 내장
  - Windows 기본 내장 `C:\Windows\System32\tar.exe` (bsdtar) 자동 감지하여 `.zip` 생성
  - 실패 시 PowerShell `Compress-Archive` 폴백

---

## 2. 빌드 실행 절차

### 2.1 프로덕션 빌드 (배포용)
```sh
npm run build
# 또는
node scripts/build-extension.mjs
```
- **산출물**:
  - `dist/extension/`: 브라우저 로드용 언팩 폴더
  - `dist/better-music-extension-0.1.1.zip`: Chrome Web Store 제출용 압축 파일

### 2.2 개발용 핫스왑 빌드 (Live Reload)
```sh
npm run dev
# 또는
node scripts/build-extension.mjs --dev
```
- **특징**: `manifest.json`에 `dev-reload.js`가 포함되며 `build-id.txt`를 주기적으로 확인하여, 새 빌드가 발생하면 브라우저 새로고침 없이 `theme.css`를 즉각 교체 주입함.

---

## 3. Windows 브라우저 로드 및 실기 테스트 계획

### 3.1 확장 프로그램 설치 (로드)
1. Chrome 또는 Edge 브라우저 실행.
2. 주소창에 확장 프로그램 관리 페이지 입력:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
3. 우측 상단의 **개발자 모드 (Developer mode)** 활성화.
4. **압축해제된 확장 프로그램을 로드합니다 (Load unpacked)** 버튼 클릭.
5. `C:\Projects\better-music\dist\extension` 디렉터리 선택.
6. 목록에 `Better Music — Liquid Glass for YouTube Music` 등록 확인.

### 3.2 단계별 기능 검증 체크리스트 (Verification Checklist)

| 번호 | 테스트 항목 | 검증 방법 및 기대 결과 | 합격 여부 |
|---|---|---|---|
| **T-01** | **툴바 팝업 토글** | 브라우저 툴바의 Better Music 아이콘 클릭 → 토글 스위치 On/Off 전환 정상 여부 확인 | [ ] |
| **T-02** | **토스트 알림** | 테마 켬 상태로 전환 시 페이지 우측 하단에 "Liquid Glass 켜짐" 알림 2.2초 표시 후 자동 소멸 | [ ] |
| **T-03** | **Pretendard 폰트** | 사이트 본문 및 카드 텍스트가 `Pretendard Variable`로 렌더링되는지 확인 (개발자도구 Computed Font 확인) | [ ] |
| **T-04** | **플로팅 플레이어 바** | 화면 하단 중앙에 떠 있는 캡슐형 플레이어 바(`max-width: 880px`, 블러 28px) 스타일 적용 여부 | [ ] |
| **T-05** | **대표색 추출 & 앰비언트** | 곡 재생 시 하단 앨범 아트의 대표색이 `html`의 `--ytmusic-album-color` 변수에 반영되고, 화면 상단에 4개의 블롭 배경이 부드럽게 흐르는지 확인 | [ ] |
| **T-06** | **포인터 패럴랙스** | 마우스 포인터 이동 시 `#lg-ambient` 블롭들이 반대 방향으로 패럴랙스 이동하고, 카드 호버 시 반사광 변수(`--lg-x`, `--lg-y`) 갱신 여부 | [ ] |
| **T-07** | **LP 회전 애니메이션** | 앨범/플레이리스트 페이지(`browse/FEmusic_library...`) 진입 → 재생 시작 시 앨범 커버가 LP 형태로 전환되어 4초/1회전 주기로 회전, 일시정지 시 정지 확인 | [ ] |
| **T-08** | **YTM DOM 충돌 방지** | 상단 검색창 드롭다운(`iron-dropdown`), 본문 스크롤 고정 요소가 깨짐 없이 정상 동작하는지 확인 | [ ] |
| **T-09** | **Live Dev Reload** | `npm run dev` 빌드 상태에서 `src/theme.css` 색상을 살짝 수정 후 재빌드 시, 탭 새로고침 없이 스타일 핫스왑 적용 확인 | [ ] |

---

## 4. 문제 발생 시 점검 사항 (Troubleshooting)

1. **앨범 색상이 반영되지 않을 때**:
   - `chrome://extensions`에서 Better Music 확장의 **서비스 워커 (Service Worker)** 검사를 열어 콘솔 로그 확인.
   - `background.js`의 `ALLOWED_ART_HOSTS`에 포함되지 않은 도메인에서 이미지를 로드하는지 확인 (`i.ytimg.com`, `lh3.googleusercontent.com`, `yt3.ggpht.com`).
2. **글꼴이 기본 폰트로 나올 때**:
   - CSP 차단이 아닌지 확인: `content.js`의 `loadFont()` 함수 내 `chrome.runtime.getURL('fonts/PretendardVariable.woff2')` fetch 성공 여부 확인.
