import type { Role } from '../data';

export type { Role };

export type TabId = 'team-lead' | 'trainer' | 'agent' | 'admin';

export interface TabDefinition {
  id: TabId;
  label: string;
  path: `/${TabId}`;
}

export interface RoleOption {
  id: Role;
  label: string;
}

export const ALL_TABS: readonly TabDefinition[] = [
  { id: 'team-lead', label: 'Team Lead', path: '/team-lead' },
  { id: 'trainer', label: 'Trainer', path: '/trainer' },
  { id: 'agent', label: 'Agent', path: '/agent' },
  { id: 'admin', label: 'Admin', path: '/admin' },
] as const;

export const ROLE_OPTIONS: readonly RoleOption[] = [
  { id: 'agent', label: 'Agent' },
  { id: 'team_lead', label: 'Team Lead' },
  { id: 'trainer', label: 'Trainer' },
  { id: 'admin', label: 'Admin' },
] as const;

// AGENTS.md section 5: Tab visibility by role
export const VISIBLE_TABS_BY_ROLE: Record<Role, readonly TabId[]> = {
  agent: ['agent'],
  team_lead: ['team-lead', 'trainer'],
  trainer: ['team-lead', 'trainer'],
  admin: ['team-lead', 'trainer', 'agent', 'admin'],
};

export const DEFAULT_TAB_BY_ROLE: Record<Role, TabId> = {
  agent: 'agent',
  team_lead: 'team-lead',
  trainer: 'trainer',
  admin: 'team-lead',
};

export function getVisibleTabs(role: Role): TabDefinition[] {
  const allowed = VISIBLE_TABS_BY_ROLE[role];
  return ALL_TABS.filter((tab) => allowed.includes(tab.id));
}

export function canRoleAccessTab(role: Role, tabId: TabId): boolean {
  return VISIBLE_TABS_BY_ROLE[role].includes(tabId);
}

export function getDefaultPathForRole(role: Role): `/${TabId}` {
  return `/${DEFAULT_TAB_BY_ROLE[role]}`;
}
