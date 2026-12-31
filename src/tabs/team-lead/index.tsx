import { Card, PageHeader } from '../../shared/ui';

export function TeamLeadPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Team Lead Tab"
        title="Team Lead"
        description="Placeholder for the Team Lead overview. This is where team leads and CX management will track staff, accesses, skills, trainings, and offboarding."
      />
      <Card>
        <div className="space-y-4">
          <h2 className="headline-house text-2xl text-ink">Coming Next</h2>
          <p className="max-w-xl text-base leading-relaxed text-ink/80">
            Once the shared database is connected, this page will show all agents across every
            team, their stage (Hired, In training, Active, Left, Moved), and quick actions to
            update accesses, skills, and trainings.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <span className="rounded-full bg-mint px-4 py-1.5 text-sm font-medium text-ink">
              Requested
            </span>
            <span className="rounded-full bg-neon px-4 py-1.5 text-sm font-medium text-ink shadow-[0_0_18px_rgba(52,239,114,0.45)]">
              Active
            </span>
            <span className="rounded-full bg-muted-bg px-4 py-1.5 text-sm font-medium text-ink">
              Disabled
            </span>
            <span className="rounded-full bg-warn-bg px-4 py-1.5 text-sm font-medium text-warn-ink">
              Due soon
            </span>
            <span className="rounded-full bg-danger-bg px-4 py-1.5 text-sm font-medium text-danger-ink">
              Overdue
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
