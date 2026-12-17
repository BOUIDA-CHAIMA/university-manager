export interface Log {
  id: number;
  date: string;          // date ISO envoyée par Spring
  content: string;
  userId: number | null;
  userName: string;
}

/** Forme exacte d'un log dans le JSON de Spring. */
export interface LogDto {
  id: number;
  date: string;
  content: string;
  user: { id: number; name: string } | null;
}
