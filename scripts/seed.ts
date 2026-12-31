import { initializeApp } from 'firebase/app';
import {
  Timestamp,
  collection,
  connectFirestoreEmulator,
  doc,
  getDocs,
  getFirestore,
  writeBatch,
} from 'firebase/firestore';
import {
  addDaysToIsoDate,
  buildAgentEmail,
  getTodayIsoDate,
} from '../src/shared/data/derive.ts';
import type {
  AccessItemData,
  AgentAccessEntry,
  AgentData,
  AgentTitle,
  AgentTrainingEntry,
  ChangeLogEntryData,
  EmploymentStatus,
  SkillItemData,
  TeamItemData,
  TrainingItemData,
} from '../src/shared/data/types.ts';

// Strictly targets the local Firebase Emulator (demo-cx-backoffice).
const PROJECT_ID = 'demo-cx-backoffice';
const EMULATOR_HOST = '127.0.0.1';
const EMULATOR_PORT = 8080;

const app = initializeApp({ projectId: PROJECT_ID, apiKey: 'demo-api-key' });
const db = getFirestore(app);
connectFirestoreEmulator(db, EMULATOR_HOST, EMULATOR_PORT);

const COLLECTIONS = [
  'agents',
  'accesses',
  'skills',
  'trainings',
  'teams',
  'changeLog',
] as const;

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const TEAMS: Array<{ id: string } & TeamItemData> = [
  { id: 'team-aurora', name: 'Team Aurora', teamLeadName: 'Bessie Smith', archived: false },
  { id: 'team-fjord', name: 'Team Fjord', teamLeadName: 'Langston Hughes', archived: false },
  { id: 'team-polaris', name: 'Team Polaris', teamLeadName: 'Leonard Bernstein', archived: false },
  { id: 'team-tulip', name: 'Team Tulip', teamLeadName: 'Edith Windsor', archived: false },
];

const ACCESSES: Array<{ id: string } & AccessItemData> = [
  { id: 'payflow-back-office', name: 'PayFlow Back Office', section: 'payments', url: 'https://example.com/payflow-back-office', order: 1, archived: false },
  { id: 'cardgate-portal', name: 'CardGate Portal', section: 'payments', url: 'https://example.com/cardgate-portal', order: 2, archived: false },
  { id: 'walletbridge-admin', name: 'WalletBridge Admin', section: 'payments', url: 'https://example.com/walletbridge-admin', order: 3, archived: false },
  { id: 'banklink-console', name: 'BankLink Console', section: 'payments', url: 'https://example.com/banklink-console', order: 4, archived: false },
  { id: 'spinforge-back-office', name: 'SpinForge Back Office', section: 'game_providers', url: 'https://example.com/spinforge-back-office', order: 5, archived: false },
  { id: 'reelcraft-portal', name: 'ReelCraft Portal', section: 'game_providers', url: 'https://example.com/reelcraft-portal', order: 6, archived: false },
  { id: 'luckylabs-admin', name: 'LuckyLabs Admin', section: 'game_providers', url: 'https://example.com/luckylabs-admin', order: 7, archived: false },
  { id: 'tableking-back-office', name: 'TableKing Back Office', section: 'game_providers', url: 'https://example.com/tableking-back-office', order: 8, archived: false },
  { id: 'dixa', name: 'Dixa', section: 'other', url: 'https://example.com/dixa', order: 9, archived: false },
  { id: 'internal-back-office', name: 'Internal Back Office', section: 'other', url: 'https://example.com/internal-back-office', order: 10, archived: false },
  { id: 'help-centre-editor', name: 'Help Centre Editor', section: 'other', url: 'https://example.com/help-centre-editor', order: 11, archived: false },
  { id: 'shared-drive', name: 'Shared Drive', section: 'other', url: 'https://example.com/shared-drive', order: 12, archived: false },
];

const SKILLS: Array<{ id: string } & SkillItemData> = [
  { id: 'kyc', name: 'KYC', group: 'core', order: 1, archived: false },
  { id: 'wd', name: 'WD', group: 'core', order: 2, archived: false },
  { id: 'sweden-chats-mails', name: 'Sweden chats & mails', group: 'markets', order: 3, archived: false },
  { id: 'norway-chats-mails', name: 'Norway chats & mails', group: 'markets', order: 4, archived: false },
  { id: 'global-chats-mails', name: 'Global chats & mails', group: 'markets', order: 5, archived: false },
  { id: 'netherlands-chats-mails', name: 'Netherlands chats & mails', group: 'markets', order: 6, archived: false },
  { id: 'denmark-chats-mails', name: 'Denmark chats & mails', group: 'markets', order: 7, archived: false },
  { id: 'poland-chats-mails', name: 'Poland chats & mails', group: 'markets', order: 8, archived: false },
  { id: 'finland-chats-mails', name: 'Finland chats & mails', group: 'markets', order: 9, archived: false },
  { id: 'ontario-chats-mails', name: 'Ontario chats & mails', group: 'markets', order: 10, archived: false },
  { id: 'reopening', name: 'Reopening', group: 'specialist', order: 11, archived: false },
  { id: 'complaints', name: 'Complaints', group: 'specialist', order: 12, archived: false },
  { id: 'support-help-centre', name: 'Support Help Centre', group: 'specialist', order: 13, archived: false },
  { id: 'payments-help-centre', name: 'Payments Help Centre', group: 'specialist', order: 14, archived: false },
];

const TRAININGS: Array<{ id: string } & TrainingItemData> = [
  { id: 'cx-induction', name: 'CX Induction', recurrence: 'once', order: 1, archived: false },
  { id: 'kyc-fundamentals', name: 'KYC Fundamentals', recurrence: 'once', order: 2, archived: false },
  { id: 'payments-withdrawals', name: 'Payments & Withdrawals', recurrence: 'once', order: 3, archived: false },
  { id: 'aml-annual-refresher', name: 'AML Annual Refresher', recurrence: 'yearly', order: 4, archived: false },
  { id: 'responsible-gambling-annual', name: 'Responsible Gambling Annual', recurrence: 'yearly', order: 5, archived: false },
  { id: 'gdpr-annual', name: 'GDPR & Data Protection Annual', recurrence: 'yearly', order: 6, archived: false },
];

interface AgentBlueprint {
  firstName: string;
  lastName: string;
  title: AgentTitle;
  teamId: string;
  stageKind: 'hired' | 'in_training' | 'active' | 'left_clean' | 'left_pending' | 'moved_clean' | 'moved_pending';
  offsetDays: number; // startDate relative to today
  overdueAml?: boolean;
  marketSkillIds: string[];
  specialistSkillIds?: string[];
}

// 26 queer historical trailblazers (3 Hired, 5 In training, 14 Active, 2 Left, 2 Moved)
// Titles: 16 Agent, 5 Specialist, 3 Senior, 2 Ops Senior Specialist
const AGENT_BLUEPRINTS: AgentBlueprint[] = [
  // Hired (3) - start in 1–4 weeks
  { firstName: 'Alan', lastName: 'Turing', title: 'Agent', teamId: 'team-aurora', stageKind: 'hired', offsetDays: 7, marketSkillIds: ['global-chats-mails'] },
  { firstName: 'Marsha', lastName: 'Johnson', title: 'Agent', teamId: 'team-fjord', stageKind: 'hired', offsetDays: 14, marketSkillIds: ['sweden-chats-mails'] },
  { firstName: 'Sylvia', lastName: 'Rivera', title: 'Agent', teamId: 'team-polaris', stageKind: 'hired', offsetDays: 25, marketSkillIds: ['norway-chats-mails'] },

  // In training (5) - started 5–35 days ago, trainingEndDate = start + 42 days
  { firstName: 'Harvey', lastName: 'Milk', title: 'Agent', teamId: 'team-tulip', stageKind: 'in_training', offsetDays: -8, marketSkillIds: ['denmark-chats-mails'] },
  { firstName: 'Sally', lastName: 'Ride', title: 'Agent', teamId: 'team-aurora', stageKind: 'in_training', offsetDays: -14, marketSkillIds: ['ontario-chats-mails'] },
  { firstName: 'Freddie', lastName: 'Mercury', title: 'Agent', teamId: 'team-fjord', stageKind: 'in_training', offsetDays: -21, marketSkillIds: ['global-chats-mails', 'finland-chats-mails'] },
  { firstName: 'Frida', lastName: 'Kahlo', title: 'Agent', teamId: 'team-polaris', stageKind: 'in_training', offsetDays: -28, marketSkillIds: ['netherlands-chats-mails'] },
  { firstName: 'James', lastName: 'Baldwin', title: 'Agent', teamId: 'team-tulip', stageKind: 'in_training', offsetDays: -34, marketSkillIds: ['poland-chats-mails'] },

  // Active (14) - 4 with overdue AML Annual Refresher
  { firstName: 'Audre', lastName: 'Lorde', title: 'Ops Senior Specialist', teamId: 'team-aurora', stageKind: 'active', offsetDays: -540, marketSkillIds: ['global-chats-mails', 'sweden-chats-mails'], specialistSkillIds: ['complaints', 'support-help-centre'] },
  { firstName: 'Oscar', lastName: 'Wilde', title: 'Ops Senior Specialist', teamId: 'team-fjord', stageKind: 'active', offsetDays: -490, marketSkillIds: ['global-chats-mails', 'norway-chats-mails'], specialistSkillIds: ['reopening', 'payments-help-centre'] },
  { firstName: 'Virginia', lastName: 'Woolf', title: 'Senior', teamId: 'team-polaris', stageKind: 'active', offsetDays: -430, overdueAml: true, marketSkillIds: ['global-chats-mails', 'ontario-chats-mails'], specialistSkillIds: ['complaints'] },
  { firstName: 'Bayard', lastName: 'Rustin', title: 'Senior', teamId: 'team-tulip', stageKind: 'active', offsetDays: -410, marketSkillIds: ['sweden-chats-mails', 'denmark-chats-mails'], specialistSkillIds: ['reopening'] },
  { firstName: 'Lili', lastName: 'Elbe', title: 'Senior', teamId: 'team-aurora', stageKind: 'active', offsetDays: -380, marketSkillIds: ['netherlands-chats-mails', 'global-chats-mails'], specialistSkillIds: ['support-help-centre'] },
  { firstName: 'Josephine', lastName: 'Baker', title: 'Specialist', teamId: 'team-fjord', stageKind: 'active', offsetDays: -320, overdueAml: true, marketSkillIds: ['poland-chats-mails'], specialistSkillIds: ['reopening', 'complaints'] },
  { firstName: 'Marlene', lastName: 'Dietrich', title: 'Specialist', teamId: 'team-polaris', stageKind: 'active', offsetDays: -300, marketSkillIds: ['finland-chats-mails'], specialistSkillIds: ['payments-help-centre'] },
  { firstName: 'Lorraine', lastName: 'Hansberry', title: 'Specialist', teamId: 'team-tulip', stageKind: 'active', offsetDays: -260, marketSkillIds: ['ontario-chats-mails'], specialistSkillIds: ['support-help-centre'] },
  { firstName: 'Gertrude', lastName: 'Stein', title: 'Specialist', teamId: 'team-aurora', stageKind: 'active', offsetDays: -240, overdueAml: true, marketSkillIds: ['norway-chats-mails'], specialistSkillIds: ['complaints'] },
  { firstName: 'Tove', lastName: 'Jansson', title: 'Specialist', teamId: 'team-fjord', stageKind: 'active', offsetDays: -210, marketSkillIds: ['sweden-chats-mails', 'finland-chats-mails'], specialistSkillIds: ['payments-help-centre'] },
  { firstName: 'Selma', lastName: 'Lagerlöf', title: 'Agent', teamId: 'team-polaris', stageKind: 'active', offsetDays: -180, marketSkillIds: ['sweden-chats-mails'] },
  { firstName: 'Greta', lastName: 'Garbo', title: 'Agent', teamId: 'team-tulip', stageKind: 'active', offsetDays: -150, overdueAml: true, marketSkillIds: ['denmark-chats-mails'] },
  { firstName: 'Kim', lastName: 'Friele', title: 'Agent', teamId: 'team-aurora', stageKind: 'active', offsetDays: -120, marketSkillIds: ['norway-chats-mails'] },
  { firstName: 'Willem', lastName: 'Arondeus', title: 'Agent', teamId: 'team-fjord', stageKind: 'active', offsetDays: -95, marketSkillIds: ['netherlands-chats-mails'] },

  // Left (2) - one clean, one with 2 active accesses (offboarding pending)
  { firstName: 'Jim', lastName: 'Egan', title: 'Agent', teamId: 'team-polaris', stageKind: 'left_pending', offsetDays: -400, marketSkillIds: ['ontario-chats-mails'] },
  { firstName: 'Christine', lastName: 'Jorgensen', title: 'Agent', teamId: 'team-tulip', stageKind: 'left_clean', offsetDays: -460, marketSkillIds: ['denmark-chats-mails'] },

  // Moved (2) - one clean, one with offboarding pending
  { firstName: 'Magnus', lastName: 'Hirschfeld', title: 'Agent', teamId: 'team-aurora', stageKind: 'moved_pending', offsetDays: -360, marketSkillIds: ['global-chats-mails'] },
  { firstName: 'Rock', lastName: 'Hudson', title: 'Agent', teamId: 'team-fjord', stageKind: 'moved_clean', offsetDays: -340, marketSkillIds: ['global-chats-mails'] },
];

function getWdLimits(title: AgentTitle): { perPlayer: number; perDay: number } {
  switch (title) {
    case 'Ops Senior Specialist':
      return { perPlayer: 10000, perDay: 40000 };
    case 'Senior':
      return { perPlayer: 5000, perDay: 20000 };
    case 'Specialist':
      return { perPlayer: 3500, perDay: 10000 };
    default:
      return { perPlayer: 2000, perDay: 5000 };
  }
}

function buildDixaAlias(firstName: string, lastName: string): string {
  const clean = (part: string) =>
    part
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]/g, '');
  return `${clean(firstName)}.${clean(lastName).charAt(0)}`;
}

async function clearExistingData(): Promise<void> {
  for (const name of COLLECTIONS) {
    const snap = await getDocs(collection(db, name));
    if (snap.empty) continue;
    const batch = writeBatch(db);
    for (const docSnap of snap.docs) {
      batch.delete(docSnap.ref);
    }
    await batch.commit();
  }
}

async function seed(): Promise<void> {
  const today = getTodayIsoDate();
  const now = Timestamp.now();

  console.log(`Seeding local Firestore emulator (${PROJECT_ID}) with base date ${today}...`);
  await clearExistingData();

  const batch = writeBatch(db);

  for (const { id, ...data } of TEAMS) {
    batch.set(doc(db, 'teams', id), data);
  }
  for (const { id, ...data } of ACCESSES) {
    batch.set(doc(db, 'accesses', id), data);
  }
  for (const { id, ...data } of SKILLS) {
    batch.set(doc(db, 'skills', id), data);
  }
  for (const { id, ...data } of TRAININGS) {
    batch.set(doc(db, 'trainings', id), data);
  }

  AGENT_BLUEPRINTS.forEach((bp, index) => {
    const id = slugify(`${bp.firstName}-${bp.lastName}`);
    const startDate = addDaysToIsoDate(today, bp.offsetDays);
    const trainingEndDate = addDaysToIsoDate(startDate, 42);
    const { perPlayer, perDay } = getWdLimits(bp.title);

    let employmentStatus: EmploymentStatus = 'current';
    let lastDay: string | null = null;
    if (bp.stageKind === 'left_clean' || bp.stageKind === 'left_pending') {
      employmentStatus = 'left';
      lastDay = addDaysToIsoDate(today, bp.stageKind === 'left_pending' ? -5 : -45);
    } else if (bp.stageKind === 'moved_clean' || bp.stageKind === 'moved_pending') {
      employmentStatus = 'moved';
      lastDay = addDaysToIsoDate(today, bp.stageKind === 'moved_pending' ? -3 : -60);
    }

    const accesses: Record<string, AgentAccessEntry> = {};
    const makeAccess = (state: AgentAccessEntry['state'], updatedBy = 'Seed Script'): AgentAccessEntry => ({
      state,
      updatedAt: now,
      updatedBy,
    });

    if (bp.stageKind === 'hired') {
      ['dixa', 'internal-back-office', 'shared-drive', 'payflow-back-office', 'spinforge-back-office'].forEach(
        (accessId) => {
          accesses[accessId] = makeAccess('requested');
        },
      );
    } else if (bp.stageKind === 'in_training') {
      ['dixa', 'internal-back-office', 'shared-drive'].forEach((accessId) => {
        accesses[accessId] = makeAccess('active');
      });
      ['payflow-back-office', 'cardgate-portal', 'spinforge-back-office'].forEach((accessId) => {
        accesses[accessId] = makeAccess('requested');
      });
    } else if (bp.stageKind === 'active') {
      [
        'dixa',
        'internal-back-office',
        'shared-drive',
        'payflow-back-office',
        'cardgate-portal',
        'spinforge-back-office',
        'reelcraft-portal',
      ].forEach((accessId) => {
        accesses[accessId] = makeAccess('active');
      });
      if (bp.title === 'Specialist' || bp.title === 'Senior' || bp.title === 'Ops Senior Specialist') {
        accesses['walletbridge-admin'] = makeAccess('active');
        accesses['help-centre-editor'] = makeAccess('active');
      }
      if (bp.title === 'Senior' || bp.title === 'Ops Senior Specialist') {
        accesses['banklink-console'] = makeAccess('active');
        accesses['luckylabs-admin'] = makeAccess('active');
      }
    } else if (bp.stageKind === 'left_clean' || bp.stageKind === 'moved_clean') {
      ['dixa', 'internal-back-office', 'shared-drive', 'payflow-back-office'].forEach((accessId) => {
        accesses[accessId] = makeAccess('disabled');
      });
    } else if (bp.stageKind === 'left_pending') {
      accesses['dixa'] = makeAccess('active');
      accesses['payflow-back-office'] = makeAccess('active');
      accesses['internal-back-office'] = makeAccess('disabled');
      accesses['shared-drive'] = makeAccess('disabled');
    } else if (bp.stageKind === 'moved_pending') {
      accesses['dixa'] = makeAccess('active');
      accesses['cardgate-portal'] = makeAccess('requested');
      accesses['internal-back-office'] = makeAccess('disabled');
    }

    const skills: string[] = [...bp.marketSkillIds];
    if (bp.stageKind !== 'hired') {
      skills.push('kyc');
    }
    if (bp.stageKind === 'active' || bp.stageKind === 'left_clean' || bp.stageKind === 'left_pending' || bp.stageKind === 'moved_clean' || bp.stageKind === 'moved_pending') {
      skills.push('wd');
    }
    if (bp.specialistSkillIds) {
      skills.push(...bp.specialistSkillIds);
    }

    const trainings: Record<string, AgentTrainingEntry> = {};
    if (bp.stageKind === 'hired') {
      trainings['cx-induction'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(startDate, 7) };
      trainings['kyc-fundamentals'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(startDate, 21) };
      trainings['payments-withdrawals'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(startDate, 35) };
    } else if (bp.stageKind === 'in_training') {
      trainings['cx-induction'] = { status: 'completed', completedOn: addDaysToIsoDate(startDate, 2), dueDate: null };
      trainings['kyc-fundamentals'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(today, 10) };
      trainings['payments-withdrawals'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(today, 20) };
      trainings['aml-annual-refresher'] = { status: 'pending', completedOn: null, dueDate: addDaysToIsoDate(today, 25) };
    } else {
      trainings['cx-induction'] = { status: 'completed', completedOn: addDaysToIsoDate(startDate, 3), dueDate: null };
      trainings['kyc-fundamentals'] = { status: 'completed', completedOn: addDaysToIsoDate(startDate, 14), dueDate: null };
      trainings['payments-withdrawals'] = { status: 'completed', completedOn: addDaysToIsoDate(startDate, 28), dueDate: null };
      trainings['aml-annual-refresher'] = {
        status: 'completed',
        // Completed 400 days ago → overdue (~35 days past next due)
        completedOn: bp.overdueAml
          ? addDaysToIsoDate(today, -400)
          : addDaysToIsoDate(today, -(60 + (index % 150))),
        dueDate: null,
      };
      trainings['responsible-gambling-annual'] = {
        status: 'completed',
        completedOn: addDaysToIsoDate(today, -(45 + (index % 120))),
        dueDate: null,
      };
      trainings['gdpr-annual'] = {
        status: 'completed',
        completedOn: addDaysToIsoDate(today, -(30 + (index % 160))),
        dueDate: null,
      };
    }

    const agentData: AgentData = {
      firstName: bp.firstName,
      lastName: bp.lastName,
      email: buildAgentEmail(bp.firstName, bp.lastName),
      title: bp.title,
      teamId: bp.teamId,
      startDate,
      trainingEndDate,
      employmentStatus,
      lastDay,
      backOfficeId: `BO-${10421 + index}`,
      dixaAlias: buildDixaAlias(bp.firstName, bp.lastName),
      wdLimitPerPlayerEur: perPlayer,
      wdLimitPerDayEur: perDay,
      accesses,
      skills,
      trainings,
      createdAt: now,
      updatedAt: now,
    };

    batch.set(doc(db, 'agents', id), agentData);
  });

  const sampleLogs: ChangeLogEntryData[] = [
    {
      agentId: 'audre-lorde',
      agentName: 'Audre Lorde',
      at: now,
      actorRole: 'trainer',
      actorName: 'David',
      field: 'accesses.payflow-back-office',
      from: 'requested',
      to: 'active',
      summary: 'David (Trainer) set PayFlow Back Office to Active',
    },
    {
      agentId: 'harvey-milk',
      agentName: 'Harvey Milk',
      at: now,
      actorRole: 'team_lead',
      actorName: 'Lauren',
      field: 'skills.kyc',
      from: false,
      to: true,
      summary: 'Lauren (Team Lead) added skill KYC',
    },
  ];
  sampleLogs.forEach((entry) => {
    batch.set(doc(collection(db, 'changeLog')), entry);
  });

  await batch.commit();

  console.log(
    `Seed complete: ${TEAMS.length} teams, ${ACCESSES.length} accesses, ${SKILLS.length} skills, ${TRAININGS.length} trainings, ${AGENT_BLUEPRINTS.length} agents, ${sampleLogs.length} sample change-log entries.`,
  );
  process.exit(0);
}

seed().catch((error) => {
  console.error('Failed to seed the local Firestore emulator:', error);
  console.error('Make sure the emulator is running first (npm.cmd run emulator or npm.cmd run dev:all).');
  process.exit(1);
});
