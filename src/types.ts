export interface Movie {
  id: string;
  title: string;
  originalTitle: string;
  year: number;
  rating: number;
  genres: string[];
  duration: string;
  description: string;
  posterUrl: string;
  videoUrl: string;
  views: number;
  addedAt: string;
  language: string;
  quality: string;
}

export interface BotStats {
  totalMovies: number;
  totalViews: number;
  genresCount: Record<string, number>;
  latestAddedDate: string | null;
}
