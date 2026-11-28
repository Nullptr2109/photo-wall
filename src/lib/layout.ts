import { artworks } from './gallery';
import type { PhotoSlot } from './types';
export type Corner = 'tl' | 'tr' | 'bl' | 'br';
export type Direction = 'horizontal' | 'vertical' | 'diagonal';
export function makeSlot(x: number, y: number, landscape: boolean, index = 0): PhotoSlot {
  const pool = artworks.filter((a) =>
    (landscape ? [0, 2, 6, 7, 8, 9] : [1, 4, 5, 10, 11]).includes(a.id),
  );
  return {
    id:
      globalThis.crypto?.randomUUID?.() ??
      `photo-${Date.now()}-${Array.from(crypto.getRandomValues(new Uint32Array(4)), (n) => n.toString(16)).join('-')}`,
    artwork: pool[index % pool.length],
    x,
    y,
    width: landscape ? 15 : 10,
    height: landscape ? 10 : 15,
  };
}
export function initialSlots() {
  return [makeSlot(35, 22.5, false)];
}
export function place(
  reference: PhotoSlot,
  corner: Corner,
  direction: Direction,
  landscape: boolean,
  gap: number,
  index = 0,
): PhotoSlot {
  const right = corner.endsWith('r'),
    bottom = corner.startsWith('b');
  const width = landscape ? 15 : 10,
    height = landscape ? 10 : 15;
  const x =
    direction === 'vertical'
      ? reference.x + (right ? reference.width - width : 0)
      : right
        ? reference.x + reference.width + gap
        : reference.x - width - gap;
  const y =
    direction === 'horizontal'
      ? reference.y + (bottom ? reference.height - height : 0)
      : bottom
        ? reference.y + reference.height + gap
        : reference.y - height - gap;
  return makeSlot(x, y, landscape, index);
}
export function overlaps(a: PhotoSlot, b: PhotoSlot) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}
export function outside(a: PhotoSlot) {
  return a.x < 0 || a.y < 0 || a.x + a.width > 80 || a.y + a.height > 60;
}
