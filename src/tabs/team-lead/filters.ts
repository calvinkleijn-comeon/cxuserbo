import {
  getAgentFullName,
  getAgentStage,
  getOverdueTrainingCount,
  getTodayIsoDate,
  isOffboardingPending,
  matchesDefaultAgentFilter,
} from '../../shared/data';
import type { Agent, AgentStage, AgentTitle, TrainingItem } from '../../shared/data';

export type AccessFilterCondition = 'has' | 'missing' | 'requested' | 'active' | 'disabled';

export interface TeamLeadFilters {
  search: string;
  teamId: string;
  title: AgentTitle | '';
  stage: AgentStage | '';
  skillIds: string[];
  accessId: string;
  accessCondition: AccessFilterCondition;
  trainingOverdueOnly: boolean;
  showFormerStaff: boolean;
}

export const DEFAULT_FILTERS: TeamLeadFilters = {
  search: '',
  teamId: '',
  title: '',
  stage: '',
  skillIds: [],
  accessId: '',
  accessCondition: 'has',
  trainingOverdueOnly: false,
  showFormerStaff: false,
};

export const AGENT_TITLE_OPTIONS: readonly AgentTitle[] = [
  'Agent',
  'Specialist',
  'Senior',
  'Ops Senior Specialist',
] as const;

export const STAGE_FILTER_OPTIONS: readonly AgentStage[] = [
  'hired',
  'in_training',
  'active',
  'left',
  'moved',
] as const;

export const ACCESS_CONDITION_OPTIONS: readonly {
  value: AccessFilterCondition;
  label: string;
}[] = [
  { value: 'has', label: 'Has (active or requested)' },
  { value: 'missing', label: 'Missing (never had it)' },
  { value: 'active', label: 'Active' },
  { value: 'requested', label: 'Requested' },
  { value: 'disabled', label: 'Disabled' },
] as const;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function getAccessCounts(agent: Agent): { active: number; requested: number } {
  let active = 0;
  let requested = 0;

  for (const entry of Object.values(agent.accesses ?? {})) {
    if (entry.state === 'active') active += 1;
    else if (entry.state === 'requested') requested += 1;
  }

  return { active, requested };
}

export function hasActiveFilters(filters: TeamLeadFilters): boolean {
  return (
    filters.search.trim() !== '' ||
    filters.teamId !== '' ||
    filters.title !== '' ||
    filters.stage !== '' ||
    filters.skillIds.length > 0 ||
    filters.accessId !== '' ||
    filters.trainingOverdueOnly ||
    filters.showFormerStaff
  );
}

export function filterAgents(
  agents: readonly Agent[],
  trainings: readonly TrainingItem[],
  filters: TeamLeadFilters,
  today: string = getTodayIsoDate(),
): Agent[] {
  const searchQuery = normalizeText(filters.search);

  return agents.filter((agent) => {
    if (!filters.showFormerStaff && !matchesDefaultAgentFilter(agent, today)) {
      return false;
    }

    if (searchQuery) {
      const fullName = normalizeText(getAgentFullName(agent));
      if (!fullName.includes(searchQuery)) return false;
    }

    if (filters.teamId && agent.teamId !== filters.teamId) {
      return false;
    }

    if (filters.title && agent.title !== filters.title) {
      return false;
    }

    if (filters.stage && getAgentStage(agent, today) !== filters.stage) {
      return false;
    }

    if (filters.skillIds.length > 0) {
      const agentSkills = new Set(agent.skills ?? []);
      const hasAllSkills = filters.skillIds.every((skillId) => agentSkills.has(skillId));
      if (!hasAllSkills) return false;
    }

    if (filters.accessId) {
      const entry = agent.accesses?.[filters.accessId];
      const state = entry?.state ?? null;
      switch (filters.accessCondition) {
        case 'has':
          if (state !== 'active' && state !== 'requested') return false;
          break;
        case 'missing':
          if (state !== null) return false;
          break;
        case 'active':
        case 'requested':
        case 'disabled':
          if (state !== filters.accessCondition) return false;
          break;
      }
    }

    if (filters.trainingOverdueOnly && getOverdueTrainingCount(agent, trainings, today) === 0) {
      return false;
    }

    return true;
  });
}

export interface AgentRowSummary {
  agent: Agent;
  stage: AgentStage;
  teamName: string;
  activeAccesses: number;
  requestedAccesses: number;
  overdueCount: number;
  offboardingPending: boolean;
}

export function buildAgentRowSummaries(
  agents: readonly Agent[],
  teamNameById: ReadonlyMap<string, string>,
  trainings: readonly TrainingItem[],
  today: string = getTodayIsoDate(),
): AgentRowSummary[] {
  return agents.map((agent) => {
    const counts = getAccessCounts(agent);
    return {
      agent,
      stage: getAgentStage(agent, today),
      teamName: teamNameById.get(agent.teamId) ?? agent.teamId,
      activeAccesses: counts.active,
      requestedAccesses: counts.requested,
      overdueCount: getOverdueTrainingCount(agent, trainings, today),
      offboardingPending: isOffboardingPending(agent, today),
    };
  });
}
