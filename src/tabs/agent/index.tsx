import { Card, PageHeader } from '../../shared/ui';
import { useViewAs } from '../../shared/viewAs';

export function AgentPage() {
  const { selectedAgent } = useViewAs();

  return (
    <div>
      <PageHeader
        eyebrow="Agent Tab"
        title="My Record"
        description="Placeholder for the Agent self-service view. Agents will be able to see their own details, system accesses, skills, and training schedule."
      />
      <Card>
        <div className="space-y-4">
          <h2 className="headline-house text-2xl text-ink">{selectedAgent.name}</h2>
          <p className="inline-block rounded-full bg-mint px-4 py-1 text-sm font-medium text-ink">
            {selectedAgent.team} (dummy data)
          </p>
          <p className="max-w-xl text-base leading-relaxed text-ink/80">
            Use the agent picker in the top View-as bar to switch which dummy agent you are
            previewing. In a later step, this card will show the selected agent&apos;s real-time
            record from the shared database.
          </p>
        </div>
      </Card>
    </div>
  );
}
