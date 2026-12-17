// Ancien mock : plus utilisé depuis la connexion à l'API Spring Boot (peut être supprimé).
import { Group } from '../models/group';

export const MOCK_GROUPS: Group[] = [
  { id: 1, name: 'GL5 Soir', description: 'Génie logiciel, 5e année, cours du soir', capacity: 30, memberIds: [1, 2, 3] },
  { id: 2, name: 'Club Dev', description: 'Club de développement web et mobile', capacity: 30, memberIds: [2, 4, 6, 7] },
  { id: 3, name: 'Enseignants Info', description: 'Département informatique', capacity: 30, memberIds: [5] },
  { id: 4, name: 'Projet PFE 2026', description: 'Étudiants en projet de fin d’études', capacity: 30, memberIds: [1, 6] },
  { id: 5, name: 'Bureau des étudiants', description: 'Représentants élus', capacity: 30, memberIds: [] },
];