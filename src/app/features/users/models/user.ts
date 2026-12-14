export interface User {
  id: number;
  name: string;
  email: string;
}

/** Données envoyées pour créer ou modifier : tout sauf l'id (généré par le serveur). */
export type UserPayload = Omit<User, 'id'>;