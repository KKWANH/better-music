# [2026-12-15] AI 에이전트 협업 체계 구축 및 프로젝트 방향성/정책 전략 수립

- **일자**: 2026-12-15
- **작업자 (AI / 모델)**: Devin (Gemini 3.8 Flash)
- **작업 브랜치**: `main`
- **목표**:
  1. 프로젝트 기술 아키텍처 및 기원 상세 분석
  2. 다중 AI 에이전트(Devin, Claude, Cursor, Windsurf 등)가 세션 간 충돌 없이 협업할 수 있는 `AGENTS.md` 및 `agents/` 히스토리 체계 구축
  3. YouTube/구글 정책을 준수하며 오픈소스 발전 및 상업화를 달성하기 위한 전략적 로드맵 수립

---

## 1. 세션 목표
- 단일 임시 문서(`HANDOFF.md`)에 의존하던 지식 인수인계 구조를 영구적인 다중 에이전트 협업 구조(`AGENTS.md`, `agents/*`)로 체계화.
- YouTube Music의 서비스 약관(ToS), 크롬 웹스토어(CWS) 정책, Google OAuth/Widevine 제약 조건을 바탕으로 배포 모델(확장 vs 웹 vs 앱) 및 수익화 모델(Freemium / earprint 연계) 타당성 검토.

## 2. 변경 범위 및 파일
| 구분 | 파일 경로 | 변경 요약 |
|---|---|---|
| 추가 | `AGENTS.md` | 루트 에이전트 규칙 (작업 수칙, 빌드/검증 방법, 설계 불변식) |
| 추가 | `agents/README.md` | 에이전트 협업 가이드 및 디렉토리 구조 설명 |
| 추가 | `agents/ARCHITECTURE.md` | 런타임 데이터 흐름, 주입 시퀀스, 보안/샌드박스 경계 분석 |
| 추가 | `agents/DESIGN_SYSTEM.md` | 모션 토큰, 곡선, 간격, 타이포그래피, 주요 컴포넌트 규격 정형화 |
| 추가 | `agents/YTM_DOM_PITFALLS.md` | Polymer 섀도우 DOM 셀렉터 충돌 및 스타일 함정 가이드 |
| 추가 | `agents/templates/SESSION_RECORD.md` | 세션 기록 표준 템플릿 |
| 추가 | `agents/history/INDEX.md` | 에이전트 작업 히스토리 타임라인 색인 |
| 추가 | `agents/history/2026-12-14_pear_to_extension_core.md` | Pear 분리 당시 Claude 세션 히스토리 보존 |
| 추가 | `agents/history/2026-12-15_agent_framework_and_strategy.md` | 이번 세션 기록 |
| 수정 | `HANDOFF.md` | 신규 `agents/` 구조로의 참조 포인터 추가 및 정리 |

## 3. 핵심 결정 사항 및 기술적 배경
1. **에이전트 규칙 표준화**:
   - Devin, Cursor, Windsurf, Claude Code 등이 공통으로 인식하는 `AGENTS.md`를 루트에 배치.
   - 불필요한 의존성(npm 번들러 등) 추가를 엄격히 금지하고, Vanilla JS/CSS의 경량성을 코어 불변식으로 확정.
2. **도메인 지식의 분리 보관**:
   - 디자인 규칙(`DESIGN_SYSTEM.md`), DOM 함정(`YTM_DOM_PITFALLS.md`), 런타임 구조(`ARCHITECTURE.md`)를 각각 분리하여 에이전트가 작업 시 필요한 컨텍스트만 집중 로드할 수 있도록 모듈화.
3. **방향성 전략 수립**:
   - 독립 웹 플레이어 형태는 Google ToS 및 저작권 침해 리스크로 제외.
   - Core(확장 프로그램)는 오픈소스(MIT)로 CWS에 배포하여 신뢰도와 사용자 기반을 확보.
   - 상업화는 `earprint` 클라우드(청취 기록 통계/분석 SaaS)와의 하이브리드 연동(Freemium) 모델로 채택.

## 4. 검증 내역
- 파일 무결성 및 링크 확인.
- 프로젝트 전체 구조 검토 및 `git status` 확인.

## 5. 다음 작업자 인수인계 (Open Items)
- [ ] Chrome Web Store 업로드를 위한 번들 생성 및 매니페스트 아이콘/설명 점검.
- [ ] Firefox 지원을 위한 브라우저 API 호환성 레이어 점검 (`chrome.*` vs `browser.*`).
- [ ] `earprint` 스크로블링 전송용 백그라운드 이벤트 리스너 추가 (`onMediaState` -> background message).
