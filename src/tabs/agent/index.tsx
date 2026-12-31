import { getAgentFullName, getAgentStageLabel, useTeams } from '../../shared/data';
import { Card, PageHeader } from '../../shared/ui';
import { useViewAs } from '../../shared/viewAs';

export function AgentPage() {
  const { selectedAgent, agentsLoading } = useViewAs();
  const { data: teams } = useTeams();

  const teamName =
    teams.find((team) => team.id === selectedAgent?.teamId)?.name ?? 'No team assigned';

  return (
    <div>
      <PageHeader
        eyebrow="Agent Tab"
        title="My Record"
        description="Placeholder for the Agent self-service view. Agents will be able to see their own details, system accesses, skills, and training schedule."
      />
      <Card>
        {agentsLoading ? (
          <p className="text-base font-medium text-ink/70">Loading agent record…</p>
        ) : !selectedAgent ? (
          <p className="text-base font-medium text-ink/70">
            No agents found in the local database yet. Start the emulator and run{' '}
            <code className="rounded bg-bg px-2 py-0.5 text-sm">npm.cmd run seed</code>.
          </p>
        ) : (
          <div className="space-y-4">
            <h2 className="headline-house text-2xl text-ink">
              {getAgentFullName(selectedAgent)}
            </h2>
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-mint px-4 py-1 text-sm font-medium text-ink">
                {teamName}
              </span>
              <span className="rounded-full bg-bg px-4 py-1 text-sm font-medium text-ink">
                {getAgentStageLabel(selectedAgent)}
              </span>
            </div>
            <p className="max-w-xl text-base leading-relaxed text-ink/80">
              Use the agent picker in the top View-as bar to switch which agent you are previewing.
              This now reads directly from the shared local database.
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
