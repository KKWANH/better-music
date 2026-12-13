// Liquid Glass: Apple 디자인 시스템 기준의 유리 테마
// - 모양은 전부 style.css. 이 파일은
//   1) 스타일시트와 글꼴을 붙였다 떼고
//   2) 화면 맨 위에 배경 빛 층(#lg-ambient)을 만들어 커서에 따라 움직이고
//   3) 커서가 올라간 요소에 좌표(--lg-x, --lg-y, --lg-px, --lg-py)를 넘기고
//   4) 재생 중이면 html에 lg-playing을 붙입니다 (앨범 화면 LP 회전용)

import { createPlugin } from '@/utils';

import style from './style.css?inline';

const FONT_LINK_ID = 'liquid-glass-font';
const FONT_URL =
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css';
const AMBIENT_ID = 'lg-ambient';
const PLAYING_CLASS = 'lg-playing';

// 커서 반응을 주는 요소들
const TARGETS = [
  'ytmusic-two-row-item-renderer .image-wrapper',
  'ytmusic-responsive-list-item-renderer',
  'ytmusic-player-queue-item',
  'ytmusic-guide-entry-renderer tp-yt-paper-item',
  'ytmusic-app-layout > [slot="player-bar"]',
].join(', ');

const ELEMENT_VARS = ['--lg-x', '--lg-y', '--lg-px', '--lg-py'] as const;

// 배경 색 덩어리마다 커서와 반대로 밀려나는 정도 (vmax). 앞쪽 덩어리일수록 크게
const PARALLAX = [3.5, -2.5, 4.5, -3] as const;

let lastEvent: PointerEvent | null = null;
let frame = 0;
let current: HTMLElement | null = null;
let ambient: HTMLDivElement | null = null;
let blobs: HTMLDivElement[] = [];

const createAmbient = () => {
  if (document.getElementById(AMBIENT_ID)) return;
  ambient = document.createElement('div');
  ambient.id = AMBIENT_ID;
  ambient.setAttribute('aria-hidden', 'true');
  blobs = PARALLAX.map(() => {
    const blob = document.createElement('div');
    blob.className = 'lg-blob';
    ambient?.appendChild(blob);
    return blob;
  });
  document.body.appendChild(ambient);
};

const removeAmbient = () => {
  ambient?.remove();
  ambient = null;
  blobs = [];
};

const findTarget = (node: EventTarget | null): HTMLElement | null => {
  if (!(node instanceof Element)) return null;
  const direct = node.closest<HTMLElement>(TARGETS);
  if (direct) return direct;
  // 카드의 제목 쪽에 올려도 그림이 반응하도록
  const card = node.closest('ytmusic-two-row-item-renderer');
  return card?.querySelector<HTMLElement>('.image-wrapper') ?? null;
};

const clearElement = (element: HTMLElement | null) => {
  if (!element) return;
  for (const name of ELEMENT_VARS) element.style.removeProperty(name);
};

const update = () => {
  frame = 0;
  const event = lastEvent;
  if (!event) return;

  // 배경: 색 덩어리가 커서 반대쪽으로 살짝 밀림
  const viewX = event.clientX / window.innerWidth;
  const viewY = event.clientY / window.innerHeight;
  const nx = viewX - 0.5;
  const ny = viewY - 0.5;
  blobs.forEach((blob, index) => {
    const strength = PARALLAX[index] ?? 0;
    const shiftX = -nx * strength;
    const shiftY = -ny * strength;
    blob.style.translate = `${shiftX.toFixed(2)}vmax ${shiftY.toFixed(2)}vmax`;
  });

  // 요소: 떠난 요소는 원래대로, 새 요소에는 커서 좌표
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
  const ratioX = x / rect.width;
  const ratioY = y / rect.height;
  target.style.setProperty('--lg-x', `${x.toFixed(1)}px`);
  target.style.setProperty('--lg-y', `${y.toFixed(1)}px`);
  target.style.setProperty('--lg-px', (ratioX - 0.5).toFixed(3));
  target.style.setProperty('--lg-py', (ratioY - 0.5).toFixed(3));
};

const onPointerMove = (event: PointerEvent) => {
  lastEvent = event;
  // 화면을 한 번 그릴 때 한 번만 계산
  if (!frame) frame = requestAnimationFrame(update);
};

const onPointerLeaveWindow = () => {
  clearElement(current);
  current = null;
  for (const blob of blobs) blob.style.translate = '';
};

// 재생 상태: 미디어 이벤트는 위로 전파되지 않으므로 캡처 단계에서 받음
const onMediaState = (event: Event) => {
  if (!(event.target instanceof HTMLMediaElement)) return;
  const playing = !event.target.paused && !event.target.ended;
  document.documentElement.classList.toggle(PLAYING_CLASS, playing);
};
const MEDIA_EVENTS = ['play', 'playing', 'pause', 'ended', 'emptied'] as const;

export default createPlugin({
  name: () => 'Liquid Glass',
  description: () =>
    'Apple-style glass theme with living background, pointer light, card tilt and a spinning record on album pages',
  restartNeeded: false,
  config: {
    enabled: false,
  },
  renderer: {
    styleSheet: null as CSSStyleSheet | null,

    async start() {
      this.styleSheet = new CSSStyleSheet();
      await this.styleSheet.replace(style);
      document.adoptedStyleSheets = [
        ...document.adoptedStyleSheets,
        this.styleSheet,
      ];

      // 만들어 붙인 스타일시트는 @import를 못 쓰므로 글꼴은 link로
      if (!document.getElementById(FONT_LINK_ID)) {
        const link = document.createElement('link');
        link.id = FONT_LINK_ID;
        link.rel = 'stylesheet';
        link.href = FONT_URL;
        document.head.appendChild(link);
      }

      createAmbient();

      document.addEventListener('pointermove', onPointerMove, {
        passive: true,
      });
      document.documentElement.addEventListener(
        'pointerleave',
        onPointerLeaveWindow,
      );

      for (const name of MEDIA_EVENTS) {
        document.addEventListener(name, onMediaState, true);
      }
      const video = document.querySelector('video');
      if (video) {
        document.documentElement.classList.toggle(
          PLAYING_CLASS,
          !video.paused && !video.ended,
        );
      }
    },

    stop() {
      document.removeEventListener('pointermove', onPointerMove);
      document.documentElement.removeEventListener(
        'pointerleave',
        onPointerLeaveWindow,
      );
      for (const name of MEDIA_EVENTS) {
        document.removeEventListener(name, onMediaState, true);
      }
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastEvent = null;
      onPointerLeaveWindow();
      removeAmbient();
      document.documentElement.classList.remove(PLAYING_CLASS);

      if (this.styleSheet) {
        const sheet = this.styleSheet;
        document.adoptedStyleSheets = document.adoptedStyleSheets.filter(
          (s) => s !== sheet,
        );
        this.styleSheet = null;
      }
      document.getElementById(FONT_LINK_ID)?.remove();
    },
  },
});
