// A keepsake drawn in the browser from the visitor's own view of the lake. Nothing is uploaded.
export async function drawCard(moment, words, lang) {
  await document.fonts?.ready;
  const W = 1200, H = 1600, M = 84, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d');
  g.fillStyle = '#fbf3e3'; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 5200; i++) { g.fillStyle = `rgba(150,110,60,${Math.random() * .05})`; g.fillRect(Math.random() * W, Math.random() * H, 1 + Math.random() * 3, 1); }
  const h = 1000, w = W - M * 2, k = Math.max(w / moment.width, h / moment.height), sw = w / k, sh = h / k;
  g.save(); g.beginPath(); g.roundRect(M, M, w, h, 6); g.clip(); g.drawImage(moment, Math.max(0, Math.min(moment.width - sw, (moment.focus ?? .5) * moment.width - sw / 2)), (moment.height - sh) / 2, sw, sh, M, M, w, h); g.restore();
  g.strokeStyle = 'rgba(185,138,62,.65)'; g.lineWidth = 1.5; g.strokeRect(M - 14, M - 14, w + 28, h + 28);
  const family = getComputedStyle(document.documentElement).getPropertyValue('--serif') || 'serif', han = lang === 'zh-Hans' || lang === 'ja';
  g.fillStyle = '#2b2019'; g.textBaseline = 'top';
  const write = (text, x, y, size, max, gap = 1.45) => { g.font = `400 ${size}px ${family}`; const parts = han || lang === 'th' ? [...text] : text.split(/(?<= )/); let line = ''; for (const p of parts) { if (g.measureText(line + p).width > max && line) { g.fillText(line.trim(), x, y); y += size * gap; line = p.trimStart(); } else line += p; } g.fillText(line, x, y); return y + size * gap; };
  let y = write(words.wish, M, M + h + 62, han ? 54 : 50, w - 150);
  g.fillStyle = '#6d5641'; y = write(words.cardLine, M, y + 12, 32, w - 150);
  g.fillStyle = '#8a7458'; write(`${words.place} · ${words.fish} · ${words.virtual}`, M, H - M - 34, 26, w - 160);
  g.fillStyle = '#b8321c'; g.beginPath(); g.roundRect(W - M - 86, H - M - 116, 86, 116, 8); g.fill(); g.strokeStyle = 'rgba(255,243,226,.6)'; g.lineWidth = 3; g.strokeRect(W - M - 78, H - M - 108, 70, 100);
  g.fillStyle = '#fff3e2'; g.font = '400 46px "Lake Han", STSong, serif'; g.textAlign = 'center'; g.fillText('福', W - M - 43, H - M - 106); g.fillText('报', W - M - 43, H - M - 58);
  return c;
}
