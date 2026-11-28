import { backgroundUrl, WALL } from './gallery';
import type { PhotoSlot, ViewOptions } from './types';

const PIXELS_PER_CM = 50;
const PAGE_WIDTH = WALL.width * PIXELS_PER_CM;
const PAGE_HEIGHT = WALL.height * PIXELS_PER_CM;

async function loadImage(url: string): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/** Fit the entire painting inside its slot; uncovered areas remain transparent. */
function drawArtwork(context: CanvasRenderingContext2D, image: HTMLImageElement, slot: PhotoSlot) {
  const width = slot.width * PIXELS_PER_CM;
  const height = slot.height * PIXELS_PER_CM;
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight);
  const imageWidth = image.naturalWidth * scale;
  const imageHeight = image.naturalHeight * scale;

  context.drawImage(
    image,
    slot.x * PIXELS_PER_CM + (width - imageWidth) / 2,
    slot.y * PIXELS_PER_CM + (height - imageHeight) / 2,
    imageWidth,
    imageHeight,
  );
}

/** Preserve the original single-JPEG PDF format and exact 80 × 60 cm page. */
function createPdf(jpeg: Uint8Array): Blob {
  const encoder = new TextEncoder();
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let byteLength = 0;

  function append(value: string | Uint8Array) {
    const bytes = typeof value === 'string' ? encoder.encode(value) : value;
    chunks.push(bytes);
    byteLength += bytes.length;
  }

  function object(id: number, body: string) {
    offsets[id] = byteLength;
    append(`${id} 0 obj\n${body}\nendobj\n`);
  }

  const widthPoints = (WALL.width / 2.54) * 72;
  const heightPoints = (WALL.height / 2.54) * 72;
  append('%PDF-1.4\n');
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(
    3,
    `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${widthPoints} ${heightPoints}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`,
  );

  offsets[4] = byteLength;
  append(
    `4 0 obj\n<< /Type /XObject /Subtype /Image /Width ${PAGE_WIDTH} /Height ${PAGE_HEIGHT} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>\nstream\n`,
  );
  append(jpeg);
  append('\nendstream\nendobj\n');

  const drawing = `q\n${widthPoints} 0 0 ${heightPoints} 0 0 cm\n/Im0 Do\nQ\n`;
  object(5, `<< /Length ${encoder.encode(drawing).length} >>\nstream\n${drawing}endstream`);

  // PDF cross-reference offsets count bytes, not JavaScript characters.
  const crossReferenceOffset = byteLength;
  append('xref\n0 6\n0000000000 65535 f \n');
  for (let id = 1; id <= 5; id++) {
    append(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  }
  append(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${crossReferenceOffset}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}

export async function exportWallPdf(slots: PhotoSlot[], options: ViewOptions): Promise<void> {
  const canvas = document.createElement('canvas');
  canvas.width = PAGE_WIDTH;
  canvas.height = PAGE_HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('浏览器无法创建画布');

  context.fillStyle = '#f0f1e5';
  context.fillRect(0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  if (options.showBackground) {
    context.drawImage(await loadImage(backgroundUrl), 0, 0, PAGE_WIDTH, PAGE_HEIGHT);
  }

  // Load each distinct painting once, and only when exporting preview mode.
  const images = new Map<string, HTMLImageElement>();
  if (!options.outlineMode) {
    const urls = [...new Set(slots.map((slot) => slot.artwork.imageUrl))];
    await Promise.all(urls.map(async (url) => images.set(url, await loadImage(url))));
  }

  for (const slot of slots) {
    if (options.outlineMode) {
      context.strokeStyle = 'rgba(247,247,236,0.75)';
      context.lineWidth = 1.5;
      context.strokeRect(
        slot.x * PIXELS_PER_CM + 0.75,
        slot.y * PIXELS_PER_CM + 0.75,
        slot.width * PIXELS_PER_CM - 1.5,
        slot.height * PIXELS_PER_CM - 1.5,
      );
    } else {
      const image = images.get(slot.artwork.imageUrl);
      if (!image) throw new Error(`未能加载《${slot.artwork.title}》`);
      drawArtwork(context, image, slot);
    }
  }

  const jpeg = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, 'image/jpeg', 0.96),
  );
  if (!jpeg) throw new Error('无法生成图像');
  const pdf = createPdf(new Uint8Array(await jpeg.arrayBuffer()));
  const url = URL.createObjectURL(pdf);
  const link = document.createElement('a');
  link.href = url;
  link.download = options.outlineMode
    ? '花园里的光-贴照片底图-80x60cm.pdf'
    : '花园里的光-图片预览-80x60cm.pdf';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
