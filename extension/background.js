// Better Music — service worker
// 1) 테마 CSS를 탭에 넣고 빼기 (scripting.insertCSS는 페이지의 CSP를 받지 않음)
// 2) 앨범 아트를 받아 대표 색 계산 (페이지에서는 CORS 때문에 픽셀을 못 읽음)

importScripts('album-color.js');

const THEME_FILE = 'theme.css';
const colorCache = new Map();
const CACHE_LIMIT = 200;

const ALLOWED_ART_HOSTS = [
  'i.ytimg.com',
  'lh3.googleusercontent.com',
  'yt3.ggpht.com',
];

const isAllowedArt = (url) => {
  try {
    const { protocol, hostname } = new URL(url);
    return protocol === 'https:' && ALLOWED_ART_HOSTS.includes(hostname);
  } catch {
    return false;
  }
};

const colorFor = async (url) => {
  if (colorCache.has(url)) return colorCache.get(url);
  const response = await fetch(url, { credentials: 'omit' });
  if (!response.ok) return null;
  const rgb = await globalThis.BetterMusicAlbumColor(await response.blob());
  if (colorCache.size >= CACHE_LIMIT) {
    colorCache.delete(colorCache.keys().next().value);
  }
  colorCache.set(url, rgb);
  return rgb;
};

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  const tabId = sender.tab?.id;
  if (tabId === undefined) return false;
  const target = { tabId, frameIds: [sender.frameId ?? 0] };

  if (message?.type === 'theme') {
    const call = message.on
      ? chrome.scripting.insertCSS({ target, files: [THEME_FILE], origin: 'AUTHOR' })
      : chrome.scripting.removeCSS({ target, files: [THEME_FILE], origin: 'AUTHOR' });
    call.then(
      () => sendResponse({ ok: true }),
      (error) => sendResponse({ ok: false, error: String(error) }),
    );
    return true;
  }

  if (message?.type === 'album-color') {
    if (!isAllowedArt(message.url)) {
      sendResponse({ rgb: null });
      return false;
    }
    colorFor(message.url).then(
      (rgb) => sendResponse({ rgb }),
      () => sendResponse({ rgb: null }),
    );
    return true;
  }

  return false;
});

// ---- dev hot swap (only sent by --dev builds) ----
// 디스크의 theme.css가 바뀌면 빼고 다시 넣음: 새로고침 없이 바로 반영
chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== 'dev-reload' || sender.tab?.id === undefined) return false;
  const target = { tabId: sender.tab.id, frameIds: [sender.frameId ?? 0] };
  const css = { target, files: [THEME_FILE], origin: 'AUTHOR' };
  chrome.scripting.removeCSS(css).finally(() => chrome.scripting.insertCSS(css));
  return false;
});
