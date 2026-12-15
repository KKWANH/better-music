# Better Music 로드맵 및 정책/사업화 전략 (Strategy & Business Model)

## 1. Google 및 YouTube 정책 분석 (Legal & Technical Constraints)

### 1.1 YouTube 이용약관(ToS) 및 개발자 정책
- **서비스 수정 및 스크래핑 금지 (ToS 제4조)**: 서비스의 직접적 변형, 다운로드/복제, 자동화된 스크래핑 금지.
- **광고 차단(Ad-block) 금지**: YouTube 비즈니스 모델(광고)을 방해하거나 우회하는 소프트웨어는 즉각적인 차단 및 스토어 퇴출 대상.
- **핵심 판정**: Better Music은 광고를 차단하거나 오디오 스트림을 리핑(Ripping)하지 않는 순수 **클라이언트 측 CSS/DOM 스타일링 확장 프로그램**이다. Stylus, Dark Reader, Enhancer for YouTube와 동일한 범주로, 크롬 웹스토어(CWS) 개발자 정책상 합법적이며 배포 승인이 가능하다.
- **브랜딩 주의사항**: 스토어 등록 시 "YouTube" 상표를 직접 도용하면 거절된다.
  - 잘못된 이름: `YouTube Music Liquid Glass`, `Better YouTube Music`
  - 올바른 이름: `Better Music — Liquid Glass for YouTube Music™` (면책 조항 명시: *Not affiliated with Google LLC or YouTube*)

### 1.2 Google 로그인 및 임베디드 웹뷰 제약
- Google은 보안 정책(OAuth / Embedded Browser Restrictions)으로 인해 CEF, WebView2, Electron 웹뷰 등 비표준 임베디드 환경에서 구글 계정 로그인을 차단(`disallowed_useragent`)한다.
- Electron 기반 YTM 독립 앱(Pear Desktop 등)이 User-Agent 위장으로 임시 회피하고 있으나 영구적이지 않다.
- 반면 브라우저 확장 프로그램은 **사용자가 정식 브라우저(Chrome, Edge 등)에서 로그인한 정규 세션을 그대로 공유**하므로 로그인 탈락 및 Widevine DRM 재생 실패 문제가 전혀 없다.

---

## 2. 배포 채널별 타당성 분석 (확장 vs 웹 vs 데스크톱 앱)

| 구분 | 1. 브라우저 확장 프로그램 | 2. 독립 웹 서비스 (Standalone Web) | 3. 데스크톱 앱 (Electron / Tauri) |
|---|---|---|---|
| **동작 구조** | `music.youtube.com` 위에 CSS/JS 레이어 주입 | 자체 웹 도메인에서 YouTube 음원을 재생/임베드 | Electron 셸 안에 YTM 웹을 띄우고 `src/` 주입 |
| **법적 리스크** | **최소** (합법적인 클라이언트 튜닝) | **치명적 (서비스 불가)** (YouTube API 약관 위반 및 저작권 침해로 즉시 차단) | **중간** (개인 오픈소스는 묵인되나 상용화 시 상표권/약관 위반 타깃) |
| **로그인 / DRM** | **100% 보장** (기존 브라우저 세션 승계) | **연동 불가** (개인 라이브러리 접근 불가) | **불안정** (Google 로그인 차단 주기적 우회 필요) |
| **유지보수 비용** | **최저** (YTM DOM 변경 대응만 필요) | **감당 불가** (스트리밍 프록시 인프라 비용) | **높음** (OS별 패키징, 서명, 업데이트 관리) |
| **전략적 포지션** | **메인 배포 채널 & 사용자 유입구** | **독자 웹 플레이어는 기각, 분석 웹(earprint)으로 전환** | **선택적 보조 수단 (초경량 미니 컨트롤러)** |

---

## 3. 오픈소스 발전 및 상업화 전략 (하이브리드 프리미엄 모델)

### 3.1 코어(확장 프로그램)의 오픈소스(MIT) 전략
- **역할**: 사용자 신뢰 확보, 바이럴 확대, 유지보수 분산.
- **오픈소스 유지 이유**:
  1. 확장 프로그램은 사용자의 구글 계정 세션과 DOM을 다루므로, 투명한 오픈소스 코드가 아니면 악성코드 의심으로 유저 유입이 급감한다.
  2. YouTube의 수시 UI 변경에 대응하려면 커뮤니티의 버그 리포트와 빠른 PR 기여가 필수적이다.
  3. Chrome Web Store 및 Firefox Add-ons 무료 릴리스를 통해 '무료 고품질 테마'로서 전 세계 YouTube Music 유저들을 유입시키는 최상위 퍼널(Top-of-Funnel) 역할을 한다.

### 3.2 상업화: 독자 가치 기반 SaaS 연계 (`earprint` 생태계)
확장 프로그램 자체를 유료화하는 것은 우회가 쉽고 구글 정책 리스크를 키운다. 대신 **"확장은 무료로 배포하고, 고유 가치를 제공하는 earprint 클라우드 서비스를 구독형으로 판매"**하는 검증된 비즈니스 모델을 취한다 (Last.fm, Stats.fm for Spotify 모델).

```
[ Better Music 확장 프로그램 (Free, Open Source) ]
   │
   │ 1) 음악 청취 이벤트 실시간 감지 (50% 이상 재생 시)
   ▼
[ earprint 스크로블링 API (earprint.kwanho.dev) ]
   │
   ├── Free Tier: 기본 청취 기록 보관, 주간 통계
   └── Pro Tier (유료 구독 / 연간 패스):
         - 심층 데이터 분석 (시간대별 취향, 완독률/스킵률, 아티스트 맵)
         - 노션 / 깃허브 / 블로그용 실시간 재생 글래스 위젯
         - Spotify ↔ YouTube Music 플레이리스트 양방향 마이그레이션/동기화
         - Better Music 설정 클라우드 동기화 (기기 간 프리셋 공유)
```

### 3.3 데스크톱 컴패니언 앱의 현실적 접근
- 무거운 풀 Electron 클라이언트 대신, **macOS 메뉴바 / Windows 시스템 트레이에 상주하는 초경량 '미니 플레이어 (Mini Player)'**를 제공.
- 브라우저의 Better Music 확장과 로컬 통신(WebSocket 또는 Native Messaging)하여 현재 재생 곡 정보를 받아 바탕화면에 플로팅 글래스 컨트롤러를 띄워준다.
- 이 미니 플레이어를 독립 유틸리티로 Gumroad 등에서 원타임 구매(소액)로 제공하거나 earprint Pro 구독자에게 제공할 수 있다.

---

## 4. 단계별 실행 로드맵 (Action Plan)

### Phase 1: 확장 프로그램 완성 및 스토어 정식 배포 (1~2개월)
- [ ] Chrome Web Store 배포용 패키징 및 스토어 심사 통과 (상표권 가이드 준수).
- [ ] Edge Add-ons 및 Firefox(MV2/MV3 호환) 멀티 브라우저 지원.
- [ ] 설정 팝업 고도화 (블러 강도, 앰비언트 배경 속도, LP 회전 On/Off 토글).

### Phase 2: earprint 연계 및 데이터 인프라 구축 (3~4개월)
- [ ] `extension/background.js`에 earprint 스크로블링 모듈 추가 (인증 토큰 기반).
- [ ] 곡 재생 시간 추적 및 스크로블 조건(4분 또는 50% 이상 재생) 충족 시 earprint API 호출.
- [ ] earprint 웹 서비스(earprint.kwanho.dev)에서 Better Music 연동 사용자 전용 대시보드 오픈.

### Phase 3: Pro 기능 수익화 및 데스크톱 컴패니언 런칭 (5~6개월)
- [ ] earprint Pro 유료 플랜 런칭 (연간 구독 / 평생 라이선스).
- [ ] 메뉴바/시스템 트레이 전용 Liquid Glass 미니 플레이어 릴리스.
- [ ] 커뮤니티(GitHub Discussions, Reddit r/YoutubeMusic) 대상 바이럴 마케팅 전개.
