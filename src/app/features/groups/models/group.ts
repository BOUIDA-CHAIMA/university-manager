export interface Group {
  id: number;
  name: string;          // "libelle" côté Spring
  description: string;
  capacity: number;      // "capacite" côté Spring
  memberIds: number[];   // ids des utilisateurs membres
}

export type GroupPayload = Omit<Group, 'id'>;

/** Forme exacte d'un groupe dans le JSON de l'API Spring. */
export interface GroupDto {
  id: number;
  libelle: string;
  capacite: number;
  description: string | null;
}
