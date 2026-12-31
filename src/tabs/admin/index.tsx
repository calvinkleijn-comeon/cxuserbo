import { Card, PageHeader } from '../../shared/ui';

export function AdminPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Admin Tab"
        title="Admin"
        description="Placeholder for the Admin area. Only Admins can see this tab to add new hires, edit basic agent details, and manage the shared catalogues."
      />
      <Card>
        <div className="space-y-4">
          <h2 className="headline-house text-2xl text-ink">Coming Next</h2>
          <p className="max-w-xl text-base leading-relaxed text-ink/80">
            This tab will hold forms for creating new hires, editing staff details, managing
            accesses, skills, trainings, and teams, and resetting the mock demo data.
          </p>
          <div className="pt-2">
            <button
              type="button"
              disabled
              className="bg-action cursor-not-allowed rounded-full px-6 py-3 text-sm font-black uppercase tracking-tight text-ink opacity-70"
            >
              Sample Primary Action
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}
