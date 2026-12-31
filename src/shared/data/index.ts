export { db, isUsingEmulator, EMULATOR_HOST, EMULATOR_PORT } from './firebase';

export type {
  AccessItem,
  AccessItemData,
  AccessSection,
  AccessState,
  Actor,
  Agent,
  AgentAccessEntry,
  AgentBasicDetailsUpdate,
  AgentData,
  AgentTitle,
  AgentTrainingEntry,
  CatalogueDataByKind,
  CatalogueKind,
  ChangeLogEntry,
  ChangeLogEntryData,
  EmploymentStatus,
  NewAgentInput,
  Role,
  SkillGroup,
  SkillItem,
  SkillItemData,
  TeamItem,
  TeamItemData,
  TrainingItem,
  TrainingItemData,
  TrainingRecurrence,
  TrainingStatus,
} from './types';

export {
  ROLE_LABELS,
  canEditAgentProgress,
  canManageAgentDetails,
  canManageCatalogues,
  canOffboardAgent,
  canViewAllAgents,
} from './permissions';

export {
  STAGE_LABELS,
  TRAINING_DUE_SOON_DAYS,
  addDaysToIsoDate,
  addYearsToIsoDate,
  buildAgentEmail,
  diffInDays,
  formatDisplayDate,
  formatEur,
  formatIsoDate,
  getAgentFullName,
  getAgentStage,
  getAgentStageLabel,
  getOverdueTrainingCount,
  getTodayIsoDate,
  getTrainingDueInfo,
  isOffboardingPending,
  matchesDefaultAgentFilter,
  parseIsoDate,
} from './derive';
export type { AgentStage, TrainingDueInfo, TrainingDueState } from './derive';

export {
  getReadableErrorMessage,
  useAccesses,
  useAgent,
  useAgents,
  useChangeLog,
  useSkills,
  useTeams,
  useTrainings,
} from './hooks';
export type { DataState } from './hooks';

export {
  addAgent,
  addCatalogueItem,
  addSkill,
  offboardAgent,
  removeSkill,
  setAccessState,
  setCatalogueItemArchived,
  setTrainingEndDate,
  setTrainingStatus,
  updateAgentDetails,
  updateCatalogueItem,
} from './actions';
