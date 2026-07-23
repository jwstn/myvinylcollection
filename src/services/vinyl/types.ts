export type CreateVinylInput = {
  title: string;
  artist: string;
  productLabel: string;
  description: string;
  releaseDate: Date;
  recordDate: Date;
  genre: {
    title: string;
    value: string;
  }[];
  tracklist: {
    title: string;
  }[];
};
