import {
  STAGE_LABELS,
  getAgentFullName,
  getAgentStage,
  getOverdueTrainingCount,
  isOffboardingPending,
  useAgents,
  useTeams,
  useTrainings,
} from '../../shared/data';
import type { AgentStage } from '../../shared/data';
import { Card, PageHeader } from '../../shared/ui';

const STAGE_BADGE_CLASSES: Record<AgentStage, string> = {
  hired: 'bg-mint text-ink',
  in_training: 'bg-mint text-ink',
  active: 'bg-neon text-ink shadow-[0_0_12px_rgba(52,239,114,0.3)]',
  left: 'bg-muted-bg text-ink',
  moved: 'bg-muted-bg text-ink',
};

export function TeamLeadPage() {
  const { data: agents, loading, error } = useAgents();
  const { data: teams } = useTeams();
  const { data: trainings } = useTrainings();

  const teamNameById = new Map(teams.map((team) => [team.id, team.name]));

  return (
    <div>
      <PageHeader
        eyebrow="Team Lead Tab"
        title="Team Lead"
        description="Temporary plain list of all agents from the shared local database, so we can confirm live updates are flowing."
      />
      <Card>
        {loading ? (
          <p className="text-base font-medium text-ink/70">Loading agents from the emulator…</p>
        ) : error ? (
          <div className="space-y-2 rounded-[24px] bg-danger-bg p-6 text-danger-ink">
            <p className="font-black uppercase tracking-tight">Could not connect to database</p>
            <p className="text-sm">{error.message}</p>
            <p className="text-sm">
              Make sure the local emulator is running with{' '}
              <code className="rounded bg-white/60 px-2 py-0.5">npm.cmd run dev:all</code>.
            </p>
          </div>
        ) : agents.length === 0 ? (
          <p className="text-base font-medium text-ink/70">
            No agents in the database yet. While the emulator is running, run{' '}
            <code className="rounded bg-bg px-2 py-0.5 text-sm">npm.cmd run seed</code> in a
            terminal to load the 26 mock agents.
          </p>
        ) : (
          <div className="space-y-4">
            <p className="text-sm font-medium text-ink/70">
              Showing all {agents.length} agents (temporary live check list).
            </p>
            <ul className="space-y-1.5">
              {agents.map((agent, index) => {
                const stage = getAgentStage(agent);
                const offboardingPending = isOffboardingPending(agent);
                const overdueCount = getOverdueTrainingCount(agent, trainings);
                const teamName = teamNameById.get(agent.teamId) ?? agent.teamId;

                return (
                  <li
                    key={agent.id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-[24px] px-5 py-3 ${
                      index % 2 === 0 ? 'bg-bg' : 'bg-surface'
                    }`}
                  >
                    <div className="min-w-[200px]">
                      <span className="font-medium text-ink">{getAgentFullName(agent)}</span>
                      <span className="ml-3 text-sm text-ink/60">
                        {agent.title} · {teamName}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {overdueCount > 0 && (
                        <span className="rounded-full bg-danger-bg px-3 py-1 text-xs font-medium text-danger-ink">
                          {overdueCount} overdue
                        </span>
                      )}
                      {offboardingPending && (
                        <span className="rounded-full bg-warn-bg px-3 py-1 text-xs font-medium text-warn-ink">
                          Offboarding pending
                        </span>
                      )}
                      <span
                        className={`rounded-full px-3.5 py-1 text-xs font-medium ${STAGE_BADGE_CLASSES[stage]}`}
                      >
                        {STAGE_LABELS[stage]}
                      </span>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </Card>
    </div>
  );
}
