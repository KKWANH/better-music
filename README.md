# Better Music

An Apple-style **Liquid Glass** theme for [YouTube Music](https://music.youtube.com):
glass surfaces, a living background that takes its colour from the album art,
pointer-reactive cards, and a spinning record on album pages.

Ships first as a **browser extension**; a standalone desktop app built on the
same core is next.

## Install (developer mode, until it's on the Chrome Web Store)

1. Download `better-music-extension-x.y.z.zip` from Releases and unzip it
   (or build it yourself, below).
2. Open `chrome://extensions`, turn on **Developer mode**.
3. **Load unpacked** → choose the unzipped folder.
4. Open music.youtube.com. Toggle the theme from the toolbar icon.

Works in Chrome, Edge, Arc, Brave and other Chromium browsers.

## Build

```sh
node scripts/build-extension.mjs   # → dist/extension/ and dist/better-music-extension-<version>.zip
```

No dependencies. Requires Node 18+ and `zip`.

## Layout

| Path | What it is |
| --- | --- |
| `src/theme.css` | The whole look. Shared by the extension and the future app. |
| `src/glass.js` | Motion: ambient background, pointer light, playing state. Framework-free. |
| `src/album-color.js` | Album art → one representative colour (dominant hue). |
| `src/fonts/` | Pretendard Variable (SIL OFL 1.1), bundled so it works under any page CSP. |
| `extension/` | Manifest V3 shell: service worker, content script, popup. |
| `agents/` | Multi-agent collaboration workspace, architecture docs, design tokens, session logs. |
| `AGENTS.md` | Core instructions and invariants for AI agents. |
| `HANDOFF.md` | Historical notes from Pear Desktop plugin transition. |

## Roadmap

- [x] Browser extension (Chromium)
- [ ] Chrome Web Store listing
- [ ] Firefox build
- [ ] Standalone desktop app (Electron) reusing `src/`

## Licence

MIT. Pretendard is © Kil Hyung-jin, SIL Open Font License 1.1 (`src/fonts/Pretendard-OFL.txt`).
Not affiliated with YouTube or Google.
