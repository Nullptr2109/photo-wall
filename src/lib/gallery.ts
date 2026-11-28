import type { Artwork, PhotoSlot } from './types';

export const WALL = { width: 80, height: 60 } as const;
export const backgroundUrl = `${import.meta.env.BASE_URL}art/parasol-landscape.jpg`;

export const artworks: Artwork[] = [
  {
    id: 0,
    title: '睡莲',
    artist: '克劳德·莫奈',
    imageUrl: `${import.meta.env.BASE_URL}art/0.jpg`,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Monet Water Lilies 1916.jpg',
  },
  {
    id: 1,
    title: '撑阳伞的女人',
    artist: '克劳德·莫奈',
    imageUrl: `${import.meta.env.BASE_URL}art/1.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Claude Monet - Woman with a Parasol - Madame Monet and Her Son - Google Art Project.jpg',
  },
  {
    id: 2,
    title: '星夜',
    artist: '文森特·梵高',
    imageUrl: `${import.meta.env.BASE_URL}art/2.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Van Gogh - Starry Night - Google Art Project.jpg',
  },
  {
    id: 4,
    title: '艺术：绘画',
    artist: '阿尔丰斯·穆夏',
    imageUrl: `${import.meta.env.BASE_URL}art/4.jpg`,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alfons Mucha - The Arts Painting, 1898.jpg',
  },
  {
    id: 5,
    title: '艺术：舞蹈',
    artist: '阿尔丰斯·穆夏',
    imageUrl: `${import.meta.env.BASE_URL}art/5.jpg`,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alfons Mucha - The Arts Dance, 1898.jpg',
  },
  {
    id: 6,
    title: '麦田与丝柏',
    artist: '文森特·梵高',
    imageUrl: `${import.meta.env.BASE_URL}art/6.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:WLA metmuseum Vincent van Gogh Wheat Field with Cypresses.jpg',
  },
  {
    id: 7,
    title: '罂粟花田',
    artist: '克劳德·莫奈',
    imageUrl: `${import.meta.env.BASE_URL}art/7.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Claude Monet - Poppy Field - Google Art Project.jpg',
  },
  {
    id: 8,
    title: '杏花',
    artist: '文森特·梵高',
    imageUrl: `${import.meta.env.BASE_URL}art/8.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Vincent van Gogh - Almond Blossom - VGM F671.jpg',
  },
  {
    id: 9,
    title: '阿让特伊帆船',
    artist: '克劳德·莫奈',
    imageUrl: `${import.meta.env.BASE_URL}art/9.jpg`,
    sourceUrl:
      'https://commons.wikimedia.org/wiki/File:Claude Monet - Regattas at Argenteuil - Google Art Project.jpg',
  },
  {
    id: 10,
    title: '艺术：音乐',
    artist: '阿尔丰斯·穆夏',
    imageUrl: `${import.meta.env.BASE_URL}art/10.jpg`,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alfons Mucha - The Arts Music, 1898.jpg',
  },
  {
    id: 11,
    title: '艺术：诗歌',
    artist: '阿尔丰斯·穆夏',
    imageUrl: `${import.meta.env.BASE_URL}art/11.jpg`,
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Alfons Mucha - The Arts Poetry, 1898.jpg',
  },
];

const artworkById = new Map(artworks.map((artwork) => [artwork.id, artwork]));

function slot(
  id: string,
  artworkId: number,
  x: number,
  y: number,
  width: number,
  height: number,
): PhotoSlot {
  const artwork = artworkById.get(artworkId);
  if (!artwork) throw new Error(`Unknown artwork: ${artworkId}`);
  return { id, artwork, x, y, width, height };
}

// Central portrait, then landscape / portrait / portrait, spiraling outward.
export const photoSlots: PhotoSlot[] = [
  slot('photo-1', 1, 35, 22.5, 10, 15),
  slot('photo-2', 8, 47, 30, 15, 10),
  slot('photo-3', 11, 52, 42, 10, 15),
  slot('photo-4', 5, 40, 42, 10, 15),
  slot('photo-5', 6, 23, 44, 15, 10),
  slot('photo-6', 4, 11, 39, 10, 15),
  slot('photo-7', 10, 11, 22, 10, 15),
  slot('photo-8', 7, 11, 10, 15, 10),
  slot('photo-9', 5, 28, 5, 10, 15),
  slot('photo-10', 11, 40, 5, 10, 15),
  slot('photo-11', 9, 52, 3, 15, 10),
  slot('photo-12', 4, 64, 15, 10, 15),
  slot('photo-13', 10, 64, 32, 10, 15),
  slot('photo-14', 2, 64, 49, 15, 10),
];
