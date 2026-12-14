// Dev only (added by `build-extension.mjs --dev`): when build-id.txt in the
// unpacked folder changes, swap in the new theme.css without reloading anything.
// (JS changes still need the extension's reload button.)
(() => {
  const URL_ID = chrome.runtime.getURL('build-id.txt');
  let current = null;
  const check = async () => {
    try {
      const id = (await (await fetch(`${URL_ID}?t=${Date.now()}`, { cache: 'no-store' })).text()).trim();
      if (current === null) current = id;
      else if (id !== current) {
        current = id;
        // 새 theme.css를 이 탭에 다시 넣음
        chrome.runtime.sendMessage({ type: 'dev-reload' }).catch(() => undefined);
      }
    } catch {
      // folder briefly half-written; try again next tick
    }
  };
  check();
  setInterval(check, 1500);
})();
