import { STAGE_LABELS } from '../../shared/data';
import type {
  AccessItem,
  AgentStage,
  AgentTitle,
  SkillGroup,
  SkillItem,
  TeamItem,
} from '../../shared/data';
import { Card } from '../../shared/ui';
import {
  ACCESS_CONDITION_OPTIONS,
  AGENT_TITLE_OPTIONS,
  STAGE_FILTER_OPTIONS,
  hasActiveFilters,
} from './filters';
import type { AccessFilterCondition, TeamLeadFilters } from './filters';

interface FilterPanelProps {
  filters: TeamLeadFilters;
  onChange: (next: TeamLeadFilters) => void;
  onReset: () => void;
  teams: readonly TeamItem[];
  skills: readonly SkillItem[];
  accesses: readonly AccessItem[];
}

const SKILL_GROUP_ORDER: readonly { key: SkillGroup; label: string }[] = [
  { key: 'core', label: 'Core' },
  { key: 'markets', label: 'Markets' },
  { key: 'specialist', label: 'Specialist' },
] as const;

const INPUT_CLASS =
  'w-full rounded-[24px] bg-bg px-4 py-2.5 text-sm font-medium text-ink placeholder:text-ink/45';

export function FilterPanel({
  filters,
  onChange,
  onReset,
  teams,
  skills,
  accesses,
}: FilterPanelProps) {
  const filtersActive = hasActiveFilters(filters);

  function toggleSkill(skillId: string): void {
    const exists = filters.skillIds.includes(skillId);
    const nextSkillIds = exists
      ? filters.skillIds.filter((id) => id !== skillId)
      : [...filters.skillIds, skillId];
    onChange({ ...filters, skillIds: nextSkillIds });
  }

  return (
    <Card className="mb-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="headline-house text-lg text-ink">Filters</h2>
        {filtersActive && (
          <button
            type="button"
            onClick={onReset}
            className="cursor-pointer rounded-full bg-bg px-4 py-1.5 text-xs font-black uppercase tracking-tight text-ink transition-colors hover:bg-mint"
          >
            Clear filters
          </button>
        )}
      </div>

      {/* Primary dropdowns + search */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Search name
          </span>
          <input
            type="search"
            value={filters.search}
            onChange={(event) => onChange({ ...filters, search: event.target.value })}
            placeholder="e.g. Alan or Lagerlof"
            className={INPUT_CLASS}
          />
        </label>

        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Team
          </span>
          <select
            value={filters.teamId}
            onChange={(event) => onChange({ ...filters, teamId: event.target.value })}
            className={`${INPUT_CLASS} cursor-pointer`}
          >
            <option value="">All teams</option>
            {teams.map((team) => (
              <option key={team.id} value={team.id}>
                {team.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Title
          </span>
          <select
            value={filters.title}
            onChange={(event) =>
              onChange({ ...filters, title: event.target.value as AgentTitle | '' })
            }
            className={`${INPUT_CLASS} cursor-pointer`}
          >
            <option value="">All titles</option>
            {AGENT_TITLE_OPTIONS.map((title) => (
              <option key={title} value={title}>
                {title}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Stage
          </span>
          <select
            value={filters.stage}
            onChange={(event) =>
              onChange({ ...filters, stage: event.target.value as AgentStage | '' })
            }
            className={`${INPUT_CLASS} cursor-pointer`}
          >
            <option value="">All stages</option>
            {STAGE_FILTER_OPTIONS.map((stage) => (
              <option key={stage} value={stage}>
                {STAGE_LABELS[stage]}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Access filter + toggles */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-end">
        <label className="space-y-1.5 lg:col-span-4">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Access
          </span>
          <select
            value={filters.accessId}
            onChange={(event) => onChange({ ...filters, accessId: event.target.value })}
            className={`${INPUT_CLASS} cursor-pointer`}
          >
            <option value="">Any access</option>
            {accesses.map((access) => (
              <option key={access.id} value={access.id}>
                {access.name}
              </option>
            ))}
          </select>
        </label>

        <label className="space-y-1.5 lg:col-span-3">
          <span className="block text-xs font-black uppercase tracking-wider text-ink/60">
            Access state
          </span>
          <select
            value={filters.accessCondition}
            disabled={!filters.accessId}
            onChange={(event) =>
              onChange({
                ...filters,
                accessCondition: event.target.value as AccessFilterCondition,
              })
            }
            className={`${INPUT_CLASS} cursor-pointer disabled:cursor-not-allowed disabled:opacity-50`}
          >
            {ACCESS_CONDITION_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <div className="flex flex-wrap items-center gap-3 lg:col-span-5 lg:justify-end">
          <button
            type="button"
            aria-pressed={filters.trainingOverdueOnly}
            onClick={() =>
              onChange({ ...filters, trainingOverdueOnly: !filters.trainingOverdueOnly })
            }
            className={[
              'cursor-pointer rounded-full px-4 py-2.5 text-xs font-black uppercase tracking-tight transition-all',
              filters.trainingOverdueOnly
                ? 'bg-danger-bg text-danger-ink shadow-[0_10px_20px_-10px_rgba(155,28,28,0.28)]'
                : 'bg-bg text-ink hover:bg-mint',
            ].join(' ')}
          >
            Training overdue
          </button>

          <button
            type="button"
            aria-pressed={filters.showFormerStaff}
            onClick={() =>
              onChange({ ...filters, showFormerStaff: !filters.showFormerStaff })
            }
            className={[
              'cursor-pointer rounded-full px-4 py-2.5 text-xs font-black uppercase tracking-tight transition-all',
              filters.showFormerStaff
                ? 'bg-neon text-ink shadow-[0_0_18px_rgba(52,239,114,0.45)]'
                : 'bg-bg text-ink hover:bg-mint',
            ].join(' ')}
          >
            Show former staff
          </button>
        </div>
      </div>

      {/* Multi-select skills */}
      {skills.length > 0 && (
        <div className="space-y-3 rounded-[24px] bg-bg p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-black uppercase tracking-wider text-ink/60">
              Has skills (must match all selected)
            </span>
            {filters.skillIds.length > 0 && (
              <span className="rounded-full bg-mint px-3 py-0.5 text-xs font-medium text-ink">
                {filters.skillIds.length} selected
              </span>
            )}
          </div>

          <div className="space-y-3">
            {SKILL_GROUP_ORDER.map(({ key, label }) => {
              const groupSkills = skills.filter((skill) => skill.group === key);
              if (groupSkills.length === 0) return null;

              return (
                <div key={key} className="flex flex-wrap items-center gap-2">
                  <span className="w-20 shrink-0 text-xs font-medium text-ink/55">{label}</span>
                  {groupSkills.map((skill) => {
                    const selected = filters.skillIds.includes(skill.id);
                    return (
                      <button
                        key={skill.id}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => toggleSkill(skill.id)}
                        className={[
                          'cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all',
                          selected
                            ? 'bg-neon text-ink shadow-[0_0_16px_rgba(52,239,114,0.45)]'
                            : 'bg-surface text-ink hover:bg-mint',
                        ].join(' ')}
                      >
                        {skill.name}
                      </button>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(filters.stage === 'left' || filters.stage === 'moved') && !filters.showFormerStaff && (
        <p className="rounded-[24px] bg-warn-bg px-4 py-2.5 text-sm font-medium text-warn-ink">
          Only former staff with offboarding pending are shown right now. Turn on{' '}
          <strong>Show former staff</strong> to see everyone who has left or moved.
        </p>
      )}
    </Card>
  );
}
