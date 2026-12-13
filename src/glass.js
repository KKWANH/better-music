// Better Music — Liquid Glass core (no framework, no build step)
// theme.css가 모양을 전부 담당하고, 이 파일은 움직임만 맡습니다.
//   1) 배경 빛 층(#lg-ambient)을 만들고 커서와 반대로 살짝 밀기
//   2) 커서가 올라간 요소에 좌표(--lg-x, --lg-y, --lg-px, --lg-py) 넘기기
//   3) 재생 중이면 html에 lg-playing 붙이기 (앨범 화면 LP 회전용)
//   4) 앨범 색(--ytmusic-album-color)을 html에 적용 (색 계산은 호출하는 쪽이 함)
// 확장 프로그램과 데스크톱 앱이 같은 파일을 씁니다: globalThis.BetterMusicGlass

(() => {
  if (globalThis.BetterMusicGlass) return;

  const AMBIENT_ID = 'lg-ambient';
  const PLAYING_CLASS = 'lg-playing';
  const ALBUM_VAR = '--ytmusic-album-color';

  // 커서 반응을 주는 요소들
  const TARGETS = [
    'ytmusic-two-row-item-renderer .image-wrapper',
    'ytmusic-responsive-list-item-renderer',
    'ytmusic-multi-row-list-item-renderer',
    'ytmusic-player-queue-item',
    'ytmusic-guide-entry-renderer tp-yt-paper-item',
    'ytmusic-app-layout > [slot="player-bar"]',
  ].join(', ');
  const ELEMENT_VARS = ['--lg-x', '--lg-y', '--lg-px', '--lg-py'];

  // 배경 색 덩어리마다 커서와 반대로 밀려나는 정도 (vmax)
  const PARALLAX = [3.5, -2.5, 4.5, -3];
  const MEDIA_EVENTS = ['play', 'playing', 'pause', 'ended', 'emptied'];

  let running = false;
  let lastEvent = null;
  let frame = 0;
  let current = null;
  let ambient = null;
  let blobs = [];

  const createAmbient = () => {
    if (document.getElementById(AMBIENT_ID)) return;
    ambient = document.createElement('div');
    ambient.id = AMBIENT_ID;
    ambient.setAttribute('aria-hidden', 'true');
    blobs = PARALLAX.map(() => {
      const blob = document.createElement('div');
      blob.className = 'lg-blob';
      ambient.appendChild(blob);
      return blob;
    });
    document.body.appendChild(ambient);
  };

  const removeAmbient = () => {
    ambient?.remove();
    ambient = null;
    blobs = [];
  };

  const findTarget = (node) => {
    if (!(node instanceof Element)) return null;
    const direct = node.closest(TARGETS);
    if (direct) return direct;
    // 카드의 제목 쪽에 올려도 그림이 반응하도록
    const card = node.closest('ytmusic-two-row-item-renderer');
    return card?.querySelector('.image-wrapper') ?? null;
  };

  const clearElement = (element) => {
    if (!element) return;
    for (const name of ELEMENT_VARS) element.style.removeProperty(name);
  };

  const update = () => {
    frame = 0;
    const event = lastEvent;
    if (!event) return;

    const nx = event.clientX / window.innerWidth - 0.5;
    const ny = event.clientY / window.innerHeight - 0.5;
    blobs.forEach((blob, index) => {
      const strength = PARALLAX[index] ?? 0;
      blob.style.translate = `${(-nx * strength).toFixed(2)}vmax ${(-ny * strength).toFixed(2)}vmax`;
    });

    const target = findTarget(event.target);
    if (target !== current) {
      clearElement(current);
      current = target;
    }
    if (!target) return;

    const rect = target.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    target.style.setProperty('--lg-x', `${x.toFixed(1)}px`);
    target.style.setProperty('--lg-y', `${y.toFixed(1)}px`);
    target.style.setProperty('--lg-px', (x / rect.width - 0.5).toFixed(3));
    target.style.setProperty('--lg-py', (y / rect.height - 0.5).toFixed(3));
  };

  const onPointerMove = (event) => {
    lastEvent = event;
    if (!frame) frame = requestAnimationFrame(update);
  };

  const onPointerLeaveWindow = () => {
    clearElement(current);
    current = null;
    for (const blob of blobs) blob.style.translate = '';
  };

  const syncPlaying = (media) => {
    if (!media) return;
    document.documentElement.classList.toggle(
      PLAYING_CLASS,
      !media.paused && !media.ended,
    );
  };

  // 미디어 이벤트는 위로 전파되지 않으므로 캡처 단계에서 받음
  const onMediaState = (event) => {
    if (event.target instanceof HTMLMediaElement) syncPlaying(event.target);
  };

  const whenBody = (fn) => {
    if (document.body) fn();
    else document.addEventListener('DOMContentLoaded', fn, { once: true });
  };

  const start = () => {
    if (running) return;
    running = true;
    whenBody(() => {
      if (!running) return;
      createAmbient();
      syncPlaying(document.querySelector('video'));
    });
    document.addEventListener('pointermove', onPointerMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', onPointerLeaveWindow);
    for (const name of MEDIA_EVENTS) {
      document.addEventListener(name, onMediaState, true);
    }
  };

  const stop = () => {
    if (!running) return;
    running = false;
    document.removeEventListener('pointermove', onPointerMove);
    document.documentElement.removeEventListener('pointerleave', onPointerLeaveWindow);
    for (const name of MEDIA_EVENTS) {
      document.removeEventListener(name, onMediaState, true);
    }
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    lastEvent = null;
    onPointerLeaveWindow();
    removeAmbient();
    document.documentElement.classList.remove(PLAYING_CLASS);
    document.documentElement.style.removeProperty(ALBUM_VAR);
  };

  // "r, g, b" 문자열. null이면 테마 기본색으로 돌아감
  const setAlbumColor = (rgb) => {
    if (!running) return;
    if (rgb) document.documentElement.style.setProperty(ALBUM_VAR, rgb);
    else document.documentElement.style.removeProperty(ALBUM_VAR);
  };

  globalThis.BetterMusicGlass = { start, stop, setAlbumColor };
})();
