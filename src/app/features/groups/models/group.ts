export interface Group {
  id: number;
  name: string;
  description: string;
  memberIds: number[];   // ids des utilisateurs membres
}

export type GroupPayload = Omit<Group, 'id'>;