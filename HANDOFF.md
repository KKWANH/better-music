> **2026-12-15 업데이트** — 다중 AI 에이전트 협업 체계가 구축되었습니다.
> 프로젝트 공통 규칙은 `AGENTS.md`, 상세 아키텍처 및 디자인 시스템, 세션 이력은 `agents/` 디렉토리를 참고하세요.
> (본 문서는 이전 세션의 인수인계 기록으로 보존됩니다.)

> **2026-12-14 업데이트** — Pear 의존을 걷어냈습니다. 지금 구조는 README의 Layout 표를 보세요.
> 테마는 `src/theme.css`, 움직임은 `src/glass.js`, 앨범 색은 `src/album-color.js`(Pear의 album-color-theme 플러그인 대체),
> 1차 배포 형태는 `extension/`(Chrome 확장, MV3). 아래 Pear 빌드·설치 내용은 기록으로 남겨 둡니다(첫 커밋에 원본 플러그인 소스).

# 인수인계: Liquid Glass (Pear Desktop 플러그인) → earprint

이 메모는 다른 Claude 세션에서 만든 작업을 earprint 세션으로 넘기기 위한 것입니다. 같이 첨부한 `liquid-glass-plugin.zip`에 소스 전체가 들어 있습니다.

## 1. 한 줄 요약

YouTube Music 데스크톱 클라이언트 **Pear Desktop**(github.com/pear-devs/pear-desktop, 3.12.1, 커밋 `e41fbd3`)에 **Liquid Glass**라는 플러그인을 추가해 직접 빌드해 쓰고 있다. Apple 디자인 시스템 기준의 유리 테마, 앨범 색에서 뽑은 색으로 흐르는 배경, 앨범 화면의 돌아가는 LP가 들어 있다. 다음 목표는 이걸 **earprint와 합치는 것**이다.

## 2. 왜 플러그인인가

- Pear의 "테마 CSS 가져오기"만으로는 마우스 좌표, 재생 상태 같은 JS가 필요한 기능을 넣을 수 없다.
- 설치된 Pear에 외부 플러그인을 나중에 끼워 넣는 방법은 없다. 플러그인은 빌드할 때 묶여 들어간다. 그래서 소스에 넣고 직접 빌드한다.

## 3. 파일

`src/plugins/liquid-glass/` (Pear가 `src/plugins/*/index.ts`를 자동으로 찾음)

| 파일 | 줄 수 | 하는 일 |
|---|---|---|
| `index.ts` | 205 | 스타일시트 붙이기/떼기, Pretendard 글꼴 `<link>`, 배경 층 `#lg-ambient` 생성, 커서 좌표를 CSS 변수로 전달, 재생 중이면 `html.lg-playing` 붙이기 |
| `style.css` | 1207 | 테마 전체. 구역 번호(1~11)로 나뉨 |

`index.ts` 동작 요약
- `createPlugin({ name: () => 'Liquid Glass', restartNeeded: false, config: { enabled: false }, renderer: { start, stop } })`
- 스타일은 `new CSSStyleSheet()` + `document.adoptedStyleSheets`로 붙인다. 이 방식은 `@import`가 안 돼서 글꼴은 `<link>`로 따로 불러온다.
- 커서: `pointermove`를 `requestAnimationFrame`으로 묶어서 처리한다. 커서가 올라간 요소에 `--lg-x`, `--lg-y`(px)와 `--lg-px`, `--lg-py`(-0.5~0.5)를 넣는다. 배경 색 덩어리는 `translate`로 커서 반대쪽에 살짝 밀린다(시차 효과).
- 재생 상태: `play/playing/pause/ended/emptied`를 캡처 단계에서 받아서 `html.lg-playing`을 붙였다 뗀다.
- 앨범 색: Pear의 **앨범 컬러 기반 테마** 플러그인이 `--ytmusic-album-color`(r, g, b)를 넣어 주면, CSS가 상대 색 문법(`hsl(from …)`)으로 네 가지 색을 뽑는다.

## 4. 빌드·설치 (Apple Silicon)

리눅스에서 맥용으로 교차 빌드했다. dmg는 안 되고 zip만 된다. 아이콘은 Xcode의 actool이 필요해서 png로 대체했다.

```bash
# pnpm 12 이상 필요 (package.json engines)
pnpm install --frozen-lockfile
pnpm build
pnpm electron-builder --mac zip:arm64 -p never -c.mac.identity=null -c.mac.icon=assets/icon.png
# 결과: pack/YouTube Music-3.12.1-arm64-mac.zip
```

맥에 설치하기 (서명이 없어서 마지막 두 줄이 필수):
```bash
osascript -e 'quit app "YouTube Music"'; sleep 2
rm -rf "/Applications/YouTube Music.app"
unzip -oq ~/Downloads/Pear-Liquid-Glass-arm64-mac.zip -d /Applications
xattr -cr "/Applications/YouTube Music.app"
codesign --force --deep -s - "/Applications/YouTube Music.app"
```
최신 빌드가 들어갔는지 확인: `grep -ac "<새로 넣은 고유 문자열>" "/Applications/YouTube Music.app/Contents/Resources/app.asar"`. 예전에 zip을 풀기만 하고 교체가 안 돼서 옛날 빌드를 계속 쓴 일이 있었다.

그 뒤 앱 메뉴 **확장 → Liquid Glass**를 켠다. 예전에 Import한 테마 CSS는 꺼 둔다.

검사: `pnpm oxfmt --write src/plugins/liquid-glass`, `pnpm oxlint --type-aware src/plugins/liquid-glass`, `pnpm typecheck` 모두 통과한 상태다. 린트에서 `/`와 `-`를 괄호 없이 섞어 쓰면 에러가 나니 중간 변수로 나눈다.

## 5. 디자인 규칙 (사용자와 합의한 것)

**움직임 (모든 요소 공통, 섞어 쓰지 않기)**
- `--m-press` 0.18s(누름), `--m-base` 0.42s(색·밝기), `--m-move` 0.55s(위치·크기), `--m-scene` 0.9s(배경)
- 곡선: 색·투명도는 `--m-ease` `cubic-bezier(.25,.1,.25,1)`, 위치·크기는 `--m-move-ease` `cubic-bezier(.32,.72,0,1)`(튕김 없음)
- 사진(앨범 아트)은 틀 밖으로 확대하지 않는다. hover하면 틀 안에서만 4.5% 커지고, 틀 모양대로 잘린다.
- macOS처럼 버튼은 hover에 크기를 바꾸지 않고 밝아지기만 한다. 누르면 0.96배로 줄어든다.

**간격·모서리·글자**
- 간격은 4의 배수(`--sp-1`~`--sp-6`: 4·8·12·16·20·24)
- 모서리: 아트 8px, 패널 18px, 하단 바 24px, 버튼은 캡슐
- 글꼴: Pretendard → -apple-system → Apple SD Gothic Neo. 아이콘 내부(`yt-icon *`, `svg *`)는 제외한다.
- 크기: 섹션 제목 22px/700, 카드·목록 제목 13px/500, 보조 글자 12px/400, 버튼 13px/500(자간 -0.08px)
- 색: Apple 다크 모드 시스템 색(`--ap-label`, `--ap-label-2/3`, `--ap-fill-1~4`), 포인트 색 systemPink `#ff375f`

**구성**
- 상단 바: 맨 위에서는 투명하다. 스크롤하면 YouTube Music이 직접 켜는 64px 짙은 유리판이 나온다(불투명도는 YTM에 맡김). 사이드바 위는 덮지 않는다. 로고는 아이콘만 남겼다. 사이드바를 접으면 로고를 숨긴다.
- 검색창: 34px 캡슐, 본문 가운데, 폭 380px. 열리면(`[opened]`) 480px로 넓어진다. 제안 목록은 8px 아래 떨어진 둥근 유리 패널이다. 초점 테두리는 없다.
- 하단 바: 본문 가운데에 뜬 캡슐(최대 880px, 가장자리와 20px 간격)이다. 곡 색에 물들지 않게 `rgba(18,18,20,.86)`로 했다. 1280px 이하에서는 제목 칸을 우선한다. `html { scrollbar-gutter: stable }`로 재생 화면에서 바가 옆으로 밀리지 않게 했다.
- 목록 행·사이드바 항목: 뒤에 깔린 유리판(`::before`)이 서서히 떠오른다. 크기를 바꾸는 효과는 넣지 않는다(메뉴·체크 상자 위치가 틀어지므로).
- 앨범·플레이리스트 화면: 표지가 LP가 된다. 홈이 파인 판 가운데에 아트가 라벨로 들어가고, `html.lg-playing`일 때만 돈다(4s/회전). 빛 반사는 고정이다.
- 배경: `#lg-ambient`(화면 맨 위, `mix-blend-mode: screen`, 클릭 통과)에 앨범 색 네 가지 덩어리가 29~43초 주기로 흐른다. 커서를 따라다니던 빛은 사용자 요청으로 뺐다.

## 6. 해결하며 알게 된 함정

- `ytmusic-app-layout #content`라고 쓰면 썸네일 위 재생 버튼 안의 `#content`까지 잡힌다. 본문은 반드시 `ytmusic-app-layout > #content`로 쓴다.
- YTM의 `iron-dropdown`(메뉴 위치를 잡는 요소)에 transform 애니메이션을 넣으면 메뉴가 깨진다. 안쪽 `ytmusic-menu-popup-renderer`에만 넣는다.
- 본문 `#content`에 transform을 넣으면 sticky와 fixed 요소가 깨진다. opacity만 쓴다.
- 하단 바는 YTM이 바와 배경판(`#player-bar-background`)을 따로 그린다. 배경판은 숨기고 바 자체를 꾸민다.
- 진행 막대(`tp-yt-paper-slider`) 안에 비대칭 숨은 여백이 있다. `#sliderContainer`와 `.bar-container`의 margin/width를 0/100%로 고정한 뒤 바깥 위치를 잡는다.
- 가로 스크롤 막대는 `::-webkit-scrollbar`만으로 안 숨겨지는 곳이 있다(`scrollbar-width`가 우선). 둘 다 쓴다.
- 카드 hover 흰 테두리: `.ytSpecTouchFeedbackShapeStroke`와 `.yt-spec-touch-feedback-shape__stroke`(YTM 버전마다 이름이 다름).
- **Pear 안의 YTM과 일반 브라우저의 YTM은 화면 구조가 다르다.** 예: 카드 재생 버튼이 Pear에서는 가운데, 브라우저에서는 오른쪽 아래에 있다. 브라우저에서 잰 값이 Pear에서 틀릴 수 있다.
- 컴퓨터 제어로 YouTube Music 앱을 들여다보는 건 정책상 막혀 있다. 확인은 사용자 스크린샷에 의존했다.

## 7. 아직 열린 문제

- [ ] 썸네일·카드 위 재생 아이콘이 Pear에서만 20~27px 위로 쏠림. 마지막 빌드에서 재생 버튼 상자의 padding/margin/animation을 0으로 고정했지만 확인 전이다. 그래도 남으면 Pear에서 Liquid Glass를 끄고 비교해 원인을 가를 것.
- [ ] 마지막 빌드(타이포 22/13/12px, 섹션 간격 40px, 상단 판 사이드바 제외)의 실제 화면 리뷰
- [ ] 상단 ‹ › 버튼은 Pear의 **탐색** 확장이 넣은 것이다. 사용자가 원하면 그 확장을 끈다.
- [ ] Intel 맥 빌드는 아직 안 만들었다(`zip:x64`).

## 8. earprint와 합치기 (제안, 미정)

지금 earprint는 YouTube Music을 크롤링해서 통계를 낸다(earprint.kwanho.dev). 합치는 방향은 두 가지다.

1. **청취 기록 보내기 (스크로블)**: 플러그인이 곡이 바뀔 때마다 earprint API로 재생 기록을 보낸다. 크롤링보다 정확하고 즉시 반영된다.
   - 플러그인 쪽: `renderer`의 `onPlayerApiReady(api)`나 `videodatachange` 이벤트에서 videoId, 제목, 아티스트, 앨범, 길이, 시작 시각, 실제로 들은 시간을 모은다. 일정 비율 이상 들었을 때만 보낸다(Last.fm 기준: 절반 또는 4분).
   - 인증: earprint에서 발급한 개인 토큰을 플러그인 설정(`config`, `menu`)에 넣는다.
   - 참고: Pear에 이미 `scrobbler` 플러그인(Last.fm, ListenBrainz)이 있다. 그 구조를 그대로 따라 하면 된다.
2. **앱 안에서 earprint 보기**: 사이드바에 earprint 항목을 넣고, 누르면 통계 화면이 앱 안에서 열린다.

장기적으로 Pear에 의존하지 않는 독립 앱(Electron으로 music.youtube.com을 띄우고 이 테마와 스크립트를 넣는 방식)도 검토 중이다. 그렇게 되면 earprint 저장소 안에 두는 게 자연스럽다. 맥에서 Safari 엔진을 쓰는 Tauri는 구글 로그인이 막힐 위험이 있어서 Electron 쪽을 권했다.

**이 세션에서 할 일 후보**
1. earprint의 현재 데이터 모델과 수집 방식을 보고, 스크로블 API 설계(엔드포인트, 인증, 중복 처리)
2. 플러그인에 earprint 전송 기능 추가 + 설정 메뉴
3. 위 7번의 열린 문제 이어서 처리
