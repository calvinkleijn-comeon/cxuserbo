import assert from 'node:assert/strict';
import test from 'node:test';
import {
  buildAgentEmail,
  getAgentStage,
  getTrainingDueInfo,
  isOffboardingPending,
  matchesDefaultAgentFilter,
} from './derive.ts';

const TODAY = '2026-12-31';

test('getAgentStage computes hired, in_training, active, left, and moved', () => {
  assert.equal(
    getAgentStage(
      { employmentStatus: 'current', startDate: '2027-01-10', trainingEndDate: '2027-02-21' },
      TODAY,
    ),
    'hired',
  );
  assert.equal(
    getAgentStage(
      { employmentStatus: 'current', startDate: '2026-12-20', trainingEndDate: '2027-01-31' },
      TODAY,
    ),
    'in_training',
  );
  assert.equal(
    getAgentStage(
      { employmentStatus: 'current', startDate: '2026-01-10', trainingEndDate: '2026-02-21' },
      TODAY,
    ),
    'active',
  );
  assert.equal(
    getAgentStage(
      { employmentStatus: 'left', startDate: '2026-01-10', trainingEndDate: '2026-02-21' },
      TODAY,
    ),
    'left',
  );
  assert.equal(
    getAgentStage(
      { employmentStatus: 'moved', startDate: '2026-01-10', trainingEndDate: '2026-02-21' },
      TODAY,
    ),
    'moved',
  );
});

test('isOffboardingPending and matchesDefaultAgentFilter follow section 6', () => {
  const leftClean = {
    employmentStatus: 'left' as const,
    startDate: '2025-01-01',
    trainingEndDate: '2025-02-12',
    accesses: {
      dixa: { state: 'disabled' as const, updatedAt: null as never, updatedBy: 'Admin' },
    },
  };
  const leftPending = {
    ...leftClean,
    accesses: {
      dixa: { state: 'active' as const, updatedAt: null as never, updatedBy: 'Admin' },
    },
  };
  const activeAgent = {
    employmentStatus: 'current' as const,
    startDate: '2025-01-01',
    trainingEndDate: '2025-02-12',
    accesses: {},
  };

  assert.equal(isOffboardingPending(leftClean, TODAY), false);
  assert.equal(matchesDefaultAgentFilter(leftClean, TODAY), false);

  assert.equal(isOffboardingPending(leftPending, TODAY), true);
  assert.equal(matchesDefaultAgentFilter(leftPending, TODAY), true);

  assert.equal(isOffboardingPending(activeAgent, TODAY), false);
  assert.equal(matchesDefaultAgentFilter(activeAgent, TODAY), true);
});

test('getTrainingDueInfo handles yearly due soon, overdue, ok, and pending overdue', () => {
  const yearly = { recurrence: 'yearly' as const };
  const once = { recurrence: 'once' as const };

  assert.equal(
    getTrainingDueInfo(
      yearly,
      { status: 'completed', completedOn: '2025-12-01', dueDate: null },
      TODAY,
    ).state,
    'overdue',
  );
  assert.equal(
    getTrainingDueInfo(
      yearly,
      { status: 'completed', completedOn: '2026-01-15', dueDate: null },
      TODAY,
    ).state,
    'due_soon',
  );
  assert.equal(
    getTrainingDueInfo(
      yearly,
      { status: 'completed', completedOn: '2026-09-01', dueDate: null },
      TODAY,
    ).state,
    'ok',
  );
  assert.equal(
    getTrainingDueInfo(
      once,
      { status: 'pending', completedOn: null, dueDate: '2026-12-01' },
      TODAY,
    ).state,
    'overdue',
  );
  assert.equal(
    getTrainingDueInfo(
      once,
      { status: 'completed', completedOn: '2026-02-01', dueDate: null },
      TODAY,
    ).state,
    'completed',
  );
});

test('buildAgentEmail removes accents and lowercases', () => {
  assert.equal(buildAgentEmail('Selma', 'Lagerlöf'), 'selma.lagerlof@comeon.com');
  assert.equal(buildAgentEmail('Alan', 'Turing'), 'alan.turing@comeon.com');
});
