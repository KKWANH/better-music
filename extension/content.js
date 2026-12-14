// Better Music — content script for music.youtube.com
// 켜고 끄기(저장소의 enabled)에 맞춰 테마 CSS·글꼴·움직임·앨범 색을 붙였다 뗍니다.

(() => {
  const glass = globalThis.BetterMusicGlass;
  const FONT_FAMILY = 'Pretendard Variable';
  const ART_SELECTOR = 'ytmusic-player-bar img.image, ytmusic-player-bar .thumbnail img';
  const POLL_MS = 1500;

  let enabled = false;
  let font = null;
  let artTimer = 0;
  let lastArt = '';

  const send = (message) =>
    chrome.runtime.sendMessage(message).catch(() => undefined);

  // 페이지 CSP와 무관하게 글꼴을 쓰려고 FontFace에 바이트를 직접 넘김
  const loadFont = async () => {
    if (font) {
      document.fonts.add(font);
      return;
    }
    try {
      const url = chrome.runtime.getURL('fonts/PretendardVariable.woff2');
      const buffer = await (await fetch(url)).arrayBuffer();
      font = new FontFace(FONT_FAMILY, buffer, {
        weight: '45 920',
        display: 'swap',
      });
      await font.load();
      if (enabled) document.fonts.add(font);
    } catch {
      // 글꼴이 없어도 테마는 시스템 글꼴로 동작
    }
  };

  const unloadFont = () => {
    if (font) document.fonts.delete(font);
  };

  // 지금 재생 중인 곡의 앨범 아트가 바뀌면 대표 색을 다시 계산
  const checkArt = async () => {
    const img = document.querySelector(ART_SELECTOR);
    const src = img?.currentSrc || img?.src || '';
    if (!src || src === lastArt || src.startsWith('data:')) return;
    lastArt = src;
    const reply = await send({ type: 'album-color', url: src });
    if (enabled && src === lastArt) glass.setAlbumColor(reply?.rgb ?? null);
  };

  const onMedia = () => {
    checkArt();
  };

  const turnOn = () => {
    if (enabled) return;
    enabled = true;
    send({ type: 'theme', on: true });
    loadFont();
    glass.start();
    announce();
    lastArt = '';
    checkArt();
    artTimer = setInterval(checkArt, POLL_MS);
    document.addEventListener('loadeddata', onMedia, true);
  };

  const turnOff = () => {
    if (!enabled) return;
    enabled = false;
    send({ type: 'theme', on: false });
    unloadFont();
    glass.stop();
    clearInterval(artTimer);
    artTimer = 0;
    document.removeEventListener('loadeddata', onMedia, true);
  };

  // 켜졌다는 작은 알림을 잠깐 보여 줌
  const announce = () => {
    const show = () => {
      document.getElementById('bm-loaded')?.remove();
      const pill = document.createElement('div');
      pill.id = 'bm-loaded';
      pill.setAttribute('role', 'status');
      pill.append(document.createElement('i'), 'Liquid Glass 켜짐');
      document.body.appendChild(pill);
      requestAnimationFrame(() => requestAnimationFrame(() => pill.classList.add('bm-show')));
      setTimeout(() => pill.classList.remove('bm-show'), 2200);
      setTimeout(() => pill.remove(), 3000);
    };
    if (document.body) show();
    else document.addEventListener('DOMContentLoaded', show, { once: true });
  };

  const apply = (value) => (value === false ? turnOff() : turnOn());

  chrome.storage.local.get({ enabled: true }).then(({ enabled: value }) => {
    apply(value);
  });
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && 'enabled' in changes) apply(changes.enabled.newValue);
  });
})();
