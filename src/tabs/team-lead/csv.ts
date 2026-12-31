import {
  STAGE_LABELS,
  formatDisplayDate,
  getAgentFullName,
  getTodayIsoDate,
} from '../../shared/data';
import type { AgentRowSummary } from './filters';

function escapeCsvCell(value: string | number | boolean): string {
  const text = String(value);
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

export function downloadAgentsCsv(
  rows: readonly AgentRowSummary[],
  skillNameById: ReadonlyMap<string, string>,
): void {
  const headers = [
    'Name',
    'Email',
    'Title',
    'Team',
    'Stage',
    'Start date',
    'Training end date',
    'Last day',
    'Active accesses',
    'Requested accesses',
    'Overdue trainings',
    'Offboarding pending',
    'Skills',
  ];

  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => {
      const skillNames = (row.agent.skills ?? [])
        .map((id) => skillNameById.get(id) ?? id)
        .join('; ');

      return [
        getAgentFullName(row.agent),
        row.agent.email,
        row.agent.title,
        row.teamName,
        STAGE_LABELS[row.stage],
        formatDisplayDate(row.agent.startDate),
        formatDisplayDate(row.agent.trainingEndDate),
        formatDisplayDate(row.agent.lastDay),
        row.activeAccesses,
        row.requestedAccesses,
        row.overdueCount,
        row.offboardingPending ? 'Yes' : 'No',
        skillNames,
      ]
        .map(escapeCsvCell)
        .join(',');
    }),
  ];

  // UTF-8 BOM helps Excel open accented names (e.g. Selma Lagerlöf) cleanly.
  const csvContent = `\uFEFF${lines.join('\r\n')}`;
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `cx-agents-${getTodayIsoDate()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
