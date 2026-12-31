import { useEffect, useMemo, useRef, useState } from 'react';
import {
  STAGE_LABELS,
  addSkill,
  canEditAgentProgress,
  canOffboardAgent,
  formatDisplayDate,
  formatEur,
  getAgentFullName,
  getAgentStage,
  getReadableErrorMessage,
  getTodayIsoDate,
  getTrainingDueInfo,
  isOffboardingPending,
  offboardAgent,
  removeSkill,
  setAccessState,
  setTrainingEndDate,
  setTrainingStatus,
  useChangeLog,
} from '../../shared/data';
import type {
  AccessItem,
  AccessSection,
  AccessState,
  Agent,
  AgentStage,
  ChangeLogEntry,
  SkillGroup,
  SkillItem,
  TeamItem,
  TrainingDueState,
  TrainingItem,
} from '../../shared/data';
import { useViewAs } from '../../shared/viewAs';

interface AgentSidePanelProps {
  agent: Agent;
  teams: readonly TeamItem[];
  accesses: readonly AccessItem[];
  skills: readonly SkillItem[];
  trainings: readonly TrainingItem[];
  onClose: () => void;
}

const STAGE_BADGE_CLASSES: Record<AgentStage, string> = {
  hired: 'bg-mint text-ink',
  in_training: 'bg-mint text-ink',
  active: 'bg-neon text-ink shadow-[0_0_14px_rgba(52,239,114,0.4)]',
  left: 'bg-muted-bg text-ink',
  moved: 'bg-muted-bg text-ink',
};

const ACCESS_SECTIONS: readonly { key: AccessSection; label: string }[] = [
  { key: 'payments', label: 'Payments' },
  { key: 'game_providers', label: 'Game providers' },
  { key: 'other', label: 'Other' },
] as const;

const ACCESS_STATE_OPTIONS: readonly {
  value: AccessState | null;
  label: string;
  activeClass: string;
}[] = [
  { value: null, label: 'None', activeClass: 'bg-surface text-ink shadow-[0_4px_12px_-4px_rgba(45,49,45,0.16)]' },
  { value: 'requested', label: 'Requested', activeClass: 'bg-mint text-ink' },
  {
    value: 'active',
    label: 'Active',
    activeClass: 'bg-neon text-ink shadow-[0_0_16px_rgba(52,239,114,0.45)]',
  },
  { value: 'disabled', label: 'Disabled', activeClass: 'bg-muted-bg text-ink' },
] as const;

const SKILL_GROUPS: readonly { key: SkillGroup; label: string }[] = [
  { key: 'core', label: 'Core' },
  { key: 'markets', label: 'Markets' },
  { key: 'specialist', label: 'Specialist' },
] as const;

const TRAINING_BADGE_CLASSES: Record<TrainingDueState, string> = {
  completed: 'bg-neon text-ink shadow-[0_0_12px_rgba(52,239,114,0.35)]',
  ok: 'bg-neon text-ink shadow-[0_0_12px_rgba(52,239,114,0.35)]',
  due_soon: 'bg-warn-bg text-warn-ink',
  overdue: 'bg-danger-bg text-danger-ink',
  pending: 'bg-mint text-ink',
};

function isCompleteIsoDate(value: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function formatLogTimestamp(entry: ChangeLogEntry): string {
  const date = entry.at?.toDate?.();
  if (!date) return 'Just now';
  const day = date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
  const time = date.toLocaleTimeString('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
  });
  return `${day}, ${time}`;
}

export function AgentSidePanel({
  agent,
  teams,
  accesses,
  skills,
  trainings,
  onClose,
}: AgentSidePanelProps) {
  const { actor } = useViewAs();
  const {
    data: changeLog,
    loading: logLoading,
    error: logError,
  } = useChangeLog(agent.id);

  const canEdit = canEditAgentProgress(actor.role);
  const canOffboard = canOffboardAgent(actor.role);

  const [pendingKeys, setPendingKeys] = useState<ReadonlySet<string>>(() => new Set());
  const [saveError, setSaveError] = useState<string | null>(null);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const savedTimerRef = useRef<number | null>(null);

  const [trainingEndDraft, setTrainingEndDraft] = useState(agent.trainingEndDate);
  const [offboardStatus, setOffboardStatus] = useState<'left' | 'moved'>(() =>
    agent.employmentStatus === 'moved' ? 'moved' : 'left',
  );
  const [offboardLastDay, setOffboardLastDay] = useState(
    () => agent.lastDay ?? getTodayIsoDate(),
  );

  useEffect(() => {
    setTrainingEndDraft(agent.trainingEndDate);
  }, [agent.id, agent.trainingEndDate]);

  useEffect(() => {
    setOffboardStatus(agent.employmentStatus === 'moved' ? 'moved' : 'left');
    setOffboardLastDay(agent.lastDay ?? getTodayIsoDate());
  }, [agent.id, agent.employmentStatus, agent.lastDay]);

  useEffect(() => {
    setSaveError(null);
    setSavedNotice(null);
  }, [agent.id]);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event: KeyboardEvent): void {
      if (event.key === 'Escape') {
        onClose();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, [onClose]);

  const team = useMemo(
    () => teams.find((item) => item.id === agent.teamId) ?? null,
    [teams, agent.teamId],
  );

  const today = getTodayIsoDate();
  const stage = getAgentStage(agent, today);
  const offboardingPending = isOffboardingPending(agent, today);

  const visibleAccesses = useMemo(
    () => accesses.filter((item) => !item.archived || Boolean(agent.accesses?.[item.id])),
    [accesses, agent.accesses],
  );

  const visibleSkills = useMemo(
    () => skills.filter((item) => !item.archived || (agent.skills ?? []).includes(item.id)),
    [skills, agent.skills],
  );

  const visibleTrainings = useMemo(
    () => trainings.filter((item) => !item.archived || Boolean(agent.trainings?.[item.id])),
    [trainings, agent.trainings],
  );

  const openAccessCount = useMemo(
    () =>
      Object.values(agent.accesses ?? {}).filter(
        (entry) => entry.state === 'requested' || entry.state === 'active',
      ).length,
    [agent.accesses],
  );

  function showSaved(message: string): void {
    setSavedNotice(message);
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      setSavedNotice(null);
      savedTimerRef.current = null;
    }, 2200);
  }

  async function runSave(key: string, successMessage: string, action: () => Promise<void>): Promise<void> {
    setSaveError(null);
    setPendingKeys((prev) => {
      const next = new Set(prev);
      next.add(key);
      return next;
    });

    try {
      await action();
      showSaved(successMessage);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Something went wrong while saving.';
      setSaveError(message);
    } finally {
      setPendingKeys((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  }

  function handleTrainingEndChange(nextDate: string): void {
    setTrainingEndDraft(nextDate);
    if (!isCompleteIsoDate(nextDate) || nextDate === agent.trainingEndDate) return;
    void runSave('trainingEndDate', 'Training end date saved', () =>
      setTrainingEndDate(actor, agent, nextDate),
    );
  }

  function handleAccessStateChange(access: AccessItem, nextState: AccessState | null): void {
    const currentState = agent.accesses?.[access.id]?.state ?? null;
    if (currentState === nextState) return;
    void runSave(`access:${access.id}`, `${access.name} updated`, () =>
      setAccessState(actor, agent, access, nextState),
    );
  }

  function handleSkillToggle(skill: SkillItem): void {
    const hasSkill = (agent.skills ?? []).includes(skill.id);
    if (hasSkill) {
      void runSave(`skill:${skill.id}`, `Removed ${skill.name}`, () =>
        removeSkill(actor, agent, skill),
      );
    } else {
      void runSave(`skill:${skill.id}`, `Added ${skill.name}`, () =>
        addSkill(actor, agent, skill),
      );
    }
  }

  function handleTrainingComplete(training: TrainingItem, completedOn?: string): void {
    const dateValue = completedOn ?? getTodayIsoDate();
    if (!isCompleteIsoDate(dateValue)) return;
    void runSave(`training:${training.id}`, `${training.name} saved`, () =>
      setTrainingStatus(actor, agent, training, 'completed', dateValue, null),
    );
  }

  function handleTrainingPending(training: TrainingItem, dueDate: string | null): void {
    void runSave(`training:${training.id}`, `${training.name} saved`, () =>
      setTrainingStatus(actor, agent, training, 'pending', null, dueDate),
    );
  }

  function handleOffboardSubmit(event: React.FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    if (!isCompleteIsoDate(offboardLastDay)) {
      setSaveError('Please pick a valid last day before saving offboarding.');
      return;
    }
    const label = offboardStatus === 'left' ? 'Left' : 'Moved to another team';
    void runSave('offboard', `Marked as ${label}`, () =>
      offboardAgent(actor, agent, offboardStatus, offboardLastDay),
    );
  }

  const isSaving = pendingKeys.size > 0;
  const fullName = getAgentFullName(agent);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <button
        type="button"
        aria-label="Close agent panel"
        onClick={onClose}
        className="absolute inset-0 cursor-pointer bg-ink/25 backdrop-blur-[2px]"
      />

      {/* Side panel */}
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="agent-panel-title"
        className="relative z-10 flex h-full w-full max-w-2xl flex-col bg-bg shadow-[0_10px_40px_-10px_rgba(45,49,45,0.28)] sm:rounded-l-[40px]"
      >
        {/* Sticky header */}
        <header className="glass-bar sticky top-0 z-20 flex flex-col gap-3 px-6 py-5 sm:rounded-tl-[40px] sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className={`inline-block rounded-full px-3.5 py-1 text-xs font-medium ${STAGE_BADGE_CLASSES[stage]}`}
                >
                  {STAGE_LABELS[stage]}
                </span>
                {offboardingPending && (
                  <span className="inline-block rounded-full bg-warn-bg px-3.5 py-1 text-xs font-medium text-warn-ink">
                    Offboarding pending
                  </span>
                )}
                {isSaving && (
                  <span className="inline-block rounded-full bg-mint px-3 py-1 text-xs font-medium text-ink">
                    Saving…
                  </span>
                )}
                {!isSaving && savedNotice && (
                  <span className="inline-block rounded-full bg-neon px-3 py-1 text-xs font-medium text-ink shadow-[0_0_12px_rgba(52,239,114,0.35)]">
                    {savedNotice}
                  </span>
                )}
              </div>
              <h2
                id="agent-panel-title"
                className="headline-house truncate text-2xl text-ink sm:text-3xl"
              >
                {fullName}
              </h2>
              <p className="text-sm font-medium text-ink/70">
                {agent.title} · {team?.name ?? agent.teamId}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="shrink-0 cursor-pointer rounded-full bg-bg px-4 py-2 text-xs font-black uppercase tracking-tight text-ink transition-colors hover:bg-mint"
            >
              Close
            </button>
          </div>

          {saveError && (
            <div
              role="alert"
              className="rounded-[24px] bg-danger-bg px-4 py-2.5 text-sm font-medium text-danger-ink"
            >
              {saveError}
            </div>
          )}

          {!canEdit && (
            <p className="rounded-[24px] bg-warn-bg px-4 py-2 text-xs font-medium text-warn-ink">
              Your current role is view-only here. Switch to Team Lead, Trainer, or Admin to make
              changes.
            </p>
          )}
        </header>

        {/* Scrollable content */}
        <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6 sm:px-8 sm:pb-10">
          {/* Basic details (read-only) */}
          <section className="space-y-4 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="headline-house text-lg text-ink">Basic details</h3>
              <span className="rounded-full bg-bg px-3 py-1 text-xs font-medium text-ink/60">
                Read-only (Admins edit)
              </span>
            </div>

            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 text-sm sm:grid-cols-2">
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">Email</dt>
                <dd className="mt-0.5 break-all font-medium text-ink">{agent.email}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">Team</dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {team ? `${team.name} (TL ${team.teamLeadName})` : agent.teamId}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">Title</dt>
                <dd className="mt-0.5 font-medium text-ink">{agent.title}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                  Start date
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatDisplayDate(agent.startDate)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                  Back office ID
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{agent.backOfficeId || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                  Dixa alias
                </dt>
                <dd className="mt-0.5 font-medium text-ink">{agent.dixaAlias || '—'}</dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                  WD limit per player
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatEur(agent.wdLimitPerPlayerEur)}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                  WD limit per day
                </dt>
                <dd className="mt-0.5 font-medium text-ink">
                  {formatEur(agent.wdLimitPerDayEur)}
                </dd>
              </div>
              {agent.lastDay && (
                <div>
                  <dt className="text-xs font-black uppercase tracking-wider text-ink/55">
                    Last day
                  </dt>
                  <dd className="mt-0.5 font-medium text-ink">
                    {formatDisplayDate(agent.lastDay)}
                  </dd>
                </div>
              )}
            </dl>
          </section>

          {/* Training end date */}
          <section className="space-y-3 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <h3 className="headline-house text-lg text-ink">Training end date</h3>
            <div className="flex flex-wrap items-center gap-4">
              <label className="space-y-1">
                <span className="sr-only">Training end date</span>
                <input
                  type="date"
                  value={trainingEndDraft}
                  disabled={!canEdit || pendingKeys.has('trainingEndDate')}
                  onChange={(event) => handleTrainingEndChange(event.target.value)}
                  className="cursor-pointer rounded-[24px] bg-bg px-4 py-2.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-55"
                />
              </label>
              <span className="text-sm font-medium text-ink/70">
                Currently {formatDisplayDate(agent.trainingEndDate)}
              </span>
            </div>
          </section>

          {/* Accesses */}
          <section className="space-y-5 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="headline-house text-lg text-ink">Accesses</h3>
              <span className="text-xs font-medium text-ink/55">
                Click a name to open its back office
              </span>
            </div>

            {ACCESS_SECTIONS.map(({ key, label }) => {
              const sectionAccesses = visibleAccesses.filter((item) => item.section === key);
              if (sectionAccesses.length === 0) return null;

              return (
                <div key={key} className="space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-ink/55">
                    {label}
                  </h4>
                  <ul className="space-y-1.5">
                    {sectionAccesses.map((access, index) => {
                      const entry = agent.accesses?.[access.id];
                      const currentState: AccessState | null = entry?.state ?? null;
                      const busy = pendingKeys.has(`access:${access.id}`);

                      return (
                        <li
                          key={access.id}
                          className={`flex flex-col gap-3 rounded-[24px] px-4 py-3 sm:flex-row sm:items-center sm:justify-between ${
                            index % 2 === 0 ? 'bg-bg' : 'bg-surface'
                          }`}
                        >
                          <div className="min-w-0 space-y-0.5">
                            <div className="flex flex-wrap items-center gap-2">
                              <a
                                href={access.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-sm font-medium text-ink underline decoration-mint decoration-2 underline-offset-4 transition-colors hover:decoration-neon"
                              >
                                {access.name} ↗
                              </a>
                              {access.archived && (
                                <span className="rounded-full bg-muted-bg px-2.5 py-0.5 text-[11px] font-medium text-ink/70">
                                  Archived
                                </span>
                              )}
                            </div>
                            {entry?.updatedBy && (
                              <p className="text-xs text-ink/50">
                                Last updated by {entry.updatedBy}
                              </p>
                            )}
                          </div>

                          <div
                            role="group"
                            aria-label={`${access.name} state`}
                            className="flex flex-wrap items-center gap-1 rounded-full bg-bg p-1"
                          >
                            {ACCESS_STATE_OPTIONS.map((option) => {
                              const selected = currentState === option.value;
                              return (
                                <button
                                  key={option.label}
                                  type="button"
                                  disabled={!canEdit || busy}
                                  aria-pressed={selected}
                                  onClick={() => handleAccessStateChange(access, option.value)}
                                  className={[
                                    'cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-55',
                                    selected
                                      ? option.activeClass
                                      : 'text-ink/60 hover:bg-mint/60 hover:text-ink',
                                  ].join(' ')}
                                >
                                  {option.label}
                                </button>
                              );
                            })}
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              );
            })}
          </section>

          {/* Skills */}
          <section className="space-y-5 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="headline-house text-lg text-ink">Skills</h3>
              <span className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-ink">
                {(agent.skills ?? []).length} active
              </span>
            </div>

            {SKILL_GROUPS.map(({ key, label }) => {
              const groupSkills = visibleSkills.filter((item) => item.group === key);
              if (groupSkills.length === 0) return null;

              return (
                <div key={key} className="space-y-2.5">
                  <h4 className="text-xs font-black uppercase tracking-wider text-ink/55">
                    {label}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {groupSkills.map((skill) => {
                      const active = (agent.skills ?? []).includes(skill.id);
                      const busy = pendingKeys.has(`skill:${skill.id}`);
                      return (
                        <button
                          key={skill.id}
                          type="button"
                          disabled={!canEdit || busy}
                          aria-pressed={active}
                          onClick={() => handleSkillToggle(skill)}
                          className={[
                            'cursor-pointer rounded-full px-4 py-2 text-xs font-medium transition-all disabled:cursor-not-allowed disabled:opacity-55',
                            active
                              ? 'bg-neon text-ink shadow-[0_0_16px_rgba(52,239,114,0.45)]'
                              : 'bg-bg text-ink/75 hover:bg-mint hover:text-ink',
                          ].join(' ')}
                        >
                          {skill.name}
                          {skill.archived ? ' (archived)' : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>

          {/* Trainings */}
          <section className="space-y-4 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <h3 className="headline-house text-lg text-ink">Trainings</h3>

            <ul className="space-y-2.5">
              {visibleTrainings.map((training, index) => {
                const entry = agent.trainings?.[training.id];
                const isCompleted = entry?.status === 'completed';
                const dueInfo = getTrainingDueInfo(training, entry, today);
                const busy = pendingKeys.has(`training:${training.id}`);
                const controlSurface = index % 2 === 0 ? 'bg-surface' : 'bg-bg';

                return (
                  <li
                    key={training.id}
                    className={`space-y-3 rounded-[24px] p-4 ${
                      index % 2 === 0 ? 'bg-bg' : 'bg-surface'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-medium text-ink">{training.name}</span>
                          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium text-ink/60 ${controlSurface}`}>
                            {training.recurrence === 'yearly' ? 'Yearly' : 'Once'}
                          </span>
                          {training.archived && (
                            <span className="rounded-full bg-muted-bg px-2.5 py-0.5 text-[11px] font-medium text-ink/70">
                              Archived
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-ink/65">
                          Completed: {formatDisplayDate(entry?.completedOn ?? null)}
                          {' · '}
                          Due: {formatDisplayDate(dueInfo.nextDueDate)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${TRAINING_BADGE_CLASSES[dueInfo.state]}`}
                      >
                        {dueInfo.label}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-end gap-3">
                      {isCompleted ? (
                        <>
                          <label className="space-y-1">
                            <span className="block text-[11px] font-black uppercase tracking-wider text-ink/55">
                              Completed date
                            </span>
                            <input
                              type="date"
                              value={entry?.completedOn ?? ''}
                              disabled={!canEdit || busy}
                              onChange={(event) =>
                                handleTrainingComplete(training, event.target.value)
                              }
                              className={`cursor-pointer rounded-[24px] px-3.5 py-1.5 text-xs font-medium text-ink shadow-[0_6px_18px_-10px_rgba(45,49,45,0.18)] disabled:cursor-not-allowed disabled:opacity-55 ${controlSurface}`}
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!canEdit || busy}
                            onClick={() => handleTrainingPending(training, today)}
                            className={`cursor-pointer rounded-full px-4 py-2 text-xs font-medium text-ink shadow-[0_6px_18px_-10px_rgba(45,49,45,0.18)] transition-colors hover:bg-mint disabled:cursor-not-allowed disabled:opacity-55 ${controlSurface}`}
                          >
                            Set pending / due date
                          </button>
                        </>
                      ) : (
                        <>
                          <label className="space-y-1">
                            <span className="block text-[11px] font-black uppercase tracking-wider text-ink/55">
                              Due date
                            </span>
                            <input
                              type="date"
                              value={entry?.dueDate ?? ''}
                              disabled={!canEdit || busy}
                              onChange={(event) => {
                                const value = event.target.value;
                                if (value === '') {
                                  handleTrainingPending(training, null);
                                } else if (isCompleteIsoDate(value)) {
                                  handleTrainingPending(training, value);
                                }
                              }}
                              className={`cursor-pointer rounded-[24px] px-3.5 py-1.5 text-xs font-medium text-ink shadow-[0_6px_18px_-10px_rgba(45,49,45,0.18)] disabled:cursor-not-allowed disabled:opacity-55 ${controlSurface}`}
                            />
                          </label>
                          <button
                            type="button"
                            disabled={!canEdit || busy}
                            onClick={() => handleTrainingComplete(training)}
                            className="bg-action cursor-pointer rounded-full px-4 py-2 text-xs font-black uppercase tracking-tight text-ink shadow-[0_0_14px_rgba(52,239,114,0.3)] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            Mark complete
                          </button>
                        </>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </section>

          {/* Offboard */}
          <section className="space-y-4 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <h3 className="headline-house text-lg text-ink">Offboard</h3>

            {offboardingPending && (
              <p className="rounded-[24px] bg-warn-bg px-4 py-3 text-sm font-medium text-warn-ink">
                Offboarding pending: {openAccessCount}{' '}
                {openAccessCount === 1 ? 'access is' : 'accesses are'} still Requested or Active.
                Set them to Disabled above to finish offboarding.
              </p>
            )}

            {agent.employmentStatus !== 'current' && (
              <p className="rounded-[24px] bg-bg px-4 py-2.5 text-sm font-medium text-ink/80">
                Currently marked as{' '}
                <strong>
                  {agent.employmentStatus === 'left' ? 'Left' : 'Moved to another team'}
                </strong>
                {agent.lastDay ? ` (last day ${formatDisplayDate(agent.lastDay)})` : ''}. You can
                update this below.
              </p>
            )}

            <form onSubmit={handleOffboardSubmit} className="space-y-4">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Offboarding reason">
                <button
                  type="button"
                  disabled={!canOffboard || pendingKeys.has('offboard')}
                  aria-pressed={offboardStatus === 'left'}
                  onClick={() => setOffboardStatus('left')}
                  className={[
                    'cursor-pointer rounded-full px-4 py-2 text-xs font-black uppercase tracking-tight transition-all disabled:cursor-not-allowed disabled:opacity-55',
                    offboardStatus === 'left'
                      ? 'bg-warn-bg text-warn-ink shadow-[0_8px_18px_-10px_rgba(138,90,0,0.3)]'
                      : 'bg-bg text-ink/75 hover:bg-mint',
                  ].join(' ')}
                >
                  Left
                </button>
                <button
                  type="button"
                  disabled={!canOffboard || pendingKeys.has('offboard')}
                  aria-pressed={offboardStatus === 'moved'}
                  onClick={() => setOffboardStatus('moved')}
                  className={[
                    'cursor-pointer rounded-full px-4 py-2 text-xs font-black uppercase tracking-tight transition-all disabled:cursor-not-allowed disabled:opacity-55',
                    offboardStatus === 'moved'
                      ? 'bg-warn-bg text-warn-ink shadow-[0_8px_18px_-10px_rgba(138,90,0,0.3)]'
                      : 'bg-bg text-ink/75 hover:bg-mint',
                  ].join(' ')}
                >
                  Moved to another team
                </button>
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <label className="space-y-1">
                  <span className="block text-xs font-black uppercase tracking-wider text-ink/55">
                    Last day
                  </span>
                  <input
                    type="date"
                    required
                    value={offboardLastDay}
                    disabled={!canOffboard || pendingKeys.has('offboard')}
                    onChange={(event) => setOffboardLastDay(event.target.value)}
                    className="cursor-pointer rounded-[24px] bg-bg px-4 py-2.5 text-sm font-medium text-ink disabled:cursor-not-allowed disabled:opacity-55"
                  />
                </label>

                <button
                  type="submit"
                  disabled={!canOffboard || pendingKeys.has('offboard')}
                  className="cursor-pointer rounded-full bg-warn-bg px-5 py-2.5 text-xs font-black uppercase tracking-tight text-warn-ink shadow-[0_8px_18px_-10px_rgba(138,90,0,0.28)] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-55"
                >
                  {agent.employmentStatus === 'current' ? 'Offboard agent' : 'Update offboarding'}
                </button>
              </div>
            </form>
          </section>

          {/* Change history */}
          <section className="space-y-4 rounded-[40px] bg-surface p-6 shadow-[0_10px_30px_-10px_rgba(45,49,45,0.1)]">
            <h3 className="headline-house text-lg text-ink">Change history</h3>

            {logError ? (
              <p className="rounded-[24px] bg-danger-bg px-4 py-3 text-sm font-medium text-danger-ink">
                Could not load change history: {getReadableErrorMessage(logError)}
              </p>
            ) : logLoading ? (
              <p className="text-sm font-medium text-ink/60">Loading history…</p>
            ) : changeLog.length === 0 ? (
              <p className="text-sm font-medium text-ink/60">
                No changes recorded yet for {agent.firstName}.
              </p>
            ) : (
              <ul className="space-y-1.5">
                {changeLog.map((entry, index) => (
                  <li
                    key={entry.id}
                    className={`rounded-[24px] px-4 py-3 text-sm ${
                      index % 2 === 0 ? 'bg-bg' : 'bg-surface'
                    }`}
                  >
                    <p className="font-medium text-ink">{entry.summary}</p>
                    <p className="mt-0.5 text-xs text-ink/55">{formatLogTimestamp(entry)}</p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </aside>
    </div>
  );
}
