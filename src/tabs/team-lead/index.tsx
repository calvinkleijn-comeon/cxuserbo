import { useMemo, useState } from 'react';
import {
  useAccesses,
  useAgents,
  useSkills,
  useTeams,
  useTrainings,
} from '../../shared/data';
import { Card, PageHeader } from '../../shared/ui';
import { AgentList } from './AgentList';
import { AgentSidePanel } from './AgentSidePanel';
import { FilterPanel } from './FilterPanel';
import { downloadAgentsCsv } from './csv';
import {
  DEFAULT_FILTERS,
  buildAgentRowSummaries,
  filterAgents,
  hasActiveFilters,
} from './filters';
import type { TeamLeadFilters } from './filters';

export function TeamLeadPage() {
  const { data: agents, loading, error } = useAgents();
  const { data: teams } = useTeams(true);
  const { data: skills } = useSkills(true);
  const { data: accesses } = useAccesses(true);
  const { data: trainings } = useTrainings(true);

  const [filters, setFilters] = useState<TeamLeadFilters>(DEFAULT_FILTERS);
  const [selectedAgentId, setSelectedAgentId] = useState<string | null>(null);

  const selectedAgent = useMemo(
    () => (selectedAgentId ? agents.find((agent) => agent.id === selectedAgentId) ?? null : null),
    [agents, selectedAgentId],
  );

  const activeTeams = useMemo(() => teams.filter((team) => !team.archived), [teams]);
  const activeSkills = useMemo(() => skills.filter((skill) => !skill.archived), [skills]);
  const activeAccesses = useMemo(
    () => accesses.filter((access) => !access.archived),
    [accesses],
  );

  const teamNameById = useMemo(
    () => new Map(teams.map((team) => [team.id, team.name])),
    [teams],
  );
  const skillNameById = useMemo(
    () => new Map(skills.map((skill) => [skill.id, skill.name])),
    [skills],
  );

  const filteredAgents = useMemo(
    () => filterAgents(agents, trainings, filters),
    [agents, trainings, filters],
  );

  const rows = useMemo(
    () => buildAgentRowSummaries(filteredAgents, teamNameById, trainings),
    [filteredAgents, teamNameById, trainings],
  );

  const filtersActive = hasActiveFilters(filters);

  function resetFilters(): void {
    setFilters(DEFAULT_FILTERS);
  }

  return (
    <div>
      <PageHeader
        eyebrow="Team Lead Tab"
        title="Team Lead"
        description={
          loading
            ? 'Loading staff overview from the shared database…'
            : `Showing ${rows.length} of ${agents.length} ${agents.length === 1 ? 'agent' : 'agents'}.`
        }
        actions={
          <button
            type="button"
            disabled={loading || rows.length === 0}
            onClick={() => downloadAgentsCsv(rows, skillNameById)}
            className="bg-action cursor-pointer rounded-full px-6 py-3 text-sm font-black uppercase tracking-tight text-ink shadow-[0_0_18px_rgba(52,239,114,0.35)] transition-transform hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Download CSV
          </button>
        }
      />

      {error ? (
        <Card>
          <div className="space-y-2 rounded-[24px] bg-danger-bg p-6 text-danger-ink">
            <p className="font-black uppercase tracking-tight">Could not connect to database</p>
            <p className="text-sm">{error.message}</p>
            <p className="text-sm">
              Make sure the local emulator is running with{' '}
              <code className="rounded bg-white/60 px-2 py-0.5">npm.cmd run dev:all</code>.
            </p>
          </div>
        </Card>
      ) : loading ? (
        <Card>
          <p className="text-base font-medium text-ink/70">Loading agents from the emulator…</p>
        </Card>
      ) : agents.length === 0 ? (
        <Card>
          <p className="text-base font-medium text-ink/70">
            No agents in the database yet. While the emulator is running, run{' '}
            <code className="rounded bg-bg px-2 py-0.5 text-sm">npm.cmd run seed</code> in a
            terminal to load the 26 mock agents.
          </p>
        </Card>
      ) : (
        <>
          <FilterPanel
            filters={filters}
            onChange={setFilters}
            onReset={resetFilters}
            teams={activeTeams}
            skills={activeSkills}
            accesses={activeAccesses}
          />
          <AgentList
            rows={rows}
            selectedAgentId={selectedAgent?.id ?? null}
            onSelectAgent={setSelectedAgentId}
            onResetFilters={resetFilters}
            hasActiveFilters={filtersActive}
          />
          {selectedAgent && (
            <AgentSidePanel
              agent={selectedAgent}
              teams={teams}
              accesses={accesses}
              skills={skills}
              trainings={trainings}
              onClose={() => setSelectedAgentId(null)}
            />
          )}
        </>
      )}
    </div>
  );
}
