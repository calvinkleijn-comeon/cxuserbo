import {
  Timestamp,
  addDoc,
  arrayRemove,
  arrayUnion,
  collection,
  deleteField,
  doc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import type { DocumentData, UpdateData } from 'firebase/firestore';
import { addDaysToIsoDate, buildAgentEmail, getAgentFullName } from './derive';
import { db } from './firebase';
import {
  ROLE_LABELS,
  assertPermission,
  canEditAgentProgress,
  canManageAgentDetails,
  canManageCatalogues,
  canOffboardAgent,
} from './permissions';
import type {
  AccessItem,
  AccessState,
  Actor,
  Agent,
  AgentBasicDetailsUpdate,
  AgentData,
  CatalogueDataByKind,
  CatalogueKind,
  ChangeLogEntryData,
  NewAgentInput,
  SkillItem,
  TrainingItem,
  TrainingStatus,
} from './types';

function actorLabel(actor: Actor): string {
  const name = actor.name.trim() || 'Unnamed';
  return `${name} (${ROLE_LABELS[actor.role]})`;
}

function normalizeActorName(actor: Actor): string {
  return actor.name.trim() || 'Unnamed';
}

function makeChangeLogDoc(
  actor: Actor,
  agentId: string,
  agentName: string,
  field: string,
  from: ChangeLogEntryData['from'],
  to: ChangeLogEntryData['to'],
  summary: string,
): ChangeLogEntryData {
  return {
    agentId,
    agentName,
    at: Timestamp.now(),
    actorRole: actor.role,
    actorName: normalizeActorName(actor),
    field,
    from,
    to,
    summary,
  };
}

function formatAccessStateLabel(state: AccessState | null): string {
  if (!state) return 'None';
  return state.charAt(0).toUpperCase() + state.slice(1);
}

export async function setAccessState(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'accesses'>,
  access: Pick<AccessItem, 'id' | 'name'>,
  nextState: AccessState | null,
): Promise<void> {
  assertPermission(
    canEditAgentProgress(actor.role),
    'Your current role is not allowed to change access states.',
  );

  const previousState = agent.accesses?.[access.id]?.state ?? null;
  if (previousState === nextState) return;

  const now = Timestamp.now();
  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  if (nextState === null) {
    batch.update(agentRef, {
      [`accesses.${access.id}`]: deleteField(),
      updatedAt: now,
    });
  } else {
    batch.update(agentRef, {
      [`accesses.${access.id}`]: {
        state: nextState,
        updatedAt: now,
        updatedBy: normalizeActorName(actor),
      },
      updatedAt: now,
    });
  }

  const summary =
    nextState === null
      ? `${actorLabel(actor)} cleared ${access.name}`
      : `${actorLabel(actor)} set ${access.name} to ${formatAccessStateLabel(nextState)}`;

  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      `accesses.${access.id}`,
      previousState,
      nextState,
      summary,
    ),
  );

  await batch.commit();
}

export async function addSkill(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'skills'>,
  skill: Pick<SkillItem, 'id' | 'name'>,
): Promise<void> {
  assertPermission(
    canEditAgentProgress(actor.role),
    'Your current role is not allowed to add skills.',
  );

  if (agent.skills?.includes(skill.id)) return;

  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  batch.update(agentRef, {
    skills: arrayUnion(skill.id),
    updatedAt: Timestamp.now(),
  });
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      `skills.${skill.id}`,
      false,
      true,
      `${actorLabel(actor)} added skill ${skill.name}`,
    ),
  );

  await batch.commit();
}

export async function removeSkill(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'skills'>,
  skill: Pick<SkillItem, 'id' | 'name'>,
): Promise<void> {
  assertPermission(
    canEditAgentProgress(actor.role),
    'Your current role is not allowed to remove skills.',
  );

  if (!agent.skills?.includes(skill.id)) return;

  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  batch.update(agentRef, {
    skills: arrayRemove(skill.id),
    updatedAt: Timestamp.now(),
  });
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      `skills.${skill.id}`,
      true,
      false,
      `${actorLabel(actor)} removed skill ${skill.name}`,
    ),
  );

  await batch.commit();
}

export async function setTrainingStatus(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'trainings'>,
  training: Pick<TrainingItem, 'id' | 'name'>,
  status: TrainingStatus,
  completedOn: string | null = null,
  dueDate: string | null = null,
): Promise<void> {
  assertPermission(
    canEditAgentProgress(actor.role),
    'Your current role is not allowed to change training records.',
  );

  const previous = agent.trainings?.[training.id];
  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  const nextCompletedOn = status === 'completed' ? completedOn : null;
  const nextDueDate = status === 'pending' ? dueDate : null;

  batch.update(agentRef, {
    [`trainings.${training.id}`]: {
      status,
      completedOn: nextCompletedOn,
      dueDate: nextDueDate,
    },
    updatedAt: Timestamp.now(),
  });

  const statusLabel = status === 'completed' ? 'Completed' : 'Pending';
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      `trainings.${training.id}`,
      previous?.status ?? null,
      status,
      `${actorLabel(actor)} marked ${training.name} as ${statusLabel}`,
    ),
  );

  await batch.commit();
}

export async function setTrainingEndDate(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'trainingEndDate'>,
  trainingEndDate: string,
): Promise<void> {
  assertPermission(
    canEditAgentProgress(actor.role),
    'Your current role is not allowed to change training end dates.',
  );

  if (agent.trainingEndDate === trainingEndDate) return;

  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  batch.update(agentRef, {
    trainingEndDate,
    updatedAt: Timestamp.now(),
  });
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      'trainingEndDate',
      agent.trainingEndDate,
      trainingEndDate,
      `${actorLabel(actor)} set training end date to ${trainingEndDate}`,
    ),
  );

  await batch.commit();
}

export async function offboardAgent(
  actor: Actor,
  agent: Pick<Agent, 'id' | 'firstName' | 'lastName' | 'employmentStatus' | 'lastDay'>,
  employmentStatus: 'left' | 'moved',
  lastDay: string,
): Promise<void> {
  assertPermission(
    canOffboardAgent(actor.role),
    'Your current role is not allowed to offboard agents.',
  );

  if (!lastDay.trim()) {
    throw new Error('A last day is required when marking an agent as Left or Moved.');
  }

  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const logRef = doc(collection(db, 'changeLog'));
  const agentName = getAgentFullName(agent);

  batch.update(agentRef, {
    employmentStatus,
    lastDay: lastDay.trim(),
    updatedAt: Timestamp.now(),
  });

  const statusLabel = employmentStatus === 'left' ? 'Left' : 'Moved to another team';
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agent.id,
      agentName,
      'employmentStatus',
      agent.employmentStatus,
      employmentStatus,
      `${actorLabel(actor)} marked ${agentName} as ${statusLabel} (last day ${lastDay.trim()})`,
    ),
  );

  await batch.commit();
}

export async function addAgent(actor: Actor, input: NewAgentInput): Promise<string> {
  assertPermission(
    canManageAgentDetails(actor.role),
    'Only Admins can add new hires.',
  );

  const now = Timestamp.now();
  const agentRef = doc(collection(db, 'agents'));
  const logRef = doc(collection(db, 'changeLog'));

  const email = input.email?.trim() || buildAgentEmail(input.firstName, input.lastName);
  const trainingEndDate =
    input.trainingEndDate?.trim() || addDaysToIsoDate(input.startDate, 42);

  const agentData: AgentData = {
    firstName: input.firstName.trim(),
    lastName: input.lastName.trim(),
    email,
    title: input.title,
    teamId: input.teamId,
    startDate: input.startDate,
    trainingEndDate,
    employmentStatus: 'current',
    lastDay: null,
    backOfficeId: input.backOfficeId.trim(),
    dixaAlias: input.dixaAlias.trim(),
    wdLimitPerPlayerEur: input.wdLimitPerPlayerEur,
    wdLimitPerDayEur: input.wdLimitPerDayEur,
    accesses: {},
    skills: [],
    trainings: {},
    createdAt: now,
    updatedAt: now,
  };

  const agentName = getAgentFullName(agentData);
  const batch = writeBatch(db);
  batch.set(agentRef, agentData);
  batch.set(
    logRef,
    makeChangeLogDoc(
      actor,
      agentRef.id,
      agentName,
      'created',
      null,
      'created',
      `${actorLabel(actor)} added new hire ${agentName}`,
    ),
  );

  await batch.commit();
  return agentRef.id;
}

const BASIC_DETAIL_LABELS: Record<keyof AgentBasicDetailsUpdate, string> = {
  firstName: 'first name',
  lastName: 'last name',
  email: 'email',
  title: 'title',
  teamId: 'team',
  startDate: 'start date',
  backOfficeId: 'back office ID',
  dixaAlias: 'Dixa alias',
  wdLimitPerPlayerEur: 'WD limit per player',
  wdLimitPerDayEur: 'WD limit per day',
};

export async function updateAgentDetails(
  actor: Actor,
  agent: Agent,
  updates: AgentBasicDetailsUpdate,
): Promise<void> {
  assertPermission(
    canManageAgentDetails(actor.role),
    'Only Admins can edit basic agent details.',
  );

  const changedKeys = (Object.keys(updates) as (keyof AgentBasicDetailsUpdate)[]).filter(
    (key) => updates[key] !== undefined && updates[key] !== agent[key],
  );
  if (changedKeys.length === 0) return;

  const batch = writeBatch(db);
  const agentRef = doc(db, 'agents', agent.id);
  const nextFirstName = updates.firstName ?? agent.firstName;
  const nextLastName = updates.lastName ?? agent.lastName;
  const agentName = getAgentFullName({ firstName: nextFirstName, lastName: nextLastName });

  const patch: UpdateData<AgentData> = { updatedAt: Timestamp.now() };
  for (const key of changedKeys) {
    const nextValue = updates[key];
    patch[key] = nextValue as never;
    const logRef = doc(collection(db, 'changeLog'));
    const label = BASIC_DETAIL_LABELS[key];
    batch.set(
      logRef,
      makeChangeLogDoc(
        actor,
        agent.id,
        agentName,
        key,
        agent[key] ?? null,
        nextValue ?? null,
        `${actorLabel(actor)} updated ${label} to ${String(nextValue)}`,
      ),
    );
  }

  batch.update(agentRef, patch);
  await batch.commit();
}

export async function addCatalogueItem<K extends CatalogueKind>(
  actor: Actor,
  kind: K,
  data: CatalogueDataByKind[K],
): Promise<string> {
  assertPermission(
    canManageCatalogues(actor.role),
    'Only Admins can manage catalogues.',
  );

  const docRef = await addDoc(collection(db, kind), data);
  return docRef.id;
}

export async function updateCatalogueItem<K extends CatalogueKind>(
  actor: Actor,
  kind: K,
  id: string,
  updates: Partial<CatalogueDataByKind[K]>,
): Promise<void> {
  assertPermission(
    canManageCatalogues(actor.role),
    'Only Admins can manage catalogues.',
  );

  await updateDoc(doc(db, kind, id), updates as UpdateData<DocumentData>);
}

export async function setCatalogueItemArchived<K extends CatalogueKind>(
  actor: Actor,
  kind: K,
  id: string,
  archived: boolean,
): Promise<void> {
  assertPermission(
    canManageCatalogues(actor.role),
    'Only Admins can archive or restore catalogue items.',
  );

  await updateDoc(doc(db, kind, id), { archived });
}
