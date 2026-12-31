import type { Timestamp } from 'firebase/firestore';

export type Role = 'agent' | 'team_lead' | 'trainer' | 'admin';

export interface Actor {
  role: Role;
  name: string;
}

export type AgentTitle =
  | 'Agent'
  | 'Specialist'
  | 'Senior'
  | 'Ops Senior Specialist';

export type EmploymentStatus = 'current' | 'left' | 'moved';

export type AccessState = 'requested' | 'active' | 'disabled';

export type TrainingStatus = 'pending' | 'completed';

export type AccessSection = 'payments' | 'game_providers' | 'other';

export type SkillGroup = 'core' | 'markets' | 'specialist';

export type TrainingRecurrence = 'once' | 'yearly';

export interface AgentAccessEntry {
  state: AccessState;
  updatedAt: Timestamp;
  updatedBy: string;
}

export interface AgentTrainingEntry {
  status: TrainingStatus;
  completedOn: string | null;
  dueDate: string | null;
}

export interface AgentData {
  firstName: string;
  lastName: string;
  email: string;
  title: AgentTitle;
  teamId: string;
  startDate: string; // YYYY-MM-DD
  trainingEndDate: string; // YYYY-MM-DD
  employmentStatus: EmploymentStatus;
  lastDay: string | null; // YYYY-MM-DD or null
  backOfficeId: string;
  dixaAlias: string;
  wdLimitPerPlayerEur: number;
  wdLimitPerDayEur: number;
  accesses: Record<string, AgentAccessEntry>;
  skills: string[];
  trainings: Record<string, AgentTrainingEntry>;
  createdAt: Timestamp;
  updatedAt: Timestamp;
}

export interface Agent extends AgentData {
  id: string;
}

export interface AccessItemData {
  name: string;
  section: AccessSection;
  url: string;
  order: number;
  archived: boolean;
}

export interface AccessItem extends AccessItemData {
  id: string;
}

export interface SkillItemData {
  name: string;
  group: SkillGroup;
  order: number;
  archived: boolean;
}

export interface SkillItem extends SkillItemData {
  id: string;
}

export interface TrainingItemData {
  name: string;
  recurrence: TrainingRecurrence;
  order: number;
  archived: boolean;
}

export interface TrainingItem extends TrainingItemData {
  id: string;
}

export interface TeamItemData {
  name: string;
  teamLeadName: string;
  archived: boolean;
}

export interface TeamItem extends TeamItemData {
  id: string;
}

export interface CatalogueDataByKind {
  accesses: AccessItemData;
  skills: SkillItemData;
  trainings: TrainingItemData;
  teams: TeamItemData;
}

export type CatalogueKind = keyof CatalogueDataByKind;

export interface ChangeLogEntryData {
  agentId: string;
  agentName: string;
  at: Timestamp;
  actorRole: Role;
  actorName: string;
  field: string;
  from: string | number | boolean | null;
  to: string | number | boolean | null;
  summary: string;
}

export interface ChangeLogEntry extends ChangeLogEntryData {
  id: string;
}

export interface NewAgentInput {
  firstName: string;
  lastName: string;
  email?: string;
  title: AgentTitle;
  teamId: string;
  startDate: string;
  trainingEndDate?: string;
  backOfficeId: string;
  dixaAlias: string;
  wdLimitPerPlayerEur: number;
  wdLimitPerDayEur: number;
}

export type AgentBasicDetailsUpdate = Partial<
  Pick<
    AgentData,
    | 'firstName'
    | 'lastName'
    | 'email'
    | 'title'
    | 'teamId'
    | 'startDate'
    | 'backOfficeId'
    | 'dixaAlias'
    | 'wdLimitPerPlayerEur'
    | 'wdLimitPerDayEur'
  >
>;
