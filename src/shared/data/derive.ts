import type { Agent, AgentTrainingEntry, TrainingItem } from './types';

export type AgentStage = 'hired' | 'in_training' | 'active' | 'left' | 'moved';

export const STAGE_LABELS: Record<AgentStage, string> = {
  hired: 'Hired',
  in_training: 'In training',
  active: 'Active',
  left: 'Left',
  moved: 'Moved to another team',
};

export type TrainingDueState = 'ok' | 'due_soon' | 'overdue' | 'pending' | 'completed';

export interface TrainingDueInfo {
  state: TrainingDueState;
  label: string;
  nextDueDate: string | null;
}

export const TRAINING_DUE_SOON_DAYS = 30;

function pad2(value: number): string {
  return String(value).padStart(2, '0');
}

export function getTodayIsoDate(now: Date = new Date()): string {
  return `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
}

export function parseIsoDate(dateStr: string): Date {
  const [year, month, day] = dateStr.split('-').map(Number);
  return new Date(year, month - 1, day);
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function addDaysToIsoDate(dateStr: string, days: number): string {
  const date = parseIsoDate(dateStr);
  date.setDate(date.getDate() + days);
  return formatIsoDate(date);
}

export function addYearsToIsoDate(dateStr: string, years: number): string {
  const [year, month, day] = dateStr.split('-').map(Number);
  const targetYear = year + years;
  const maxDay = new Date(targetYear, month, 0).getDate();
  const safeDay = Math.min(day, maxDay);
  return `${targetYear}-${pad2(month)}-${pad2(safeDay)}`;
}

export function diffInDays(fromIso: string, toIso: string): number {
  const from = parseIsoDate(fromIso);
  const to = parseIsoDate(toIso);
  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / 86_400_000);
}

// Derived stage (AGENTS.md section 6)
export function getAgentStage(
  agent: Pick<Agent, 'employmentStatus' | 'startDate' | 'trainingEndDate'>,
  today: string = getTodayIsoDate(),
): AgentStage {
  if (agent.employmentStatus === 'left') return 'left';
  if (agent.employmentStatus === 'moved') return 'moved';
  if (today < agent.startDate) return 'hired';
  if (today < agent.trainingEndDate) return 'in_training';
  return 'active';
}

export function getAgentStageLabel(
  agent: Pick<Agent, 'employmentStatus' | 'startDate' | 'trainingEndDate'>,
  today: string = getTodayIsoDate(),
): string {
  return STAGE_LABELS[getAgentStage(agent, today)];
}

// Offboarding pending: left/moved AND any access is requested or active
export function isOffboardingPending(
  agent: Pick<Agent, 'employmentStatus' | 'startDate' | 'trainingEndDate' | 'accesses'>,
  today: string = getTodayIsoDate(),
): boolean {
  const stage = getAgentStage(agent, today);
  if (stage !== 'left' && stage !== 'moved') return false;
  return Object.values(agent.accesses ?? {}).some(
    (entry) => entry.state === 'requested' || entry.state === 'active',
  );
}

// Default list filter: everyone except left/moved people with no offboarding pending
export function matchesDefaultAgentFilter(
  agent: Pick<Agent, 'employmentStatus' | 'startDate' | 'trainingEndDate' | 'accesses'>,
  today: string = getTodayIsoDate(),
): boolean {
  const stage = getAgentStage(agent, today);
  if (stage === 'left' || stage === 'moved') {
    return isOffboardingPending(agent, today);
  }
  return true;
}

// Training due state (AGENTS.md section 6)
export function getTrainingDueInfo(
  training: Pick<TrainingItem, 'recurrence'>,
  entry: AgentTrainingEntry | undefined,
  today: string = getTodayIsoDate(),
): TrainingDueInfo {
  if (!entry || entry.status === 'pending') {
    const dueDate = entry?.dueDate ?? null;
    if (dueDate && dueDate < today) {
      return { state: 'overdue', label: 'Overdue', nextDueDate: dueDate };
    }
    if (dueDate && diffInDays(today, dueDate) <= TRAINING_DUE_SOON_DAYS) {
      return { state: 'due_soon', label: 'Due soon', nextDueDate: dueDate };
    }
    return { state: 'pending', label: 'Pending', nextDueDate: dueDate };
  }

  if (training.recurrence === 'yearly' && entry.completedOn) {
    const nextDueDate = addYearsToIsoDate(entry.completedOn, 1);
    if (today > nextDueDate) {
      return { state: 'overdue', label: 'Overdue', nextDueDate };
    }
    if (diffInDays(today, nextDueDate) <= TRAINING_DUE_SOON_DAYS) {
      return { state: 'due_soon', label: 'Due soon', nextDueDate };
    }
    return { state: 'ok', label: 'Up to date', nextDueDate };
  }

  return { state: 'completed', label: 'Completed', nextDueDate: null };
}

export function getOverdueTrainingCount(
  agent: Pick<Agent, 'trainings'>,
  trainings: readonly TrainingItem[],
  today: string = getTodayIsoDate(),
): number {
  return trainings.reduce((count, training) => {
    const info = getTrainingDueInfo(training, agent.trainings?.[training.id], today);
    return info.state === 'overdue' ? count + 1 : count;
  }, 0);
}

export function buildAgentEmail(firstName: string, lastName: string): string {
  const clean = (part: string) =>
    part
      .trim()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '');
  return `${clean(firstName)}.${clean(lastName)}@comeon.com`;
}

export function getAgentFullName(agent: Pick<Agent, 'firstName' | 'lastName'>): string {
  return `${agent.firstName} ${agent.lastName}`.trim();
}

export function formatDisplayDate(isoDate: string | null): string {
  if (!isoDate) return '—';
  const date = parseIsoDate(isoDate);
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatEur(amount: number): string {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(amount);
}
