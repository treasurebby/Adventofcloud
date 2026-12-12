// Share cards: a portrait PNG drawn on a canvas, for WhatsApp Status, Instagram and LinkedIn.
// Only the display name ever appears on a card. Colours and fonts come from tokens.css.

export interface CardSpec {
  /** Small line above the title, e.g. "Badge earned". */
  kicker: string;
  title: string;
  body: string;
  /** Up to three big figures, e.g. [["120", "points"], ["4", "day streak"]]. */
  figures?: [string, string][];
  name: string;
  /** The rendered character <svg> to draw in the middle. */
  art: SVGSVGElement | null;
}

const W = 1080;
const H = 1350;
const PAD = 84;

function token(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Turn a live character SVG into an image, swapping CSS variables for their real values. */
function svgImage(svg: SVGSVGElement, size: number): Promise<HTMLImageElement> {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", String(size));
  clone.setAttribute("height", String(Math.round((size * 130) / 120)));
  const markup = new XMLSerializer()
    .serializeToString(clone)
    .replace(/var\((--[\w-]+)\)/g, (_, v: string) => token(v) || "#000");
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not draw the character"));
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(markup)}`;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/)) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > width && line) {
      lines.push(line);
      line = word;
    } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawCard(spec: CardSpec): Promise<Blob> {
  const mono = `"JetBrains Mono", Consolas, monospace`;
  const sans = `"Atkinson Hyperlegible", "Segoe UI", sans-serif`;
  await Promise.all([
    document.fonts.load(`700 64px ${mono}`),
    document.fonts.load(`400 34px ${sans}`),
    document.fonts.load(`700 40px ${sans}`),
  ]).catch(() => undefined);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot draw images");

  const text = token("--color-text");
  const muted = token("--color-text-muted");
  const highlight = token("--color-highlight");

  // Ground, grid and the poster's pixel squares
  ctx.fillStyle = token("--color-nav-bg");
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "rgba(255,255,255,0.05)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= W; x += 54) { ctx.beginPath(); ctx.moveTo(x + 0.5, 0); ctx.lineTo(x + 0.5, H); ctx.stroke(); }
  for (let y = 0; y <= H; y += 54) { ctx.beginPath(); ctx.moveTo(0, y + 0.5); ctx.lineTo(W, y + 0.5); ctx.stroke(); }
  ["--pixel-cyan", "--pixel-purple", "--pixel-orange", "--pixel-green"].forEach((p, i) => {
    ctx.fillStyle = token(p);
    ctx.fillRect(W - PAD - 36 - (3 - i) * 54, PAD - 18, 36, 36);
  });

  // Masthead
  ctx.textBaseline = "alphabetic";
  ctx.font = `700 44px ${mono}`;
  ctx.fillStyle = text;
  ctx.fillText("Advent of Cloud", PAD, PAD + 16);
  const mw = ctx.measureText("Advent of Cloud ").width;
  ctx.fillStyle = highlight;
  ctx.fillText("2026", PAD + mw, PAD + 16);
  ctx.font = `400 28px ${sans}`;
  ctx.fillStyle = muted;
  ctx.fillText("AWS Student Builder Group, Covenant University", PAD, PAD + 60);

  // Character
  let y = PAD + 110;
  if (spec.art) {
    const size = spec.figures ? 380 : 540;
    const img = await svgImage(spec.art, size);
    ctx.drawImage(img, (W - size) / 2, y, size, (size * 130) / 120);
    y += (size * 130) / 120 + 40;
  }

  // Kicker, title with the cursor block, body
  ctx.font = `400 34px ${sans}`;
  ctx.fillStyle = muted;
  ctx.fillText(spec.kicker, PAD, y);
  y += 82;
  ctx.font = `700 68px ${mono}`;
  ctx.fillStyle = text;
  const titleLines = wrap(ctx, spec.title, W - PAD * 2 - 50);
  titleLines.forEach((l, i) => {
    ctx.fillText(l, PAD, y);
    if (i === titleLines.length - 1) {
      ctx.fillStyle = highlight;
      ctx.fillRect(PAD + ctx.measureText(l).width + 10, y - 52, 34, 60);
      ctx.fillStyle = text;
    }
    y += 80;
  });
  ctx.font = `400 34px ${sans}`;
  ctx.fillStyle = muted;
  for (const l of wrap(ctx, spec.body, W - PAD * 2).slice(0, 3)) { ctx.fillText(l, PAD, y); y += 48; }

  // Figures
  if (spec.figures?.length) {
    y += 30;
    const colW = (W - PAD * 2) / spec.figures.length;
    spec.figures.forEach(([value, label], i) => {
      const x = PAD + i * colW;
      ctx.font = `700 64px ${mono}`;
      ctx.fillStyle = text;
      ctx.fillText(value, x, y + 50);
      ctx.font = `400 30px ${sans}`;
      ctx.fillStyle = muted;
      ctx.fillText(label, x, y + 96);
    });
  }

  // Footer: display name only
  ctx.font = `700 40px ${sans}`;
  ctx.fillStyle = text;
  ctx.fillText(spec.name, PAD, H - PAD - 44);
  ctx.font = `400 28px ${sans}`;
  ctx.fillStyle = muted;
  ctx.fillText(location.host || "Advent of Cloud", PAD, H - PAD);

  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Could not save the image"))), "image/png"),
  );
}

/** Open the phone's share sheet with the image, if the browser can. */
export function canShareFile(file: File): boolean {
  return typeof navigator.canShare === "function" && navigator.canShare({ files: [file] });
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}
