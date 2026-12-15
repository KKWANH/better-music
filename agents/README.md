# Better Music — AI Agent Workspace

이 디렉토리는 여러 AI 에이전트(Devin, Claude, Cursor, Windsurf, Codex 등)와 개발자가 세션을 넘어 일관성 있게 협업하고 컨텍스트를 유지하기 위한 지식 베이스이자 작업 공간이다.

## 디렉토리 구성

```
agents/
├── README.md               # 에이전트 작업 공간 가이드 (본 문서)
├── ARCHITECTURE.md         # 런타임 데이터 흐름, 주입 시퀀스, 보안/샌드박스 경계
├── DESIGN_SYSTEM.md        # 모션 곡선, 지속시간, 간격, 타이포그래피, 주요 표면 규격
├── YTM_DOM_PITFALLS.md     # YouTube Music DOM 함정 및 예외 처리 가이드
├── STRATEGY.md             # 정책 준수, 오픈소스 및 상업화(earprint 연계) 전략
├── WINDOWS_TEST_GUIDE.md   # Windows 환경 빌드 및 브라우저 실기 테스트 계획/가이드
├── templates/
│   └── SESSION_RECORD.md   # 새 작업 세션 기록용 표준 템플릿
└── history/
    ├── INDEX.md            # 전체 작업 세션 목록
    ├── 2026-12-14_pear_to_extension_core.md
    ├── 2026-12-15_agent_framework_and_strategy.md
    └── 2026-12-15_windows_build_and_test.md
```

## 에이전트 협업 수칙

1. **작업 전**:
   - 루트의 `AGENTS.md`를 반드시 먼저 읽는다.
   - `agents/history/INDEX.md`에서 가장 최근 세션 기록을 확인하여 진행 상황과 잔여 이슈를 파악한다.
   - CSS 또는 레이아웃 수정 시 `agents/DESIGN_SYSTEM.md`와 `agents/YTM_DOM_PITFALLS.md`를 참조한다.
2. **작업 중**:
   - **의존성 추가 금지**: `src/` 코어는 프레임워크와 외부 런타임 의존성 없는 순수 Vanilla JS/CSS를 유지한다.
   - **주석 임의 삭제/추가 금지**: 기존 코드의 주석을 보존한다.
   - **YTM DOM 선택자 주의**: `#content` 등의 일반적인 ID를 넓게 선택하지 말고 직계 자식(`>`) 선택자를 쓴다.
3. **작업 후**:
   - `agents/templates/SESSION_RECORD.md`를 복사하여 `agents/history/YYYY-MM-DD_task_slug.md`를 작성한다.
   - `agents/history/INDEX.md`에 새로운 기록을 등록한다.
   - 변경 사항을 `git status`로 확인하고 검증을 완료한다.
