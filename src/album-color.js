// Better Music — album art → one representative color ("r, g, b")
// 채도가 있고 너무 어둡거나 밝지 않은 픽셀에 무게를 줘서 평균을 내고,
// 배경 빛으로 쓰기 좋게 밝기를 일정 범위로 맞춥니다.
// 서비스 워커(확장)와 Electron(앱) 양쪽에서 쓸 수 있게 DOM 없이 OffscreenCanvas만 씁니다.

(() => {
  const SIZE = 24;

  const toHsl = (r, g, b) => {
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l];
    const d = max - min;
    const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    let h;
    if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    return [h / 6, s, l];
  };

  const toRgb = (h, s, l) => {
    if (s === 0) return [l, l, l];
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    const hue = (t) => {
      let x = t;
      if (x < 0) x += 1;
      if (x > 1) x -= 1;
      if (x < 1 / 6) return p + (q - p) * 6 * x;
      if (x < 1 / 2) return q;
      if (x < 2 / 3) return p + (q - p) * (2 / 3 - x) * 6;
      return p;
    };
    return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3)];
  };

  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

  // blob: 이미지 Blob. 결과: "r, g, b" 또는 null
  const albumColor = async (blob) => {
    const bitmap = await createImageBitmap(blob, {
      resizeWidth: SIZE,
      resizeHeight: SIZE,
      resizeQuality: 'medium',
    });
    const canvas = new OffscreenCanvas(SIZE, SIZE);
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    ctx.drawImage(bitmap, 0, 0, SIZE, SIZE);
    bitmap.close?.();
    const { data } = ctx.getImageData(0, 0, SIZE, SIZE);

    // 색상환을 12칸으로 나눠 가장 무게가 큰 칸(지배색)만 평균.
    // 전체 평균을 내면 금색+파랑이 탁한 초록이 되므로.
    const BINS = 12;
    const bins = Array.from({ length: BINS }, () => [0, 0, 0, 0]);
    let gray = [0, 0, 0, 0];
    for (let i = 0; i < data.length; i += 4) {
      const r = data[i] / 255;
      const g = data[i + 1] / 255;
      const b = data[i + 2] / 255;
      const [h, s, l] = toHsl(r, g, b);
      const mid = 1 - Math.abs(l - 0.5) * 2;
      const w = s * s * mid;
      const bin = w > 0.02 ? bins[Math.floor(h * BINS) % BINS] : gray;
      const ww = w > 0.02 ? w : 0.02;
      bin[0] += r * ww;
      bin[1] += g * ww;
      bin[2] += b * ww;
      bin[3] += ww;
    }
    const best = bins.reduce((a, c) => (c[3] > a[3] ? c : a), [0, 0, 0, 0]);
    // 채도 있는 픽셀이 거의 없으면(흑백 커버) 무채색 평균
    const pick = best[3] > 0.5 ? best : gray;
    const [sr, sg, sb, sw] = pick;
    if (!sw) return null;

    const [h, s, l] = toHsl(sr / sw, sg / sw, sb / sw);
    const [r, g, b] = toRgb(h, clamp(s * 1.15, 0.18, 0.75), clamp(l, 0.32, 0.52));
    return [r, g, b].map((v) => Math.round(v * 255)).join(', ');
  };

  globalThis.BetterMusicAlbumColor = albumColor;
})();
