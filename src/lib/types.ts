export interface Artwork {
  id: number;
  title: string;
  artist: string;
  imageUrl: string;
  sourceUrl: string;
}

/** All placement coordinates and dimensions are in centimeters. */
export interface PhotoSlot {
  id: string;
  artwork: Artwork;
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface ViewOptions {
  outlineMode: boolean;
  showBackground: boolean;
}
