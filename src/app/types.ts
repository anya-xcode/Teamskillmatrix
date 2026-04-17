export interface Person {
  id: string;
  name: string;
  role: string;
}

export interface Skill {
  id: string;
  name: string;
  category: string;
}

export type Proficiency = 'learning' | 'familiar' | 'expert';

export interface Connection {
  personId: string;
  skillId: string;
  proficiency: Proficiency;
}

export interface GraphState {
  people: Person[];
  skills: Skill[];
  connections: Connection[];
}

export type ModalType = 'addPerson' | 'addSkill' | 'addConnection' | 'editPerson' | 'editSkill' | null;

export interface SelectedNode {
  id: string;
  type: 'person' | 'skill';
}
