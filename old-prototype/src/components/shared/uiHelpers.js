/**
 * Pure shared UI helpers used independently by both TeamLeaderTab and TrainerTab.
 * Contains no mutable state and no tab-specific rendering logic.
 */

export const ACCESS_DEFINITIONS = [
  {
    key: "zendesk",
    label: "Zendesk Support",
    description: "Customer ticket queue & macros",
    trainingRequired: true
  },
  {
    key: "slack",
    label: "Slack Workspace",
    description: "Team channels & incident alerts",
    trainingRequired: false
  },
  {
    key: "jira",
    label: "Jira Service Desk",
    description: "Escalations & bug tracking",
    trainingRequired: false
  },
  {
    key: "backofficeAdmin",
    label: "Backoffice Admin",
    description: "Customer account & payout controls",
    trainingRequired: true
  },
  {
    key: "vpn",
    label: "Corporate VPN / SSO",
    description: "Zero-trust network access",
    trainingRequired: false
  },
  {
    key: "lms",
    label: "CX Learning Hub (LMS)",
    description: "Compliance modules & QA scorecards",
    trainingRequired: true
  }
];

export function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

export function formatDate(isoDate) {
  if (!isoDate) return "—";
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return escapeHtml(isoDate);
  return parsed.toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric"
  });
}

export function formatShortTimestamp(isoTimestamp) {
  if (!isoTimestamp) return "";
  const parsed = new Date(isoTimestamp);
  if (Number.isNaN(parsed.getTime())) return "";
  return parsed.toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

export function getChecklistStats(employee, ownerFilter = null) {
  const phaseItems = employee.checklist.filter(
    (item) =>
      item.phase === employee.workflowType &&
      (ownerFilter ? item.owner === ownerFilter : true)
  );
  const completed = phaseItems.filter((item) => item.completed).length;
  const total = phaseItems.length;
  const percent = total === 0 ? 100 : Math.round((completed / total) * 100);
  return { items: phaseItems, completed, total, percent };
}

export function getAccessStats(employee) {
  const keys = ACCESS_DEFINITIONS.map((def) => def.key);
  const granted = keys.filter((key) => Boolean(employee.access[key])).length;
  const total = keys.length;
  return {
    granted,
    total,
    revoked: total - granted
  };
}

export function getWorkflowBadgeHtml(workflowType) {
  const isOnboarding = workflowType === "onboarding";
  const badgeClass = isOnboarding ? "bo-badge bo-badge--onboarding" : "bo-badge bo-badge--offboarding";
  const label = isOnboarding ? "Onboarding" : "Offboarding";
  return `<span class="${badgeClass}">${label}</span>`;
}
