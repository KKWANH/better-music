# [2026-12-15] Windows 환경 빌드 지원 및 실기 테스트 계획 수립

- **일자**: 2026-12-15
- **작업자 (AI / 모델)**: Devin (Gemini 3.8 Flash)
- **작업 브랜치**: `main`

---

## 1. 세션 목표
- Windows 환경에서 Node.js 부재 및 `zip` 유틸리티 부재로 빌드가 실패하던 문제를 해결하여 로컬 PC에서 즉시 빌드 가능하도록 환경과 스크립트 정비.
- Windows Chromium 브라우저에서 확장 프로그램을 언팩 로드하여 실제 YouTube Music에서 테스트할 수 있는 검증 계획서 수립.

## 2. 변경 범위 및 파일
| 구분 | 파일 경로 | 변경 요약 |
|---|---|---|
| 추가 | `package.json` | `npm run build`, `npm run dev` 스크립트 정의 및 엔진 버전 명시 |
| 수정 | `scripts/build-extension.mjs` | Windows 환경에서 `zip` 부재 시 `bsdtar`(`C:\Windows\System32\tar.exe`) 및 PowerShell 폴백 함수 구현 |
| 추가 | `agents/WINDOWS_TEST_GUIDE.md` | Windows 환경 빌드 및 Chromium 브라우저 실기 테스트 가이드/체크리스트 |
| 수정 | `agents/history/INDEX.md` | 신규 세션 기록 등록 |
| 환경 | User PATH | `fnm` 설치 및 Node v26.15.0 LTS 연동 (`~/.bashrc`, `~/.bash_profile`, Windows User PATH) |

## 3. 핵심 결정 사항 및 기술적 배경
1. **Windows 네이티브 ZIP 생성 지원**:
   - POSIX 환경과 달리 Windows에는 기본 `zip` 명령어가 없음.
   - `scripts/build-extension.mjs`에 `createZip` 헬퍼를 추가하여:
     - 1순위: 시스템 `zip` (Linux/macOS)
     - 2순위: Windows 10/11 기본 내장 `C:\Windows\System32\tar.exe -a -c -f` (bsdtar 기반, 슬래시 경로 보존)
     - 3순위: PowerShell `Compress-Archive` 폴백
2. **무의존성 유지**:
   - 외부 npm zip 라이브러리(archiver 등)를 추가하지 않고, OS 내장 바이너리를 활용하여 `src/`와 빌드 체인의 0-dependency 원칙 유지.

## 4. 검증 내역
- `npm run build` 실행 완료 (`dist/extension/` 및 `dist/better-music-extension-0.1.1.zip` 정상 생성).
- `npm run dev` 실행 완료 (`dev-reload.js` 및 `build-id.txt` 포함 확인).
- `unzip -l`을 통한 zip 내부 파일 무결성 및 경로(슬래시 구분) 검증 완료.

## 5. 다음 작업자 인수인계 (Open Items)
- [ ] Windows Chrome/Edge 브라우저에서 `dist/extension` 로드 후 `agents/WINDOWS_TEST_GUIDE.md` 체크리스트 항목 점검.
- [ ] 실제 음악 재생 시 하단 플레이어 바 및 LP 회전 애니메이션의 GPU 렌더링 프레임레이트 확인.
