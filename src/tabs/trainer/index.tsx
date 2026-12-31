import { Card, PageHeader } from '../../shared/ui';

export function TrainerPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Trainer Tab"
        title="Trainer"
        description="Placeholder for the Trainer workspace. David will design and build this tab to manage onboarding, training progress, skills, and system accesses."
      />
      <Card>
        <div className="space-y-4">
          <h2 className="headline-house text-2xl text-ink">Coming Next</h2>
          <p className="max-w-xl text-base leading-relaxed text-ink/80">
            This page will read and write to the same central database as every other tab. Ticking
            off a skill or training here will show up immediately for Team Leads, Admins, and the
            agent.
          </p>
        </div>
      </Card>
    </div>
  );
}
