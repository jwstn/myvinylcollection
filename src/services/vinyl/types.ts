export type CreateVinylInput = {
  title: string;
  name: string;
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
