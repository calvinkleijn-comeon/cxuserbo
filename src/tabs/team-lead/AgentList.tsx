import { STAGE_LABELS, formatDisplayDate, getAgentFullName } from '../../shared/data';
import type { AgentStage } from '../../shared/data';
import { Card } from '../../shared/ui';
import type { AgentRowSummary } from './filters';

interface AgentListProps {
  rows: readonly AgentRowSummary[];
  selectedAgentId: string | null;
  onSelectAgent: (agentId: string) => void;
  onResetFilters: () => void;
  hasActiveFilters: boolean;
}

const STAGE_BADGE_CLASSES: Record<AgentStage, string> = {
  hired: 'bg-mint text-ink',
  in_training: 'bg-mint text-ink',
  active: 'bg-neon text-ink shadow-[0_0_14px_rgba(52,239,114,0.4)]',
  left: 'bg-muted-bg text-ink',
  moved: 'bg-muted-bg text-ink',
};

const GRID_COLUMNS =
  'lg:grid lg:grid-cols-[minmax(170px,1.4fr)_minmax(130px,1fr)_minmax(120px,0.9fr)_minmax(150px,1fr)_minmax(110px,0.75fr)_minmax(150px,1fr)_minmax(170px,1.1fr)] lg:items-center lg:gap-4';

export function AgentList({
  rows,
  selectedAgentId,
  onSelectAgent,
  onResetFilters,
  hasActiveFilters,
}: AgentListProps) {
  if (rows.length === 0) {
    return (
      <Card>
        <div className="space-y-4 py-6 text-center">
          <h2 className="headline-house text-2xl text-ink">No matching agents</h2>
          <p className="mx-auto max-w-md text-base text-ink/75">
            No one matches your current combination of filters. Try loosening or clearing them.
          </p>
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onResetFilters}
              className="bg-action cursor-pointer rounded-full px-6 py-2.5 text-sm font-black uppercase tracking-tight text-ink shadow-[0_0_16px_rgba(52,239,114,0.3)]"
            >
              Clear filters
            </button>
          )}
        </div>
      </Card>
    );
  }

  return (
    <Card className="p-5 sm:p-8">
      <div className="overflow-x-auto">
        <div className="min-w-full space-y-1.5">
          {/* Column headers (desktop / laptop) */}
          <div
            className={`hidden px-5 pb-2 text-xs font-black uppercase tracking-wider text-ink/55 ${GRID_COLUMNS}`}
          >
            <span>Name</span>
            <span>Title</span>
            <span>Team</span>
            <span>Stage</span>
            <span>Start date</span>
            <span>Accesses</span>
            <span>Warnings</span>
          </div>

          {/* Rows — no borders, alternating bg / surface */}
          <ul className="space-y-1.5 px-1 pb-2">
            {rows.map((row, index) => {
              const isSelected = row.agent.id === selectedAgentId;
              return (
                <li key={row.agent.id}>
                  <button
                    type="button"
                    onClick={() => onSelectAgent(row.agent.id)}
                    aria-expanded={isSelected}
                    className={[
                      `flex w-full cursor-pointer flex-col gap-3 rounded-[24px] px-5 py-3.5 text-left transition-all ${GRID_COLUMNS}`,
                      isSelected
                        ? 'bg-mint shadow-[0_0_18px_rgba(52,239,114,0.35)]'
                        : index % 2 === 0
                          ? 'bg-bg hover:bg-mint/45'
                          : 'bg-surface hover:bg-mint/45',
                    ].join(' ')}
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-ink">{getAgentFullName(row.agent)}</p>
                    </div>

                    <div className="text-sm text-ink/85">{row.agent.title}</div>

                    <div className="text-sm text-ink/85">{row.teamName}</div>

                    <div>
                      <span
                        className={`inline-block rounded-full px-3.5 py-1 text-xs font-medium ${STAGE_BADGE_CLASSES[row.stage]}`}
                      >
                        {STAGE_LABELS[row.stage]}
                      </span>
                    </div>

                    <div className="text-sm text-ink/85">
                      {formatDisplayDate(row.agent.startDate)}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.activeAccesses > 0 && (
                        <span className="rounded-full bg-neon px-3 py-1 text-xs font-medium text-ink shadow-[0_0_12px_rgba(52,239,114,0.3)]">
                          {row.activeAccesses} active
                        </span>
                      )}
                      {row.requestedAccesses > 0 && (
                        <span className="rounded-full bg-mint px-3 py-1 text-xs font-medium text-ink">
                          {row.requestedAccesses} requested
                        </span>
                      )}
                      {row.activeAccesses === 0 && row.requestedAccesses === 0 && (
                        <span className="text-xs text-ink/45">—</span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {row.offboardingPending && (
                        <span className="rounded-full bg-warn-bg px-3 py-1 text-xs font-medium text-warn-ink">
                          Offboarding pending
                        </span>
                      )}
                      {row.overdueCount > 0 && (
                        <span className="rounded-full bg-danger-bg px-3 py-1 text-xs font-medium text-danger-ink">
                          {row.overdueCount} overdue
                        </span>
                      )}
                      {!row.offboardingPending && row.overdueCount === 0 && (
                        <span className="text-xs text-ink/45">—</span>
                      )}
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </Card>
  );
}
