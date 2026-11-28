import { artworks, WALL } from './gallery';
import type { PhotoSlot } from './types';

export function serializeLayout(slots: PhotoSlot[], gap: number): string {
  if (!Number.isFinite(gap) || gap < 0) throw new Error('请先输入有效的非负间距');
  return JSON.stringify(
    {
      format: 'photo-wall-layout',
      version: 1,
      unit: 'cm',
      wall: WALL,
      gap,
      slots: slots.map(({ id, x, y, width, height, artwork }) => ({
        id,
        x,
        y,
        width,
        height,
        artworkId: artwork.id,
      })),
    },
    null,
    2,
  );
}

export function parseLayout(text: string): { slots: PhotoSlot[]; gap: number } {
  const data = JSON.parse(text.replace(/^\uFEFF/, ''));
  if (!data || data.format !== 'photo-wall-layout' || data.version !== 1)
    throw new Error('不是支持的照片墙布局文件（需要版本 1）');
  if (data.unit !== 'cm' || data.wall?.width !== WALL.width || data.wall?.height !== WALL.height)
    throw new Error('布局必须采用厘米单位及 80 × 60 cm 画墙');
  if (!Number.isFinite(data.gap) || data.gap < 0 || !Array.isArray(data.slots))
    throw new Error('间距或占位框列表无效');
  const ids = new Set<string>();
  const slots = data.slots.map((s: Record<string, unknown> | null, index: number): PhotoSlot => {
    if (
      !s ||
      typeof s.id !== 'string' ||
      !s.id.trim() ||
      ids.has(s.id) ||
      ![s.x, s.y, s.width, s.height].every(Number.isFinite) ||
      !((s.width === 10 && s.height === 15) || (s.width === 15 && s.height === 10))
    )
      throw new Error(`第 ${index + 1} 个框的位置、尺寸或 ID 无效`);
    const artwork = artworks.find((a) => a.id === s.artworkId);
    if (!artwork) throw new Error(`第 ${index + 1} 个框的图片不存在`);
    ids.add(s.id);
    return {
      id: s.id,
      x: s.x as number,
      y: s.y as number,
      width: s.width as number,
      height: s.height as number,
      artwork,
    };
  });
  return { slots, gap: data.gap };
}
